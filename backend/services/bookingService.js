import { runWithTransaction } from '../config/db.js';
import Booking from '../models/Booking.js';
import Room from '../models/Room.js';
import User from '../models/User.js';
import { AppError } from '../utils/apiResponse.js';
import { generatePrefixedId } from '../utils/generateId.js';
import { buildGuestQrPayload } from './guestAccessService.js';



export async function reissueGuestQrForBooking(bookingId) {
  const booking = await Booking.findOne({
    bookingId,
    isActive: true,
    bookingStatus: { $in: ['CONFIRMED', 'CHECKED_IN'] },
  }).populate(
    'userId',
    'firstName lastName email mobileNumber guestId'
  );

  if (!booking) {
    throw new AppError('Active booking not found.', 404);
  }

  const checkOutDate = new Date(booking.checkOut);

  if (Number.isNaN(checkOutDate.getTime())) {
    throw new AppError('Booking check-out date is invalid.', 400);
  }

  const qrPayload = buildGuestQrPayload(
    booking.roomNo,
    checkOutDate
  );

  booking.guestAccessTokenHash = qrPayload.tokenHash;
  booking.guestAccessExpiresAt = qrPayload.expiresAt;

  await booking.save();

  return {
    booking: {
      bookingId: booking.bookingId,
      guestId: booking.guestId,
      roomNo: booking.roomNo,
      roomType: booking.roomType,
      checkIn: booking.checkIn,
      checkOut: booking.checkOut,
      numberOfGuests: booking.numberOfGuests,
      bookingAmount: booking.bookingAmount,
      payment: booking.payment,
      bookingStatus: booking.bookingStatus,
      paymentStatus: booking.paymentStatus,
      isActive: booking.isActive,
      createdAt: booking.createdAt,
    },
    guest: booking.userId?.toSafeJSON
      ? booking.userId.toSafeJSON()
      : booking.userId,
    qrUrl: qrPayload.qrUrl,
    guestAccessExpiresAt: qrPayload.expiresAt,
  };
}
//


export async function createBookingWithGuestAccess(payload) {
  const {
    firstName,
    lastName = '',
    mobileNumber,
    email,
    roomNo,
    roomType,
    checkIn,
    checkOut,
    numberOfGuests,
    bookingAmount,
    payment = {},
  } = payload;

  // const checkInDate = new Date(checkIn);
  // const checkOutDate = new Date(checkOut);

  // if (Number.isNaN(checkInDate.getTime()) || Number.isNaN(checkOutDate.getTime())) {
  //   throw new AppError('Invalid check-in or check-out date.', 400);
  // }
  // if (checkOutDate <= checkInDate) {
  //   throw new AppError('Check-out date must be after check-in date.', 400);
  // }

  const checkInDate = new Date(checkIn);
const checkOutDate = new Date(checkOut);

if (
  Number.isNaN(checkInDate.getTime()) ||
  Number.isNaN(checkOutDate.getTime())
) {
  throw new AppError('Invalid check-in or check-out date.', 400);
}

const today = new Date();
today.setHours(0, 0, 0, 0);

if (checkInDate < today) {
  throw new AppError('Check-in date cannot be in the past.', 400);
}

if (checkOutDate <= checkInDate) {
  throw new AppError('Check-out date must be after check-in date.', 400);
}
  

  // Verify room exists in inventory (create safe error if invalid room)
  const room = await Room.findOne({ roomNo: String(roomNo).trim() });
  if (!room) {
    throw new AppError(`Room ${roomNo} does not exist.`, 404);
  }
  if (room.status === 'Maintenance') {
    throw new AppError(`Room ${roomNo} is currently under maintenance.`, 409);
  }

  // Prevent overlapping active bookings for the same room
  const overlapping = await Booking.findOne({
    roomNo: room.roomNo,
    isActive: true,
    bookingStatus: { $in: ['CONFIRMED', 'CHECKED_IN'] },
    checkIn: { $lt: checkOutDate },
    checkOut: { $gt: checkInDate },
  });

  if (overlapping) {
    throw new AppError(
      `Room ${room.roomNo} already has an active booking overlapping those dates (${overlapping.bookingId}).`,
      409
    );
  }

  const totalAmount = Number(payment.totalAmount ?? bookingAmount);
  const paidAmount = Number(payment.paidAmount ?? 0);
  if (totalAmount < 0 || paidAmount < 0) {
    throw new AppError('Payment amounts cannot be negative.', 400);
  }

  const method = ['Cash', 'UPI', 'Online'].includes(payment.method)
    ? payment.method
    : 'Cash';
  const paymentStatus = ['Pending', 'Partially Paid', 'Paid'].includes(payment.status)
    ? payment.status
    : paidAmount >= totalAmount && totalAmount > 0
    ? 'Paid'
    : paidAmount > 0
    ? 'Partially Paid'
    : 'Pending';

  const qrPayload = buildGuestQrPayload(room.roomNo, checkOutDate);
  const bookingId = generatePrefixedId('BK-');
  const guestId = generatePrefixedId('GST-');
  const normalizedEmail = email ? email.trim().toLowerCase() : undefined;

  const result = await runWithTransaction(async (session) => {
    const opts = session ? { session } : {};

    let user = null;
    if (normalizedEmail) {
      user = await User.findOne({ email: normalizedEmail }, null, opts);
    }

    if (user && user.role !== 'customer') {
      throw new AppError(
        'This email belongs to a staff account and cannot be used for a guest booking.',
        409
      );
    }

    if (!user) {
      const created = await User.create(
        [
          {
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            email: normalizedEmail,
            mobileNumber: mobileNumber?.trim(),
            role: 'customer',
            guestId,
          },
        ],
        opts
      );
      user = created[0];
    } else {
      user.firstName = firstName.trim();
      user.lastName = lastName.trim();
      if (mobileNumber) user.mobileNumber = mobileNumber.trim();
      if (!user.guestId) user.guestId = guestId;
      await user.save(opts);
    }

    const createdBookings = await Booking.create(
      [
        {
          bookingId,
          guestId: user.guestId || guestId,
          userId: user._id,
          roomNo: room.roomNo,
          roomType: roomType || room.roomType,
          checkIn: checkInDate,
          checkOut: checkOutDate,
          numberOfGuests: Number(numberOfGuests) || 1,
          bookingAmount: Number(bookingAmount),
          payment: {
            totalAmount,
            paidAmount,
            method,
            status: paymentStatus,
          },
          bookingStatus: 'CONFIRMED',
          paymentStatus,
          guestAccessTokenHash: qrPayload.tokenHash,
          guestAccessExpiresAt: qrPayload.expiresAt,
          isActive: true,
        },
      ],
      opts
    );

    room.status = 'Occupied';
    await room.save(opts);

    return { booking: createdBookings[0], user };
  });

  return {
    booking: {
      bookingId: result.booking.bookingId,
      guestId: result.booking.guestId,
      roomNo: result.booking.roomNo,
      roomType: result.booking.roomType,
      checkIn: result.booking.checkIn,
      checkOut: result.booking.checkOut,
      numberOfGuests: result.booking.numberOfGuests,
      bookingAmount: result.booking.bookingAmount,
      payment: result.booking.payment,
      bookingStatus: result.booking.bookingStatus,
      paymentStatus: result.booking.paymentStatus,
      isActive: result.booking.isActive,
      createdAt: result.booking.createdAt,
    },
    guest: result.user.toSafeJSON(),
    qrUrl: qrPayload.qrUrl,
    guestAccessExpiresAt: qrPayload.expiresAt,
  };
}
