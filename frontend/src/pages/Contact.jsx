import { useState } from 'react';
import { CircleCheck, Mail, MapPin, MessageCircle, Phone, Send } from 'lucide-react';
import { FacebookIcon, InstagramIcon, MessengerIcon, ShopBagIcon } from '../components/SocialIcons';
import { site } from '../data/site';
import { useChat } from '../context/ChatContext';

const EMPTY = { name: '', email: '', topic: 'Product inquiry', message: '' };

export default function Contact() {
  const { openChat } = useChat();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(null);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    const errs = {};
    if (form.name.trim().length < 2) errs.name = 'Please enter your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) errs.email = 'Enter a valid email address.';
    if (form.message.trim().length < 10) errs.message = 'Please write at least 10 characters.';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    // Simulated: stored locally only.
    const inquiries = JSON.parse(localStorage.getItem('bela-inquiries') || '[]');
    localStorage.setItem('bela-inquiries', JSON.stringify([{ ...form, date: new Date().toISOString() }, ...inquiries]));
    setSent(form.name.trim().split(' ')[0]);
    setForm(EMPTY);
  };

  return (
    <div className="page">
      <div className="page-head">
        <div className="container">
          <h1>Contact Us</h1>
          <p>We'd love to help with your wedding details ♡</p>
        </div>
      </div>

      <div className="container contact-layout">
        <div className="contact-info">
          <a href={site.facebook} target="_blank" rel="noreferrer" className="social-card fb">
            <FacebookIcon size={26} />
            <span>
              <strong>Visit us on Facebook</strong>
              <small>See our latest designs and send us a message</small>
            </span>
          </a>
          <a href={site.messenger} target="_blank" rel="noreferrer" className="social-card">
            <MessengerIcon size={26} />
            <span>
              <strong>Message us on Messenger</strong>
              <small>Bella Designs: quick replies to your questions</small>
            </span>
          </a>
          <a href={site.shopee} target="_blank" rel="noreferrer" className="social-card">
            <ShopBagIcon size={26} />
            <span>
              <strong>Shop on Shopee</strong>
              <small>Order our items through Shopee</small>
            </span>
          </a>
          {site.instagram && (
            <a href={site.instagram} target="_blank" rel="noreferrer" className="social-card">
              <InstagramIcon size={26} />
              <span>
                <strong>Follow on Instagram</strong>
                <small>Wedding inspiration & new pieces</small>
              </span>
            </a>
          )}

          <ul className="contact-list">
            <li><Phone size={18} /><span><small>Mobile</small><a href={`tel:${site.phoneIntl}`}>{site.phone}</a></span></li>
            <li><Mail size={18} /><span><small>Email</small><a href={`mailto:${site.email}`}>{site.email}</a></span></li>
            <li><MapPin size={18} /><span><small>Location</small>{site.location}</span></li>
          </ul>

          <button className="btn btn-outline btn-block" onClick={() => openChat()}>
            <MessageCircle size={16} /> Chat with Us Instead
          </button>
        </div>

        <div className="panel">
          {sent ? (
            <div className="sent-state">
              <CircleCheck size={48} strokeWidth={1.2} />
              <h2 className="h-serif">Thank you, {sent}!</h2>
              <p>Your inquiry was received (simulated). Bella Designs will get back to you soon.</p>
              <button className="btn btn-outline" onClick={() => setSent(null)}>Send another inquiry</button>
            </div>
          ) : (
            <form className="form" onSubmit={submit} noValidate>
              <h2 className="h-serif">Send an Inquiry</h2>
              <div className="form-grid">
                <label className={`field ${errors.name ? 'has-error' : ''}`}>
                  <span>Name <b>*</b></span>
                  <input value={form.name} onChange={set('name')} autoComplete="name" aria-invalid={!!errors.name} />
                  {errors.name && <small className="error">{errors.name}</small>}
                </label>
                <label className={`field ${errors.email ? 'has-error' : ''}`}>
                  <span>Email <b>*</b></span>
                  <input type="email" value={form.email} onChange={set('email')} autoComplete="email" aria-invalid={!!errors.email} />
                  {errors.email && <small className="error">{errors.email}</small>}
                </label>
                <label className="field span-2">
                  <span>Topic</span>
                  <select value={form.topic} onChange={set('topic')}>
                    <option>Product inquiry</option>
                    <option>Customization request</option>
                    <option>Wedding packages</option>
                    <option>Order concern</option>
                    <option>Other</option>
                  </select>
                </label>
                <label className={`field span-2 ${errors.message ? 'has-error' : ''}`}>
                  <span>Message <b>*</b></span>
                  <textarea rows={5} value={form.message} onChange={set('message')} placeholder="Tell us about your wedding date, motif, and what you need…" aria-invalid={!!errors.message} />
                  {errors.message && <small className="error">{errors.message}</small>}
                </label>
              </div>
              <p className="form-hint">Customization requests are subject to approval by Bella Designs.</p>
              <button type="submit" className="btn btn-primary">
                <Send size={16} /> Send Inquiry
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
