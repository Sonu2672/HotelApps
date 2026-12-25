import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDatabase } from '../config/db.js';
import User from '../models/User.js';
import Room from '../models/Room.js';
import Category from '../models/Category.js';
import Food from '../models/Food.js';

dotenv.config();

const ADMIN_EMAIL = (process.env.SEED_ADMIN_EMAIL || 'admin@royalstay.com').toLowerCase();
const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD || '';
const KITCHEN_EMAIL = (process.env.SEED_KITCHEN_EMAIL || 'kitchen@royalstay.com').toLowerCase();
const KITCHEN_PASSWORD = process.env.SEED_KITCHEN_PASSWORD || '';

const ROOMS = [
  { roomNo: '101', roomType: 'Deluxe Suite', dailyRate: 1500, status: 'Available' },
  { roomNo: '102', roomType: 'Executive Room', dailyRate: 1200, status: 'Available' },
  { roomNo: '105', roomType: 'Deluxe Suite', dailyRate: 1500, status: 'Available' },
  { roomNo: '106', roomType: 'Deluxe Room', dailyRate: 1400, status: 'Available' },
  { roomNo: '107', roomType: 'Royal Suite', dailyRate: 2400, status: 'Available' },
  { roomNo: '108', roomType: 'Executive Room', dailyRate: 1200, status: 'Available' },
  { roomNo: '203', roomType: 'Deluxe Room', dailyRate: 1400, status: 'Available' },
  { roomNo: '204', roomType: 'Deluxe Room', dailyRate: 1400, status: 'Available' },
  { roomNo: '205', roomType: 'Royal Suite', dailyRate: 2400, status: 'Available' },
];

const CATEGORIES = [
  { name: 'Breakfast', description: 'Morning classics, teas, coffees & sandwiches', active: true },
  { name: 'Lunch', description: 'Hearty thalis, sides & midday favorites', active: true },
  { name: 'Dinner', description: 'Evening pizzas, burgers & chef specials', active: true },
];

const FOODS = [
  {
    slug: 'masala-tea',
    name: 'Masala Tea',
    categoryName: 'Breakfast',
    price: 20,
    rating: 4.5,
    reviewsLabel: '320+ reviews',
    isVeg: true,
    availability: true,
    timing: '6 AM – 10 PM',
    description:
      'Freshly brewed Indian chai infused with crushed cardamom, ginger, cinnamon, and aromatic spices.',
    image: '/images/food_masala_tea.jpg',
  },
  {
    slug: 'veg-thali',
    name: 'Veg Thali',
    categoryName: 'Lunch',
    price: 120,
    rating: 4.6,
    reviewsLabel: '1.2k+ reviews',
    isVeg: true,
    availability: true,
    timing: '12 PM – 11 PM',
    description:
      'Complete Indian thali with paneer curry, yellow dal, raita, steamed rice, butter roti, salad, and dessert.',
    image: '/images/food_veg_thali.jpg',
  },
  {
    slug: 'paneer-pizza',
    name: 'Paneer Pizza',
    categoryName: 'Dinner',
    price: 180,
    rating: 4.7,
    reviewsLabel: '680+ reviews',
    isVeg: true,
    availability: true,
    timing: '12 PM – 11 PM',
    description:
      'Hand-tossed crust topped with spiced paneer tikka cubes, bell peppers, onions, and golden mozzarella.',
    image: '/images/food_paneer_pizza.jpg',
  },
  {
    slug: 'sandwich',
    name: 'Sandwich',
    categoryName: 'Breakfast',
    price: 80,
    rating: 4.4,
    reviewsLabel: '410+ reviews',
    isVeg: true,
    availability: true,
    timing: '7 AM – 11 AM',
    description:
      'Crisp golden toasted vegetable club sandwich layered with fresh lettuce, tomato, cucumber, and cheese.',
    image: '/images/food_sandwich.jpg',
  },
  {
    slug: 'cold-coffee',
    name: 'Cold Coffee',
    categoryName: 'Breakfast',
    price: 90,
    rating: 4.5,
    reviewsLabel: '540+ reviews',
    isVeg: true,
    availability: true,
    timing: '9 AM – 10 PM',
    description:
      'Chilled creamy espresso coffee blended with milk, ice, whipped foam, and rich chocolate drizzle.',
    image: '/images/food_cold_coffee.jpg',
  },
  {
    slug: 'french-fries',
    name: 'French Fries',
    categoryName: 'Lunch',
    price: 70,
    rating: 4.3,
    reviewsLabel: '290+ reviews',
    isVeg: true,
    availability: true,
    timing: '12 PM – 11 PM',
    description:
      'Golden crispy salted potato fries served hot with classic tomato ketchup.',
    image: '/images/food_french_fries.jpg',
  },
  {
    slug: 'veg-burger',
    name: 'Veg Burger',
    categoryName: 'Dinner',
    price: 100,
    rating: 4.6,
    reviewsLabel: '470+ reviews',
    isVeg: true,
    availability: true,
    timing: '12 PM – 11 PM',
    description:
      'Crispy herb-spiced veggie patty topped with melted cheddar, lettuce, tomato, and signature sauce.',
    image: '/images/food_burger.jpg',
  },
  {
    slug: 'spring-roll',
    name: 'Spring Roll',
    categoryName: 'Dinner',
    price: 90,
    rating: 4.4,
    reviewsLabel: '350+ reviews',
    isVeg: true,
    availability: false,
    timing: '5 PM – 10 PM',
    description:
      'Crispy Asian vegetable spring rolls served with tangy sweet chili dipping sauce.',
    image: '/images/food_spring_roll.jpg',
  },
];

async function runSeed() {
  if (!ADMIN_PASSWORD || !KITCHEN_PASSWORD) {
    throw new Error(
      'Set SEED_ADMIN_PASSWORD and SEED_KITCHEN_PASSWORD in backend/.env before running the seed script.'
    );
  }

  await connectDatabase();

  // Upsert Admin & Kitchen users without dropping any existing data
  const adminHash = await bcrypt.hash(ADMIN_PASSWORD, 12);
  await User.findOneAndUpdate(
    { email: ADMIN_EMAIL },
    {
      $setOnInsert: {
        firstName: 'Priya',
        lastName: 'Admin',
        email: ADMIN_EMAIL,
        role: 'admin',
        isActive: true,
      },
      $set: { password: adminHash },
    },
    { upsert: true, new: true }
  );

  const kitchenHash = await bcrypt.hash(KITCHEN_PASSWORD, 12);
  await User.findOneAndUpdate(
    { email: KITCHEN_EMAIL },
    {
      $setOnInsert: {
        firstName: 'Chef',
        lastName: 'Ramesh',
        email: KITCHEN_EMAIL,
        role: 'kitchen',
        isActive: true,
      },
      $set: { password: kitchenHash },
    },
    { upsert: true, new: true }
  );

  // Upsert Rooms without overwriting occupied status of existing rooms
  for (const room of ROOMS) {
    await Room.findOneAndUpdate(
      { roomNo: room.roomNo },
      { $setOnInsert: room },
      { upsert: true, new: true }
    );
  }

  // Upsert Categories
  const categoryMap = new Map();
  for (const cat of CATEGORIES) {
    const doc = await Category.findOneAndUpdate(
      { name: cat.name },
      { $setOnInsert: cat },
      { upsert: true, new: true }
    );
    categoryMap.set(cat.name, doc._id);
  }

  // Upsert Foods
  for (const item of FOODS) {
    await Food.findOneAndUpdate(
      { slug: item.slug },
      {
        $set: {
          ...item,
          category: categoryMap.get(item.categoryName),
        },
      },
      { upsert: true, new: true }
    );
  }

  console.log('[SEED] Completed safely (non-destructive upserts).');
  await mongoose.disconnect();
}

runSeed().catch((err) => {
  console.error('[SEED ERROR]', err.message);
  process.exit(1);
});
