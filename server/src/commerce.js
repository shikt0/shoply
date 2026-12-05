import mongoose from 'mongoose';
import { Product, Coupon, Order } from './models.js';
export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
export async function calculateCart(input, session = null) {
  const items = [];
  for (const line of input.items) {
    const p = await Product.findOne({ _id: line.product, active: true }).session(session);
    if (!p) throw new HttpError(400, 'A product is no longer available');
    if (p.inventory < line.quantity)
      throw new HttpError(409, `Only ${p.inventory} of ${p.name} available`);
    items.push({
      product: p._id,
      name: p.name,
      image: p.images[0],
      price: p.price,
      quantity: line.quantity,
    });
  }
  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  let discount = 0;
  const code = input.coupon?.toUpperCase() || '';
  if (code) {
    const coupon = await Coupon.findOne({
      code,
      active: true,
      expiresAt: { $gt: new Date() },
    }).session(session);
    if (!coupon || subtotal < coupon.minSubtotal)
      throw new HttpError(400, 'Coupon is invalid, expired, or minimum spend has not been met');
    discount = Math.round((subtotal * coupon.percent) / 100);
  }
  const shippingCost = subtotal >= 10000 ? 0 : 800;
  return {
    items,
    subtotal,
    discount,
    shippingCost,
    total: subtotal - discount + shippingCost,
    coupon: code,
  };
}
export async function placeOrder(user, input) {
  const existing = await Order.findOne({ user, requestKey: input.requestKey });
  if (existing) return existing;
  try {
    return await mongoose.connection.transaction(async (session) => {
      const quote = await calculateCart(input, session);
      for (const item of quote.items) {
        const result = await Product.updateOne(
          { _id: item.product, active: true, inventory: { $gte: item.quantity } },
          { $inc: { inventory: -item.quantity } },
          { session },
        );
        if (result.modifiedCount !== 1)
          throw new HttpError(409, 'Inventory changed. Please refresh your cart.');
      }
      const [order] = await Order.create(
        [
          {
            ...quote,
            user,
            requestKey: input.requestKey,
            shipping: input.shipping,
            paymentMethod: 'cod',
            history: [{ status: 'Placed' }],
          },
        ],
        { session },
      );
      return order;
    });
  } catch (error) {
    if (error.code === 11000) {
      const order = await Order.findOne({ user, requestKey: input.requestKey });
      if (order) return order;
    }
    throw error;
  }
}
export async function changeStatus(orderId, status) {
  return mongoose.connection.transaction(async (session) => {
    const order = await Order.findById(orderId).session(session);
    if (!order) throw new HttpError(404, 'Order not found');
    const allowed = {
      Placed: ['Processing', 'Cancelled'],
      Processing: ['Shipped', 'Cancelled'],
      Shipped: ['Delivered'],
      Delivered: [],
      Cancelled: [],
    };
    if (!allowed[order.status].includes(status))
      throw new HttpError(409, `Cannot change ${order.status} to ${status}`);
    if (status === 'Cancelled')
      for (const item of order.items)
        await Product.updateOne(
          { _id: item.product },
          { $inc: { inventory: item.quantity } },
          { session },
        );
    order.status = status;
    order.history.push({ status });
    await order.save({ session });
    return order;
  });
}
