import { useEffect } from 'react';

/*
  Gentle scroll-reveal: blocks fade/slide in the first time they enter the viewport.
  Children of grids get a small stagger. Skipped for people who prefer reduced motion.
*/
const TARGETS = [
  '.section-title', '.page-head .container > *', '.intro-banner', '.cat-tile', '.bq-card', '.step-card', '.pkg-tile',
  '.two-ways > *', '.assist-card', '.faq-item', '.acc-item', '.craft-copy', '.phone-mock', '.guide-lead', '.guide-list li',
  '.cta-band', '.carousel-head', '.values-grid > *', '.about-story > *', '.social-card', '.contact-card',
  '.package-card', '.compare-wrap', '.note-card', '.ribbon',
].join(',');

export default function useReveal(key) {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return undefined;
    let io;
    const t = setTimeout(() => {
      const els = [...document.querySelectorAll(TARGETS)].filter((el) => !el.closest('.admin') && !el.classList.contains('rv'));
      io = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            if (!e.isIntersecting) return;
            e.target.classList.add('in');
            io.unobserve(e.target);
          });
        },
        { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
      );
      els.forEach((el) => {
        const sibs = el.parentElement ? [...el.parentElement.children] : [];
        el.style.setProperty('--d', `${Math.min(sibs.indexOf(el), 6) * 70}ms`);
        el.classList.add('rv');
        io.observe(el);
      });
    }, 60);
    return () => {
      clearTimeout(t);
      io?.disconnect();
      document.querySelectorAll('.rv:not(.in)').forEach((el) => el.classList.add('in'));
    };
  }, [key]);
}
