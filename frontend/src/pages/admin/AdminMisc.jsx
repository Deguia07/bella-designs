import { useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bot, Mail, MessageCircle, Search, Send, Trash2 } from 'lucide-react';
import { RichText } from '../../components/ChatWidget';
import { useUsers } from '../../store/auth';
import { assistantReply } from '../../store/assistant';
import { DEFAULT_SETTINGS, saveSettings, startConvoFor, useSettings } from '../../store/chat';
import { KEYS, useTable, write } from '../../store/db';
import { useOrders } from '../../store/orders';
import { peso0, shortDate } from './Overview';

/* ---------------- Customers ---------------- */
export function Customers() {
  const users = useUsers();
  const orders = useOrders();
  const navigate = useNavigate();
  const [q, setQ] = useState('');

  const rows = useMemo(() => {
    const map = new Map();
    users.filter((u) => u.role === 'customer').forEach((u) => map.set(u.email, { name: u.name, email: u.email, phone: u.phone, userId: u.id, account: true, since: u.created, orders: [] }));
    orders.forEach((o) => {
      const e = o.customer?.email?.toLowerCase();
      if (!e) return;
      if (!map.has(e)) map.set(e, { name: o.customer.name, email: e, phone: o.customer.phone, account: false, since: o.date, orders: [] });
      map.get(e).orders.push(o);
    });
    const t = q.trim().toLowerCase();
    return [...map.values()]
      .map((r) => ({ ...r, spent: r.orders.filter((o) => o.status !== 'cancelled').reduce((s, o) => s + o.total, 0), last: r.orders[0]?.date }))
      .filter((r) => !t || `${r.name} ${r.email} ${r.phone}`.toLowerCase().includes(t))
      .sort((a, b) => b.spent - a.spent);
  }, [users, orders, q]);

  const message = (r) => navigate(`/admin/messages?c=${startConvoFor(r)}`);

  return (
    <div className="admin-page">
      <header className="admin-head"><h1>Customers</h1></header>
      <section className="admin-card">
        <div className="table-tools"><label className="input-icon admin-search"><Search size={15} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, email or phone" /></label></div>
        <div className="table-scroll">
          <table className="admin-table customers-table">
            <thead><tr><th>Customer</th><th>Type</th><th>Orders</th><th className="num">Spent</th><th>Last order</th><th /></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.email}>
                  <td><strong>{r.name}</strong><small className="block muted">{r.email}{r.phone ? ` · ${r.phone}` : ''}</small></td>
                  <td>{r.account ? <span className="status-tag st-confirmed">Account</span> : <span className="status-tag">Guest</span>}</td>
                  <td className="c-orders">{r.orders.length}<span className="m-lbl"> {r.orders.length === 1 ? 'order' : 'orders'}</span></td>
                  <td className="num">{peso0(r.spent)}</td>
                  <td className="c-last"><span className="m-lbl">Last </span>{r.last ? shortDate(r.last) : '—'}</td>
                  <td className="row-actions">
                    <button className="icon-btn" title="Message" onClick={() => message(r)}><MessageCircle size={15} /></button>
                    <a className="icon-btn" title="Email" href={`mailto:${r.email}`}><Mail size={15} /></a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

/* ---------------- Inquiries (contact form) ---------------- */
const NO_INQ = [];
export function Inquiries() {
  const list = useTable(KEYS.inquiries, NO_INQ);
  const toggle = (i) => write(KEYS.inquiries, (l = []) => l.map((x, k) => (k === i ? { ...x, handled: !x.handled } : x)));
  const remove = (i) => write(KEYS.inquiries, (l = []) => l.filter((_, k) => k !== i));
  return (
    <div className="admin-page">
      <header className="admin-head"><h1>Inquiries</h1><p className="muted small">Messages sent through the Contact page form.</p></header>
      {!list.length && <section className="admin-card empty-pane"><p className="muted">No inquiries yet. Try sending one from the Contact page.</p></section>}
      <div className="inq-list">
        {list.map((x, i) => (
          <article key={`${x.date}-${i}`} className={`admin-card inq ${x.handled ? 'done' : ''}`}>
            <header>
              <div><strong>{x.name}</strong> <span className="muted small">· {x.email}{x.phone ? ` · ${x.phone}` : ''}</span></div>
              <time className="muted small">{shortDate(x.date)}</time>
            </header>
            {x.subject && <p className="inq-subject">{x.subject}{x.date_needed || x.weddingDate ? ` · wedding ${x.weddingDate || x.date_needed}` : ''}</p>}
            <p>{x.message}</p>
            <footer className="row-gap">
              <a className="btn btn-light btn-sm" href={`mailto:${x.email}?subject=${encodeURIComponent('Re: your inquiry to Bella Designs')}`}><Mail size={14} /> Reply by email</a>
              <button className="btn btn-light btn-sm" onClick={() => toggle(i)}>{x.handled ? 'Mark as new' : 'Mark as handled'}</button>
              <button className="icon-btn" title="Delete" onClick={() => remove(i)}><Trash2 size={15} /></button>
            </footer>
          </article>
        ))}
      </div>
    </div>
  );
}

/* ---------------- Settings + talk to the assistant ---------------- */
function AssistantPlayground({ name }) {
  const [msgs, setMsgs] = useState([{ from: 'ai', text: `Hi! I’m ${name}. Ask me anything a customer might ask: prices, delivery, or an order number like BD-SAMPLE-1004. This is how I’ll answer them.` }]);
  const [draft, setDraft] = useState('');
  const ref = useRef(null);
  const send = (e) => {
    e.preventDefault();
    const t = draft.trim();
    if (!t) return;
    setMsgs((m) => [...m, { from: 'admin', text: t }, { from: 'ai', text: assistantReply(t).text }]);
    setDraft('');
    setTimeout(() => ref.current?.scrollTo({ top: ref.current.scrollHeight, behavior: 'smooth' }), 30);
  };
  return (
    <section className="admin-card playground">
      <header className="card-head"><h2><Bot size={18} /> Talk to {name}</h2></header>
      <div className="thread-body" ref={ref}>
        {msgs.map((m, i) => (
          <div key={i} className={`bubble-row ${m.from === 'admin' ? 'customer' : 'bela'}`}>
            <div className="bubble"><p><RichText text={m.text} /></p></div>
          </div>
        ))}
      </div>
      <form className="thread-input" onSubmit={send}>
        <textarea rows={1} value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) send(e); }} placeholder="Test a question…" />
        <button className="send-btn" disabled={!draft.trim()} aria-label="Send"><Send size={16} /></button>
      </form>
    </section>
  );
}

export function SettingsPage() {
  const s = useSettings();
  const [form, setForm] = useState({ aiName: s.aiName, staffName: s.staffName, businessHours: s.businessHours });
  const [saved, setSaved] = useState(false);
  const save = (e) => {
    e.preventDefault();
    saveSettings({ aiName: form.aiName.trim() || DEFAULT_SETTINGS.aiName, staffName: form.staffName.trim() || DEFAULT_SETTINGS.staffName, businessHours: form.businessHours.trim() || DEFAULT_SETTINGS.businessHours });
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  };
  const resetDemo = () => {
    if (!window.confirm('Reset all prototype data (orders, chats, product edits, accounts) in this browser?')) return;
    Object.values(KEYS).forEach((k) => localStorage.removeItem(k));
    ['bella-orders-seeded', 'bella-convos-seeded', 'bela-last-order', 'bella-cart-v2'].forEach((k) => localStorage.removeItem(k));
    try { sessionStorage.clear(); } catch { /* ignore */ }
    window.location.href = '/';
  };

  return (
    <div className="admin-page">
      <header className="admin-head"><h1>Settings</h1></header>
      <div className="admin-grid-2">
        <div>
          <section className="admin-card">
            <header className="card-head"><h2>Chat assistant</h2></header>
            <div className="setting-row">
              <div><strong>{s.aiName} replies automatically</strong><p className="muted small">When off, every chat waits for a team member and customers are told when you usually reply.</p></div>
              <button type="button" role="switch" aria-checked={s.aiEnabled} className={`switch ${s.aiEnabled ? 'on' : ''}`} onClick={() => saveSettings({ aiEnabled: !s.aiEnabled })}><i /> <span>{s.aiEnabled ? 'On' : 'Off'}</span></button>
            </div>
            <form onSubmit={save} className="auth-form">
              <label className="field"><span>Assistant name</span><input value={form.aiName} onChange={(e) => setForm({ ...form, aiName: e.target.value })} /></label>
              <label className="field"><span>Name shown on your replies</span><input value={form.staffName} onChange={(e) => setForm({ ...form, staffName: e.target.value })} /></label>
              <label className="field"><span>Business hours (shown to customers waiting for a reply)</span><input value={form.businessHours} onChange={(e) => setForm({ ...form, businessHours: e.target.value })} /></label>
              <button className="btn btn-primary btn-sm">{saved ? 'Saved âœ“' : 'Save settings'}</button>
            </form>
          </section>
          <section className="admin-card">
            <header className="card-head"><h2>Prototype data</h2></header>
            <p className="muted small">Everything (accounts, orders, chats, product edits) lives in this browser’s storage. Resetting restores the original sample data.</p>
            <button className="btn btn-light btn-sm danger-text" onClick={resetDemo}>Reset prototype data</button>
          </section>
        </div>
        <AssistantPlayground name={s.aiName} />
      </div>
    </div>
  );
}

