// Inline brand icons (lucide no longer ships brand logos).
export const FacebookIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5H16.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H8v3h2.5V21h3z" />
  </svg>
);

export const InstagramIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
    <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" />
  </svg>
);

export const MessengerIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 2.8C6.8 2.8 2.8 6.6 2.8 11.6c0 2.6 1.1 4.9 2.9 6.5v3.1l2.8-1.6c1.1.3 2.3.5 3.5.5 5.2 0 9.2-3.8 9.2-8.8S17.2 2.8 12 2.8zm1 11.8-2.4-2.5-4.6 2.5 5-5.3 2.4 2.5 4.6-2.5-5 5.3z" />
  </svg>
);

// Generic shopping-bag mark for the Shopee store link (not the Shopee logo).
export const ShopBagIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 8h14l-1.2 12.2a1 1 0 0 1-1 .8H7.2a1 1 0 0 1-1-.8L5 8z" />
    <path d="M9 10V7a3 3 0 0 1 6 0v3" />
  </svg>
);
