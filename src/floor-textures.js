// Procedural floor patterns for the studio room, drawn on 2D canvases.

/** Seeded random in [0, 1), so a pattern looks the same on every load. */
export function makeRng(seed) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

function grain(g, rand, x, y, len, width, horizontal) {
  for (let k = 0; k < 14; k++) {
    g.strokeStyle = `rgba(70,40,20,${0.05 + rand() * 0.08})`; g.lineWidth = 1 + rand() * 1.5; g.beginPath();
    const o = rand() * width;
    if (horizontal) {
      g.moveTo(x, y + o);
      g.bezierCurveTo(x + len * 0.3, y + o + rand() * 6 - 3, x + len * 0.6, y + o + rand() * 6 - 3, x + len, y + o);
    } else {
      g.moveTo(x + o, y);
      g.bezierCurveTo(x + o + rand() * 6 - 3, y + len * 0.3, x + o + rand() * 6 - 3, y + len * 0.6, x + o, y + len);
    }
    g.stroke();
  }
}

/** Straight planks of random length. `tone(rand)` returns each plank's fill colour. */
export function drawPlanks(g, w, h, rand, tone) {
  const plank = 64;
  for (let y = 0; y < h; y += plank) {
    let x = -rand() * 400;
    while (x < w) {
      const len = 260 + rand() * 320;
      g.fillStyle = tone(rand); g.fillRect(x, y, len, plank);
      grain(g, rand, x, y, len, plank, true);
      g.fillStyle = 'rgba(40,25,15,.45)'; g.fillRect(x, y, 2, plank); x += len;
    }
    g.fillStyle = 'rgba(40,25,15,.5)'; g.fillRect(0, y, w, 2);
  }
}

/* 2:1 herringbone. Each lattice cell holds one horizontal and one vertical slat; the cell lattice is
   spanned by (W,W) and (2W,-2W), and a 1024 canvas is a whole number of cells, so the pattern tiles.
   Slats that cross an edge are drawn again on the far side in the same colour, so there's no seam. */
export function drawHerringbone(g, w, h, rand, tone) {
  const W = 64;
  const slat = (x, y, sw, sh, color, horizontal) => {
    for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) {
      const px = x + ox, py = y + oy;
      if (px > w || py > h || px + sw < 0 || py + sh < 0) continue;
      g.save(); g.beginPath(); g.rect(px, py, sw, sh); g.clip();
      g.fillStyle = color; g.fillRect(px, py, sw, sh);
      grain(g, makeRng(1 + x * 1031 + y), px, py, horizontal ? sw : sh, horizontal ? sh : sw, horizontal);
      g.strokeStyle = 'rgba(40,25,15,.5)'; g.lineWidth = 2; g.strokeRect(px, py, sw, sh);
      g.restore();
    }
  };
  for (let a = 0; a < 16; a++) for (let b = 0; b < 4; b++) {
    const x = ((a * W + b * 2 * W) % w + w) % w, y = ((a * W - b * 2 * W) % h + h) % h;
    slat(x, y, 2 * W, W, tone(rand), true);
    slat(x, y + W, W, 2 * W, tone(rand), false);
  }
}

/** Large travertine tiles with pores and thin grout lines. */
export function drawTravertine(g, w, h, rand) {
  const tile = 256;
  for (let y = 0; y < h; y += tile) for (let x = 0; x < w; x += tile) {
    g.fillStyle = `hsl(${36 + rand() * 6},${24 + rand() * 8}%,${78 + rand() * 6}%)`; g.fillRect(x, y, tile, tile);
    for (let i = 0; i < 900; i++) {
      g.fillStyle = `rgba(${140 + rand() * 50},${115 + rand() * 40},${85 + rand() * 30},${0.06 + rand() * 0.08})`;
      g.fillRect(x + rand() * tile, y + rand() * tile, 1 + rand() * 3, 1 + rand() * 2);
    }
    for (let i = 0; i < 26; i++) { // travertine's horizontal pores
      g.fillStyle = `rgba(120,95,70,${0.15 + rand() * 0.2})`;
      g.beginPath(); g.ellipse(x + rand() * tile, y + rand() * tile, 3 + rand() * 9, 0.8 + rand() * 1.4, 0, 0, Math.PI * 2); g.fill();
    }
  }
  g.fillStyle = 'rgba(120,105,88,.55)';
  for (let p = 0; p < w; p += tile) { g.fillRect(p, 0, 3, h); g.fillRect(0, p, w, 3); }
}

/* Chevron: columns of slats cut at 45°, sloping up and down in turn so they meet in a V.
   Slats are drawn in a skewed space so plain rectangles become parallelograms. */
export function drawChevron(g, w, h, rand, tone) {
  const C = 128, T = 64, rows = h / T;
  for (let col = 0; col < w / C; col++) {
    const s = col % 2 ? -1 : 1, colors = Array.from({ length: rows }, () => tone(rand));
    for (let j = -4; j < rows + 4; j++) {
      g.save();
      g.translate(col * C, j * T + (s < 0 ? -C : 0)); g.transform(1, -s, 0, 1, 0, 0);
      g.beginPath(); g.rect(0, 0, C, T); g.clip();
      g.fillStyle = colors[((j % rows) + rows) % rows]; g.fillRect(0, 0, C, T);
      grain(g, makeRng(1 + col * 1031 + (((j % rows) + rows) % rows) * 7), 0, 0, C, T, true);
      g.strokeStyle = 'rgba(40,25,15,.5)'; g.lineWidth = 2; g.strokeRect(0, 0, C, T);
      g.restore();
    }
  }
}

/** Black and white marble checkerboard with soft veins. */
export function drawMarbleChecker(g, w, h, rand) {
  const tile = 128;
  for (let y = 0; y < h; y += tile) for (let x = 0; x < w; x += tile) {
    const dark = ((x + y) / tile) % 2 === 1;
    g.save(); g.beginPath(); g.rect(x, y, tile, tile); g.clip();
    g.fillStyle = dark ? `hsl(30,6%,${14 + rand() * 4}%)` : `hsl(40,14%,${90 + rand() * 4}%)`; g.fillRect(x, y, tile, tile);
    for (let v = 0; v < 4; v++) {
      g.strokeStyle = dark ? `rgba(230,225,215,${0.08 + rand() * 0.12})` : `rgba(90,85,80,${0.08 + rand() * 0.14})`;
      g.lineWidth = 0.6 + rand() * 1.6; g.beginPath();
      const y0 = y + rand() * tile;
      g.moveTo(x - 4, y0);
      g.bezierCurveTo(x + tile * 0.3, y0 + rand() * 60 - 30, x + tile * 0.7, y0 + rand() * 60 - 30, x + tile + 4, y0 + rand() * 40 - 20);
      g.stroke();
    }
    g.restore();
  }
  g.fillStyle = 'rgba(60,55,50,.35)';
  for (let p = 0; p < w; p += tile) { g.fillRect(p, 0, 2, h); g.fillRect(0, p, w, 2); }
}

/** Handmade terracotta tiles: each tile a slightly different fired tone, with light grout. */
export function drawTerracotta(g, w, h, rand) {
  const tile = 128;
  g.fillStyle = '#CDBBA6'; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += tile) for (let x = 0; x < w; x += tile) {
    g.fillStyle = `hsl(${14 + rand() * 8},${42 + rand() * 12}%,${44 + rand() * 10}%)`; g.fillRect(x + 3, y + 3, tile - 6, tile - 6);
    for (let i = 0; i < 160; i++) {
      g.fillStyle = `rgba(${rand() > 0.5 ? '255,220,190' : '90,40,20'},${0.04 + rand() * 0.08})`;
      g.beginPath(); g.arc(x + 3 + rand() * (tile - 6), y + 3 + rand() * (tile - 6), 2 + rand() * 9, 0, Math.PI * 2); g.fill();
    }
  }
}
