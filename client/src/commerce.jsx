import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation, Navigate } from 'react-router-dom';
import { ArrowRight, Trash2, Package, Check, LogOut } from 'lucide-react';
import toast from 'react-hot-toast';
import { api, money } from './api';
import { useStore } from './store';
import { useLoad } from './hooks';
import { Field, Empty, Loading, ErrorState } from './components';
export function RequireAuth({ children, admin = false }) {
  const { user, authLoading } = useStore();
  const location = useLocation();
  if (authLoading)
    return (
      <main className="page">
        <Loading />
      </main>
    );
  if (!user)
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname, returnState: location.state }}
      />
    );
  if (admin && user.role !== 'admin') return <Navigate to="/account" replace />;
  return children;
}
export function Auth() {
  const [register, setRegister] = useState(false),
    [busy, setBusy] = useState(false);
  const { user, setUser } = useStore();
  const navigate = useNavigate(),
    location = useLocation();
  if (user)
    return (
      <Navigate
        to={location.state?.from || '/account'}
        state={location.state?.returnState}
        replace
      />
    );
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    const f = Object.fromEntries(new FormData(e.target));
    try {
      const user = await api(`/auth/${register ? 'register' : 'login'}`, {
        method: 'POST',
        body: f,
      });
      setUser(user);
      toast.success(register ? 'Welcome to Shoply' : 'Welcome back');
      navigate(location.state?.from || '/account', {
        replace: true,
        state: location.state?.returnState,
      });
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <main className="auth-page">
      <div className="auth-art">
        <span className="eyebrow">A LITTLE MORE YOU.</span>
        <h1>
          Good things
          <br />
          start here.
        </h1>
        <p>Your everyday favorites, all in one place.</p>
      </div>
      <div className="auth-panel">
        <div className="eyebrow">MAKE YOURSELF AT HOME</div>
        <h1>{register ? 'Join the good company.' : 'Welcome back.'}</h1>
        <p className="muted">
          {register
            ? 'A place for your favorites and new discoveries.'
            : 'Your next everyday favorite is waiting.'}
        </p>
        <form onSubmit={submit}>
          {register && (
            <Field label="Your name" name="name" autoComplete="name" required maxLength={100} />
          )}
          <Field label="Email address" name="email" type="email" autoComplete="email" required />
          <Field
            label="Password"
            name="password"
            type="password"
            autoComplete={register ? 'new-password' : 'current-password'}
            minLength={10}
            maxLength={72}
            required
          />
          {register && <small>Use at least 10 characters.</small>}
          <button className="btn full" disabled={busy}>
            {busy ? 'Just a moment…' : register ? 'Create account' : 'Sign in'}
            <ArrowRight size={18} />
          </button>
        </form>
        <p>
          {register ? 'Already part of the family?' : 'New around here?'}{' '}
          <button className="text-link" onClick={() => setRegister(!register)}>
            {register ? 'Sign in' : 'Create an account'}
          </button>
        </p>
      </div>
    </main>
  );
}
export function Cart() {
  const { cart, setCart } = useStore();
  const [coupon, setCoupon] = useState(''),
    [applied, setApplied] = useState('');
  const key = JSON.stringify(cart.map((i) => ({ product: i._id, quantity: i.quantity })));
  const {
    data: quote,
    loading,
    error,
    reload,
  } = useLoad(
    () =>
      cart.length
        ? api('/cart/quote', { method: 'POST', body: { items: JSON.parse(key), coupon: applied } })
        : Promise.resolve(null),
    [key, applied],
  );
  if (!cart.length)
    return (
      <main className="page">
        <Empty
          title="Your cart has room for good things."
          text="Start with something you'll love every day."
        />
      </main>
    );
  return (
    <main className="page">
      <div className="eyebrow">YOUR EVERYDAY, ELEVATED</div>
      <h1 className="page-title">Your shopping cart.</h1>
      <div className="checkout-layout">
        <section>
          <div className="cart-heading">
            {cart.length} {cart.length === 1 ? 'good find' : 'good finds'}
            <Link to="/shop">Keep exploring →</Link>
          </div>
          {cart.map((i) => (
            <article className="cart-item" key={i._id}>
              <Link to={`/product/${i._id}`}>
                <img src={i.images[0]} alt={i.name} />
              </Link>
              <div>
                <Link to={`/product/${i._id}`}>
                  <h3>{i.name}</h3>
                </Link>
                <p>{money(quote?.items.find((p) => p.product === i._id)?.price ?? i.price)}</p>
                <label>
                  Quantity{' '}
                  <select
                    aria-label={`Quantity for ${i.name}`}
                    value={i.quantity}
                    onChange={(e) =>
                      setCart((items) =>
                        items.map((p) =>
                          p._id === i._id ? { ...p, quantity: Number(e.target.value) } : p,
                        ),
                      )
                    }
                  >
                    {Array.from({ length: 20 }, (_, n) => (
                      <option key={n}>{n + 1}</option>
                    ))}
                  </select>
                </label>
              </div>
              <button
                className="icon-button"
                aria-label={`Remove ${i.name}`}
                onClick={() => setCart((items) => items.filter((p) => p._id !== i._id))}
              >
                <Trash2 size={18} />
              </button>
            </article>
          ))}
        </section>
        <aside className="summary">
          <h2>The little details.</h2>
          {loading ? (
            <p role="status">Calculating your total…</p>
          ) : error ? (
            <ErrorState error={error} retry={reload} />
          ) : (
            quote && <Totals quote={quote} />
          )}
          <form
            className="coupon-form"
            onSubmit={(e) => {
              e.preventDefault();
              setApplied(coupon);
            }}
          >
            <input
              aria-label="Promo code"
              placeholder="A little promo code?"
              value={coupon}
              onChange={(e) => setCoupon(e.target.value)}
            />
            <button className="btn small">Apply</button>
          </form>
          {applied && (
            <button
              className="text-link"
              onClick={() => {
                setApplied('');
                setCoupon('');
              }}
            >
              Remove code {applied}
            </button>
          )}
          <p className="muted small-copy">Free shipping on orders of $100 or more.</p>
          {quote && !loading && !error && (
            <Link className="btn full" to="/checkout" state={{ coupon: applied }}>
              Continue to checkout <ArrowRight size={18} />
            </Link>
          )}
          <div className="secure-note">Pay on delivery. No card details needed.</div>
        </aside>
      </div>
    </main>
  );
}
export function Totals({ quote }) {
  return (
    <div className="totals">
      <p>
        <span>Subtotal</span>
        <span>{money(quote.subtotal)}</span>
      </p>
      <p>
        <span>Shipping</span>
        <span>{quote.shippingCost ? money(quote.shippingCost) : 'On us'}</span>
      </p>
      {quote.discount > 0 && (
        <p className="discount">
          <span>Promo savings</span>
          <span>−{money(quote.discount)}</span>
        </p>
      )}
      <p className="total">
        <span>
          Total <small>USD</small>
        </span>
        <strong>{money(quote.total)}</strong>
      </p>
    </div>
  );
}
export function Checkout() {
  const { cart, setCart, user } = useStore();
  const location = useLocation(),
    navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const requestKey = useRef(crypto.randomUUID());
  const completedOrder = useRef(null);
  const items = cart.map((i) => ({ product: i._id, quantity: i.quantity }));
  const coupon = location.state?.coupon || '';
  const {
    data: quote,
    loading,
    error,
    reload,
  } = useLoad(
    () =>
      items.length
        ? api('/cart/quote', { method: 'POST', body: { items, coupon } })
        : Promise.resolve(null),
    [JSON.stringify(items), coupon],
  );
  if (completedOrder.current)
    return <Navigate to={`/account?order=${completedOrder.current}`} replace />;
  if (!cart.length) return <Navigate to="/cart" replace />;
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const order = await api('/orders', {
        method: 'POST',
        body: {
          items,
          coupon,
          shipping: Object.fromEntries(new FormData(e.target)),
          paymentMethod: 'cod',
          requestKey: requestKey.current,
        },
      });
      completedOrder.current = order._id;
      setCart([]);
      toast.success('Your order is placed');
      navigate(`/account?order=${order._id}`);
    } catch (e) {
      toast.error(e.message);
      reload();
    } finally {
      setBusy(false);
    }
  };
  return (
    <main className="page">
      <div className="eyebrow">ONE STEP CLOSER</div>
      <h1 className="page-title">Make it yours.</h1>
      <div className="checkout-layout">
        <form id="checkout" onSubmit={submit} className="panel">
          <h2>Where should it go?</h2>
          <div className="form-grid">
            <Field
              label="Full name"
              name="name"
              defaultValue={user.name}
              required
              autoComplete="shipping name"
              maxLength={100}
            />
            <Field
              label="Phone number"
              name="phone"
              type="tel"
              required
              pattern="[+0-9 ()\-]{7,25}"
              autoComplete="shipping tel"
            />
            <Field
              label="Street address"
              name="address"
              required
              maxLength={200}
              autoComplete="shipping street-address"
            />
            <Field label="City" name="city" required autoComplete="shipping address-level2" />
            <Field
              label="Postal code"
              name="postalCode"
              required
              maxLength={20}
              autoComplete="shipping postal-code"
            />
            <Field label="Country" name="country" required autoComplete="shipping country-name" />
          </div>
          <h2 className="payment-title">A simple way to pay.</h2>
          <div className="payment-option">
            <Check size={20} />
            <div>
              <strong>Cash on delivery</strong>
              <p>Pay when your order arrives. No online payment is collected.</p>
            </div>
          </div>
          <p className="muted small-copy">
            Portfolio demo: use fictional shipping details. No real goods are shipped.
          </p>
        </form>
        <aside className="summary">
          <h2>Your good finds.</h2>
          {cart.map((i) => (
            <div className="mini-item" key={i._id}>
              <img src={i.images[0]} alt="" />
              <span>
                {i.name}
                <small>Quantity: {i.quantity}</small>
              </span>
            </div>
          ))}
          {loading ? (
            <p>Calculating…</p>
          ) : error ? (
            <ErrorState error={error} retry={reload} />
          ) : (
            quote && <Totals quote={quote} />
          )}
          <button className="btn full" form="checkout" disabled={busy || loading || !!error}>
            {busy ? 'Placing your order…' : 'Place order'}
            <ArrowRight size={18} />
          </button>
          <p className="secure-note">
            By placing your demo order, you accept our <Link to="/privacy">terms</Link>.
          </p>
        </aside>
      </div>
    </main>
  );
}
export function Account() {
  const { user, setUser } = useStore();
  const [tab, setTab] = useState('orders'),
    [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const { data, loading, error, reload } = useLoad(() => api('/orders'));
  const logout = async () => {
    try {
      await api('/auth/logout', { method: 'POST' });
      setUser(null);
      navigate('/');
      toast.success('See you soon');
    } catch (e) {
      toast.error(e.message);
    }
  };
  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    const form = Object.fromEntries(new FormData(e.target));
    if (!form.newPassword) {
      delete form.newPassword;
      delete form.currentPassword;
    }
    try {
      setUser(await api('/auth/me', { method: 'PATCH', body: form }));
      toast.success('Profile updated');
      e.target.reset();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <main className="page">
      <div className="section-heading">
        <div>
          <div className="eyebrow">YOUR LITTLE CORNER</div>
          <h1 className="page-title">Hello, {user.name.split(' ')[0]}.</h1>
        </div>
        <button className="text-link" onClick={logout}>
          Sign out <LogOut size={17} />
        </button>
      </div>
      <div className="tabs">
        <button className={tab === 'orders' ? 'active' : ''} onClick={() => setTab('orders')}>
          Orders & tracking
        </button>
        <button className={tab === 'profile' ? 'active' : ''} onClick={() => setTab('profile')}>
          Your details
        </button>
        {user.role === 'admin' && (
          <Link className="btn small" to="/admin">
            Open admin dashboard
          </Link>
        )}
      </div>
      {tab === 'profile' ? (
        <form className="panel profile-form" onSubmit={save}>
          <h2>A little about you.</h2>
          <Field name="name" label="Name" defaultValue={user.name} required />
          <Field label="Email" value={user.email} readOnly />
          <h3>Change password</h3>
          <Field
            label="Current password"
            name="currentPassword"
            type="password"
            autoComplete="current-password"
          />
          <Field
            label="New password (optional)"
            name="newPassword"
            type="password"
            minLength={10}
            maxLength={72}
            autoComplete="new-password"
          />
          <button className="btn" disabled={busy}>
            {busy ? 'Saving…' : 'Save changes'}
          </button>
        </form>
      ) : loading ? (
        <Loading />
      ) : error ? (
        <ErrorState error={error} retry={reload} />
      ) : data.length ? (
        <div className="orders-list">
          <button className="text-link" onClick={reload}>
            Refresh order status
          </button>
          {data.map((order) => (
            <OrderCard key={order._id} order={order} />
          ))}
        </div>
      ) : (
        <Empty
          title="Your story starts with a good find."
          text="Your orders will appear here after checkout."
        />
      )}
    </main>
  );
}
export function OrderCard({ order }) {
  return (
    <article className="order-card">
      <div className="order-top">
        <div>
          <strong>Order #{order._id.slice(-8).toUpperCase()}</strong>
          <small>
            {new Date(order.createdAt).toLocaleDateString()} · {money(order.total)} · Cash on
            delivery
          </small>
        </div>
        <span className={'status ' + order.status.toLowerCase()}>{order.status}</span>
      </div>
      <div className="order-products">
        {order.items.map((i) => (
          <Link key={i._id} to={`/product/${i.product}`}>
            <img src={i.image} alt={i.name} />
            <span>
              {i.name}
              <small>
                Qty {i.quantity} · {money(i.price)}
              </small>
            </span>
          </Link>
        ))}
      </div>
      <div className="tracking">
        {order.history.map((h, i) => (
          <div key={h._id || i}>
            <span className="tracking-dot">
              <Check size={12} />
            </span>
            <strong>{h.status}</strong>
            <small>{new Date(h.date).toLocaleDateString()}</small>
          </div>
        ))}
      </div>
      <details>
        <summary>Delivery details & total</summary>
        <p>
          {order.shipping.name} · {order.shipping.address}, {order.shipping.city},{' '}
          {order.shipping.postalCode}, {order.shipping.country}
        </p>
        <p>{order.shipping.phone}</p>
        <Totals quote={order} />
      </details>
    </article>
  );
}
