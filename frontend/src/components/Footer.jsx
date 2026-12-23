import { Link } from 'react-router-dom';
import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import Logo from './Logo';
import { FacebookIcon, InstagramIcon, MessengerIcon, ShopBagIcon } from './SocialIcons';
import { categories } from '../data/products';
import { site } from '../data/site';
import { useChat } from '../context/ChatContext';

export default function Footer() {
  const { openChat } = useChat();
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <Logo light className="logo-footer" />
          <p>
            Wedding items, accessories and keepsakes, thoughtfully designed to make every detail of your celebration
            feel personal.
          </p>
          <div className="socials">
            <a href={site.facebook} target="_blank" rel="noreferrer" aria-label="Bella Designs on Facebook">
              <FacebookIcon />
            </a>
            <a href={site.messenger} target="_blank" rel="noreferrer" aria-label="Message Bella Designs on Messenger">
              <MessengerIcon />
            </a>
            <a href={site.shopee} target="_blank" rel="noreferrer" aria-label="Bella Designs on Shopee">
              <ShopBagIcon />
            </a>
            {site.instagram && (
              <a href={site.instagram} target="_blank" rel="noreferrer" aria-label="Bella Designs on Instagram">
                <InstagramIcon />
              </a>
            )}
          </div>
        </div>

        <div>
          <h4>Shop</h4>
          <ul>
            {categories.map((c) => (
              <li key={c.id}>
                <Link to={`/shop?category=${c.id}`}>{c.name}</Link>
              </li>
            ))}
            <li>
              <Link to="/packages">Wedding Packages</Link>
            </li>
          </ul>
        </div>

        <div>
          <h4>Help</h4>
          <ul>
            <li><Link to="/faqs">FAQs</Link></li>
            <li><Link to="/cart">Your Cart</Link></li>
            <li><Link to="/about">About Us</Link></li>
            <li><Link to="/contact">Contact</Link></li>
            <li>
              <button className="link-btn" onClick={() => openChat()}>
                <MessageCircle size={14} /> Chat with Us
              </button>
            </li>
          </ul>
        </div>

        <div>
          <h4>Contact</h4>
          <ul className="footer-contact">
            <li><Phone size={14} /> <a href={`tel:${site.phoneIntl}`}>{site.phone}</a></li>
            <li><Mail size={14} /> <a href={`mailto:${site.email}`}>{site.email}</a></li>
            <li><MessengerIcon size={14} /> <a href={site.messenger} target="_blank" rel="noreferrer">Messenger: Bella Designs</a></li>
            <li><MapPin size={14} /> {site.location}</li>
          </ul>
        </div>
      </div>
      <div className="footer-bottom">
        <div className="container">
          <span>© {new Date().getFullYear()} Bella Designs. All rights reserved.</span>
          <span>Website prototype. Prices, packages and policies shown are samples.</span>
        </div>
      </div>
    </footer>
  );
}
