import Order from '../models/Order.js';
import { createCustomerOrder } from '../services/orderService.js';
import { AppError, sendSuccess } from '../utils/apiResponse.js';

export async function placeOrder(req, res, next) {
  try {
    const { items, paymentMethod, specialInstructions } = req.body;
    const { order, payment } = await createCustomerOrder({
      user: req.user,
      items,
      paymentMethod,
      specialInstructions,
    });

    console.log(`[ORDER] Placed ${order.orderId} (Room ${order.roomNo}, ₹${order.total})`);

    return sendSuccess(
      res,
      { order, payment },
      201,
      'Order placed successfully.'
    );
  } catch (err) {
    return next(err);
  }
}

export async function getMyOrders(req, res, next) {
  try {
    const orders = await Order.find({ userId: req.user._id }).sort({
      createdAt: -1,
    });
    return sendSuccess(res, { orders });
  } catch (err) {
    return next(err);
  }
}

export async function getOrderById(req, res, next) {
  try {
    const order = await Order.findOne({ orderId: req.params.orderId });
    if (!order) {
      return next(new AppError('Order not found.', 404));
    }

    // Strict ownership enforcement for customers
    if (
      req.user.role === 'customer' &&
      order.userId.toString() !== req.user._id.toString()
    ) {
      return next(new AppError('You do not have permission to view this order.', 403));
    }

    return sendSuccess(res, { order });
  } catch (err) {
    return next(err);
  }
}

export async function getOrderBill(req, res, next) {
  try {
    const order = await Order.findOne({ orderId: req.params.orderId });
    if (!order) {
      return next(new AppError('Order bill not found.', 404));
    }

    if (
      req.user.role === 'customer' &&
      order.userId.toString() !== req.user._id.toString()
    ) {
      return next(new AppError('You do not have permission to view this bill.', 403));
    }

    return sendSuccess(res, {
      bill: {
        billNo: `BILL-${order.orderId}`,
        orderId: order.orderId,
        roomNo: order.roomNo,
        dateTime: order.createdAt,
        items: order.items,
        subtotal: order.subtotal,
        tax: order.tax,
        total: order.total,
        paymentMethod: order.paymentMethod,
        paymentStatus: order.paymentStatus,
        orderStatus: order.orderStatus,
      },
    });
  } catch (err) {
    return next(err);
  }
}
