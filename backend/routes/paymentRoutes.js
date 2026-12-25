import { Router } from 'express';
import { body } from 'express-validator';
import {
  createPaymentOrder,
  getPaymentConfig,
  verifyPayment,
} from '../controllers/paymentController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/roleMiddleware.js';
import { handleValidation } from '../middleware/validationMiddleware.js';

const router = Router();

router.get('/config', getPaymentConfig);

router.post(
  '/create-order',
  requireAuth,
  requireRole('customer'),
  [body('orderId').isString().notEmpty().withMessage('orderId is required.')],
  handleValidation,
  createPaymentOrder
);

router.post(
  '/verify',
  requireAuth,
  requireRole('customer'),
  [
    body('orderId').isString().notEmpty(),
    body('razorpay_order_id').isString().notEmpty(),
    body('razorpay_payment_id').isString().notEmpty(),
    body('razorpay_signature').isString().notEmpty(),
  ],
  handleValidation,
  verifyPayment
);

export default router;
