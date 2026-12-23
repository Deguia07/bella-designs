import { useEffect } from 'react';
import { Link, Navigate, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  Boxes, ExternalLink, Inbox, LayoutDashboard, LogOut, MessagesSquare, Receipt, Settings, Users,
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

  return (
    <div className="admin">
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
