import { useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Banknote, Building2, Info, Loader2, Lock, ShoppingBag, Smartphone } from 'lucide-react';
import ProductArt from '../components/ProductArt';
import { COD_LIMIT, couriers, payments, provinces } from '../data/checkout';
import { formatPeso, makeOrderNumber, optionsText } from '../utils/format';
import { useCart } from '../context/CartContext';
import { useAuth } from '../store/auth';
import { addOrder } from '../store/orders';

const PAY_ICONS = { gcash: Smartphone, bank: Building2, cod: Banknote };

const EMPTY = { name: '', phone: '', email: '', address: '', city: '', province: '', postal: '', notes: '' };

const validate = (f, courier, payment, total) => {
  const e = {};
  if (f.name.trim().length < 2) e.name = 'Please enter your full name.';
  if (!/^(09|\+639)\d{9}$/.test(f.phone.replace(/[\s-]/g, ''))) e.phone = 'Enter a valid PH mobile number (e.g. 0917 123 4567).';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim())) e.email = 'Enter a valid email address.';
  if (courier?.id !== 'pickup') {
    if (f.address.trim().length < 8) e.address = 'Please enter your complete delivery address.';
    if (!f.city.trim()) e.city = 'City / municipality is required.';
    if (!f.province) e.province = 'Please select a province.';
    if (!/^\d{4}$/.test(f.postal.trim())) e.postal = 'Postal code must be 4 digits.';
  }
  if (!courier) e.courier = 'Please choose a courier.';
  else if (courier.metroOnly && f.province && f.province !== 'Metro Manila')
    e.courier = `${courier.name} same-day delivery is available within Metro Manila only.`;
  if (!payment) e.payment = 'Please choose a payment method.';
  else if (payment.id === 'cod' && total > COD_LIMIT) e.payment = `Cash on Delivery is available for orders up to ${formatPeso(COD_LIMIT)}.`;
  return e;
};

export default function Checkout() {
  const { items, count, subtotal, clearCart } = useCart();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [form, setForm] = useState(() => (user ? { ...EMPTY, name: user.name, email: user.email, phone: user.phone || '' } : EMPTY));
  const [courierId, setCourierId] = useState('jnt');
  const [paymentId, setPaymentId] = useState('gcash');
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [placing, setPlacing] = useState(false);
  const formRef = useRef(null);

  const courier = couriers.find((c) => c.id === courierId);
  const payment = payments.find((p) => p.id === paymentId);
  const shipping = courier?.fee ?? 0;
  const total = subtotal + shipping;
  const isPickup = courierId === 'pickup';

  const liveErrors = useMemo(
    () => (submitted ? validate(form, courier, payment, total) : {}),
    [submitted, form, courier, payment, total],
  );
  const shownErrors = submitted ? liveErrors : errors;

  if (!items.length) {
    return (
      <div className="page">
        <div className="container">
          <div className="empty-state lg">
            <ShoppingBag size={44} strokeWidth={1.1} />
            <h1 className="h-serif">Nothing to check out yet</h1>
            <p>Your cart is empty. Add a few items first.</p>
            <Link to="/shop" className="btn btn-primary">Go to Shop</Link>
          </div>
        </div>
      </div>
    );
  }

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const placeOrder = (e) => {
    e.preventDefault();
    const errs = validate(form, courier, payment, total);
    setSubmitted(true);
    setErrors(errs);
    if (Object.keys(errs).length) {
      const first = formRef.current?.querySelector('[aria-invalid="true"], .error-block');
      first?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      first?.focus?.({ preventScroll: true });
      return;
    }
    setPlacing(true);
    // Simulated processing; no data leaves the browser.
    setTimeout(() => {
      const order = {
        number: makeOrderNumber(),
        date: new Date().toISOString(),
        userId: user?.id || null,
        customer: { ...form, email: form.email.trim(), name: form.name.trim() },
        items,
        courier,
        payment,
        subtotal,
        shipping,
        total,
      };
      addOrder(order);
      localStorage.setItem('bela-last-order', JSON.stringify(order));
      clearCart();
      navigate('/order-confirmation', { state: { order } });
    }, 1300);
  };

  const field = (key, label, { className = '', ...props } = {}) => (
    <label className={`field ${className} ${shownErrors[key] ? 'has-error' : ''}`}>
      <span>{label} <b aria-hidden="true">*</b></span>
      <input
        value={form[key]}
        onChange={set(key)}
        aria-invalid={!!shownErrors[key]}
        aria-describedby={shownErrors[key] ? `err-${key}` : undefined}
        {...props}
      />
      {shownErrors[key] && <small className="error" id={`err-${key}`}>{shownErrors[key]}</small>}
    </label>
  );

  return (
    <div className="page">
      <div className="container">
        <Link to="/cart" className="back-link"><ArrowLeft size={16} /> Back to cart</Link>
        <h1 className="page-title">Checkout</h1>
        <div className="prototype-note">
          <Info size={16} /> Sample checkout: no payment is processed and no order is sent.
        </div>
        {user ? (
          <p className="checkout-account">Signed in as <strong>{user.name}</strong>. You can follow this order in <Link to="/account">My Account</Link>.</p>
        ) : (
          <p className="checkout-account">Checking out as a guest. <Link to="/login?next=/checkout">Log in</Link> or <Link to="/signup?next=/checkout">create an account</Link> to track your order.</p>
        )}

        <form className="checkout-layout" onSubmit={placeOrder} noValidate ref={formRef}>
          <div className="checkout-main">
            <section className="panel">
              <h2><span className="step">1</span> Customer Information</h2>
              <div className="form-grid">
                {field('name', 'Full name', { autoComplete: 'name', placeholder: 'Juan Dela Cruz', className: 'span-2' })}
                {field('phone', 'Contact number', { type: 'tel', autoComplete: 'tel', placeholder: '0917 123 4567', inputMode: 'tel' })}
                {field('email', 'Email address', { type: 'email', autoComplete: 'email', placeholder: 'you@email.com' })}
              </div>
            </section>

            <section className="panel">
              <h2><span className="step">2</span> Courier</h2>
              <div className={`option-grid ${shownErrors.courier ? 'error-block' : ''}`} role="radiogroup" aria-label="Courier">
                {couriers.map((c) => (
                  <label key={c.id} className={`option-card ${courierId === c.id ? 'selected' : ''}`}>
                    <input type="radio" name="courier" value={c.id} checked={courierId === c.id} onChange={() => setCourierId(c.id)} />
                    <span className="radio" aria-hidden="true" />
                    <span className="option-text">
                      <strong>{c.name}</strong>
                      <small>{c.eta} · {c.note}</small>
                    </span>
                    <span className="option-price">{c.fee ? formatPeso(c.fee) : 'Free'}</span>
                  </label>
                ))}
              </div>
              {shownErrors.courier && <small className="error">{shownErrors.courier}</small>}
            </section>

            <section className="panel">
              <h2><span className="step">3</span> {isPickup ? 'Pickup Details' : 'Delivery Information'}</h2>
              {isPickup ? (
                <p className="muted">
                  You chose studio pickup. Bella Designs will message you to schedule a pickup appointment once your
                  order is ready (sample process).
                </p>
              ) : (
                <div className="form-grid">
                  {field('address', 'Complete delivery address', { autoComplete: 'street-address', placeholder: 'House no., street, barangay', className: 'span-2' })}
                  {field('city', 'City / Municipality', { autoComplete: 'address-level2', placeholder: 'e.g. Quezon City' })}
                  <label className={`field ${shownErrors.province ? 'has-error' : ''}`}>
                    <span>Province <b aria-hidden="true">*</b></span>
                    <select value={form.province} onChange={set('province')} aria-invalid={!!shownErrors.province}>
                      <option value="">Select province</option>
                      {provinces.map((p) => <option key={p}>{p}</option>)}
                    </select>
                    {shownErrors.province && <small className="error">{shownErrors.province}</small>}
                  </label>
                  {field('postal', 'Postal code', { autoComplete: 'postal-code', placeholder: '1100', inputMode: 'numeric', maxLength: 4 })}
                </div>
              )}
              <label className="field mt">
                <span>Order notes <small>(optional)</small></span>
                <textarea rows={2} value={form.notes} onChange={set('notes')} placeholder="Delivery instructions, landmark, or personalization notes" maxLength={300} />
              </label>
            </section>

            <section className="panel">
              <h2><span className="step">4</span> Payment Method</h2>
              <div className={`option-grid ${shownErrors.payment ? 'error-block' : ''}`} role="radiogroup" aria-label="Payment method">
                {payments.map((p) => {
                  const Icon = PAY_ICONS[p.id];
                  const disabled = p.id === 'cod' && total > COD_LIMIT;
                  return (
                    <label key={p.id} className={`option-card ${paymentId === p.id ? 'selected' : ''} ${disabled ? 'disabled' : ''}`}>
                      <input type="radio" name="payment" value={p.id} checked={paymentId === p.id} onChange={() => setPaymentId(p.id)} disabled={disabled} />
                      <span className="radio" aria-hidden="true" />
                      <Icon size={20} strokeWidth={1.4} className="option-icon" />
                      <span className="option-text">
                        <strong>{p.name}</strong>
                        <small>{disabled ? `Not available for orders above ${formatPeso(COD_LIMIT)}` : p.note}</small>
                      </span>
                    </label>
                  );
                })}
              </div>
              {shownErrors.payment && <small className="error">{shownErrors.payment}</small>}
            </section>
          </div>

          <aside className="summary checkout-summary">
            <h2>Order Summary</h2>
            <ul className="summary-items">
              {items.map((i) => (
                <li key={i.key}>
                  <span className="summary-thumb">
                    <ProductArt art={i.art} name={i.name} image={i.image} size="xs" />
                    <span className="qty-badge">{i.qty}</span>
                  </span>
                  <span className="summary-name">
                    <strong>{i.name}</strong>
                    {optionsText(i.options) && <small>{optionsText(i.options)}</small>}
                    <small>{i.qty} × {formatPeso(i.price)}</small>
                  </span>
                  <span>{formatPeso(i.qty * i.price)}</span>
                </li>
              ))}
            </ul>
            <dl>
              <div><dt>Subtotal ({count} items)</dt><dd>{formatPeso(subtotal)}</dd></div>
              <div><dt>Shipping<small>{courier?.name} · {courier?.eta}</small></dt><dd>{shipping ? formatPeso(shipping) : 'Free'}</dd></div>
              <div className="total"><dt>Total</dt><dd>{formatPeso(total)}</dd></div>
            </dl>
            <p className="summary-pay">Payment: <strong>{payment?.name}</strong></p>
            <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={placing}>
              {placing ? <><Loader2 size={18} className="spin" /> Placing order…</> : <><Lock size={16} /> Place Order</>}
            </button>
            {Object.keys(shownErrors).length > 0 && (
              <p className="error center" role="alert">Please review the highlighted fields.</p>
            )}
          </aside>
        </form>
      </div>
    </div>
  );
}
