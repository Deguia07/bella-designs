import { useEffect, useState } from 'react';
import { Link, Navigate, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  Boxes, ExternalLink, Menu, X, Inbox, LayoutDashboard, LogOut, MessagesSquare, Receipt, Settings, Users,
} from 'lucide-react';
import { useAuth } from '../../store/auth';
import { useConvos, useSettings } from '../../store/chat';
import { useOrders } from '../../store/orders';
import { KEYS, useTable } from '../../store/db';

const NO_INQ = [];

export default function AdminLayout() {
  const { user, isAdmin, logout } = useAuth();
  const convos = useConvos();
  const orders = useOrders();
  const inquiries = useTable(KEYS.inquiries, NO_INQ);
  const settings = useSettings();
  const { pathname } = useLocation();
  const [sheet, setSheet] = useState(false);
  useEffect(() => { setSheet(false); }, [pathname]);
  useEffect(() => {
    if (!sheet) return;
    const onKey = (e) => e.key === 'Escape' && setSheet(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [sheet]);

  useEffect(() => {
    document.body.classList.add('is-admin');
    return () => document.body.classList.remove('is-admin');
  }, []);
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);

  if (!user) return <Navigate to="/login?next=/admin" replace />;
  if (!isAdmin)
    return (
      <div className="admin-denied">
        <h1>Admins only</h1>
        <p>You’re signed in as {user.email}, which is a customer account.</p>
        <Link to="/" className="btn btn-primary">Back to the shop</Link>
      </div>
    );

  const unread = convos.filter((c) => c.unreadAdmin > 0 || c.needsHuman).length;
  const toHandle = orders.filter((o) => ['pending', 'confirmed', 'production'].includes(o.status)).length;
  const newInq = inquiries.filter((i) => !i.handled).length;

  const NAV = [
    { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/admin/orders', label: 'Orders', icon: Receipt, badge: toHandle },
    { to: '/admin/messages', label: 'Messages', icon: MessagesSquare, badge: unread, hot: unread > 0 },
    { to: '/admin/catalog', label: 'Products', icon: Boxes },
    { to: '/admin/customers', label: 'Customers', icon: Users },
    { to: '/admin/inquiries', label: 'Inquiries', icon: Inbox, badge: newInq },
    { to: '/admin/settings', label: 'Settings', icon: Settings },
  ];

  const current = [...NAV].reverse().find((n) => (n.end ? pathname === n.to : pathname.startsWith(n.to))) || NAV[0];
  const TABS = NAV.slice(0, 4);
  const moreBadge = NAV.slice(4).reduce((n, x) => n + (x.badge || 0), 0);
  const moreActive = !TABS.includes(current);

  return (
    <div className="admin">
      {/* phones: compact top bar + bottom tabs + "More" sheet */}
      <header className="admin-topbar">
        <Link to="/admin" className="admin-topbar-logo"><img src="/images/logo-light.png" alt="Bella Designs" /></Link>
        <strong>{current.label}</strong>
        <span className={`ai-dot ${settings.aiEnabled ? 'on' : ''}`} title={`${settings.aiName} ${settings.aiEnabled ? 'on' : 'off'}`}>
          <i /> AI {settings.aiEnabled ? 'on' : 'off'}
        </span>
      </header>
      <nav className="admin-tabbar" aria-label="Dashboard sections">
        {TABS.map(({ to, label, icon: Icon, end, badge, hot }) => (
          <NavLink key={to} to={to} end={end}>
            <span className="tab-ic"><Icon size={20} />{badge > 0 && <b className={hot ? 'hot' : ''}>{badge}</b>}</span>
            <span>{label}</span>
          </NavLink>
        ))}
        <button className={moreActive || sheet ? 'active' : ''} onClick={() => setSheet((v) => !v)} aria-expanded={sheet}>
          <span className="tab-ic">{sheet ? <X size={20} /> : <Menu size={20} />}{moreBadge > 0 && !sheet && <b>{moreBadge}</b>}</span>
          <span>More</span>
        </button>
      </nav>
      <div className={`admin-sheet-wrap ${sheet ? 'open' : ''}`} onClick={() => setSheet(false)} aria-hidden={!sheet}>
        <div className="admin-sheet" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="More">
          <span className="sheet-grip" />
          <div className="sheet-grid">
            {NAV.map(({ to, label, icon: Icon, end, badge }) => (
              <NavLink key={to} to={to} end={end} tabIndex={sheet ? 0 : -1}>
                <span className="tab-ic"><Icon size={20} />{badge > 0 && <b>{badge}</b>}</span>
                {label}
              </NavLink>
            ))}
          </div>
          <div className="sheet-foot">
            <div className={`ai-status ${settings.aiEnabled ? 'on' : ''}`}><i /> {settings.aiName} {settings.aiEnabled ? 'on' : 'off'}</div>
            <Link to="/" target="_blank" className="admin-ghost" tabIndex={sheet ? 0 : -1}><ExternalLink size={15} /> View website</Link>
            <button className="admin-ghost" onClick={logout} tabIndex={sheet ? 0 : -1}><LogOut size={15} /> Log out</button>
          </div>
        </div>
      </div>

      <aside className="admin-side">
        <Link to="/admin" className="admin-brand">
          <img src="/images/logo-light.png" alt="Bella Designs" />
          <span>Studio dashboard</span>
        </Link>
        <nav className="admin-nav">
          {NAV.map(({ to, label, icon: Icon, end, badge, hot }) => (
            <NavLink key={to} to={to} end={end}>
              <Icon size={18} /> <span>{label}</span>
              {badge > 0 && <b className={hot ? 'hot' : ''}>{badge}</b>}
            </NavLink>
          ))}
        </nav>
        <div className="admin-side-foot">
          <div className={`ai-status ${settings.aiEnabled ? 'on' : ''}`}>
            <i /> {settings.aiName} {settings.aiEnabled ? 'on' : 'off'}
          </div>
          <Link to="/" target="_blank" className="admin-ghost"><ExternalLink size={15} /> View website</Link>
          <button className="admin-ghost" onClick={logout}><LogOut size={15} /> Log out</button>
        </div>
      </aside>
      <main className="admin-main">
        <Outlet />
      </main>
    </div>
  );
}
