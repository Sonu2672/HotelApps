import { Server } from 'socket.io';
import { allowedOrigins } from '../config/env.js';
import { resolveUserFromToken } from '../middleware/authMiddleware.js';
import { AUTH_COOKIE_NAME } from '../utils/cookies.js';
import Booking from '../models/Booking.js';

let ioInstance = null;

function parseCookies(cookieHeader = '') {
  const result = {};
  if (!cookieHeader) return result;
  cookieHeader.split(';').forEach((part) => {
    const idx = part.indexOf('=');
    if (idx === -1) return;
    const key = part.slice(0, idx).trim();
    const value = decodeURIComponent(part.slice(idx + 1).trim());
    result[key] = value;
  });
  return result;
}

export function initSocket(httpServer) {
  ioInstance = new Server(httpServer, {
    cors: {
      origin: allowedOrigins,
      credentials: true,
    },
  });

  // Strict Socket.IO authentication using the httpOnly JWT cookie
  ioInstance.use(async (socket, next) => {
    try {
      const cookies = parseCookies(socket.handshake.headers.cookie || '');
      const token = cookies[AUTH_COOKIE_NAME];
      if (!token) {
        return next(new Error('Unauthorized: authentication cookie missing.'));
      }
      const user = await resolveUserFromToken(token);
      if (!user) {
        return next(new Error('Unauthorized: invalid session.'));
      }
      socket.user = user;
      return next();
    } catch {
      return next(new Error('Unauthorized: invalid or expired session.'));
    }
  });

  ioInstance.on('connection', async (socket) => {
    const { user } = socket;
    const userRoom = `user:${user._id.toString()}`;
    socket.join(userRoom);

    if (user.role === 'kitchen' || user.role === 'admin') {
      socket.join('kitchen');
    }
    if (user.role === 'admin') {
      socket.join('admin');
    }
    if (user.role === 'customer') {
      const activeBooking = await Booking.findOne({
        userId: user._id,
        isActive: true,
        bookingStatus: { $in: ['CONFIRMED', 'CHECKED_IN'] },
      }).select('_id bookingId');
      if (activeBooking) {
        socket.join(`booking:${activeBooking.bookingId}`);
      }
    }

    // Do NOT allow clients to join arbitrary rooms via client-supplied IDs
    socket.on('disconnect', () => {
      // clean disconnect handled automatically by Socket.IO
    });
  });

  console.log('[SOCKET] Socket.IO initialized with authenticated rooms.');
  return ioInstance;
}

export function getIO() {
  return ioInstance;
}

export function emitOrderEvent(eventName, payload, { userId, bookingRef }) {
  if (!ioInstance) return;

  if (eventName === 'order:new') {
    ioInstance.to('kitchen').to('admin').emit('order:new', payload);
  } else {
    ioInstance.to('kitchen').to('admin').emit(eventName, payload);
  }

  if (userId) {
    ioInstance.to(`user:${userId.toString()}`).emit(eventName, payload);
  }
  if (bookingRef) {
    ioInstance.to(`booking:${bookingRef}`).emit(eventName, payload);
  }
}
