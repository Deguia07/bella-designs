import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Check, MessageCircle, Minus, ShoppingBag, Users } from 'lucide-react';
import Modal from '../components/Modal';
import ProductArt from '../components/ProductArt';
import { compareRows, motifColors } from '../data/packages';
import { usePackages } from '../store/catalog';
import { formatPeso, packageToCartItem } from '../utils/format';
import { useCart } from '../context/CartContext';
import { useChat } from '../context/ChatContext';
import { useToast } from '../context/ToastContext';

function SelectPackageForm({ pkg, onDone }) {
  const { addItem } = useCart();
  const toast = useToast();
  const [motif, setMotif] = useState(motifColors[0]);
  const [souvenir, setSouvenir] = useState('Glass Tumbler');
  const [date, setDate] = useState('');
  const [notes, setNotes] = useState('');
  const hasSouvenir = pkg.inclusions.some((i) => /souvenir/i.test(i));
  const today = new Date().toISOString().slice(0, 10);

  const submit = (e) => {
    e.preventDefault();
    const options = { Motif: motif };
    if (hasSouvenir) options.Souvenir = souvenir;
    if (date) options['Wedding date'] = new Date(`${date}T00:00`).toLocaleDateString('en-PH', { dateStyle: 'medium' });
    if (notes.trim()) options.Notes = notes.trim();
    addItem(packageToCartItem(pkg, options), 1);
    toast(`${pkg.name} package added to cart`, { to: '/cart', label: 'View cart' });
    onDone();
  };

  return (
    <form className="form" onSubmit={submit}>
      <div className="select-summary">
        <ProductArt art={pkg.art} name={pkg.name} image={pkg.image} size="xs" />
        <div>
          <strong>{pkg.name}</strong>
          <span>{formatPeso(pkg.price)} · {pkg.guests}</span>
        </div>
      </div>
      <label className="field">
        <span>Motif color</span>
        <select value={motif} onChange={(e) => setMotif(e.target.value)}>
          {motifColors.map((m) => <option key={m}>{m}</option>)}
        </select>
      </label>
      {hasSouvenir && (
        <label className="field">
          <span>Souvenir choice</span>
          <select value={souvenir} onChange={(e) => setSouvenir(e.target.value)}>
            <option>Glass Tumbler</option>
            <option>Iced Coffee Glass</option>
            <option>Room & Linen Spray</option>
          </select>
        </label>
      )}
      <label className="field">
        <span>Wedding date <small>(optional)</small></span>
        <input type="date" min={today} value={date} onChange={(e) => setDate(e.target.value)} />
      </label>
      <label className="field">
        <span>Notes or small adjustments <small>(optional)</small></span>
        <textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="e.g. Use gold lettering on the welcome sign" maxLength={240} />
      </label>
      <p className="form-hint">Customization requests are subject to approval by Bella Designs.</p>
      <button type="submit" className="btn btn-primary btn-block">
        <ShoppingBag size={16} /> Add Package to Cart
      </button>
    </form>
  );
}

const Cell = ({ v }) =>
  v === true ? <Check size={18} className="yes" aria-label="Included" /> : v === false ? <Minus size={16} className="no" aria-label="Not included" /> : <span>{v}</span>;

export default function Packages() {
  const packages = usePackages();
  const [params, setParams] = useSearchParams();
  const { openChat } = useChat();
  const [selecting, setSelecting] = useState(null);
  const viewing = packages.find((p) => p.slug === params.get('view')) || null;

  const setViewing = (pkg) => {
    const next = new URLSearchParams(params);
    if (pkg) next.set('view', pkg.slug);
    else next.delete('view');
    setParams(next, { replace: true });
  };

  useEffect(() => {
    if (viewing) document.getElementById(`pkg-${viewing.slug}`)?.scrollIntoView({ block: 'center' });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const select = (pkg) => {
    setViewing(null);
    setSelecting(pkg);
  };

  return (
    <div className="page">
      <div className="page-head">
        <div className="container">
          <h1>Wedding Packages</h1>
          <p>Coordinated sets for every celebration. Choose one and make it yours.</p>
        </div>
      </div>

      <div className="container">
        <div className="packages-grid">
          {packages.map((pkg) => (
            <article key={pkg.id} id={`pkg-${pkg.slug}`} className={`package-card ${pkg.popular ? 'is-popular' : ''}`}>
              {pkg.popular && <span className="pill pill-floating">Most Popular</span>}
              <ProductArt art={pkg.art} name={pkg.name} image={pkg.image} />
              <div className="package-body">
                <h2>{pkg.name}</h2>
                <p className="package-guests"><Users size={14} /> {pkg.guests}</p>
                <p className="package-price">{formatPeso(pkg.price)}</p>
                <p className="muted">{pkg.description}</p>
                <ul className="check-list">
                  {pkg.inclusions.slice(0, 4).map((i) => (
                    <li key={i}><Check size={15} /> {i}</li>
                  ))}
                  {pkg.inclusions.length > 4 && (
                    <li className="more">+ {pkg.inclusions.length - 4} more inclusions</li>
                  )}
                </ul>
                <div className="package-actions">
                  <button className="btn btn-outline" onClick={() => setViewing(pkg)}>View Details</button>
                  <button className="btn btn-primary" onClick={() => select(pkg)}>Select Package</button>
                </div>
              </div>
            </article>
          ))}
        </div>

        <section className="section-sm" id="compare">
          <h2 className="h-serif center">Compare Packages</h2>
          <div className="table-wrap">
            <table className="compare">
              <thead>
                <tr>
                  <th scope="col">Inclusion</th>
                  {packages.map((p) => (
                    <th key={p.id} scope="col" className={p.popular ? 'is-popular' : ''}>
                      {p.name}
                      <small>{formatPeso(p.price)}</small>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {compareRows.map((row) => (
                  <tr key={row.label}>
                    <th scope="row">{row.label}</th>
                    {packages.map((p) => (
                      <td key={p.id} className={p.popular ? 'is-popular' : ''}><Cell v={row.values[p.id]} /></td>
                    ))}
                  </tr>
                ))}
                <tr>
                  <th scope="row" />
                  {packages.map((p) => (
                    <td key={p.id} className={p.popular ? 'is-popular' : ''}>
                      <button className="btn btn-primary btn-sm" onClick={() => select(p)}>Select</button>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
          <p className="sample-note center">Sample packages, inclusions and prices for prototype purposes only.</p>
        </section>

        <div className="custom-cta compact">
          <div>
            <h2>Need something in between?</h2>
            <p>Tell us your guest count and must-haves and we'll suggest a package or adjustments.</p>
          </div>
          <button
            className="btn btn-primary"
            onClick={() => openChat({ draft: 'Hi! Can you help me choose a wedding package? Our guest count is around ' })}
          >
            <MessageCircle size={16} /> Ask About Packages
          </button>
        </div>
      </div>

      <Modal open={!!viewing} onClose={() => setViewing(null)} title={viewing?.name || ''} wide>
        {viewing && (
          <div className="package-detail">
            <ProductArt art={viewing.art} name={viewing.name} image={viewing.image} size="lg" />
            <div>
              <p className="package-guests"><Users size={14} /> {viewing.guests}</p>
              <p className="package-price">{formatPeso(viewing.price)}</p>
              <p>{viewing.description}</p>
              <h4>Inclusions</h4>
              <ul className="check-list">
                {viewing.inclusions.map((i) => <li key={i}><Check size={15} /> {i}</li>)}
              </ul>
              <h4>Customization options</h4>
              <div className="tag-row">
                {viewing.customization.map((c) => <span key={c} className="tag">{c}</span>)}
              </div>
              <div className="package-actions">
                <button
                  className="btn btn-outline"
                  onClick={() => {
                    const pkg = viewing;
                    setViewing(null);
                    openChat({ draft: `Hi! I'm interested in the ${pkg.name} package. ` });
                  }}
                >
                  <MessageCircle size={16} /> Ask a Question
                </button>
                <button className="btn btn-primary" onClick={() => select(viewing)}>Select Package</button>
              </div>
            </div>
          </div>
        )}
      </Modal>

      <Modal open={!!selecting} onClose={() => setSelecting(null)} title="Select Package">
        {selecting && <SelectPackageForm pkg={selecting} onDone={() => setSelecting(null)} />}
      </Modal>
    </div>
  );
}
