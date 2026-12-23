import { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft, Check, Copy, Download, FileText, MapPin, MessageCircle, Package, Printer, Search, Truck, Wallet, X,
} from 'lucide-react';
import ProductArt from '../../components/ProductArt';
import { usePrintOrder } from '../../components/OrderSlip';
import { OrderTracker } from '../Account';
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

/* Download the visible orders as a spreadsheet-friendly CSV file. */
function exportCsv(list) {
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const rows = [
    ['Order no.', 'Date', 'Customer', 'Email', 'Phone', 'Items', 'Courier', 'Tracking', 'Payment', 'Payment status', 'Status', 'Subtotal', 'Delivery', 'Total'],
    ...list.map((o) => [
      o.number, new Date(o.date).toLocaleString('en-PH'), o.customer?.name, o.customer?.email, o.customer?.phone,
      o.items.map((it) => `${it.qty} x ${it.name}`).join('; '), o.courier?.name, o.tracking, o.payment?.name,
      PAYMENT_STATUSES[o.paymentStatus], statusInfo(o.status).label, o.subtotal, o.shipping, o.total,
    ]),
  ];
  const blob = new Blob([`\uFEFF${rows.map((r) => r.map(esc).join(',')).join('\r\n')}`], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `bella-designs-orders-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

function OrderDetail({ order, onClose, onPrint }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [tracking, setTracking] = useState(order.tracking || '');
  const [note, setNote] = useState('');
  const [cancelling, setCancelling] = useState(false);
  const [reason, setReason] = useState('');
  const [copied, setCopied] = useState(false);
  const idx = ORDER_STATUSES.findIndex((s) => s.id === order.status);
  const next = order.status !== 'cancelled' ? ORDER_STATUSES[idx + 1] : null;
  const needsTracking = next?.id === 'shipped' && order.courier?.id !== 'pickup';
  const c = order.customer || {};
  const pieces = order.items.reduce((n, it) => n + it.qty, 0);

  const advance = () => {
    if (!next) return;
    const patch = { status: next.id };
    if (next.id === 'confirmed' && order.payment?.id !== 'cod') patch.paymentStatus = 'paid';
    if (next.id === 'delivered' && order.payment?.id === 'cod') patch.paymentStatus = 'paid';
    if (next.id === 'shipped') patch.tracking = tracking.trim();
    updateOrder(order.number, patch, next.id === 'shipped' && tracking.trim() ? `Shipped via ${order.courier?.name}, tracking ${tracking.trim()}` : undefined);
  };

  const cancel = () => {
    updateOrder(order.number, { status: 'cancelled', paymentStatus: order.paymentStatus === 'paid' ? 'refunded' : order.paymentStatus }, `Cancelled${reason ? `: ${reason}` : ''}`);
    setCancelling(false);
  };

  const message = () => {
    const id = startConvoFor({ name: c.name, email: c.email, userId: order.userId });
    navigate(`/admin/messages?c=${id}&draft=${encodeURIComponent(`Hi ${c.name.split(' ')[0]}! This is Bella Designs about your order ${order.number}. `)}`);
  };

  const copyAddress = async () => {
    const text = `${c.name}\n${c.phone}\n${c.address}, ${c.city}, ${c.province} ${c.postal}`;
    try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch { /* ignore */ }
  };

  return (
    <div className="order-detail">
      <header className="od-head">
        <button className="icon-btn od-back" onClick={onClose} aria-label="Back to orders"><ArrowLeft size={18} /></button>
        <div className="od-title">
          <h2>{order.number}{order.sample && <span className="sample-tag">sample</span>}</h2>
          <p className="muted small">Placed {fmt(order.date)} · {pieces} pcs</p>
        </div>
        <span className={`status-tag st-${order.status}`}>{statusInfo(order.status).label}</span>
        <button className="icon-btn od-close" onClick={onClose} aria-label="Close"><X size={18} /></button>
      </header>

      <div className="od-track"><OrderTracker order={order} /></div>

      {/* Primary actions */}
      <div className="od-actions">
        {next ? (
          <div className="od-next">
            {needsTracking && (
              <input value={tracking} onChange={(e) => setTracking(e.target.value)} placeholder="Tracking no. (optional)" aria-label="Tracking number" />
            )}
            <button className="btn btn-primary btn-sm" onClick={advance}><Check size={15} /> Mark as {next.label.toLowerCase()}</button>
          </div>
        ) : (
          <p className="od-final">{order.status === 'cancelled' ? 'This order was cancelled.' : 'This order is complete.'}</p>
        )}
        <div className="od-secondary">
          <button className="btn btn-light btn-sm" onClick={message}><MessageCircle size={15} /> Message</button>
          <button className="btn btn-light btn-sm" onClick={() => onPrint(order, 'packing')} title="Print a packing slip for the team"><Printer size={15} /> Packing slip</button>
          <button className="btn btn-light btn-sm" onClick={() => onPrint(order, 'receipt')} title="Print a receipt for the customer"><FileText size={15} /> Receipt</button>
        </div>
      </div>
      {order.status !== 'cancelled' && order.status !== 'delivered' && (
        cancelling ? (
          <div className="od-cancel">
            <input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Reason, e.g. customer request before production" autoFocus aria-label="Cancellation reason" />
            <button className="btn btn-sm btn-danger" onClick={cancel}>Cancel order</button>
            <button className="btn-text" onClick={() => setCancelling(false)}>Keep</button>
          </div>
        ) : (
          <button className="btn-text danger od-cancel-link" onClick={() => setCancelling(true)}>Cancel this order…</button>
        )
      )}

      {/* Items */}
      <section className="od-block">
        <h3><Package size={14} /> Items</h3>
        <ul className="od-items">
          {order.items.map((it) => (
            <li key={it.key || it.id}>
              <ProductArt art={it.art} name={it.name} image={it.image} size="xs" />
              <span className="od-item-name">
                <strong>{it.name}</strong>
                {optionsText(it.options) && <small>{optionsText(it.options)}</small>}
              </span>
              <span className="od-item-qty">{it.qty} × {formatPeso(it.price)}</span>
              <b>{formatPeso(it.qty * it.price)}</b>
            </li>
          ))}
        </ul>
        <dl className="totals">
          <dt>Subtotal</dt><dd>{formatPeso(order.subtotal)}</dd>
          <dt>Delivery ({order.courier?.name})</dt><dd>{formatPeso(order.shipping)}</dd>
          <dt className="grand">Total</dt><dd className="grand">{formatPeso(order.total)}</dd>
        </dl>
      </section>

      {/* Customer / delivery / payment */}
      <div className="od-cards">
        <section className="od-card">
          <h3>Customer</h3>
          <p><strong>{c.name}</strong></p>
          <p><a href={`mailto:${c.email}`}>{c.email}</a></p>
          <p><a href={`tel:${(c.phone || '').replace(/\s/g, '')}`}>{c.phone}</a></p>
          {c.notes && <p className="od-note">“{c.notes}”</p>}
        </section>
        <section className="od-card">
          <h3><MapPin size={13} /> {order.courier?.id === 'pickup' ? 'Pickup' : 'Ship to'}</h3>
          {order.courier?.id === 'pickup' ? (
            <p>Studio pickup in Cainta<br /><span className="muted">By appointment</span></p>
          ) : (
            <>
              <p>{c.address}<br />{c.city}, {c.province} {c.postal}</p>
              <button className="btn-text small" onClick={copyAddress}><Copy size={12} /> {copied ? 'Copied!' : 'Copy address'}</button>
            </>
          )}
          <p className="od-courier"><Truck size={13} /> <span>{order.courier?.name}{order.tracking && <small>Tracking <strong>{order.tracking}</strong></small>}</span></p>
        </section>
        <section className="od-card od-pay">
          <h3><Wallet size={13} /> Payment</h3>
          <p>{order.payment?.name}</p>
          <div className="seg" role="radiogroup" aria-label="Payment status">
            {Object.entries(PAYMENT_STATUSES).map(([k, v]) => (
              <button
                key={k}
                role="radio"
                aria-checked={order.paymentStatus === k}
                className={`${order.paymentStatus === k ? 'on' : ''} pay-${k}`}
                onClick={() => updateOrder(order.number, { paymentStatus: k })}
              >
                {v}
              </button>
            ))}
          </div>
        </section>
      </div>

      {/* History + notes */}
      <div className="od-cards two">
        <section className="od-block od-timeline">
          <h3>History</h3>
          <ol>
            {[...order.history].reverse().map((h, i) => (
              <li key={i} className={i === 0 ? 'latest' : ''}>
                <b>{statusInfo(h.status).label}</b> <span className="muted small">{fmt(h.at)}</span>
                <p>{h.note}</p>
              </li>
            ))}
          </ol>
        </section>
        <section className="od-block od-notes">
          <h3>Internal notes</h3>
          {!(order.notes || []).length && <p className="muted small">Only your team can see these.</p>}
          {(order.notes || []).map((n, i) => (
            <p key={i} className="note-item"><strong>{n.by}</strong> <span className="muted small">· {fmt(n.at)}</span><br />{n.text}</p>
          ))}
          <form onSubmit={(e) => { e.preventDefault(); if (note.trim()) { addOrderNote(order.number, note.trim(), user.name); setNote(''); } }} className="note-form">
            <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add a note…" aria-label="Add a note" />
            <button className="btn btn-light btn-sm" disabled={!note.trim()}>Add</button>
          </form>
        </section>
      </div>
    </div>
  );
}

export default function Orders() {
  const orders = useOrders();
  const [params, setParams] = useSearchParams();
  const tab = params.get('status') || 'all';
  const selected = params.get('o');
  const [q, setQ] = useState('');
  const [print, printPortal] = usePrintOrder();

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
  const listTotal = list.filter((o) => o.status !== 'cancelled').reduce((s, o) => s + o.total, 0);

  return (
    <div className={`admin-page orders-page ${current ? 'has-detail' : ''}`}>
      <header className="admin-head">
        <h1>Orders</h1>
        <button className="btn btn-light btn-sm" onClick={() => exportCsv(list)} disabled={!list.length}><Download size={15} /> Export CSV</button>
      </header>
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
          <div className="list-tools">
            <label className="input-icon admin-search">
              <Search size={15} />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search order no., name or email" />
              {q && <button className="icon-btn" onClick={() => setQ('')} aria-label="Clear"><X size={14} /></button>}
            </label>
            <p className="muted small">{list.length} {list.length === 1 ? 'order' : 'orders'} · {formatPeso(listTotal)}</p>
          </div>
          <div className="table-scroll">
            <table className="admin-table clickable orders-table">
              <thead><tr><th>Order</th><th>Customer</th><th>Delivery</th><th>Status</th><th className="num">Total</th></tr></thead>
              <tbody>
                {list.map((o) => (
                  <tr key={o.number} className={o.number === selected ? 'sel' : ''} onClick={() => setParam('o', o.number)}>
                    <td><strong>{o.number}</strong><small className="block muted">{shortDate(o.date)}</small></td>
                    <td>
                      {o.customer?.name}
                      <small className={`block pay-line pay-${o.paymentStatus}`}>{o.payment?.name} · {PAYMENT_STATUSES[o.paymentStatus]}</small>
                    </td>
                    <td>{o.courier?.name}</td>
                    <td><span className={`status-tag st-${o.status}`}>{statusInfo(o.status).label}</span></td>
                    <td className="num">{formatPeso(o.total)}</td>
                  </tr>
                ))}
                {!list.length && <tr><td colSpan={5} className="muted center">No orders here.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>
        {current ? (
          <section className="admin-card detail-pane">
            <OrderDetail key={current.number} order={current} onClose={() => setParam('o', '')} onPrint={print} />
          </section>
        ) : (
          <section className="admin-card detail-pane empty-pane">
            <Package size={30} strokeWidth={1.3} className="muted" />
            <p className="muted">Select an order to update its status, add tracking, print a packing slip or message the customer.</p>
            <Link to="/shop" target="_blank" className="link-btn">Place a test order on the site →</Link>
          </section>
        )}
      </div>
      {printPortal}
    </div>
  );
}
