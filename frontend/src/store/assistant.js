import { formatPeso } from '../utils/format';
import { getProducts } from './catalog';
import { findOrder, statusInfo } from './orders';

/*
  "Bella Assistant": a rule-based helper that runs entirely in the browser.
  It is presented as an AI assistant for the prototype; a real deployment
  would call a language model from a backend instead.
*/

const APPROVAL = 'Any customization is subject to approval by Bella Designs.';

export const HANDOFF_WORDS = /(human|person|agent|staff|real (person|people)|someone|tao|operator|representative|talk to (you|someone|the owner))/;

function productMatch(t) {
  const list = getProducts();
  const words = {
    tumbler: 'personalized-glass-tumbler',
    'iced coffee': 'personalized-iced-coffee-glass',
    'coffee glass': 'personalized-iced-coffee-glass',
    spray: 'personalized-room-spray',
    'gift box': 'personalized-gift-box',
    tote: 'personalized-clear-tote',
    bucket: 'personalized-canvas-bucket-bag',
    decal: 'gold-name-decals',
    sticker: 'gold-name-decals',
    'vow book': 'his-and-her-vow-books',
    vow: 'his-and-her-vow-books',
    envelope: 'calligraphy-envelopes',
    'name card': 'foil-name-cards',
    'place card': 'foil-name-cards',
    mirror: 'mirror-welcome-sign',
    'welcome sign': 'mirror-welcome-sign',
    'wax seal': 'wax-seal-wedding-invitation',
    invitation: 'wax-seal-wedding-invitation',
    invite: 'wax-seal-wedding-invitation',
  };
  for (const [w, slug] of Object.entries(words)) if (t.includes(w)) return list.find((p) => p.slug === slug);
  return list.find((p) => t.includes(p.name.toLowerCase()));
}

/** Returns { text, handoff? } */
export function assistantReply(text, product) {
  const t = text.toLowerCase();
  const about = product ? ` for the ${product.name}` : '';

  // Order lookup: BD-YYMMDD-1234 or BD-SAMPLE-1001
  const num = text.match(/bd-[a-z0-9]+-\d{4}/i)?.[0];
  if (num) {
    const o = findOrder(num);
    if (!o) return { text: `I couldn’t find order ${num.toUpperCase()}. Please double-check the number from your confirmation page, or I can pass this to our team.` };
    const s = statusInfo(o.status);
    const track = o.tracking ? ` Tracking number: ${o.tracking} (${o.courier?.name}).` : '';
    return { text: `Order ${o.number} is currently **${s.label}**: ${s.hint.toLowerCase()}. Total ${formatPeso(o.total)}, payment ${o.paymentStatus}.${track} Anything else I can check for you?` };
  }

  if (HANDOFF_WORDS.test(t))
    return { text: 'Of course! I’ve let the Bella Designs team know. A team member will continue this conversation here shortly.', handoff: true };

  if (/(refund|cancel|return)/.test(t))
    return { text: 'Orders can be cancelled before production starts. Once printing or personalization has begun, we can’t offer a refund because items are made for you. Please send your order number and our team will review your request.' };

  if (/(adjust|change|custom|personali|edit|modify|initial|monogram|font|wording|design|colou?r|motif)/.test(t))
    return { text: `Yes, small adjustments${about} are possible: names, dates, colors, fonts and wording. Please send your preferred details (a reference photo helps!) and we’ll check what can be done. ${APPROVAL}` };

  const match = product || productMatch(t);
  if (/(price|how much|magkano|cost|rate|discount|bulk)/.test(t)) {
    if (match) return { text: `The ${match.name} is ${formatPeso(match.price)} ${match.unit} (sample price). For 100+ pieces we can prepare a quotation. How many do you need?` };
    return { text: 'Prices are listed on each product page. For bulk orders (100+ pieces) we can prepare a quotation. Which item are you looking at?' };
  }
  if (match && !product)
    return { text: `Our ${match.name} (${formatPeso(match.price)} ${match.unit}): ${match.short} You can view it here: /product/${match.slug}. Would you like to personalize it?` };

  if (/(size|dimension|inch|cm|big|small|length)/.test(t))
    return { text: `Sizes and options are listed on each product page${about}. If you need a custom size, send us the measurements and we’ll check.` };
  if (/(package|bundle|inclusion|set)/.test(t))
    return { text: 'We have four sample packages: Stationery Set, Souvenir Set, Complete Wedding Set and Entourage Gift Set. You can compare them on the Packages page. How many guests are you expecting?' };
  if (/(ship|deliver|courier|j&t|jnt|lbc|lalamove|flash|pickup|arrive)/.test(t))
    return { text: 'You can choose J&T Express, LBC, Flash Express, Lalamove (Metro Manila, same day) or studio pickup in Cainta at checkout. Delivery is usually 2–6 business days after production (sample estimate).' };
  if (/(pay|gcash|bank|cod|cash|transfer)/.test(t))
    return { text: 'We accept GCash, bank transfer and Cash on Delivery for orders up to ₱20,000 (sample terms). Payment details are shown after you place your order.' };
  if (/(order|track|status)/.test(t))
    return { text: 'Sure! Please send your order number (it looks like BD-261222-1234) and I’ll check its status right away.' };
  if (/(rush|urgent|deadline|asap|when|how long|lead time)/.test(t))
    return { text: 'Production usually takes 1–3 weeks after design approval, depending on quantity (sample estimate). When is your wedding date? We’ll tell you if a rush order is possible.' };
  if (/(available|stock|have|item|product|sell|offer)/.test(t))
    return { text: 'We make wax seal invitations, vow books, calligraphy envelopes and name cards, personalized tumblers and souvenirs, mirror welcome signs, and personalized gift boxes and totes. Which one caught your eye?' };
  if (/^(hi|hello|hey|good|kumusta|hola)/.test(t))
    return { text: 'Hello, and thank you for messaging Bella Designs! How can we help with your wedding today?' };
  if (/(thank|salamat|\bty\b)/.test(t)) return { text: 'You’re very welcome! Let us know if there’s anything else we can help with.' };
  return { text: `Thanks for your message${about}. I’m not completely sure about that one, so I’ve noted it for our team, who will follow up here. Is there anything else I can help with meanwhile?` };
}
