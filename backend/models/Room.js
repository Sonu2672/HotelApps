import mongoose from 'mongoose';

const roomSchema = new mongoose.Schema(
  {
    roomNo: {
      type: String,
      required: true,
      trim: true,
      unique: true,
    },
    roomType: {
      type: String,
      required: true,
      trim: true,
      enum: ['Deluxe Room', 'Deluxe Suite', 'Executive Room', 'Royal Suite'],
    },
    dailyRate: {
      type: Number,
      required: true,
      min: 0,
    },
    status: {
      type: String,
      enum: ['Available', 'Occupied', 'Maintenance'],
      default: 'Available',
    },
  },
  {
    timestamps: true,
  }
);

const Room = mongoose.model('Room', roomSchema);
export default Room;
