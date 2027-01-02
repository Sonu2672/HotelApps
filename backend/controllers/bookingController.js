import Booking from '../models/Booking.js';
// import { createBookingWithGuestAccess } from '../services/bookingService.js';
import {
  createBookingWithGuestAccess,
  reissueGuestQrForBooking,
} from '../services/bookingService.js';

import {
  signGuestAccessCookiePayload,
  verifyGuestAccessToken,
} from '../services/guestAccessService.js';
import { signAuthToken } from '../middleware/authMiddleware.js';
import { setAuthCookie, setGuestAccessCookie } from '../utils/cookies.js';
import { AppError, sendSuccess } from '../utils/apiResponse.js';


export async function reissueBookingQr(req, res, next) {
  try {
    const result = await reissueGuestQrForBooking(
      req.params.bookingId
    );

    return sendSuccess(
      res,
      result,
      200,
      'Guest QR regenerated successfully.'
    );
  } catch (err) {
    return next(err);
  }
}




export async function createBooking(req, res, next) {
  try {
    const result = await createBookingWithGuestAccess(req.body);
    console.log(
      `[BOOKING] Created ${result.booking.bookingId} for Room ${result.booking.roomNo}`
    );
    return sendSuccess(res, result, 201, 'Booking confirmed and QR generated.');
  } catch (err) {
    return next(err);
  }
}

export async function listBookings(req, res, next) {
  try {
    const { search, status, paymentStatus } = req.query;
    const filter = {};

    if (status) filter.bookingStatus = status;
    if (paymentStatus) filter.paymentStatus = paymentStatus;
    if (search) {
      const regex = new RegExp(String(search).trim(), 'i');
      filter.$or = [{ bookingId: regex }, { roomNo: regex }, { guestId: regex }];
    }

    const bookings = await Booking.find(filter)
      .populate('userId', 'firstName lastName email mobileNumber guestId')
      .sort({ createdAt: -1 })
      .limit(100);

    return sendSuccess(res, { bookings });
  } catch (err) {
    return next(err);
  }
}

export async function getBookingById(req, res, next) {
  try {
    const booking = await Booking.findOne({ bookingId: req.params.bookingId }).populate(
      'userId',
      'firstName lastName email mobileNumber guestId'
    );
    if (!booking) {
      return next(new AppError('Booking not found.', 404));
    }
    return sendSuccess(res, { booking });
  } catch (err) {
    return next(err);
  }
}

export async function verifyQrAccess(req, res, next) {
  try {
    const token = req.body?.token || req.params?.token;
    const { booking, user } = await verifyGuestAccessToken(token);

    // Store signed httpOnly guest access context for Google OAuth account linking
    const guestAccessCookie = signGuestAccessCookiePayload(booking);
    setGuestAccessCookie(res, guestAccessCookie, booking.guestAccessExpiresAt);

    // Establish customer session from validated booking QR token
    const authToken = signAuthToken(user);
    setAuthCookie(res, authToken);

    return sendSuccess(
      res,
      {
        user: user.toSafeJSON(),
        activeBooking: {
          bookingId: booking.bookingId,
          guestId: booking.guestId,
          roomNo: booking.roomNo,
          roomType: booking.roomType,
          checkIn: booking.checkIn,
          checkOut: booking.checkOut,
          bookingStatus: booking.bookingStatus,
        },
      },
      200,
      'Guest access verified.'
    );
  } catch (err) {
    return next(err);
  }
}
