import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowRight, Bot, MessageSquareText } from 'lucide-react';
import { useAuth } from '../../store/auth';
import { useConvos } from '../../store/chat';
import { statusInfo, useOrders } from '../../store/orders';
import { useUsers } from '../../store/auth';
import { formatPeso } from '../../utils/format';

export const shortDate = (iso) => new Date(iso).toLocaleDateString('en-PH', { month: 'short', day: 'numeric' });
export const peso0 = (n) => `₱${Math.round(n).toLocaleString('en-PH')}`;

/* Daily sales bar chart: one series, so one color, no legend. Hover tooltip + table view. */
function SalesChart({ orders }) {
  const [hover, setHover] = useState(null);
  const [asTable, setAsTable] = useState(false);
  const days = useMemo(() => {
    const out = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date();
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - i);
      const key = d.toDateString();
      const list = orders.filter((o) => o.status !== 'cancelled' && new Date(o.date).toDateString() === key);
      out.push({ date: d, total: list.reduce((s, o) => s + o.total, 0), count: list.length });
    }
    return out;
  }, [orders]);
  const max = Math.max(1, ...days.map((d) => d.total));
  const nice = Math.ceil(max / 5000) * 5000 || 5000;
  const W = 640, H = 200, padL = 44, padB = 24, plotW = W - padL, plotH = H - padB;
  const bw = plotW / days.length;
  const sum = days.reduce((s, d) => s + d.total, 0);

  return (
    <section className="admin-card chart-card">
      <header className="card-head">
        <div>
          <h2>Sales, last 14 days</h2>
          <p className="muted small">{peso0(sum)} from {days.reduce((s, d) => s + d.count, 0)} orders (cancelled excluded)</p>
        </div>
        <button className="link-btn" onClick={() => setAsTable((t) => !t)}>{asTable ? 'Show chart' : 'View as table'}</button>
      </header>
      {asTable ? (
        <table className="admin-table compact">
          <thead><tr><th>Date</th><th>Orders</th><th className="num">Sales</th></tr></thead>
          <tbody>{days.map((d) => <tr key={d.date}><td>{shortDate(d.date)}</td><td>{d.count}</td><td className="num">{formatPeso(d.total)}</td></tr>)}</tbody>
        </table>
      ) : (
        <div className="chart-wrap">
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Daily sales for the last 14 days, total ${peso0(sum)}`}>
            {[0, 0.5, 1].map((f) => (
              <g key={f}>
                <line x1={padL} x2={W} y1={plotH - f * plotH + 0.5} y2={plotH - f * plotH + 0.5} className="grid" />
                <text x={padL - 8} y={plotH - f * plotH + 4} textAnchor="end" className="axis">{f ? `₱${(nice * f) / 1000}k` : '0'}</text>
              </g>
            ))}
            {days.map((d, i) => {
              const h = (d.total / nice) * plotH;
              const x = padL + i * bw;
              const barW = Math.min(28, bw - 6);
              const bx = x + (bw - barW) / 2;
              const r = Math.min(4, h / 2);
              return (
                <g key={i} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
                  <rect x={x} y={0} width={bw} height={plotH} fill="transparent" />
                  {h > 0 && (
                    <path
                      className={`bar ${hover === i ? 'is-hover' : ''}`}
                      d={`M${bx},${plotH} V${plotH - h + r} Q${bx},${plotH - h} ${bx + r},${plotH - h} H${bx + barW - r} Q${bx + barW},${plotH - h} ${bx + barW},${plotH - h + r} V${plotH} Z`}
                    />
                  )}
                  {(i % 2 === 1 || days.length < 8) && (
                    <text x={x + bw / 2} y={H - 6} textAnchor="middle" className="axis">{d.date.getDate()}</text>
                  )}
                </g>
              );
            })}
          </svg>
          {hover !== null && (
            <div className="chart-tip" style={{ left: `${((padL + hover * bw + bw / 2) / W) * 100}%` }}>
              <strong>{shortDate(days[hover].date)}</strong>
              <span>{formatPeso(days[hover].total)} · {days[hover].count} {days[hover].count === 1 ? 'order' : 'orders'}</span>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

export default function Overview() {
  const { user } = useAuth();
  const orders = useOrders();
  const convos = useConvos();
  const users = useUsers();

  const live = orders.filter((o) => o.status !== 'cancelled');
  const monthAgo = Date.now() - 30 * 864e5;
  const sales30 = live.filter((o) => new Date(o.date) > monthAgo).reduce((s, o) => s + o.total, 0);
  const toHandle = orders.filter((o) => ['pending', 'confirmed', 'production'].includes(o.status));
  const unpaid = orders.filter((o) => o.status === 'pending' && o.paymentStatus === 'unpaid');
  const waiting = convos.filter((c) => c.needsHuman || c.unreadAdmin > 0);
  const aiHandled = convos.filter((c) => c.messages.some((m) => m.from === 'ai' && !m.sample)).length;
  const customers = new Set([...users.filter((u) => u.role === 'customer').map((u) => u.email), ...orders.map((o) => o.customer?.email)]).size;

  const top = useMemo(() => {
    const m = new Map();
    live.forEach((o) => o.items.forEach((it) => {
      const cur = m.get(it.name) || { name: it.name, qty: 0, sales: 0, image: it.image };
      cur.qty += it.qty;
      cur.sales += it.qty * it.price;
      m.set(it.name, cur);
    }));
    return [...m.values()].sort((a, b) => b.sales - a.sales).slice(0, 5);
  }, [live]);

  const hour = new Date().getHours();
  const greet = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="admin-page">
      <header className="admin-head">
        <div>
          <p className="muted small">{new Date().toLocaleDateString('en-PH', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
          <h1>{greet}, {user.name.split(' ')[0]}</h1>
        </div>
      </header>

      <div className="kpi-row">
        <div className="kpi"><span>Sales · 30 days</span><strong>{peso0(sales30)}</strong><small>{live.length} active orders overall</small></div>
        <Link to="/admin/orders?status=open" className="kpi"><span>Orders to work on</span><strong>{toHandle.length}</strong><small>{unpaid.length} waiting for payment</small></Link>
        <Link to="/admin/messages?filter=waiting" className={`kpi ${waiting.length ? 'kpi-alert' : ''}`}><span>Chats needing a reply</span><strong>{waiting.length}</strong><small>{aiHandled} handled by the AI</small></Link>
        <Link to="/admin/customers" className="kpi"><span>Customers</span><strong>{customers}</strong><small>accounts + guest buyers</small></Link>
      </div>

      <div className="admin-grid-2">
        <SalesChart orders={orders} />

        <section className="admin-card">
          <header className="card-head"><h2>Needs your attention</h2></header>
          <ul className="todo-list">
            {waiting.slice(0, 4).map((c) => (
              <li key={c.id}>
                <MessageSquareText size={16} />
                <Link to={`/admin/messages?c=${c.id}`}>
                  <strong>{c.name}</strong> {c.needsHuman ? 'asked for a team member' : 'sent a new message'}
                </Link>
              </li>
            ))}
            {unpaid.slice(0, 3).map((o) => (
              <li key={o.number}>
                <AlertCircle size={16} />
                <Link to={`/admin/orders?o=${o.number}`}><strong>{o.number}</strong> waiting for payment ({o.payment?.name})</Link>
              </li>
            ))}
            {!waiting.length && !unpaid.length && <li className="muted">All caught up. Nice!</li>}
          </ul>
          <p className="ai-hint"><Bot size={15} /> Bella Assistant answers routine questions. Chats come here when a customer asks for a person.</p>
        </section>
      </div>

      <div className="admin-grid-2">
        <section className="admin-card">
          <header className="card-head"><h2>Recent orders</h2><Link to="/admin/orders" className="link-btn">All orders <ArrowRight size={14} /></Link></header>
          <table className="admin-table">
            <thead><tr><th>Order</th><th>Customer</th><th>Status</th><th className="num">Total</th></tr></thead>
            <tbody>
              {orders.slice(0, 6).map((o) => (
                <tr key={o.number}>
                  <td><Link to={`/admin/orders?o=${o.number}`}>{o.number}</Link><small className="block muted">{shortDate(o.date)}</small></td>
                  <td>{o.customer?.name}</td>
                  <td><span className={`status-tag st-${o.status}`}>{statusInfo(o.status).label}</span></td>
                  <td className="num">{formatPeso(o.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="admin-card">
          <header className="card-head"><h2>Best-selling items</h2><Link to="/admin/catalog" className="link-btn">Products <ArrowRight size={14} /></Link></header>
          <ul className="top-list">
            {top.map((t, i) => (
              <li key={t.name}>
                <span className="rank">{i + 1}</span>
                {t.image && <img src={t.image} alt="" />}
                <span><strong>{t.name}</strong><small>{t.qty} pcs</small></span>
                <b>{peso0(t.sales)}</b>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <p className="muted small admin-foot">Prototype data: includes sample orders and chats marked “sample”. Everything is stored in this browser.</p>
    </div>
  );
}
