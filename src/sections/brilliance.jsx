import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Chars } from '../split-text';

const ITEMS = [
  { img: '/images/living-warm.jpg', title: 'Living Room Interiors', text: 'Layouts that put people first: soft light, natural textures and furniture placed for conversation.' },
  { img: '/images/office.jpg', title: 'Commercial Office Interiors', text: 'Workspaces that help teams focus, with acoustics, light and your brand built into the plan.' },
  { img: '/images/dining-green.jpg', title: 'Dining & Entertaining', text: 'Tables, lighting and storage designed for long dinners and easy evenings with friends.' },
];

export function Brilliance() {
  return (
    <section className="bril">
      <div className="ba" data-cursor="Drag">
        <div className="layer after"><img src={ITEMS[0].img} alt="" /></div>
        <div className="layer before"><img src={ITEMS[0].img} alt="" /></div>
        <span className="tag" style={{ left: 20 }}>CONCEPT</span><span className="tag" style={{ right: 20 }}>FINISHED</span>
        <div className="handle"><div className="knob">⟷</div></div>
      </div>
      <div>
        <span className="label">Design with brilliance</span>
        <h2 className="h2 reveal-chars" style={{ marginTop: 24 }}><Chars text="From sketch" /><br /><Chars text="to " /><em><Chars text="sanctuary." /></em></h2>
        <p className="body-muted" style={{ marginTop: 24 }}>Bespoke interiors that reflect your style, made with precision for a home you never want to leave.</p>
        <div className="acc">
          {ITEMS.map((it, i) => (
            <div className={i === 0 ? 'acc-item open' : 'acc-item'} data-img={it.img} key={it.title}>
              <button className="acc-head"><span><span className="n">0{i + 1}</span>{it.title}</span><span className="pm" /></button>
              <div className="acc-body" style={i === 0 ? { height: 'auto' } : undefined}><p>{it.text}</p></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function animateBrilliance({ $, $$, on }) {
  const ba = $('.ba'), before = $('.ba .before'), handle = $('.ba .handle');
  const baPos = { v: 50 };
  const setBA = (v) => { baPos.v = v; before.style.clipPath = `inset(0 ${100 - v}% 0 0)`; handle.style.left = v + '%'; };
  let dragging = false;
  const baMove = (e) => {
    if (!dragging) return;
    const r = ba.getBoundingClientRect(); gsap.killTweensOf(baPos);
    setBA(gsap.utils.clamp(2, 98, ((e.clientX - r.left) / r.width) * 100));
  };
  on(ba, 'pointerdown', (e) => { dragging = true; ba.setPointerCapture(e.pointerId); baMove(e); });
  on(ba, 'pointermove', baMove);
  on(ba, 'pointerup', () => { dragging = false; });
  ScrollTrigger.create({ trigger: ba, start: 'top 65%', once: true, onEnter: () => {
    gsap.timeline().to(baPos, { v: 88, duration: 1.2, ease: 'power3.inOut', onUpdate: () => setBA(baPos.v) })
      .to(baPos, { v: 14, duration: 1.4, ease: 'power3.inOut', onUpdate: () => setBA(baPos.v) })
      .to(baPos, { v: 50, duration: 1.1, ease: 'power3.inOut', onUpdate: () => setBA(baPos.v) });
  } });
  gsap.from(ba, { clipPath: 'inset(12% 12% 12% 12% round 8px)', ease: 'power2.out', scrollTrigger: { trigger: ba, start: 'top 95%', end: 'top 40%', scrub: true } });
  $$('.acc-item').forEach((item) => on($('.acc-head', item), 'click', () => {
    if (item.classList.contains('open')) return;
    $$('.acc-item.open').forEach((o) => { o.classList.remove('open'); gsap.to($('.acc-body', o), { height: 0, duration: 0.7, ease: 'expo.inOut' }); });
    item.classList.add('open');
    gsap.fromTo($('.acc-body', item), { height: 0 }, { height: 'auto', duration: 0.8, ease: 'expo.inOut' });
    const src = item.dataset.img;
    gsap.timeline().to('.ba img', { scale: 1.08, opacity: 0, duration: 0.45, ease: 'power2.in' })
      .add(() => $$('.ba img').forEach((i) => { i.src = src; }))
      .fromTo('.ba img', { scale: 1.15, opacity: 0 }, { scale: 1, opacity: 1, duration: 1, ease: 'expo.out' });
  }));
}
