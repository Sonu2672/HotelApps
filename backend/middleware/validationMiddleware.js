import { validationResult } from 'express-validator';
import { AppError } from '../utils/apiResponse.js';

export function handleValidation(req, res, next) {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    const errors = result.array().map((e) => ({
      field: e.path,
      message: e.msg,
    }));
    return next(
      new AppError(errors[0]?.message || 'Validation failed.', 400, errors)
    );
  }
  return next();
}
