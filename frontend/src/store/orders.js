import { useMemo } from 'react';
import { products } from '../data/products';
import { couriers, payments } from '../data/checkout';
import { KEYS, read, useTable, write } from './db';

/*
  Orders placed at checkout + a handful of clearly-marked sample orders
  so the admin dashboard has something to show on first run.
*/

export const ORDER_STATUSES = [
  { id: 'pending', label: 'Order placed', hint: 'Waiting for payment or confirmation' },
  { id: 'confirmed', label: 'Confirmed', hint: 'Payment received / order accepted' },
  { id: 'production', label: 'In production', hint: 'Being printed, cut and assembled' },
  { id: 'shipped', label: 'Shipped', hint: 'Handed to the courier or ready for pickup' },
  { id: 'delivered', label: 'Completed', hint: 'Received by the customer' },
];
export const CANCELLED = { id: 'cancelled', label: 'Cancelled', hint: 'Order was cancelled' };
export const statusInfo = (id) => ORDER_STATUSES.find((s) => s.id === id) || (id === 'cancelled' ? CANCELLED : ORDER_STATUSES[0]);

export const PAYMENT_STATUSES = { unpaid: 'Unpaid', paid: 'Paid', refunded: 'Refunded' };

const NO_ORDERS = [];

const normalize = (o) => ({
  status: 'pending',
  paymentStatus: 'unpaid',
  history: [{ status: 'pending', at: o.date, note: 'Order placed on the website' }],
  notes: [],
  ...o,
});

/* ---------- sample orders (generated relative to today) ---------- */
function sampleOrders() {
  const pick = (slug) => products.find((p) => p.slug === slug);
  const item = (slug, qty, options = {}) => {
    const p = pick(slug);
    return { id: p.id, type: 'product', slug: p.slug, name: p.name, price: p.price, unit: p.unit, image: p.image, art: p.art, options, qty, key: `${p.id}:${qty}` };
  };
  const day = (n, h = 10) => {
    const d = new Date();
    d.setDate(d.getDate() - n);
    d.setHours(h, 15, 0, 0);
    return d.toISOString();
  };
  const people = [
    ['Maria Santos', 'maria@example.com', '0917 555 0123', 'Pasig City', 'Metro Manila', 'u-maria'],
    ['Andrea Reyes', 'andrea.r@example.com', '0918 222 4410', 'Antipolo City', 'Rizal'],
    ['Joanna & Paolo', 'jo.paolo@example.com', '0927 880 1122', 'Quezon City', 'Metro Manila'],
    ['Kristine Uy', 'kuy@example.com', '0995 321 7788', 'Cebu City', 'Cebu'],
    ['Camille Dizon', 'camz@example.com', '0906 111 9087', 'Cainta', 'Rizal'],
    ['Rica Mendoza', 'rica.m@example.com', '0919 404 5500', 'Bacoor', 'Cavite'],
    ['Liza Ocampo', 'liza.o@example.com', '0917 909 1234', 'Makati City', 'Metro Manila'],
  ];
  const specs = [
    [0, 'pending', 'unpaid', 'gcash', 'jnt', [item('wax-seal-wedding-invitation', 80, { 'Wax Seal Color': 'Gold', 'Card Shape': 'Arched' })]],
    [1, 'confirmed', 'paid', 'bank', 'lbc', [item('personalized-glass-tumbler', 120), item('gold-name-decals', 120)]],
    [2, 'production', 'paid', 'gcash', 'lalamove', [item('mirror-welcome-sign', 1), item('foil-name-cards', 100)]],
    [4, 'shipped', 'paid', 'gcash', 'jnt', [item('his-and-her-vow-books', 1), item('calligraphy-envelopes', 60)]],
    [6, 'delivered', 'paid', 'cod', 'flash', [item('personalized-room-spray', 50)]],
    [9, 'delivered', 'paid', 'bank', 'pickup', [item('personalized-gift-box', 8), item('personalized-clear-tote', 8)]],
    [12, 'cancelled', 'refunded', 'gcash', 'jnt', [item('personalized-iced-coffee-glass', 40)]],
  ];
  return specs.map(([ago, status, pay, payId, courierId, items], i) => {
    const [name, email, phone, city, province, userId] = people[i];
    const courier = couriers.find((c) => c.id === courierId);
    const payment = payments.find((p) => p.id === payId);
    const subtotal = items.reduce((s, it) => s + it.price * it.qty, 0);
    const d = day(ago, 9 + i);
    const order = {
      number: `BD-SAMPLE-${String(1001 + i)}`,
      sample: true,
      date: d,
      userId: userId || null,
      customer: { name, email, phone, address: '123 Sample St., Brgy. Sample', city, province, postal: '1900', notes: '' },
      items,
      courier,
      payment,
      subtotal,
      shipping: courier.fee,
      total: subtotal + courier.fee,
      status,
      paymentStatus: pay,
      tracking: status === 'shipped' || status === 'delivered' ? `JT${7700000000 + i * 1373}` : '',
      notes: [],
    };
    const flow = ORDER_STATUSES.map((s) => s.id);
    const upto = status === 'cancelled' ? 0 : flow.indexOf(status);
    order.history = flow.slice(0, upto + 1).map((s, k) => ({ status: s, at: day(Math.max(0, ago - k), 9 + i + k), note: statusInfo(s).hint }));
    if (status === 'cancelled') order.history.push({ status: 'cancelled', at: day(ago - 1, 14), note: 'Cancelled at customer’s request, payment refunded' });
    return order;
  });
}

export function ensureSeedOrders() {
  if (localStorage.getItem('bella-orders-seeded')) return;
  localStorage.setItem('bella-orders-seeded', '1');
  write(KEYS.orders, (list = []) => [...(list || []), ...sampleOrders()]);
}

/* ---------- hooks + mutations ---------- */
export function useOrders() {
  const raw = useTable(KEYS.orders, NO_ORDERS);
  return useMemo(() => raw.map(normalize).sort((a, b) => new Date(b.date) - new Date(a.date)), [raw]);
}

export const findOrder = (number) => {
  const o = read(KEYS.orders, NO_ORDERS).find((x) => x.number.toLowerCase() === String(number).toLowerCase());
  return o ? normalize(o) : null;
};

export function addOrder(order) {
  write(KEYS.orders, (list = []) => [normalize(order), ...(list || [])]);
}

export function updateOrder(number, patch, historyNote) {
  write(KEYS.orders, (list = []) =>
    list.map((raw) => {
      if (raw.number !== number) return raw;
      const o = normalize(raw);
      const next = { ...o, ...patch };
      if (patch.status && patch.status !== o.status) {
        next.history = [...o.history, { status: patch.status, at: new Date().toISOString(), note: historyNote || statusInfo(patch.status).hint }];
      }
      return next;
    }),
  );
}

export function addOrderNote(number, text, by) {
  write(KEYS.orders, (list = []) =>
    list.map((raw) => (raw.number === number ? { ...normalize(raw), notes: [...(raw.notes || []), { text, by, at: new Date().toISOString() }] } : raw)),
  );
}
