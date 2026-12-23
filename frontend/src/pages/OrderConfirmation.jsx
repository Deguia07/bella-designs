import { Link, useLocation } from 'react-router-dom';
import { CircleCheck, Copy, MessageCircle, Printer } from 'lucide-react';
import ProductArt from '../components/ProductArt';
import { usePrintOrder } from '../components/OrderSlip';
import { formatPeso, optionsText } from '../utils/format';
import { useChat } from '../context/ChatContext';
import { useToast } from '../context/ToastContext';

const NEXT_STEPS = {
  gcash: 'Bella Designs will send GCash payment details. Send a screenshot of your payment with your order number to confirm.',
  bank: 'Bella Designs will send bank account details. Send a photo of your deposit slip or transfer receipt with your order number.',
  cod: 'Prepare the exact amount for the courier upon delivery. We will confirm your design details before production.',
};

export default function OrderConfirmation() {
  const { state } = useLocation();
  const { openChat } = useChat();
  const toast = useToast();
  const [printOrder, printPortal] = usePrintOrder();
  let order = state?.order;
  if (!order) {
    try {
      order = JSON.parse(localStorage.getItem('bela-last-order'));
    } catch {
      order = null;
    }
  }

  if (!order) {
    return (
      <div className="page">
        <div className="container">
          <div className="empty-state lg">
            <h1 className="h-serif">No recent order</h1>
            <p>Once you place an order, its confirmation will appear here.</p>
            <Link to="/shop" className="btn btn-primary">Start Shopping</Link>
          </div>
        </div>
      </div>
    );
  }

  const { customer, courier, payment } = order;
  const placed = new Date(order.date).toLocaleString('en-PH', { dateStyle: 'long', timeStyle: 'short' });

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(order.number);
      toast('Order number copied');
    } catch {
      toast(`Order number: ${order.number}`);
    }
  };

  return (
    <div className="page">
      <div className="container narrow">
        <div className="confirm-hero">
          <CircleCheck size={56} strokeWidth={1.2} />
          <span className="eyebrow">Sample order confirmation</span>
          <h1>Thank you, {customer.name.split(' ')[0]}!</h1>
          <p>Your order has been received. This is a simulated confirmation: no payment was processed.</p>
          <div className="order-number">
            <span>Order number</span>
            <strong>{order.number}</strong>
            <button className="icon-btn" onClick={copy} aria-label="Copy order number"><Copy size={16} /></button>
          </div>
          <small className="muted">Placed {placed}</small>
        </div>

        <div className="confirm-grid">
          <section className="panel">
            <h2>Items Ordered</h2>
            <ul className="summary-items">
              {order.items.map((i) => (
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
            <dl className="totals">
              <div><dt>Subtotal</dt><dd>{formatPeso(order.subtotal)}</dd></div>
              <div><dt>Shipping ({courier.name})</dt><dd>{order.shipping ? formatPeso(order.shipping) : 'Free'}</dd></div>
              <div className="total"><dt>Total</dt><dd>{formatPeso(order.total)}</dd></div>
            </dl>
          </section>

          <section className="panel confirm-details">
            <div>
              <h3>Courier</h3>
              <p><strong>{courier.name}</strong><br />Estimated: {courier.eta}</p>
            </div>
            <div>
              <h3>Payment</h3>
              <p><strong>{payment.name}</strong></p>
            </div>
            <div>
              <h3>{courier.id === 'pickup' ? 'Pickup' : 'Deliver to'}</h3>
              <p>
                {customer.name}<br />
                {courier.id === 'pickup' ? (
                  'Studio pickup, schedule to be arranged'
                ) : (
                  <>{customer.address}<br />{customer.city}, {customer.province} {customer.postal}</>
                )}
                <br />{customer.phone} · {customer.email}
              </p>
            </div>
            <div className="next-steps">
              <h3>What happens next</h3>
              <p>{NEXT_STEPS[payment.id]}</p>
              <p className="muted">Sample process for demonstration only.</p>
            </div>
          </section>
        </div>

        <div className="confirm-actions">
          <Link to="/shop" className="btn btn-primary">Continue Shopping</Link>
          <button className="btn btn-outline" onClick={() => openChat({ draft: `Hi! I have a question about my order ${order.number}.` })}>
            <MessageCircle size={16} /> Message Us About This Order
          </button>
          <button className="btn btn-light" onClick={() => printOrder({ status: 'pending', paymentStatus: 'unpaid', ...order }, 'receipt')}>
            <Printer size={16} /> Print receipt
          </button>
        </div>
        {printPortal}
      </div>
    </div>
  );
}
