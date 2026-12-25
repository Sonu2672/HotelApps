import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema(
  {
    foodId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Food',
      required: true,
    },
    slug: {
      type: String,
      default: '',
    },
    name: {
      type: String,
      required: true,
    },
    image: {
      type: String,
      default: '',
    },
    unitPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
      max: 50,
    },
    lineTotal: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    bookingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      required: true,
    },
    bookingRef: {
      type: String,
      required: true,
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
    items: {
      type: [orderItemSchema],
      required: true,
      validate: [(v) => Array.isArray(v) && v.length > 0, 'Order must contain at least one item.'],
    },
    subtotal: {
      type: Number,
      required: true,
      min: 0,
    },
    tax: {
      type: Number,
      required: true,
      min: 0,
    },
    total: {
      type: Number,
      required: true,
      min: 0,
    },
    paymentMethod: {
      type: String,
      enum: ['Cash', 'Room Bill', 'UPI', 'Online Payment'],
      required: true,
    },
    paymentStatus: {
      type: String,
      enum: ['Pending', 'Added to Room Bill', 'Paid', 'Failed'],
      default: 'Pending',
    },
    orderStatus: {
      type: String,
      enum: ['PLACED', 'PREPARING', 'READY', 'DELIVERED', 'CANCELLED'],
      default: 'PLACED',
    },
    statusHistory: [
      {
        status: {
          type: String,
          enum: ['PLACED', 'PREPARING', 'READY', 'DELIVERED', 'CANCELLED'],
        },
        at: { type: Date, default: Date.now },
      },
    ],
    specialInstructions: {
      type: String,
      trim: true,
      default: '',
      maxlength: 400,
    },
  },
  {
    timestamps: true,
  }
);

orderSchema.index({ userId: 1, createdAt: -1 });
orderSchema.index({ orderStatus: 1, createdAt: 1 });
orderSchema.index({ bookingId: 1, createdAt: -1 });

const Order = mongoose.model('Order', orderSchema);
export default Order;
