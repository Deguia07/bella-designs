import { useMemo, useState } from 'react';
import { ChevronDown, MessageCircle, Search } from 'lucide-react';
import { faqGroups } from '../data/faqs';
import { useChat } from '../context/ChatContext';

export function AccordionItem({ q, a, open, onToggle, id }) {
  return (
    <div className={`acc-item ${open ? 'open' : ''}`}>
      <h3>
        <button onClick={onToggle} aria-expanded={open} aria-controls={`${id}-panel`} id={`${id}-btn`}>
          <span>{q}</span>
          <ChevronDown size={18} />
        </button>
      </h3>
      <div className="acc-panel" id={`${id}-panel`} role="region" aria-labelledby={`${id}-btn`}>
        <div><p>{a}</p></div>
      </div>
    </div>
  );
}

export default function FAQs() {
  const { openChat } = useChat();
  const [group, setGroup] = useState('all');
  const [query, setQuery] = useState('');
  const [openId, setOpenId] = useState('products-0');

  const visible = useMemo(() => {
    const term = query.trim().toLowerCase();
    return faqGroups
      .filter((g) => group === 'all' || g.id === group)
      .map((g) => ({
        ...g,
        items: g.items
          .map((it, i) => ({ ...it, id: `${g.id}-${i}` }))
          .filter((it) => !term || `${it.q} ${it.a}`.toLowerCase().includes(term)),
      }))
      .filter((g) => g.items.length);
  }, [group, query]);

  return (
    <div className="page">
      <div className="page-head">
        <div className="container">
          <h1>FAQs</h1>
          <p>Find answers to common questions ♡</p>
        </div>
      </div>

      <div className="container narrow">
        <label className="input-icon faq-search">
          <Search size={16} />
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search questions" aria-label="Search FAQs" />
        </label>
        <div className="chip-row center-row">
          <button className={`chip ${group === 'all' ? 'active' : ''}`} onClick={() => setGroup('all')}>All</button>
          {faqGroups.map((g) => (
            <button key={g.id} className={`chip ${group === g.id ? 'active' : ''}`} onClick={() => setGroup(g.id)}>
              {g.title}
            </button>
          ))}
        </div>

        {visible.map((g) => (
          <section key={g.id} id={g.id} className="faq-group">
            <h2 className="h-serif">{g.title}</h2>
            {g.items.map((it) => (
              <AccordionItem
                key={it.id}
                id={it.id}
                q={it.q}
                a={it.a}
                open={openId === it.id || (!!query.trim() && openId !== `closed-${it.id}`)}
                onToggle={() =>
                  setOpenId((cur) => {
                    const isOpen = cur === it.id || (!!query.trim() && cur !== `closed-${it.id}`);
                    return isOpen ? `closed-${it.id}` : it.id;
                  })
                }
              />
            ))}
          </section>
        ))}
        {!visible.length && (
          <div className="empty-state">
            <h3>No matching questions</h3>
            <p>Try another keyword, or ask us directly.</p>
          </div>
        )}

        <p className="sample-note">Sample answers for demonstration. Final policies will be confirmed by Bella Designs.</p>

        <div className="custom-cta compact">
          <div>
            <h2>Still have questions?</h2>
            <p>Chat with us about products, packages or small adjustments.</p>
          </div>
          <button className="btn btn-primary" onClick={() => openChat()}>
            <MessageCircle size={16} /> Chat with Us
          </button>
        </div>
      </div>
    </div>
  );
}
