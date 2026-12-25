import { env } from '../config/env.js';
import { runWithTransaction } from '../config/db.js';
import Booking from '../models/Booking.js';
import Food from '../models/Food.js';
import Order from '../models/Order.js';
import Payment from '../models/Payment.js';
import { AppError } from '../utils/apiResponse.js';
import { generatePrefixedId } from '../utils/generateId.js';
import { emitOrderEvent } from '../sockets/socket.js';

// Controlled Kitchen status transition rules
export const ALLOWED_STATUS_TRANSITIONS = {
  PLACED: ['PREPARING', 'CANCELLED'],
  PREPARING: ['READY'],
  READY: ['DELIVERED'],
  DELIVERED: [],
  CANCELLED: [],
};

const EVENT_BY_STATUS = {
  PREPARING: 'order:preparing',
  READY: 'order:ready',
  DELIVERED: 'order:delivered',
};

function sanitizeKitchenOrder(order) {
  return {
    orderId: order.orderId,
    roomNo: order.roomNo,
    orderStatus: order.orderStatus,
    specialInstructions: order.specialInstructions,
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
    items: order.items.map((item) => ({
      name: item.name,
      image: item.image,
      quantity: item.quantity,
    })),
  };
}

export async function createCustomerOrder({
  user,
  items,
  paymentMethod,
  specialInstructions = '',
}) {
  if (!Array.isArray(items) || items.length === 0) {
    throw new AppError('Order must include at least one food item.', 400);
  }

  const allowedMethods = ['Cash', 'Room Bill', 'UPI', 'Online Payment'];
  if (!allowedMethods.includes(paymentMethod)) {
    throw new AppError('Invalid payment method.', 400);
  }

  const booking = await Booking.findOne({
    userId: user._id,
    isActive: true,
    bookingStatus: { $in: ['CONFIRMED', 'CHECKED_IN'] },
  }).sort({ createdAt: -1 });

  if (!booking) {
    throw new AppError(
      'No active booking found for this guest. Please check in or re-scan your room QR.',
      403
    );
  }

  // Always retrieve authoritative current prices & availability from MongoDB
  const foodIds = items.map((i) => i.foodId || i.id).filter(Boolean);
  const foodDocs = await Food.find({
    $or: [
      { _id: { $in: foodIds.filter((id) => /^[0-9a-fA-F]{24}$/.test(String(id))) } },
      { slug: { $in: foodIds.map(String) } },
    ],
  });

  const foodByKey = new Map();
  foodDocs.forEach((doc) => {
    foodByKey.set(doc._id.toString(), doc);
    foodByKey.set(doc.slug, doc);
  });

  const normalizedItems = [];
  let subtotal = 0;

  for (const entry of items) {
    const key = String(entry.foodId || entry.id || '');
    const qty = Number(entry.quantity);

    if (!Number.isInteger(qty) || qty < 1 || qty > 50) {
      throw new AppError('Item quantity must be an integer between 1 and 50.', 400);
    }

    const food = foodByKey.get(key);
    if (!food) {
      throw new AppError(`Food item not found: ${key}`, 404);
    }
    if (!food.availability) {
      throw new AppError(`${food.name} is currently unavailable.`, 409);
    }

    const lineTotal = food.price * qty;
    subtotal += lineTotal;

    normalizedItems.push({
      foodId: food._id,
      slug: food.slug,
      name: food.name,
      image: food.image,
      unitPrice: food.price,
      quantity: qty,
      lineTotal,
    });
  }

  const tax = Math.round(subtotal * env.taxRate);
  const total = subtotal + tax;

  const orderPaymentStatus =
    paymentMethod === 'Room Bill' || paymentMethod === 'Cash'
      ? 'Added to Room Bill'
      : 'Pending';
  const paymentRecordStatus =
    paymentMethod === 'Room Bill' || paymentMethod === 'Cash'
      ? 'ADDED_TO_ROOM_BILL'
      : 'PENDING';

  const orderId = generatePrefixedId('ORD');
  const paymentId = generatePrefixedId('PAY');

  const { order, payment } = await runWithTransaction(async (session) => {
    const opts = session ? { session } : {};

    const createdOrders = await Order.create(
      [
        {
          orderId,
          bookingId: booking._id,
          bookingRef: booking.bookingId,
          userId: user._id,
          roomNo: booking.roomNo,
          items: normalizedItems,
          subtotal,
          tax,
          total,
          paymentMethod,
          paymentStatus: orderPaymentStatus,
          orderStatus: 'PLACED',
          statusHistory: [{ status: 'PLACED', at: new Date() }],
          specialInstructions: String(specialInstructions || '').trim().slice(0, 400),
        },
      ],
      opts
    );

    const createdPayments = await Payment.create(
      [
        {
          paymentId,
          orderId: createdOrders[0]._id,
          orderRef: createdOrders[0].orderId,
          bookingId: booking._id,
          userId: user._id,
          amount: total,
          method: paymentMethod,
          status: paymentRecordStatus,
        },
      ],
      opts
    );

    return { order: createdOrders[0], payment: createdPayments[0] };
  });

  // Notify Kitchen & Admin in real time (Kitchen receives operational payload without pricing/billing)
  emitOrderEvent('order:new', sanitizeKitchenOrder(order), {
    userId: user._id,
    bookingRef: booking.bookingId,
  });

  return { order, payment };
}

export async function transitionKitchenOrderStatus(orderId, nextStatus) {
  const order = await Order.findOne({ orderId });
  if (!order) {
    throw new AppError('Order not found.', 404);
  }

  const allowed = ALLOWED_STATUS_TRANSITIONS[order.orderStatus] || [];
  if (!allowed.includes(nextStatus)) {
    throw new AppError(
      `Invalid status transition: ${order.orderStatus} → ${nextStatus}.`,
      400
    );
  }

  order.orderStatus = nextStatus;
  order.statusHistory.push({ status: nextStatus, at: new Date() });
  await order.save();

  console.log(`[ORDER] ${order.orderId} transitioned to ${nextStatus}`);

  const eventName = EVENT_BY_STATUS[nextStatus];
  if (eventName) {
    emitOrderEvent(
      eventName,
      {
        orderId: order.orderId,
        roomNo: order.roomNo,
        orderStatus: order.orderStatus,
        statusHistory: order.statusHistory,
        updatedAt: order.updatedAt,
      },
      {
        userId: order.userId,
        bookingRef: order.bookingRef,
      }
    );
  }

  return sanitizeKitchenOrder(order);
}

export { sanitizeKitchenOrder };
