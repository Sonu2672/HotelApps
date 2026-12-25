import {
  createRazorpayOrderForOrder,
  verifyRazorpaySignature,
} from '../services/paymentService.js';
import { isRazorpayConfigured } from '../config/env.js';
import { sendSuccess } from '../utils/apiResponse.js';

export async function createPaymentOrder(req, res, next) {
  try {
    const data = await createRazorpayOrderForOrder(req.body.orderId, req.user._id);
    return sendSuccess(res, data, 201, 'Razorpay order created.');
  } catch (err) {
    return next(err);
  }
}

export async function verifyPayment(req, res, next) {
  try {
    const result = await verifyRazorpaySignature({
      orderRef: req.body.orderId,
      userId: req.user._id,
      razorpay_order_id: req.body.razorpay_order_id,
      razorpay_payment_id: req.body.razorpay_payment_id,
      razorpay_signature: req.body.razorpay_signature,
    });
    return sendSuccess(
      res,
      { order: result.order, payment: result.payment },
      200,
      'Payment verified successfully.'
    );
  } catch (err) {
    return next(err);
  }
}

export function getPaymentConfig(req, res) {
  return sendSuccess(res, {
    razorpayConfigured: isRazorpayConfigured,
  });
}
