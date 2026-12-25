import mongoose from 'mongoose';
import { env } from './env.js';

let supportsTransactions = null;

export async function connectDatabase() {
  if (!env.mongoUri) {
    throw new Error('MONGO_URI is not configured.');
  }

  mongoose.set('strictQuery', true);

  await mongoose.connect(env.mongoUri, {
    serverSelectionTimeoutMS: 10000,
  });

  // Detect replica set support safely (local standalone mongod does not support multi-doc transactions)
  try {
    const admin = mongoose.connection.db.admin();
    const status = await admin.command({ hello: 1 });
    supportsTransactions = Boolean(status.setName || status.msg === 'isdbgrid');
  } catch {
    supportsTransactions = false;
  }

  console.log(
    `[DB] Connected to MongoDB (${mongoose.connection.name}) | Transactions: ${
      supportsTransactions ? 'enabled' : 'standalone fallback'
    }`
  );
}

export async function runWithTransaction(work) {
  if (!supportsTransactions) {
    return work(null);
  }

  const session = await mongoose.startSession();
  try {
    let result;
    await session.withTransaction(async () => {
      result = await work(session);
    });
    return result;
  } finally {
    await session.endSession();
  }
}

export function getDbConnectionState() {
  const states = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };
  return states[mongoose.connection.readyState] || 'unknown';
}
