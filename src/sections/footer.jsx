import { gsap } from 'gsap';

export function Footer() {
  return (
    <footer>
      <div className="f-cols">
        <p className="lead">Your home for <em>luxury</em> and modern interior design.</p>
        <div><h4>Services</h4><ul><li><a href="#services">Indoor Design</a></li><li><a href="#services">Outdoor Design</a></li><li><a href="#services">Lighting Design</a></li><li><a href="#services">Office Design</a></li></ul></div>
        <div><h4>Studio</h4><ul><li><a href="#work">Work</a></li><li><a href="#process">Process</a></li><li><a href="#stories">Stories</a></li><li><a href="#contact">Contact</a></li></ul></div>
        <div><h4>Contact</h4><ul><li><a href="mailto:info@vivadecor.com">info@vivadecor.com</a></li><li>Design Avenue, Cityvilla<br />CA 90210, United States</li></ul></div>
      </div>
      <div className="wordmark">
        <span>V</span><span>i</span><span>v</span><span>a</span>
        <span className="it">D</span><span className="it">e</span><span className="it">c</span><span className="it">o</span><span className="it">r</span>
      </div>
      <div className="f-base"><span>© 2026 VIVADECOR</span><span>INSTAGRAM · PINTEREST · LINKEDIN</span><a href="#top">BACK TO TOP ↑</a></div>
    </footer>
  );
}

export function animateFooter({ $, $$, on, signal }) {
  // shrink the giant wordmark until every letter fits inside the footer's padding
  const w = $('.wordmark'), s = $$('span', w);
  const fitWordmark = () => {
    w.style.fontSize = '';
    const content = s[s.length - 1].getBoundingClientRect().right - s[0].getBoundingClientRect().left;
    const cs = getComputedStyle(w);
    const ratio = (w.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)) / content;
    if (ratio < 1) w.style.fontSize = parseFloat(cs.fontSize) * ratio * 0.97 + 'px';
  };
  document.fonts.ready.then(() => { if (!signal.aborted) fitWordmark(); });
  on(window, 'resize', fitWordmark);
  gsap.from('.wordmark span', { yPercent: 100, rotate: 6, ease: 'expo.out', stagger: 0.05, duration: 1.4, scrollTrigger: { trigger: 'footer', start: 'top 40%' } });
  gsap.from('.f-cols > *', { y: 40, opacity: 0, stagger: 0.1, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: 'footer', start: 'top 75%' } });
}
