import { Link, NavLink, useNavigate } from 'react-router-dom';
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
} from 'lucide-react';
import { useState } from 'react';
import { useStore } from './store';
import { money } from './api';
export function Header() {
  const { cart, user } = useStore();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false),
    [search, setSearch] = useState(false);
  return (
    <>
      <div className="shoply-announcement">
        <span>Considered style. Everyday possibility.</span>
        <Link to="/help">
          Complimentary shipping on orders $100+ <ArrowUpRight size={12} />
        </Link>
      </div>
      <header className="header shoply-header">
        <Link className="shoply-wordmark" to="/" aria-label="Shoply home">
          shoply
        </Link>
        <nav
          className={open ? 'nav open' : 'nav'}
          aria-label="Main navigation"
          onClick={() => setOpen(false)}
        >
          <NavLink to="/shop">Shop</NavLink>
          <NavLink to="/collections">Collections</NavLink>
          <NavLink to="/journal">The journal</NavLink>
          <NavLink to="/about">Our story</NavLink>
        </nav>
        <div className="header-actions">
          <button
            className="icon-button"
            aria-label="Search products"
            aria-expanded={search}
            onClick={() => setSearch(!search)}
          >
            <Search size={20} strokeWidth={1.4} />
          </button>
          <Link
            className="icon-button account-icon"
            aria-label="My account"
            to={user ? '/account' : '/login'}
          >
            <UserRound size={20} strokeWidth={1.4} />
          </Link>
          <Link className="icon-button wishlist-icon" aria-label="Your wishlist" to="/wishlist">
            <Heart size={20} strokeWidth={1.4} />
          </Link>
          <Link className="shoply-cart" aria-label="Shopping cart" to="/cart">
            <ShoppingCart size={20} strokeWidth={1.4} />
            <span>{cart.reduce((n, i) => n + i.quantity, 0)}</span>
          </Link>
          <button
            className="icon-button menu-button"
            aria-label="Toggle menu"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      {search && (
        <form
          className="search-bar"
          onSubmit={(e) => {
            e.preventDefault();
            navigate(`/shop?q=${encodeURIComponent(new FormData(e.target).get('q'))}`);
            setSearch(false);
          }}
        >
          <Search size={18} />
          <input name="q" aria-label="Search" placeholder="Find your next favorite…" autoFocus />
          <button className="btn small">Search</button>
          <button
            type="button"
            className="icon-button"
            aria-label="Close search"
            onClick={() => setSearch(false)}
          >
            <X size={18} />
          </button>
        </form>
      )}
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
    <article className="fashion-card">
      <div className={`fashion-visual ${p.images[0].startsWith('https:') ? 'photo-product' : ''}`}>
        <Link className="fashion-image-link" to={`/product/${p._id}`}>
          <img src={p.images[0]} alt={p.name} loading="lazy" />
        </Link>
        {p.compareAt > p.price && <span className="fashion-sale">THE SALE EDIT</span>}
        <button
          className={`fashion-heart ${user?.wishlist.includes(p._id) ? 'saved' : ''}`}
          aria-label={`Save ${p.name}`}
          onClick={() => wishlist(p)}
        >
          <Heart
            size={18}
            strokeWidth={1.3}
            fill={user?.wishlist.includes(p._id) ? 'currentColor' : 'none'}
          />
        </button>
        <button
          className="fashion-add"
          onClick={() => add(p)}
          aria-label={`Add ${p.name} to cart`}
          disabled={!p.inventory}
        >
          <Plus size={16} />
          {p.inventory ? 'Add to cart' : 'Sold out'}
        </button>
      </div>
      <div className="fashion-card-info">
        <span className="fashion-category">{p.category?.name || 'The Shoply edit'}</span>
        <Link to={`/product/${p._id}`} className="fashion-product-name">
          {p.name}
        </Link>
        <p>
          {money(p.price)} {p.compareAt > p.price && <del>{money(p.compareAt)}</del>}
        </p>
        {p.reviewCount > 0 && (
          <span className="fashion-rating">
            <Star size={10} fill="currentColor" />
            {p.rating.toFixed(1)} · {p.reviewCount} {p.reviewCount === 1 ? 'review' : 'reviews'}
          </span>
        )}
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
}) {
  return (
    <div className="empty">
      <ShoppingCart size={38} strokeWidth={1} />
      <h2>{title}</h2>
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
