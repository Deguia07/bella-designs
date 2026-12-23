import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { ArrowRight, MessageCircle, ShoppingBag, Sparkles, X } from 'lucide-react';
import ProductArt from './ProductArt';
import { getCategory } from '../data/products';
import { formatPeso, productToCartItem } from '../utils/format';
import { useCart } from '../context/CartContext';
import { useChat } from '../context/ChatContext';
import { useToast } from '../context/ToastContext';
import { STOCK } from '../store/catalog';

/* Quick product preview opened from a product card. Rendered into <body> so
   the card's hover transform can't trap the fixed overlay. */
export default function QuickView({ product, onClose }) {
  const { addItem } = useCart();
  const { openChat } = useChat();
  const toast = useToast();
  const photos = product.images?.length ? product.images : [product.image || null];
  const [shown, setShown] = useState(0);
  const soldOut = product.stock === 'out';

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.classList.add('no-scroll');
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.classList.remove('no-scroll');
    };
  }, [onClose]);

  const add = () => {
    addItem(productToCartItem(product), 1);
    toast(`${product.name} added to cart`, { to: '/cart', label: 'View cart' });
    onClose();
  };

  return createPortal(
    <div className="qv-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="qv" role="dialog" aria-modal="true" aria-label={`Quick view: ${product.name}`}>
        <button className="qv-close icon-btn" onClick={onClose} aria-label="Close" autoFocus>
          <X size={20} />
        </button>
        <div className="qv-media">
          <div className="qv-photo">
            <ProductArt art={product.art} name={product.name} image={photos[shown]} />
          </div>
          {photos.length > 1 && (
            <div className="qv-thumbs">
              {photos.map((src, i) => (
                <button key={src || i} className={i === shown ? 'on' : ''} onClick={() => setShown(i)} aria-label={`Photo ${i + 1}`}>
                  <ProductArt art={product.art} name="" image={src} size="xs" />
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="qv-info">
          <p className="qv-cat">{getCategory(product.category)?.name}</p>
          <h2>{product.name}</h2>
          <p className="qv-price">
            {formatPeso(product.price)} <small>{product.unit}</small>
            <span className={`qv-stock s-${product.stock || 'available'}`}>{STOCK[product.stock || 'available']}</span>
          </p>
          {product.description && <p className="qv-desc">{product.description}</p>}
          {product.variations?.length > 0 && (
            <ul className="qv-vars">
              {product.variations.map((v) => (
                <li key={v.name}><Sparkles size={13} /> <b>{v.name}:</b> {v.options.join(', ')}</li>
              ))}
            </ul>
          )}
          <div className="qv-actions">
            <button className="btn btn-primary" onClick={add} disabled={soldOut}>
              <ShoppingBag size={16} /> {soldOut ? 'Sold out' : 'Add to cart'}
            </button>
            <Link to={`/product/${product.slug}`} className="btn btn-outline" onClick={onClose}>
              View full details <ArrowRight size={15} />
            </Link>
          </div>
          <p className="qv-note">
            Adds the first option of each choice. Pick colors and lettering on the full details page.
          </p>
          <button
            className="qv-chat"
            onClick={() => {
              onClose();
              openChat({ product, draft: `Hi! I'd like to ask about the ${product.name}. ` });
            }}
          >
            <MessageCircle size={14} /> Ask about this item
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
