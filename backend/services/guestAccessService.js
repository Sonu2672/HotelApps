import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import Booking from '../models/Booking.js';
import User from '../models/User.js';
import { generateSecureToken, hashToken } from '../utils/generateId.js';
import { AppError } from '../utils/apiResponse.js';

export function buildGuestQrPayload(roomNo, checkOutDate) {
  const rawToken = generateSecureToken(32);
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(checkOutDate);
  expiresAt.setHours(23, 59, 59, 999);

  const qrUrl = `${env.customerUrl}/?access=${encodeURIComponent(rawToken)}`;
  return { rawToken, tokenHash, expiresAt, qrUrl };
}

export function signGuestAccessCookiePayload(booking) {
  return jwt.sign(
    {
      purpose: 'guest_access',
      bookingId: booking.bookingId,
      userId: booking.userId.toString(),
      guestId: booking.guestId,
    },
    env.jwtSecret,
    { expiresIn: '7d' }
  );
}

export async function verifyGuestAccessToken(rawToken) {
  if (!rawToken || typeof rawToken !== 'string' || rawToken.length < 20) {
    throw new AppError('Invalid guest access token.', 401);
  }

  const tokenHash = hashToken(rawToken.trim());
  const booking = await Booking.findOne({
    guestAccessTokenHash: tokenHash,
    isActive: true,
    bookingStatus: { $in: ['CONFIRMED', 'CHECKED_IN'] },
  });

  if (!booking) {
    throw new AppError('QR access link is invalid or no longer active.', 401);
  }

  if (booking.guestAccessExpiresAt && booking.guestAccessExpiresAt < new Date()) {
    throw new AppError('QR access link has expired.', 401);
  }

  const user = await User.findById(booking.userId);
  if (!user || !user.isActive || user.role !== 'customer') {
    throw new AppError('Guest profile is unavailable.', 401);
  }

  return { booking, user };
}
