import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  ChevronDown, FileText, Gift, HelpCircle, LogOut, MessageCircle, Package, Pencil, ShoppingBag, Truck,
} from 'lucide-react';
import ProductArt from '../components/ProductArt';
import { usePrintOrder } from '../components/OrderSlip';
import { useAuth } from '../store/auth';
import { ORDER_STATUSES, PAYMENT_STATUSES, statusInfo, useOrders } from '../store/orders';
import { useChat } from '../context/ChatContext';
import { formatPeso, optionsText } from '../utils/format';

const fmtDate = (iso) => new Date(iso).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' });

export function OrderTracker({ order }) {
  if (order.status === 'cancelled') return <p className="tracker-cancelled">This order was cancelled.</p>;
  const idx = ORDER_STATUSES.findIndex((s) => s.id === order.status);
  return (
    <ol className="tracker">
      {ORDER_STATUSES.map((s, i) => {
        const h = order.history?.find((x) => x.status === s.id);
        return (
          <li key={s.id} className={i < idx ? 'done' : i === idx ? 'now' : ''}>
            <span className="tracker-dot" />
            <b>{s.label}</b>
            {h && <small>{fmtDate(h.at)}</small>}
          </li>
        );
      })}
    </ol>
  );
}

/* Thin progress bar shown on collapsed order cards */
function MiniProgress({ status }) {
  if (status === 'cancelled') return null;
  const idx = ORDER_STATUSES.findIndex((s) => s.id === status);
  const pct = ((idx + 1) / ORDER_STATUSES.length) * 100;
  return <span className="mini-progress" aria-hidden="true"><i style={{ width: `${pct}%` }} /></span>;
}

const NEXT_STEP = {
  pending: 'We’ll confirm once your payment is received.',
  confirmed: 'Your order is confirmed. Production starts soon.',
  production: 'We’re printing, cutting and assembling your pieces.',
  shipped: 'On its way! Use the tracking number below.',
  delivered: 'Delivered. We hope you love it!',
  cancelled: 'This order was cancelled.',
};

export default function Account() {
  const { user, logout, updateProfile } = useAuth();
  const orders = useOrders();
  const { openChat } = useChat();
  const [editing, setEditing] = useState(false);
  const [profile, setProfile] = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [openId, setOpenId] = useState(undefined);
  const [printOrder, printPortal] = usePrintOrder();

  if (!user) return <Navigate to="/login?next=/account" replace />;

  const mine = orders.filter((o) => o.userId === user.id || o.customer?.email?.toLowerCase() === user.email);
  const active = mine.filter((o) => !['delivered', 'cancelled'].includes(o.status));
  const spent = mine.filter((o) => o.status !== 'cancelled').reduce((s, o) => s + o.total, 0);
  // Open the most recent active order by default.
  const open = openId === undefined ? active[0]?.number ?? null : openId;
  const first = user.name.split(' ')[0];

  const save = (e) => {
    e.preventDefault();
    updateProfile({ name: profile.name.trim() || user.name, phone: profile.phone.trim() });
    setEditing(false);
  };

  return (
    <div className="page account-page">
      <div className="container">
        {/* Header card */}
        <header className="acc-hero">
          <div className="acc-hero-main">
            <span className="acc-avatar" aria-hidden="true">{first.charAt(0)}</span>
            <div>
              <span className="script-accent left">hello, {first.toLowerCase()}</span>
              <h1>My Account</h1>
              <p className="muted">Member since {fmtDate(user.created)}</p>
            </div>
          </div>
          <ul className="acc-stats">
            <li><strong>{mine.length}</strong><span>{mine.length === 1 ? 'order' : 'orders'}</span></li>
            <li><strong>{active.length}</strong><span>in progress</span></li>
            <li><strong>{formatPeso(spent).replace('.00', '')}</strong><span>total spent</span></li>
          </ul>
          <div className="acc-hero-actions">
            {user.role === 'admin' && <Link to="/admin" className="btn btn-primary btn-sm">Open dashboard</Link>}
            <button className="btn btn-primary btn-sm" onClick={() => openChat()}><MessageCircle size={15} /> Message us</button>
            <button className="btn btn-light btn-sm" onClick={logout}><LogOut size={15} /> Log out</button>
          </div>
        </header>

        <div className="account-grid">
          {/* Orders */}
          <section className="account-orders">
            <div className="acc-section-head">
              <h2 className="h-serif">My orders</h2>
              {mine.length > 0 && <Link to="/shop" className="text-link">Shop again →</Link>}
            </div>

            {!mine.length && (
              <div className="acc-empty">
                <Package size={34} strokeWidth={1.2} />
                <h3>No orders yet</h3>
                <p className="muted">When you place an order, you can follow every step here, from payment to delivery.</p>
                <Link to="/shop" className="btn btn-primary">Browse the shop</Link>
              </div>
            )}

            {mine.map((o) => {
              const s = statusInfo(o.status);
              const isOpen = open === o.number;
              const qty = o.items.reduce((n, it) => n + it.qty, 0);
              return (
                <article key={o.number} className={`acc-order ${isOpen ? 'open' : ''} is-${o.status}`}>
                  <button className="acc-order-head" onClick={() => setOpenId(isOpen ? null : o.number)} aria-expanded={isOpen}>
                    <span className="acc-thumbs" aria-hidden="true">
                      {o.items.slice(0, 3).map((it) => (
                        <ProductArt key={it.key || it.id} art={it.art} name={it.name} image={it.image} size="xs" />
                      ))}
                      {o.items.length > 3 && <em>+{o.items.length - 3}</em>}
                    </span>
                    <span className="acc-order-info">
                      <strong>{o.number}</strong>
                      <small>{fmtDate(o.date)} · {qty} {qty === 1 ? 'piece' : 'pieces'} · {o.courier?.name}</small>
                      <MiniProgress status={o.status} />
                    </span>
                    <span className="acc-order-side">
                      <span className={`status-tag st-${o.status}`}>{s.label}</span>
                      <b>{formatPeso(o.total)}</b>
                    </span>
                    <ChevronDown size={18} className="acc-chev" />
                  </button>

                  {isOpen && (
                    <div className="acc-order-body">
                      <p className="acc-next">{NEXT_STEP[o.status]}</p>
                      <OrderTracker order={o} />
                      {o.tracking && (
                        <p className="tracking-line"><Truck size={15} /> {o.courier?.name} tracking no. <strong>{o.tracking}</strong></p>
                      )}
                      <ul className="mini-items">
                        {o.items.map((it) => (
                          <li key={it.key || it.id}>
                            <ProductArt art={it.art} name={it.name} image={it.image} size="xs" />
                            <span><strong>{it.name}</strong><small>{optionsText(it.options)}</small></span>
                            <em>{it.qty} × {formatPeso(it.price)}</em>
                          </li>
                        ))}
                      </ul>
                      <dl className="acc-summary">
                        <dt>Payment</dt><dd>{o.payment?.name} · {PAYMENT_STATUSES[o.paymentStatus]}</dd>
                        <dt>Delivery</dt><dd>{o.courier?.name} · {formatPeso(o.shipping)}</dd>
                        <dt className="grand">Total</dt><dd className="grand">{formatPeso(o.total)}</dd>
                      </dl>
                      <div className="acc-order-actions">
                        <button className="btn btn-light btn-sm" onClick={() => openChat({ draft: `Hi! I have a question about my order ${o.number}. ` })}>
                          <MessageCircle size={14} /> Ask about this order
                        </button>
                        {o.items[0]?.slug && o.items[0].type !== 'package' && (
                          <Link to={`/product/${o.items[0].slug}`} className="btn btn-light btn-sm"><ShoppingBag size={14} /> Buy again</Link>
                        )}
                        <button className="btn btn-light btn-sm" onClick={() => printOrder(o, 'receipt')}><FileText size={14} /> Print receipt</button>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </section>

          {/* Sidebar */}
          <aside className="account-side">
            <section className="acc-card">
              <div className="acc-section-head">
                <h2 className="h-serif">Profile</h2>
                {!editing && (
                  <button className="icon-btn" onClick={() => setEditing(true)} aria-label="Edit details" title="Edit details"><Pencil size={15} /></button>
                )}
              </div>
              {editing ? (
                <form onSubmit={save} className="auth-form">
                  <label className="field"><span>Name</span><input value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} /></label>
                  <label className="field"><span>Mobile</span><input value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} /></label>
                  <div className="row-gap">
                    <button className="btn btn-primary btn-sm">Save</button>
                    <button type="button" className="btn btn-light btn-sm" onClick={() => setEditing(false)}>Cancel</button>
                  </div>
                </form>
              ) : (
                <dl className="profile-list">
                  <dt>Name</dt><dd>{user.name}</dd>
                  <dt>Email</dt><dd>{user.email}</dd>
                  <dt>Mobile</dt><dd>{user.phone || '—'}</dd>
                </dl>
              )}
            </section>

            <section className="acc-card acc-help">
              <h3>Need a small change?</h3>
              <p className="muted">Names, dates, colors or wording. Chat with us before production starts and we’ll check what’s possible.</p>
              <button className="btn btn-primary btn-sm btn-block" onClick={() => openChat()}><MessageCircle size={15} /> Chat with us</button>
            </section>

            <nav className="acc-links" aria-label="Shortcuts">
              <Link to="/shop"><ShoppingBag size={16} /> Shop the collection</Link>
              <Link to="/packages"><Gift size={16} /> Wedding packages</Link>
              <Link to="/faqs"><HelpCircle size={16} /> FAQs & policies</Link>
            </nav>
          </aside>
        </div>
      </div>
      {printPortal}
    </div>
  );
}
