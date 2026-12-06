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
  Zap,
  Check,
  PackageCheck,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { api, money } from './api';
import { useLoad } from './hooks';
import { useStore } from './store';
import { departments } from './site';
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
  const [slide, setSlide] = useState(0);
  const { data, loading, error, reload } = useLoad(() =>
    Promise.all([api('/products?collection=fashion&limit=24'), api('/categories')]),
  );
  const all = data?.[0].products || [];
  const products = all
    .filter((p) => selected === 'All' || p.category.name === selected)
    .sort((a, b) => a.displayOrder - b.displayOrder)
    .slice(0, 8);
  const categoryHref = (name) => {
    const c = data?.[1].find((c) => c.name === name);
    return c ? `/shop?category=${c._id}` : '/shop';
  };
  const slides = [
    [
      'Scarlet Statement Jacket',
      'fashion-hero',
      'Next-level style.',
      'All-day confidence.',
      'Standout layers and everyday favorites. Find the pieces that make getting dressed feel like you.',
    ],
    [
      'Classic Denim Jacket',
      'denim-jacket',
      'Everyday denim.',
      'Anything but ordinary.',
      'One great layer. Endless possibilities. Give your daily rotation a fresh perspective.',
    ],
    [
      'Midnight Off-Shoulder Dress',
      'black-dress',
      'Your moment.',
      'Your signature look.',
      'From dinner plans to just because. Discover a little something worth dressing up for.',
    ],
  ];
  const [name, asset, title, subtitle, copy] = slides[slide];
  const hero = all.find((p) => p.name === name);
  const deal = all.find((p) => p.name === 'Burgundy Belted Coat');
  return (
    <main className="retail-home">
      <section className="retail-hero-row">
        <div className={`retail-hero hero-slide-${slide}`}>
          <div className="retail-hero-copy">
            <span className="retail-kicker">
              <span /> THE NEW SEASON EDIT
            </span>
            <h1>
              <span>{title}</span>
              <br />
              {subtitle}
            </h1>
            <p>{copy}</p>
            <div className="hero-assurances">
              <span>
                <Truck size={15} /> Free shipping $100+
              </span>
              <span>
                <ShieldCheck size={15} /> Pay on delivery
              </span>
            </div>
            <div className="retail-hero-cta">
              {hero && (
                <strong>
                  {money(hero.price)}
                  {hero.compareAt > hero.price && <del>{money(hero.compareAt)}</del>}
                </strong>
              )}
              <Link className="btn" to={hero ? `/product/${hero._id}` : '/shop'}>
                Shop this look <ArrowUpRight size={15} />
              </Link>
            </div>
            <div className="hero-pagination" role="group" aria-label="Featured looks">
              {slides.map((s, i) => (
                <button
                  key={s[0]}
                  aria-label={`Show ${s[0]}`}
                  aria-pressed={slide === i}
                  onClick={() => setSlide(i)}
                >
                  {String(i + 1).padStart(2, '0')}
                </button>
              ))}
              <span>A new mood. Still you.</span>
            </div>
          </div>
          <div className="retail-hero-art">
            <div className="hero-orbit" />
            <img key={asset} src={`/assets/${asset}.png`} alt={name} fetchPriority="high" />
            <div className="hero-curated">
              <span>
                <Check size={14} />
              </span>
              <div>
                Made for your rotation<small>THE SHOPLY SELECTION</small>
              </div>
            </div>
          </div>
          <span className="hero-corner-label">New arrivals</span>
        </div>
        <aside className="retail-deal">
          <div className="deal-top">
            <Zap size={16} />
            <span>THE WEEKLY PICK</span>
            <Link to="/shop?deals=true">
              View deals <ArrowUpRight size={12} />
            </Link>
          </div>
          <div className="deal-copy">
            <span className="retail-kicker">A LAYER TO LOVE</span>
            <h2>Burgundy Belted Coat</h2>
            <p>Big on presence. Easy on your budget.</p>
            {deal && (
              <strong>
                {money(deal.price)}{' '}
                {deal.compareAt > deal.price && <del>{money(deal.compareAt)}</del>}
              </strong>
            )}
            <Link to={deal ? `/product/${deal._id}` : '/shop'}>
              Discover it <ArrowRight size={13} />
            </Link>
          </div>
          <img src="/assets/burgundy-coat.png" alt="Burgundy belted coat" />
          <div className="deal-bottom">
            {deal?.compareAt > deal?.price
              ? `Save ${Math.round((1 - deal.price / deal.compareAt) * 100)}% on this favorite`
              : 'Find your next favorite'}{' '}
            <ArrowUpRight size={14} />
          </div>
        </aside>
      </section>
      <section className="retail-promo-grid" aria-label="Featured collections">
        {[
          [
            'THE EVERYDAY ESSENTIAL',
            'The denim edit',
            'A classic you can make your own.',
            'Denim',
            'denim-jacket',
          ],
          [
            'YOUR NEXT OCCASION',
            'Dressed for you',
            'From little plans to big moments.',
            'Dresses',
            'pink-skirt',
          ],
          [
            'SOFT LAYERS, STRONG STYLE',
            'The comfort collection',
            'Good days start with a great layer.',
            'Jackets',
            'cream-knit',
          ],
        ].map(([tag, title, copy, category, img], i) => (
          <Link className={`retail-promo promo-${i}`} key={title} to={categoryHref(category)}>
            <div>
              <span className="retail-kicker">{tag}</span>
              <h2>{title}</h2>
              <p>{copy}</p>
              <span className="mini-button">
                Shop now <ArrowUpRight size={12} />
              </span>
            </div>
            <img src={`/assets/${img}.png`} alt={category} loading="lazy" />
          </Link>
        ))}
      </section>
      <section className="retail-campaign">
        <div className="campaign-art">
          <div />
          <img src="/assets/cream-knit.png" alt="Cream knit with black hat" loading="lazy" />
        </div>
        <div className="campaign-copy">
          <div className="campaign-tags">
            <span>THE SOFTER SIDE</span>
            <span>EVERYDAY FAVORITES</span>
          </div>
          <h2>
            A little comfort.
            <br />A lot of character.
          </h2>
          <p>
            Considered layers, easy silhouettes, and those finishing touches that make an outfit
            yours.
          </p>
          <div className="campaign-details">
            <span>
              <Check size={13} /> Effortless layering
            </span>
            <span>
              <Check size={13} /> Your everyday rotation
            </span>
          </div>
          <Link to={categoryHref('Jackets')} className="btn accent">
            Explore the collection <ArrowUpRight size={15} />
          </Link>
        </div>
      </section>
      <section className="retail-products" aria-labelledby="favorites-title">
        <div className="retail-section-heading">
          <div>
            <span className="retail-kicker">CURATED FOR YOUR EVERYDAY</span>
            <h2 id="favorites-title">Your next favorites</h2>
            <p>Good style, great finds, and a little something for every mood.</p>
          </div>
          <Link to="/shop" className="retail-outline-link">
            View all products <ArrowUpRight size={15} />
          </Link>
        </div>
        <div className="shoply-categories retail-product-tabs" aria-label="Product categories">
          {['All', ...departments].map((n) => (
            <button
              key={n}
              className={selected === n ? 'selected' : ''}
              aria-pressed={selected === n}
              onClick={() => setSelected(n)}
            >
              {n === 'All' ? 'All styles' : n}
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
      <section className="retail-member">
        <div>
          <span className="retail-kicker">YOUR STYLE. YOUR SPACE.</span>
          <h2>Keep your favorites close.</h2>
          <p>Save the pieces you love and pick up where you left off.</p>
        </div>
        <Link to="/wishlist" className="btn">
          Explore your wishlist <Heart size={15} />
        </Link>
      </section>
      <div className="retail-benefits">
        {[
          [Truck, 'Complimentary shipping', 'On orders of $100 or more'],
          [ShieldCheck, 'Pay your way', 'Cash on delivery available'],
          [Heart, 'Save what you love', 'Your own personal wishlist'],
          [PackageCheck, 'Stay in the loop', 'Track orders from your account'],
        ].map(([Icon, title, text]) => (
          <div key={title}>
            <Icon size={24} strokeWidth={1.4} />
            <span>
              <strong>{title}</strong>
              <small>{text}</small>
            </span>
          </div>
        ))}
      </div>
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
  const { data, loading, error, errorStatus, reload } = useLoad(async () => {
    if (!/^[a-f\d]{24}$/i.test(id))
      throw Object.assign(new Error('Product not found'), { status: 404 });
    return Promise.all([api('/products/' + id), api('/products/' + id + '/reviews')]);
  }, [id]);
  if (errorStatus === 404)
    return (
      <main className="page">
        <Empty
          heading="h1"
          title="Product not found."
          text="This product may have been removed or the link may be incorrect."
          action="Back to shop"
        />
      </main>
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
