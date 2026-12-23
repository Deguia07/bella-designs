import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Bot, Info, MessageCircle, Paperclip, RotateCcw, Search, Send, UserRound, X } from 'lucide-react';
import ProductArt from './ProductArt';
import { useChat } from '../context/ChatContext';
import { useProducts } from '../store/catalog';
import { formatPeso } from '../utils/format';

const QUICK = [
  { label: 'Ask about an item', action: 'pick' },
  { label: 'Request a small change', text: "Hi! I'd like to request a small adjustment to one of your designs." },
  { label: 'Packages', text: 'Hello! Can you tell me more about your wedding packages?' },
  { label: 'Delivery & couriers', text: 'What couriers do you use and how long does delivery take?' },
  { label: 'Track my order', text: 'Hi! I want to check the status of my order.' },
];

export const fmtTime = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  const today = new Date().toDateString() === d.toDateString();
  const t = d.toLocaleTimeString('en-PH', { hour: 'numeric', minute: '2-digit' });
  return today ? t : `${d.toLocaleDateString('en-PH', { month: 'short', day: 'numeric' })}, ${t}`;
};

/** Renders **bold** and /product/slug links inside chat text. */
export function RichText({ text, onNavigate }) {
  const parts = text.split(/(\*\*[^*]+\*\*|\/product\/[a-z0-9-]+)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**')) return <strong key={i}>{part.slice(2, -2)}</strong>;
    if (part.startsWith('/product/')) return <Link key={i} to={part} onClick={onNavigate}>View product →</Link>;
    return <Fragment key={i}>{part}</Fragment>;
  });
}

export default function ChatWidget() {
  const products = useProducts();
  const {
    open, setOpen, messages, typing, attached, setAttached, draft, setDraft, sendMessage, resetChat,
    aiActive, talkToHuman, unread, settings, needsHuman,
  } = useChat();
  const [picking, setPicking] = useState(false);
  const [pickQuery, setPickQuery] = useState('');
  const bodyRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (open && bodyRef.current) bodyRef.current.scrollTo({ top: bodyRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages.length, typing, open, picking]);

  useEffect(() => {
    if (open && !picking) setTimeout(() => inputRef.current?.focus(), 50);
  }, [open, picking, attached]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    document.body.classList.toggle('chat-open', true);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.classList.remove('chat-open');
    };
  }, [open, setOpen]);

  const filtered = useMemo(() => {
    const q = pickQuery.trim().toLowerCase();
    return q ? products.filter((p) => p.name.toLowerCase().includes(q)) : products;
  }, [pickQuery, products]);

  const onSubmit = (e) => {
    e.preventDefault();
    if (!draft.trim()) return;
    sendMessage(draft);
  };

  const onQuick = (q) => {
    if (q.action === 'pick') setPicking(true);
    else sendMessage(q.text);
  };

  const choose = (p) => {
    setAttached(p);
    setPicking(false);
    setPickQuery('');
    if (!draft) setDraft(`Hi! I have a question about the ${p.name}.`);
  };

  const customerCount = messages.filter((m) => m.from === 'customer' && !m.sample).length;
  const close = () => setOpen(false);

  return (
    <>
      {!open && (
        <button className="chat-fab" onClick={() => setOpen(true)} aria-label="Chat with Bella Designs">
          <MessageCircle size={22} />
          <span>Chat with Us</span>
          {unread > 0 && <b className="fab-badge">{unread}</b>}
        </button>
      )}

      {open && (
        <section className="chat-panel" role="dialog" aria-label="Chat with Bella Designs">
          <header className="chat-head">
            {picking ? (
              <button className="icon-btn" onClick={() => setPicking(false)} aria-label="Back to chat">
                <ArrowLeft size={20} />
              </button>
            ) : (
              <span className={`chat-avatar ${aiActive ? 'is-ai' : ''}`}>{aiActive ? <Bot size={20} /> : 'b'}</span>
            )}
            <div className="chat-title">
              <strong>{picking ? 'Choose a product' : aiActive ? settings.aiName : 'Bella Designs'}</strong>
              <small>
                {picking ? 'Ask about a specific item' : aiActive ? (
                  <><i className="dot" /> AI assistant · replies instantly</>
                ) : (
                  <><i className="dot dot-team" /> {needsHuman ? 'A team member will reply soon' : 'Chatting with our team'}</>
                )}
              </small>
            </div>
            {!picking && (
              <button className="icon-btn" onClick={resetChat} aria-label="Start over" title="Start over">
                <RotateCcw size={17} />
              </button>
            )}
            <button className="icon-btn" onClick={close} aria-label="Close chat">
              <X size={20} />
            </button>
          </header>

          {picking ? (
            <div className="chat-picker">
              <label className="input-icon">
                <Search size={16} />
                <input value={pickQuery} onChange={(e) => setPickQuery(e.target.value)} placeholder="Search products" autoFocus />
              </label>
              <ul>
                {filtered.map((p) => (
                  <li key={p.id}>
                    <button onClick={() => choose(p)}>
                      <ProductArt art={p.art} name={p.name} image={p.image} size="xs" />
                      <span>
                        <strong>{p.name}</strong>
                        <small>{formatPeso(p.price)} · {p.unit}</small>
                      </span>
                    </button>
                  </li>
                ))}
                {!filtered.length && <li className="muted chat-empty">No products found.</li>}
              </ul>
            </div>
          ) : (
            <>
              <div className="chat-body" ref={bodyRef}>
                {messages.map((m) => {
                  if (m.from === 'divider')
                    return <div className="chat-divider" key={m.id}><span>{m.text}</span></div>;
                  if (m.from === 'system')
                    return <div className="chat-system" key={m.id}>{m.text}</div>;
                  const side = m.from === 'customer' ? 'customer' : 'bela';
                  return (
                    <div key={m.id} className={`bubble-row ${side} from-${m.from}`}>
                      {side === 'bela' && (
                        <span className="bubble-who">
                          {m.from === 'ai' ? <><Bot size={11} /> {settings.aiName} · AI</> : <><UserRound size={11} /> {m.by || 'Bella Designs'}</>}
                        </span>
                      )}
                      <div className="bubble">
                        {m.product && (
                          <Link to={`/product/${m.product.slug}`} className="bubble-product" onClick={close}>
                            <ProductArt art={m.product.art} name={m.product.name} image={m.product.image} size="xs" />
                            <span>
                              <strong>{m.product.name}</strong>
                              <small>{formatPeso(m.product.price)}</small>
                            </span>
                          </Link>
                        )}
                        <p><RichText text={m.text} onNavigate={close} /></p>
                      </div>
                      <time>{m.time || fmtTime(m.at)}</time>
                    </div>
                  );
                })}
                {typing && (
                  <div className="bubble-row bela">
                    <span className="bubble-who"><Bot size={11} /> {settings.aiName} is typing</span>
                    <div className="bubble typing" aria-label="Typing"><i /><i /><i /></div>
                  </div>
                )}
                {customerCount === 0 && !typing && (
                  <div className="quick-replies">
                    {QUICK.map((q) => (
                      <button key={q.label} onClick={() => onQuick(q)}>{q.label}</button>
                    ))}
                  </div>
                )}
              </div>

              <div className="chat-note">
                {aiActive ? (
                  <>
                    <Info size={13} /> You’re chatting with our AI assistant.
                    <button className="link-btn" onClick={talkToHuman}>Talk to a person</button>
                  </>
                ) : (
                  <><Info size={13} /> Customization requests are subject to approval by Bella Designs.</>
                )}
              </div>

              {attached && (
                <div className="chat-attached">
                  <ProductArt art={attached.art} name={attached.name} image={attached.image} size="xs" />
                  <span>
                    <small>Asking about</small>
                    <strong>{attached.name}</strong>
                  </span>
                  <button className="icon-btn" onClick={() => setAttached(null)} aria-label="Remove product">
                    <X size={16} />
                  </button>
                </div>
              )}

              <form className="chat-input" onSubmit={onSubmit}>
                <button type="button" className="icon-btn" onClick={() => setPicking(true)} aria-label="Attach a product" title="Ask about a product">
                  <Paperclip size={18} />
                </button>
                <input ref={inputRef} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Write a message…" aria-label="Message" />
                <button type="submit" className="send-btn" disabled={!draft.trim()} aria-label="Send message">
                  <Send size={16} />
                </button>
              </form>
            </>
          )}
        </section>
      )}
    </>
  );
}
