// Render-time versions of the prototype's splitChars/splitWords, so React owns the spans.
const SPACE = /^\s+$/;

export function Chars({ text }) {
  return text.split(/(\s+)/).map((part, i) => {
    if (!part) return null;
    if (SPACE.test(part)) return ' ';
    return (
      <span className="w" key={i}>
        {[...part].map((ch, k) => <span className="c" key={k}>{ch}</span>)}
      </span>
    );
  });
}

export function Words({ text }) {
  return text.split(/(\s+)/).map((part, i) => {
    if (!part) return null;
    if (SPACE.test(part)) return ' ';
    return <span className="w" key={i}>{part}</span>;
  });
}

// Quotes are swapped at runtime, so they still need DOM splitting.
export function splitWords(el) {
  const walk = (node) => {
    [...node.childNodes].forEach((n) => {
      if (n.nodeType === Node.TEXT_NODE) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (SPACE.test(part)) { frag.append(' '); return; }
          const w = document.createElement('span'); w.className = 'w'; w.textContent = part; frag.append(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === Node.ELEMENT_NODE && n.tagName !== 'BR') walk(n);
    });
  };
  walk(el);
  return [...el.querySelectorAll('.w')];
}
