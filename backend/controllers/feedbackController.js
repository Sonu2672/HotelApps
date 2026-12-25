import Feedback from '../models/Feedback.js';
import Order from '../models/Order.js';
import { AppError, sendSuccess } from '../utils/apiResponse.js';

export async function submitFeedback(req, res, next) {
  try {
    const { orderId, rating, comment = '' } = req.body;

    const order = await Order.findOne({ orderId });
    if (!order) {
      return next(new AppError('Order not found.', 404));
    }
    if (order.userId.toString() !== req.user._id.toString()) {
      return next(
        new AppError('You can only submit feedback for your own order.', 403)
      );
    }

    const existing = await Feedback.findOne({ orderId: order._id });
    if (existing) {
      return next(
        new AppError('Feedback has already been submitted for this order.', 409)
      );
    }

    const feedback = await Feedback.create({
      orderId: order._id,
      orderRef: order.orderId,
      userId: req.user._id,
      bookingId: order.bookingId,
      rating: Number(rating),
      comment: String(comment).trim(),
    });

    return sendSuccess(res, { feedback }, 201, 'Feedback submitted successfully.');
  } catch (err) {
    return next(err);
  }
}

export async function listMyFeedback(req, res, next) {
  try {
    const items = await Feedback.find({ userId: req.user._id }).sort({
      createdAt: -1,
    });
    return sendSuccess(res, { feedback: items });
  } catch (err) {
    return next(err);
  }
}
