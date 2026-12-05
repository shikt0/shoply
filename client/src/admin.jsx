import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  Users,
  ShoppingCart,
  Tag,
  Layers,
  Plus,
  Pencil,
  Trash2,
  X,
  ArrowUpRight,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { api, money } from './api';
import { useLoad } from './hooks';
import { Field, Loading, ErrorState, Empty } from './components';
import { OrderCard } from './commerce';
const tabs = [
  ['overview', 'Overview', LayoutDashboard],
  ['products', 'Products', Package],
  ['orders', 'Orders', ShoppingCart],
  ['customers', 'Customers', Users],
  ['categories', 'Categories', Layers],
  ['coupons', 'Promotions', Tag],
];
export default function Admin() {
  const [tab, setTab] = useState('overview'),
    [editing, setEditing] = useState(null),
    [busy, setBusy] = useState(false),
    [detail, setDetail] = useState(null);
  const modalRef = useRef(null);
  useEffect(() => {
    if (!editing) return;
    const previous = document.activeElement;
    const modal = modalRef.current;
    const controls = () =>
      [...modal.querySelectorAll('button, input, select, textarea, a[href]')].filter(
        (el) => !el.disabled,
      );
    controls()[0]?.focus();
    const handleKey = (event) => {
      if (event.key === 'Escape') setEditing(null);
      if (event.key === 'Tab') {
        const focusable = controls(),
          first = focusable[0],
          last = focusable.at(-1);
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    };
    document.addEventListener('keydown', handleKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = overflow;
      previous?.focus();
    };
  }, [editing]);
  const { data, loading, error, reload } = useLoad(
    () => Promise.all([api(`/admin/${tab === 'overview' ? 'stats' : tab}`), api('/categories')]),
    [tab],
  );
  const act = async (path, method, body) => {
    setBusy(true);
    try {
      await api(path, { method, body });
      toast.success('Changes saved');
      setEditing(null);
      reload();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  };
  const remove = (type, item) => {
    if (
      window.confirm(
        `Delete ${item.name || item.code}? Products are archived so order history stays intact.`,
      )
    )
      act(`/admin/${type}/${item._id}`, 'DELETE');
  };
  const save = (e) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    let body = f;
    if (tab === 'products')
      body = {
        ...f,
        price: Math.round(Number(f.price) * 100),
        compareAt: Math.round(Number(f.compareAt || 0) * 100),
        inventory: Number(f.inventory),
        images: f.images
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        featured: f.featured === 'on',
        catalogGroup: editing.catalogGroup || 'fashion',
      };
    if (tab === 'coupons')
      body = {
        ...f,
        percent: Number(f.percent),
        minSubtotal: Math.round(Number(f.minSubtotal) * 100),
        expiresAt: new Date(`${f.expiresAt}T23:59:59.000Z`).toISOString(),
        active: f.active === 'on',
      };
    act(
      `/admin/${tab}${editing._id ? `/${editing._id}` : ''}`,
      editing._id ? 'PATCH' : 'POST',
      body,
    );
  };
  const stats = data?.[0];
  return (
    <main className="admin-layout">
      <aside className="admin-sidebar">
        <div className="eyebrow">SHOPLY STUDIO</div>
        <h2>
          Make good things
          <br />
          happen.
        </h2>
        <nav aria-label="Admin navigation">
          {tabs.map(([id, label, Icon]) => (
            <button
              key={id}
              className={tab === id ? 'active' : ''}
              onClick={() => {
                setTab(id);
                setEditing(null);
                setDetail(null);
              }}
            >
              <Icon size={18} />
              {label}
            </button>
          ))}
        </nav>
        <Link className="text-link" to="/">
          View your store <ArrowUpRight size={16} />
        </Link>
      </aside>
      <section className="admin-content">
        <div className="section-heading">
          <div>
            <div className="eyebrow">YOUR STORE, AT A GLANCE</div>
            <h1 className="page-title">{tabs.find((t) => t[0] === tab)[1]}.</h1>
          </div>
          {['products', 'categories', 'coupons'].includes(tab) && (
            <button className="btn small" onClick={() => setEditing({})}>
              <Plus size={16} />
              Add {tab === 'categories' ? 'category' : tab === 'coupons' ? 'promotion' : 'product'}
            </button>
          )}
        </div>
        {loading ? (
          <Loading />
        ) : error ? (
          <ErrorState error={error} retry={reload} />
        ) : (
          <>
            {tab === 'overview' && (
              <>
                <div className="stats-grid">
                  {[
                    ['Revenue collected', money(stats.revenue)],
                    ['Orders', stats.orders],
                    ['Customers', stats.customers],
                    ['Active products', stats.products],
                  ].map(([label, value]) => (
                    <div className="stat" key={label}>
                      <span>{label}</span>
                      <strong>{value}</strong>
                      <small>
                        {label === 'Revenue collected' ? 'Delivered orders only' : 'All time'}
                      </small>
                    </div>
                  ))}
                </div>
                <h2 className="subheading">The latest good finds.</h2>
                {stats.recent.length ? (
                  <OrderTable rows={stats.recent} onView={setDetail} busy={busy} act={act} />
                ) : (
                  <Empty title="Ready for your first order." />
                )}
              </>
            )}
            {tab === 'products' && (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Collection</th>
                      <th>Price</th>
                      <th>Inventory</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.map((p) => (
                      <tr key={p._id}>
                        <td>
                          <div className="table-product">
                            <img src={p.images[0]} alt="" />
                            <span>
                              {p.name}
                              <small>{p.brand}</small>
                            </span>
                          </div>
                        </td>
                        <td>{p.category?.name}</td>
                        <td>{money(p.price)}</td>
                        <td>
                          <span className={p.inventory < 5 ? 'low-stock' : ''}>
                            {p.inventory} in stock
                          </span>
                        </td>
                        <td>
                          <div className="table-actions">
                            <button
                              className="icon-button"
                              aria-label={`Edit ${p.name}`}
                              onClick={() => setEditing(p)}
                            >
                              <Pencil size={17} />
                            </button>
                            <button
                              className="icon-button"
                              aria-label={`Delete ${p.name}`}
                              disabled={busy}
                              onClick={() => remove('products', p)}
                            >
                              <Trash2 size={17} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {tab === 'orders' &&
              (stats.length ? (
                <OrderTable rows={stats} busy={busy} act={act} onView={setDetail} />
              ) : (
                <Empty title="No orders yet." />
              ))}
            {tab === 'customers' && (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Customer</th>
                      <th>Email</th>
                      <th>Joined</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.map((u) => (
                      <tr key={u._id}>
                        <td>{u.name}</td>
                        <td>{u.email}</td>
                        <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                        <td>{u.active ? 'Active' : 'Disabled'}</td>
                        <td>
                          <button
                            className="text-link"
                            disabled={busy}
                            onClick={() =>
                              act(`/admin/customers/${u._id}`, 'PATCH', { active: !u.active })
                            }
                          >
                            {u.active ? 'Disable' : 'Enable'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {tab === 'categories' && (
              <div className="management-grid">
                {stats.map((c) => (
                  <article className="panel" key={c._id}>
                    <Layers size={26} />
                    <h2>{c.name}</h2>
                    <p>{c.description}</p>
                    <div className="table-actions">
                      <button className="text-link" onClick={() => setEditing(c)}>
                        Edit category
                      </button>
                      <button
                        className="icon-button"
                        aria-label={`Delete ${c.name}`}
                        disabled={busy}
                        onClick={() => remove('categories', c)}
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
            {tab === 'coupons' && (
              <div className="management-grid">
                {stats.map((c) => (
                  <article className="panel promo-card" key={c._id}>
                    <span className="eyebrow">{c.active ? 'ACTIVE PROMOTION' : 'INACTIVE'}</span>
                    <h2>{c.percent}% off</h2>
                    <strong>{c.code}</strong>
                    <p>
                      Minimum spend {money(c.minSubtotal)}
                      <br />
                      Expires {new Date(c.expiresAt).toLocaleDateString()}
                    </p>
                    <div className="table-actions">
                      <button className="text-link" onClick={() => setEditing(c)}>
                        Edit promotion
                      </button>
                      <button
                        className="icon-button"
                        aria-label={`Delete ${c.code}`}
                        disabled={busy}
                        onClick={() => remove('coupons', c)}
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </>
        )}
        {detail && (
          <div className="detail-panel">
            <button className="text-link" onClick={() => setDetail(null)}>
              Close order details <X size={17} />
            </button>
            <OrderCard order={detail} />
          </div>
        )}
        {editing && (
          <div className="modal-backdrop">
            <section
              className="modal"
              ref={modalRef}
              role="dialog"
              aria-modal="true"
              aria-label={`${editing._id ? 'Edit' : 'Add'} ${tab}`}
            >
              <div className="section-heading">
                <h2>
                  {editing._id ? 'Edit' : 'Add'}{' '}
                  {tab === 'categories' ? 'category' : tab === 'coupons' ? 'promotion' : 'product'}
                </h2>
                <button
                  className="icon-button"
                  aria-label="Close editor"
                  onClick={() => setEditing(null)}
                >
                  <X />
                </button>
              </div>
              <form onSubmit={save}>
                {tab === 'products' && (
                  <>
                    <Field
                      label="Product name"
                      name="name"
                      defaultValue={editing.name}
                      required
                      maxLength={150}
                    />
                    <Field
                      label="Brand"
                      name="brand"
                      defaultValue={editing.brand}
                      required
                      maxLength={100}
                    />
                    <label className="field">
                      <span>Description</span>
                      <textarea
                        name="description"
                        defaultValue={editing.description}
                        required
                        maxLength={3000}
                      />
                    </label>
                    <label className="field">
                      <span>Collection</span>
                      <select name="category" defaultValue={editing.category?._id} required>
                        {data?.[1].map((c) => (
                          <option key={c._id} value={c._id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </label>
                    <div className="form-grid">
                      <Field
                        label="Price (USD)"
                        name="price"
                        type="number"
                        min="0.01"
                        step="0.01"
                        defaultValue={editing.price ? editing.price / 100 : ''}
                        required
                      />
                      <Field
                        label="Original price (USD)"
                        name="compareAt"
                        type="number"
                        min="0"
                        step="0.01"
                        defaultValue={(editing.compareAt || 0) / 100}
                      />
                      <Field
                        label="Inventory"
                        name="inventory"
                        type="number"
                        min="0"
                        max="100000"
                        defaultValue={editing.inventory ?? 0}
                        required
                      />
                    </div>
                    <label className="field">
                      <span>Image URLs (HTTPS or /assets/name.png, one per line, maximum 6)</span>
                      <textarea
                        name="images"
                        defaultValue={editing.images?.join('\n')}
                        required
                        placeholder="https://…"
                      />
                    </label>
                    <label className="checkbox">
                      <input type="checkbox" name="featured" defaultChecked={editing.featured} />
                      Feature on homepage
                    </label>
                  </>
                )}
                {tab === 'categories' && (
                  <>
                    <Field
                      name="name"
                      label="Category name"
                      defaultValue={editing.name}
                      required
                      maxLength={80}
                    />
                    <Field
                      name="description"
                      label="Description"
                      defaultValue={editing.description}
                      maxLength={300}
                    />
                  </>
                )}
                {tab === 'coupons' && (
                  <>
                    <Field
                      name="code"
                      label="Promo code"
                      defaultValue={editing.code}
                      required
                      pattern="[A-Za-z0-9]{3,24}"
                    />
                    <Field
                      name="percent"
                      label="Discount (%)"
                      type="number"
                      min="1"
                      max="70"
                      defaultValue={editing.percent || 10}
                      required
                    />
                    <Field
                      name="minSubtotal"
                      label="Minimum subtotal (USD)"
                      type="number"
                      min="0"
                      step="0.01"
                      defaultValue={(editing.minSubtotal || 0) / 100}
                      required
                    />
                    <Field
                      name="expiresAt"
                      label="Expiration date (UTC)"
                      type="date"
                      defaultValue={editing.expiresAt?.slice(0, 10)}
                      required
                    />
                    <label className="checkbox">
                      <input
                        name="active"
                        type="checkbox"
                        defaultChecked={editing.active ?? true}
                      />
                      Active promotion
                    </label>
                  </>
                )}
                <button className="btn full" disabled={busy}>
                  {busy ? 'Saving…' : 'Save changes'}
                </button>
              </form>
            </section>
          </div>
        )}
      </section>
    </main>
  );
}
function OrderTable({ rows, busy, act, onView }) {
  const transitions = {
    Placed: ['Processing', 'Cancelled'],
    Processing: ['Shipped', 'Cancelled'],
    Shipped: ['Delivered'],
    Delivered: [],
    Cancelled: [],
  };
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Order</th>
            <th>Customer</th>
            <th>Total</th>
            <th>Status</th>
            <th>Update</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((o) => (
            <tr key={o._id}>
              <td>
                <button className="text-link" onClick={() => onView(o)}>
                  #{o._id.slice(-8).toUpperCase()}
                </button>
              </td>
              <td>{o.user?.name || 'Customer'}</td>
              <td>{money(o.total)}</td>
              <td>
                <span className={'status ' + o.status.toLowerCase()}>{o.status}</span>
              </td>
              <td>
                {transitions[o.status].length ? (
                  <select
                    aria-label={`Update order ${o._id.slice(-8)}`}
                    disabled={busy}
                    value=""
                    onChange={(e) =>
                      act(`/admin/orders/${o._id}`, 'PATCH', { status: e.target.value })
                    }
                  >
                    <option value="">Update status</option>
                    {transitions[o.status].map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                ) : (
                  'Complete'
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
