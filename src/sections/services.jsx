import { gsap } from 'gsap';
import { Chars } from '../split-text';

const CARDS = [
  { img: '/images/lighting-rattan.jpg', icon: <img src="/lightning.png" alt="" />, title: 'Lighting', glow: true,
    text: 'The right balance of ambient, task and accent light, so every room feels right at every hour.' },
  { img: '/image1.png', icon: <img src="/logo.png" style={{ width: 42 }} alt="" />, title: 'Interior',
    text: 'From concept to completion, we manage every detail and bring your vision to life.' },
  { img: '/images/outdoor-evening.jpg', icon: <img src="/outdoor.png" alt="" />, title: 'Outdoor',
    text: 'Terraces, gardens and patios that change with the seasons and glow after dark.' },
  { img: '/images/office.jpg', icon: '▦', title: 'Office',
    text: 'Workspaces that help teams focus and meet well, with your brand built into the plan.' },
];

export function Services() {
  return (
    <section className="services" id="services">
      <div className="h-track">
        <div className="h-intro">
          <span className="label">What we do</span>
          <h2 className="h2 reveal-chars" style={{ marginTop: 24 }}><Chars text="Four crafts," /><br /><em><Chars text="one" /></em><Chars text=" vision." /></h2>
          <p className="body-muted">Each service stands on its own, and they work best together. One team handles the whole space.</p>
          <div className="hint">KEEP SCROLLING <i /></div>
        </div>
        {CARDS.map((c, i) => (
          <article className="card" data-cursor="Explore" key={c.title}>
            <div className="media"><img src={c.img} alt="" /></div>
            {c.glow && <div className="glow" />}
            <div className="top">
              <span className="num">0{i + 1} / 04</span>
              <span className="icon" style={typeof c.icon === 'string' ? { fontFamily: 'var(--display)', fontWeight: 600, color: 'var(--ink)' } : undefined}>{c.icon}</span>
            </div>
            <div><h3>{c.title}<br /><em>Design</em></h3><p>{c.text}</p><span className="more">Explore service →</span></div>
          </article>
        ))}
        <div className="h-outro"><h2 className="h2">Every detail,<br /><em>considered.</em></h2></div>
      </div>
    </section>
  );
}

export function animateServices({ $, $$, onST }) {
  const track = $('.h-track');
  const cards = $$('.card');
  const dist = () => track.scrollWidth - window.innerWidth;
  const skewTo = gsap.quickTo(cards, 'skewX', { duration: 0.6, ease: 'power3' });
  const hTween = gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: {
    trigger: '.services', start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 1, invalidateOnRefresh: true,
    onUpdate: (s) => skewTo(gsap.utils.clamp(-7, 7, s.getVelocity() / -350)),
  } });
  onST('scrollEnd', () => skewTo(0));
  cards.forEach((card) => {
    gsap.fromTo($('.media img', card), { xPercent: -10 }, { xPercent: 10, ease: 'none', scrollTrigger: { trigger: card, containerAnimation: hTween, start: 'left right', end: 'right left', scrub: true } });
    gsap.from(card, { yPercent: 14, rotate: 3, opacity: 0.3, ease: 'power2.out', scrollTrigger: { trigger: card, containerAnimation: hTween, start: 'left 105%', end: 'left 60%', scrub: true } });
  });
  gsap.from($$('.h-outro .h2 > *, .h-outro .h2'), { opacity: 0, x: 120, ease: 'power2.out', scrollTrigger: { trigger: '.h-outro', containerAnimation: hTween, start: 'left 95%', end: 'left 55%', scrub: true } });
}
