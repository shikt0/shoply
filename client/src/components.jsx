import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  Search,
  Heart,
  ShoppingCart,
  UserRound,
  ArrowUpRight,
  ArrowRight,
  Plus,
  Star,
  X,
  Menu,
  Truck,
  ShieldCheck,
  PackageCheck,
  Leaf,
  Zap,
  ChevronDown,
  LayoutGrid,
  Shirt,
  Layers,
  Footprints,
  Sparkles,
  Ruler,
} from 'lucide-react';
import { useState } from 'react';
import { useStore } from './store';
import { money, api } from './api';
import { useLoad } from './hooks';
import { departments } from './site';
const departmentIcons = [Sparkles, Shirt, Ruler, Shirt, Layers, Footprints];
export function Header() {
  const { cart, user } = useStore();
  const navigate = useNavigate();
  const location = useLocation();
  const onDeals = new URLSearchParams(location.search).get('deals') === 'true';
  const [open, setOpen] = useState(false);
  const { data: categories } = useLoad(() => api('/categories'));
  const categoryLink = (name) => {
    const c = categories?.find((c) => c.name === name);
    return c ? `/shop?category=${c._id}` : '/shop';
  };
  return (
    <>
      <div className="retail-topbar">
        <div>
          <span>
            <Truck size={13} /> Free shipping on orders $100+
          </span>
          <span className="topbar-separator" />
          Made for your everyday.
        </div>
        <div>
          <Link to="/account">Track your order</Link>
          <Link to="/help">Help & support</Link>
          <span>USD $</span>
        </div>
      </div>
      <header className="retail-header">
        <Link className="retail-logo" to="/" aria-label="Shoply home">
          <span>
            <Zap size={25} fill="currentColor" />
          </span>
          shoply<span className="logo-dot">.</span>
        </Link>
        <form
          className="retail-search"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.target);
            const q = new URLSearchParams();
            if (f.get('q')) q.set('q', f.get('q'));
            if (f.get('category')) q.set('category', f.get('category'));
            navigate(`/shop?${q}`);
            setOpen(false);
          }}
        >
          <input name="q" aria-label="Search the store" placeholder="Search your next favorite…" />
          <select name="category" aria-label="Search category">
            <option value="">All categories</option>
            {categories
              ?.filter((c) => departments.includes(c.name))
              .map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
          </select>
          <button aria-label="Search store">
            <Search size={20} />
          </button>
        </form>
        <div className="retail-header-actions">
          <Link
            className="retail-account"
            to={user ? '/account' : '/login'}
            aria-label="My account"
          >
            <UserRound size={21} />
            <span>
              <small>{user ? 'Welcome back' : 'Hello, sign in'}</small>My account
            </span>
          </Link>
          <Link className="retail-icon" aria-label="Your wishlist" to="/wishlist">
            <Heart size={21} />
          </Link>
          <Link className="retail-cart" aria-label="Shopping cart" to="/cart">
            <ShoppingCart size={22} />
            <span>{cart.reduce((n, i) => n + i.quantity, 0)}</span>
          </Link>
          <button
            className="retail-menu"
            aria-label="Toggle menu"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <div className="retail-nav">
        <Link className="all-departments" to="/collections">
          <LayoutGrid size={16} /> All categories <ChevronDown size={14} />
        </Link>
        <nav
          className={open ? 'open' : ''}
          aria-label="Main navigation"
          onClick={() => setOpen(false)}
        >
          <NavLink
            to="/shop"
            className={() => (location.pathname === '/shop' && !onDeals ? 'active' : '')}
          >
            Shop
          </NavLink>
          <NavLink
            to="/shop?deals=true"
            className={() => (location.pathname === '/shop' && onDeals ? 'active' : '')}
          >
            Deals
          </NavLink>
          <NavLink to="/collections">Collections</NavLink>
          <NavLink to="/about">About us</NavLink>
          <NavLink to="/help">Contact</NavLink>
        </nav>
        <Link className="nav-offer" to="/shop?deals=true">
          <Zap size={15} /> New season. Your kind of style. <ArrowUpRight size={13} />
        </Link>
      </div>
      <div className="retail-departments">
        {departments.map((name, i) => {
          const Icon = departmentIcons[i % departmentIcons.length];
          return (
            <Link key={name} to={categoryLink(name)}>
              <span className={`department-icon dept-${i}`}>
                <Icon size={22} strokeWidth={1.6} />
              </span>
              {name}
            </Link>
          );
        })}
      </div>
    </>
  );
}
export function Footer() {
  return (
    <footer className="shoply-footer">
      <div className="shoply-footer-top">
        <div className="footer-intro">
          <Link className="shoply-wordmark" to="/">
            shoply
          </Link>
          <p>
            Good things.
            <br />
            <em>Well chosen.</em>
          </p>
          <span>A little less ordinary. A little more you.</span>
        </div>
        <div>
          <h4>Discover</h4>
          <Link to="/shop">Shop all</Link>
          <Link to="/collections">The collections</Link>
          <Link to="/shop?deals=true">The sale edit</Link>
          <Link to="/journal">Journal</Link>
        </div>
        <div>
          <h4>At your service</h4>
          <Link to="/account">My account & orders</Link>
          <Link to="/wishlist">Your wishlist</Link>
          <Link to="/help">Shipping & returns</Link>
          <Link to="/help">Contact & support</Link>
        </div>
        <div className="footer-philosophy">
          <h4>The Shoply perspective</h4>
          <p>
            Personal style is in the pieces you come back to. Discover an edit made for your kind of
            everyday.
          </p>
          <Link to="/about" className="editorial-link">
            Our story <ArrowUpRight size={16} />
          </Link>
        </div>
      </div>
      <div className="shoply-footer-bottom">
        <span>© {new Date().getFullYear()} Shoply. A portfolio demonstration.</span>
        <Link to="/privacy">Privacy & terms</Link>
        <span>USD $ / English</span>
      </div>
    </footer>
  );
}
export function Benefits() {
  return (
    <div className="benefits">
      {[
        [Truck, 'On the house', 'Free shipping over $100'],
        [PackageCheck, 'Find your perfect fit', '30-day return policy'],
        [ShieldCheck, 'Shop with confidence', 'Pay when your order arrives'],
        [Leaf, 'A little more considered', 'Thoughtfully curated essentials'],
      ].map(([Icon, title, copy]) => (
        <div key={title}>
          <Icon size={25} strokeWidth={1.4} />
          <span>
            <strong>{title}</strong>
            <small>{copy}</small>
          </span>
        </div>
      ))}
    </div>
  );
}
export function ProductCard({ product: p }) {
  const { add, wishlist, user } = useStore();
  return (
    <article className="product-card">
      <div className="product-image">
        <Link to={`/product/${p._id}`}>
          <img src={p.images[0]} alt={p.name} loading="lazy" />
        </Link>
        {p.compareAt > p.price && (
          <span className="product-badge">
            {Math.round((1 - p.price / p.compareAt) * 100)}% off
          </span>
        )}
        <button
          className={'heart-button ' + (user?.wishlist.includes(p._id) ? 'saved' : '')}
          aria-label={`Save ${p.name}`}
          onClick={() => wishlist(p)}
        >
          <Heart size={18} />
        </button>
      </div>
      <div className="product-meta">
        <span>{p.brand}</span>
        <span>
          <Star size={11} fill={p.reviewCount ? 'currentColor' : 'none'} />
          {p.reviewCount ? p.rating.toFixed(1) : 'New'}
        </span>
      </div>
      <Link className="product-name" to={`/product/${p._id}`}>
        {p.name}
      </Link>
      <p className="price">
        {money(p.price)} {p.compareAt > p.price && <del>{money(p.compareAt)}</del>}
      </p>
      <button
        className="quick-add"
        disabled={!p.inventory}
        onClick={() => add(p)}
        aria-label={`Add ${p.name} to cart`}
      >
        <ShoppingCart size={17} />
        <span>{p.inventory ? 'Add to cart' : 'Sold out'}</span>
      </button>
    </article>
  );
}
export function FashionCard({ product: p }) {
  const { add, wishlist, user } = useStore();
  return (
    <article className="fashion-card retail-product">
      <div className="retail-product-image">
        <Link to={`/product/${p._id}`}>
          <img src={p.images[0]} alt={p.name} loading="lazy" />
        </Link>
        {p.compareAt > p.price && (
          <span className="retail-product-badge">
            Save {Math.round((1 - p.price / p.compareAt) * 100)}%
          </span>
        )}
        <button
          aria-label={`Save ${p.name}`}
          className={`retail-save ${user?.wishlist.includes(p._id) ? 'saved' : ''}`}
          onClick={() => wishlist(p)}
        >
          <Heart size={16} fill={user?.wishlist.includes(p._id) ? 'currentColor' : 'none'} />
        </button>
      </div>
      <div className="retail-product-copy">
        <div className="retail-product-meta">
          <span>{p.brand === 'LULU CLOTHES' ? 'SHOPLY' : p.brand}</span>
          <span>
            {p.reviewCount ? (
              <>
                <Star size={11} fill="currentColor" />
                {p.rating.toFixed(1)} ({p.reviewCount})
              </>
            ) : (
              'New arrival'
            )}
          </span>
        </div>
        <Link className="fashion-product-name" to={`/product/${p._id}`}>
          {p.name}
        </Link>
        <p className="retail-product-price">
          {money(p.price)} {p.compareAt > p.price && <del>{money(p.compareAt)}</del>}
        </p>
        <div className="retail-product-bottom">
          <button
            onClick={() => add(p)}
            disabled={!p.inventory}
            aria-label={`Add ${p.name} to cart`}
          >
            <ShoppingCart size={14} />
            {p.inventory ? 'Add to cart' : 'Sold out'}
          </button>
          <Link aria-label={`View ${p.name}`} to={`/product/${p._id}`}>
            <ArrowUpRight size={18} />
          </Link>
        </div>
      </div>
    </article>
  );
}
export function ProductGrid({ products }) {
  return (
    <div className="product-grid">
      {products.map((p) =>
        p.catalogGroup === 'fashion' ? (
          <FashionCard key={p._id} product={p} />
        ) : (
          <ProductCard key={p._id} product={p} />
        ),
      )}
    </div>
  );
}
export function Loading() {
  return (
    <div className="product-grid" aria-label="Loading products" role="status">
      {[1, 2, 3, 4].map((i) => (
        <div className="skeleton-card" key={i}>
          <div className="skeleton" />
          <div className="skeleton line" />
          <div className="skeleton line short" />
        </div>
      ))}
    </div>
  );
}
export function ErrorState({ error, retry }) {
  return (
    <div className="empty" role="alert">
      <h2>Something needs another try.</h2>
      <p>{error}</p>
      {retry && (
        <button className="btn" onClick={retry}>
          Try again
        </button>
      )}
    </div>
  );
}
export function Empty({
  title = 'Nothing here just yet.',
  text,
  link = '/shop',
  action = 'Explore the collection',
  heading: Heading = 'h2',
}) {
  return (
    <div className="empty">
      <ShoppingCart size={38} strokeWidth={1} />
      <Heading>{title}</Heading>
      <p>{text}</p>
      <Link className="btn" to={link}>
        {action}
        <ArrowUpRight size={17} />
      </Link>
    </div>
  );
}
export function Field({ label, ...props }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input {...props} />
    </label>
  );
}
