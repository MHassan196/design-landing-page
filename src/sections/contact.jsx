import { gsap } from 'gsap';
import { Chars } from '../split-text';

const INTERESTS = ['Interior', 'Lighting', 'Outdoor', 'Office'];

export function Contact() {
  return (
    <section className="contact" id="contact">
      <div>
        <span className="label">Get in touch</span>
        <h2 className="h2 reveal-chars" style={{ marginTop: 24 }}><Chars text="Let’s design" /><br /><Chars text="something " /><em><Chars text="yours." /></em></h2>
        <p className="body-muted" style={{ marginTop: 26 }}>Tell us about your space. We reply within one business day.</p>
        <div className="c-info">
          <div><small>Email</small>info@vivadecor.com</div>
          <div><small>Studio</small>Design Avenue, Cityvilla<br />CA 90210</div>
        </div>
      </div>
      <form onSubmit={(e) => e.preventDefault()}>
        <div className="field"><input id="f1" placeholder=" " /><label htmlFor="f1">Your name</label></div>
        <div className="field"><input id="f2" placeholder=" " /><label htmlFor="f2">Email address</label></div>
        <span className="label" style={{ margin: '10px 0 12px' }}>I’m interested in</span>
        <div className="chips">
          {INTERESTS.map((c, i) => <button type="button" className={i === 0 ? 'on' : undefined} key={c}>{c}</button>)}
        </div>
        <div className="field"><textarea id="f3" rows="3" placeholder=" " /><label htmlFor="f3">Tell us about your space</label></div>
        <div className="send-row">
          <button className="send magnetic"><span>Send ↗</span></button>
          <span className="body-muted" style={{ fontSize: 14 }}>No spam. Just a reply from a real designer.</span>
        </div>
      </form>
    </section>
  );
}

export function animateContact({ $, $$, on }) {
  $$('.chips button').forEach((b) => on(b, 'click', () => {
    b.classList.toggle('on');
    gsap.fromTo(b, { scale: 0.9 }, { scale: 1, duration: 0.6, ease: 'elastic.out(1,.4)' });
  }));
  const send = $('.send');
  on(send, 'click', () => {
    const r = send.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    for (let k = 0; k < 18; k++) {
      const s = document.createElement('span'); s.className = 'spark'; s.textContent = '✦'; document.body.append(s);
      const a = Math.random() * Math.PI * 2, d = 80 + Math.random() * 120;
      gsap.fromTo(s, { x: cx, y: cy, scale: 0.4, opacity: 1 }, { x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d, scale: 1 + Math.random(), rotate: 180, opacity: 0, duration: 1.2 + Math.random() * 0.5, ease: 'expo.out', onComplete: () => s.remove() });
    }
    $('span', send).textContent = 'Sent ✓';
    gsap.fromTo(send, { scale: 0.85 }, { scale: 1, duration: 1, ease: 'elastic.out(1,.4)' });
  });
}
