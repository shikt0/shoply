import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { MongoMemoryReplSet } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { seedDatabase } from '../src/seed.js';
import { Product, User, Order } from '../src/models.js';
import { randomUUID } from 'node:crypto';
let db, app, customer, admin, product, order;
const protect = (req) => req.set('X-Shoply-Client', 'web');
const shipping = {
  name: 'Test Customer',
  address: '123 Demo Lane',
  city: 'Demo City',
  postalCode: '12345',
  country: 'Demo Country',
  phone: '+1234567890',
};
before(async () => {
  db = await MongoMemoryReplSet.create({ replSet: { count: 1 }, binary: { version: '7.0.14' } });
  await mongoose.connect(db.getUri());
  await seedDatabase({ demo: true });
  await Promise.all(Object.values(mongoose.models).map((m) => m.init()));
  app = createApp({ secret: 'test-secret-that-is-longer-than-thirty-two-characters' });
  customer = request.agent(app);
  admin = request.agent(app);
  await protect(customer.post('/api/auth/login'))
    .send({ email: 'customer@shoply.demo', password: 'ShoplyDemo2026!' })
    .expect(200);
  await protect(admin.post('/api/auth/login'))
    .send({ email: 'admin@shoply.demo', password: 'ShoplyDemo2026!' })
    .expect(200);
  product = await Product.findOne({ price: { $gte: 10000 } });
});
after(async () => {
  await mongoose.disconnect();
  await db?.stop();
});
test('catalog search, filtering, sorting, pagination and validation', async () => {
  const all = await request(app).get('/api/products?limit=3&sort=price-asc').expect(200);
  assert.equal(all.body.products.length, 3);
  assert.equal(all.body.total, 16);
  assert.ok(all.body.products[0].price <= all.body.products[1].price);
  const found = await request(app).get('/api/products?q=Headphones').expect(200);
  assert.equal(found.body.total, 1);
  const filtered = await request(app).get('/api/products?max=5000').expect(200);
  assert.ok(filtered.body.products.every((p) => p.price <= 5000));
  await request(app).get('/api/products?page=-1').expect(400);
  await request(app).get('/api/products/not-an-id').expect(400);
});
test('registration rejects privilege injection and hides password', async () => {
  const agent = request.agent(app);
  const r = await protect(agent.post('/api/auth/register'))
    .send({
      name: 'New User',
      email: 'new@shoply.demo',
      password: 'AnotherSecure123!',
      role: 'admin',
    })
    .expect(201);
  assert.equal(r.body.role, 'customer');
  assert.equal(r.body.password, undefined);
  assert.match(r.headers['set-cookie'][0], /HttpOnly/);
  await protect(agent.post('/api/auth/register'))
    .send({ name: 'User', email: 'new@shoply.demo', password: 'AnotherSecure123!' })
    .expect(409);
  await protect(agent.post('/api/auth/login'))
    .send({ email: 'new@shoply.demo', password: 'wrong-password' })
    .expect(401);
});
test('RBAC, CSRF header, and origin enforcement', async () => {
  await request(app).get('/api/admin/stats').expect(401);
  await customer.get('/api/admin/stats').expect(403);
  await customer.post('/api/cart/quote').send({}).expect(403);
  await protect(customer.post('/api/cart/quote'))
    .set('Origin', 'https://attacker.example')
    .send({})
    .expect(403);
  await admin.get('/api/admin/stats').expect(200);
});
test('wishlist persists and is idempotent', async () => {
  await protect(customer.put(`/api/wishlist/${product._id}`)).expect(200);
  await protect(customer.put(`/api/wishlist/${product._id}`)).expect(200);
  const list = await customer.get('/api/wishlist').expect(200);
  assert.equal(list.body.length, 1);
  await protect(customer.delete(`/api/wishlist/${product._id}`)).expect(200);
  assert.equal((await customer.get('/api/wishlist')).body.length, 0);
});
test('server prices, discounts and inventory override untrusted client totals', async () => {
  const body = {
    items: [{ product: String(product._id), quantity: 1, price: 1 }],
    coupon: 'HELLO10',
    total: 1,
  };
  const quote = await protect(customer.post('/api/cart/quote')).send(body).expect(200);
  assert.equal(quote.body.subtotal, product.price);
  assert.equal(quote.body.discount, Math.round(product.price * 0.1));
  assert.equal(quote.body.shippingCost, 0);
  await protect(customer.post('/api/cart/quote'))
    .send({ ...body, coupon: 'INVALID' })
    .expect(400);
  await protect(customer.post('/api/cart/quote'))
    .send({ items: [{ product: String(product._id), quantity: 20 }] })
    .expect(409);
  await protect(customer.post('/api/cart/quote'))
    .send({ items: [body.items[0], body.items[0]] })
    .expect(400);
});
test('checkout commits inventory, snapshots, and deduplicates retries', async () => {
  const body = {
    items: [{ product: String(product._id), quantity: 1 }],
    coupon: 'HELLO10',
    shipping,
    paymentMethod: 'cod',
    requestKey: randomUUID(),
  };
  const r = await protect(customer.post('/api/orders')).send(body).expect(201);
  order = r.body;
  assert.equal(order.total, product.price - Math.round(product.price * 0.1));
  const again = await protect(customer.post('/api/orders')).send(body).expect(201);
  assert.equal(again.body._id, order._id);
  assert.equal((await Product.findById(product._id)).inventory, product.inventory - 1);
  const stranger = request.agent(app);
  await protect(stranger.post('/api/auth/login')).send({
    email: 'new@shoply.demo',
    password: 'AnotherSecure123!',
  });
  await stranger.get(`/api/orders/${order._id}`).expect(404);
});
test('order transitions, delivered purchase reviews and aggregates', async () => {
  await protect(customer.post(`/api/products/${product._id}/reviews`))
    .send({ rating: 5, comment: 'A lovely everyday essential.' })
    .expect(403);
  await protect(admin.patch(`/api/admin/orders/${order._id}`))
    .send({ status: 'Delivered' })
    .expect(409);
  for (const status of ['Processing', 'Shipped', 'Delivered'])
    await protect(admin.patch(`/api/admin/orders/${order._id}`))
      .send({ status })
      .expect(200);
  await protect(customer.post(`/api/products/${product._id}/reviews`))
    .send({ rating: 5, comment: 'A lovely everyday essential.' })
    .expect(201);
  await protect(customer.post(`/api/products/${product._id}/reviews`))
    .send({ rating: 4, comment: 'Updated honest review.' })
    .expect(201);
  const p = await Product.findById(product._id);
  assert.equal(p.reviewCount, 1);
  assert.equal(p.rating, 4);
  const stats = await admin.get('/api/admin/stats');
  assert.equal(stats.body.revenue, order.total);
});
test('concurrent checkout cannot oversell and cancellation restores stock once', async () => {
  const p = await Product.findOneAndUpdate(
    { _id: { $ne: product._id } },
    { inventory: 1 },
    { new: true },
  );
  const body = () => ({
    items: [{ product: String(p._id), quantity: 1 }],
    shipping,
    paymentMethod: 'cod',
    requestKey: randomUUID(),
  });
  const results = await Promise.all([
    protect(customer.post('/api/orders')).send(body()),
    protect(customer.post('/api/orders')).send(body()),
  ]);
  assert.deepEqual(results.map((r) => r.status).sort(), [201, 409]);
  assert.equal((await Product.findById(p._id)).inventory, 0);
  const id = results.find((r) => r.status === 201).body._id;
  await protect(admin.patch(`/api/admin/orders/${id}`))
    .send({ status: 'Cancelled' })
    .expect(200);
  await protect(admin.patch(`/api/admin/orders/${id}`))
    .send({ status: 'Cancelled' })
    .expect(409);
  assert.equal((await Product.findById(p._id)).inventory, 1);
});
test('admin CRUD validates category references and preserves order snapshots', async () => {
  const c = await protect(admin.post('/api/admin/categories'))
    .send({ name: 'Test collection', description: 'Test' })
    .expect(201);
  const body = {
    name: 'Test item',
    brand: 'TEST',
    description: 'An item for integration tests',
    category: c.body._id,
    price: 2500,
    inventory: 5,
    images: ['https://images.unsplash.com/photo-1514228742587-6b1558fcca3d'],
  };
  const p = await protect(admin.post('/api/admin/products')).send(body).expect(201);
  await protect(admin.patch(`/api/admin/products/${p.body._id}`))
    .send({ ...body, price: 3500 })
    .expect(200);
  await protect(admin.delete(`/api/admin/categories/${c.body._id}`)).expect(409);
  await protect(admin.delete(`/api/admin/products/${p.body._id}`)).expect(200);
  await request(app).get(`/api/products/${p.body._id}`).expect(404);
  const coupon = await protect(admin.post('/api/admin/coupons'))
    .send({ code: 'TEST20', percent: 20, minSubtotal: 0, expiresAt: '2030-01-01T00:00:00.000Z' })
    .expect(201);
  await protect(admin.delete(`/api/admin/coupons/${coupon.body._id}`)).expect(200);
});
test('profile password changes, disable, and logout revoke existing sessions', async () => {
  const agent = request.agent(app);
  await protect(agent.post('/api/auth/login'))
    .send({ email: 'new@shoply.demo', password: 'AnotherSecure123!' })
    .expect(200);
  const cookie = (await agent.get('/api/auth/me')).request.cookies;
  await protect(agent.patch('/api/auth/me'))
    .send({
      name: 'Updated',
      currentPassword: 'AnotherSecure123!',
      newPassword: 'ChangedPassword123!',
    })
    .expect(200);
  if (cookie) await request(app).get('/api/auth/me').set('Cookie', cookie).expect(401);
  const user = await User.findOne({ email: 'new@shoply.demo' });
  await protect(admin.patch(`/api/admin/customers/${user._id}`))
    .send({ active: false })
    .expect(200);
  await agent.get('/api/auth/me').expect(401);
  await protect(customer.post('/api/auth/logout')).expect(200);
  await customer.get('/api/auth/me').expect(401);
});

// Exercise configured protections rather than only checking middleware presence.
test('authentication rate limit and NoSQL-shaped input rejection', async () => {
  const limited = createApp({ secret: 'isolated-rate-limit-test-secret-at-least-32-characters' });
  for (let i = 0; i < 30; i++)
    await protect(request(limited).post('/api/auth/login'))
      .send({ email: { $ne: null }, password: 'InvalidPassword123!' })
      .expect(400);
  await protect(request(limited).post('/api/auth/login'))
    .send({ email: 'a@example.com', password: 'InvalidPassword123!' })
    .expect(429);
  await request(app).get('/api/auth/me').set('Cookie', 'shoply_session=forged-token').expect(401);
});
test('category and promotion edits, expiry, and deletion', async () => {
  const c = await protect(admin.post('/api/admin/categories'))
    .send({ name: 'Temporary category' })
    .expect(201);
  await protect(admin.patch(`/api/admin/categories/${c.body._id}`))
    .send({ name: 'Renamed category', description: 'Updated' })
    .expect(200);
  const list = await admin.get('/api/admin/categories').expect(200);
  assert.ok(list.body.some((x) => x.name === 'Renamed category'));
  await protect(admin.delete(`/api/admin/categories/${c.body._id}`)).expect(200);
  const body = {
    code: 'EXPIRES',
    percent: 15,
    minSubtotal: 0,
    expiresAt: '2030-01-01T00:00:00.000Z',
    active: true,
  };
  const cpn = await protect(admin.post('/api/admin/coupons')).send(body).expect(201);
  await protect(admin.patch(`/api/admin/coupons/${cpn.body._id}`))
    .send({ ...body, expiresAt: '2020-01-01T00:00:00.000Z' })
    .expect(200);
  await protect(request(app).post('/api/cart/quote'))
    .send({ items: [{ product: String(product._id), quantity: 1 }], coupon: 'EXPIRES' })
    .expect(400);
  await protect(admin.delete(`/api/admin/coupons/${cpn.body._id}`)).expect(200);
});

test('fashion catalog, sale filters, local asset validation, and promotional quote', async () => {
  const { seedFashion } = await import('../src/fashion-seed.js');
  const { product: productSchema } = await import('../src/validation.js');
  await seedFashion();
  const listing = await request(app)
    .get('/api/products?collection=fashion&deals=true&limit=24')
    .expect(200);
  assert.equal(listing.body.total, 16);
  assert.ok(
    listing.body.products.every((p) => p.catalogGroup === 'fashion' && p.compareAt > p.price),
  );
  const item = listing.body.products.find((p) => p.name === 'Burgundy Belted Coat');
  assert.equal(item.images[0], '/assets/burgundy-coat.png');
  assert.equal(productSchema.safeParse({ ...item, category: item.category._id }).success, true);
  assert.equal(
    productSchema.safeParse({
      ...item,
      category: item.category._id,
      images: ['/assets/../secret.png'],
    }).success,
    false,
  );
  const quote = await protect(request(app).post('/api/cart/quote'))
    .send({ items: [{ product: item._id, quantity: 1 }], coupon: 'STYLE25' })
    .expect(200);
  assert.equal(quote.body.discount, 3225);
});
