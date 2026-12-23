import {
  Book, BookHeart, Cake, Calendar, Crown, Feather, Flame, Gem, Gift, Hash, Heart, Infinity as InfinityIcon,
  LayoutGrid, Mail, MailOpen, ScrollText, Signpost, Sparkles, Tag, Wine,
} from 'lucide-react';

const ICONS = {
  book: Book, bookHeart: BookHeart, cake: Cake, calendar: Calendar, crown: Crown, feather: Feather,
  flame: Flame, gem: Gem, gift: Gift, hash: Hash, heart: Heart, infinity: InfinityIcon, layout: LayoutGrid,
  mail: Mail, mailOpen: MailOpen, scroll: ScrollText, signpost: Signpost, sparkles: Sparkles, tag: Tag, wine: Wine,
};

export const TONES = {
  ivory: ['#f9f2e9', '#e8d9c6'],
  blush: ['#f6e6df', '#e2c3b5'],
  champagne: ['#f3e8d8', '#d8bf9e'],
  sage: ['#eef0e7', '#c8cfbb'],
  rose: ['#f5e3e1', '#d9b2ad'],
  mocha: ['#eee1d7', '#c4a18c'],
};

// Illustrated placeholder used until real product photos are added.
export default function ProductArt({ art = {}, name = '', image, size = 'md', className = '' }) {
  if (image) {
    return (
      <div className={`art art-${size} ${className}`}>
        <img src={image} alt={name} loading="lazy" />
      </div>
    );
  }
  const Icon = ICONS[art.icon] || Gift;
  const [a, b] = TONES[art.tone] || TONES.blush;
  return (
    <div
      className={`art art-${size} ${className}`}
      style={{ background: `radial-gradient(120% 90% at 25% 15%, #fffbf7 0%, ${a} 45%, ${b} 100%)` }}
      role="img"
      aria-label={name}
    >
      <svg className="art-deco" viewBox="0 0 200 200" preserveAspectRatio="none" aria-hidden="true">
        <g fill="none" stroke="currentColor" strokeWidth="0.8">
          <path d="M-5 175 C 30 150, 55 150, 80 128" />
          <path d="M205 22 C 170 45, 150 48, 122 70" />
        </g>
        <g fill="currentColor">
          <ellipse cx="30" cy="160" rx="7" ry="3" transform="rotate(-35 30 160)" />
          <ellipse cx="50" cy="150" rx="7" ry="3" transform="rotate(-20 50 150)" />
          <ellipse cx="66" cy="139" rx="6" ry="2.6" transform="rotate(-45 66 139)" />
          <ellipse cx="170" cy="40" rx="7" ry="3" transform="rotate(-35 170 40)" />
          <ellipse cx="150" cy="52" rx="6" ry="2.6" transform="rotate(-20 150 52)" />
        </g>
      </svg>
      <div className="art-card">
        <Icon className="art-icon" strokeWidth={1.1} aria-hidden="true" />
        {art.label && <span className="art-label">{art.label}</span>}
      </div>
    </div>
  );
}
