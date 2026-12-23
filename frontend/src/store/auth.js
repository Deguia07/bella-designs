import { useMemo } from 'react';
import { KEYS, read, uid, useTable, write } from './db';

/*
  Prototype accounts, stored in this browser only.
  Passwords are SHA-256 hashed before saving. Still a demo, not real security.
*/

export const DEMO_ADMIN = { email: 'admin@belladesigns.ph', password: 'admin123' };
export const DEMO_CUSTOMER = { email: 'maria@example.com', password: 'maria123' };

const NO_USERS = [];
const TAB_KEY = "bella-tab-session";

/* Each browser tab keeps its own login (so the admin dashboard and the customer
   site can be open side by side). New tabs start with the most recent login. */
const tabSession = () => {
  try {
    const v = sessionStorage.getItem(TAB_KEY);
    return v === null ? undefined : JSON.parse(v);
  } catch {
    return undefined;
  }
};
const setSession = (id) => {
  try { sessionStorage.setItem(TAB_KEY, JSON.stringify(id)); } catch { /* ignore */ }
  write(KEYS.session, id);
};

export async function hash(text) {
  try {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
  } catch {
    // crypto.subtle needs a secure context (localhost or https); fall back for LAN testing.
    let h = 0;
    for (const c of text) h = (Math.imul(31, h) + c.charCodeAt(0)) | 0;
    return `x${h >>> 0}`;
  }
}

/** Seeds the demo admin + demo customer once. */
let seeding = null;
export function ensureSeedUsers() {
  if (!seeding) seeding = seedUsers();
  return seeding;
}
async function seedUsers() {
  const users = read(KEYS.users, NO_USERS);
  if (users.some((u) => u.email === DEMO_ADMIN.email)) return;
  const [a, c] = await Promise.all([hash(DEMO_ADMIN.password), hash(DEMO_CUSTOMER.password)]);
  write(KEYS.users, [
    ...users,
    { id: 'u-admin', name: 'Bella Designs Team', email: DEMO_ADMIN.email, phone: '0905 211 7402', role: 'admin', password: a, created: '2025-01-10T09:00:00' },
    { id: 'u-maria', name: 'Maria Santos', email: DEMO_CUSTOMER.email, phone: '0917 555 0123', role: 'customer', password: c, created: '2026-11-02T14:20:00', sample: true },
  ]);
}

const clean = (u) => {
  if (!u) return null;
  const { password: _, ...rest } = u;
  return rest;
};

export function useUsers() {
  return useTable(KEYS.users, NO_USERS);
}

export function useAuth() {
  const users = useUsers();
  const shared = useTable(KEYS.session, null);
  const tab = tabSession();
  const session = tab === undefined ? shared : tab;
  const user = useMemo(() => clean(users.find((u) => u.id === session)), [users, session]);

  return {
    user,
    isAdmin: user?.role === 'admin',
    async login(email, password) {
      await ensureSeedUsers();
      const e = email.trim().toLowerCase();
      const found = read(KEYS.users, NO_USERS).find((u) => u.email === e);
      if (!found || found.password !== (await hash(password))) throw new Error('That email and password don’t match our records.');
      setSession(found.id);
      return clean(found);
    },
    async signup({ name, email, phone, password }) {
      await ensureSeedUsers();
      const e = email.trim().toLowerCase();
      if (read(KEYS.users, NO_USERS).some((u) => u.email === e)) throw new Error('An account with this email already exists. Try logging in instead.');
      const u = { id: uid('u-'), name: name.trim(), email: e, phone: phone.trim(), role: 'customer', password: await hash(password), created: new Date().toISOString() };
      write(KEYS.users, (list = []) => [...list, u]);
      setSession(u.id);
      return clean(u);
    },
    logout() {
      setSession(null);
    },
    updateProfile(patch) {
      if (!user) return;
      write(KEYS.users, (list = []) => list.map((u) => (u.id === user.id ? { ...u, ...patch } : u)));
    },
  };
}
