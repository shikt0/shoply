import { seedFashion } from './fashion-seed.js';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { User, Category, Product, Coupon } from './models.js';
const photo = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1000&q=85`;
export async function seedDatabase({ demo = false } = {}) {
  if (await Product.exists({})) {
    console.log('Catalog already exists; seed skipped.');
    return;
  }
  const categories = await Category.insertMany(
    ['Home & Living', 'Style & Carry', 'Tech & Audio', 'Everyday Rituals'].map((name) => ({
      name,
      description: 'Thoughtful essentials, made for everyday.',
    })),
  );
  const rows = [
    [
      'The Everyday Lounge',
      'FORM & FIELD',
      18900,
      22900,
      0,
      'photo-1567538096630-e0c55bd6374c',
      'A sculptural accent chair with a generous seat and soft upholstery. An inviting place to slow down.',
    ],
    [
      'Studio Wireless Headphones',
      'SOUND STUDIO',
      12900,
      15900,
      2,
      'photo-1546435770-a3e426bf472b',
      'Immersive wireless listening with soft ear cushions, balanced sound, and up to 30 hours of battery life.',
    ],
    [
      'Daybreak Canvas Backpack',
      'COMMON GROUND',
      4800,
      0,
      1,
      'photo-1553062407-98eeb64c6a62',
      'A beautifully simple everyday carry. Durable woven canvas, roomy interior, and adjustable shoulder straps.',
    ],
    [
      'Stoneware Pour-Over Set',
      'SLOW MORNINGS',
      6400,
      8000,
      3,
      'photo-1495474472287-4d71bcdd2085',
      'Make a little more of your morning. A considered coffee ritual with a ceramic dripper and matching server.',
    ],
    [
      'Arc Table Lamp',
      'FORM & FIELD',
      8900,
      0,
      0,
      'photo-1507473885765-e6ed057f782c',
      'Warm, diffused light in a clean architectural silhouette. Perfect beside your bed or on your favorite desk.',
    ],
    [
      'Essential Leather Sneakers',
      'COMMON GROUND',
      11500,
      14500,
      1,
      'photo-1549298916-b41d501d3772',
      'An easy everyday silhouette with a cushioned sole and supple upper. Designed to go wherever the day leads.',
    ],
    [
      'Pocket Bluetooth Speaker',
      'SOUND STUDIO',
      5900,
      7900,
      2,
      'photo-1608043152269-423dbba4e7e1',
      'Rich sound in a portable form. Rechargeable, easy to pair, and ready for your next weekend away.',
    ],
    [
      'Amber Botanical Candle',
      'SLOW MORNINGS',
      3200,
      0,
      3,
      'photo-1603006905003-be475563bc59',
      'A hand-poured candle with warm botanical notes. Soy wax and a cotton wick for quiet, comfortable evenings.',
    ],
    [
      'Linen Cushion Pair',
      'FORM & FIELD',
      5200,
      6800,
      0,
      'photo-1584100936595-c0654b55a2e2',
      'Natural texture, relaxed color, and an impossibly soft finish. Two cushions for a little everyday comfort.',
    ],
    [
      'The Weekender Backpack',
      'COMMON GROUND',
      7800,
      0,
      1,
      'photo-1622260614153-03223fb72052',
      'A dependable companion for short escapes and daily commutes. Thoughtful compartments keep everything close.',
    ],
    [
      'Minimal Desk Clock',
      'FORM & FIELD',
      4200,
      0,
      0,
      'photo-1563861826100-9cb868fdbe1c',
      'A quiet reminder to take your time. A simple face and considered proportions suit any shelf or workspace.',
    ],
    [
      'Daily Hydration Bottle',
      'SLOW MORNINGS',
      2800,
      3500,
      3,
      'photo-1602143407151-7111542de6e8',
      'A reusable stainless steel bottle that keeps your daily ritual close. Leak-resistant lid and easy carry shape.',
    ],
    [
      'Analog Weekend Watch',
      'COMMON GROUND',
      9600,
      12000,
      1,
      'photo-1524805444758-089113d48a6d',
      'A timeless dial with a comfortable strap. A considered finishing touch for weekdays and weekends alike.',
    ],
    [
      'Natural Oak Side Table',
      'FORM & FIELD',
      13900,
      0,
      0,
      'photo-1499933374294-4584851497cc',
      'Warm wood and useful proportions. A versatile companion for a reading chair, sofa, or bedside.',
    ],
    [
      'Focus Wireless Keyboard',
      'SOUND STUDIO',
      7400,
      0,
      2,
      'photo-1587829741301-dc798b83add3',
      'A compact wireless keyboard with a satisfying touch. Bring a little clarity to your daily workspace.',
    ],
    [
      'Morning Ceramic Mug',
      'SLOW MORNINGS',
      2400,
      3000,
      3,
      'photo-1514228742587-6b1558fcca3d',
      'Hand-finished stoneware with a tactile glaze. A comfortable handle and generous shape for your daily brew.',
    ],
  ];
  await Product.insertMany(
    rows.map(([name, brand, price, compareAt, category, image, description], i) => ({
      name,
      brand,
      price,
      compareAt,
      category: categories[category]._id,
      images: [photo(image)],
      description,
      inventory: 12 + i,
      featured: i < 8,
    })),
  );
  await Coupon.create({
    code: 'HELLO10',
    percent: 10,
    minSubtotal: 5000,
    expiresAt: new Date(Date.now() + 365 * 86400000),
  });
  if (demo) {
    const password = await bcrypt.hash('ShoplyDemo2026!', 12);
    await User.create([
      { name: 'Alex Morgan', email: 'customer@shoply.demo', password },
      { name: 'Shoply Admin', email: 'admin@shoply.demo', password, role: 'admin' },
    ]);
  }
  console.log(
    'Seeded 16 products, 4 categories, HELLO10 coupon' + (demo ? ', and demo accounts.' : '.'),
  );
}
if (process.argv[1]?.replaceAll('\\', '/').endsWith('/src/seed.js')) {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is required');
  if (process.env.NODE_ENV === 'production' && process.env.SEED_DEMO === 'true')
    throw new Error('Demo accounts are disabled for production seeding');
  await mongoose.connect(process.env.MONGODB_URI);
  await seedDatabase({ demo: process.env.SEED_DEMO === 'true' });
  await seedFashion();
  await mongoose.disconnect();
}
