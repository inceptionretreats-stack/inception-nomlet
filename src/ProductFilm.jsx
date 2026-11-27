import { useEffect, useRef } from 'react';
import { MotionTitle, clamp, smooth } from './Motion.jsx';
import { AssetImage } from './AssetImage.jsx';

const interpolate = (value, points) => {
  for (let index = 1; index < points.length; index++) {
    if (value <= points[index][0]) {
      const [a, from] = points[index - 1];
      const [b, to] = points[index];
      return from + (to - from) * smooth((value - a) / (b - a));
    }
  }
  return points.at(-1)[1];
};

export default function ProductFilm() {
  const root = useRef(null);
  const orbit = useRef(null);
  const canvas = useRef(null);
  const stage = useRef(null);
  useEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const sheets = Array.from({ length: 6 }, () => new Image());
    const poster = new Image();
    const context = canvas.current.getContext('2d');
    let frame = 0;
    let drawn = -1;
    let active = true;
    let rasterSize = 0;
    const update = () => {
      frame = 0;
      const rect = root.current.getBoundingClientRect();
      const vh = innerHeight;
      const mobile = innerWidth <= 700;
      const u = Math.max(0, -rect.top / vh);
      const filmFrame = reduced.matches ? 0 : Math.round(clamp(u / 6.9) * 95);
      const sprite = sheets[Math.floor(filmFrame / 16)];
      const move = smooth((u - 1.4) / .7);
      const x = mobile ? interpolate(u, [[0, .5], [1.4, .5], [2.1, .66], [3.8, .55]]) : interpolate(u, [[0, .5], [1.4, .5], [2.1, .77], [3.6, .765], [5.5, .75]]);
      const y = mobile ? interpolate(u, [[0, .58], [.7, .56], [1.4, .39], [2.1, .34]]) : interpolate(u, [[0, .653], [.7, .633], [1.4, .524], [2.1, .5]]);
      const size = mobile ? rect.width * (1.15 - move * .18) : Math.min(rect.width * .48, vh * .774) * interpolate(u, [[0, .905], [.7, .912], [1.4, .954], [2.1, .962], [4.8, 1]]);
      // Size the backing store for the largest pose at the current screen density.
      // Keeping it stable across scroll poses avoids repeated raster resizing.
      const maximumSize = mobile ? rect.width * 1.15 : Math.min(rect.width * .48, vh * .774);
      const resolution = Math.min(2400, Math.ceil(maximumSize * Math.min(devicePixelRatio || 1, 3)));
      if (resolution !== rasterSize) {
        canvas.current.width = resolution;
        canvas.current.height = resolution;
        context.imageSmoothingEnabled = true;
        context.imageSmoothingQuality = 'high';
        rasterSize = resolution;
        drawn = -1;
      }
      const hasPoster = poster.complete && poster.naturalWidth > 0;
      const hasSprite = sprite.complete && sprite.naturalWidth > 0;
      if (filmFrame !== drawn && (hasSprite || (hasPoster && filmFrame < 3))) {
        context.clearRect(0, 0, rasterSize, rasterSize);
        const posterWeight = hasPoster ? (hasSprite ? 1 - smooth(filmFrame / 3) : 1) : 0;
        if (hasSprite && posterWeight < 1) {
          const cell = sprite.naturalWidth / 4;
          const tile = filmFrame % 16;
          context.globalAlpha = 1;
          context.drawImage(sprite, tile % 4 * cell, Math.floor(tile / 4) * cell, cell, cell, 0, 0, rasterSize, rasterSize);
        }
        if (posterWeight > 0) {
          context.globalAlpha = posterWeight;
          // Align the native 800px still with frame zero's transparent jar bounds.
          context.drawImage(poster, rasterSize * 50.2 / 600, rasterSize * 67.6 / 600, rasterSize * 504 / 600, rasterSize * 504 / 600);
          context.globalAlpha = 1;
        }
        drawn = filmFrame;
      }
      const exit = reduced.matches ? 1 : 1 - smooth((u - 7) / .72);
      orbit.current.style.width = `${size}px`;
      orbit.current.style.height = `${size}px`;
      orbit.current.style.transform = `translate3d(${rect.width * (reduced.matches ? .5 : x)}px,${vh * (reduced.matches ? .58 : y)}px,0) translate(-50%,-50%) scale(${exit})`;
      stage.current.dataset.active = String(reduced.matches || (rect.bottom > 0 && rect.top < vh));
      root.current.dataset.frame = String(filmFrame);
      root.current.style.setProperty('--film-vh', `${vh}px`);
      const lidWords = root.current.querySelectorAll('.lid-title .scrub-word');
      lidWords.forEach((word, index) => word.style.setProperty('--word-light', reduced.matches ? 1 : .2 + smooth((u - 4.05 - index * .48) / 1.05) * .8));
    };
    const schedule = () => { if (!frame && active) frame = requestAnimationFrame(update); };
    poster.onload = () => { drawn = -1; schedule(); };
    poster.fetchPriority = 'high';
    poster.src = '/assets/chilli-crisp.webp';
    sheets.forEach((sheet, index) => { sheet.onload = () => { drawn = -1; schedule(); }; sheet.src = `/assets/sequence-${index}.webp`; });
    addEventListener('scroll', schedule, { passive: true });
    addEventListener('resize', schedule);
    reduced.addEventListener('change', schedule);
    update();
    return () => { active = false; cancelAnimationFrame(frame); removeEventListener('scroll', schedule); removeEventListener('resize', schedule); reduced.removeEventListener('change', schedule); poster.onload = null; sheets.forEach(sheet => { sheet.onload = null; }); };
  }, []);
  return <section ref={root} className="product-story" aria-label="Meet Nomlet chilli crisp">
    <div ref={stage} className="sequence-stage" aria-hidden="true" data-active="true"><div ref={orbit} className="jar-orbit"><canvas ref={canvas} width="700" height="700" className="jar-sequence" /></div></div>
    <div className="story-panels">
      <section className="hero panel"><MotionTitle tag="h1" className="hero-title" lines={['Spoon it on', 'everything']} /><div className="hero-copy"><p>Crisp shallot, garlic and Sichuan chilli, fried slow in small batches.</p><a className="button yellow" href="#shop">Shop the jars <span>↗</span></a></div><div className="hero-spec"><h3>Chilli Crisp</h3><span>200 g · Heat 4/5 · $14</span></div></section>
      <section className="side panel"><div><MotionTitle lines={['Every side is', 'the good side']} /><p>Packed to the shoulder with crisp, so there is never a sad spoonful.</p></div></section>
      <section className="inside-preview panel"><div><MotionTitle lines={['Three things.', 'No filler.']} /><div className="ingredient-peeks">{[['chillies', 'Sichuan chilli'], ['garlic', 'Slow garlic'], ['sesame', 'Toasted sesame']].map(([photo, label]) => <div key={photo}><AssetImage src={`/assets/${photo}.jpg`} alt="" loading="lazy" /><h3>{label}</h3></div>)}</div></div></section>
      <section className="lid panel"><div className="lid-content"><div className="lid-note"><p>Lift the lid and the smell gets there first: toasted shallot, garlic and a slow Sichuan buzz.</p><button className="button outline" onClick={event => window.dispatchEvent(new CustomEvent('nomlet:ingredients', { detail: { trigger: event.currentTarget } }))}>Read the label <span>↗</span></button></div><MotionTitle className="lid-title" lines={['Lid off.', 'Spoon in.']} /></div></section>
    </div>
  </section>;
}
