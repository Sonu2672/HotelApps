import { env } from '../config/env.js';

export const AUTH_COOKIE_NAME = 'rs_token';
export const GUEST_ACCESS_COOKIE_NAME = 'rs_guest_access';
export const OAUTH_STATE_COOKIE_NAME = 'rs_oauth_state';

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
const THIRTY_MIN_MS = 30 * 60 * 1000;

export function getCookieOptions(maxAge = SEVEN_DAYS_MS) {
  return {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: env.isProduction ? 'none' : 'lax',
    path: '/',
    maxAge,
  };
}

export function setAuthCookie(res, token) {
  res.cookie(AUTH_COOKIE_NAME, token, getCookieOptions(SEVEN_DAYS_MS));
}

export function clearAuthCookie(res) {
  res.clearCookie(AUTH_COOKIE_NAME, {
    ...getCookieOptions(0),
    maxAge: undefined,
  });
}

export function setGuestAccessCookie(res, signedValue, expiresAt) {
  const remaining = expiresAt
    ? Math.max(60 * 1000, new Date(expiresAt).getTime() - Date.now())
    : SEVEN_DAYS_MS;
  res.cookie(GUEST_ACCESS_COOKIE_NAME, signedValue, getCookieOptions(remaining));
}

export function clearGuestAccessCookie(res) {
  res.clearCookie(GUEST_ACCESS_COOKIE_NAME, {
    ...getCookieOptions(0),
    maxAge: undefined,
  });
}

export function setOAuthStateCookie(res, state) {
  res.cookie(OAUTH_STATE_COOKIE_NAME, state, getCookieOptions(THIRTY_MIN_MS));
}

export function clearOAuthStateCookie(res) {
  res.clearCookie(OAUTH_STATE_COOKIE_NAME, {
    ...getCookieOptions(0),
    maxAge: undefined,
  });
}
