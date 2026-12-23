import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Menu, MessageCircle, Search, ShoppingBag, UserRound, X } from 'lucide-react';
import { useAuth } from '../store/auth';
import Logo from './Logo';
import { useCart } from '../context/CartContext';
import { useChat } from '../context/ChatContext';

export const NAV_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/shop', label: 'Shop' },
  { to: '/packages', label: 'Packages' },
  { to: '/about', label: 'About' },
  { to: '/faqs', label: 'FAQs' },
  { to: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const { count } = useCart();
  const { user, isAdmin } = useAuth();
  const { openChat } = useChat();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const [away, setAway] = useState(false);
  const searchRef = useRef(null);
  const navigate = useNavigate();
  const { pathname } = useLocation();

  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 8);
      // Phones: tuck the header away while scrolling down, bring it back on scroll up.
      if (Math.abs(y - lastY) > 6) {
        setAway(y > lastY && y > 140);
        lastY = y;
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.classList.toggle('no-scroll', menuOpen);
    return () => document.body.classList.remove('no-scroll');
  }, [menuOpen]);

  useEffect(() => {
    if (searchOpen) searchRef.current?.focus();
  }, [searchOpen]);

  const submitSearch = (e) => {
    e.preventDefault();
    const q = query.trim();
    navigate(q ? `/shop?q=${encodeURIComponent(q)}` : '/shop');
    setSearchOpen(false);
    setQuery('');
  };

  return (
    <header className={`navbar ${scrolled ? 'is-scrolled' : ''} ${away && !menuOpen && !searchOpen ? 'is-away' : ''}`}>
      <div className="container nav-inner">
        <button className="icon-btn nav-burger" onClick={() => setMenuOpen(true)} aria-label="Open menu">
          <Menu size={22} />
        </button>

        <Logo />

        <nav className="nav-links" aria-label="Main">
          {NAV_LINKS.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end}>
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="nav-actions">
          <button
            className="icon-btn"
            onClick={() => setSearchOpen((s) => !s)}
            aria-label="Search products"
            aria-expanded={searchOpen}
          >
            {searchOpen ? <X size={20} /> : <Search size={20} />}
          </button>
          <Link
            to={user ? (isAdmin ? '/admin' : '/account') : '/login'}
            className={`icon-btn account-btn ${user ? 'signed-in' : ''}`}
            aria-label={user ? (isAdmin ? 'Admin dashboard' : 'My account') : 'Log in'}
            title={user ? (isAdmin ? 'Admin dashboard' : `Signed in as ${user.name}`) : 'Log in / Sign up'}
          >
            {isAdmin ? <LayoutDashboard size={20} /> : <UserRound size={20} />}
          </Link>
          <Link to="/cart" className="icon-btn cart-btn" aria-label={`Cart, ${count} items`}>
            <ShoppingBag size={20} />
            {count > 0 && <span key={count} className="badge">{count > 99 ? '99+' : count}</span>}
          </Link>
        </div>
      </div>

      {searchOpen && (
        <div className="nav-search">
          <form className="container" onSubmit={submitSearch} role="search">
            <Search size={18} />
            <input
              ref={searchRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search invitations, souvenirs, signage…"
              aria-label="Search products"
              onKeyDown={(e) => e.key === 'Escape' && setSearchOpen(false)}
            />
            <button type="submit" className="btn btn-primary btn-sm">Search</button>
          </form>
        </div>
      )}

      {/* Rendered into <body> so the header's backdrop-filter can't trap the fixed drawer. */}
      {createPortal(
      <>
      <div className={`drawer-overlay ${menuOpen ? 'open' : ''}`} onClick={() => setMenuOpen(false)} />
      <aside className={`drawer ${menuOpen ? 'open' : ''}`} aria-hidden={!menuOpen}>
        <div className="drawer-head">
          <Logo onClick={() => setMenuOpen(false)} />
          <button className="icon-btn" onClick={() => setMenuOpen(false)} aria-label="Close menu">
            <X size={22} />
          </button>
        </div>
        {isAdmin && (
          <Link to="/admin" className="drawer-admin" onClick={() => setMenuOpen(false)}>
            <LayoutDashboard size={18} />
            <span><strong>Admin dashboard</strong><small>Orders, messages, products</small></span>
          </Link>
        )}
        <nav className="drawer-links" aria-label="Mobile">
          {NAV_LINKS.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end}>
              {l.label}
            </NavLink>
          ))}
          <NavLink to="/cart">Cart {count > 0 && `(${count})`}</NavLink>
          {user ? (
            !isAdmin && <NavLink to="/account">My account</NavLink>
          ) : (
            <NavLink to="/login">Log in / Sign up</NavLink>
          )}
        </nav>
        <button
          className="btn btn-outline btn-block"
          onClick={() => {
            setMenuOpen(false);
            openChat();
          }}
        >
          <MessageCircle size={18} /> Chat with Us
        </button>
        <p className="drawer-note">Made by hand in Cainta, Rizal</p>
      </aside>
      </>,
      document.body,
      )}
    </header>
  );
}
