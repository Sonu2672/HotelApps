import { Router } from 'express';
import { body } from 'express-validator';
import {
  listKitchenOrders,
  updateKitchenOrderStatus,
} from '../controllers/kitchenController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/roleMiddleware.js';
import { handleValidation } from '../middleware/validationMiddleware.js';

const router = Router();

// Strictly kitchen role operations ONLY (no food management, billing, or reports)
router.use(requireAuth, requireRole('kitchen'));

router.get('/orders', listKitchenOrders);
router.patch(
  '/orders/:orderId/status',
  [
    body('status')
      .isIn(['PREPARING', 'READY', 'DELIVERED', 'CANCELLED'])
      .withMessage('Invalid kitchen order status.'),
  ],
  handleValidation,
  updateKitchenOrderStatus
);

export default router;
