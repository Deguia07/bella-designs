import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight, Check, ChevronLeft, ChevronRight, HelpCircle, MessageCircle, Palette, Play, Plus, ShieldCheck,
  ShoppingBag, Sparkles, Star, Truck, Wand2,
} from 'lucide-react';
import ProductArt from '../components/ProductArt';
import ProductCard from '../components/ProductCard';
import SectionTitle from '../components/SectionTitle';
import { FacebookIcon, InstagramIcon, MessengerIcon, ShopBagIcon } from '../components/SocialIcons';
import { categories } from '../data/products';
import { usePackages, useProducts } from '../store/catalog';

import { faqGroups } from '../data/faqs';
import { site } from '../data/site';
import { formatPeso, productToCartItem } from '../utils/format';
import { useCart } from '../context/CartContext';
import { useChat } from '../context/ChatContext';
import { useToast } from '../context/ToastContext';
import { AccordionItem } from './FAQs';

const PAGE_SIZE = 8;

const STEPS = [
  { n: '01', title: 'Choose', text: 'Browse invitations, souvenirs, signage and gifts, or pick a complete package.' },
  { n: '02', title: 'Personalize', text: 'Select colors and options, then chat with us about names, dates or small design changes.' },
  { n: '03', title: 'Order', text: 'Check out with GCash, bank transfer or COD and choose your preferred courier.' },
  { n: '04', title: 'Celebrate', text: 'We create, print and pack your pieces with care, ready for your special day.' },
];

const faq = (groupId, i) => faqGroups.find((g) => g.id === groupId)?.items[i];
const HOME_FAQS = [
  faq('products', 1),
  faq('orders', 0),
  faq('packages', 1),
  faq('payments', 0),
  faq('delivery', 2),
  faq('cancellations', 0),
].filter(Boolean);

function useAddToCart() {
  const { addItem } = useCart();
  const toast = useToast();
  return (p) => {
    addItem(productToCartItem(p), 1);
    toast(`${p.name} added to cart`, { to: '/cart', label: 'View cart' });
  };
}

/* ---------- Featured items with category tabs + progressive reveal ---------- */
function FeaturedItems() {
  const products = useProducts();
  const [tab, setTab] = useState('featured');
  const [shown, setShown] = useState(PAGE_SIZE);
  const list =
    tab === 'featured'
      ? [...products].sort((a, b) => Number(b.featured) - Number(a.featured))
      : products.filter((p) => p.category === tab);
  const visible = list.slice(0, shown);
  const remaining = list.length - visible.length;
  const pick = (id) => {
    setTab(id);
    setShown(PAGE_SIZE);
  };

  return (
    <section className="section" id="collection">
      <div className="container">
        <SectionTitle script="handmade with love" title="Featured Wedding Items" subtitle="Real pieces from our studio, personalized for you" />
        <div className="chip-row center-row showcase-tabs">
          <button className={`chip ${tab === 'featured' ? 'active' : ''}`} onClick={() => pick('featured')}>All</button>
          {categories.map((c) => (
            <button key={c.id} className={`chip ${tab === c.id ? 'active' : ''}`} onClick={() => pick(c.id)}>
              {c.name}
            </button>
          ))}
        </div>

        <div className="bq-grid">
          {visible.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>

        <div className="center mt-lg">
          {remaining > 0 ? (
            <button className="btn btn-outline" onClick={() => setShown((s) => s + PAGE_SIZE)}>
              <Plus size={16} /> Show more ({remaining} more)
            </button>
          ) : (
            <Link to="/shop" className="btn btn-outline">Shop the full collection <ArrowRight size={16} /></Link>
          )}
        </div>
      </div>
    </section>
  );
}

/* ---------- Popular products carousel ---------- */
function PopularCarousel() {
  const products = useProducts();
  const trackRef = useRef(null);
  const [index, setIndex] = useState(0);
  const add = useAddToCart();
  const popular = [...products].filter((p) => p.bestSeller).sort((a, b) => b.reviews - a.reviews);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return undefined;
    const onScroll = () => {
      const card = el.firstElementChild;
      if (!card) return;
      const step = card.getBoundingClientRect().width + 20;
      setIndex(Math.min(popular.length - 1, Math.round(el.scrollLeft / step)));
    };
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => el.removeEventListener('scroll', onScroll);
  }, [popular.length]);

  const go = (dir) => {
    const el = trackRef.current;
    const card = el?.firstElementChild;
    if (card) el.scrollBy({ left: dir * (card.getBoundingClientRect().width + 20), behavior: 'smooth' });
  };

  return (
    <section className="section section-tint">
      <div className="container">
        <div className="carousel-head">
          <div>
            <span className="script-accent left">customer favorites</span>
            <h2>Popular Products</h2>
          </div>
          <div className="carousel-nav">
            <span className="carousel-count">{index + 1} / {popular.length}</span>
            <button className="icon-btn" onClick={() => go(-1)} disabled={index === 0} aria-label="Previous"><ChevronLeft size={20} /></button>
            <button className="icon-btn" onClick={() => go(1)} disabled={index >= popular.length - 1} aria-label="Next"><ChevronRight size={20} /></button>
          </div>
        </div>
        <div className="carousel-track popular-track" ref={trackRef}>
          {popular.map((p) => (
            <article key={p.id} className="tool-card popular-card">
              <Link to={`/product/${p.slug}`} className="tool-media">
                <ProductArt art={p.art} name={p.name} image={p.image} />
              </Link>
              <div className="tool-body">
                <span className="rating"><Star size={12} fill="currentColor" /> {p.rating} · {p.reviews} sample reviews</span>
                <h3><Link to={`/product/${p.slug}`}>{p.name}</Link></h3>
                <p>{p.short}</p>
                <div className="popular-foot">
                  <strong>{formatPeso(p.price)}</strong>
                  <button className="btn btn-primary btn-sm" onClick={() => add(p)}><ShoppingBag size={14} /> Add</button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- Scrolling ribbon (replaces the generic icon strip) ---------- */
const RIBBON = ["wax seals", "foil name cards", "vow books", "calligraphy envelopes", "glass tumblers", "welcome signs", "gift boxes", "GCash · bank · COD", "J&T · LBC · Flash · Lalamove", "made by hand in Cainta"];
function Ribbon() {
  const row = RIBBON.map((t, i) => <span key={i}>{t}<i aria-hidden="true">✦</i></span>);
  return (
    <div className="ribbon" aria-label={RIBBON.join(", ")}>
      <div className="ribbon-track" aria-hidden="true">{row}{row}</div>
    </div>
  );
}

/* ---------- Behind the craft: phone mockup + video topic list ---------- */
const CRAFT_TOPICS = [
  { tag: 'SEAL', title: 'Wax-sealing our wedding invitations' },
  { tag: 'FOIL', title: 'Gold & silver foil name cards up close' },
  { tag: 'CUT', title: 'Personalizing glass tumblers for souvenirs' },
  { tag: 'PACK', title: 'Packing your orders with care' },
];

function BehindTheCraft() {
  const products = useProducts();
  const feed = products.slice(0, 6);
  return (
    <section className="craft-band">
      <div className="container craft-inner">
        <div className="phone-mock" aria-hidden="true">
          <span className="phone-btn phone-btn-l" />
          <span className="phone-btn phone-btn-r" />
          <div className="phone-screen">
            <div className="phone-status">
              <b>9:41</b>
              <span className="phone-island" />
              <span className="phone-icons"><i className="sig" /><i className="wifi" /><i className="bat" /></span>
            </div>
            <div className="phone-head">
              <div className="phone-profile">
                <img src="/favicon.png" alt="" />
                <div>
                  <strong>@belladesignsph</strong>
                  <small>Create · Print · Cut · Inspire</small>
                </div>
              </div>
              <div className="phone-tabs"><span className="on">Latest</span><span>Popular</span><span>Oldest</span></div>
            </div>
            <div className="phone-viewport">
              <div className="phone-feed">
                {[...feed, ...feed].map((p, i) => (
                  <div key={i} className="phone-post">
                    <span className="phone-thumb">
                      <img src={p.image} alt="" loading="lazy" />
                      <i className="phone-play"><Play size={10} fill="currentColor" /></i>
                      <em>{["0:42", "1:08", "0:35", "2:14", "0:58", "1:21"][i % 6]}</em>
                    </span>
                    <div>
                      <b>{p.name}</b>
                      <small>{["2.4K", "1.1K", "860", "3.2K", "940", "1.7K"][i % 6]} views · {["2d", "5d", "1w", "1w", "2w", "3w"][i % 6]} ago</small>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <nav className="phone-nav">
              <span className="on" /><span /><span className="plus">+</span><span /><span />
            </nav>
            <span className="phone-home" />
          </div>
        </div>

        <div className="craft-copy">
          <span className="script-accent left">behind the craft</span>
          <h2>Watch How We Make It</h2>
          <p className="muted">Create · Print · Cut · Inspire. See our latest work on our Facebook page.</p>
          <ul className="craft-list">
            {CRAFT_TOPICS.map((t) => (
              <li key={t.tag}>
                <a href={site.tiktok || site.facebook} target="_blank" rel="noreferrer">
                  <span className="play-dot"><Play size={12} fill="currentColor" /></span>
                  <span><b>{t.tag}</b> | {t.title}</span>
                </a>
              </li>
            ))}
          </ul>
          <a href={site.tiktok || site.facebook} target="_blank" rel="noreferrer" className="btn-cocoa">
            {site.tiktok ? 'Follow us on TikTok' : 'See more on Facebook'} <ChevronRight size={18} />
          </a>
        </div>
      </div>
    </section>
  );
}

/* ---------- Planning guide (blog-style) ---------- */
const GUIDES = [
  { eyebrow: 'Invitation essentials', text: <>Understand what stationery you <em>really</em> need for your wedding.</>, to: '/shop?category=invitations' },
  { eyebrow: 'Souvenir ideas', text: <>Personalized giveaways your guests will <em>actually</em> keep.</>, to: '/shop?category=souvenirs' },
  { eyebrow: 'Ordering timeline', text: <>When to order so everything is ready <em>on time</em>.</>, to: '/faqs#orders' },
];

function PlanningGuide() {
  return (
    <section className="section guide-band">
      <div className="container guide-inner">
        <div className="guide-lead">
          <span className="eyebrow-caps">Wedding guide</span>
          <h2 className="guide-title">Get Started<br />With the Details</h2>
          <p className="muted">Not sure where to begin? These quick guides help you plan your invitations, souvenirs and timeline.</p>
          <Link to="/packages" className="btn-cocoa">Explore Packages <ChevronRight size={18} /></Link>
        </div>
        <ul className="guide-list">
          {GUIDES.map((g) => (
            <li key={g.eyebrow}>
              <Link to={g.to}>
                <span className="eyebrow-caps">{g.eyebrow}</span>
                <span className="guide-text">{g.text}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default function Home() {
  const packages = usePackages();
  const { openChat } = useChat();
  const navigate = useNavigate();
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <>
      {/* FIND US STRIP */}
      <div className="find-strip">
        <div className="container">
          <span>Follow @belladesignsph</span>
          <a href={site.facebook} target="_blank" rel="noreferrer"><FacebookIcon size={15} /> Facebook</a>
          {site.instagram && <a href={site.instagram} target="_blank" rel="noreferrer"><InstagramIcon size={15} /> Instagram</a>}
          <a href={site.messenger} target="_blank" rel="noreferrer"><MessengerIcon size={15} /> Messenger</a>
          <a href={site.shopee} target="_blank" rel="noreferrer"><ShopBagIcon size={15} /> Shopee</a>
        </div>
      </div>

      {/* HERO */}
      <section className="hero hero-v3">
        <div className="container hero-inner">
          <div className="hero-copy">
            <span className="script-accent left">Bella Designs</span>
            <h1>Made with Love, Designed for Your Special Moments.</h1>
            <p>
              Personalized wedding invitations, souvenirs, signage and gifts, created, printed and handcrafted in
              Cainta for couples who love the little details.
            </p>
            <div className="hero-ctas">
              <Link to="/shop" className="btn btn-primary">
                Shop Collection <ArrowRight size={16} />
              </Link>
              <Link to="/packages" className="btn btn-outline">
                Explore Packages
              </Link>
            </div>
            <p className="hero-micro">Create · Print · Cut · Inspire</p>
          </div>
          <div className="hero-collage" aria-hidden="true">
            <img src="/images/products/wax-seal-invitation.jpg" alt="" className="hc hc-1" />
            <img src="/images/products/vow-books.jpg" alt="" className="hc hc-2" />
            <img src="/images/products/glass-tumblers.jpg" alt="" className="hc hc-3" />
            <span className="hc-badge"><Sparkles size={14} /> Personalized for you</span>
          </div>
        </div>
      </section>

      <Ribbon />

      {/* INTRODUCTION */}
      <section className="section">
        <div className="container intro">
          <div className="intro-visual">
            <figure className="polaroid">
              <img src="/images/brand-banner.jpg" alt="Bella Designs PH: Create, Print, Cut, Inspire" className="intro-banner" />
              <figcaption>our little studio · Cainta</figcaption>
            </figure>
          </div>
          <div className="intro-copy">
            <span className="script-accent left">hello, we're</span>
            <h2>Bella Designs</h2>
            <p>
              A creative studio in Cainta, Rizal offering personalized gifts, invitations, printing and crafts. We
              turn names, dates and little ideas into keepsakes for your wedding and the people who celebrate it with
              you.
            </p>
            <ul className="studio-notes">
              <li>Invitations, vow books & wedding stationery</li>
              <li>Personalized souvenirs & entourage gifts</li>
              <li>Small changes to our existing designs, just ask</li>
            </ul>
            <div className="row-gap left-row">
              <Link to="/about" className="btn btn-outline">About Us <ArrowRight size={16} /></Link>
            </div>
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="section-sm">
        <div className="container">
          <div className="cat-grid">
            {categories.map((c) => (
              <Link key={c.id} to={`/shop?category=${c.id}`} className="cat-tile">
                <img src={c.image} alt="" loading="lazy" />
                <span className="cat-label">
                  <strong>{c.name}</strong>
                  <small>{c.blurb}</small>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <FeaturedItems />
      <PopularCarousel />

      {/* HOW IT WORKS */}
      <section className="section">
        <div className="container">
          <SectionTitle script="simple & easy" title="Four Steps to Your Special Day" />
          <ol className="steps-grid">
            {STEPS.map((s) => (
              <li key={s.n} className="step-card">
                <span className="step-num">{s.n}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <BehindTheCraft />

      {/* PACKAGES */}
      <section className="section section-tint">
        <div className="container">
          <SectionTitle script="for every celebration" title="Wedding Packages" subtitle="Coordinated sets that make planning simpler" />
          <div className="pkg-row">
            {packages.map((pk) => (
              <article key={pk.id} className={`pkg-tile ${pk.popular ? 'is-popular' : ''}`}>
                {pk.popular && <span className="tier-flag"><Star size={12} fill="currentColor" /> Recommended</span>}
                <div className="pkg-img"><img src={pk.image} alt="" loading="lazy" /></div>
                <div className="pkg-body">
                  <h3>{pk.name}</h3>
                  <p className="muted">{pk.guests}</p>
                  <p className="tier-price">{formatPeso(pk.price)}</p>
                  <ul className="check-list">
                    {pk.inclusions.slice(0, 3).map((i) => <li key={i}><Check size={15} /> {i}</li>)}
                    {pk.inclusions.length > 3 && <li className="more">+ {pk.inclusions.length - 3} more</li>}
                  </ul>
                  <button
                    className={`btn btn-block ${pk.popular ? 'btn-primary' : 'btn-outline'}`}
                    onClick={() => navigate(`/packages?view=${pk.slug}`)}
                  >
                    View Package
                  </button>
                </div>
              </article>
            ))}
          </div>
          <p className="center mt">
            <Link to="/packages#compare" className="text-link">Compare all packages <ArrowRight size={14} /></Link>
          </p>
          <p className="sample-note center">Sample packages and prices for prototype purposes.</p>
        </div>
      </section>

      {/* CUSTOMIZATION INQUIRY */}
      <section className="section">
        <div className="container">
          <SectionTitle script="make it yours" title="Love a Design but Want a Small Change?" />
          <div className="two-ways">
            <div className="way-card">
              <span className="way-icon"><ShoppingBag size={24} strokeWidth={1.4} /></span>
              <h3>Order a ready design</h3>
              <p>Pick from our collection, choose your colors and options, and personalize names and dates.</p>
              <ul className="check-list">
                <li><Check size={16} /> Clear prices and options</li>
                <li><Check size={16} /> Choose your courier & payment</li>
              </ul>
              <Link to="/shop" className="btn btn-primary">Shop Collection</Link>
            </div>
            <div className="way-card way-dark">
              <span className="way-icon"><Palette size={24} strokeWidth={1.4} /></span>
              <h3>Request a customization</h3>
              <p>Want a different color, wording or size? Chat with us before ordering and we'll check what's possible.</p>
              <ul className="check-list">
                <li><Check size={16} /> Color, wording & size changes</li>
                <li><Check size={16} /> Subject to approval by Bella Designs</li>
              </ul>
              <button className="btn btn-light" onClick={() => openChat({ draft: "Hi! I'd like to request a small change to one of your designs. " })}>
                <Wand2 size={16} /> Start a Customization Request
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* CUSTOMER ASSISTANCE */}
      <section className="section section-tint">
        <div className="container">
          <SectionTitle script="we're here for you" title="Customer Assistance" subtitle="Questions before you order? Reach us anytime." />
          <div className="benefit-grid">
            <button className="benefit-card" onClick={() => openChat()}>
              <MessageCircle size={26} strokeWidth={1.3} />
              <h3>Chat with Bella Designs</h3>
              <p>Ask about products, colors, sizes or small adjustments.</p>
              <span className="text-link">Start chatting <ArrowRight size={14} /></span>
            </button>
            <a className="benefit-card" href={site.messenger} target="_blank" rel="noreferrer">
              <MessengerIcon size={26} />
              <h3>Messenger</h3>
              <p>Message our Facebook page for quick replies.</p>
              <span className="text-link">Open Messenger <ArrowRight size={14} /></span>
            </a>
            <Link to="/faqs" className="benefit-card">
              <HelpCircle size={26} strokeWidth={1.3} />
              <h3>FAQs</h3>
              <p>Ordering, payments, couriers and delivery.</p>
              <span className="text-link">Read FAQs <ArrowRight size={14} /></span>
            </Link>
            <Link to="/contact" className="benefit-card">
              <Truck size={26} strokeWidth={1.3} />
              <h3>Delivery & Contact</h3>
              <p>{site.phone} · {site.email}</p>
              <span className="text-link">Contact us <ArrowRight size={14} /></span>
            </Link>
          </div>
        </div>
      </section>

      <PlanningGuide />

      {/* FAQ */}
      <section className="section">
        <div className="container narrow">
          <SectionTitle script="good to know" title="Frequently Asked Questions" />
          {HOME_FAQS.map((f, i) => (
            <AccordionItem
              key={f.q}
              id={`home-faq-${i}`}
              q={f.q}
              a={f.a}
              open={openFaq === i}
              onToggle={() => setOpenFaq(openFaq === i ? -1 : i)}
            />
          ))}
          <p className="center mt">
            <Link to="/faqs" className="text-link">See all FAQs <ArrowRight size={14} /></Link>
          </p>
        </div>
      </section>

      {/* CLOSING CTA */}
      <section className="section-sm">
        <div className="container">
          <div className="custom-cta compact closing-cta">
            <div>
              <h2>Let's make your wedding details beautiful.</h2>
              <p>Start with one piece or a whole package. We're happy to help you choose.</p>
            </div>
            <div className="row-gap">
              <Link to="/shop" className="btn btn-light">Shop Collection</Link>
              <button className="btn btn-primary" onClick={() => openChat()}><MessageCircle size={16} /> Chat with Us</button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
