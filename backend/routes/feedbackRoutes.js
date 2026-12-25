import { Router } from 'express';
import { body } from 'express-validator';
import { listMyFeedback, submitFeedback } from '../controllers/feedbackController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/roleMiddleware.js';
import { handleValidation } from '../middleware/validationMiddleware.js';

const router = Router();

router.get('/my-feedback', requireAuth, requireRole('customer'), listMyFeedback);
router.post(
  '/',
  requireAuth,
  requireRole('customer'),
  [
    body('orderId').isString().notEmpty().withMessage('orderId is required.'),
    body('rating')
      .isInt({ min: 1, max: 5 })
      .withMessage('Rating must be between 1 and 5.'),
    body('comment').optional().isString().isLength({ max: 1000 }),
  ],
  handleValidation,
  submitFeedback
);

export default router;
