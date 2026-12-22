import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import Lenis from 'lenis';
import { animateNav } from './sections/nav';
import { animatePreloader } from './sections/preloader';
import { animateHero } from './sections/hero';
import { animateExpand } from './sections/expand';
import { animateStats } from './sections/stats';
import { animateServices } from './sections/services';
import { animateStudio } from './sections/studio';
import { animateBrilliance } from './sections/brilliance';
import { animateProcess } from './sections/process';
import { animateGallery } from './sections/gallery';
import { animateTestimonials } from './sections/testimonials';
import { animateContact } from './sections/contact';
import { animateFooter } from './sections/footer';

gsap.registerPlugin(ScrollTrigger, MotionPathPlugin);

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/** Starts smooth scroll and every page animation. Returns a cleanup that undoes all of it. */
export function startMotion() {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(hover: hover)').matches;
  const abort = new AbortController();
  const { signal } = abort;
  const on = (el, type, fn) => el.addEventListener(type, fn, { signal });
  const stListeners = [];
  const onST = (type, fn) => { ScrollTrigger.addEventListener(type, fn); stListeners.push([type, fn]); };
  const cleanups = [];

  const lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 1 });
  lenis.on('scroll', ScrollTrigger.update);
  const raf = (t) => lenis.raf(t * 1000);
  gsap.ticker.add(raf);
  gsap.ticker.lagSmoothing(0);
  lenis.stop();

  const ctx = gsap.context(() => {});
  const kit = { $, $$, on, onST, lenis, reduce, fine, signal, ctx };
  ctx.add(() => {

    $$('a[href^="#"]').forEach((a) => on(a, 'click', (e) => {
      const t = a.getAttribute('href'); if (t.length < 2) return;
      e.preventDefault(); lenis.scrollTo(t === '#top' ? 0 : t, { duration: 1.6 });
    }));

    if (fine) {
      startCursor(on);
      $$('.magnetic').forEach((el) => {
        const strength = el.classList.contains('send') || el.classList.contains('badge') ? 0.45 : 0.3;
        const xTo = gsap.quickTo(el, 'x', { duration: 0.8, ease: 'elastic.out(1,.35)' }), yTo = gsap.quickTo(el, 'y', { duration: 0.8, ease: 'elastic.out(1,.35)' });
        on(el, 'mousemove', (e) => { const r = el.getBoundingClientRect(); xTo((e.clientX - r.left - r.width / 2) * strength); yTo((e.clientY - r.top - r.height / 2) * strength); });
        on(el, 'mouseleave', () => { xTo(0); yTo(0); });
      });
    }

    animateNav(kit);
    gsap.to('.progress', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });

    // order matters: pinned sections must be created top to bottom so ScrollTrigger accounts for pin spacing
    [animatePreloader, animateHero, animateExpand, animateStats].forEach((fn) => cleanups.push(fn(kit)));
    $$('.reveal-chars').forEach((h) => {
      gsap.from($$('.c', h), { yPercent: 110, duration: 1.1, ease: 'expo.out', stagger: 0.018, scrollTrigger: { trigger: h, start: 'top 85%' } });
    });
    [animateServices, animateStudio, animateBrilliance, animateProcess, animateGallery, animateTestimonials, animateContact, animateFooter]
      .forEach((fn) => cleanups.push(fn(kit)));
  });

  return () => {
    abort.abort();
    stListeners.forEach(([type, fn]) => ScrollTrigger.removeEventListener(type, fn));
    cleanups.forEach((fn) => fn?.());
    ctx.revert();
    gsap.ticker.remove(raf);
    lenis.destroy();
  };
}

function startCursor(on) {
  const dot = $('.cur-dot'), ring = $('.cur-ring');
  const dx = gsap.quickTo(dot, 'x', { duration: 0.12 }), dy = gsap.quickTo(dot, 'y', { duration: 0.12 });
  const rx = gsap.quickTo(ring, 'x', { duration: 0.55, ease: 'power3' }), ry = gsap.quickTo(ring, 'y', { duration: 0.55, ease: 'power3' });
  on(window, 'mousemove', (e) => { dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY); });
  on(document, 'mouseover', (e) => {
    const lab = e.target.closest('[data-cursor]');
    const hov = e.target.closest('a,button,.knob');
    ring.classList.toggle('label-on', !!lab);
    ring.textContent = lab ? lab.dataset.cursor.toUpperCase() : '';
    ring.classList.toggle('hover', !lab && !!hov);
    ring.classList.toggle('on-dark', !!e.target.closest('.dark, footer'));
  });
}
