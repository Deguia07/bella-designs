import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, MessageCircle, ArrowRight } from 'lucide-react';
import QuickView from './QuickView';
import { useChat } from '../context/ChatContext';
import ProductArt from './ProductArt';
import { formatPeso, productToCartItem } from '../utils/format';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';

/* Boutique-style product card: tinted square photo, centered serif title,
   price, full-width outlined "Add to cart" and an inquiry link. */
export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const toast = useToast();
  const { openChat } = useChat();
  const [quick, setQuick] = useState(false);
  const closeQuick = useCallback(() => setQuick(false), []);

  const add = () => {
    addItem(productToCartItem(product), 1);
    toast(`${product.name} added to cart`, { to: '/cart', label: 'View cart' });
  };

  return (
    <article className="bq-card">
      <Link to={`/product/${product.slug}`} className="bq-media" aria-label={`View ${product.name}`}>
        <ProductArt art={product.art} name={product.name} image={product.image} />
        {product.stock === 'out' ? (
          <span className="bq-badge out">Sold out</span>
        ) : product.stock === 'low' ? (
          <span className="bq-badge low">Few left</span>
        ) : (
          product.bestSeller && <span className="bq-badge">Best Seller</span>
        )}
      </Link>
      <button className="bq-quick" onClick={() => setQuick(true)} aria-label={`Quick view: ${product.name}`}>
        <Eye size={16} /> <span>Quick view</span>
      </button>
      <div className="bq-body">
        <h3>
          <Link to={`/product/${product.slug}`}>{product.name}</Link>
        </h3>
        <p className="bq-price">
          {formatPeso(product.price)} <small>{product.unit}</small>
        </p>
        <button className="bq-add" onClick={add} disabled={product.stock === 'out'}>
          {product.stock === 'out' ? 'Sold out' : 'Add to cart'}
        </button>
        <div className="bq-links">
          <Link to={`/product/${product.slug}`} className="bq-details">
            View details <ArrowRight size={13} />
          </Link>
          <button
            className="bq-inquire"
            onClick={() => openChat({ product, draft: `Hi! I'd like to ask about the ${product.name}. ` })}
            aria-label={`Inquire about ${product.name}`}
          >
            <MessageCircle size={13} /> Inquire
          </button>
        </div>
      </div>
      {quick && <QuickView product={product} onClose={closeQuick} />}
    </article>
  );
}
