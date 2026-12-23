import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Bot, CheckCircle2, Search, Send, Sparkles, UserRound } from 'lucide-react';
import ProductArt from '../../components/ProductArt';
import { fmtTime, RichText } from '../../components/ChatWidget';
import { useAuth } from '../../store/auth';
import { assistantReply } from '../../store/assistant';
import {
  isAiOn, markReadAdmin, saveSettings, sendAdminMessage, setConvoAi, setConvoStatus, useConvos, useSettings,
} from '../../store/chat';
import { formatPeso } from '../../utils/format';

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'waiting', label: 'Needs reply', test: (c) => c.needsHuman || c.unreadAdmin > 0 },
  { id: 'ai', label: 'AI handling', test: (c, s) => isAiOn(c, s) && c.status !== 'resolved' },
  { id: 'resolved', label: 'Resolved', test: (c) => c.status === 'resolved' },
];

const CANNED = [
  { label: 'Checking for you', text: 'Thank you for your patience! Let me check this for you.' },
  { label: 'Adjustment possible', text: 'Yes, that adjustment is possible. We’ll send a digital proof for your approval.' },
  { label: 'Payment details', text: 'Here are our payment details: GCash 0905 211 7402 (Bella Designs). Please send a screenshot once paid.' },
  { label: 'In production', text: 'Your order is now in production. We’ll update you once it ships!' },
];

const realMessages = (c) => c.messages.filter((m) => !m.sample && m.from !== 'divider');
const lastMsg = (c) => [...realMessages(c)].reverse().find((m) => m.from !== 'system');

function Toggle({ on, onChange, label }) {
  return (
    <button type="button" role="switch" aria-checked={on} className={`switch ${on ? 'on' : ''}`} onClick={() => onChange(!on)}>
      <i /> <span>{label}</span>
    </button>
  );
}

export default function Messages() {
  const { user } = useAuth();
  const convos = useConvos();
  const settings = useSettings();
  const [params, setParams] = useSearchParams();
  const filter = params.get('filter') || 'all';
  const activeId = params.get('c');
  const [q, setQ] = useState('');
  const [draft, setDraft] = useState(params.get('draft') || '');
  const bodyRef = useRef(null);
  const staff = settings.staffName || user.name;

  const visible = useMemo(() => {
    const f = FILTERS.find((x) => x.id === filter);
    const term = q.trim().toLowerCase();
    return convos
      .filter((c) => realMessages(c).length || c.id === activeId)
      .filter((c) => !f?.test || f.test(c, settings))
      .filter((c) => !term || [c.name, c.email, ...c.messages.map((m) => m.text)].join(' ').toLowerCase().includes(term))
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
  }, [convos, filter, q, settings, activeId]);

  const convo = convos.find((c) => c.id === activeId);
  const aiOn = isAiOn(convo, settings);

  useEffect(() => { if (convo?.unreadAdmin) markReadAdmin(convo.id); }, [convo?.id, convo?.unreadAdmin]);
  useEffect(() => { bodyRef.current?.scrollTo({ top: bodyRef.current.scrollHeight }); }, [convo?.id, convo?.messages.length]);

  const select = (id) => {
    const next = new URLSearchParams(params);
    if (id) next.set('c', id); else next.delete('c');
    next.delete('draft');
    setParams(next, { replace: true });
    setDraft('');
  };
  const setFilter = (id) => {
    const next = new URLSearchParams(params);
    if (id === 'all') next.delete('filter'); else next.set('filter', id);
    setParams(next, { replace: true });
  };

  const send = (e) => {
    e?.preventDefault();
    if (!draft.trim() || !convo) return;
    sendAdminMessage(convo.id, draft, staff);
    setDraft('');
  };

  const suggest = () => {
    const lastCustomer = [...convo.messages].reverse().find((m) => m.from === 'customer');
    if (!lastCustomer) return;
    setDraft(assistantReply(lastCustomer.text, lastCustomer.product).text.replace(/\*\*/g, ''));
  };

  return (
    <div className={`admin-page messages-page ${convo ? 'has-thread' : ''}`}>
      <header className="admin-head">
        <h1>Messages</h1>
        <div className="head-tools">
          <Toggle on={settings.aiEnabled} onChange={(v) => saveSettings({ aiEnabled: v })} label={`${settings.aiName} ${settings.aiEnabled ? 'on' : 'off'} for all chats`} />
        </div>
      </header>

      <div className="inbox">
        <aside className="admin-card inbox-list">
          <label className="input-icon admin-search">
            <Search size={15} />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search chats" />
          </label>
          <div className="inbox-filters">
            {FILTERS.map((f) => (
              <button key={f.id} className={filter === f.id ? 'on' : ''} onClick={() => setFilter(f.id)}>
                {f.label}{f.test && <small>{convos.filter((c) => realMessages(c).length && f.test(c, settings)).length}</small>}
              </button>
            ))}
          </div>
          <ul>
            {visible.map((c) => {
              const lm = lastMsg(c);
              return (
                <li key={c.id}>
                  <button className={`${c.id === activeId ? 'on' : ''} ${c.unreadAdmin ? 'unread' : ''}`} onClick={() => select(c.id)}>
                    <span className="avatar-sm">{c.name.charAt(0)}</span>
                    <span className="inbox-meta">
                      <strong>{c.name}{c.sample && <span className="sample-tag">sample</span>}</strong>
                      <small>{lm ? `${lm.from === 'customer' ? '' : lm.from === 'ai' ? 'AI: ' : 'You: '}${lm.text}` : 'No messages yet'}</small>
                    </span>
                    <span className="inbox-side">
                      <time>{fmtTime(c.updatedAt)}</time>
                      {c.needsHuman ? <b className="flag">needs you</b> : isAiOn(c, settings) ? <Bot size={13} className="muted" /> : null}
                      {c.unreadAdmin > 0 && <b className="count">{c.unreadAdmin}</b>}
                    </span>
                  </button>
                </li>
              );
            })}
            {!visible.length && <li className="muted inbox-empty">No conversations here.</li>}
          </ul>
        </aside>

        <section className="admin-card thread">
          {!convo ? (
            <div className="empty-pane"><p className="muted">Choose a conversation. Open the website in another tab and send a chat message to see it arrive here live.</p></div>
          ) : (
            <>
              <header className="thread-head">
                <button className="icon-btn thread-back" onClick={() => select(null)} aria-label="Back"><ArrowLeft size={18} /></button>
                <span className="avatar-sm lg">{convo.name.charAt(0)}</span>
                <div className="thread-who">
                  <strong>{convo.name}</strong>
                  <small className="muted">{convo.email || 'Guest, no email yet'}{convo.userId ? ' · has an account' : ''}</small>
                </div>
                <Toggle on={aiOn} onChange={(v) => setConvoAi(convo.id, v, staff)} label={aiOn ? 'AI replying' : 'You’re replying'} />
                {convo.status === 'resolved' ? (
                  <button className="btn btn-light btn-sm" onClick={() => setConvoStatus(convo.id, 'open')}>Reopen</button>
                ) : (
                  <button className="btn btn-light btn-sm" onClick={() => setConvoStatus(convo.id, 'resolved')}><CheckCircle2 size={15} /> Resolve</button>
                )}
              </header>
              {!settings.aiEnabled && convo.ai && <p className="thread-banner">{settings.aiName} is switched off for all chats, so this customer is waiting for a person.</p>}
              {convo.needsHuman && <p className="thread-banner warn">The customer asked to talk to a person.</p>}

              <div className="thread-body" ref={bodyRef}>
                {convo.messages.map((m) => {
                  if (m.from === 'divider') return <div key={m.id} className="chat-divider"><span>{m.text}</span></div>;
                  if (m.from === 'system') return <div key={m.id} className="chat-system">{m.text}</div>;
                  const mine = m.from !== 'customer';
                  return (
                    <div key={m.id} className={`bubble-row ${mine ? 'customer' : 'bela'} from-${m.from} admin-view`}>
                      <span className="bubble-who">
                        {m.from === 'ai' ? <><Bot size={11} /> {settings.aiName} · AI</> : m.from === 'admin' ? <><UserRound size={11} /> {m.by}</> : convo.name}
                      </span>
                      <div className="bubble">
                        {m.product && (
                          <Link to={`/product/${m.product.slug}`} target="_blank" className="bubble-product">
                            <ProductArt art={m.product.art} name={m.product.name} image={m.product.image} size="xs" />
                            <span><strong>{m.product.name}</strong><small>{formatPeso(m.product.price)}</small></span>
                          </Link>
                        )}
                        <p><RichText text={m.text} /></p>
                      </div>
                      <time>{fmtTime(m.at)}</time>
                    </div>
                  );
                })}
              </div>

              <form className="composer" onSubmit={send}>
                <div className="composer-quick" aria-label="Quick replies">
                  <span>Quick replies</span>
                  {CANNED.map((c) => (
                    <button type="button" key={c.label} onClick={() => setDraft(c.text)} title={c.text}>{c.label}</button>
                  ))}
                </div>
                <div className="composer-box">
                  <textarea
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) send(e); }}
                    placeholder={aiOn ? 'Type to take over from the AI…' : `Reply as ${staff}…`}
                    rows={2}
                    aria-label="Reply"
                  />
                  <div className="composer-bar">
                    <button type="button" className="composer-ai" onClick={suggest} title="Let the AI draft a reply to the last customer message">
                      <Sparkles size={14} /> Suggest reply
                    </button>
                    <span className="composer-hint">
                      {aiOn ? 'Sending pauses the AI for this chat' : 'Enter to send · Shift + Enter for a new line'}
                    </span>
                    <button className="composer-send" disabled={!draft.trim()}>
                      Send <Send size={14} />
                    </button>
                  </div>
                </div>
              </form>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
