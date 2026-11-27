import { useEffect } from 'react';

export const clamp = value => Math.max(0, Math.min(1, value));
export const smooth = value => { const p = clamp(value); return p * p * (3 - 2 * p); };

export function MotionTitle({ lines, tag: Tag = 'h2', className = '' }) {
  let index = 0;
  return <Tag className={`scrub-title ${className}`} aria-label={lines.join(' ')}>{lines.map((line, lineIndex) => <span className="title-line" key={line}>{line.split(' ').map(word => <span className="scrub-word" aria-hidden="true" key={`${lineIndex}-${index}`} style={{ '--word': index++ }}>{word}{' '}</span>)}</span>)}</Tag>;
}

export function useSceneMotion(heat) {
  useEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let entries = [];
    let previousY = scrollY;
    let drift = 0;
    const titleSelector = 'main .scrub-title:not(.hero-title):not(.lid-title)';
    const mediaSelector = '.slow .split-photo,.process-steps article,.feature-grid article,.product-card,.recipe-card,.footer-jar>img';
    const documentTop = element => { let top = 0; for (let node = element; node; node = node.offsetParent) top += node.offsetTop; return top; };
    const measure = () => {
      entries = [...document.querySelectorAll(mediaSelector)].map((el, index) => ({ el, top: documentTop(el), height: el.offsetHeight, index }));
      schedule();
    };
    const update = () => {
      frame = 0;
      const y = scrollY;
      const vh = innerHeight;
      document.documentElement.style.setProperty('--header-shift', `${Math.min(y, 26) + Math.max(0, y - vh)}px`);
      // The animated header leaves the viewport after the hero. Keep its hidden
      // controls out of the keyboard order until it returns to view.
      const header = document.querySelector('.header');
      if (header) header.inert = y >= vh + 40;
      drift += ((y - previousY) * .006 - drift) * .2;
      previousY = y;
      document.documentElement.style.setProperty('--scroll-drift', `${Math.max(-3, Math.min(3, drift))}deg`);
      for (const heading of document.querySelectorAll(titleSelector)) {
        const rect = heading.getBoundingClientRect();
        const progress = reduced.matches ? 1 : clamp((vh * .94 - rect.top) / (vh * .58));
        const words = heading.querySelectorAll('.scrub-word');
        words.forEach((word, index) => word.style.setProperty('--word-light', reduced.matches ? 1 : .2 + smooth((progress - index / words.length * .64) / .36) * .8));
      }
      for (const { el, top, height, index } of entries) {
        const progress = reduced.matches ? 1 : smooth((vh + y - top) / Math.min(vh * .65, height + 240));
        const crossing = reduced.matches ? 0 : Math.max(-1, Math.min(1, (top - y - vh * .5) / (vh + height)));
        el.style.setProperty('--enter', progress.toFixed(4));
        el.style.setProperty('--crossing', crossing.toFixed(4));
        el.style.setProperty('--card-angle', `${(index % 2 ? 1 : -1) * (index % 3 + 1) * 2.2}deg`);
      }
      for (const photo of document.querySelectorAll('.noodle-night,.newsletter-jar,.round-stamp')) {
        const rect = photo.getBoundingClientRect();
        const progress = reduced.matches ? .5 : clamp((vh - rect.top) / (vh + rect.height));
        photo.style.setProperty('--pass', progress.toFixed(4));
      }
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    const observer = new ResizeObserver(measure);
    observer.observe(document.querySelector('main'));
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', measure);
    reduced.addEventListener('change', measure);
    let active = true;
    document.fonts.ready.then(() => { if (active) measure(); });
    measure();
    return () => { active = false; cancelAnimationFrame(frame); observer.disconnect(); removeEventListener('scroll', schedule); removeEventListener('resize', measure); reduced.removeEventListener('change', measure); };
  }, [heat]);
}
