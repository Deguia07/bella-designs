import { useMemo } from 'react';
import { products as baseProducts, categories } from '../data/products';
import { packages as basePackages } from '../data/packages';
import { KEYS, read, useTable, write } from './db';

/*
  Live catalog = base data files + edits saved by the admin dashboard.
  Product edit shape: { price, stock: 'available'|'low'|'out', hidden, bestSeller, featured, name, short }
  New products are kept in edits.__new (array).
*/

const EMPTY = {};

export const STOCK = {
  available: 'Available',
  low: 'Few left',
  out: 'Sold out',
};

const applyEdit = (p, e) => (e ? { ...p, ...e } : p);

let lastEdits = null;
let lastList = null;
function mergeProducts(edits) {
  if (edits === lastEdits && lastList) return lastList;
  const extra = (edits.__new || []).map((p) => ({
    variations: [],
    images: [p.image],
    rating: 5,
    reviews: 0,
    art: { kind: 'card', bg: '#f6ede6', accent: '#bf7b6d' },
    ...p,
  }));
  lastList = [...baseProducts, ...extra].map((p) => ({ stock: 'available', ...applyEdit(p, edits[p.id]) }));
  lastEdits = edits;
  return lastList;
}

let lastPkgEdits = null;
let lastPkgList = null;
function mergePackages(edits) {
  if (edits === lastPkgEdits && lastPkgList) return lastPkgList;
  lastPkgList = basePackages.map((p) => applyEdit(p, edits[p.id]));
  lastPkgEdits = edits;
  return lastPkgList;
}

/* ---------- hooks ---------- */
export function useAllProducts() {
  return mergeProducts(useTable(KEYS.productEdits, EMPTY));
}

export function useProducts() {
  const all = useAllProducts();
  return useMemo(() => all.filter((p) => !p.hidden), [all]);
}

export function useProduct(slug) {
  const all = useAllProducts();
  return all.find((p) => p.slug === slug && !p.hidden);
}

export function useAllPackages() {
  return mergePackages(useTable(KEYS.packageEdits, EMPTY));
}

export function usePackages() {
  const all = useAllPackages();
  return useMemo(() => all.filter((p) => !p.hidden), [all]);
}

/* ---------- non-hook access (chat replies, etc.) ---------- */
export const getProducts = () => mergeProducts(read(KEYS.productEdits, EMPTY)).filter((p) => !p.hidden);

/* ---------- admin mutations ---------- */
export function editProduct(id, patch) {
  write(KEYS.productEdits, (e = {}) => {
    const isNew = (e.__new || []).some((p) => p.id === id);
    if (isNew) return { ...e, __new: e.__new.map((p) => (p.id === id ? { ...p, ...patch } : p)) };
    return { ...e, [id]: { ...(e[id] || {}), ...patch } };
  });
}

export function addProduct(product) {
  write(KEYS.productEdits, (e = {}) => ({ ...e, __new: [...(e.__new || []), product] }));
}

export function deleteNewProduct(id) {
  write(KEYS.productEdits, (e = {}) => ({ ...e, __new: (e.__new || []).filter((p) => p.id !== id) }));
}

export function resetProduct(id) {
  write(KEYS.productEdits, (e = {}) => {
    const { [id]: _, ...rest } = e;
    return rest;
  });
}

export function editPackage(id, patch) {
  write(KEYS.packageEdits, (e = {}) => ({ ...e, [id]: { ...(e[id] || {}), ...patch } }));
}

export const isCustomProduct = (id) => !baseProducts.some((p) => p.id === id);
export { categories };
