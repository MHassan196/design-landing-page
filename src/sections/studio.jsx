import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';

// Each option is [value, name, swatch colour]. Floor swatches get a texture preview once the room loads.
const MATERIALS = [
  { group: 'sofa', label: 'Sofa', options: [['#E6DDD0', 'Linen'], ['#B4532A', 'Clay'], ['#7F8D6E', 'Sage'], ['#3B3632', 'Charcoal'], ['#2E4057', 'Ink blue'], ['#C2953F', 'Mustard'], ['#C9A29A', 'Blush'], ['#3E5243', 'Forest']] },
  { group: 'chair', label: 'Chair', options: [['#6B4A33', 'Cognac'], ['#A9744A', 'Tan'], ['#2A2522', 'Black'], ['#5E6A48', 'Olive'], ['#7A3B2E', 'Oxblood'], ['#E6DDD0', 'Cream'], ['#2E4057', 'Navy'], ['#C2953F', 'Mustard']] },
  { group: 'walls', label: 'Walls', options: [['#E9E0D4', 'Bone'], ['#CFC2B0', 'Greige'], ['#B7BEA6', 'Sage'], ['#C9927A', 'Terracotta'], ['#F4F0E8', 'Warm white'], ['#DDBFB2', 'Blush'], ['#B5C3CB', 'Dusty blue'], ['#57514B', 'Charcoal']] },
  { group: 'floor', label: 'Floor', options: [['oak', 'Light oak', '#C9A27A'], ['herringbone', 'Herringbone', '#B8895C'], ['walnut', 'Walnut', '#5A3E2B'], ['travertine', 'Travertine', '#D8CDBB'], ['ash', 'Whitewashed ash', '#D9D0C4'], ['chevron', 'Chevron', '#B8895C'], ['marble', 'Marble checker', '#8C8984'], ['terracotta', 'Terracotta tile', '#B5643F']] },
];

function MaterialPicker() {
  return (
    <div className="ctrl">
      <div className="mat-tabs" role="tablist" aria-label="Materials">
        {MATERIALS.map(({ group, label }, i) => (
          <button key={group} role="tab" data-group={group} className={i === 0 ? 'on' : undefined} aria-selected={i === 0}>{label}</button>
        ))}
      </div>
      {MATERIALS.map(({ group, label, options }, i) => (
        <div className="swatches" data-group={group} key={group} hidden={i > 0} role="group" aria-label={label}>
          {options.map(([value, name, color = value], k) => (
            <button key={value} className={k === 0 ? 'on' : undefined} data-value={value} style={{ backgroundColor: color }} title={name} aria-label={name} />
          ))}
        </div>
      ))}
    </div>
  );
}

export function Studio() {
  const ref = useRef(null);
  useEffect(() => {
    let dispose;
    let cancelled = false;
    // three.js is large, so it loads in its own chunk while "Building the room…" shows
    import('../studio-scene').then(({ createStudioScene }) => {
      if (!cancelled) dispose = createStudioScene(ref.current);
    });
    return () => { cancelled = true; dispose?.(); };
  }, []);

  return (
    <section className="studio dark" id="studio" ref={ref}>
      <div id="studio-canvas"><div className="studio-loading">BUILDING THE ROOM…</div></div>
      <div className="hotspots" />
      <div className="studio-ui">
        <span className="label">The Studio · Live 3D</span>
        <h2 className="h2">Walk around<br />your <em>future</em> room.</h2>
        <p className="desc">Drag to look around. Change the time of day, the fabrics, the walls and the floor, and see the light and shadows respond in real time.</p>
        <div className="ctrl"><h5>Time of day</h5>
          <div className="seg" id="mood"><span className="pill" />
            <button data-mood="morning" className="on">Morning</button><button data-mood="golden">Golden hour</button><button data-mood="evening">Evening</button>
          </div>
        </div>
        <MaterialPicker />
      </div>
      <div className="studio-top">ROOM 01 · THE LOUNGE<br />4.0 × 4.0 M · OAK · LINEN · BRASS</div>
      <div className="drag-hint"><span className="ring" />DRAG TO EXPLORE</div>
      <div className="studio-views" id="views">
        <button data-view="overview" className="on">Overview</button><button data-view="lounge">Lounge</button><button data-view="nook">Reading nook</button>
      </div>
    </section>
  );
}

export function animateStudio() {
  gsap.from('.studio-ui > *', { x: -40, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: '.studio', start: 'top 55%' } });
  gsap.from('.studio-views button, .studio-top', { y: 20, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.06, scrollTrigger: { trigger: '.studio', start: 'top 45%' } });
}
