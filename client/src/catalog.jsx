import { Link, useSearchParams, useParams } from 'react-router-dom';
import { useState } from 'react';
import {
  ArrowUpRight,
  ArrowRight,
  Star,
  Heart,
  Minus,
  Plus,
  Truck,
  ShieldCheck,
  SlidersHorizontal,
  ShoppingCart,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { api, money } from './api';
import { useLoad } from './hooks';
import { useStore } from './store';
import { ProductGrid, FashionCard, Loading, ErrorState, Empty, Benefits } from './components';
const fashionCategories = {
  Dresses: 'black-dress',
  'T-shirts': 'pink-knit',
  Denim: 'denim-jacket',
  Jackets: 'mustard-jacket',
  Coats: 'burgundy-coat',
  Shoes: 'cream-knit',
};
export function Home() {
  const [selected, setSelected] = useState('All');
  const { data, loading, error, reload } = useLoad(() =>
    Promise.all([api('/products?collection=fashion&limit=24'), api('/categories')]),
  );
  const allProducts = data?.[0].products || [];
  const products = allProducts
    .filter((p) => selected === 'All' || p.category.name === selected)
    .sort((a, b) => a.displayOrder - b.displayOrder)
    .slice(0, 8);
  const categoryHref = (name) => {
    const c = data?.[1].find((c) => c.name === name);
    return c ? `/shop?category=${c._id}` : '/shop';
  };
  const heroProduct = allProducts.find((p) => p.name === 'Midnight Off-Shoulder Dress');
  return (
    <main className="shoply-home">
      <section className="editorial-hero">
        <div className="editorial-hero-copy">
          <p className="overline">
            <span /> THE EVERYDAY EDIT — VOL. 01
          </p>
          <h1>
            Everyday,
            <br />
            <em>exceptional.</em>
          </h1>
          <p className="hero-description">
            An intentional edit of effortless pieces.
            <br /> For the everyday, and everything in between.
          </p>
          <div className="hero-links">
            <Link to="/shop" className="btn">
              Discover the collection <ArrowUpRight size={18} />
            </Link>
            <Link to="/collections" className="editorial-link">
              Find your style <ArrowRight size={16} />
            </Link>
          </div>
          <div className="hero-footnote">
            <span>LESS, BUT BETTER.</span>
            <p>Pieces to make your own.</p>
          </div>
        </div>
        <div className="editorial-hero-photo">
          <span className="photo-edition">THE SHOPLY EDIT / 2026</span>
          <span className="hero-monogram" aria-hidden="true">
            S
          </span>
          <img
            src="/assets/black-dress.png"
            alt="The midnight edit: a black off-shoulder dress"
            fetchPriority="high"
          />
          <Link to={heroProduct ? `/product/${heroProduct._id}` : '/shop'} className="hero-caption">
            <span>
              <small>IN THE SPOTLIGHT</small>The midnight dress
            </span>
            <ArrowUpRight size={24} />
          </Link>
          <span className="photo-index">THE MIDNIGHT EDIT</span>
        </div>
      </section>
      <div className="service-line">
        <span>
          <Truck size={17} strokeWidth={1.3} /> Complimentary shipping over $100
        </span>
        <span>
          <ShieldCheck size={17} strokeWidth={1.3} /> Cash on delivery
        </span>
        <Link to="/account">
          <Heart size={17} strokeWidth={1.3} /> Your favorites, all in one place{' '}
          <ArrowUpRight size={13} />
        </Link>
      </div>
      <section className="collection-edit" aria-labelledby="collections-heading">
        <div className="section-heading">
          <div>
            <p className="overline">A DIFFERENT MOOD. STILL YOU.</p>
            <h2 id="collections-heading">
              Meet your next <em>favorite.</em>
            </h2>
          </div>
          <Link to="/collections" className="editorial-link">
            Explore collections <ArrowUpRight size={16} />
          </Link>
        </div>
        <div className="collection-edit-grid">
          {[
            [
              '01',
              'The quiet statement',
              'Dresses',
              'black-dress',
              'A little occasion. A lot of you.',
            ],
            ['02', 'Off-duty, on point', 'Denim', 'denim-jacket', 'Your everyday, reimagined.'],
            [
              '03',
              'Layers to live in',
              'Coats',
              'burgundy-coat',
              'Make an entrance. Stay yourself.',
            ],
          ].map(([n, title, cat, asset, description]) => (
            <Link className={`collection-tile tile-${n}`} key={n} to={categoryHref(cat)}>
              <div className="collection-tile-image">
                <span>{n} / THE EDIT</span>
                <img src={`/assets/${asset}.png`} alt={title} loading="lazy" />
                <span className="collection-arrow">
                  <ArrowUpRight size={24} />
                </span>
              </div>
              <div className="collection-tile-copy">
                <h3>{title}</h3>
                <p>{description}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>
      <section className="shoply-arrivals" aria-labelledby="arrivals-heading">
        <div className="section-heading">
          <div>
            <p className="overline">WORTH MAKING ROOM FOR</p>
            <h2 id="arrivals-heading">
              The current <em>favorites.</em>
            </h2>
          </div>
          <Link to="/shop" className="editorial-link">
            Shop the full edit <ArrowUpRight size={16} />
          </Link>
        </div>
        <div className="shoply-categories" aria-label="Product categories">
          {['All', 'Dresses', 'T-shirts', 'Denim', 'Jackets', 'Coats', 'Shoes'].map((name) => (
            <button
              key={name}
              aria-pressed={selected === name}
              className={selected === name ? 'selected' : ''}
              onClick={() => setSelected(name)}
            >
              {name === 'All' ? 'All pieces' : name}
            </button>
          ))}
        </div>
        {loading ? (
          <Loading />
        ) : error ? (
          <ErrorState error={error} retry={reload} />
        ) : products.length ? (
          <div className="shoply-product-grid">
            {products.map((p) => (
              <FashionCard key={p._id} product={p} />
            ))}
          </div>
        ) : (
          <Empty title="A new edit is on its way." link={categoryHref(selected)} />
        )}
      </section>
      <section className="shoply-story">
        <div className="story-photo">
          <span className="overline">THE SOFTER SIDE OF EVERYDAY</span>
          <img
            src="/assets/cream-knit.png"
            alt="Cream knitwear styled with a black hat"
            loading="lazy"
          />
        </div>
        <div className="story-copy">
          <p className="overline">THE SHOPLY PERSPECTIVE</p>
          <h2>
            Style is personal.
            <br />
            <em>Keep it that way.</em>
          </h2>
          <p>
            Not a whole new you. Just the pieces that feel like you. Familiar favorites, unexpected
            details, and a little room to try something different.
          </p>
          <Link to="/journal" className="editorial-link">
            Read the journal <ArrowUpRight size={18} />
          </Link>
          <span className="story-signature">Wear it your way.</span>
        </div>
      </section>
    </main>
  );
}

export function Shop() {
  const [params, setParams] = useSearchParams();
  const { data, loading, error, reload } = useLoad(
    () =>
      Promise.all([api(`/products?collection=fashion&${params.toString()}`), api('/categories')]),
    [params.toString()],
  );
  const update = (key, value) => {
    const p = new URLSearchParams(params);
    value ? p.set(key, value) : p.delete(key);
    if (key !== 'page') p.delete('page');
    setParams(p);
  };
  return (
    <main className="page">
      <div className="eyebrow">THE SHOPLY EDIT</div>
      <h1 className="page-title">Find your favorite look.</h1>
      <p className="muted">Dresses, denim, and everyday styles made for you.</p>
      <div className="shop-toolbar">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            update('q', new FormData(e.target).get('q'));
          }}
        >
          <input
            aria-label="Search products"
            name="q"
            placeholder="Search the collection"
            defaultValue={params.get('q') || ''}
          />
          <button className="btn small">Search</button>
        </form>
        <label className="sort-label">
          Sort by{' '}
          <select
            aria-label="Sort products"
            value={params.get('sort') || 'newest'}
            onChange={(e) => update('sort', e.target.value)}
          >
            <option value="newest">Newest arrivals</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
            <option value="rating">Top rated</option>
          </select>
        </label>
      </div>
      <div className="shop-layout">
        <aside className="filters">
          <h3>
            <SlidersHorizontal size={17} /> Refine your finds
          </h3>
          <label className="field">
            <span>Collection</span>
            <select
              value={params.get('category') || ''}
              onChange={(e) => update('category', e.target.value)}
            >
              <option value="">All collections</option>
              {data?.[1]
                .filter((c) =>
                  ['Dresses', 'T-shirts', 'Denim', 'Jackets', 'Coats', 'Shoes'].includes(c.name),
                )
                .map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
            </select>
          </label>
          <label className="field">
            <span>Maximum price</span>
            <select value={params.get('max') || ''} onChange={(e) => update('max', e.target.value)}>
              <option value="">Any price</option>
              <option value="5000">Under $50</option>
              <option value="10000">Under $100</option>
              <option value="15000">Under $150</option>
            </select>
          </label>
          <button className="text-link" onClick={() => setParams({})}>
            Clear filters
          </button>
          <div className="filter-note">
            A little more considered.
            <br />
            <span>Find things you'll love for longer.</span>
          </div>
        </aside>
        <div className="shop-results">
          <p className="result-count">{data?.[0].total ?? '…'} thoughtfully chosen essentials</p>
          {loading ? (
            <Loading />
          ) : error ? (
            <ErrorState error={error} retry={reload} />
          ) : data[0].products.length ? (
            <ProductGrid products={data[0].products} />
          ) : (
            <Empty
              title="No finds this time."
              text="Try a different search or clear your filters."
            />
          )}
          {data?.[0].pages > 1 && (
            <div className="pagination">
              {Array.from({ length: data[0].pages }, (_, i) => (
                <button
                  key={i}
                  aria-label={`Page ${i + 1}`}
                  aria-current={data[0].page === i + 1 ? 'page' : undefined}
                  className={data[0].page === i + 1 ? 'active' : ''}
                  onClick={() => {
                    update('page', String(i + 1));
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
export function Collections() {
  const { data, loading, error, reload } = useLoad(() =>
    Promise.all([api('/categories'), api('/products?collection=fashion&limit=24')]),
  );
  return (
    <main className="page">
      <div className="eyebrow">A DIFFERENT MOOD. STILL YOU.</div>
      <h1 className="page-title">Find your kind of everyday.</h1>
      <p className="muted">A considered edit, from first layers to finishing touches.</p>
      {loading ? (
        <Loading />
      ) : error ? (
        <ErrorState error={error} retry={reload} />
      ) : (
        <div className="shoply-collections-page">
          {data[0]
            .filter((c) => fashionCategories[c.name])
            .map((c) => {
              const product = data[1].products.find((p) => p.category._id === c._id);
              const src =
                c.name === 'Shoes'
                  ? product?.images[0]
                  : `/assets/${fashionCategories[c.name]}.png`;
              return (
                <Link key={c._id} to={`/shop?category=${c._id}`} className="collection-tile">
                  <div
                    className={`collection-tile-image ${c.name === 'Shoes' ? 'photo-product' : ''}`}
                  >
                    {src && <img src={src} alt={c.name} loading="lazy" />}
                    <span className="collection-arrow">
                      <ArrowUpRight size={24} />
                    </span>
                  </div>
                  <div className="collection-tile-copy">
                    <h3>{c.name}</h3>
                    <p>Explore the edit</p>
                  </div>
                </Link>
              );
            })}
        </div>
      )}
    </main>
  );
}
export function ProductDetail() {
  const { id } = useParams();
  const { add, wishlist, user } = useStore();
  const [quantity, setQuantity] = useState(1),
    [busy, setBusy] = useState(false);
  const { data, loading, error, reload } = useLoad(
    () => Promise.all([api(`/products/${id}`), api(`/products/${id}/reviews`)]),
    [id],
  );
  if (loading)
    return (
      <main className="page">
        <Loading />
      </main>
    );
  if (error)
    return (
      <main className="page">
        <ErrorState error={error} retry={reload} />
      </main>
    );
  const [p, reviews] = data;
  const submitReview = async (e) => {
    e.preventDefault();
    setBusy(true);
    const f = new FormData(e.target);
    try {
      await api(`/products/${id}/reviews`, {
        method: 'POST',
        body: { rating: Number(f.get('rating')), comment: f.get('comment') },
      });
      toast.success('Thank you for sharing');
      reload();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <main className="page">
      <div className="breadcrumb">
        <Link to="/shop">The collection</Link>
        <span>/</span>
        {p.name}
      </div>
      <div className="detail-layout">
        <div className="detail-image">
          <img src={p.images[0]} alt={p.name} />
          {p.images.slice(1).map((src) => (
            <img key={src} src={src} alt={`${p.name} detail`} loading="lazy" />
          ))}
        </div>
        <div className="detail-copy">
          <div className="eyebrow">{p.brand === 'LULU CLOTHES' ? 'SHOPLY' : p.brand}</div>
          <h1>{p.name}</h1>
          <div className="rating">
            <Star size={15} />{' '}
            {p.reviewCount
              ? `${p.rating.toFixed(1)} · ${p.reviewCount} reviews`
              : 'A new everyday favorite'}
          </div>
          <p className="detail-price">
            {money(p.price)} {p.compareAt > p.price && <del>{money(p.compareAt)}</del>}
          </p>
          <p className="description">{p.description}</p>
          <p className="stock">
            {p.inventory ? `● In stock · ${p.inventory} available` : 'Sold out'}
          </p>
          <div className="buy-row">
            <div className="quantity">
              <button
                aria-label="Decrease quantity"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              >
                <Minus size={15} />
              </button>
              <span>{quantity}</span>
              <button
                aria-label="Increase quantity"
                onClick={() => setQuantity((q) => Math.min(20, p.inventory, q + 1))}
              >
                <Plus size={15} />
              </button>
            </div>
            <button className="btn" disabled={!p.inventory} onClick={() => add(p, quantity)}>
              Add to cart <Plus size={17} />
            </button>
            <button
              className="icon-button bordered"
              aria-label="Save to wishlist"
              onClick={() => wishlist(p)}
            >
              <Heart fill={user?.wishlist.includes(p._id) ? 'currentColor' : 'none'} />
            </button>
          </div>
          <div className="detail-perks">
            <p>
              <Truck size={18} /> Free shipping on orders $100+
            </p>
            <p>
              <ShieldCheck size={18} /> Pay on delivery · 30-day returns
            </p>
          </div>
          <details open>
            <summary>The considered details</summary>
            <p>
              Carefully selected for everyday usefulness. Product photography is illustrative; this
              is a portfolio demonstration store.
            </p>
          </details>
          <details>
            <summary>Shipping & returns</summary>
            <p>
              Standard demo delivery estimate: 3–7 business days.{' '}
              <Link to="/help">Read the shipping and return policy.</Link>
            </p>
          </details>
        </div>
      </div>
      <section className="reviews">
        <h2>A few honest words.</h2>
        <p className="muted">Reviews from customers with delivered orders.</p>
        {reviews.length ? (
          reviews.map((r) => (
            <article className="review" key={r._id}>
              <strong>{r.name}</strong>
              <span>{'★'.repeat(r.rating)}</span>
              <p>{r.comment}</p>
            </article>
          ))
        ) : (
          <p>No reviews yet. Be the first to share your experience.</p>
        )}
        {user ? (
          <form className="review-form" onSubmit={submitReview}>
            <h3>Share your experience</h3>
            <label className="field">
              <span>Rating</span>
              <select name="rating">
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>
                    {n} stars
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Your review</span>
              <textarea name="comment" required maxLength={1200} />
            </label>
            <button className="btn" disabled={busy}>
              {busy ? 'Saving…' : 'Submit review'}
            </button>
          </form>
        ) : (
          <Link className="text-link" to="/login">
            Sign in to leave a review <ArrowRight size={16} />
          </Link>
        )}
      </section>
    </main>
  );
}
export function Wishlist() {
  const { user } = useStore();
  const { data, loading, error, reload } = useLoad(
    () => (user ? api('/wishlist') : Promise.resolve([])),
    [user?.wishlist.join(',')],
  );
  return (
    <main className="page">
      <div className="eyebrow">KEEP THE GOOD THINGS CLOSE</div>
      <h1 className="page-title">Your wishlist.</h1>
      {!user ? (
        <Empty
          title="A place for your favorites."
          text="Sign in to save the things you love."
          link="/login"
          action="Sign in"
        />
      ) : loading ? (
        <Loading />
      ) : error ? (
        <ErrorState error={error} retry={reload} />
      ) : data.length ? (
        <ProductGrid products={data} />
      ) : (
        <Empty
          title="Your next favorite is out there."
          text="Tap the heart on any product to save it here."
        />
      )}
    </main>
  );
}
export function Info({ type }) {
  const content = {
    journal: [
      'The Shoply journal.',
      'Build an easy wardrobe with a few pieces you love. Pair a pink knit with a pleated skirt for a playful color contrast, or layer a denim jacket over a simple black top for everyday comfort.',
      'For a statement look, let one piece lead: a burgundy coat, a red checked shirt, or a bold scarlet jacket. Keep the rest of the outfit simple and choose comfortable shoes. Explore the collection to find your own combination.',
    ],
    about: [
      'A better kind of everyday.',
      'We started with a simple idea: the things we use every day deserve a little more thought. Shoply brings together expressive fashion, easy everyday layers, and colorful statement pieces.',
      'This store is a full-stack software portfolio project. All products, promotions, delivery estimates, and transactions are demonstrations. No real goods are sold or shipped.',
    ],
    help: [
      'Here to help.',
      'Shipping: demo orders over $100 receive free shipping; all others have an $8 delivery fee. The illustrative delivery window is 3–7 business days. Pay on delivery is the only supported payment method.',
      'Returns: the illustrative policy allows returns within 30 days. This demo does not fulfill orders or process returns. For an interview demonstration, administrators can progress orders and customers can track them from their accounts.',
    ],
    privacy: [
      'Your privacy matters.',
      'This demo stores your account name, email, hashed password, wishlist, shipping details, and order history in MongoDB. An HTTP-only cookie keeps you signed in. Your shopping cart is saved in this browser.',
      'Use fictional personal information when trying the demo. Do not enter payment card details. No real purchases are made. Fashion images are hosted locally; some additional product images use Unsplash, which receives those image requests. Contact the repository owner to request deletion of demo account data.',
    ],
  }[type];
  return (
    <main className="page prose">
      <div className="eyebrow">THE SHOPLY PERSPECTIVE</div>
      <h1>{content[0]}</h1>
      <p>{content[1]}</p>
      <p>{content[2]}</p>
      <Link className="btn" to="/shop">
        Explore the collection <ArrowUpRight size={18} />
      </Link>
    </main>
  );
}
