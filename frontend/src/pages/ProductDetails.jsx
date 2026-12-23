import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ChevronRight, MessageCircle, ShoppingBag, Sparkles, Star, Truck, Wand2, Zap } from 'lucide-react';
import ProductArt from '../components/ProductArt';
import ProductCard from '../components/ProductCard';
import QuantitySelector from '../components/QuantitySelector';
import NotFound from './NotFound';
import { getCategory } from '../data/products';
import { useProduct, useProducts } from '../store/catalog';
import { couriers } from '../data/checkout';
import { defaultOptions, formatPeso, productToCartItem } from '../utils/format';
import { useCart } from '../context/CartContext';
import { useChat } from '../context/ChatContext';
import { useToast } from '../context/ToastContext';


export default function ProductDetails() {
  const { slug } = useParams();
  const product = useProduct(slug);
  const products = useProducts();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const { openChat } = useChat();
  const toast = useToast();

  const [options, setOptions] = useState(() => defaultOptions(product?.variations));
  const [qty, setQty] = useState(1);
  const [view, setView] = useState(0);
  const [tab, setTab] = useState('description');
  // phones: show a slim sticky buy bar once the main buttons scroll out of view
  const buyRef = useRef(null);
  const [buyHidden, setBuyHidden] = useState(false);
  useEffect(() => {
    const el = buyRef.current;
    if (!el) return undefined;
    const io = new IntersectionObserver(([e]) => setBuyHidden(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(el);
    return () => io.disconnect();
  }, [slug]);

  useEffect(() => {
    setOptions(defaultOptions(product?.variations));
    setQty(1);
    setView(0);
    setTab('description');
  }, [slug]); // eslint-disable-line react-hooks/exhaustive-deps

  // Real product photos; falls back to the illustrated placeholder.
  const views = useMemo(() => (product ? (product.images?.length ? product.images : [null]) : []), [product]);

  if (!product) return <NotFound />;

  const category = getCategory(product.category);
  const related = products.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 4);

  const addToCart = () => {
    addItem(productToCartItem(product, options), qty);
    toast(`${qty} × ${product.name} added to cart`, { to: '/cart', label: 'View cart' });
  };

  const buyNow = () => {
    addItem(productToCartItem(product, options), qty);
    navigate('/checkout');
  };

  return (
    <div className="page">
      <div className="container">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <ChevronRight size={14} />
          <Link to="/shop">Shop</Link>
          <ChevronRight size={14} />
          <Link to={`/shop?category=${product.category}`}>{category?.name}</Link>
          <ChevronRight size={14} />
          <span>{product.name}</span>
        </nav>

        <div className="pd">
          <div className="pd-gallery">
            <div className="pd-main">
              <ProductArt art={product.art} name={product.name} image={views[view] || undefined} size="xl" />
              {product.bestSeller && <span className="pill pill-floating">Best Seller</span>}
            </div>
            {views.length > 1 && (<div className="pd-thumbs">
              {views.map((v, i) => (
                <button
                  key={i}
                  className={view === i ? 'active' : ''}
                  onClick={() => setView(i)}
                  aria-label={`View image ${i + 1}`}
                >
                  <ProductArt art={product.art} name="" image={v || undefined} size="xs" />
                </button>
              ))}
            </div>)}
          </div>

          <div className="pd-info">
            <span className="product-cat">{category?.name}</span>
            <h1>{product.name}</h1>
            <div className="pd-rating">
              <span className="stars" aria-hidden="true">
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star key={n} size={15} fill={n <= Math.round(product.rating) ? 'currentColor' : 'none'} />
                ))}
              </span>
              <span>{product.rating} ({product.reviews} sample reviews)</span>
            </div>
            <p className="pd-price">
              {formatPeso(product.price)} <small>{product.unit}</small>
            </p>
            <p className="pd-short">{product.short}</p>

            {product.variations.map((v) => (
              <fieldset key={v.name} className="variation">
                <legend>
                  {v.name}: <strong>{options[v.name]}</strong>
                </legend>
                <div className="chip-row">
                  {v.options.map((o) => (
                    <button
                      type="button"
                      key={o}
                      className={`chip ${options[v.name] === o ? 'active' : ''}`}
                      onClick={() => setOptions((prev) => ({ ...prev, [v.name]: o }))}
                      aria-pressed={options[v.name] === o}
                    >
                      {o}
                    </button>
                  ))}
                </div>
              </fieldset>
            ))}

            <div className="pd-buy" ref={buyRef}>
              <QuantitySelector value={qty} onChange={setQty} />
              <button className="btn btn-primary pd-add" onClick={addToCart} disabled={product.stock === 'out'}>
                <ShoppingBag size={16} /> {product.stock === 'out' ? 'Sold out' : 'Add to Cart'}
              </button>
            </div>
            <div className="pd-buy-2">
              <button className="btn btn-dark btn-block" onClick={buyNow} disabled={product.stock === 'out'}>
                <Zap size={16} /> Buy Now · {formatPeso(product.price * qty)}
              </button>
              <button className="btn btn-outline btn-block" onClick={() => openChat({ product })}>
                <MessageCircle size={16} /> Chat with Us
              </button>
            </div>

            <div className="pd-custom">
              <Wand2 size={18} />
              <div>
                <strong>Love this design but want a small change?</strong>
                <p>Chat with us to discuss your request. {product.customization}</p>
                <button
                  className="text-link"
                  onClick={() =>
                    openChat({ product, draft: `Hi! Can I request a small adjustment to the ${product.name}?` })
                  }
                >
                  Chat with us about this item →
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="tabs">
          <div className="tab-list" role="tablist">
            {[
              ['description', 'Description'],
              ['customization', 'Customization'],
              ['shipping', 'Shipping'],
            ].map(([id, label]) => (
              <button
                key={id}
                role="tab"
                aria-selected={tab === id}
                className={tab === id ? 'active' : ''}
                onClick={() => setTab(id)}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="tab-panel" role="tabpanel">
            {tab === 'description' && (
              <>
                <p>{product.description}</p>
                <ul className="check-list">
                  {product.variations.map((v) => (
                    <li key={v.name}><Sparkles size={14} /> {v.name}: {v.options.join(', ')}</li>
                  ))}
                </ul>
              </>
            )}
            {tab === 'customization' && (
              <>
                <p>{product.customization}</p>
                <p className="muted">
                  Small adjustments to existing designs can be requested through chat before ordering. All
                  customization requests are subject to approval by Bella Designs.
                </p>
              </>
            )}
            {tab === 'shipping' && (
              <ul className="ship-list">
                {couriers.map((c) => (
                  <li key={c.id}>
                    <Truck size={16} />
                    <span><strong>{c.name}</strong> · {c.eta} · {c.fee ? formatPeso(c.fee) : 'Free'}</span>
                    <small>{c.note}</small>
                  </li>
                ))}
                <li className="muted">Sample fees and timelines. Personalized items ship after design approval and production.</li>
              </ul>
            )}
          </div>
        </div>

        {related.length > 0 && (
          <section className="section-sm">
            <h2 className="h-serif">You may also like</h2>
            <div className="bq-grid">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>
      <div className={`pd-sticky ${buyHidden ? 'show' : ''}`} aria-hidden={!buyHidden}>
        <div className="pd-sticky-info">
          <strong>{product.name}</strong>
          <span>{formatPeso(product.price * qty)}{qty > 1 ? ` · ${qty} pcs` : ''}</span>
        </div>
        <button className="btn btn-primary btn-sm" onClick={addToCart} disabled={product.stock === 'out'} tabIndex={buyHidden ? 0 : -1}>
          <ShoppingBag size={15} /> {product.stock === 'out' ? 'Sold out' : 'Add'}
        </button>
      </div>
    </div>
  );
}
