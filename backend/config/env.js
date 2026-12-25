import dotenv from 'dotenv';

dotenv.config();

const nodeEnv = process.env.NODE_ENV || 'development';
const isProduction = nodeEnv === 'production';

function stripTrailingSlash(url) {
  return (url || '').replace(/\/+$/, '');
}

export const env = {
  nodeEnv,
  isProduction,
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGO_URI || '',
  jwtSecret: process.env.JWT_SECRET || '',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  customerUrl: stripTrailingSlash(process.env.CUSTOMER_URL || 'http://localhost:5173'),
  adminUrl: stripTrailingSlash(process.env.ADMIN_URL || 'http://localhost:5174'),
  kitchenUrl: stripTrailingSlash(process.env.KITCHEN_URL || 'http://localhost:5175'),
  googleClientId: process.env.GOOGLE_CLIENT_ID || '',
  googleClientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
  googleCallbackUrl:
    process.env.GOOGLE_CALLBACK_URL || 'http://localhost:5000/api/auth/google/callback',
  razorpayKeyId: process.env.RAZORPAY_KEY_ID || '',
  razorpayKeySecret: process.env.RAZORPAY_KEY_SECRET || '',
  taxRate: Number.isFinite(Number(process.env.TAX_RATE))
    ? Number(process.env.TAX_RATE)
    : 0.05,
};

export const allowedOrigins = [
  env.customerUrl,
  env.adminUrl,
  env.kitchenUrl,
].filter(Boolean);

export const isGoogleOAuthConfigured = Boolean(
  env.googleClientId && env.googleClientSecret && env.googleCallbackUrl
);

export const isRazorpayConfigured = Boolean(
  env.razorpayKeyId && env.razorpayKeySecret
);

export function validateRequiredEnv() {
  const missing = [];
  if (!env.mongoUri) missing.push('MONGO_URI');
  if (!env.jwtSecret) missing.push('JWT_SECRET');
  if (env.jwtSecret && env.jwtSecret.length < 16) {
    throw new Error('JWT_SECRET must be at least 16 characters long.');
  }
  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variable(s): ${missing.join(', ')}. Configure backend/.env before starting.`
    );
  }
}
