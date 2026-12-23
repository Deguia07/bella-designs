import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ChatWidget from './components/ChatWidget';
import ScrollToTop from './components/ScrollToTop';
import MobileTabBar from './components/MobileTabBar';
import useReveal from './components/useReveal';
import Home from './pages/Home';
import Shop from './pages/Shop';
import ProductDetails from './pages/ProductDetails';
import Packages from './pages/Packages';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import OrderConfirmation from './pages/OrderConfirmation';
import About from './pages/About';
import FAQs from './pages/FAQs';
import Contact from './pages/Contact';
import Auth from './pages/Auth';
import Account from './pages/Account';
import NotFound from './pages/NotFound';
import AdminLayout from './pages/admin/AdminLayout';
import Overview from './pages/admin/Overview';
import Orders from './pages/admin/Orders';
import Messages from './pages/admin/Messages';
import Catalog from './pages/admin/Catalog';
import { Customers, Inquiries, SettingsPage } from './pages/admin/AdminMisc';
import { ensureSeedUsers } from './store/auth';
import { ensureSeedOrders } from './store/orders';
import { ensureSeedConvos } from './store/chat';

function Site() {
  const { pathname } = useLocation();
  useReveal(pathname);
  return (
    <>
      <div className="proto-banner">Website prototype · Sample products, prices & policies</div>
      <Navbar />
      <main key={pathname} className="page-enter">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/product/:slug" element={<ProductDetails />} />
          <Route path="/packages" element={<Packages />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/order-confirmation" element={<OrderConfirmation />} />
          <Route path="/about" element={<About />} />
          <Route path="/faqs" element={<FAQs />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/login" element={<Auth mode="login" />} />
          <Route path="/signup" element={<Auth mode="signup" />} />
          <Route path="/account" element={<Account />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
      <ChatWidget />
      <MobileTabBar />
    </>
  );
}

export default function App() {
  useEffect(() => {
    ensureSeedUsers();
    ensureSeedOrders();
    ensureSeedConvos();
  }, []);

  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Overview />} />
          <Route path="orders" element={<Orders />} />
          <Route path="messages" element={<Messages />} />
          <Route path="catalog" element={<Catalog />} />
          <Route path="customers" element={<Customers />} />
          <Route path="inquiries" element={<Inquiries />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
        <Route path="/*" element={<Site />} />
      </Routes>
    </>
  );
}
