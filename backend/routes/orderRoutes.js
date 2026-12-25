import { Router } from 'express';
import { body } from 'express-validator';
import {
  getMyOrders,
  getOrderBill,
  getOrderById,
  placeOrder,
} from '../controllers/orderController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/roleMiddleware.js';
import { handleValidation } from '../middleware/validationMiddleware.js';

const router = Router();

router.post(
  '/',
  requireAuth,
  requireRole('customer'),
  [
    body('items').isArray({ min: 1 }).withMessage('Order must include at least one item.'),
    body('items.*.quantity')
      .isInt({ min: 1, max: 50 })
      .withMessage('Item quantity must be between 1 and 50.'),
    body('paymentMethod')
      .isIn(['Cash', 'Room Bill', 'UPI', 'Online Payment'])
      .withMessage('Invalid payment method.'),
  ],
  handleValidation,
  placeOrder
);

router.get('/my-orders', requireAuth, requireRole('customer'), getMyOrders);
router.get('/:orderId/bill', requireAuth, requireRole('customer', 'admin'), getOrderBill);
router.get('/:orderId', requireAuth, requireRole('customer', 'admin'), getOrderById);

export default router;
