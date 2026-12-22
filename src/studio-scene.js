// The Live 3D studio room, ported from mockup/prototype.html.
import * as THREE from 'three';
import { gsap } from 'gsap';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { drawChevron, drawHerringbone, drawMarbleChecker, drawPlanks, drawTerracotta, drawTravertine, makeRng } from './floor-textures';

// Soft furnishings for each sofa fabric: two cushions and the throw. One cushion is a tonal shade of the
// fabric, the other a quiet neutral, and the throw bridges them, so the set reads as one calm palette.
const SOFT_FURNISHINGS = {
  '#E6DDD0': { cushions: ['#B98C62', '#A3AE93'], throw: '#D3C6B4' }, // linen: camel, pale sage
  '#B4532A': { cushions: ['#E2B59A', '#EFE6D8'], throw: '#D9CBB8' }, // clay: peach, cream
  '#7F8D6E': { cushions: ['#5E6B50', '#EAE2D4'], throw: '#D9CFBF' }, // sage: deep olive, cream
  '#3B3632': { cushions: ['#B98C62', '#D8CCBA'], throw: '#8F877E' }, // charcoal: camel, oatmeal
  '#2E4057': { cushions: ['#8FA3B5', '#E8E0D2'], throw: '#C9BFB0' }, // ink blue: dusty blue, cream
  '#C2953F': { cushions: ['#7A5A3A', '#EDE5D6'], throw: '#D9CCB8' }, // mustard: walnut brown, cream
  '#C9A29A': { cushions: ['#A87A72', '#EFE7DC'], throw: '#DCCFC3' }, // blush: dusty rose, cream
  '#3E5243': { cushions: ['#A7B49A', '#E8E0D2'], throw: '#CFC4B3' }, // forest: soft sage, cream
};
const DEFAULT_SOFT = SOFT_FURNISHINGS['#E6DDD0'];
const oakTone = r => { const l = 48 + r() * 10; return `hsl(${30 + r() * 5},${22 + r() * 8}%,${l + 10}%)`; };
const ashTone = r => { const l = 76 + r() * 7; return `hsl(${34 + r() * 6},${10 + r() * 6}%,${l}%)`; };
const walnutTone = r => { const l = 22 + r() * 9; return `hsl(${22 + r() * 6},${32 + r() * 8}%,${l}%)`; };

/** Builds the room inside the studio section and wires its controls. Returns a dispose function. */
export function createStudioScene(section) {
  const wrap = section.querySelector('#studio-canvas');
  const loading = section.querySelector('.studio-loading');
  const abort = new AbortController();
  const { signal } = abort;

  /* ---------- renderer ---------- */
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1;
  loading.style.display = 'none';
  wrap.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#15120F');
  scene.fog = new THREE.Fog('#15120F', 18, 34);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envMap = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envMap;
  scene.environmentIntensity = .4;

  const camera = new THREE.PerspectiveCamera(30, 1, .1, 100);
  const VIEWS = {
    overview: { p: [10.4, 7.4, 11.4], t: [-1.0, .7, -1.0] },
    lounge: { p: [3.4, 2.3, 3.0], t: [-.2, .8, -2.6] },
    nook: { p: [1.6, 2.1, 4.2], t: [-2.9, .9, .6] },
  };
  camera.position.set(...VIEWS.overview.p);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(...VIEWS.overview.t);
  Object.assign(controls, { enableDamping: true, dampingFactor: .06, enablePan: false, enableZoom: false, rotateSpeed: .55,
    minPolarAngle: .5, maxPolarAngle: 1.5, minAzimuthAngle: -.1, maxAzimuthAngle: 1.65 });

  /* ---------- helpers ---------- */
  const std = (c, r = .8, m = 0, extra = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...extra });
  const add = (geo, mat, x = 0, y = 0, z = 0, parent = scene) => {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m;
  };
  const rbox = (w, h, d, r = .06) => new RoundedBoxGeometry(w, h, d, 4, r);
  function canvasTex(w, h, draw) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
  }
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  /* ---------- materials ---------- */
  const woodTex = canvasTex(1024, 1024, (g, w, h) => drawPlanks(g, w, h, rnd, oakTone));
  woodTex.wrapS = woodTex.wrapT = THREE.RepeatWrapping; woodTex.repeat.set(2, 2);
  // the other floors use their own random streams so the rest of the room still builds identically
  const floorTex = (draw, repeat, rotation = 0) => {
    const t = canvasTex(1024, 1024, draw); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat, repeat);
    t.center.set(.5, .5); t.rotation = rotation; return t;
  };
  const FLOORS = {
    oak: { map: woodTex, rough: .55 },
    herringbone: { map: floorTex((g, w, h) => drawHerringbone(g, w, h, makeRng(11), oakTone), 3, Math.PI / 4), rough: .55 },
    walnut: { map: floorTex((g, w, h) => drawPlanks(g, w, h, makeRng(23), walnutTone), 2), rough: .5 },
    travertine: { map: floorTex((g, w, h) => drawTravertine(g, w, h, makeRng(5)), 2), rough: .75 },
    ash: { map: floorTex((g, w, h) => drawPlanks(g, w, h, makeRng(31), ashTone), 2), rough: .6 },
    chevron: { map: floorTex((g, w, h) => drawChevron(g, w, h, makeRng(17), oakTone), 3, Math.PI / 2), rough: .55 },
    marble: { map: floorTex((g, w, h) => drawMarbleChecker(g, w, h, makeRng(41)), 2), rough: .25 },
    terracotta: { map: floorTex((g, w, h) => drawTerracotta(g, w, h, makeRng(53)), 2), rough: .85 },
  };
  const floorMat = std('#ffffff', .55, 0, { map: woodTex });
  const wallMat = std('#E9E0D4', .95);
  const edgeMat = std('#F3EEE7', .9);
  const slabMat = std('#2A2521', .9);
  const fabricMat = new THREE.MeshPhysicalMaterial({ color: '#E6DDD0', roughness: .95, sheen: 1, sheenRoughness: .7, sheenColor: new THREE.Color('#ffffff') });
  const darkWood = std('#5A3E2B', .5);
  const oak = std('#B88A5C', .45, 0, { map: woodTex });
  const brass = std('#C9A266', .28, 1);
  const blackMetal = std('#1A1816', .4, .6);
  const ceramic = std('#F2EDE6', .35);
  const terracotta = std('#B4532A', .8);
  const leafMat = std('#4E6B3E', .6, 0, { side: THREE.DoubleSide });
  const leafMat2 = std('#64844F', .6, 0, { side: THREE.DoubleSide });
  const rugTex = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#D9CDBD'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${120 + rnd() * 60},${100 + rnd() * 50},${80 + rnd() * 40},.08)`; g.fillRect(rnd() * w, rnd() * h, 2, 2); }
    g.strokeStyle = '#B9A68F'; g.lineWidth = 6; g.strokeRect(26, 26, w - 52, h - 52); g.lineWidth = 2; g.strokeRect(44, 44, w - 88, h - 88);
  });
  const rugMat = std('#ffffff', 1, 0, { map: rugTex });

  /* ---------- room shell ---------- */
  add(new THREE.BoxGeometry(8.4, .3, 8.4), slabMat, -.1, -.15, -.1);
  const floor = add(new THREE.PlaneGeometry(8, 8), floorMat, 0, .001, 0); floor.rotation.x = -Math.PI / 2;
  const H = 3.4;
  const walls = [];
  walls.push(add(new THREE.BoxGeometry(8.4, H, .2), wallMat, -.1, H / 2, -4.1));
  // left wall with window (z from -1.7 to 1.1, y from .6 to 2.8)
  const wz0 = -1.7, wz1 = 1.1, wy0 = .6, wy1 = 2.8;
  walls.push(add(new THREE.BoxGeometry(.2, wy0, 8.2), wallMat, -4.1, wy0 / 2, -.1));
  walls.push(add(new THREE.BoxGeometry(.2, H - wy1, 8.2), wallMat, -4.1, (H + wy1) / 2, -.1));
  walls.push(add(new THREE.BoxGeometry(.2, wy1 - wy0, 4 - wz1 - .0), wallMat, -4.1, (wy0 + wy1) / 2, (wz1 + 4) / 2));
  walls.push(add(new THREE.BoxGeometry(.2, wy1 - wy0, wz0 + 4.2), wallMat, -4.1, (wy0 + wy1) / 2, (wz0 - 4.2) / 2));
  // wall top caps
  add(new THREE.BoxGeometry(8.4, .02, .2), edgeMat, -.1, H + .01, -4.1);
  add(new THREE.BoxGeometry(.2, .02, 8.2), edgeMat, -4.1, H + .01, -.1);
  // skirting
  add(new THREE.BoxGeometry(8, .1, .03), edgeMat, 0, .05, -3.985);
  add(new THREE.BoxGeometry(.03, .1, 8), edgeMat, -3.985, .05, 0);
  // window frame
  const mz = [wz0, wz0 + (wz1 - wz0) / 3, wz0 + 2 * (wz1 - wz0) / 3, wz1];
  mz.forEach(z => add(new THREE.BoxGeometry(.12, wy1 - wy0, .05), blackMetal, -4.02, (wy0 + wy1) / 2, z));
  [wy0, (wy0 + wy1) / 2 + .25, wy1].forEach(y => add(new THREE.BoxGeometry(.12, .05, wz1 - wz0), blackMetal, -4.02, y, (wz0 + wz1) / 2));
  add(new THREE.BoxGeometry(.32, .05, wz1 - wz0 + .2), edgeMat, -3.95, wy0 - .02, (wz0 + wz1) / 2); // sill
  // invisible ceiling that only casts shadows
  const ceil = new THREE.Mesh(new THREE.BoxGeometry(14, .1, 14), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }));
  ceil.position.set(1, H + .06, 1); ceil.castShadow = true; scene.add(ceil);
  // sky plane outside window
  const skyMat = new THREE.MeshBasicMaterial({ color: '#cfe3f2', fog: false });
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 3.2), skyMat); sky.position.set(-4.5, 1.7, -.3); sky.rotation.y = Math.PI / 2; scene.add(sky);

  /* ---------- rug ---------- */
  add(rbox(3.8, .025, 2.7, .012), rugMat, .1, .013, -1.6);

  /* ---------- sofa ---------- */
  function makeSofa(w, parent, withBack = true) {
    const g = new THREE.Group(); parent.add(g);
    add(rbox(w, .36, 1.0, .08), fabricMat, 0, .26, 0, g);
    if (withBack) add(rbox(w, .72, .26, .1), fabricMat, 0, .62, -.37, g);
    [-1, 1].forEach(s => add(rbox(.24, .6, 1.0, .1), fabricMat, s * (w / 2 - .12), .38, 0, g));
    const n = w > 1.5 ? 2 : 1, cw = (w - .48) / n;
    for (let i = 0; i < n; i++) {
      const x = -w / 2 + .24 + cw / 2 + i * cw;
      add(rbox(cw - .02, .18, .8, .08), fabricMat, x, .52, .07, g);
      if (withBack) { const b = add(rbox(cw - .04, .5, .2, .09), fabricMat, x, .84, -.2, g); b.rotation.x = -.14; }
    }
    [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([sx, sz]) => add(new THREE.CylinderGeometry(.025, .02, .1, 12), darkWood, sx * (w / 2 - .1), .05, sz * .4, g));
    return g;
  }
  const sofa = makeSofa(2.9, scene); sofa.position.set(.2, 0, -3.35);
  const pillowA = add(rbox(.46, .46, .14, .07), std(DEFAULT_SOFT.cushions[0], .9), -.75, .82, -3.38); pillowA.rotation.set(-.2, .15, .12);
  const pillowB = add(rbox(.42, .42, .14, .07), std(DEFAULT_SOFT.cushions[1], .9), 1.05, .8, -3.36); pillowB.rotation.set(-.2, -.2, -.1);
  const throwB = add(rbox(.7, .04, .9, .02), std(DEFAULT_SOFT.throw, .95), 1.15, .63, -3.15); throwB.rotation.z = .05;

  /* armchair */
  const chair = new THREE.Group(); scene.add(chair);
  makeSofa(1.05, chair); chair.position.set(2.75, 0, -1.2); chair.rotation.y = -Math.PI / 2 - .35;

  /* ---------- coffee table ---------- */
  add(new THREE.CylinderGeometry(.66, .66, .06, 64), oak, .2, .42, -1.55);
  add(new THREE.CylinderGeometry(.34, .44, .39, 48), std('#D6CBBB', .6), .2, .195, -1.55);
  const books = [['#2E4057', .34], ['#C9B9A3', .3], ['#B4532A', .27]];
  books.forEach(([c, w], i) => { const b = add(new THREE.BoxGeometry(w, .04, .24), std(c, .7), .02, .47 + i * .04, -1.45); b.rotation.y = .3 + i * .15; });
  const vaseProfile = [[0, 0], [.09, 0], [.11, .06], [.1, .16], [.06, .24], [.045, .3], [.055, .32]].map(([x, y]) => new THREE.Vector2(x, y));
  add(new THREE.LatheGeometry(vaseProfile, 40), ceramic, .45, .45, -1.75);
  for (let i = 0; i < 7; i++) {
    const a = rnd() * Math.PI * 2, h = .35 + rnd() * .25;
    const stem = add(new THREE.CylinderGeometry(.004, .004, h, 4), std('#8A7B5E'), .45 + Math.cos(a) * .04, .75 + h / 2 - .05, -1.75 + Math.sin(a) * .04);
    stem.rotation.set(Math.sin(a) * .25, 0, Math.cos(a) * .25);
    add(new THREE.SphereGeometry(.025, 10, 8), std('#E9DCC6', .9), .45 + Math.cos(a) * (.04 + h * .25), .72 + h, -1.75 + Math.sin(a) * (.04 + h * .25));
  }

  /* ---------- side table + lamp ---------- */
  add(new THREE.CylinderGeometry(.26, .26, .04, 40), darkWood, -1.75, .56, -3.4);
  add(new THREE.CylinderGeometry(.03, .03, .54, 12), blackMetal, -1.75, .28, -3.4);
  add(new THREE.CylinderGeometry(.18, .18, .02, 32), blackMetal, -1.75, .01, -3.4);
  add(new THREE.SphereGeometry(.1, 24, 16), ceramic, -1.75, .66, -3.4);

  /* ---------- arc floor lamp ---------- */
  const arcPts = [[3.2, .06, -3.4], [3.2, 1.7, -3.4], [2.95, 2.45, -3.0], [2.3, 2.55, -2.45], [1.7, 2.25, -2.1]].map(p => new THREE.Vector3(...p));
  add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(arcPts), 80, .022, 10), brass);
  add(new THREE.CylinderGeometry(.26, .3, .06, 48), std('#E8E2DA', .2), 3.2, .03, -3.4);
  const shadeGeo = new THREE.SphereGeometry(.3, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2);
  const shade = add(shadeGeo, std('#C9A266', .3, 1, { side: THREE.DoubleSide }), 1.7, 2.05, -2.1); shade.castShadow = false;
  const bulbMat = new THREE.MeshStandardMaterial({ color: '#fff3dc', emissive: '#ffcf8a', emissiveIntensity: 0 });
  add(new THREE.SphereGeometry(.07, 20, 16), bulbMat, 1.7, 2.02, -2.1).castShadow = false;
  const lampLight = new THREE.PointLight('#ffc98a', 0, 9, 2); lampLight.position.set(1.7, 1.9, -2.1); lampLight.castShadow = true;
  lampLight.shadow.mapSize.set(512, 512); lampLight.shadow.bias = -.002; scene.add(lampLight);

  /* ---------- pendant above reading nook ---------- */
  add(new THREE.CylinderGeometry(.006, .006, 1.1, 6), blackMetal, -2.6, H - .55, .9).castShadow = false;
  const pend = add(new THREE.ConeGeometry(.24, .26, 40, 1, true), std('#1E1B18', .45, .5, { side: THREE.DoubleSide }), -2.6, 2.2, .9); pend.castShadow = false;
  const pBulb = add(new THREE.SphereGeometry(.055, 16, 12), bulbMat, -2.6, 2.08, .9); pBulb.castShadow = false;
  const pendLight = new THREE.SpotLight('#ffc98a', 0, 6, .9, .6, 2); pendLight.position.set(-2.6, 2.1, .9);
  pendLight.target.position.set(-2.6, 0, .9); scene.add(pendLight, pendLight.target);

  /* ---------- reading nook chair + stool ---------- */
  const nook = new THREE.Group(); scene.add(nook);
  const nookMat = std('#6B4A33', .7);
  add(rbox(.85, .32, .85, .1), nookMat, 0, .3, 0, nook);
  const nb = add(rbox(.85, .7, .18, .08), nookMat, 0, .72, -.38, nook); nb.rotation.x = -.25;
  [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([a, b]) => add(new THREE.CylinderGeometry(.02, .015, .16, 8), blackMetal, a * .35, .08, b * .35, nook));
  nook.position.set(-2.8, 0, .6); nook.rotation.y = Math.PI / 2 + .5;
  add(new THREE.CylinderGeometry(.22, .22, .38, 32), std('#D9CDBD', .9), -2.0, .19, 1.55);
  const book2 = add(new THREE.BoxGeometry(.2, .03, .28), std('#2E4057', .7), -2.0, .395, 1.55); book2.rotation.y = .4;

  /* ---------- plants ---------- */
  function plant(x, z, scale = 1, potMat = terracotta) {
    const g = new THREE.Group(); scene.add(g); g.position.set(x, 0, z); g.scale.setScalar(scale);
    const prof = [[0, 0], [.2, 0], [.26, .45], [.27, .47], [0, .47]].map(([a, b]) => new THREE.Vector2(a, b));
    add(new THREE.LatheGeometry(prof, 40), potMat, 0, 0, 0, g);
    add(new THREE.CylinderGeometry(.025, .03, 1.2, 8), std('#5A4632'), 0, 1.0, 0, g);
    const leaf = new THREE.SphereGeometry(.5, 14, 10);
    for (let i = 0; i < 46; i++) {
      const y = .7 + rnd() * 1.15, a = rnd() * Math.PI * 2, r = .12 + rnd() * .35;
      const l = add(leaf, rnd() > .5 ? leafMat : leafMat2, Math.cos(a) * r, y, Math.sin(a) * r, g);
      l.scale.set(.34, .02, .2); l.rotation.set(rnd() - .5, -a, (rnd() - .3) * .9);
    }
    return g;
  }
  plant(-3.35, -3.4, 1.05);
  plant(3.4, -2.2, .7, ceramic);
  plant(-3.55, 2.6, .8, std('#3A3632', .6));

  /* ---------- shelves + books ---------- */
  [1.7, 2.3].forEach((y, si) => {
    add(new THREE.BoxGeometry(1.5, .05, .28), oak, -2.6, y, -3.86);
    let x = -3.3;
    while (x < -2.2) {
      const w = .035 + rnd() * .04, h = .2 + rnd() * .1, c = ['#2E4057', '#B4532A', '#C9B9A3', '#3B3632', '#7F8D6E', '#E6DDD0'][Math.floor(rnd() * 6)];
      const b = add(new THREE.BoxGeometry(w, h, .2), std(c, .7), x, y + .025 + h / 2, -3.86);
      if (rnd() > .85) b.rotation.z = .2;
      x += w + .005;
    }
    add(new THREE.SphereGeometry(.08, 20, 16), si ? brass : ceramic, -2.05, y + .1, -3.86);
  });

  /* ---------- wall art ---------- */
  const artTex = canvasTex(800, 520, (g, w, h) => {
    g.fillStyle = '#EFE7DB'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#E0D2BF'; g.beginPath(); g.arc(w * .62, h * 1.05, h * .78, Math.PI, 0); g.fill();
    g.fillStyle = '#B4532A'; g.beginPath(); g.arc(w * .34, h * .42, h * .2, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#7F8D6E'; g.fillRect(w * .52, h * .24, w * .2, h * .52);
    g.strokeStyle = '#15120F'; g.lineWidth = 3; g.beginPath(); g.moveTo(w * .12, h * .78); g.bezierCurveTo(w * .35, h * .55, w * .6, h * .95, w * .9, h * .6); g.stroke();
  });
  add(new THREE.BoxGeometry(1.76, 1.16, .04), blackMetal, .2, 2.15, -3.98);
  add(new THREE.PlaneGeometry(1.66, 1.06), std('#ffffff', .9, 0, { map: artTex }), .2, 2.15, -3.955);

  /* ---------- lights ---------- */
  const hemi = new THREE.HemisphereLight('#dfe9f5', '#8a6c51', .9); scene.add(hemi);
  const sun = new THREE.DirectionalLight('#fff1dc', 4.5);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 40 });
  sun.shadow.bias = -.0004; sun.shadow.normalBias = .03; sun.shadow.radius = 4;
  sun.target.position.set(-.5, 0, -.3); scene.add(sun, sun.target);

  /* ---------- light beam + dust ---------- */
  const beamGeo = new THREE.BufferGeometry();
  const beamMat = new THREE.MeshBasicMaterial({ color: '#ffe8c4', transparent: true, opacity: .07, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
  const beam = new THREE.Mesh(beamGeo, beamMat); scene.add(beam);
  const DUST = 420;
  const dustGeo = new THREE.BufferGeometry();
  const dustPos = new Float32Array(DUST * 3), dustSeed = new Float32Array(DUST * 3);
  for (let i = 0; i < DUST * 3; i++) dustSeed[i] = rnd();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dustMat = new THREE.PointsMaterial({ color: '#fff1d6', size: .022, transparent: true, opacity: .7, blending: THREE.AdditiveBlending, depthWrite: false });
  scene.add(new THREE.Points(dustGeo, dustMat));
  const win = [[wy0, wz0], [wy0, wz1], [wy1, wz1], [wy1, wz0]].map(([y, z]) => new THREE.Vector3(-4.0, y, z));
  let sunDir = new THREE.Vector3();
  function updateBeam() {
    sunDir.copy(sun.target.position).sub(sun.position).normalize();
    const ground = win.map(p => p.clone().addScaledVector(sunDir, -p.y / sunDir.y));
    const v = [];
    for (let i = 0; i < 4; i++) { const a = win[i], b = win[(i + 1) % 4], c = ground[(i + 1) % 4], d = ground[i]; v.push(a, b, c, a, c, d); }
    beamGeo.setFromPoints(v); beamGeo.computeBoundingSphere();
  }
  function updateDust(t) {
    for (let i = 0; i < DUST; i++) {
      const s0 = dustSeed[i * 3], s1 = dustSeed[i * 3 + 1], s2 = dustSeed[i * 3 + 2];
      const wy = wy0 + s0 * (wy1 - wy0), wz = wz0 + s1 * (wz1 - wz0);
      const tt = (s2 * (wy / -sunDir.y)) * .95;
      dustPos[i * 3] = -4 + sunDir.x * tt + Math.sin(t * .3 + i) * .05;
      dustPos[i * 3 + 1] = wy + sunDir.y * tt + Math.sin(t * .2 + i * 1.7) * .08;
      dustPos[i * 3 + 2] = wz + sunDir.z * tt + Math.cos(t * .25 + i) * .05;
    }
    dustGeo.attributes.position.needsUpdate = true;
  }

  /* ---------- moods ---------- */
  const MOODS = {
    morning: { sx: -12, sy: 7.5, sz: 3, sun: '#fff1dc', si: 4.6, hemi: .85, sky: '#cfe3f2', lamp: 0, exp: 1.0, beam: .07, dust: .7, env: .45, bloom: .2 },
    golden: { sx: -12, sy: 3.6, sz: 6, sun: '#ffa65a', si: 4.2, hemi: .45, sky: '#f0a868', lamp: 3, exp: 1.08, beam: .12, dust: 1, env: .28, bloom: .45 },
    evening: { sx: -12, sy: 8, sz: -4, sun: '#7f97c9', si: .35, hemi: .1, sky: '#1a2340', lamp: 16, exp: 1.0, beam: .012, dust: .1, env: .06, bloom: .9 },
  };
  const P = { ...MOODS.morning, sunC: new THREE.Color(MOODS.morning.sun), skyC: new THREE.Color(MOODS.morning.sky) };
  function applyMood() {
    sun.position.set(P.sx, P.sy, P.sz); sun.intensity = P.si; sun.color.copy(P.sunC);
    hemi.intensity = P.hemi; skyMat.color.copy(P.skyC);
    lampLight.intensity = P.lamp; pendLight.intensity = P.lamp * 1.6;
    bulbMat.emissiveIntensity = .3 + P.lamp * .9;
    renderer.toneMappingExposure = P.exp; beamMat.opacity = P.beam; beamMat.color.copy(P.sunC).lerp(new THREE.Color('#ffffff'), .3);
    dustMat.opacity = P.dust; scene.environmentIntensity = P.env; bloom.strength = P.bloom;
    updateBeam();
  }
  function setMood(name) {
    const m = MOODS[name];
    gsap.to(P, { sx: m.sx, sy: m.sy, sz: m.sz, si: m.si, hemi: m.hemi, lamp: m.lamp, exp: m.exp, beam: m.beam, dust: m.dust, env: m.env, bloom: m.bloom, duration: 2.2, ease: 'power2.inOut', onUpdate: applyMood });
    const sc = new THREE.Color(m.sun), kc = new THREE.Color(m.sky);
    gsap.to(P.sunC, { r: sc.r, g: sc.g, b: sc.b, duration: 2.2, ease: 'power2.inOut' });
    gsap.to(P.skyC, { r: kc.r, g: kc.g, b: kc.b, duration: 2.2, ease: 'power2.inOut' });
  }

  /* ---------- post ---------- */
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(512, 512), .2, .55, .92);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  applyMood();

  /* ---------- hotspots ---------- */
  const HOTS = [
    { p: [1.7, 2.35, -2.1], t: 'Arc floor lamp', d: 'Brushed brass with a warm 2700K glow for slow evenings.' },
    { p: [.2, .95, -3.2], t: 'Bespoke linen sofa', d: 'Deep seats, feather cushions, made to your room’s size.' },
    { p: [-4.0, 2.2, -.3], t: 'Steel-frame window', d: 'The layout follows the sun path through the day.' },
    { p: [.2, .55, -1.55], t: 'Oak pedestal table', d: 'Solid oak top on a travertine-tone base.' },
    { p: [-2.6, 2.45, -3.86], t: 'Floating shelves', d: 'Room for books, ceramics and the things you love.' },
  ];
  const hotWrap = section.querySelector('.hotspots');
  const hotEls = HOTS.map(h => {
    const el = document.createElement('div'); el.className = 'hotspot';
    el.innerHTML = `<div class="dot"></div><div class="tip"><b>${h.t}</b>${h.d}</div>`;
    el.addEventListener('click', () => { hotEls.forEach(o => o !== el && o.classList.remove('open')); el.classList.toggle('open'); });
    hotWrap.appendChild(el); h.v = new THREE.Vector3(...h.p); return el;
  });
  const tmp = new THREE.Vector3();
  function placeHotspots() {
    const w = wrap.clientWidth, h = wrap.clientHeight;
    HOTS.forEach((hs, i) => {
      tmp.copy(hs.v).project(camera);
      hotEls[i].style.transform = `translate(${(tmp.x * .5 + .5) * w}px, ${(-tmp.y * .5 + .5) * h}px) translate(-50%,-50%)`;
      hotEls[i].style.opacity = tmp.z < 1 ? 1 : 0;
    });
  }

  /* ---------- UI bindings ---------- */
  const seg = section.querySelector('#mood'), pill = seg.querySelector('.pill');
  const movePill = b => { pill.style.width = b.offsetWidth + 'px'; pill.style.transform = `translateX(${b.offsetLeft - 4}px)`; };
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
    seg.querySelectorAll('button').forEach(o => o.classList.toggle('on', o === b)); movePill(b); setMood(b.dataset.mood);
  }, { signal }));
  document.fonts.ready.then(() => { if (!signal.aborted) movePill(seg.querySelector('.on')); });
  const tweenColor = (mat, hex) => { const c = new THREE.Color(hex); gsap.to(mat.color, { r: c.r, g: c.g, b: c.b, duration: 1.1, ease: 'power2.inOut' }); };
  const setFloor = key => {
    const f = FLOORS[key];
    gsap.timeline()
      .to(floorMat.color, { r: .25, g: .25, b: .25, duration: .25, ease: 'power2.in' })
      .add(() => { floorMat.map = f.map; floorMat.roughness = f.rough; floorMat.needsUpdate = true; })
      .to(floorMat.color, { r: 1, g: 1, b: 1, duration: .6, ease: 'power2.out' });
  };
  const APPLY = {
    sofa: c => {
      const soft = SOFT_FURNISHINGS[c];
      tweenColor(fabricMat, c); tweenColor(pillowA.material, soft.cushions[0]); tweenColor(pillowB.material, soft.cushions[1]); tweenColor(throwB.material, soft.throw);
    },
    chair: c => tweenColor(nookMat, c),
    walls: c => tweenColor(wallMat, c),
    floor: setFloor,
  };
  const groups = [...section.querySelectorAll('.swatches[data-group]')];
  groups.forEach(grp => grp.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
    grp.querySelectorAll('button').forEach(o => o.classList.toggle('on', o === b)); APPLY[grp.dataset.group](b.dataset.value);
  }, { signal })));
  // floor swatches preview the real texture
  section.querySelectorAll('.swatches[data-group="floor"] button').forEach(b => {
    const { map } = FLOORS[b.dataset.value], c = document.createElement('canvas'); c.width = c.height = 96;
    const g = c.getContext('2d'); g.translate(48, 48); g.rotate(map.rotation); g.drawImage(map.image, 0, 0, 384, 384, -68, -68, 136, 136);
    b.style.backgroundImage = `url(${c.toDataURL()})`;
  });
  const tabs = [...section.querySelectorAll('.mat-tabs button')];
  tabs.forEach(t => t.addEventListener('click', () => {
    tabs.forEach(o => { o.classList.toggle('on', o === t); o.setAttribute('aria-selected', o === t); });
    groups.forEach(grp => { grp.hidden = grp.dataset.group !== t.dataset.group; });
    const shown = groups.find(grp => !grp.hidden);
    gsap.fromTo(shown.children, { y: 8, opacity: 0 }, { y: 0, opacity: 1, duration: .45, stagger: .04, ease: 'expo.out' });
  }, { signal }));
  section.querySelectorAll('#views button').forEach(b => b.addEventListener('click', () => {
    section.querySelectorAll('#views button').forEach(o => o.classList.toggle('on', o === b));
    const v = VIEWS[b.dataset.view];
    gsap.to(camera.position, { x: v.p[0], y: v.p[1], z: v.p[2], duration: 2, ease: 'expo.inOut' });
    gsap.to(controls.target, { x: v.t[0], y: v.t[1], z: v.t[2], duration: 2, ease: 'expo.inOut' });
  }, { signal }));
  const hint = section.querySelector('.drag-hint');
  controls.addEventListener('start', () => { hint.style.opacity = 0; hotEls.forEach(o => o.classList.remove('open')); });

  /* ---------- size + loop ---------- */
  function resize() {
    const w = wrap.clientWidth, h = wrap.clientHeight;
    renderer.setSize(w, h); composer.setSize(w, h); bloom.resolution.set(w / 2, h / 2);
    camera.aspect = w / h;
    // portrait phones: wider lens so the room fits, and shift it up so the controls get the lower half
    const portrait = w / h < .8;
    camera.fov = portrait ? 50 : 30;
    camera.setViewOffset(w, h, window.innerWidth > 1024 ? -w * .16 : 0, portrait ? h * .2 : 0, w, h);
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize, { signal }); resize();

  let visible = false, introDone = false;
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !introDone) {
      introDone = true;
      gsap.from(camera.position, { x: 15, y: 13, z: 17, duration: 3, ease: 'expo.out' });
    }
  }, { threshold: .15 });
  io.observe(section);

  const clock = new THREE.Clock();
  renderer.setAnimationLoop(() => {
    if (!visible) return;
    const t = clock.getElapsedTime();
    controls.update();
    updateDust(t);
    placeHotspots();
    composer.render();
  });

  return () => {
    abort.abort();
    io.disconnect();
    [fabricMat.color, wallMat.color, nookMat.color, floorMat.color, pillowA.material.color, pillowB.material.color, throwB.material.color, camera.position, controls.target, P, P.sunC, P.skyC].forEach(o => gsap.killTweensOf(o));
    renderer.setAnimationLoop(null);
    controls.dispose();
    scene.traverse(o => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) o.material.dispose();
    });
    [...Object.values(FLOORS).map(f => f.map), rugTex, artTex, envMap].forEach(t => t.dispose());
    pmrem.dispose();
    composer.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    renderer.domElement.remove();
    hotWrap.replaceChildren();
    hint.style.opacity = '';
    section.querySelectorAll('.swatches[data-group="floor"] button').forEach(b => { b.style.backgroundImage = ''; });
    loading.style.display = '';
  };
}
