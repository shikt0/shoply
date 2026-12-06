import { createContext, useContext, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { api } from './api';
const Store = createContext(null);
export function StoreProvider({ children }) {
  const [user, setUser] = useState(null),
    [authLoading, setAuthLoading] = useState(true);
  const [cart, setCart] = useState(() => {
    try {
      const v = JSON.parse(localStorage.getItem('shoply-cart-v1'));
      return Array.isArray(v)
        ? v
            .filter(
              (i) =>
                i &&
                /^[a-f\d]{24}$/i.test(i._id) &&
                Number.isInteger(i.quantity) &&
                i.quantity > 0 &&
                i.quantity <= 20 &&
                typeof i.name === 'string' &&
                Array.isArray(i.images),
            )
            .slice(0, 50)
        : [];
    } catch {
      return [];
    }
  });
  const [coupon, setCoupon] = useState(() => {
    try {
      return (localStorage.getItem('shoply-coupon-v1') || '').slice(0, 24);
    } catch {
      return '';
    }
  });
  useEffect(() => {
    try {
      if (cart.length && coupon) localStorage.setItem('shoply-coupon-v1', coupon);
      else localStorage.removeItem('shoply-coupon-v1');
    } catch {
      /* Storage may be unavailable. */
    }
    if (!cart.length && coupon) setCoupon('');
  }, [cart.length, coupon]);
  useEffect(() => {
    api('/auth/me')
      .then(setUser)
      .catch(() => {})
      .finally(() => setAuthLoading(false));
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem('shoply-cart-v1', JSON.stringify(cart));
    } catch {
      /* Keep the current cart usable when browser storage is unavailable. */
    }
  }, [cart]);
  const add = (p, quantity = 1) => {
    if (p.inventory < 1) return toast.error('This item is sold out');
    const current = cart.find((i) => i._id === p._id);
    const limit = Math.min(20, p.inventory);
    if (!current && cart.length >= 50)
      return toast.error('Your cart can hold up to 50 different products');
    if (current && current.quantity >= limit)
      return toast.error('You have reached the available quantity limit');
    setCart((items) => {
      const existing = items.find((i) => i._id === p._id);
      if ((!existing && items.length >= 50) || (existing && existing.quantity >= limit))
        return items;
      return existing
        ? items.map((i) =>
            i._id === p._id
              ? { ...i, quantity: Math.min(20, p.inventory, i.quantity + quantity) }
              : i,
          )
        : [
            ...items,
            {
              _id: p._id,
              name: p.name,
              price: p.price,
              images: p.images,
              quantity: Math.min(quantity, p.inventory, 20),
            },
          ];
    });
    toast.success('Added to your cart');
  };
  const wishlist = async (p) => {
    if (!user) return toast.error('Sign in to save your favorites');
    const saved = user.wishlist.includes(p._id);
    try {
      await api(`/wishlist/${p._id}`, { method: saved ? 'DELETE' : 'PUT' });
      setUser((u) => ({
        ...u,
        wishlist: saved ? u.wishlist.filter((id) => id !== p._id) : [...u.wishlist, p._id],
      }));
      toast.success(saved ? 'Removed from wishlist' : 'Saved to wishlist');
    } catch (e) {
      toast.error(e.message);
    }
  };
  return (
    <Store.Provider
      value={{ user, setUser, authLoading, cart, setCart, coupon, setCoupon, add, wishlist }}
    >
      {children}
    </Store.Provider>
  );
}
export const useStore = () => useContext(Store);
