import { Router } from 'express';
import { body } from 'express-validator';
import {
  createFood,
  getFoodById,
  listFoods,
  updateFood,
} from '../controllers/foodController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/roleMiddleware.js';
import { handleValidation } from '../middleware/validationMiddleware.js';

const router = Router();

router.get('/', listFoods);
router.get('/:id', getFoodById);

// Admin-only food management (NEVER exposed to kitchen)
router.post(
  '/',
  requireAuth,
  requireRole('admin'),
  [
    body('name').isString().trim().notEmpty().withMessage('Food name is required.'),
    body('price').isFloat({ min: 0 }).withMessage('Valid price is required.'),
    body('categoryId').isMongoId().withMessage('Valid categoryId is required.'),
  ],
  handleValidation,
  createFood
);
router.patch('/:id', requireAuth, requireRole('admin'), updateFood);

export default router;
