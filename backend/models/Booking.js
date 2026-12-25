import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema(
  {
    bookingId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    guestId: {
      type: String,
      required: true,
      trim: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    roomNo: {
      type: String,
      required: true,
      trim: true,
    },
    roomType: {
      type: String,
      required: true,
      trim: true,
    },
    checkIn: {
      type: Date,
      required: true,
    },
    checkOut: {
      type: Date,
      required: true,
    },
    numberOfGuests: {
      type: Number,
      required: true,
      min: 1,
      max: 12,
    },
    bookingAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    payment: {
      totalAmount: { type: Number, required: true, min: 0 },
      paidAmount: { type: Number, default: 0, min: 0 },
      method: {
        type: String,
        enum: ['Cash', 'UPI', 'Online'],
        default: 'Cash',
      },
      status: {
        type: String,
        enum: ['Pending', 'Partially Paid', 'Paid'],
        default: 'Pending',
      },
    },
    bookingStatus: {
      type: String,
      enum: ['CONFIRMED', 'CHECKED_IN', 'CHECKED_OUT', 'CANCELLED'],
      default: 'CONFIRMED',
    },
    paymentStatus: {
      type: String,
      enum: ['Pending', 'Partially Paid', 'Paid'],
      default: 'Pending',
    },
    guestAccessTokenHash: {
      type: String,
      select: false,
      default: undefined,
    },
    guestAccessExpiresAt: {
      type: Date,
      default: null,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

bookingSchema.index({ roomNo: 1, isActive: 1, checkIn: 1, checkOut: 1 });
bookingSchema.index({ userId: 1, isActive: 1 });
bookingSchema.index(
  { guestAccessTokenHash: 1 },
  {
    unique: true,
    name: 'uniq_booking_guest_token_hash',
    partialFilterExpression: { guestAccessTokenHash: { $type: 'string' } },
  }
);

const Booking = mongoose.model('Booking', bookingSchema);
export default Booking;
