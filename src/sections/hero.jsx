import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Chars } from '../split-text';

const MARQUEE = ['Living Rooms', 'Lighting', 'Outdoor Spaces', 'Commercial Offices', 'Bespoke Furniture', 'Material Curation'];

export function Hero() {
  return (
    <section className="hero" id="top">
      <div>
        <span className="label hero-in">Interior Design Studio · Est. 2012</span>
        <h1>
          <span className="line"><span><Chars text="Rooms that" /></span></span>
          <span className="line"><span><em><Chars text="breathe" /></em><Chars text=" with" /></span></span>
          <span className="line"><span><Chars text="you." /></span></span>
        </h1>
        <p className="lede hero-in">Timeless elegance and modern craft, shaped around the way you live. We design the light, the layout and every detail in between.</p>
        <div className="row hero-in">
          <a href="#contact" className="btn magnetic">Start your project <span className="arr">→</span></a>
          <a href="#work" className="btn ghost magnetic">View our work</a>
        </div>
      </div>
      <div className="arch-wrap">
        <div className="arch"><img src="/image1.png" alt="Warm living room" /><div className="arch-shine" /></div>
        <a href="#contact" className="badge magnetic" aria-label="Start a project">
          <svg viewBox="0 0 148 148">
            <defs><path id="circ" d="M74,74 m-55,0 a55,55 0 1,1 110,0 a55,55 0 1,1 -110,0" /></defs>
            <text fontFamily="Geist Mono" fontSize="11" letterSpacing="4.2" fill="#EEE8DF"><textPath href="#circ">START A PROJECT · START A PROJECT · </textPath></text>
          </svg>
          <span className="arr">↘</span>
        </a>
      </div>
      <div className="marquee"><div className="mq">
        {[...MARQUEE, ...MARQUEE].flatMap((m, i) => [<span key={`s${i}`}>{m}</span>, <i key={`i${i}`}>✦</i>])}
      </div></div>
    </section>
  );
}

// Starting state, set before the preloader so nothing flashes when the mask opens.
export function setHeroStart() {
  gsap.set('.hero h1 .c', { yPercent: 115, rotate: 8 });
  gsap.set('.hero-in', { y: 30, opacity: 0 });
  gsap.set('.nav', { y: -100, opacity: 0 });
  gsap.set('.badge', { scale: 0, rotate: -120 });
  gsap.set('.arch img', { scale: 1.45 });
}

export function heroIntro() {
  const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
  tl.to('.arch', { clipPath: 'inset(0% 0 0 0 round 999px 999px 0 0)', duration: 1.6, ease: 'expo.inOut' }, 0)
    .to('.arch img', { scale: 1, duration: 2.4 }, 0.2)
    .to('.hero h1 .c', { yPercent: 0, rotate: 0, duration: 1.3, stagger: 0.022 }, 0.35)
    .to('.hero-in', { y: 0, opacity: 1, duration: 1.2, stagger: 0.1 }, 0.8)
    .to('.nav', { y: 0, opacity: 1, duration: 1.2, clearProps: 'transform,opacity' }, 0.9)
    .to('.badge', { scale: 1, rotate: 0, duration: 1.4, ease: 'elastic.out(1,.6)' }, 1.1)
    .from('.mq', { xPercent: 10, opacity: 0, duration: 1.6 }, 1);
  return tl;
}

export function animateHero({ $, on, fine }) {
  const arch = $('.arch'), archImg = $('.arch img');
  if (fine) on($('.hero'), 'mousemove', (e) => {
    const x = e.clientX / window.innerWidth - 0.5, y = e.clientY / window.innerHeight - 0.5;
    gsap.to(arch, { rotateY: x * 14, rotateX: -y * 10, duration: 1.2, ease: 'power3' });
    gsap.to(archImg, { x: -x * 30, y: -y * 20, duration: 1.2, ease: 'power3' });
    arch.style.setProperty('--mx', (x + 0.5) * 100 + '%'); arch.style.setProperty('--my', (y + 0.5) * 100 + '%');
  });
  gsap.to('.hero h1', { yPercent: -18, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.arch-wrap', { yPercent: 10, scale: 0.94, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  // marquee reacts to scroll velocity + direction
  const mq = gsap.to('.mq', { xPercent: -50, repeat: -1, duration: 34, ease: 'none' });
  mq.totalTime(mq.duration() * 200);
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: (s) => {
    const boost = 1 + Math.min(Math.abs(s.getVelocity()) / 250, 8);
    gsap.to(mq, { timeScale: s.direction * boost, duration: 0.2, overwrite: true });
    gsap.to(mq, { timeScale: s.direction, duration: 1.4, delay: 0.25 });
  } });
}
