import Booking from '../models/Booking.js';
import Order from '../models/Order.js';
import Room from '../models/Room.js';
import Payment from '../models/Payment.js';
import { AppError, sendSuccess } from '../utils/apiResponse.js';

export async function getDashboardSummary(req, res, next) {
  try {
    const [rooms, orders, bookings, payments] = await Promise.all([
      Room.find().sort({ roomNo: 1 }),
      Order.find().sort({ createdAt: -1 }).limit(50),
      Booking.find({ isActive: true }),
      Payment.find(),
    ]);

    const totalOrders = orders.length;
    const pendingOrders = orders.filter(
      (o) => o.orderStatus === 'PLACED' || o.orderStatus === 'PREPARING'
    ).length;

    const totalOrderSales = orders.reduce((sum, o) => sum + (o.total || 0), 0);
    const totalBookingPaid = bookings.reduce(
      (sum, b) => sum + (b.payment?.paidAmount || 0),
      0
    );
    const occupiedRooms = rooms.filter((r) => r.status === 'Occupied').length;
    const availableRooms = rooms.filter((r) => r.status === 'Available').length;
    const maintenanceRooms = rooms.filter((r) => r.status === 'Maintenance').length;

    // Build 7-day sales & order buckets (Mon..Sun)
    const dayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const salesByDay = [0, 0, 0, 0, 0, 0, 0];
    const ordersByDay = [0, 0, 0, 0, 0, 0, 0];

    orders.forEach((order) => {
      const jsDay = new Date(order.createdAt).getDay(); // 0=Sun..6=Sat
      const idx = jsDay === 0 ? 6 : jsDay - 1;
      salesByDay[idx] += order.total || 0;
      ordersByDay[idx] += 1;
    });

    // Attach food totals per room for Billing & Invoicing panel
    const foodTotalsByRoom = {};
    orders.forEach((o) => {
      foodTotalsByRoom[o.roomNo] = (foodTotalsByRoom[o.roomNo] || 0) + (o.total || 0);
    });

    const roomSummaries = rooms.map((r) => {
      const activeBooking = bookings.find((b) => b.roomNo === r.roomNo);
      return {
        roomNo: r.roomNo,
        roomType: r.roomType,
        dailyRate: r.dailyRate,
        status: r.status,
        rent: activeBooking?.bookingAmount ?? r.dailyRate,
        food: foodTotalsByRoom[r.roomNo] || 0,
        extra: 0,
        discount: 0,
        bookingId: activeBooking?.bookingId || null,
      };
    });

    return sendSuccess(res, {
      metrics: {
        totalOrders,
        totalSales: totalOrderSales,
        totalBookingPaid,
        occupiedRooms,
        availableRooms,
        maintenanceRooms,
        totalRooms: rooms.length,
        pendingOrders,
        paymentsCount: payments.length,
      },
      rooms: roomSummaries,
      recentOrders: orders.slice(0, 10),
      charts: {
        labels: dayLabels,
        salesByDay,
        ordersByDay,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function listRooms(req, res, next) {
  try {
    const rooms = await Room.find().sort({ roomNo: 1 });
    return sendSuccess(res, { rooms });
  } catch (err) {
    return next(err);
  }
}

export async function createRoom(req, res, next) {
  try {
    const { roomNo, roomType, dailyRate } = req.body;
    const room = await Room.create({
      roomNo: String(roomNo).trim(),
      roomType,
      dailyRate: Number(dailyRate),
      status: 'Available',
    });
    return sendSuccess(res, { room }, 201, 'Room added successfully.');
  } catch (err) {
    return next(err);
  }
}

export async function listAdminOrders(req, res, next) {
  try {
    const orders = await Order.find().sort({ createdAt: -1 }).limit(100);
    return sendSuccess(res, { orders });
  } catch (err) {
    return next(err);
  }
}

export async function getRoomBill(req, res, next) {
  try {
    const roomNo = String(req.params.roomNo).trim();
    const room = await Room.findOne({ roomNo });
    if (!room) {
      return next(new AppError('Room not found.', 404));
    }
    const activeBooking = await Booking.findOne({ roomNo, isActive: true }).sort({
      createdAt: -1,
    });
    const orders = activeBooking
      ? await Order.find({ bookingId: activeBooking._id })
      : await Order.find({ roomNo });

    const foodTotal = orders.reduce((sum, o) => sum + (o.total || 0), 0);
    const rent = activeBooking?.bookingAmount ?? room.dailyRate;

    return sendSuccess(res, {
      roomNo,
      roomType: room.roomType,
      bookingId: activeBooking?.bookingId || null,
      rent,
      food: foodTotal,
      extra: 0,
      discount: 0,
      total: rent + foodTotal,
    });
  } catch (err) {
    return next(err);
  }
}
