import { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { site } from '../data/site';
import { formatPeso, optionsText } from '../utils/format';

const PAY = { unpaid: 'Unpaid', paid: 'Paid', refunded: 'Refunded' };
const STATUS = {
  pending: 'Order placed', confirmed: 'Confirmed', production: 'In production',
  shipped: 'Shipped', delivered: 'Completed', cancelled: 'Cancelled',
};
const fmt = (iso) => new Date(iso).toLocaleString('en-PH', { year: 'numeric', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' });

/*
  Printable order slip (A4 / Letter). Rendered into <body> only while printing,
  so the printout contains just the slip — no dashboard, navigation or buttons.
  variant: 'packing' (admin, with check boxes + notes) or 'receipt' (customer).
*/
export function OrderSlip({ order, variant = 'packing' }) {
  const c = order.customer || {};
  const pickup = order.courier?.id === 'pickup';
  const pieces = order.items.reduce((n, it) => n + it.qty, 0);
  return (
    <article className="slip">
      <header className="slip-head">
        <div>
          <img src="/images/logo.png" alt="Bella Designs" className="slip-logo" />
          <p className="slip-biz">{site.location}<br />{site.phone} · {site.email}</p>
        </div>
        <div className="slip-title">
          <h1>{variant === 'packing' ? 'Packing Slip' : 'Order Receipt'}</h1>
          <dl>
            <dt>Order no.</dt><dd><strong>{order.number}</strong></dd>
            <dt>Date</dt><dd>{fmt(order.date)}</dd>
            <dt>Status</dt><dd>{STATUS[order.status] || 'Order placed'}</dd>
            <dt>Payment</dt><dd>{order.payment?.name} · {PAY[order.paymentStatus] || 'Unpaid'}</dd>
          </dl>
        </div>
      </header>

      <section className="slip-parties">
        <div>
          <h2>Customer</h2>
          <p><strong>{c.name}</strong><br />{c.phone}<br />{c.email}</p>
        </div>
        <div>
          <h2>{pickup ? 'Pickup' : 'Ship to'}</h2>
          {pickup ? (
            <p>Studio pickup, {site.location}<br />By appointment</p>
          ) : (
            <p>{c.name}<br />{c.address}<br />{c.city}, {c.province} {c.postal}</p>
          )}
        </div>
        <div>
          <h2>Delivery</h2>
          <p>{order.courier?.name}{order.courier?.eta ? <><br />{order.courier.eta}</> : null}
            {order.tracking ? <><br />Tracking: <strong>{order.tracking}</strong></> : null}</p>
        </div>
      </section>

      <table className="slip-items">
        <thead>
          <tr>
            {variant === 'packing' && <th className="chk">✓</th>}
            <th>Item</th>
            <th className="num">Qty</th>
            <th className="num">Unit price</th>
            <th className="num">Amount</th>
          </tr>
        </thead>
        <tbody>
          {order.items.map((it) => (
            <tr key={it.key || it.id}>
              {variant === 'packing' && <td className="chk"><span className="box" /></td>}
              <td>
                <strong>{it.name}</strong>
                {optionsText(it.options) && <small>{optionsText(it.options)}</small>}
              </td>
              <td className="num">{it.qty}</td>
              <td className="num">{formatPeso(it.price)}</td>
              <td className="num">{formatPeso(it.price * it.qty)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="slip-bottom">
        <div className="slip-notes">
          {c.notes && <><h2>Customer note</h2><p>“{c.notes}”</p></>}
          {variant === 'packing' && (
            <>
              <h2>Packed by</h2>
              <p className="slip-line" />
              <h2>Checked by</h2>
              <p className="slip-line" />
            </>
          )}
        </div>
        <dl className="slip-totals">
          <dt>Items ({pieces} pcs)</dt><dd>{formatPeso(order.subtotal)}</dd>
          <dt>Delivery</dt><dd>{formatPeso(order.shipping)}</dd>
          <dt className="grand">Total</dt><dd className="grand">{formatPeso(order.total)}</dd>
          {order.paymentStatus !== 'paid' && order.status !== 'cancelled' && (
            <><dt className="due">Amount due</dt><dd className="due">{formatPeso(order.total)}</dd></>
          )}
        </dl>
      </div>

      <footer className="slip-foot">
        <p className="slip-thanks">Thank you for choosing Bella Designs ♡</p>
        <p>Questions about this order? Message us on Facebook or email {site.email} with your order number.
          {order.sample ? ' · Sample order (prototype)' : ''}</p>
      </footer>
    </article>
  );
}

/** Hook: returns [print(order, variant), portal]. Render `portal` anywhere in the component. */
export function usePrintOrder() {
  const [job, setJob] = useState(null);

  useEffect(() => {
    if (!job) return undefined;
    document.body.classList.add('printing-slip');
    const done = () => {
      document.body.classList.remove('printing-slip');
      setJob(null);
    };
    window.addEventListener('afterprint', done);
    const t = setTimeout(() => window.print(), 120); // let the logo load first
    return () => {
      clearTimeout(t);
      window.removeEventListener('afterprint', done);
      document.body.classList.remove('printing-slip');
    };
  }, [job]);

  const print = useCallback((order, variant = 'packing') => setJob({ order, variant }), []);
  const portal = job
    ? createPortal(<div className="print-root"><OrderSlip order={job.order} variant={job.variant} /></div>, document.body)
    : null;
  return [print, portal];
}
