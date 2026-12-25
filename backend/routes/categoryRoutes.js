import { Router } from 'express';
import { body } from 'express-validator';
import { createCategory, listCategories } from '../controllers/categoryController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/roleMiddleware.js';
import { handleValidation } from '../middleware/validationMiddleware.js';

const router = Router();

router.get('/', listCategories);
router.post(
  '/',
  requireAuth,
  requireRole('admin'),
  [body('name').isString().trim().notEmpty().withMessage('Category name is required.')],
  handleValidation,
  createCategory
);

export default router;
