import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import User from '../models/User.js';
import { AUTH_COOKIE_NAME } from '../utils/cookies.js';
import { AppError } from '../utils/apiResponse.js';

export function signAuthToken(user) {
  return jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role,
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

export async function resolveUserFromToken(token) {
  if (!token) return null;
  const decoded = jwt.verify(token, env.jwtSecret);
  if (!decoded?.sub) return null;
  const user = await User.findById(decoded.sub);
  if (!user || !user.isActive) return null;
  return user;
}

export async function requireAuth(req, res, next) {
  try {
    const token = req.cookies?.[AUTH_COOKIE_NAME];
    if (!token) {
      return next(new AppError('Authentication required.', 401));
    }
    const user = await resolveUserFromToken(token);
    if (!user) {
      return next(new AppError('Invalid or expired session.', 401));
    }
    req.user = user;
    return next();
  } catch (err) {
    if (err.name === 'TokenExpiredError' || err.name === 'JsonWebTokenError') {
      return next(new AppError('Invalid or expired session.', 401));
    }
    return next(err);
  }
}

export async function optionalAuth(req, res, next) {
  try {
    const token = req.cookies?.[AUTH_COOKIE_NAME];
    if (token) {
      const user = await resolveUserFromToken(token);
      if (user) req.user = user;
    }
  } catch {
    // ignore invalid optional token
  }
  return next();
}
