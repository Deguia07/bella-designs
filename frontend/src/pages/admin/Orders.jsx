import { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Check, MessageCircle, Printer, Search, X } from 'lucide-react';
import ProductArt from '../../components/ProductArt';
import { useAuth } from '../../store/auth';
import { startConvoFor } from '../../store/chat';
import {
  addOrderNote, ORDER_STATUSES, PAYMENT_STATUSES, statusInfo, updateOrder, useOrders,
} from '../../store/orders';
import { formatPeso, optionsText } from '../../utils/format';
import { shortDate } from './Overview';

const TABS = [
  { id: 'all', label: 'All' },
  { id: 'open', label: 'To work on', test: (o) => ['pending', 'confirmed', 'production'].includes(o.status) },
  ...ORDER_STATUSES.map((s) => ({ id: s.id, label: s.label, test: (o) => o.status === s.id })),
  { id: 'cancelled', label: 'Cancelled', test: (o) => o.status === 'cancelled' },
];

const fmt = (iso) => new Date(iso).toLocaleString('en-PH', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });

function OrderDetail({ order, onClose }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [tracking, setTracking] = useState(order.tracking || '');
  const [note, setNote] = useState('');
  const [cancelling, setCancelling] = useState(false);
  const [reason, setReason] = useState('');
  const idx = ORDER_STATUSES.findIndex((s) => s.id === order.status);
  const next = order.status !== 'cancelled' ? ORDER_STATUSES[idx + 1] : null;

  const advance = () => {
    if (!next) return;
    const patch = { status: next.id };
    if (next.id === 'confirmed' && order.payment?.id !== 'cod') patch.paymentStatus = 'paid';
    if (next.id === 'delivered' && order.payment?.id === 'cod') patch.paymentStatus = 'paid';
    if (next.id === 'shipped') patch.tracking = tracking.trim();
    updateOrder(order.number, patch, next.id === 'shipped' && tracking ? `Shipped via ${order.courier?.name}, tracking ${tracking.trim()}` : undefined);
  };

  const cancel = () => {
    updateOrder(order.number, { status: 'cancelled', paymentStatus: order.paymentStatus === 'paid' ? 'refunded' : order.paymentStatus }, `Cancelled${reason ? `: ${reason}` : ''}`);
    setCancelling(false);
  };

  const message = () => {
    const id = startConvoFor({ name: order.customer.name, email: order.customer.email, userId: order.userId });
    navigate(`/admin/messages?c=${id}&draft=${encodeURIComponent(`Hi ${order.customer.name.split(' ')[0]}! This is Bella Designs about your order ${order.number}. `)}`);
  };

  const c = order.customer;
  return (
    <div className="order-detail">
      <header className="od-head">
        <button className="icon-btn od-back" onClick={onClose} aria-label="Close"><ArrowLeft size={18} /></button>
        <div>
          <h2>{order.number} {order.sample && <span className="sample-tag">sample</span>}</h2>
          <p className="muted small">Placed {fmt(order.date)}</p>
        </div>
        <span className={`status-tag st-${order.status}`}>{statusInfo(order.status).label}</span>
      </header>

      <div className="od-actions">
        {next && next.id === 'shipped' && order.courier?.id !== 'pickup' && (
          <label className="field compact"><span>Tracking number</span><input value={tracking} onChange={(e) => setTracking(e.target.value)} placeholder="e.g. JT7700012345" /></label>
        )}
        {next && (
          <button className="btn btn-primary btn-sm" onClick={advance}>
            <Check size={15} /> Mark as {next.label.toLowerCase()}
          </button>
        )}
        <button className="btn btn-light btn-sm" onClick={message}><MessageCircle size={15} /> Message customer</button>
        <button className="btn btn-light btn-sm" onClick={() => window.print()}><Printer size={15} /> Print</button>
        {order.status !== 'cancelled' && order.status !== 'delivered' && !cancelling && (
          <button className="btn-text danger" onClick={() => setCancelling(true)}>Cancel order</button>
        )}
      </div>
      {cancelling && (
        <div className="od-cancel">
          <label className="field compact"><span>Reason (shown in the order history)</span><input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Customer request before production" autoFocus /></label>
          <button className="btn btn-sm btn-danger" onClick={cancel}>Confirm cancellation</button>
          <button className="btn-text" onClick={() => setCancelling(false)}>Keep order</button>
        </div>
      )}

      <div className="od-grid">
        <section>
          <h3>Items</h3>
          <ul className="mini-items">
            {order.items.map((it) => (
              <li key={it.key || it.id}>
                <ProductArt art={it.art} name={it.name} image={it.image} size="xs" />
                <span><strong>{it.name}</strong><small>{optionsText(it.options)}</small></span>
                <em>{it.qty} × {formatPeso(it.price)}</em>
              </li>
            ))}
          </ul>
          <dl className="totals">
            <dt>Subtotal</dt><dd>{formatPeso(order.subtotal)}</dd>
            <dt>Delivery ({order.courier?.name})</dt><dd>{formatPeso(order.shipping)}</dd>
            <dt className="grand">Total</dt><dd className="grand">{formatPeso(order.total)}</dd>
          </dl>
        </section>
        <section>
          <h3>Customer</h3>
          <p><strong>{c.name}</strong><br />{c.email}<br />{c.phone}</p>
          {order.courier?.id === 'pickup' ? <p className="muted">Studio pickup in Cainta</p> : <p className="muted">{c.address}, {c.city}, {c.province} {c.postal}</p>}
          {c.notes && <p className="od-note">“{c.notes}”</p>}
          <h3>Payment</h3>
          <div className="pay-row">
            <span>{order.payment?.name}</span>
            <select value={order.paymentStatus} onChange={(e) => updateOrder(order.number, { paymentStatus: e.target.value })} aria-label="Payment status">
              {Object.entries(PAYMENT_STATUSES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
          {order.tracking && <p className="small">Tracking: <strong>{order.tracking}</strong></p>}
        </section>
      </div>

      <section className="od-timeline">
        <h3>History</h3>
        <ol>
          {[...order.history].reverse().map((h, i) => (
            <li key={i}><b>{statusInfo(h.status).label}</b> <span className="muted small">{fmt(h.at)}</span><p>{h.note}</p></li>
          ))}
        </ol>
      </section>

      <section className="od-notes">
        <h3>Internal notes</h3>
        {(order.notes || []).map((n, i) => <p key={i} className="note-item"><strong>{n.by}</strong> · <span className="muted small">{fmt(n.at)}</span><br />{n.text}</p>)}
        <form onSubmit={(e) => { e.preventDefault(); if (note.trim()) { addOrderNote(order.number, note.trim(), user.name); setNote(''); } }} className="note-form">
          <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add a note for the team (customer won’t see it)" />
          <button className="btn btn-light btn-sm" disabled={!note.trim()}>Add</button>
        </form>
      </section>
    </div>
  );
}

export default function Orders() {
  const orders = useOrders();
  const [params, setParams] = useSearchParams();
  const tab = params.get('status') || 'all';
  const selected = params.get('o');
  const [q, setQ] = useState('');

  const setParam = (k, v) => {
    const next = new URLSearchParams(params);
    if (v) next.set(k, v); else next.delete(k);
    setParams(next, { replace: true });
  };

  const list = useMemo(() => {
    const t = TABS.find((x) => x.id === tab);
    const term = q.trim().toLowerCase();
    return orders.filter((o) => (!t?.test || t.test(o)) && (!term || [o.number, o.customer?.name, o.customer?.email].join(' ').toLowerCase().includes(term)));
  }, [orders, tab, q]);

  const current = orders.find((o) => o.number === selected);

  return (
    <div className={`admin-page orders-page ${current ? 'has-detail' : ''}`}>
      <header className="admin-head"><h1>Orders</h1></header>
      <div className="admin-tabs">
        {TABS.map((t) => {
          const n = t.test ? orders.filter(t.test).length : orders.length;
          return (
            <button key={t.id} className={tab === t.id ? 'on' : ''} onClick={() => setParam('status', t.id === 'all' ? '' : t.id)}>
              {t.label} <small>{n}</small>
            </button>
          );
        })}
      </div>

      <div className="orders-split">
        <section className="admin-card orders-list">
          <label className="input-icon admin-search">
            <Search size={15} />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search order no., name or email" />
            {q && <button className="icon-btn" onClick={() => setQ('')} aria-label="Clear"><X size={14} /></button>}
          </label>
          <table className="admin-table clickable">
            <thead><tr><th>Order</th><th>Customer</th><th>Delivery</th><th>Status</th><th className="num">Total</th></tr></thead>
            <tbody>
              {list.map((o) => (
                <tr key={o.number} className={o.number === selected ? 'sel' : ''} onClick={() => setParam('o', o.number)}>
                  <td><strong>{o.number}</strong><small className="block muted">{shortDate(o.date)}</small></td>
                  <td>{o.customer?.name}<small className="block muted">{o.payment?.name} · {PAYMENT_STATUSES[o.paymentStatus]}</small></td>
                  <td>{o.courier?.name}</td>
                  <td><span className={`status-tag st-${o.status}`}>{statusInfo(o.status).label}</span></td>
                  <td className="num">{formatPeso(o.total)}</td>
                </tr>
              ))}
              {!list.length && <tr><td colSpan={5} className="muted center">No orders here.</td></tr>}
            </tbody>
          </table>
        </section>
        {current ? (
          <section className="admin-card detail-pane"><OrderDetail key={current.number} order={current} onClose={() => setParam('o', '')} /></section>
        ) : (
          <section className="admin-card detail-pane empty-pane"><p className="muted">Select an order to see details, update its status, add tracking or message the customer.</p><Link to="/shop" target="_blank" className="link-btn">Place a test order on the site →</Link></section>
        )}
      </div>
    </div>
  );
}
