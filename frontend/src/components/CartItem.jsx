import { Link } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import ProductArt from './ProductArt';
import QuantitySelector from './QuantitySelector';
import { formatPeso, optionsText } from '../utils/format';
import { useCart } from '../context/CartContext';

export default function CartItem({ item }) {
  const { updateQty, removeItem } = useCart();
  const href = item.type === 'package' ? '/packages' : `/product/${item.slug}`;
  return (
    <div className="cart-item">
      <Link to={href} className="cart-thumb">
        <ProductArt art={item.art} name={item.name} image={item.image} size="sm" />
      </Link>
      <div className="cart-info">
        <div className="cart-info-top">
          <div>
            {item.type === 'package' && <span className="pill pill-sm">Package</span>}
            <h3>
              <Link to={href}>{item.name}</Link>
            </h3>
            {optionsText(item.options) && <p className="cart-options">{optionsText(item.options)}</p>}
            <p className="cart-unit">
              {formatPeso(item.price)} <small>{item.unit}</small>
            </p>
          </div>
          <button className="icon-btn cart-remove" onClick={() => removeItem(item.key)} aria-label={`Remove ${item.name}`}>
            <Trash2 size={18} />
          </button>
        </div>
        <div className="cart-info-bottom">
          <QuantitySelector value={item.qty} onChange={(q) => updateQty(item.key, q)} size="sm" />
          <strong>{formatPeso(item.price * item.qty)}</strong>
        </div>
      </div>
    </div>
  );
}
