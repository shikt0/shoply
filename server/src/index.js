import mongoose from 'mongoose';
import { createApp } from './app.js';
if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is required');
await mongoose.connect(process.env.MONGODB_URI, { maxPoolSize: 10 });
await Promise.all(Object.values(mongoose.models).map((model) => model.init()));
if (process.env.SEED_PORTFOLIO_CATALOG === 'true') {
  const { seedDatabase } = await import('./seed.js');
  const { seedFashion } = await import('./fashion-seed.js');
  await seedDatabase({ demo: false });
  await seedFashion();
}
const app = createApp({
  secret: process.env.JWT_SECRET,
  origins: (process.env.CLIENT_ORIGIN || 'http://localhost:5188,http://127.0.0.1:5188').split(','),
  production: process.env.NODE_ENV === 'production',
});
const server = app.listen(process.env.PORT || 4000, '0.0.0.0', () =>
  console.log('Shoply API is listening'),
);
for (const signal of ['SIGINT', 'SIGTERM'])
  process.on(signal, () => {
    server.close(async () => {
      await mongoose.disconnect();
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10000).unref();
  });
