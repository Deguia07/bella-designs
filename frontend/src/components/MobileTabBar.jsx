import { NavLink } from 'react-router-dom';
import { Gift, Home, MessageCircle, ShoppingBag, Store } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useChat } from '../context/ChatContext';

// Bottom navigation shown on phones only (see .tabbar in global.css).
export default function MobileTabBar() {
  const { count } = useCart();
  const { openChat } = useChat();
  return (
    <nav className="tabbar" aria-label="Quick navigation">
      <NavLink to="/" end><Home size={20} /><span>Home</span></NavLink>
      <NavLink to="/shop"><Store size={20} /><span>Shop</span></NavLink>
      <NavLink to="/packages"><Gift size={20} /><span>Packages</span></NavLink>
      <NavLink to="/cart" className="tab-cart">
        <ShoppingBag size={20} />
        {count > 0 && <i key={count} className="tab-badge">{count > 99 ? '99+' : count}</i>}
        <span>Cart</span>
      </NavLink>
      <button onClick={() => openChat()}><MessageCircle size={20} /><span>Chat</span></button>
    </nav>
  );
}
