import { io } from 'socket.io-client';
import { API_URL } from './api.js';

let socket = null;

export function connectKitchenSocket() {
  if (socket) {
    if (!socket.connected) socket.connect();
    return socket;
  }

  socket = io(API_URL, {
    withCredentials: true,
    transports: ['websocket', 'polling'],
  });

  return socket;
}

export function disconnectKitchenSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}
