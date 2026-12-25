import { Router } from 'express';
import { body } from 'express-validator';
import {
  createRoom,
  getDashboardSummary,
  getRoomBill,
  listAdminOrders,
  listRooms,
} from '../controllers/adminController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/roleMiddleware.js';
import { handleValidation } from '../middleware/validationMiddleware.js';

const router = Router();

// All admin routes require authenticated admin role
router.use(requireAuth, requireRole('admin'));

router.get('/dashboard', getDashboardSummary);
router.get('/rooms', listRooms);
router.post(
  '/rooms',
  [
    body('roomNo').isString().trim().notEmpty().withMessage('Room number is required.'),
    body('roomType')
      .isIn(['Deluxe Room', 'Deluxe Suite', 'Executive Room', 'Royal Suite'])
      .withMessage('Invalid room type.'),
    body('dailyRate').isFloat({ min: 0 }).withMessage('Valid daily rate is required.'),
  ],
  handleValidation,
  createRoom
);
router.get('/orders', listAdminOrders);
router.get('/rooms/:roomNo/bill', getRoomBill);

export default router;
