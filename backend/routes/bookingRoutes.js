import { Router } from 'express';
import { body } from 'express-validator';
// import {
//   createBooking,
//   getBookingById,
//   listBookings,
//   verifyQrAccess,
// } from '../controllers/bookingController.js';

import {
  createBooking,
  getBookingById,
  listBookings,
  verifyQrAccess,
  reissueBookingQr,
} from '../controllers/bookingController.js';


import { requireAuth } from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/roleMiddleware.js';
import { handleValidation } from '../middleware/validationMiddleware.js';

const router = Router();

// Public QR token verification (establishes httpOnly guest access + customer session)
router.post(
  '/access/verify',
  [body('token').isString().isLength({ min: 20 }).withMessage('Valid access token required.')],
  handleValidation,
  verifyQrAccess
);
router.get('/access/:token', verifyQrAccess);

// Admin-only booking management
router.post(
  '/',
  requireAuth,
  requireRole('admin'),
  [
    body('firstName').isString().trim().notEmpty().withMessage('First name is required.'),
    body('mobileNumber')
      .matches(/^\d{10}$/)
      .withMessage('Valid 10-digit mobile number is required.'),
    body('email').optional({ checkFalsy: true }).isEmail().withMessage('Invalid email address.'),
    body('roomNo').isString().trim().notEmpty().withMessage('Room number is required.'),
    body('checkIn').isISO8601().withMessage('Valid check-in date is required.'),
    body('checkOut').isISO8601().withMessage('Valid check-out date is required.'),
    body('bookingAmount')
      .isNumeric()
      .custom((v) => Number(v) > 0)
      .withMessage('Booking amount must be greater than zero.'),
  ],
  handleValidation,
  createBooking
);

// router.get('/', requireAuth, requireRole('admin'), listBookings);
// router.get('/:bookingId', requireAuth, requireRole('admin'), getBookingById);


router.get('/', requireAuth, requireRole('admin'), listBookings);

router.post(
  '/:bookingId/reissue-qr',
  requireAuth,
  requireRole('admin'),
  reissueBookingQr
);

router.get('/:bookingId', requireAuth, requireRole('admin'), getBookingById);




export default router;
