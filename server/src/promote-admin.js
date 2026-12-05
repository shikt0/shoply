import mongoose from 'mongoose';
import { User } from './models.js';
const email = process.argv[2]?.toLowerCase();
if (!email || !process.env.MONGODB_URI)
  throw new Error('Set MONGODB_URI and pass the email of a registered account.');
await mongoose.connect(process.env.MONGODB_URI);
const user = await User.findOneAndUpdate(
  { email },
  { role: 'admin', $inc: { tokenVersion: 1 } },
  { new: true },
);
await mongoose.disconnect();
if (!user) throw new Error('Account not found. Register it in the storefront first.');
console.log('Administrator role granted. Sign in again to continue.');
