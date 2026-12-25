import { Router } from 'express';
import { body } from 'express-validator';
import rateLimit from 'express-rate-limit';
import {
  getMe,
  handleGoogleOAuthCallback,
  login,
  logout,
  startGoogleOAuth,
} from '../controllers/authController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { handleValidation } from '../middleware/validationMiddleware.js';

const router = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 40,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many authentication attempts. Please try again later.',
  },
});

router.post(
  '/login',
  authLimiter,
  [
    body('email').isEmail().withMessage('Valid email is required.').normalizeEmail(),
    body('password').isString().notEmpty().withMessage('Password is required.'),
  ],
  handleValidation,
  login
);

router.post('/logout', logout);
router.get('/me', requireAuth, getMe);
router.get('/google', startGoogleOAuth);
router.get('/google/callback', handleGoogleOAuthCallback);

export default router;
