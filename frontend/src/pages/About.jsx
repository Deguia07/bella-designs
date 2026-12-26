import { Link } from 'react-router-dom';
import { ArrowRight, Gem, HeartHandshake, MessageCircle, Printer, Scissors, Sparkles } from 'lucide-react';
import SectionTitle from '../components/SectionTitle';
import { FacebookIcon, InstagramIcon, MessengerIcon } from '../components/SocialIcons';
import { categories } from '../data/products';
import { site } from '../data/site';
import { useChat } from '../context/ChatContext';

export default function About() {
  const { openChat } = useChat();
  return (
    <div className="page">
      <div className="page-head">
        <div className="container">
          <span className="script-accent">Our Story</span>
          <h1>About Bella Designs</h1>
          <p>Create · Print · Cut · Inspire</p>
        </div>
      </div>

      <div className="container">
        <section className="intro section-sm">
          <div className="intro-visual">
            <img src="/images/brand-banner.jpg" alt="Bella Designs PH brand banner" className="intro-banner" />
          </div>
          <div className="intro-copy">
            <span className="script-accent left">Who We Are</span>
            <h2>A creative studio for personalized keepsakes</h2>
            <p>
              Bella Designs is a creative studio based in Cainta, Rizal, offering personalized gifts, invitations,
              printing and crafts. For weddings, we create the details your guests hold, read and take home: wax-seal
              invitations, vow books, calligraphy name cards, personalized souvenirs, welcome signs and entourage
              gifts.
            </p>
            <p>
              Every piece is personalized with your names, dates and colors, and we're happy to discuss small
              adjustments to an existing design so it fits your celebration.
            </p>
            <div className="social-row">
              <a href={site.facebook} target="_blank" rel="noreferrer"><FacebookIcon /> Facebook</a>
              {site.instagram && <a href={site.instagram} target="_blank" rel="noreferrer"><InstagramIcon /> Instagram</a>}
              <a href={site.messenger} target="_blank" rel="noreferrer"><MessengerIcon /> Messenger</a>
            </div>
          </div>
        </section>

        <section className="section-sm">
          <SectionTitle script="What We Do" title="Products & Services" />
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
        </section>

        <section className="section-sm">
          <SectionTitle script="Our Craft" title="How We Create" />
          <div className="values-grid four">
            <div className="value">
              <Sparkles size={28} strokeWidth={1.2} />
              <h3>Create</h3>
              <p>Designs made around your names, motif and story.</p>
            </div>
            <div className="value">
              <Printer size={28} strokeWidth={1.2} />
              <h3>Print</h3>
              <p>Invitations, labels and stationery printed with care.</p>
            </div>
            <div className="value">
              <Scissors size={28} strokeWidth={1.2} />
              <h3>Cut</h3>
              <p>Precision-cut vinyl names and details for a polished finish.</p>
            </div>
            <div className="value">
              <Gem size={28} strokeWidth={1.2} />
              <h3>Inspire</h3>
              <p>Keepsakes your guests will want to keep and use.</p>
            </div>
          </div>
        </section>

        <section className="section-sm">
          <div className="values-grid">
            <div className="value">
              <Gem size={28} strokeWidth={1.2} />
              <h3>Commitment to Quality</h3>
              <p>Materials are chosen carefully, and every piece is checked before it's packed.</p>
            </div>
            <div className="value">
              <Sparkles size={28} strokeWidth={1.2} />
              <h3>Personal Touches</h3>
              <p>Names, dates, colors and wording are tailored to you.</p>
            </div>
            <div className="value">
              <HeartHandshake size={28} strokeWidth={1.2} />
              <h3>Caring Customer Experience</h3>
              <p>From your first question to delivery day, we're happy to guide you.</p>
            </div>
          </div>
        </section>

        <div className="custom-cta compact">
          <div>
            <h2>Let's create something beautiful together</h2>
            <p>Browse our collection or send us a message. We'd love to hear about your wedding.</p>
          </div>
          <div className="row-gap">
            <Link to="/shop" className="btn btn-light">Shop Collection <ArrowRight size={16} /></Link>
            <button className="btn btn-primary" onClick={() => openChat()}>
              <MessageCircle size={16} /> Chat with Us
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
