import { Product, Category, Coupon } from './models.js';
export const fashionRows = [
  [
    'Midnight Off-Shoulder Dress',
    'Dresses',
    8900,
    10900,
    'black-dress',
    'A softly structured black dress with a fitted waist and statement sleeves.',
  ],
  [
    'Candy Knit & Pleated Skirt',
    'T-shirts',
    6400,
    8000,
    'pink-knit',
    'A relaxed pink knit paired with a bright pleated skirt for playful everyday styling.',
  ],
  [
    'Burgundy Belted Coat',
    'Coats',
    12900,
    15900,
    'burgundy-coat',
    'A tailored burgundy coat with a soft finish, deep pockets, and a matching tie belt.',
  ],
  [
    'Paris Beret & Pink Skirt',
    'Dresses',
    7900,
    9900,
    'pink-skirt',
    'A pink skirt and beret styled with a simple black top. An easy statement look.',
  ],
  [
    'Classic Denim Jacket',
    'Denim',
    6900,
    8900,
    'denim-jacket',
    'An everyday blue denim jacket with a relaxed silhouette and practical pockets.',
  ],
  [
    'Red Check Overshirt',
    'T-shirts',
    4900,
    6500,
    'red-plaid',
    'A soft red checked shirt for layering over your favorite daily basics.',
  ],
  [
    'Sunday Cream Knit',
    'Jackets',
    5900,
    7500,
    'cream-knit',
    'A cozy textured knit with a relaxed fit and a soft, comfortable finish.',
  ],
  [
    'Golden Hour Jacket',
    'Jackets',
    8400,
    10500,
    'mustard-jacket',
    'A mustard jacket with adjustable waist detailing and easy everyday styling.',
  ],
  [
    'Scarlet Statement Jacket',
    'Jackets',
    11900,
    14900,
    'fashion-hero',
    'A vivid scarlet faux-fur statement jacket for your standout moments.',
  ],
  [
    'Everyday Black Top',
    'T-shirts',
    2900,
    3900,
    'pink-skirt',
    'A versatile fitted black top with long sleeves and a smooth finish.',
  ],
  [
    'Soft Pink Knit Sweater',
    'T-shirts',
    3900,
    4900,
    'pink-knit',
    'A relaxed pastel sweater to brighten your everyday wardrobe.',
  ],
  [
    'The Weekend Denim Edit',
    'Denim',
    8900,
    10900,
    'denim-jacket',
    'A denim layering essential with a comfortable, easygoing fit.',
  ],
  [
    'Cream Cable Sweater',
    'Jackets',
    5400,
    6900,
    'cream-knit',
    'A timeless cream cable knit with roomy sleeves and natural texture.',
  ],
  [
    'Red Check Cotton Shirt',
    'T-shirts',
    4400,
    5900,
    'red-plaid',
    'A comfortable cotton shirt with a classic red-and-black check.',
  ],
  [
    'Classic Leather Sneakers',
    'Shoes',
    9900,
    12500,
    'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=800&q=85',
    'Comfortable leather sneakers with a supportive sole for all-day wear.',
  ],
  [
    'Warm Autumn Coat',
    'Coats',
    10900,
    13900,
    'mustard-jacket',
    'A warm golden layer with practical pockets and a flattering waist.',
  ],
];
export async function seedFashion() {
  const categories = {};
  for (const name of ['Dresses', 'T-shirts', 'Denim', 'Jackets', 'Coats', 'Shoes']) {
    const category = await Category.findOneAndUpdate(
      { name },
      { $setOnInsert: { name, description: 'Discover the Shoply collection.' } },
      { upsert: true, new: true },
    );
    categories[name] = category._id;
  }
  for (const [i, row] of fashionRows.entries()) {
    const [name, category, price, compareAt, asset, description] = row;
    await Product.findOneAndUpdate(
      { name, catalogGroup: 'fashion' },
      {
        $setOnInsert: {
          name,
          brand: 'SHOPLY',
          catalogGroup: 'fashion',
          category: categories[category],
          price,
          compareAt,
          images: [asset.startsWith('https:') ? asset : `/assets/${asset}.png`],
          description,
          inventory: 20,
          featured: i < 8,
          displayOrder: i,
        },
      },
      { upsert: true },
    );
  }
  await Coupon.findOneAndUpdate(
    { code: 'STYLE25' },
    {
      $setOnInsert: {
        code: 'STYLE25',
        percent: 25,
        minSubtotal: 0,
        active: true,
        expiresAt: new Date(Date.now() + 365 * 86400000),
      },
    },
    { upsert: true },
  );
  console.log('Fashion catalog ready: 16 products, 6 categories, STYLE25 offer.');
}
