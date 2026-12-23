import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, MessageCircle, ShoppingBag } from 'lucide-react';
import CartItem from '../components/CartItem';
import { DEFAULT_COURIER } from '../data/checkout';
import { formatPeso } from '../utils/format';
import { useCart } from '../context/CartContext';
import { useChat } from '../context/ChatContext';

export default function Cart() {
  const { items, count, subtotal, clearCart } = useCart();
  const { openChat } = useChat();
  const navigate = useNavigate();
  const shipping = items.length ? DEFAULT_COURIER.fee : 0;

  if (!items.length) {
    return (
      <div className="page">
        <div className="container">
          <div className="empty-state lg">
            <ShoppingBag size={44} strokeWidth={1.1} />
            <h1 className="h-serif">Your cart is empty</h1>
            <p>Find something lovely for your special day.</p>
            <div className="row-gap">
              <Link to="/shop" className="btn btn-primary">Shop Products</Link>
              <Link to="/packages" className="btn btn-outline">View Packages</Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="container">
        <h1 className="page-title">Your Cart ({count})</h1>
        <div className="cart-layout">
          <div className="cart-list">
            {items.map((item) => (
              <CartItem key={item.key} item={item} />
            ))}
            <div className="cart-list-foot">
              <Link to="/shop" className="text-link">← Continue Shopping</Link>
              <button
                className="text-link danger"
                onClick={() => window.confirm('Remove all items from your cart?') && clearCart()}
              >
                Clear cart
              </button>
            </div>
          </div>

          <aside className="summary">
            <h2>Order Summary</h2>
            <dl>
              <div><dt>Subtotal ({count} items)</dt><dd>{formatPeso(subtotal)}</dd></div>
              <div>
                <dt>Estimated shipping<small>via {DEFAULT_COURIER.name}; choose your courier at checkout</small></dt>
                <dd>{formatPeso(shipping)}</dd>
              </div>
              <div className="total"><dt>Estimated total</dt><dd>{formatPeso(subtotal + shipping)}</dd></div>
            </dl>
            <button className="btn btn-primary btn-block" onClick={() => navigate('/checkout')}>
              Proceed to Checkout <ArrowRight size={16} />
            </button>
            <Link to="/shop" className="btn btn-outline btn-block">Continue Shopping</Link>
            <button className="summary-help" onClick={() => openChat()}>
              <MessageCircle size={16} /> Questions about your order? Chat with us
            </button>
          </aside>
        </div>
      </div>
    </div>
  );
}
