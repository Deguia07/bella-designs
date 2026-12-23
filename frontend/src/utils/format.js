export const formatPeso = (n) =>
  '₱' + Number(n || 0).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const defaultOptions = (variations = []) =>
  Object.fromEntries(variations.map((v) => [v.name, v.options[0]]));

export const optionsText = (options = {}) =>
  Object.entries(options)
    .filter(([, v]) => v)
    .map(([k, v]) => `${k}: ${v}`)
    .join(' · ');

export const productToCartItem = (product, options) => ({
  id: product.id,
  type: 'product',
  slug: product.slug,
  name: product.name,
  price: product.price,
  unit: product.unit,
  art: product.art,
  image: product.image,
  options: options || defaultOptions(product.variations),
});

export const packageToCartItem = (pkg, options) => ({
  id: pkg.id,
  type: 'package',
  slug: pkg.slug,
  name: `${pkg.name} Package`,
  price: pkg.price,
  unit: 'per package',
  art: pkg.art,
  options,
});

export const makeOrderNumber = () => {
  const d = new Date();
  const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  return `BD-${ymd}-${Math.floor(1000 + Math.random() * 9000)}`;
};

export const timeNow = () =>
  new Date().toLocaleTimeString('en-PH', { hour: 'numeric', minute: '2-digit' });
