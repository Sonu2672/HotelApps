import mongoose from 'mongoose';

const foodSchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    image: {
      type: String,
      trim: true,
      default: '',
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: true,
    },
    categoryName: {
      type: String,
      required: true,
      trim: true,
    },
    isVeg: {
      type: Boolean,
      default: true,
    },
    availability: {
      type: Boolean,
      default: true,
    },
    timing: {
      type: String,
      trim: true,
      default: '7 AM – 11 PM',
    },
    rating: {
      type: Number,
      default: 4.5,
      min: 0,
      max: 5,
    },
    reviewsLabel: {
      type: String,
      default: '100+ reviews',
    },
  },
  {
    timestamps: true,
  }
);

foodSchema.index({ category: 1, availability: 1 });
foodSchema.index({ name: 'text', description: 'text' });

const Food = mongoose.model('Food', foodSchema);
export default Food;
