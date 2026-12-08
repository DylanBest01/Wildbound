'use strict';
/* =========================================================
   THE REGION MAP, painted at full resolution
   The MAP screen and the Sky Whistle picker both show the Southern Reach from here.
   The game draws at 256x192 and the canvas scales that 3x (engine.js S), so this map is
   painted at the canvas's own resolution instead, like a printed atlas: flat, bright
   landscape colours with lighter and darker patches; ranges in stepped contour bands
   (brown rock, red mesas, green hills, snow on the high country, the volcano); rivers,
   lakes and salt pans; shallows that glow round the coast and fade into deep water under
   a grid; a double frame and a compass. Roads go on top: dark lines, dashed for the
   post-game tracks.
   The landscape is painted once (in idle time soon after boot) and kept; each map
   (before and after the post-game roads open) adds its roads to a copy.
   Positions are in game pixels, the same as REACH_TOWNS and REACH_PLACES, so the places
   and roads in menus.js and the later files still line up.
   reachKind(), reachMarker() and reachCursor() draw the markers and the cursor for both
   screens: red for the Lodge towns and the city, yellow for other towns, purple diamonds
   for landmarks and small white dots for the roads.
   ========================================================= */
const REACH_IMG = {};
let REACH_LAND = null;
const RM_VIEW = [6, 24, 250, 144];   // the map's window inside its frame (game pixels)

// the coastline before it's roughened. The top and bottom run past the window, so the land
// meets the frame there
const RM_COAST = [[14, 152], [12, 120], [16, 96], [28, 66], [52, 50], [72, 32], [104, 18], [140, 14], [190, 16], [222, 30], [238, 58],
  [242, 92], [236, 118], [222, 134], [206, 148], [176, 150], [150, 136], [128, 132], [110, 132], [96, 128], [84, 136], [62, 152]];

// landscapes: where each is strongest, how far it spreads and its map colour
const RM_BIOMES = [
  { x: 30, y: 128, r: 30, c: '#7ccb6c' },    // Wattle Creek and Billabong Bend: green paddocks
  { x: 20, y: 104, r: 12, c: '#62c483' },    // the lagoon country
  { x: 50, y: 78, r: 18, c: '#46ad60' },     // Ironbark Woods and the Galah foothills
  { x: 70, y: 104, r: 15, c: '#a8d66c' },    // Wildflower Flat and Banksia Heath
  { x: 90, y: 120, r: 9, c: '#d6dfa4' },     // Saltpan Flats
  { x: 106, y: 94, r: 20, c: '#eaa864' },    // Red Sand Track and Opal Ridge
  { x: 118, y: 74, r: 9, c: '#cf9a68' },     // the gibber plains
  { x: 138, y: 88, r: 16, c: '#efbb72' },    // Dry Lake country
  { x: 166, y: 94, r: 28, c: '#e88444' },    // the Red Centre
  { x: 160, y: 70, r: 9, c: '#c8603a' },     // Ancient Gorge
  { x: 140, y: 118, r: 15, c: '#f2c880' },   // Sunset Coast
  { x: 94, y: 46, r: 22, c: '#2ea35c' },     // Thunderhead's rainforest
  { x: 113, y: 56, r: 8, c: '#3a9e66' },     // Stormwater Gorge
  { x: 128, y: 64, r: 8, c: '#8cc97c' },     // Jacaranda City
  { x: 140, y: 38, r: 22, c: '#229c58' },    // Fernvale's canopy
  { x: 160, y: 26, r: 18, c: '#1c8c50' },    // Elderwood, the old forest
  { x: 190, y: 42, r: 18, c: '#56ad74' },    // Mangrove Hollow
  { x: 168, y: 52, r: 10, c: '#48a66a' },    // Croc Crossing
  { x: 220, y: 58, r: 18, c: '#a08676' },    // Cinder Plains and Burnt Country
  { x: 228, y: 84, r: 10, c: '#b8d97c' },    // Shell Beach and Gannet Point
  { x: 212, y: 104, r: 12, c: '#84c870' },   // Harbour Heights
  { x: 190, y: 114, r: 12, c: '#b8a68c' },   // Divide Peak: bare rock
  { x: 204, y: 130, r: 15, c: '#98c896' }    // the Snowy Mountains: alpine meadow
];
const RM_GRASS = '#c4cf78';   // dry grassland, wherever no landscape is strong

// ranges: a ridge line, its height and width, and the colours of its contour bands, foot to top
const RM_RANGES = [
  { pts: [[114, 76], [124, 62], [134, 46], [148, 30], [162, 18]], h: 0.62, w: 5.5, kind: 'rock' },   // the Great Divide
  { pts: [[176, 100], [188, 112], [198, 122], [214, 136]], h: 0.85, w: 5.5, kind: 'snow' },          // Divide Peak and the Snowy Mountains
  { pts: [[100, 60], [118, 50]], h: 0.42, w: 4, kind: 'rock' },                                     // Stormfront Ridge
  { pts: [[92, 78], [114, 88]], h: 0.34, w: 4, kind: 'mesa' },                                      // Opal Ridge
  { pts: [[40, 70], [60, 86]], h: 0.34, w: 5, kind: 'hill' },                                       // the Galah foothills
  { pts: [[164, 24], [180, 32]], h: 0.36, w: 4, kind: 'hill' }                                      // the escarpment
];
const RM_RAMPS = {
  rock: ['#a26a42', '#b47c50', '#c59060', '#d4a472', '#e0b886', '#eaca9c', '#f2d8b0'],
  snow: ['#9c7a5c', '#b08e70', '#c6a888', '#f4f7fa', '#ffffff', '#ffffff', '#ffffff'],   // snow from the fourth band up
  mesa: ['#c05a34', '#d06e42', '#de8452', '#e89a64'],
  hill: ['#3f9a52', '#4ea85c', '#60b666', '#74c272'],
  ash: ['#8a6c5c', '#7a5c4e', '#6a4c42', '#5c4038', '#4e362f']                          // the volcano
};
const RM_VOLCANO = [230, 51];
const RM_RIVERS = [
  [[66, 60], [62, 74], [57, 88], [49, 102], [41, 116], [28, 130], [16, 138], [8, 141]],
  [[150, 50], [156, 64], [165, 82], [170, 104], [176, 124], [178, 140], [179, 150]],
  [[198, 56], [206, 48], [214, 42], [222, 38], [232, 35]]
];
// the sea, from the glowing shallows out to deep water
const RM_SEA = [[0, '#a8eef8'], [0.16, '#72d6f0'], [0.42, '#3eaadf'], [0.72, '#2a88c8'], [1, '#1e6cb0']];

/* --- helpers ------------------------------------------------------------------------------ */
// smooth value noise on a 64x64 lattice that wraps
function rmNoise(seed) {
  const r = srand(seed), P = new Float32Array(4096);
  for (let i = 0; i < 4096; i++) P[i] = r();
  return (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = P[((yi & 63) << 6) | (xi & 63)], b = P[((yi & 63) << 6) | ((xi + 1) & 63)];
    const c = P[(((yi + 1) & 63) << 6) | (xi & 63)], d = P[(((yi + 1) & 63) << 6) | ((xi + 1) & 63)];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
}
function rmFbm(n, x, y, oct) { let s = 0, a = 0.5, f = 1, t = 0; for (let i = 0; i < oct; i++) { s += a * n(x * f + i * 17, y * f + i * 31); t += a; a *= 0.5; f *= 2; } return s / t; }
function rmSegDist(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l)) : 0;
  return Math.hypot(px - ax - dx * t, py - ay - dy * t);
}
// distance (in canvas pixels) from each pixel of one kind to the nearest pixel of the other
function rmDist(mask, w, h, inside) {
  const d = new Float32Array(w * h), D2 = Math.SQRT2;
  for (let i = 0; i < d.length; i++) d[i] = mask[i] === inside ? 1e9 : 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x; let v = d[i]; if (!v) continue;
    if (x > 0) v = Math.min(v, d[i - 1] + 1);
    if (y > 0) { v = Math.min(v, d[i - w] + 1); if (x > 0) v = Math.min(v, d[i - w - 1] + D2); if (x < w - 1) v = Math.min(v, d[i - w + 1] + D2); }
    d[i] = v;
  }
  for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) {
    const i = y * w + x; let v = d[i]; if (!v) continue;
    if (x < w - 1) v = Math.min(v, d[i + 1] + 1);
    if (y < h - 1) { v = Math.min(v, d[i + w] + 1); if (x < w - 1) v = Math.min(v, d[i + w + 1] + D2); if (x > 0) v = Math.min(v, d[i + w - 1] + D2); }
    d[i] = v;
  }
  return d;
}
// the coastline, roughened into bays and headlands by midpoint displacement
function rmCoast(seed, amp) {
  const r = srand(seed); let pts = RM_COAST.map(p => p.slice());
  for (let lvl = 0; lvl < 5; lvl++) {
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length], dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
      const k = (r() - 0.5) * 2 * Math.min(amp, len * 0.22);
      out.push(a, [(a[0] + b[0]) / 2 - dy / len * k, (a[1] + b[1]) / 2 + dx / len * k]);
    }
    pts = out; amp *= 0.55;
  }
  return pts;
}
function rmHex(h) { const [r, g, b] = hex2rgb(h); return [r, g, b]; }
// every road on either map, and every place, as game-pixel geometry
function rmRoadSegs() { return REACH_ROADS.concat(REACH_POST_ROADS).map(([a, b]) => reachPt(a).concat(reachPt(b))); }
function rmSpots() { return REACH_PLACES.map(placePos).concat(Object.values(REACH_TOWNS)); }

/* --- the landscape (painted once) ----------------------------------------------------------- */
function reachLand() {
  if (REACH_LAND) return REACH_LAND;
  const K = S, CW = W * K, CH = H * K, [VX0, VY0, VX1, VY1] = RM_VIEW;
  const segs = rmRoadSegs(), spots = rmSpots();
  const nearRoad = (x, y, r) => segs.some(s => rmSegDist(x, y, s[0], s[1], s[2], s[3]) < r);
  const nearSpot = (x, y, r) => spots.some(p => Math.hypot(x - p[0], y - p[1]) < r);

  // 1. the coast: roughen it, then make sure every place and road is safely on land
  const mc = mkCanvas(CW, CH), mg = mc.getContext('2d');
  let mask, dIn, coast;
  const tries = [[7, 3.2], [19, 3.2], [31, 3.2], [43, 2.6], [55, 2.2], [67, 1.6], [79, 1]];
  for (const [seed, amp] of tries) {
    coast = rmCoast(seed, amp);
    mg.clearRect(0, 0, CW, CH); mg.setTransform(K, 0, 0, K, 0, 0);
    mg.fillStyle = '#000'; mg.beginPath(); coast.forEach(([x, y], i) => i ? mg.lineTo(x, y) : mg.moveTo(x, y)); mg.closePath(); mg.fill();
    mg.setTransform(1, 0, 0, 1, 0, 0);
    const a = mg.getImageData(0, 0, CW, CH).data;
    mask = new Uint8Array(CW * CH); for (let i = 0; i < mask.length; i++) mask[i] = a[i * 4 + 3] > 127 ? 1 : 0;
    dIn = rmDist(mask, CW, CH, 1);
    const inland = (x, y) => { const px = Math.round(x * K), py = Math.round(y * K); return px >= 0 && py >= 0 && px < CW && py < CH ? dIn[py * CW + px] / K : 0; };
    let ok = spots.every(([x, y]) => inland(x, y) >= 2.5);
    for (const s of segs) for (let t = 0; ok && t <= 1; t += 0.05) if (inland(s[0] + (s[2] - s[0]) * t, s[1] + (s[3] - s[1]) * t) < 1.4) ok = false;
    if (ok) break;
  }
  const dOut = rmDist(mask, CW, CH, 0);
  const landAt = (x, y) => { const px = Math.round(x * K), py = Math.round(y * K); return px >= 0 && py >= 0 && px < CW && py < CH && mask[py * CW + px] === 1; };

  // 2. per game pixel: which landscape wins (and by how much), the light and dark patches,
  //    how high the ranges stand and which range it is, and the volcano's cone
  const n1 = rmNoise(11), n2 = rmNoise(23), n3 = rmNoise(37), n4 = rmNoise(53);
  const LW = W + 1, LH = H + 1, N = LW * LH, NB = RM_BIOMES.length;
  const dom = new Int8Array(N), mar = new Float32Array(N), TONE = new Float32Array(N), RH = new Float32Array(N), RI = new Int8Array(N), VOL = new Float32Array(N);
  const bio = RM_BIOMES.map(b => rmHex(b.c)).concat([rmHex(RM_GRASS)]);
  // each landscape in three tones: the light patches, its own colour, the dark patches
  const TONES = bio.map(([r, g, b]) => [[r + (255 - r) * 0.1, g + (255 - g) * 0.1, b + (255 - b) * 0.1], [r, g, b], [r * 0.9, g * 0.9, b * 0.9]]);
  const RAMP = {}; for (const k in RM_RAMPS) RAMP[k] = RM_RAMPS[k].map(rmHex);
  for (let y = 0; y < LH; y++) for (let x = 0; x < LW; x++) {
    const i = y * LW + x;
    const wx = x + (rmFbm(n1, x / 14, y / 14, 3) - 0.5) * 18, wy = y + (rmFbm(n2, x / 14, y / 14, 3) - 0.5) * 18;
    let b1 = 0.02, k1 = NB, b2 = 0;   // the grass is always there, faintly
    for (let k = 0; k < NB; k++) {
      const o = RM_BIOMES[k], dx = (wx - o.x) / o.r, dy = (wy - o.y) / o.r, q = dx * dx + dy * dy;
      if (q > 4) continue;
      const w = Math.exp(-3 * q);
      if (w > b1) { b2 = b1; b1 = w; k1 = k; } else if (w > b2) b2 = w;
    }
    dom[i] = k1; mar[i] = (b1 - b2) / (b1 + b2);
    TONE[i] = rmFbm(n4, x / 9, y / 9, 3);
    // the ranges spread out from their ridge lines in ragged spurs and gullies
    const qx = x + (rmFbm(n4, x / 7 + 20, y / 7, 3) - 0.5) * 9, qy = y + (rmFbm(n4, x / 7, y / 7 + 20, 3) - 0.5) * 9;
    let rh = 0, ri = -1, re = 0;
    for (let r = 0; r < RM_RANGES.length; r++) {
      const rg = RM_RANGES[r], w = rg.w * 1.5;
      let d = 1e9; for (let s = 1; s < rg.pts.length; s++) d = Math.min(d, rmSegDist(qx, qy, rg.pts[s - 1][0], rg.pts[s - 1][1], rg.pts[s][0], rg.pts[s][1]));
      if (d > w * 3) continue;
      const e = rg.h * Math.exp(-(d / w) * (d / w)) * (0.55 + 0.9 * rmFbm(n3, x / 5 + 50, y / 5, 4));
      rh += e; if (e > re) { re = e; ri = r; }
    }
    // the towns sit on open ground: the ranges fall away round them
    let dt = 1e9; for (const t in REACH_TOWNS) dt = Math.min(dt, Math.hypot(x - REACH_TOWNS[t][0], y - REACH_TOWNS[t][1]));
    const open = Math.max(0, Math.min(1, (dt - 3) / 6));
    RH[i] = (rh + (rmFbm(n3, x / 3, y / 3, 2) - 0.5) * 0.1) * open * open * (3 - 2 * open); RI[i] = ri;
    VOL[i] = Math.max(0, 1 - Math.hypot(x - RM_VOLCANO[0], y - RM_VOLCANO[1]) / 7) + (rmFbm(n2, x / 3, y / 3, 2) - 0.5) * 0.08;
  }

  // 3. paint every canvas pixel: the sea by its distance from the shore, the land in flat
  //    bands. Each pixel's band is kept so the contour lines can be drawn between them.
  const c = mkCanvas(CW, CH), g = c.getContext('2d'), img = g.createImageData(CW, CH), px = img.data;
  const BND = new Int16Array(CW * CH).fill(-1), BIO = new Int8Array(CW * CH), SNOWY = new Uint8Array(CW * CH);
  const sea = RM_SEA.map(([t, h]) => [t, rmHex(h)]), abyss = rmHex('#175890'), reef = rmHex('#8ae8dc');
  const snowRock = rmHex('#cdd4dc'), lava = rmHex('#e8502a'), lava2 = rmHex('#ffcc4a');
  const x0 = VX0 * K, x1 = VX1 * K, y0 = VY0 * K, y1 = VY1 * K, GRID = 24;
  for (let py = y0; py < y1; py++) for (let qx = x0; qx < x1; qx++) {
    const i = py * CW + qx, o = i * 4;
    let r, gg, b;
    if (mask[i]) {
      const fx = (qx + 0.5) / K, fy = (py + 0.5) / K, lx = Math.min(W - 1, Math.floor(fx)), ly = Math.min(H - 1, Math.floor(fy)), tx = fx - lx, ty = fy - ly;
      const a = ly * LW + lx, bI = a + 1, cI = a + LW, dI = cI + 1;
      const wa = (1 - tx) * (1 - ty), wb = tx * (1 - ty), wc = (1 - tx) * ty, wd = tx * ty;
      const bl = (A) => A[a] * wa + A[bI] * wb + A[cI] * wc + A[dI] * wd;
      // the landscape: where the corners disagree, the one with the strongest claim wins,
      // which gives clean, curving borders between them
      let k = dom[a];
      if (dom[bI] !== k || dom[cI] !== k || dom[dI] !== k) {
        let best = -9;
        for (const cand of [dom[a], dom[bI], dom[cI], dom[dI]]) {
          const s = (dom[a] === cand ? mar[a] : -mar[a]) * wa + (dom[bI] === cand ? mar[bI] : -mar[bI]) * wb +
            (dom[cI] === cand ? mar[cI] : -mar[cI]) * wc + (dom[dI] === cand ? mar[dI] : -mar[dI]) * wd;
          if (s > best) { best = s; k = cand; }
        }
      }
      const rh = bl(RH), vol = bl(VOL);
      let band, col;
      if (vol > 0.06) {
        const v = Math.min(4, Math.floor((vol - 0.06) / 0.19));
        band = 200 + v; col = RAMP.ash[v];
        if (vol > 0.84) { band = 300; col = lava; }
        if (vol > 0.93) { band = 301; col = lava2; }
      } else if (rh > 0.13) {
        const mb = Math.floor((rh - 0.13) / 0.11), rg = RM_RANGES[RI[a] >= 0 ? RI[a] : RI[dI] >= 0 ? RI[dI] : 0], ramp = RAMP[rg.kind];
        band = 10 + mb; col = ramp[Math.min(mb, ramp.length - 1)];
        if (rg.kind === 'snow' && mb >= 3) {
          SNOWY[i] = 1;
          if (rmFbm(n2, fx / 2.2, fy / 2.2, 2) > 0.62) { band = 99; col = snowRock; }   // bare rock showing through
        }
      } else {
        const t = bl(TONE), lb = t < 0.44 ? 0 : t < 0.58 ? 1 : 2;
        band = lb; col = TONES[k][lb];
      }
      [r, gg, b] = col;
      if (dIn[i] < 1.2) { r *= 0.8; gg *= 0.8; b *= 0.8; }   // a crisp coastline
      BND[i] = band; BIO[i] = k;
    } else {
      // shallows that glow round the land, in soft clouds, fading to deep water
      const d = dOut[i] / K, t = Math.max(0, Math.min(1, d / (9 + 14 * rmFbm(n1, qx / 60, py / 60, 3))));
      let s = 1; while (s < sea.length - 1 && sea[s][0] < t) s++;
      const [t0, c0] = sea[s - 1], [t1, c1] = sea[s], f = Math.max(0, Math.min(1, (t - t0) / (t1 - t0)));
      r = c0[0] + (c1[0] - c0[0]) * f; gg = c0[1] + (c1[1] - c0[1]) * f; b = c0[2] + (c1[2] - c0[2]) * f;
      if (d > 20) { const fa = Math.min(1, (d - 20) / 24); r += (abyss[0] - r) * fa; gg += (abyss[1] - gg) * fa; b += (abyss[2] - b) * fa; }
      // the reef off Coral Cove
      const gxl = qx / K, gyl = py / K;
      if (d > 2 && d < 9 && gxl > 76 && gxl < 126 && gyl > 128 && n2(gxl / 3, gyl / 3) > 0.6) { r += (reef[0] - r) * 0.5; gg += (reef[1] - gg) * 0.5; b += (reef[2] - b) * 0.5; }
      // the chart grid
      if ((qx - x0) % GRID === GRID / 2 || (py - y0) % GRID === GRID / 2) { r += (255 - r) * 0.1; gg += (255 - gg) * 0.1; b += (255 - b) * 0.1; }
    }
    px[o] = r; px[o + 1] = gg; px[o + 2] = b; px[o + 3] = 255;
  }
  // contour lines: darker where the ranges step up, lighter between the patches of a landscape
  for (let py = y0; py < y1 - 1; py++) for (let qx = x0; qx < x1 - 1; qx++) {
    const i = py * CW + qx, b0 = BND[i];
    if (b0 < 0) continue;
    let f = 1;
    for (let n = 0; n < 2; n++) {
      const j = n ? i + CW : i + 1, b1 = BND[j];
      if (b1 < 0) continue;
      if (b1 !== b0) f = Math.min(f, b0 < 10 && b1 < 10 ? 0.92 : SNOWY[i] || SNOWY[j] ? 0.86 : 0.78);
      else if (b0 < 10 && BIO[j] !== BIO[i]) f = Math.min(f, 0.93);
    }
    if (f < 1) { const o = i * 4; px[o] *= f; px[o + 1] *= f; px[o + 2] *= f; }
  }
  g.putImageData(img, 0, 0);

  // 4. drawn on top, in game pixels
  g.setTransform(K, 0, 0, K, 0, 0);
  g.save(); g.beginPath(); g.rect(VX0, VY0, VX1 - VX0, VY1 - VY0); g.clip();
  const rs = srand(4242), rnd2 = (a, b) => a + rs() * (b - a);
  const circ = (x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  const poly = (pts) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); };
  const blob = (cx, cy, rx, ry, seed, n = 18) => { const r = srand(seed), pts = []; for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2, f = 0.8 + r() * 0.35; pts.push([cx + Math.cos(a) * rx * f, cy + Math.sin(a) * ry * f]); } return pts; };
  const shape = (pts, fill, edge, lw) => { poly(pts); g.fillStyle = fill; g.fill(); if (edge) { g.strokeStyle = edge; g.lineWidth = lw; g.stroke(); } };
  g.lineJoin = 'round';

  // lakes and salt pans
  shape(blob(21, 101, 4.6, 2.8, 5), '#94e0f4', '#3c98d2', 0.35);
  shape(blob(41, 117, 1.8, 1.1, 7), '#94e0f4', '#3c98d2', 0.3);
  shape(blob(134, 84, 8.2, 3.7, 8), '#f7f4ec', '#bfb294', 0.35);
  g.strokeStyle = 'rgba(190,176,150,0.75)'; g.lineWidth = 0.22;
  for (let k = 0; k < 9; k++) { const x = rnd2(128, 140), y = rnd2(82, 86); g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd2(-2, 2), y + rnd2(-1, 1)); g.stroke(); }
  for (const [x, y, s] of [[85, 115, 1.8], [90.5, 113.5, 1.4], [88, 118, 1.2], [93, 117, 0.9]]) shape(blob(x, y, s * 1.4, s * 0.8, x * 7), '#f4f1e6', '#c8bea4', 0.22);

  // rivers, widening as they run down to the sea
  g.lineCap = 'round';
  for (const rv of RM_RIVERS) {
    const pts = [];
    for (let s = 0; s < rv.length - 1; s++) {
      const p0 = rv[Math.max(0, s - 1)], p1 = rv[s], p2 = rv[s + 1], p3 = rv[Math.min(rv.length - 1, s + 2)];
      for (let t = 0; t < 1; t += 0.1) {
        const t2 = t * t, t3 = t2 * t, f = (a, b, c2, d) => 0.5 * (2 * b + (-a + c2) * t + (2 * a - 5 * b + 4 * c2 - d) * t2 + (-a + 3 * b - 3 * c2 + d) * t3);
        pts.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
      }
    }
    pts.push(rv[rv.length - 1]);
    for (const [col, extra] of [['#3c98d2', 0.32], ['#8ad8f6', 0]]) {
      g.strokeStyle = col;
      for (let k = 1; k < pts.length; k++) {
        g.lineWidth = 0.3 + 0.6 * k / pts.length + extra; g.beginPath(); g.moveTo(pts[k - 1][0], pts[k - 1][1]); g.lineTo(pts[k][0], pts[k][1]); g.stroke();
      }
    }
  }

  // the jacarandas in flower round the city
  for (let k = 0, placed = 0; k < 120 && placed < 22; k++) {
    const a = rs() * Math.PI * 2, d = rnd2(3.6, 8), x = 128 + Math.cos(a) * d, y = 64 + Math.sin(a) * d * 0.8;
    if (!landAt(x, y) || nearRoad(x, y, 1.3) || nearSpot(x, y, 3.2)) continue;
    g.fillStyle = '#7a4cb8'; circ(x + 0.15, y + 0.2, 0.75);
    g.fillStyle = ['#b98ae8', '#a476e0', '#caa2f2'][placed % 3]; circ(x, y, 0.6);
    placed++;
  }

  // the great red rock out past the Red Centre Track
  {
    const [rx, ry] = [157, 103];
    g.beginPath(); g.moveTo(rx - 4.2, ry + 1.4); g.quadraticCurveTo(rx - 4, ry - 2.2, rx - 1, ry - 2.4); g.quadraticCurveTo(rx + 3.6, ry - 2.4, rx + 4.4, ry + 1.4); g.closePath();
    g.fillStyle = '#c9562e'; g.fill(); g.strokeStyle = '#7a3018'; g.lineWidth = 0.3; g.stroke();
    g.fillStyle = '#ec8c54'; g.beginPath(); g.moveTo(rx - 3.6, ry + 0.4); g.quadraticCurveTo(rx - 3.3, ry - 1.9, rx - 1, ry - 2); g.quadraticCurveTo(rx + 0.6, ry - 2, rx + 1, ry - 1.5); g.quadraticCurveTo(rx - 1.8, ry - 1.1, rx - 3.6, ry + 0.4); g.fill();
  }
  // smoke off the volcano
  {
    const [vx, vy] = RM_VOLCANO;
    for (let k = 0; k < 4; k++) { g.fillStyle = `rgba(${236 - k * 10},${232 - k * 10},${228 - k * 10},${0.75 - k * 0.12})`; circ(vx + 0.8 + k * 1.4, vy - 2.6 - k * 1.6, 0.9 + k * 0.4); }
  }
  // a compass rose out in the western sea
  {
    const [cx, cy] = [19, 37];
    g.strokeStyle = 'rgba(240,248,255,0.6)'; g.lineWidth = 0.3; g.beginPath(); g.arc(cx, cy, 5.2, 0, 7); g.stroke();
    g.beginPath(); g.arc(cx, cy, 4.2, 0, 7); g.stroke();
    for (const [a, len] of [[0, 6.4], [Math.PI / 2, 4.6], [Math.PI, 4.6], [Math.PI * 1.5, 4.6]]) {
      const dx = Math.sin(a), dy = -Math.cos(a), nx = -dy, ny = dx;
      poly([[cx + dx * len, cy + dy * len], [cx + nx * 0.9, cy + ny * 0.9], [cx, cy]]); g.fillStyle = '#f6f0e0'; g.fill();
      poly([[cx + dx * len, cy + dy * len], [cx - nx * 0.9, cy - ny * 0.9], [cx, cy]]); g.fillStyle = a === 0 ? '#e0483a' : '#8ab4d8'; g.fill();
    }
    g.fillStyle = '#2e2622'; circ(cx, cy, 0.45);
    g.strokeStyle = '#f6f0e0'; g.lineWidth = 0.45; g.lineJoin = 'miter';
    g.beginPath(); g.moveTo(cx - 1, cy - 7.6); g.lineTo(cx - 1, cy - 10.2); g.lineTo(cx + 1, cy - 7.6); g.lineTo(cx + 1, cy - 10.2); g.stroke();
    g.lineJoin = 'round';
  }
  // a double frame just inside the edge
  g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 0.5; g.strokeRect(VX0 + 1.4, VY0 + 1.4, VX1 - VX0 - 2.8, VY1 - VY0 - 2.8);
  g.strokeStyle = 'rgba(255,255,255,0.6)'; g.lineWidth = 0.25; g.strokeRect(VX0 + 2.4, VY0 + 2.4, VX1 - VX0 - 4.8, VY1 - VY0 - 4.8);
  g.restore();
  return REACH_LAND = c;
}

/* --- the map: the landscape plus its roads ---------------------------------------------- */
function reachMapImg(post) {
  if (REACH_IMG[post]) return REACH_IMG[post];
  const land = reachLand(), c = mkCanvas(land.width, land.height), g = c.getContext('2d');
  g.drawImage(land, 0, 0);
  g.setTransform(S, 0, 0, S, 0, 0);
  const [VX0, VY0, VX1, VY1] = RM_VIEW;
  g.beginPath(); g.rect(VX0 + 1.6, VY0 + 1.6, VX1 - VX0 - 3.2, VY1 - VY0 - 3.2); g.clip();
  g.lineCap = 'round'; g.lineJoin = 'round';
  const line = (roads, style, width, dash) => {
    g.strokeStyle = style; g.lineWidth = width; g.setLineDash(dash || []);
    for (const [a, b] of roads) { const [x0, y0] = reachPt(a), [x1, y1] = reachPt(b); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
  };
  const extra = post ? REACH_POST_ROADS : [];
  line(REACH_ROADS.concat(extra), 'rgba(255,255,255,0.65)', 1.5);   // a pale edge so they read on any ground
  line(REACH_ROADS, '#3a3940', 0.85);                               // the main roads
  line(extra, '#3a3940', 0.8, [1.6, 1]);                            // the post-game tracks, dashed
  return REACH_IMG[post] = c;
}
// the whole map into the game's 256x192 frame: drawn at the canvas's full resolution
function drawReachMap(post) { ctx.drawImage(reachMapImg(post), 0, 0, W, H); }

/* --- markers and the cursor, shared by the MAP screen and the Sky Whistle picker --------- */
const RM_CITIES = ['galah', 'coral', 'opal', 'thunder', 'fernvale', 'mangrove', 'cinder', 'harbour', 'jacaranda'];
const RM_MARK = { city: '#ec4a3e', town: '#fad040', mark: '#b276f2', road: '#fbf8f0' };
// a Lodge town or the city, another town, a landmark, or a stop along a road
function reachKind(pl) {
  if (pl.t || pl.town) return pl.town || RM_CITIES.includes(pl.t) ? 'city' : 'town';
  return pl.r || /\b(Track|Road|Walk|Way|Highway|Trail|Boardwalk|Steps)\b/.test(pl.name) ? 'road' : 'mark';
}
function reachMarker(x, y, kind, fill) {
  fill = fill || RM_MARK[kind];
  const r = kind === 'city' ? 2.7 : kind === 'town' ? 2.3 : kind === 'mark' ? 2.6 : 1.45;
  const disc = (cx, cy, rr) => { ctx.beginPath(); ctx.arc(cx, cy, rr, 0, 7); ctx.fill(); };
  const diamond = (cx, cy, rr) => { ctx.beginPath(); ctx.moveTo(cx, cy - rr); ctx.lineTo(cx + rr * 0.8, cy); ctx.lineTo(cx, cy + rr); ctx.lineTo(cx - rr * 0.8, cy); ctx.closePath(); ctx.fill(); };
  const shape = kind === 'mark' ? diamond : disc, edge = kind === 'mark' ? 1.05 : 0.75;
  ctx.fillStyle = 'rgba(10,20,30,0.35)'; shape(x + 0.45, y + 0.65, r + edge);
  ctx.fillStyle = C.edge; shape(x, y, r + edge);
  ctx.fillStyle = fill; shape(x, y, r);
  ctx.fillStyle = 'rgba(255,255,255,0.55)'; disc(x - r * 0.28, y - r * 0.34, r * 0.32);
}
function reachCursor(x, y) {
  const r = 5.4 + Math.sin(Game.frame / 8) * 0.6;
  ctx.lineWidth = 1.7; ctx.strokeStyle = C.edge; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke();
  ctx.lineWidth = 0.9; ctx.strokeStyle = C.sel; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke();
}

/* --- the map cursor, a ring: the arrows move it freely over the map. It picks up whichever marker
   is inside it, and when you let go near one it settles onto it, so any place is a short glide away. */
class ReachPointer {
  // spots: the [x, y] of each marker it can pick; start: where it begins
  constructor(spots, start) {
    this.spots = spots; [this.x, this.y] = start || spots[0] || [128, 84]; this.hold = 0;
    this.i = this.near(5);
  }
  // the nearest marker within r game pixels, or -1
  near(r) {
    let best = -1, bd = r;
    this.spots.forEach(([x, y], k) => { const d = Math.hypot(x - this.x, y - this.y); if (d <= bd) { bd = d; best = k; } });
    return best;
  }
  jump(k) { if (this.spots[k]) { [this.x, this.y] = this.spots[k]; this.i = k; } }
  update() {
    const dx = (inp.down('right') ? 1 : 0) - (inp.down('left') ? 1 : 0), dy = (inp.down('down') ? 1 : 0) - (inp.down('up') ? 1 : 0);
    if (dx || dy) {
      // starts slow for fine moves and speeds up the longer you hold
      this.hold++;
      const sp = Math.min(2.4, 0.7 + this.hold * 0.05) * (dx && dy ? Math.SQRT1_2 : 1);
      const [x0, y0, x1, y1] = RM_VIEW;
      this.x = Math.max(x0 + 4, Math.min(x1 - 4, this.x + dx * sp)); this.y = Math.max(y0 + 4, Math.min(y1 - 4, this.y + dy * sp));
    } else {
      this.hold = 0;
      const k = this.near(8);
      if (k >= 0) { const [px, py] = this.spots[k]; this.x += (px - this.x) * 0.3; this.y += (py - this.y) * 0.3; }
    }
    const was = this.i; this.i = this.near(5);   // anything inside the ring
    if (this.i >= 0 && this.i !== was) sfx('move');
  }
  // the ring itself is the cursor: whatever marker sits inside it is the one picked
  draw() { reachCursor(this.x, this.y); }
}

// tapping or clicking the map moves the ring straight there (onto the nearest marker if one is close)
{
  const cv = document.getElementById('game');
  if (cv) cv.addEventListener('pointerdown', e => {
    const ui = UIs[UIs.length - 1];
    if (!ui || !(ui.cur instanceof ReachPointer)) return;
    const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H, [x0, y0, x1, y1] = RM_VIEW;
    if (x < x0 || x > x1 || y < y0 || y > y1) return;
    ui.cur.x = Math.max(x0 + 4, Math.min(x1 - 4, x)); ui.cur.y = Math.max(y0 + 4, Math.min(y1 - 4, y));
    const k = ui.cur.near(8); if (k >= 0 && k !== ui.cur.i) { ui.cur.jump(k); sfx('move'); } else if (k >= 0) ui.cur.jump(k);
  });
}

// paint the landscape in idle time soon after boot, so the first MAP opens straight away
setTimeout(() => (window.requestIdleCallback || setTimeout)(() => { try { reachLand(); } catch (e) { /* painted on first use instead */ } }), 2500);

