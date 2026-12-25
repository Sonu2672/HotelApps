export function sendSuccess(res, data = null, statusCode = 200, message) {
  const payload = { success: true };
  if (message) payload.message = message;
  if (data !== null) payload.data = data;
  return res.status(statusCode).json(payload);
}

export function sendError(res, message = 'Request failed', statusCode = 400, errors) {
  const payload = { success: false, message };
  if (errors && errors.length > 0) payload.errors = errors;
  return res.status(statusCode).json(payload);
}

export class AppError extends Error {
  constructor(message, statusCode = 500, errors = null) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
    this.isOperational = true;
  }
}
