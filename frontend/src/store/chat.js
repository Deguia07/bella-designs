import { useMemo } from 'react';
import { products } from '../data/products';
import { KEYS, read, uid, useTable, write } from './db';
import { assistantReply } from './assistant';

/*
  Conversations shared between the customer chat widget and the admin inbox.
  message.from: 'customer' | 'ai' | 'admin' | 'system' | 'divider'
  convo.ai: whether Bella Assistant answers this conversation automatically.
  settings.aiEnabled: global switch for the assistant.
*/

const NO_CONVOS = [];
export const DEFAULT_SETTINGS = { aiEnabled: true, aiName: 'Bella Assistant', staffName: 'Bella Designs Team', businessHours: 'Mon–Sat, 9:00 AM – 6:00 PM' };

const nowIso = () => new Date().toISOString();
export const brief = (p) => (p ? { slug: p.slug, name: p.name, price: p.price, art: p.art, image: p.image } : null);

export const useSettings = () => ({ ...DEFAULT_SETTINGS, ...useTable(KEYS.settings, DEFAULT_SETTINGS) });
export const getSettings = () => ({ ...DEFAULT_SETTINGS, ...read(KEYS.settings, DEFAULT_SETTINGS) });
export const saveSettings = (patch) => write(KEYS.settings, (s) => ({ ...DEFAULT_SETTINGS, ...(s || {}), ...patch }));

export const useConvos = () => useTable(KEYS.convos, NO_CONVOS);
export const useConvo = (id) => {
  const list = useConvos();
  return useMemo(() => list.find((c) => c.id === id) || null, [list, id]);
};
const getConvo = (id) => read(KEYS.convos, NO_CONVOS).find((c) => c.id === id);

function patchConvo(id, fn) {
  write(KEYS.convos, (list = []) => list.map((c) => (c.id === id ? { ...c, ...fn(c), updatedAt: nowIso() } : c)));
}

const welcome = () => {
  const sample = products.find((p) => p.category === 'invitations') || products[0];
  const y = new Date(Date.now() - 864e5).toISOString();
  return [
    { id: 'd1', from: 'divider', text: 'Sample conversation' },
    { id: 's1', from: 'customer', text: 'Hello! Can I change the color of this wedding invitation?', product: brief(sample), at: y, sample: true },
    { id: 's2', from: 'admin', by: 'Bella Designs', text: 'Hello! Yes, please send us your preferred color so we can check the possible adjustments.', at: y, sample: true },
    { id: 'd2', from: 'divider', text: 'Today' },
    { id: 's3', from: 'ai', text: 'Hi! I’m Bella Assistant. Ask me about products, packages, delivery or your order status, or request a small adjustment. You can also ask to talk to our team anytime.', at: nowIso(), sample: true },
  ];
};

/** Finds (or creates) the conversation for the current visitor. */
export function ensureConvo({ user, guestId }) {
  const list = read(KEYS.convos, NO_CONVOS);
  const mine = user ? list.find((c) => c.userId === user.id) : list.find((c) => c.guestId === guestId && !c.userId);
  if (mine) return mine.id;
  // Logged in with an earlier guest conversation? Carry it over.
  if (user) {
    const guest = list.find((c) => c.guestId === guestId && !c.userId);
    if (guest) {
      patchConvo(guest.id, () => ({ userId: user.id, name: user.name, email: user.email }));
      return guest.id;
    }
  }
  const convo = {
    id: uid('c-'),
    userId: user?.id || null,
    guestId: user ? null : guestId,
    name: user?.name || 'Guest visitor',
    email: user?.email || '',
    ai: true,
    status: 'open',
    unreadAdmin: 0,
    unreadCustomer: 0,
    createdAt: nowIso(),
    updatedAt: nowIso(),
    messages: welcome(),
  };
  write(KEYS.convos, (l = []) => [...(l || []), convo]);
  return convo.id;
}

export const isAiOn = (convo, settings = getSettings()) => !!(settings.aiEnabled && convo?.ai);

const pending = new Map();

/** Customer sends a message. Returns a promise that resolves when any AI reply has arrived. */
export function sendCustomerMessage(convoId, text, product, onTyping) {
  const body = text.trim();
  if (!body) return;
  patchConvo(convoId, (c) => ({
    status: 'open',
    unreadAdmin: (c.unreadAdmin || 0) + 1,
    messages: [...c.messages, { id: uid('m'), from: 'customer', text: body, product: brief(product), at: nowIso() }],
  }));

  const convo = getConvo(convoId);
  if (isAiOn(convo)) {
    onTyping?.(true);
    clearTimeout(pending.get(convoId));
    pending.set(
      convoId,
      setTimeout(() => {
        onTyping?.(false);
        const fresh = getConvo(convoId);
        if (!isAiOn(fresh)) return; // admin took over while "typing"
        const r = assistantReply(body, product);
        patchConvo(convoId, (c) => ({
          ai: r.handoff ? false : c.ai,
          needsHuman: r.handoff || c.needsHuman,
          unreadCustomer: (c.unreadCustomer || 0) + 1,
          messages: [
            ...c.messages,
            { id: uid('m'), from: 'ai', text: r.text, at: nowIso() },
            ...(r.handoff ? [{ id: uid('m'), from: 'system', text: 'Bella Assistant paused. Waiting for a team member.', at: nowIso() }] : []),
          ],
        }));
      }, 900 + Math.random() * 700),
    );
  } else {
    // Let the customer know a person will reply, once per waiting period.
    const last = [...convo.messages].reverse().find((m) => m.from !== 'customer');
    if (!last || last.from !== 'system' || !last.waiting) {
      const s = getSettings();
      patchConvo(convoId, (c) => ({
        needsHuman: true,
        messages: [...c.messages, { id: uid('m'), from: 'system', waiting: true, text: `Thanks! A team member will reply here soon (${s.businessHours}).`, at: nowIso() }],
      }));
    }
  }
}

export function sendAdminMessage(convoId, text, by) {
  const body = text.trim();
  if (!body) return;
  clearTimeout(pending.get(convoId));
  patchConvo(convoId, (c) => {
    const joined = c.ai && !c.messages.some((m) => m.from === 'system' && m.joined);
    return {
      ai: false,
      needsHuman: false,
      unreadAdmin: 0,
      unreadCustomer: (c.unreadCustomer || 0) + 1,
      messages: [
        ...c.messages,
        ...(joined ? [{ id: uid('m'), from: 'system', joined: true, text: `${by} joined the chat`, at: nowIso() }] : []),
        { id: uid('m'), from: 'admin', by, text: body, at: nowIso() },
      ],
    };
  });
}

export function setConvoAi(convoId, on, by = 'Bella Designs Team') {
  clearTimeout(pending.get(convoId));
  patchConvo(convoId, (c) => ({
    ai: on,
    needsHuman: on ? false : c.needsHuman,
    messages: [
      ...c.messages,
      { id: uid('m'), from: 'system', text: on ? 'Bella Assistant is back on to help.' : `${by} is now handling this chat.`, at: nowIso() },
    ],
  }));
}

export function requestHuman(convoId) {
  clearTimeout(pending.get(convoId));
  const s = getSettings();
  patchConvo(convoId, (c) => ({
    ai: false,
    needsHuman: true,
    unreadAdmin: (c.unreadAdmin || 0) + 1,
    messages: [...c.messages, { id: uid('m'), from: 'system', waiting: true, text: `You asked for a team member. We’ll reply here soon (${s.businessHours}).`, at: nowIso() }],
  }));
}

export const markReadAdmin = (id) => {
  const c = getConvo(id);
  if (c?.unreadAdmin) patchConvo(id, () => ({ unreadAdmin: 0 }));
};
export const markReadCustomer = (id) => {
  const c = getConvo(id);
  if (c?.unreadCustomer) patchConvo(id, () => ({ unreadCustomer: 0 }));
};
export const setConvoStatus = (id, status) => patchConvo(id, () => ({ status }));

export function resetConvo(id) {
  clearTimeout(pending.get(id));
  patchConvo(id, () => ({ messages: welcome(), ai: true, needsHuman: false, unreadAdmin: 0, unreadCustomer: 0 }));
}

/* ---------- sample inbox for the admin dashboard ---------- */
export function ensureSeedConvos() {
  if (localStorage.getItem('bella-convos-seeded')) return;
  localStorage.setItem('bella-convos-seeded', '1');
  const ago = (min) => new Date(Date.now() - min * 60000).toISOString();
  const p = (slug) => brief(products.find((x) => x.slug === slug));
  const samples = [
    {
      id: 'c-sample-1', userId: 'u-maria', name: 'Maria Santos', email: 'maria@example.com', ai: false, needsHuman: true, status: 'open', unreadAdmin: 2, unreadCustomer: 0, sample: true,
      createdAt: ago(95), updatedAt: ago(12),
      messages: [
        { id: 'a1', from: 'customer', text: 'Hi! Can the wax seal be in sage green instead of burgundy?', product: p('wax-seal-wedding-invitation'), at: ago(95) },
        { id: 'a2', from: 'ai', text: 'Yes, small adjustments are possible: names, dates, colors, fonts and wording. Please send your preferred details and we’ll check. Any customization is subject to approval by Bella Designs.', at: ago(94) },
        { id: 'a3', from: 'customer', text: 'Great! Also, can I talk to someone about 150 pieces for March?', at: ago(13) },
        { id: 'a4', from: 'ai', text: 'Of course! I’ve let the Bella Designs team know. A team member will continue this conversation here shortly.', at: ago(13) },
        { id: 'a5', from: 'system', text: 'Bella Assistant paused. Waiting for a team member.', at: ago(13) },
        { id: 'a6', from: 'customer', text: 'Thank you! Our motif is sage and ivory.', at: ago(12) },
      ],
    },
    {
      id: 'c-sample-2', userId: null, guestId: 'g-sample', name: 'Guest visitor', email: '', ai: true, status: 'open', unreadAdmin: 1, unreadCustomer: 0, sample: true,
      createdAt: ago(240), updatedAt: ago(230),
      messages: [
        { id: 'b1', from: 'customer', text: 'How much is the glass tumbler?', at: ago(240) },
        { id: 'b2', from: 'ai', text: 'The Personalized Glass Tumbler is ₱150.00 per piece (sample price). For 100+ pieces we can prepare a quotation. How many do you need?', at: ago(240) },
        { id: 'b3', from: 'customer', text: 'About 120 for our souvenirs po', at: ago(230) },
        { id: 'b4', from: 'ai', text: 'Thanks for your message. I’m not completely sure about that one, so I’ve noted it for our team, who will follow up here.', at: ago(230) },
      ],
    },
    {
      id: 'c-sample-3', userId: null, guestId: 'g-sample-2', name: 'Andrea Reyes', email: 'andrea.r@example.com', ai: false, status: 'resolved', unreadAdmin: 0, unreadCustomer: 0, sample: true,
      createdAt: ago(1500), updatedAt: ago(1420),
      messages: [
        { id: 'e1', from: 'customer', text: 'Do you deliver to Antipolo via Lalamove?', at: ago(1500) },
        { id: 'e2', from: 'system', joined: true, text: 'Bella Designs Team joined the chat', at: ago(1440) },
        { id: 'e3', from: 'admin', by: 'Bella Designs Team', text: 'Hi Andrea! Yes, we can book Lalamove to Antipolo. The rate depends on distance; we’ll send the exact amount before booking.', at: ago(1440) },
        { id: 'e4', from: 'customer', text: 'Perfect, thank you!', at: ago(1420) },
      ],
    },
  ];
  write(KEYS.convos, (l = []) => [...samples, ...(l || [])]);
}

/** Admin: open (or create) a conversation with a known customer. */
export function startConvoFor({ name, email, userId }) {
  const list = read(KEYS.convos, NO_CONVOS);
  const e = (email || '').toLowerCase();
  const found = list.find((c) => (userId && c.userId === userId) || (e && c.email?.toLowerCase() === e));
  if (found) return found.id;
  const convo = {
    id: uid('c-'), userId: userId || null, guestId: null, name: name || email, email: e, ai: false, status: 'open',
    unreadAdmin: 0, unreadCustomer: 0, createdAt: nowIso(), updatedAt: nowIso(), messages: [],
  };
  write(KEYS.convos, (l = []) => [...(l || []), convo]);
  return convo.id;
}
