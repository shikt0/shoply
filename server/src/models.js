import mongoose from 'mongoose';
const { Schema, model } = mongoose;
const ref = (name) => ({ type: Schema.Types.ObjectId, ref: name });
const userSchema = new Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ['customer', 'admin'], default: 'customer' },
    active: { type: Boolean, default: true },
    tokenVersion: { type: Number, default: 0 },
    wishlist: [ref('Product')],
  },
  { timestamps: true },
);
const categorySchema = new Schema(
  { name: { type: String, required: true, unique: true }, description: String },
  { timestamps: true },
);
const productSchema = new Schema(
  {
    name: { type: String, required: true },
    brand: String,
    catalogGroup: {
      type: String,
      enum: ['lifestyle', 'fashion'],
      default: 'lifestyle',
      index: true,
    },
    displayOrder: { type: Number, default: 100 },
    description: String,
    category: { ...ref('Category'), required: true },
    price: { type: Number, required: true, min: 0 },
    compareAt: { type: Number, default: 0 },
    images: [String],
    inventory: { type: Number, min: 0, required: true },
    featured: { type: Boolean, default: false },
    active: { type: Boolean, default: true },
    rating: { type: Number, default: 0 },
    reviewCount: { type: Number, default: 0 },
  },
  { timestamps: true },
);
productSchema.index({ active: 1, category: 1, price: 1 });
productSchema.index({ name: 'text', description: 'text', brand: 'text' });
const reviewSchema = new Schema(
  {
    user: { ...ref('User'), required: true },
    product: { ...ref('Product'), required: true },
    name: String,
    rating: { type: Number, min: 1, max: 5 },
    comment: String,
  },
  { timestamps: true },
);
reviewSchema.index({ user: 1, product: 1 }, { unique: true });
const couponSchema = new Schema(
  {
    code: { type: String, unique: true, required: true },
    percent: { type: Number, min: 1, max: 70 },
    minSubtotal: { type: Number, default: 0 },
    expiresAt: Date,
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);
const orderSchema = new Schema(
  {
    user: { ...ref('User'), required: true },
    requestKey: { type: String, required: true },
    items: [
      { product: ref('Product'), name: String, image: String, price: Number, quantity: Number },
    ],
    shipping: {
      name: String,
      address: String,
      city: String,
      postalCode: String,
      country: String,
      phone: String,
    },
    subtotal: Number,
    discount: Number,
    shippingCost: Number,
    total: Number,
    coupon: String,
    paymentMethod: { type: String, enum: ['cod'], default: 'cod' },
    status: {
      type: String,
      enum: ['Placed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'],
      default: 'Placed',
    },
    history: [{ status: String, date: { type: Date, default: Date.now } }],
  },
  { timestamps: true },
);
orderSchema.index({ user: 1, requestKey: 1 }, { unique: true });
orderSchema.index({ user: 1, createdAt: -1 });
export const User = model('User', userSchema);
export const Category = model('Category', categorySchema);
export const Product = model('Product', productSchema);
export const Review = model('Review', reviewSchema);
export const Coupon = model('Coupon', couponSchema);
export const Order = model('Order', orderSchema);
