import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Words } from '../split-text';

export function Expand() {
  return (
    <section className="expand">
      <div className="frame"><img src="/images/living-warm.jpg" alt="" /></div>
      <div className="copy"><div>
        <h2 className="blur-words"><Words text="Every room starts" /><br /><Words text="as a " /><em><Words text="feeling." /></em></h2>
        <div className="sub">We design for how a space feels, then for how it looks</div>
      </div></div>
    </section>
  );
}

/* Pinned arch -> full bleed. The arch shape is computed in px every frame. Tweening the clip-path
   string directly breaks: the browser shortens "inset(16% 35% 0% 35% ...)" to three values, so GSAP
   pairs the wrong numbers and the arch gets sliced on one side mid-scroll. */
export function animateExpand({ $, $$, onST }) {
  const exEl = $('.expand'), exFrame = $('.expand .frame'), arch = { p: 0 };
  const drawArch = () => {
    const W = exEl.clientWidth, H = exEl.clientHeight, p = arch.p;
    const w = W * (0.3 + 0.7 * p), x = (W - w) / 2, top = H * 0.16 * (1 - p);
    const r = Math.min(w / 2, H - top) * (1 - p * p); // a true semicircle at rest, flattening to square corners at full bleed
    exFrame.style.clipPath = `inset(${top}px ${x}px 0px ${x}px round ${r}px ${r}px 0px 0px)`;
  };
  drawArch();
  onST('refresh', drawArch);
  // pin first so the scrubbed timeline below accounts for the pin spacing
  ScrollTrigger.create({ trigger: exEl, start: 'top top', end: '+=160%', pin: true });
  // the arch starts opening while the section scrolls in (1 unit = one viewport), then finishes while pinned
  const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: exEl, start: 'top bottom', end: () => '+=' + window.innerHeight * 2.6, scrub: 0.6, invalidateOnRefresh: true } });
  tl.to(arch, { p: 0.22, duration: 1, onUpdate: drawArch }, 0)
    .to(arch, { p: 1, duration: 1.15, ease: 'power2.inOut', onUpdate: drawArch }, 1)
    .fromTo('.expand .frame img', { scale: 1.35 }, { scale: 1, duration: 2.15, ease: 'power1.out' }, 0)
    .fromTo($$('.blur-words .w'), { opacity: 0, filter: 'blur(14px)', y: 40 }, { opacity: 1, filter: 'blur(0px)', y: 0, stagger: 0.08, duration: 0.5 }, 1.55)
    .fromTo('.expand .sub', { opacity: 0, letterSpacing: '.6em' }, { opacity: 0.75, letterSpacing: '.2em', duration: 0.5 }, 2)
    .to({}, { duration: 0.1 }, 2.5);
  return () => { exFrame.style.clipPath = ''; };
}
