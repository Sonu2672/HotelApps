import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    lastName: {
      type: String,
      trim: true,
      default: '',
      maxlength: 80,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: undefined,
    },
    mobileNumber: {
      type: String,
      trim: true,
      default: undefined,
    },
    googleId: {
      type: String,
      trim: true,
      default: undefined,
    },
    password: {
      type: String,
      select: false,
      default: undefined,
    },
    role: {
      type: String,
      enum: ['admin', 'kitchen', 'customer'],
      default: 'customer',
      required: true,
    },
    guestId: {
      type: String,
      trim: true,
      default: undefined,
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

// Partial unique indexes prevent duplicate null/undefined errors on optional fields
userSchema.index(
  { email: 1 },
  {
    unique: true,
    name: 'uniq_user_email_string',
    partialFilterExpression: { email: { $type: 'string' } },
  }
);

userSchema.index(
  { googleId: 1 },
  {
    unique: true,
    name: 'uniq_user_googleId_string',
    partialFilterExpression: { googleId: { $type: 'string' } },
  }
);

userSchema.index({ role: 1 });

userSchema.methods.toSafeJSON = function () {
  return {
    id: this._id.toString(),
    guestId: this.guestId || null,
    firstName: this.firstName,
    lastName: this.lastName,
    fullName: `${this.firstName} ${this.lastName}`.trim(),
    email: this.email || null,
    mobileNumber: this.mobileNumber || null,
    role: this.role,
    googleLinked: Boolean(this.googleId),
    createdAt: this.createdAt,
  };
};

const User = mongoose.model('User', userSchema);
export default User;
