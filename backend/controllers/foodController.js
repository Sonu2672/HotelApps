import Category from '../models/Category.js';
import Food from '../models/Food.js';
import { AppError, sendSuccess } from '../utils/apiResponse.js';

export async function listFoods(req, res, next) {
  try {
    const { search, category, available, vegOnly } = req.query;
    const filter = {};

    if (category && category !== 'All') {
      filter.categoryName = new RegExp(`^${String(category).trim()}$`, 'i');
    }
    if (available === 'true') filter.availability = true;
    if (available === 'false') filter.availability = false;
    if (vegOnly === 'true') filter.isVeg = true;
    if (search) {
      const regex = new RegExp(String(search).trim(), 'i');
      filter.$or = [{ name: regex }, { description: regex }, { categoryName: regex }];
    }

    const foods = await Food.find(filter)
      .populate('category', 'name description active')
      .sort({ categoryName: 1, name: 1 });

    return sendSuccess(res, { foods });
  } catch (err) {
    return next(err);
  }
}

export async function getFoodById(req, res, next) {
  try {
    const id = req.params.id;
    const query = /^[0-9a-fA-F]{24}$/.test(id) ? { _id: id } : { slug: id };
    const food = await Food.findOne(query).populate('category', 'name description active');
    if (!food) {
      return next(new AppError('Food item not found.', 404));
    }
    return sendSuccess(res, { food });
  } catch (err) {
    return next(err);
  }
}

export async function createFood(req, res, next) {
  try {
    const { name, description, price, image, categoryId, isVeg, availability, timing } =
      req.body;
    const category = await Category.findById(categoryId);
    if (!category) {
      return next(new AppError('Category not found.', 404));
    }

    const slug = String(name)
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    const food = await Food.create({
      slug,
      name: name.trim(),
      description: description || '',
      price: Number(price),
      image: image || '',
      category: category._id,
      categoryName: category.name,
      isVeg: isVeg !== undefined ? Boolean(isVeg) : true,
      availability: availability !== undefined ? Boolean(availability) : true,
      timing: timing || '7 AM – 11 PM',
    });

    return sendSuccess(res, { food }, 201, 'Food item created.');
  } catch (err) {
    return next(err);
  }
}

export async function updateFood(req, res, next) {
  try {
    const allowed = ['name', 'description', 'price', 'image', 'isVeg', 'availability', 'timing'];
    const updates = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }

    const food = await Food.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });
    if (!food) {
      return next(new AppError('Food item not found.', 404));
    }
    return sendSuccess(res, { food }, 200, 'Food item updated.');
  } catch (err) {
    return next(err);
  }
}
