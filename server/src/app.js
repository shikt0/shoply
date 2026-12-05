import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { z } from 'zod';
import { User, Product, Category, Review, Coupon, Order } from './models.js';
import * as v from './validation.js';
import { HttpError, calculateCart, placeOrder, changeStatus } from './commerce.js';
const publicUser = (u) => ({
  _id: u._id,
  name: u.name,
  email: u.email,
  role: u.role,
  wishlist: u.wishlist,
  active: u.active,
});
export function createApp({
  secret,
  origins = ['http://localhost:5188', 'http://127.0.0.1:5188'],
  production = false,
} = {}) {
  if (!secret || secret.length < 32)
    throw new Error('JWT_SECRET must contain at least 32 characters');
  const app = express();
  app.disable('x-powered-by');
  if (production) app.set('trust proxy', 1);
  app.use(helmet());
  app.use(cors({ origin: origins, credentials: true }));
  app.use(express.json({ limit: '64kb' }));
  app.use(cookieParser());
  app.use(
    '/api',
    rateLimit({
      windowMs: 15 * 60 * 1000,
      limit: 600,
      standardHeaders: 'draft-8',
      legacyHeaders: false,
    }),
  );
  // Reject cross-origin mutations, including requests carrying a stolen CSRF token.
  app.use('/api', (req, res, next) => {
    if (
      !['GET', 'HEAD', 'OPTIONS'].includes(req.method) &&
      req.headers.origin &&
      !origins.includes(req.headers.origin)
    )
      return next(new HttpError(403, 'Origin not allowed'));
    next();
  });
  const cookieOptions = {
    httpOnly: true,
    secure: production,
    sameSite: 'lax',
    path: '/api',
    maxAge: 7 * 86400000,
  };
  const issueSession = (res, user) =>
    res.cookie(
      'shoply_session',
      jwt.sign({ sub: String(user._id), version: user.tokenVersion }, secret, {
        expiresIn: '7d',
        issuer: 'shoply',
        audience: 'shoply-web',
      }),
      cookieOptions,
    );
  const auth = async (req, res, next) => {
    try {
      const payload = jwt.verify(req.cookies.shoply_session || '', secret, {
        issuer: 'shoply',
        audience: 'shoply-web',
        algorithms: ['HS256'],
      });
      req.user = await User.findById(payload.sub);
      if (!req.user?.active || req.user.tokenVersion !== payload.version) throw new Error();
      next();
    } catch {
      next(new HttpError(401, 'Please sign in to continue'));
    }
  };
  const admin = (req, res, next) =>
    req.user.role === 'admin' ? next() : next(new HttpError(403, 'Administrator access required'));
  // Custom header forces preflight and prevents form-based CSRF. CORS only allows configured storefront origins.
  app.use('/api', (req, res, next) =>
    !['GET', 'HEAD', 'OPTIONS'].includes(req.method) && req.headers['x-shoply-client'] !== 'web'
      ? next(new HttpError(403, 'Missing request protection header'))
      : next(),
  );
  const authLimit = rateLimit({
    windowMs: 15 * 60000,
    limit: 30,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
  });
  app.get('/api/health', (req, res) =>
    res
      .status(mongoose.connection.readyState === 1 ? 200 : 503)
      .json({ status: mongoose.connection.readyState === 1 ? 'ok' : 'unavailable' }),
  );
  app.post('/api/auth/register', authLimit, async (req, res) => {
    const data = v.register.parse(req.body);
    const user = await User.create({ ...data, password: await bcrypt.hash(data.password, 12) });
    issueSession(res, user);
    res.status(201).json(publicUser(user));
  });
  app.post('/api/auth/login', authLimit, async (req, res) => {
    const data = v.login.parse(req.body);
    const user = await User.findOne({ email: data.email }).select('+password');
    const hash = user?.password || '$2b$12$Q8Y6MHaQH4iHSENUDkB1lOAvOQBl8UqbS5Lvrb7ynmDj2sRMrP2SK';
    const valid = await bcrypt.compare(data.password, hash);
    if (!user?.active || !valid) throw new HttpError(401, 'Email or password is incorrect');
    issueSession(res, user);
    res.json(publicUser(user));
  });
  app.post('/api/auth/logout', auth, async (req, res) => {
    await User.updateOne({ _id: req.user._id }, { $inc: { tokenVersion: 1 } });
    res.clearCookie('shoply_session', cookieOptions);
    res.json({ message: 'Signed out' });
  });
  app.get('/api/auth/me', auth, (req, res) => res.json(publicUser(req.user)));
  app.patch('/api/auth/me', auth, async (req, res) => {
    const data = v.profile.parse(req.body);
    req.user.name = data.name;
    if (data.newPassword) {
      const user = await User.findById(req.user._id).select('+password');
      if (!data.currentPassword || !(await bcrypt.compare(data.currentPassword, user.password)))
        throw new HttpError(400, 'Current password is incorrect');
      req.user.password = await bcrypt.hash(data.newPassword, 12);
      req.user.tokenVersion += 1;
    }
    await req.user.save();
    issueSession(res, req.user);
    res.json(publicUser(req.user));
  });
  app.get('/api/categories', async (req, res) => res.json(await Category.find().sort({ name: 1 })));
  app.get('/api/products', async (req, res) => {
    const q = v.listing.parse(req.query);
    const filter = { active: true };
    if (q.collection) filter.catalogGroup = q.collection;
    if (q.deals === 'true') filter.$expr = { $gt: ['$compareAt', '$price'] };
    if (q.q) filter.$text = { $search: q.q };
    if (q.category) filter.category = q.category;
    if (q.featured) filter.featured = q.featured === 'true';
    if (q.min !== undefined || q.max !== undefined)
      filter.price = {
        ...(q.min !== undefined ? { $gte: q.min } : {}),
        ...(q.max !== undefined ? { $lte: q.max } : {}),
      };
    const sort = {
      newest: { createdAt: -1, _id: 1 },
      'price-asc': { price: 1, _id: 1 },
      'price-desc': { price: -1, _id: 1 },
      rating: { rating: -1, _id: 1 },
    }[q.sort];
    const [products, total] = await Promise.all([
      Product.find(filter)
        .populate('category')
        .sort(sort)
        .skip((q.page - 1) * q.limit)
        .limit(q.limit),
      Product.countDocuments(filter),
    ]);
    res.json({ products, total, page: q.page, pages: Math.ceil(total / q.limit) });
  });
  app.get('/api/products/:id', async (req, res) => {
    const product = await Product.findOne({
      _id: v.id.parse(req.params.id),
      active: true,
    }).populate('category');
    if (!product) throw new HttpError(404, 'Product not found');
    res.json(product);
  });
  app.get('/api/products/:id/reviews', async (req, res) =>
    res.json(
      await Review.find({ product: v.id.parse(req.params.id) })
        .sort({ createdAt: -1 })
        .limit(100),
    ),
  );
  app.post('/api/products/:id/reviews', auth, async (req, res) => {
    const product = v.id.parse(req.params.id),
      data = v.review.parse(req.body);
    if (
      !(await Order.exists({ user: req.user._id, 'items.product': product, status: 'Delivered' }))
    )
      throw new HttpError(403, 'Reviews are available after your order is delivered');
    await mongoose.connection.transaction(async (session) => {
      await Review.findOneAndUpdate(
        { user: req.user._id, product },
        { ...data, name: req.user.name },
        { upsert: true, session },
      );
      const reviews = await Review.find({ product }).session(session);
      await Product.updateOne(
        { _id: product },
        {
          rating: reviews.reduce((n, r) => n + r.rating, 0) / reviews.length,
          reviewCount: reviews.length,
        },
        { session },
      );
    });
    res.status(201).json({ message: 'Review saved' });
  });
  app.get('/api/wishlist', auth, async (req, res) =>
    res.json(
      await Product.find({ _id: { $in: req.user.wishlist }, active: true }).populate('category'),
    ),
  );
  app.put('/api/wishlist/:id', auth, async (req, res) => {
    const id = v.id.parse(req.params.id);
    if (!(await Product.exists({ _id: id, active: true })))
      throw new HttpError(404, 'Product not found');
    await User.updateOne({ _id: req.user._id }, { $addToSet: { wishlist: id } });
    res.json({ message: 'Saved to wishlist' });
  });
  app.delete('/api/wishlist/:id', auth, async (req, res) => {
    await User.updateOne({ _id: req.user._id }, { $pull: { wishlist: v.id.parse(req.params.id) } });
    res.json({ message: 'Removed from wishlist' });
  });
  app.post('/api/cart/quote', async (req, res) =>
    res.json(await calculateCart(v.cart.parse(req.body))),
  );
  app.post('/api/orders', auth, async (req, res) =>
    res.status(201).json(await placeOrder(req.user._id, v.checkout.parse(req.body))),
  );
  app.get('/api/orders', auth, async (req, res) =>
    res.json(await Order.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(100)),
  );
  app.get('/api/orders/:id', auth, async (req, res) => {
    const order = await Order.findOne({
      _id: v.id.parse(req.params.id),
      ...(req.user.role === 'admin' ? {} : { user: req.user._id }),
    });
    if (!order) throw new HttpError(404, 'Order not found');
    res.json(order);
  });
  app.use('/api/admin', auth, admin);
  app.get('/api/admin/categories', async (req, res) =>
    res.json(await Category.find().sort({ name: 1 })),
  );
  app.get('/api/admin/stats', async (req, res) => {
    const [revenue, orders, customers, products, recent] = await Promise.all([
      Order.aggregate([
        { $match: { status: 'Delivered' } },
        { $group: { _id: null, total: { $sum: '$total' } } },
      ]),
      Order.countDocuments(),
      User.countDocuments({ role: 'customer' }),
      Product.countDocuments({ active: true }),
      Order.find().populate('user', 'name email').sort({ createdAt: -1 }).limit(5),
    ]);
    res.json({ revenue: revenue[0]?.total || 0, orders, customers, products, recent });
  });
  app.get('/api/admin/products', async (req, res) =>
    res.json(
      await Product.find({ active: true }).populate('category').sort({ createdAt: -1 }).limit(500),
    ),
  );
  const validateCategory = async (data) => {
    if (!(await Category.exists({ _id: data.category })))
      throw new HttpError(400, 'Category not found');
  };
  app.post('/api/admin/products', async (req, res) => {
    const data = v.product.parse(req.body);
    await validateCategory(data);
    res.status(201).json(await Product.create(data));
  });
  app.patch('/api/admin/products/:id', async (req, res) => {
    const data = v.product.parse(req.body);
    await validateCategory(data);
    const product = await Product.findOneAndUpdate(
      { _id: v.id.parse(req.params.id), active: true },
      data,
      { new: true, runValidators: true },
    );
    if (!product) throw new HttpError(404, 'Product not found');
    res.json(product);
  });
  app.delete('/api/admin/products/:id', async (req, res) => {
    const p = await Product.findByIdAndUpdate(v.id.parse(req.params.id), { active: false });
    if (!p) throw new HttpError(404, 'Product not found');
    res.json({ message: 'Product archived' });
  });
  app.post('/api/admin/categories', async (req, res) =>
    res.status(201).json(await Category.create(v.category.parse(req.body))),
  );
  app.patch('/api/admin/categories/:id', async (req, res) => {
    const c = await Category.findByIdAndUpdate(
      v.id.parse(req.params.id),
      v.category.parse(req.body),
      { new: true },
    );
    if (!c) throw new HttpError(404, 'Category not found');
    res.json(c);
  });
  app.delete('/api/admin/categories/:id', async (req, res) => {
    const id = v.id.parse(req.params.id);
    if (await Product.exists({ category: id }))
      throw new HttpError(409, 'This category is referenced by products; rename it instead');
    await Category.findByIdAndDelete(id);
    res.json({ message: 'Category deleted' });
  });
  app.get('/api/admin/orders', async (req, res) =>
    res.json(await Order.find().populate('user', 'name email').sort({ createdAt: -1 }).limit(500)),
  );
  app.patch('/api/admin/orders/:id', async (req, res) =>
    res.json(
      await changeStatus(
        v.id.parse(req.params.id),
        z
          .object({ status: z.enum(['Processing', 'Shipped', 'Delivered', 'Cancelled']) })
          .parse(req.body).status,
      ),
    ),
  );
  app.get('/api/admin/customers', async (req, res) =>
    res.json(
      await User.find({ role: 'customer' })
        .select('name email active createdAt')
        .sort({ createdAt: -1 })
        .limit(500),
    ),
  );
  app.patch('/api/admin/customers/:id', async (req, res) => {
    const { active } = z.object({ active: z.boolean() }).parse(req.body);
    const user = await User.findOneAndUpdate(
      { _id: v.id.parse(req.params.id), role: 'customer' },
      { active, $inc: { tokenVersion: 1 } },
      { new: true },
    );
    if (!user) throw new HttpError(404, 'Customer not found');
    res.json(publicUser(user));
  });
  app.get('/api/admin/coupons', async (req, res) =>
    res.json(await Coupon.find().sort({ createdAt: -1 })),
  );
  app.post('/api/admin/coupons', async (req, res) =>
    res.status(201).json(await Coupon.create(v.coupon.parse(req.body))),
  );
  app.patch('/api/admin/coupons/:id', async (req, res) => {
    const c = await Coupon.findByIdAndUpdate(v.id.parse(req.params.id), v.coupon.parse(req.body), {
      new: true,
    });
    if (!c) throw new HttpError(404, 'Coupon not found');
    res.json(c);
  });
  app.delete('/api/admin/coupons/:id', async (req, res) => {
    await Coupon.findByIdAndDelete(v.id.parse(req.params.id));
    res.json({ message: 'Coupon deleted' });
  });
  app.use((req, res, next) => next(new HttpError(404, 'Endpoint not found')));
  app.use((err, req, res, next) => {
    if (err instanceof z.ZodError)
      return res
        .status(400)
        .json({ message: err.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ') });
    if (err.code === 11000) return res.status(409).json({ message: 'This record already exists' });
    const status = err.status || (err.name === 'CastError' ? 400 : 500);
    if (status >= 500) console.error(err);
    res
      .status(status)
      .json({ message: status >= 500 ? 'Something went wrong. Please try again.' : err.message });
  });
  return app;
}
