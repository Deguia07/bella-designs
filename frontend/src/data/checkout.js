// SAMPLE courier & payment options — fees and timelines are placeholders.

export const couriers = [
  { id: 'jnt', name: 'J&T Express', fee: 150, eta: '3–5 business days', note: 'Nationwide delivery' },
  { id: 'lbc', name: 'LBC Express', fee: 220, eta: '2–4 business days', note: 'Nationwide, with branch pickup option' },
  { id: 'flash', name: 'Flash Express', fee: 140, eta: '3–6 business days', note: 'Nationwide delivery' },
  { id: 'lalamove', name: 'Lalamove', fee: 350, eta: 'Same day', note: 'Metro Manila only', metroOnly: true },
  { id: 'pickup', name: 'Studio Pickup', fee: 0, eta: 'Ready in 1–2 days after completion', note: 'By appointment' },
];

export const DEFAULT_COURIER = couriers[0];

export const COD_LIMIT = 20000;

export const payments = [
  {
    id: 'gcash',
    name: 'GCash',
    note: 'Pay via GCash. Payment details are sent after you place your order.',
  },
  {
    id: 'bank',
    name: 'Bank Transfer',
    note: 'Bank account details are sent after you place your order.',
  },
  {
    id: 'cod',
    name: 'Cash on Delivery',
    note: `Pay the courier on delivery. Available for orders up to ₱${COD_LIMIT.toLocaleString()} (sample rule).`,
  },
];

export const provinces = [
  'Metro Manila', 'Abra', 'Albay', 'Aurora', 'Bataan', 'Batangas', 'Benguet', 'Bohol', 'Bulacan',
  'Cagayan', 'Camarines Sur', 'Capiz', 'Cavite', 'Cebu', 'Davao del Sur', 'Ilocos Norte', 'Ilocos Sur',
  'Iloilo', 'Isabela', 'La Union', 'Laguna', 'Leyte', 'Misamis Oriental', 'Negros Occidental',
  'Nueva Ecija', 'Palawan', 'Pampanga', 'Pangasinan', 'Quezon', 'Rizal', 'South Cotabato', 'Tarlac',
  'Zambales', 'Zamboanga del Sur',
];
