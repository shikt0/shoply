import { seedFashion } from '../server/src/fashion-seed.js';
import { MongoMemoryReplSet } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { randomBytes } from 'node:crypto';
import { createApp } from '../server/src/app.js';
import { seedDatabase } from '../server/src/seed.js';
const db = await MongoMemoryReplSet.create({
  replSet: { count: 1 },
  binary: { version: '7.0.14' },
});
await mongoose.connect(db.getUri());
await seedDatabase({ demo: true });
await seedFashion();
await Promise.all(Object.values(mongoose.models).map((m) => m.init()));
const server = createApp({ secret: randomBytes(48).toString('hex') }).listen(
  4000,
  '127.0.0.1',
  () =>
    console.log(
      'Demo API at http://127.0.0.1:4000. Data resets when stopped. Start the UI with npm run dev -w client.',
    ),
);
for (const signal of ['SIGINT', 'SIGTERM'])
  process.on(signal, async () => {
    server.close();
    await mongoose.disconnect();
    await db.stop();
    process.exit(0);
  });
