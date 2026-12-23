import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, EyeOff, Plus, RotateCcw, Search, Star, Trash2, X } from 'lucide-react';
import ProductArt from '../../components/ProductArt';
import { products as baseProducts } from '../../data/products';
import {
  addProduct, categories, deleteNewProduct, editPackage, editProduct, isCustomProduct, resetProduct, STOCK,
  useAllPackages, useAllProducts,
} from '../../store/catalog';
import { uid } from '../../store/db';
import { formatPeso } from '../../utils/format';

const PHOTOS = [...new Set(baseProducts.flatMap((p) => p.images))];
const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

function PriceInput({ value, onSave }) {
  const [v, setV] = useState(String(value));
  const commit = () => {
    const n = Math.round(Number(v) * 100) / 100;
    if (n > 0 && n !== value) onSave(n);
    else setV(String(value));
  };
  return (
    <span className="price-input">
      ₱<input value={v} inputMode="decimal" onChange={(e) => setV(e.target.value)} onBlur={commit} onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()} aria-label="Price" />
    </span>
  );
}

function AddProduct({ onClose }) {
  const [f, setF] = useState({ name: '', category: categories[0].id, price: '', unit: 'per piece', short: '', description: '', image: PHOTOS[0], customization: '' });
  const [err, setErr] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const save = (e) => {
    e.preventDefault();
    if (f.name.trim().length < 3) return setErr('Give the product a name.');
    if (!(Number(f.price) > 0)) return setErr('Enter a price greater than zero.');
    const slug = `${slugify(f.name)}-${uid().slice(-4)}`;
    addProduct({
      id: uid('n-'), slug, name: f.name.trim(), category: f.category, price: Number(f.price), unit: f.unit.trim() || 'per piece',
      short: f.short.trim() || f.name.trim(), description: f.description.trim() || f.short.trim() || f.name.trim(),
      image: f.image, images: [f.image], customization: f.customization.trim() || 'Names, dates and colors can be personalized.',
      featured: false, bestSeller: false,
    });
    onClose();
  };
  return (
    <div className="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form className="modal modal-wide admin-modal" onSubmit={save}>
        <header className="card-head"><h2>Add a product</h2><button type="button" className="icon-btn" onClick={onClose} aria-label="Close"><X size={18} /></button></header>
        <div className="form-grid">
          <label className="field span-2"><span>Product name</span><input value={f.name} onChange={set('name')} autoFocus /></label>
          <label className="field"><span>Category</span><select value={f.category} onChange={set('category')}>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
          <label className="field"><span>Price (₱)</span><input value={f.price} onChange={set('price')} inputMode="decimal" /></label>
          <label className="field"><span>Unit</span><input value={f.unit} onChange={set('unit')} /></label>
          <label className="field"><span>Short line</span><input value={f.short} onChange={set('short')} /></label>
          <label className="field span-2"><span>Description</span><textarea rows={3} value={f.description} onChange={set('description')} /></label>
          <label className="field span-2"><span>What can be personalized?</span><input value={f.customization} onChange={set('customization')} /></label>
        </div>
        <p className="field-label">Photo</p>
        <div className="photo-pick">
          {PHOTOS.map((src) => (
            <button type="button" key={src} className={f.image === src ? 'on' : ''} onClick={() => setF({ ...f, image: src })}><img src={src} alt="" /></button>
          ))}
        </div>
        {err && <p className="form-error">{err}</p>}
        <div className="row-gap end"><button type="button" className="btn btn-light btn-sm" onClick={onClose}>Cancel</button><button className="btn btn-primary btn-sm">Add product</button></div>
      </form>
    </div>
  );
}

export default function Catalog() {
  const all = useAllProducts();
  const pkgs = useAllPackages();
  const [tab, setTab] = useState('products');
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('all');
  const [adding, setAdding] = useState(false);

  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    return all.filter((p) => (cat === 'all' || p.category === cat) && (!t || p.name.toLowerCase().includes(t)));
  }, [all, q, cat]);

  return (
    <div className="admin-page">
      <header className="admin-head">
        <h1>Products</h1>
        {tab === 'products' && <button className="btn btn-primary btn-sm" onClick={() => setAdding(true)}><Plus size={15} /> Add product</button>}
      </header>
      <div className="admin-tabs">
        <button className={tab === 'products' ? 'on' : ''} onClick={() => setTab('products')}>Products <small>{all.length}</small></button>
        <button className={tab === 'packages' ? 'on' : ''} onClick={() => setTab('packages')}>Packages <small>{pkgs.length}</small></button>
      </div>

      {tab === 'products' ? (
        <section className="admin-card">
          <div className="table-tools">
            <label className="input-icon admin-search"><Search size={15} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products" /></label>
            <select value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Category">
              <option value="all">All categories</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div className="table-scroll">
            <table className="admin-table products-table">
              <thead><tr><th>Product</th><th>Price</th><th>Availability</th><th title="Best seller">Best seller</th><th>On website</th><th /></tr></thead>
              <tbody>
                {list.map((p) => (
                  <tr key={p.id} className={p.hidden ? 'dim' : ''}>
                    <td>
                      <div className="prod-cell">
                        <ProductArt art={p.art} name={p.name} image={p.image} size="xs" />
                        <span><Link to={`/product/${p.slug}`} target="_blank">{p.name}</Link><small className="block muted">{categories.find((c) => c.id === p.category)?.name} · {p.unit}</small></span>
                      </div>
                    </td>
                    <td><PriceInput key={p.price} value={p.price} onSave={(price) => editProduct(p.id, { price })} /></td>
                    <td>
                      <select value={p.stock} onChange={(e) => editProduct(p.id, { stock: e.target.value })} className={`stock-${p.stock}`} aria-label="Availability">
                        {Object.entries(STOCK).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                      </select>
                    </td>
                    <td>
                      <button className={`star-btn ${p.bestSeller ? 'on' : ''}`} onClick={() => editProduct(p.id, { bestSeller: !p.bestSeller })} aria-pressed={!!p.bestSeller} aria-label="Toggle best seller">
                        <Star size={16} fill={p.bestSeller ? 'currentColor' : 'none'} />
                      </button>
                    </td>
                    <td>
                      <button className={`vis-btn ${p.hidden ? '' : 'on'}`} onClick={() => editProduct(p.id, { hidden: !p.hidden })}>
                        {p.hidden ? <><EyeOff size={14} /> Hidden</> : <><Eye size={14} /> Visible</>}
                      </button>
                    </td>
                    <td className="row-actions">
                      {isCustomProduct(p.id) ? (
                        <button className="icon-btn" title="Delete product" onClick={() => window.confirm(`Delete ${p.name}?`) && deleteNewProduct(p.id)}><Trash2 size={15} /></button>
                      ) : (
                        <button className="icon-btn" title="Reset to original" onClick={() => resetProduct(p.id)}><RotateCcw size={15} /></button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="muted small">Changes appear on the website right away, including in other open tabs.</p>
        </section>
      ) : (
        <section className="admin-card">
          <table className="admin-table">
            <thead><tr><th>Package</th><th>Price</th><th>Most popular</th><th>On website</th></tr></thead>
            <tbody>
              {pkgs.map((p) => (
                <tr key={p.id} className={p.hidden ? 'dim' : ''}>
                  <td><div className="prod-cell"><ProductArt art={p.art} name={p.name} image={p.image} size="xs" /><span>{p.name}<small className="block muted">{p.guests}</small></span></div></td>
                  <td><PriceInput key={p.price} value={p.price} onSave={(price) => editPackage(p.id, { price })} /></td>
                  <td><button className={`star-btn ${p.popular ? 'on' : ''}`} onClick={() => editPackage(p.id, { popular: !p.popular })} aria-pressed={!!p.popular}><Star size={16} fill={p.popular ? 'currentColor' : 'none'} /></button></td>
                  <td><button className={`vis-btn ${p.hidden ? '' : 'on'}`} onClick={() => editPackage(p.id, { hidden: !p.hidden })}>{p.hidden ? <><EyeOff size={14} /> Hidden</> : <><Eye size={14} /> Visible</>}</button></td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="muted small">Current prices: {pkgs.map((p) => `${p.name} ${formatPeso(p.price)}`).join(' · ')}</p>
        </section>
      )}
      {adding && <AddProduct onClose={() => setAdding(false)} />}
    </div>
  );
}
