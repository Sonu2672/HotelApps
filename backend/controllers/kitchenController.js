import Order from '../models/Order.js';
import {
  sanitizeKitchenOrder,
  transitionKitchenOrderStatus,
} from '../services/orderService.js';
import { sendSuccess } from '../utils/apiResponse.js';

// Kitchen endpoints intentionally expose operational order data ONLY.
// No billing, pricing, food management, or sales reports.
export async function listKitchenOrders(req, res, next) {
  try {
    const { status, search } = req.query;
    const filter = {};

    if (status && status !== 'All') {
      filter.orderStatus = String(status).toUpperCase();
    }
    if (search) {
      const regex = new RegExp(String(search).trim(), 'i');
      filter.$or = [
        { orderId: regex },
        { roomNo: regex },
        { 'items.name': regex },
      ];
    }

    const orders = await Order.find(filter)
      .sort({ createdAt: -1 })
      .limit(100);

    return sendSuccess(res, {
      orders: orders.map(sanitizeKitchenOrder),
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateKitchenOrderStatus(req, res, next) {
  try {
    const nextStatus = String(req.body.status || '').toUpperCase();
    const updatedOrder = await transitionKitchenOrderStatus(
      req.params.orderId,
      nextStatus
    );
    return sendSuccess(
      res,
      { order: updatedOrder },
      200,
      `Order status updated to ${nextStatus}.`
    );
  } catch (err) {
    return next(err);
  }
}
