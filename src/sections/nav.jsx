export function LogoMark() {
  return (
    <svg className="logo-mark" viewBox="0 0 80 100" aria-hidden="true">
      <path className="s" d="M6 96V40a34 34 0 0 1 68 0v56M6 40L40 96L74 40M0 96H80" />
      <circle className="sun" cx="40" cy="25" r="7.5" />
    </svg>
  );
}

export function Nav() {
  return (
    <nav className="nav">
      <a href="#top" className="logo" aria-label="VivaDecor home"><LogoMark /><span>Viva<em>Decor</em></span></a>
      <div className="links">
        <a href="#services">Services</a><a href="#studio">Studio</a><a href="#process">Process</a><a href="#work">Work</a><a href="#stories">Stories</a>
      </div>
      <a href="#contact" className="btn sm magnetic">Get a quote <span className="arr">→</span></a>
    </nav>
  );
}

export function animateNav({ $, lenis }) {
  const nav = $('.nav');
  lenis.on('scroll', ({ scroll, direction }) => nav.classList.toggle('hide', direction === 1 && scroll > 300));
}
