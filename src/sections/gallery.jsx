import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Chars } from '../split-text';

const TILES = [
  { img: '/images/living-beige.jpg', speed: 0.6, name: 'Maison Clair', meta: 'Paris · 2025' },
  { img: '/images/living-wood.jpg', speed: -0.4, name: 'Oak Loft', meta: 'Toronto · 2024' },
  { img: '/images/bedroom.jpg', speed: -0.2, name: 'Linen Suite', meta: 'New York · 2025' },
  { img: '/images/dining-green.jpg', speed: 0.5, name: 'Verde Dining', meta: 'Milan · 2024' },
  { img: '/images/outdoor-terrace.jpg', speed: 0.3, name: 'Villa Sereno', meta: 'Los Angeles · 2025' },
  { img: '/images/living-plants.jpg', speed: -0.5, name: 'Garden House', meta: 'Sydney · 2023' },
];

export function Gallery() {
  return (
    <section className="gallery" id="work">
      <div className="g-head">
        <div><span className="label">Selected work</span><h2 className="h2 reveal-chars" style={{ marginTop: 24 }}><Chars text="Spaces we’ve " /><em><Chars text="shaped." /></em></h2></div>
        <p className="body-muted" style={{ maxWidth: 340 }}>A few recent projects, from city apartments to family homes and studios.</p>
      </div>
      <div className="g-grid">
        {TILES.map((t, i) => (
          <figure className={`tile t${i + 1}`} data-speed={t.speed} data-cursor="View" key={t.name}>
            <div className="img"><img src={t.img} alt="" /></div>
            <figcaption><b>{t.name}</b><span>{t.meta}</span></figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

export function animateGallery({ $, $$, onST }) {
  $$('.tile').forEach((t) => {
    const sp = +t.dataset.speed * (window.innerWidth < 760 ? 0.3 : 1); // gentler on phones so stacked tiles never overlap
    gsap.fromTo(t, { y: sp * 120 }, { y: -sp * 120, ease: 'none', scrollTrigger: { trigger: t, start: 'top bottom', end: 'bottom top', scrub: true } });
    const tl = gsap.timeline({ scrollTrigger: { trigger: t, start: 'top 88%' } });
    tl.to($('.img', t), { clipPath: 'inset(0% 0 0 0)', duration: 1.4, ease: 'expo.inOut' })
      .to($('img', t), { scale: 1, duration: 1.8, ease: 'expo.out' }, 0.2)
      .from($('figcaption', t), { y: 14, opacity: 0, duration: 0.8, ease: 'expo.out' }, 0.7);
  });
  const gSkew = gsap.quickTo('.g-grid', 'skewY', { duration: 0.7, ease: 'power3' });
  ScrollTrigger.create({ trigger: '.gallery', start: 'top bottom', end: 'bottom top', onUpdate: (s) => gSkew(gsap.utils.clamp(-3.5, 3.5, s.getVelocity() / -700)) });
  onST('scrollEnd', () => gSkew(0));
}
