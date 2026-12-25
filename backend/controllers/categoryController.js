import Category from '../models/Category.js';
import { sendSuccess } from '../utils/apiResponse.js';

export async function listCategories(req, res, next) {
  try {
    const categories = await Category.find({ active: true }).sort({ name: 1 });
    return sendSuccess(res, { categories });
  } catch (err) {
    return next(err);
  }
}

export async function createCategory(req, res, next) {
  try {
    const category = await Category.create({
      name: req.body.name.trim(),
      description: req.body.description || '',
      active: req.body.active !== undefined ? Boolean(req.body.active) : true,
    });
    return sendSuccess(res, { category }, 201, 'Category created.');
  } catch (err) {
    return next(err);
  }
}
