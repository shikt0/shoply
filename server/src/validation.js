import { z } from 'zod';
export const id = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid identifier');
const text = (max = 100) => z.string().trim().min(1).max(max);
export const password = z
  .string()
  .min(10)
  .max(72)
  .refine((v) => Buffer.byteLength(v, 'utf8') <= 72, 'Password must be at most 72 bytes');
export const register = z.object({
  name: text(),
  email: z
    .email()
    .max(254)
    .transform((v) => v.toLowerCase()),
  password,
});
export const login = register.pick({ email: true, password: true });
export const profile = z.object({
  name: text(),
  currentPassword: z.string().optional(),
  newPassword: password.optional(),
});
export const product = z.object({
  name: text(150),
  brand: text(100),
  catalogGroup: z.enum(['lifestyle', 'fashion']).default('fashion'),
  description: text(3000),
  category: id,
  price: z.number().int().min(1).max(10000000),
  compareAt: z.number().int().min(0).max(10000000).default(0),
  inventory: z.number().int().min(0).max(100000),
  images: z
    .array(
      z.union([
        z.url().refine((v) => v.startsWith('https://'), 'Use HTTPS image URLs'),
        z.string().regex(/^\/assets\/[a-z0-9-]+\.(png|webp)$/, 'Use an approved local asset path'),
      ]),
    )
    .min(1)
    .max(6),
  featured: z.boolean().default(false),
});
export const category = z.object({
  name: text(80),
  description: z.string().trim().max(300).default(''),
});
export const coupon = z.object({
  code: z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9]{3,24}$/)
    .transform((v) => v.toUpperCase()),
  percent: z.number().int().min(1).max(70),
  minSubtotal: z.number().int().min(0).default(0),
  expiresAt: z.iso.datetime(),
  active: z.boolean().default(true),
});
export const cart = z
  .object({
    items: z
      .array(z.object({ product: id, quantity: z.number().int().min(1).max(20) }))
      .min(1)
      .max(50),
    coupon: z.string().trim().max(24).default(''),
  })
  .refine(
    (v) => new Set(v.items.map((i) => i.product)).size === v.items.length,
    'Duplicate cart items',
  );
export const shipping = z.object({
  name: text(),
  address: text(200),
  city: text(),
  postalCode: text(20),
  country: text(80),
  phone: z
    .string()
    .trim()
    .regex(/^[+\d ()-]{7,25}$/),
});
export const checkout = z
  .object({ ...cart.shape, shipping, requestKey: z.uuid(), paymentMethod: z.literal('cod') })
  .refine(
    (v) => new Set(v.items.map((i) => i.product)).size === v.items.length,
    'Duplicate cart items',
  );
export const review = z.object({ rating: z.number().int().min(1).max(5), comment: text(1200) });
export const listing = z.object({
  deals: z.enum(['true', 'false']).optional(),
  collection: z.enum(['lifestyle', 'fashion']).optional(),
  q: z.string().max(100).default(''),
  category: id.optional(),
  min: z.coerce.number().min(0).optional(),
  max: z.coerce.number().min(0).optional(),
  sort: z.enum(['newest', 'price-asc', 'price-desc', 'rating']).default('newest'),
  page: z.coerce.number().int().min(1).max(10000).default(1),
  limit: z.coerce.number().int().min(1).max(24).default(12),
  featured: z.enum(['true', 'false']).optional(),
});
