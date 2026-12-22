import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { splitWords } from '../split-text';

const QUOTES = [
  { q: 'Working with the team was a pleasure. Their attention to detail and creativity <em>exceeded every expectation.</em> Our home finally feels like us.', n: 'Sophie Carter', l: 'NEW YORK, USA', a: 'SC' },
  { q: 'From the first consultation to the final reveal, they were <em>professional and calm</em>, with a sharp eye for design. I recommend them to everyone.', n: 'James Bennett', l: 'TORONTO, CANADA', a: 'JB' },
  { q: 'They redesigned our office around how the team actually works. People now <em>want to come in</em>, and clients notice the difference.', n: 'Amira Haddad', l: 'DUBAI, UAE', a: 'AH' },
];

export function Testimonials() {
  return (
    <section className="testi dark" id="stories">
      <div className="big-quote">“</div>
      <span className="label">Client stories</span>
      {/* filled and re-split by animateTestimonials, so React leaves it empty */}
      <blockquote className="quote" />
      <div className="who"><div className="av q-av">SC</div><div><b className="q-name">Sophie Carter</b><small className="q-loc">NEW YORK, USA</small></div></div>
      <div className="t-nav">
        <div className="bars" id="bars">
          {QUOTES.map((q) => <button key={q.a} aria-label={`Quote from ${q.n}`}><i /></button>)}
        </div>
        <div className="t-arrows">
          <button className="magnetic q-prev" aria-label="Previous quote">←</button>
          <button className="magnetic q-next" aria-label="Next quote">→</button>
        </div>
      </div>
    </section>
  );
}

export function animateTestimonials({ $, $$, on }) {
  const qEl = $('.quote');
  let qi = 0;
  const renderQuote = (i, first) => {
    const d = QUOTES[i];
    const show = () => {
      qEl.innerHTML = d.q; const ws = splitWords(qEl); ws.forEach((w) => w.classList.add('qw'));
      $('.q-name').textContent = d.n; $('.q-loc').textContent = d.l; $('.q-av').textContent = d.a;
      if (first) {
        gsap.fromTo(ws, { opacity: 0.12 }, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: qEl, start: 'top 80%', end: 'bottom 50%', scrub: true } });
      } else {
        gsap.fromTo(ws, { opacity: 0, y: 30, filter: 'blur(8px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.9, stagger: 0.025, ease: 'expo.out' });
        gsap.fromTo('.who', { opacity: 0, x: -20 }, { opacity: 1, x: 0, duration: 0.8, ease: 'expo.out' });
      }
    };
    if (first) return show();
    gsap.to($$('.qw', qEl), { opacity: 0, y: -24, duration: 0.4, stagger: 0.008, ease: 'power2.in', onComplete: show });
  };
  const bars = $$('#bars i');
  const runBars = (i) => {
    bars.forEach((b, k) => { gsap.killTweensOf(b); gsap.set(b, { scaleX: k < i ? 1 : 0 }); });
    gsap.to(bars[i], { scaleX: 1, duration: 8, ease: 'none', onComplete: () => goQuote((i + 1) % QUOTES.length) });
  };
  const goQuote = (i) => { qi = i; renderQuote(i); runBars(i); };
  renderQuote(0, true);
  ScrollTrigger.create({ trigger: '.testi', start: 'top 40%', once: true, onEnter: () => runBars(0) });
  on($('.q-next'), 'click', () => goQuote((qi + 1) % QUOTES.length));
  on($('.q-prev'), 'click', () => goQuote((qi + QUOTES.length - 1) % QUOTES.length));
  $$('#bars button').forEach((b, k) => on(b, 'click', () => goQuote(k)));
  gsap.fromTo('.big-quote', { yPercent: 30, rotate: -10 }, { yPercent: -30, rotate: 6, ease: 'none', scrollTrigger: { trigger: '.testi', scrub: true } });
  return () => { bars.forEach((b) => gsap.killTweensOf(b)); qEl.replaceChildren(); };
}
