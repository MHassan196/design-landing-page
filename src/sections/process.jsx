import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Chars } from '../split-text';

const STEPS = [
  { when: 'STEP 01 · WEEK 1', lead: 'Start the ', word: 'project', img: '/images/living-beige.jpg', tags: ['Site visit', 'Brief', 'Budget plan'],
    text: 'Tell us about your space and how you want to live in it. We agree the brief, the budget and the timeline together.' },
  { when: 'STEP 02 · WEEKS 2–6', lead: 'Craft the ', word: 'design', img: '/images/stairs.jpg', tags: ['Moodboards', '3D renders', 'Samples'],
    text: 'We work closely with you on moodboards, 3D renders and material samples until every detail feels right.' },
  { when: 'STEP 03 · WEEKS 7–14', lead: 'Bring it to ', word: 'life', img: '/images/living-boho.jpg', tags: ['Build', 'Styling', 'Handover'],
    text: 'Our team runs the build with care and keeps you updated. Then we hand you the keys to a transformed space.' },
];

export function Process() {
  return (
    <section className="process" id="process">
      <div className="p-left">
        <span className="label">How it works</span>
        <h2 className="h2 reveal-chars" style={{ marginTop: 24 }}><Chars text="Three simple" /><br /><em><Chars text="steps." /></em></h2>
        <div className="bignum">
          <div className="flip"><span>01</span></div>
          <div className="p-stack">
            {STEPS.map((s, i) => <img key={s.img} className={i === 0 ? 'on' : undefined} src={s.img} alt="" />)}
          </div>
        </div>
      </div>
      <div className="steps">
        <svg><path className="track-path" /><path className="draw-path" /><circle className="runner" r="7" /></svg>
        {STEPS.map((s, i) => (
          <div className={i === 0 ? 'step on' : 'step'} key={s.when}>
            <small>{s.when}</small>
            <h3>{s.lead}<em>{s.word}</em></h3>
            <p>{s.text}</p>
            <ul>{s.tags.map((t) => <li key={t}>{t}</li>)}</ul>
          </div>
        ))}
      </div>
    </section>
  );
}

export function animateProcess({ $, $$, on }) {
  const steps = $$('.step'), stepsBox = $('.steps'), svg = $('.steps svg');
  const buildPath = () => {
    const h = stepsBox.offsetHeight;
    svg.setAttribute('height', h); svg.setAttribute('viewBox', `0 0 40 ${h}`);
    const d = `M20 0 C 0 ${h * 0.17}, 40 ${h * 0.33}, 20 ${h * 0.5} S 0 ${h * 0.83}, 20 ${h}`;
    $('.track-path').setAttribute('d', d); $('.draw-path').setAttribute('d', d);
    const len = $('.draw-path').getTotalLength();
    gsap.set('.draw-path', { strokeDasharray: len, strokeDashoffset: len });
  };
  buildPath();
  const procTl = gsap.timeline({ scrollTrigger: { trigger: stepsBox, start: 'top 55%', end: 'bottom 55%', scrub: 1 } });
  procTl.to('.draw-path', { strokeDashoffset: 0, ease: 'none' }, 0)
    .to('.runner', { motionPath: { path: '.draw-path', align: '.draw-path', alignOrigin: [0.5, 0.5] }, ease: 'none' }, 0);

  let cur = 0;
  const flip = $('.flip'), stackImgs = $$('.p-stack img');
  const setStep = (i) => {
    if (i === cur) return;
    const dir = i > cur ? 1 : -1;
    // fast scrolling can start a new flip before the last one ends: drop any number still leaving,
    // and animate out the one that's actually showing (the newest span)
    const spans = $$('span', flip), old = spans[spans.length - 1];
    spans.slice(0, -1).forEach((s) => { gsap.killTweensOf(s); s.remove(); });
    gsap.killTweensOf(old);
    const nu = document.createElement('span'); nu.textContent = '0' + (i + 1); flip.append(nu);
    gsap.to(old, { yPercent: -100 * dir, rotateX: 60 * dir, opacity: 0, duration: 0.8, ease: 'expo.inOut', onComplete: () => old.remove() });
    gsap.fromTo(nu, { yPercent: 100 * dir, rotateX: -60 * dir, opacity: 0 }, { yPercent: 0, rotateX: 0, opacity: 1, duration: 0.8, ease: 'expo.inOut' });
    stackImgs.forEach((im, k) => { im.style.zIndex = k === i ? 2 : 1; });
    gsap.fromTo(stackImgs[i], { clipPath: 'inset(100% 0 0 0)', scale: 1.2 }, { clipPath: 'inset(0% 0 0 0)', scale: 1, duration: 1.1, ease: 'expo.inOut' });
    steps.forEach((s, k) => s.classList.toggle('on', k === i));
    cur = i;
  };
  // mobile/tablet: the number strip is sticky; mark it once it sticks so it can cover text scrolling behind the nav
  ScrollTrigger.create({ trigger: '.bignum', start: 'top 84px', endTrigger: '.process', end: 'bottom top', toggleClass: 'stuck' });
  steps.forEach((s, i) => ScrollTrigger.create({ trigger: s, start: 'top 55%', end: 'bottom 55%', onEnter: () => setStep(i), onEnterBack: () => setStep(i) }));
  if (document.readyState !== 'complete') on(window, 'load', () => { buildPath(); ScrollTrigger.refresh(); });
}
