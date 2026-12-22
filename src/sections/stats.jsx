import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const STATS = [['400', 'Projects completed'], ['600', 'Happy clients'], ['100', 'Signature styles']];
const REEL = Array.from({ length: 20 }, (_, k) => k % 10);

export function Stats() {
  return (
    <section className="stats">
      {STATS.map(([value, label]) => (
        <div className="stat" key={label}>
          <div className="odo">
            {[...value].map((d, i) => (
              <span className="col" data-d={d} key={i}>{REEL.map((n, k) => <span key={k}>{n}</span>)}</span>
            ))}
            <sup>+</sup>
          </div>
          <p>{label}</p>
        </div>
      ))}
    </section>
  );
}

export function animateStats({ $$, signal }) {
  // size each column to its final digit so narrow glyphs like "1" don't leave gaps
  document.fonts.ready.then(() => {
    if (signal.aborted) return;
    $$('.odo').forEach((o) => $$('.col', o).forEach((col) => {
      const m = document.createElement('span'); m.textContent = col.dataset.d; m.style.cssText = 'position:absolute;visibility:hidden';
      o.append(m); col.style.width = m.getBoundingClientRect().width / parseFloat(getComputedStyle(o).fontSize) + 'em'; m.remove();
      col.style.alignItems = 'center';
    }));
  });
  ScrollTrigger.create({ trigger: '.stats', start: 'top 75%', once: true, onEnter: () => {
    $$('.odo .col').forEach((c, i) => gsap.fromTo(c, { yPercent: 0 }, { yPercent: -((10 + +c.dataset.d) / 20) * 100, duration: 2.4 + (i % 3) * 0.3, ease: 'expo.out', delay: i * 0.06 }));
    gsap.to('.stats', { '--sx': 1, duration: 1.6, ease: 'expo.inOut' });
    gsap.to('.stat', { '--sy': 1, duration: 1.4, ease: 'expo.inOut', stagger: 0.15, delay: 0.3 });
    gsap.from('.stat p', { y: 16, opacity: 0, duration: 1, stagger: 0.12, delay: 0.6, ease: 'expo.out' });
  } });
}
