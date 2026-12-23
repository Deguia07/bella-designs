// SAMPLE WEDDING PACKAGES — built from Bella Designs' actual product types.
// Package names, inclusions and prices are prototype values to confirm with Bella Designs.

const img = (name) => `/images/products/${name}.jpg`;

export const packages = [
  {
    id: 'pk-stationery',
    slug: 'stationery-set',
    name: 'Stationery Set',
    price: 9500,
    guests: 'Up to 50 guests',
    tagline: 'Invitations and paper details, done beautifully.',
    description: 'Wax-seal invitations with calligraphy envelopes and matching foil name cards for your reception.',
    image: img('wax-seal-invitation'),
    inclusions: [
      '50 wax seal wedding invitations',
      '50 calligraphy envelopes',
      '50 foil calligraphy name cards',
      'His & her vow books',
    ],
    customization: ['Wax seal color', 'Foil color', 'Invitation wording', 'Fonts'],
    art: { icon: 'mail', tone: 'ivory', label: 'Invitations' },
    popular: false,
  },
  {
    id: 'pk-souvenir',
    slug: 'souvenir-set',
    name: 'Souvenir Set',
    price: 12500,
    guests: 'Up to 80 guests',
    tagline: 'Personalized giveaways your guests will use.',
    description: 'Personalized glass tumblers or room sprays for your guests, with name decals and thank-you details.',
    image: img('glass-tumblers'),
    inclusions: [
      '80 personalized glass tumblers or room sprays',
      '80 gold name decals',
      'Thank-you ribbon & tags',
      'Packing per table (sample inclusion)',
    ],
    customization: ['Souvenir choice', 'Sleeve or label color', 'Lettering', 'Ribbon color'],
    art: { icon: 'gift', tone: 'blush', label: 'Thank You' },
    popular: false,
  },
  {
    id: 'pk-complete',
    slug: 'complete-wedding-set',
    name: 'Complete Wedding Set',
    price: 26900,
    guests: 'Up to 100 guests',
    tagline: 'Our most-loved, all-in-one set.',
    description: 'Invitations, souvenirs, ceremony keepsakes and your welcome sign, all designed in one motif.',
    image: img('mirror-welcome-sign'),
    inclusions: [
      '100 wax seal wedding invitations',
      '100 calligraphy envelopes',
      '100 personalized glass tumblers',
      '100 foil calligraphy name cards',
      'Mirror welcome sign (24 x 36 in)',
      'His & her vow books',
    ],
    customization: ['Full motif colors', 'Invitation wording', 'Souvenir choice', 'Sign lettering', 'Fonts'],
    art: { icon: 'sparkles', tone: 'champagne', label: 'Complete' },
    popular: true,
  },
  {
    id: 'pk-entourage',
    slug: 'entourage-gift-set',
    name: 'Entourage Gift Set',
    price: 8900,
    guests: 'For 12 entourage members',
    tagline: 'Thank your bridal party in style.',
    description: 'Personalized gift boxes and totes for your bridesmaids, groomsmen and sponsors.',
    image: img('gift-box'),
    inclusions: [
      '12 personalized gift boxes',
      '6 personalized clear tote bags',
      '6 personalized canvas bucket bags',
      'Gold name decals for each gift',
    ],
    customization: ['Box & ribbon color', 'Names per gift', 'Tote print', 'Inclusions'],
    art: { icon: 'heart', tone: 'mocha', label: 'With Love' },
    popular: false,
  },
];

// Rows for the comparison table.
export const compareRows = [
  { label: 'Guest count', values: { 'pk-stationery': '50', 'pk-souvenir': '80', 'pk-complete': '100', 'pk-entourage': '12 entourage' } },
  { label: 'Wax seal invitations', values: { 'pk-stationery': true, 'pk-souvenir': false, 'pk-complete': true, 'pk-entourage': false } },
  { label: 'Calligraphy envelopes', values: { 'pk-stationery': true, 'pk-souvenir': false, 'pk-complete': true, 'pk-entourage': false } },
  { label: 'Foil name cards', values: { 'pk-stationery': true, 'pk-souvenir': false, 'pk-complete': true, 'pk-entourage': false } },
  { label: 'Vow books', values: { 'pk-stationery': true, 'pk-souvenir': false, 'pk-complete': true, 'pk-entourage': false } },
  { label: 'Guest souvenirs', values: { 'pk-stationery': false, 'pk-souvenir': true, 'pk-complete': 'Glass tumblers', 'pk-entourage': false } },
  { label: 'Mirror welcome sign', values: { 'pk-stationery': false, 'pk-souvenir': false, 'pk-complete': true, 'pk-entourage': false } },
  { label: 'Entourage gifts', values: { 'pk-stationery': false, 'pk-souvenir': false, 'pk-complete': false, 'pk-entourage': true } },
  { label: 'Name decals', values: { 'pk-stationery': false, 'pk-souvenir': true, 'pk-complete': false, 'pk-entourage': true } },
];

export const motifColors = ['Blush & Cream', 'Ivory & Gold', 'Burgundy & Gold', 'Sage & White', 'Black & Gold', 'Dusty Blue'];
