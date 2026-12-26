import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Check, ChevronDown, Search, SearchX, X } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { categories } from '../data/products';
import { useProducts } from '../store/catalog';

const SORTS = [
  { id: 'best', label: 'Best selling' },
  { id: 'featured', label: 'Featured' },
  { id: 'price-asc', label: 'Price, low to high' },
  { id: 'price-desc', label: 'Price, high to low' },
  { id: 'rating', label: 'Top rated' },
  { id: 'name', label: 'Alphabetically, A–Z' },
];

const PRICES = [
  { id: 'all', label: 'Any price' },
  { id: 'u100', label: 'Under ₱100', test: (p) => p < 100 },
  { id: '100-500', label: '₱100 – ₱500', test: (p) => p >= 100 && p <= 500 },
  { id: 'o500', label: 'Over ₱500', test: (p) => p > 500 },
];

/* Small dropdown used by the Shopify-style filter bar */
function FilterMenu({ label, value, options, onPick }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => { if (!ref.current?.contains(e.target)) setOpen(false); };
    const esc = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', esc); };
  }, [open]);
  const active = value !== 'all';
  return (
    <div className={`fmenu ${open ? 'open' : ''}`} ref={ref}>
      <button className={`fmenu-btn ${active ? 'active' : ''}`} onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        {label}{active && <span className="fmenu-dot" />} <ChevronDown size={14} />
      </button>
      {open && (
        <ul className="fmenu-list" role="listbox">
          {options.map((o) => (
            <li key={o.id}>
              <button
                role="option"
                aria-selected={value === o.id}
                onClick={() => { onPick(o.id); setOpen(false); }}
              >
                <span className="fmenu-check">{value === o.id && <Check size={14} />}</span>
                {o.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function Shop() {
  const products = useProducts();
  const [params, setParams] = useSearchParams();
  const q = params.get('q') || '';
  const category = params.get('category') || 'all';
  const price = params.get('price') || 'all';
  const sort = params.get('sort') || 'best';

  const update = (key, value) => {
    const next = new URLSearchParams(params);
    if (!value || value === 'all' || (key === 'sort' && value === 'best')) next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true });
  };

  const results = useMemo(() => {
    const term = q.trim().toLowerCase();
    const priceTest = PRICES.find((p) => p.id === price)?.test;
    const list = products.filter((p) => {
      if (category !== 'all' && p.category !== category) return false;
      if (priceTest && !priceTest(p.price)) return false;
      if (!term) return true;
      const cat = categories.find((c) => c.id === p.category)?.name || '';
      return [p.name, p.short, p.description, cat].join(' ').toLowerCase().includes(term);
    });
    const sorters = {
      best: (a, b) => Number(b.bestSeller) - Number(a.bestSeller) || b.reviews - a.reviews,
      'price-asc': (a, b) => a.price - b.price,
      'price-desc': (a, b) => b.price - a.price,
      rating: (a, b) => b.rating - a.rating,
      name: (a, b) => a.name.localeCompare(b.name),
      featured: (a, b) => Number(b.featured) - Number(a.featured),
    };
    return [...list].sort(sorters[sort] || sorters.best);
  }, [q, category, price, sort, products]);

  const activeCat = categories.find((c) => c.id === category);
  const activePrice = PRICES.find((p) => p.id === price && p.id !== 'all');
  const hasFilters = category !== 'all' || price !== 'all' || q;

  return (
    <div className="page">
      <div className="page-head">
        <div className="container">
          <span className="script-accent">The Collection</span>
          <h1>{activeCat ? activeCat.name : 'Our Products'}</h1>
          <p>{activeCat ? activeCat.blurb : 'Personalized wedding pieces, made by hand in Cainta.'}</p>
        </div>
      </div>

      <div className="container">
        <label className="input-icon shop-search">
          <Search size={16} />
          <input
            type="search"
            value={q}
            onChange={(e) => update('q', e.target.value)}
            placeholder="Search products"
            aria-label="Search products"
          />
          {q && (
            <button className="icon-btn" onClick={() => update('q', '')} aria-label="Clear search">
              <X size={14} />
            </button>
          )}
        </label>

        <div className="filter-bar">
          <div className="filter-left">
            <span className="filter-label">Filter:</span>
            <FilterMenu
              label="Category"
              value={category}
              options={[{ id: 'all', label: 'All products' }, ...categories.map((c) => ({ id: c.id, label: c.name }))]}
              onPick={(v) => update('category', v)}
            />
            <FilterMenu label="Price" value={price} options={PRICES} onPick={(v) => update('price', v)} />
          </div>
          <div className="filter-right">
            <label className="filter-sort">
              <span className="filter-label">Sort by:</span>
              <select value={sort} onChange={(e) => update('sort', e.target.value)}>
                {SORTS.map((s) => (
                  <option key={s.id} value={s.id}>{s.label}</option>
                ))}
              </select>
              <ChevronDown size={14} />
            </label>
            <span className="filter-count">
              {results.length} {results.length === 1 ? 'product' : 'products'}
            </span>
          </div>
        </div>

        {hasFilters && (
          <div className="active-filters">
            {activeCat && <button onClick={() => update('category', 'all')}>{activeCat.name} <X size={12} /></button>}
            {activePrice && <button onClick={() => update('price', 'all')}>{activePrice.label} <X size={12} /></button>}
            {q && <button onClick={() => update('q', '')}>“{q}” <X size={12} /></button>}
            <button className="clear-all" onClick={() => setParams({}, { replace: true })}>Remove all</button>
          </div>
        )}

        {results.length ? (
          <div className="bq-grid">
            {results.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <SearchX size={40} strokeWidth={1.2} />
            <h3>No products found</h3>
            <p>Try a different keyword, category or price range.</p>
            <button className="btn btn-outline" onClick={() => setParams({}, { replace: true })}>
              Clear filters
            </button>
          </div>
        )}

        <p className="sample-note">All prices shown are sample prototype values, not confirmed prices.</p>
      </div>
    </div>
  );
}
