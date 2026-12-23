import { useSyncExternalStore } from 'react';

/*
  Tiny localStorage "database" for the prototype.
  - Every table is one localStorage key holding JSON.
  - Changes notify subscribers in this tab, and the browser's `storage`
    event syncs other open tabs (e.g. admin dashboard + customer site).
  Nothing ever leaves the browser.
*/

const listeners = new Set();
const cache = new Map();

const emit = () => listeners.forEach((l) => l());

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (!e.key) cache.clear();
    else cache.delete(e.key);
    emit();
  });
}

export function read(key, fallback) {
  if (cache.has(key)) return cache.get(key);
  let value;
  try {
    const raw = localStorage.getItem(key);
    if (raw != null) value = JSON.parse(raw);
  } catch {
    value = undefined;
  }
  if (value === undefined || value === null) return fallback; // don't cache misses
  cache.set(key, value);
  return value;
}

export function write(key, value) {
  const next = typeof value === 'function' ? value(read(key)) : value;
  cache.set(key, next);
  try {
    localStorage.setItem(key, JSON.stringify(next));
  } catch {
    /* storage full or blocked; keep in memory */
  }
  emit();
  return next;
}

const subscribe = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

/** React hook: live value of a table. `fallback` must be stable (module constant). */
export function useTable(key, fallback) {
  return useSyncExternalStore(subscribe, () => read(key, fallback), () => fallback);
}

export const uid = (prefix = '') => `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

export const KEYS = {
  users: 'bella-users',
  session: 'bella-session',
  orders: 'bela-orders',
  convos: 'bella-convos',
  settings: 'bella-settings',
  productEdits: 'bella-product-edits',
  packageEdits: 'bella-package-edits',
  inquiries: 'bela-inquiries',
  guest: 'bella-guest-id',
};
