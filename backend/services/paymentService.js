import crypto from 'crypto';
import Razorpay from 'razorpay';
import { env, isRazorpayConfigured } from '../config/env.js';
import Order from '../models/Order.js';
import Payment from '../models/Payment.js';
import { AppError } from '../utils/apiResponse.js';

function getRazorpayClient() {
  if (!isRazorpayConfigured) {
    throw new AppError(
      'Razorpay is not configured on the server. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in backend/.env.',
      503
    );
  }
  return new Razorpay({
    key_id: env.razorpayKeyId,
    key_secret: env.razorpayKeySecret,
  });
}

export async function createRazorpayOrderForOrder(orderRef, userId) {
  const order = await Order.findOne({ orderId: orderRef });
  if (!order) {
    throw new AppError('Order not found.', 404);
  }
  if (order.userId.toString() !== userId.toString()) {
    throw new AppError('You do not have permission to pay for this order.', 403);
  }
  if (order.paymentStatus === 'Paid') {
    throw new AppError('Order is already paid.', 409);
  }

  const client = getRazorpayClient();
  const amountPaise = Math.round(order.total * 100);

  const rzpOrder = await client.orders.create({
    amount: amountPaise,
    currency: 'INR',
    receipt: order.orderId,
  });

  const payment = await Payment.findOneAndUpdate(
    { orderId: order._id },
    {
      $set: {
        gatewayOrderId: rzpOrder.id,
        status: 'PENDING',
        method: 'Online Payment',
      },
    },
    { new: true }
  );

  return {
    razorpayOrderId: rzpOrder.id,
    amount: rzpOrder.amount,
    currency: rzpOrder.currency,
    keyId: env.razorpayKeyId,
    orderId: order.orderId,
    paymentId: payment?.paymentId || null,
  };
}

export async function verifyRazorpaySignature({
  orderRef,
  userId,
  razorpay_order_id,
  razorpay_payment_id,
  razorpay_signature,
}) {
  if (!isRazorpayConfigured) {
    throw new AppError(
      'Razorpay is not configured on the server. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in backend/.env.',
      503
    );
  }

  const order = await Order.findOne({ orderId: orderRef });
  if (!order) {
    throw new AppError('Order not found.', 404);
  }
  if (order.userId.toString() !== userId.toString()) {
    throw new AppError('You do not have permission to verify this payment.', 403);
  }

  const payment = await Payment.findOne({
    orderId: order._id,
    gatewayOrderId: razorpay_order_id,
  });

  if (!payment) {
    throw new AppError('Matching payment record not found.', 404);
  }

  const expectedSignature = crypto
    .createHmac('sha256', env.razorpayKeySecret)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex');

  const isValid =
    expectedSignature.length === String(razorpay_signature || '').length &&
    crypto.timingSafeEqual(
      Buffer.from(expectedSignature),
      Buffer.from(String(razorpay_signature || ''))
    );

  if (!isValid) {
    console.warn(`[PAYMENT] Signature verification failed for order ${order.orderId}`);
    payment.status = 'FAILED';
    await payment.save();
    order.paymentStatus = 'Failed';
    await order.save();
    throw new AppError('Payment signature verification failed.', 400);
  }

  payment.status = 'PAID';
  payment.gatewayPaymentId = razorpay_payment_id;
  payment.gatewaySignature = razorpay_signature;
  await payment.save();

  order.paymentStatus = 'Paid';
  await order.save();

  return { order, payment };
}
