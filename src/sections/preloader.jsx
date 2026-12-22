import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { heroIntro, setHeroStart } from './hero';

const ARCH = 'M6 96V40a34 34 0 0 1 68 0v56z';

export function Preloader() {
  return (
    <div className="pre">
      <svg className="pre-mask" aria-hidden="true">
        <defs>
          <mask id="preHole" maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%">
            <rect width="100%" height="100%" fill="#fff" />
            <path className="hole" d={ARCH} fill="#000" transform="scale(0)" />
          </mask>
        </defs>
        <rect width="100%" height="100%" fill="#15120F" mask="url(#preHole)" />
        <path className="hole-ring" d={ARCH} fill="none" stroke="#B4532A" strokeWidth="2" vectorEffect="non-scaling-stroke" transform="scale(0)" />
      </svg>
      <div className="pre-ui">
        <div className="pre-lock">
          <svg className="pre-mark" viewBox="0 0 80 100" aria-label="VivaDecor">
            <defs><clipPath id="preArch"><path d={ARCH} /></clipPath></defs>
            <rect className="fill" x="0" y="0" width="80" height="100" clipPath="url(#preArch)" />
            <path className="s p-arch" d="M6 96V40a34 34 0 0 1 68 0v56" />
            <path className="s v" d="M6 40L40 96L74 40" />
            <path className="s floor" d="M0 96H80" />
            <circle className="sun" cx="40" cy="24" r="5" />
          </svg>
          <div className="pre-name"><div className="pre-name-in">
            <div className="pn-word">
              <span>V</span><span>i</span><span>v</span><span>a</span>
              <span className="l">D</span><span className="l">e</span><span className="l">c</span><span className="l">o</span><span className="l">r</span>
            </div>
            <div className="pn-tag">Interior design studio</div>
          </div></div>
        </div>
      </div>
      <div className="pre-c tl">VivaDecor®</div>
      <div className="pre-c tr">Interiors, considered<br />Est. 2012</div>
      <div className="pre-c bl">Los Angeles · Remote</div>
      <div className="pre-c br"><b className="pre-count">000</b> / 100</div>
    </div>
  );
}

/* Logo build: arch draws, V draws, sun drops, the arch fills with clay as the page loads,
   then the name slides out. Exit: the mark folds back and its arch becomes a window that opens onto the page. */
export function animatePreloader({ $, $$, ctx, lenis, reduce, signal }) {
  setHeroStart();
  const imgs = $$('img').slice(0, 6).map((i) => (i.complete ? Promise.resolve() : new Promise((r) => { i.onload = i.onerror = r; })));
  const ready = Promise.all([document.fonts.ready, ...imgs]);
  const counter = { v: 0 };
  const count = $('.pre-count');
  const draw = (el) => { const l = el.getTotalLength(); gsap.set(el, { strokeDasharray: l, strokeDashoffset: l }); return el; };
  const preLetters = $$('.pn-word span');
  gsap.set('.pre-mark .fill', { scaleY: 0, transformOrigin: '50% 100%' });
  gsap.set('.pre-mark .floor', { scaleX: 0, transformOrigin: '50% 50%' });
  gsap.set('.pre-mark .sun', { y: -46, opacity: 0, transformOrigin: '50% 50%' });
  gsap.set(preLetters, { yPercent: 115 });
  gsap.set('.pn-tag', { opacity: 0, letterSpacing: '.7em' });
  gsap.set('.pre-c', { opacity: 0, y: 10 });
  const tlIn = gsap.timeline({ defaults: { ease: 'expo.out' } });
  tlIn.to(draw($('.pre-mark .p-arch')), { strokeDashoffset: 0, duration: 1.3, ease: 'power3.inOut' }, 0)
    .to('.pre-mark .floor', { scaleX: 1, duration: 1.1, ease: 'power3.inOut' }, 0.1)
    .to(draw($('.pre-mark .v')), { strokeDashoffset: 0, duration: 1, ease: 'power3.inOut' }, 0.6)
    .to('.pre-mark .sun', { y: 0, opacity: 1, duration: 1, ease: 'bounce.out' }, 1.15)
    .to('.pre-c', { opacity: (i, el) => (el.classList.contains('br') ? 0.8 : 0.5), y: 0, duration: 1, stagger: 0.08 }, 0.3)
    .to('.pre-mark .fill', { scaleY: 1, duration: 2.1, ease: 'power2.inOut' }, 0.7)
    .to(counter, { v: 100, duration: 2.1, ease: 'power2.inOut', onUpdate: () => { count.textContent = String(Math.round(counter.v)).padStart(3, '0'); } }, 0.7)
    .to('.pre-name', { width: 'auto', duration: 1.2, ease: 'expo.inOut' }, 1.7)
    .to(preLetters, { yPercent: 0, duration: 1.1, stagger: 0.04 }, 1.95)
    .to('.pn-tag', { opacity: 0.55, letterSpacing: '.32em', duration: 1.4 }, 2.2);
  if (reduce) tlIn.timeScale(20);

  function preExit() {
    const pre = $('.pre'), hole = $('.pre .hole'), ring = $('.pre .hole-ring'), mark = $('.pre-mark');
    const geo = { k: 1, cx: 0, cy: 0 };
    const place = () => {
      const t = `translate(${geo.cx} ${geo.cy}) scale(${geo.k}) translate(-40 -60)`;
      hole.setAttribute('transform', t); ring.setAttribute('transform', t);
    };
    const tl = gsap.timeline();
    tl.to(preLetters, { yPercent: -115, duration: 0.55, stagger: 0.025, ease: 'power3.in' }, 0.25)
      .to('.pn-tag, .pre-c', { opacity: 0, y: -8, duration: 0.45, ease: 'power2.in' }, 0.3)
      .to('.pre-name', { width: 0, duration: 0.9, ease: 'expo.inOut' }, 0.6)
      .to(mark, { scale: 0.86, duration: 0.45, ease: 'power2.in' }, 1.15)
      .add(() => {
        const r = mark.getBoundingClientRect(), s = r.width / 80;
        Object.assign(geo, { k: s, cx: r.left + 40 * s, cy: r.top + 60 * s });
        place(); gsap.set('.pre-ui', { opacity: 0 });
      }, 1.6)
      .to(geo, { k: () => (3 * Math.hypot(window.innerWidth, window.innerHeight)) / 80, duration: 1.5, ease: 'expo.inOut', onUpdate: place }, 1.6)
      .to(ring, { opacity: 0, duration: 0.6, ease: 'power1.in' }, 2.3)
      .add(heroIntro(), 1.7)
      // React owns .pre, so hide it instead of removing it
      .add(() => { lenis.start(); pre.style.display = 'none'; ScrollTrigger.refresh(); }, 3.1);
    if (reduce) tl.timeScale(20);
  }
  Promise.all([ready, tlIn.then()]).then(() => {
    if (!signal.aborted) ctx.add(preExit);
  });
  return () => { $('.pre').style.display = ''; };
}
