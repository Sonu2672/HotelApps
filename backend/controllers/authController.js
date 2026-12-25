import crypto from 'crypto';
import passport from 'passport';
import { env, isGoogleOAuthConfigured } from '../config/env.js';
import {
  extractGuestAccessCookie,
  getActiveBookingForUser,
  linkGoogleProfileToGuestAccess,
  loginWithPassword,
} from '../services/authService.js';
import {
  clearAuthCookie,
  clearOAuthStateCookie,
  OAUTH_STATE_COOKIE_NAME,
  setAuthCookie,
  setOAuthStateCookie,
} from '../utils/cookies.js';
import { AppError, sendSuccess } from '../utils/apiResponse.js';

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const { user, token } = await loginWithPassword(email, password);
    setAuthCookie(res, token);

    const activeBooking =
      user.role === 'customer' ? await getActiveBookingForUser(user._id) : null;

    return sendSuccess(
      res,
      {
        user: user.toSafeJSON(),
        activeBooking: activeBooking
          ? {
              bookingId: activeBooking.bookingId,
              roomNo: activeBooking.roomNo,
              roomType: activeBooking.roomType,
              checkIn: activeBooking.checkIn,
              checkOut: activeBooking.checkOut,
              bookingStatus: activeBooking.bookingStatus,
            }
          : null,
      },
      200,
      'Logged in successfully.'
    );
  } catch (err) {
    return next(err);
  }
}

export async function logout(req, res) {
  clearAuthCookie(res);
  return sendSuccess(res, null, 200, 'Logged out successfully.');
}

export async function getMe(req, res, next) {
  try {
    const activeBooking =
      req.user.role === 'customer'
        ? await getActiveBookingForUser(req.user._id)
        : null;

    return sendSuccess(res, {
      user: req.user.toSafeJSON(),
      activeBooking: activeBooking
        ? {
            bookingId: activeBooking.bookingId,
            guestId: activeBooking.guestId,
            roomNo: activeBooking.roomNo,
            roomType: activeBooking.roomType,
            checkIn: activeBooking.checkIn,
            checkOut: activeBooking.checkOut,
            bookingStatus: activeBooking.bookingStatus,
          }
        : null,
    });
  } catch (err) {
    return next(err);
  }
}

export function startGoogleOAuth(req, res, next) {
  if (!isGoogleOAuthConfigured) {
    return next(
      new AppError(
        'Google OAuth is not configured on the server. Set GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, and GOOGLE_CALLBACK_URL in backend/.env.',
        503
      )
    );
  }

  const state = crypto.randomBytes(24).toString('hex');
  setOAuthStateCookie(res, state);

  return passport.authenticate('google', {
    scope: ['profile', 'email'],
    session: false,
    state,
  })(req, res, next);
}

export function handleGoogleOAuthCallback(req, res, next) {
  if (!isGoogleOAuthConfigured) {
    return res.redirect(
      `${env.customerUrl}/login?oauth=error&reason=not_configured`
    );
  }

  const expectedState = req.cookies?.[OAUTH_STATE_COOKIE_NAME];
  const returnedState = req.query?.state;
  clearOAuthStateCookie(res);

  if (!expectedState || !returnedState || expectedState !== returnedState) {
    return res.redirect(`${env.customerUrl}/login?oauth=error&reason=invalid_state`);
  }

  return passport.authenticate(
    'google',
    { session: false },
    async (err, googleProfile) => {
      if (err || !googleProfile) {
        return res.redirect(`${env.customerUrl}/login?oauth=error&reason=oauth_failed`);
      }

      try {
        const guestAccessCookie = extractGuestAccessCookie(req);
        const { token } = await linkGoogleProfileToGuestAccess(
          googleProfile,
          guestAccessCookie
        );
        setAuthCookie(res, token);
        return res.redirect(`${env.customerUrl}/home?oauth=success`);
      } catch (linkErr) {
        console.warn('[AUTH] Google linking rejected:', linkErr.message);
        const reason = encodeURIComponent(linkErr.message || 'link_failed');
        return res.redirect(`${env.customerUrl}/login?oauth=error&reason=${reason}`);
      }
    }
  )(req, res, next);
}
