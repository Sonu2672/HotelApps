import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Booking from '../models/Booking.js';
import { env } from '../config/env.js';
import { AppError } from '../utils/apiResponse.js';
import { signAuthToken } from '../middleware/authMiddleware.js';
import { GUEST_ACCESS_COOKIE_NAME } from '../utils/cookies.js';

export async function loginWithPassword(email, password) {
  const normalizedEmail = (email || '').trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail }).select('+password');

  if (!user || !user.password) {
    throw new AppError('Invalid email or password.', 401);
  }

  if (!user.isActive) {
    throw new AppError('Account is disabled.', 403);
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    console.warn(`[AUTH] Failed password login attempt for ${normalizedEmail}`);
    throw new AppError('Invalid email or password.', 401);
  }

  const token = signAuthToken(user);
  return { user, token };
}

export async function linkGoogleProfileToGuestAccess(googleProfile, guestAccessCookieValue) {
  if (!guestAccessCookieValue) {
    throw new AppError(
      'Active hotel guest access is required. Please scan your room QR code first.',
      403
    );
  }

  let decodedAccess;
  try {
    decodedAccess = jwt.verify(guestAccessCookieValue, env.jwtSecret);
  } catch {
    throw new AppError(
      'Guest access expired or invalid. Please re-scan your room QR code.',
      403
    );
  }

  const { bookingId, userId } = decodedAccess;
  if (!bookingId || !userId) {
    throw new AppError('Invalid guest access context.', 403);
  }

  const booking = await Booking.findOne({
    bookingId,
    userId,
    isActive: true,
    bookingStatus: { $in: ['CONFIRMED', 'CHECKED_IN'] },
  });

  if (!booking) {
    throw new AppError('No active booking found for this QR access.', 403);
  }

  if (booking.guestAccessExpiresAt && booking.guestAccessExpiresAt < new Date()) {
    throw new AppError('This guest QR access has expired.', 403);
  }

  // Prevent hijacking another user's Google identity
  const existingGoogleUser = await User.findOne({
    googleId: googleProfile.googleId,
  });

  if (existingGoogleUser && existingGoogleUser._id.toString() !== userId) {
    throw new AppError(
      'This Google account is already linked to a different guest profile.',
      409
    );
  }

  const guestUser = await User.findById(userId);
  if (!guestUser || guestUser.role !== 'customer') {
    throw new AppError('Guest account not found.', 404);
  }

  guestUser.googleId = googleProfile.googleId;
  if (!guestUser.email && googleProfile.email) {
    guestUser.email = googleProfile.email;
  }
  await guestUser.save();

  const token = signAuthToken(guestUser);
  return { user: guestUser, booking, token };
}

export async function getActiveBookingForUser(userId) {
  return Booking.findOne({
    userId,
    isActive: true,
    bookingStatus: { $in: ['CONFIRMED', 'CHECKED_IN'] },
  }).sort({ createdAt: -1 });
}

export function extractGuestAccessCookie(req) {
  return req.cookies?.[GUEST_ACCESS_COOKIE_NAME] || null;
}
