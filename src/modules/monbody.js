'use strict';
/* =========================================================
   WILDBOUND — monbody.js   (Modern graphics only)
   The Wildlings' bodies at twice the pixel density: form, shading and light.
   renderMonHD(sp, size, back) paints one Wildling on a canvas of that size (size is 160 for battle, 64 for icons).
   ========================================================= */
/* The classic finish (finishSprite) was tuned for 80px sprites. At twice the density this pass redoes it:
   - the art is painted twice, once in colour and once with each shape's draw order as its colour, so we know
     which part sits in front where two parts meet (soft occlusion falls on the part behind);
   - every part is shaded as a rounded form, and the whole silhouette as one bigger form on top, so the light
     reads consistently from the upper left across the body, in more and finer tones than before;
   - shadows lean cool and highlights warm, the underside darkens near the ground, and a thin rim light runs
     down the shadowed side;
   - the outline is two fine pixels (one game pixel) where the shape is thick enough, so it keeps an even
     weight when the sprite is shown at 1.5 screen pixels per sprite pixel. */
// tuning (amounts are shade steps: -0.1 is 10% darker). Kept in one table so galleries can compare settings.
const MB_OPT = {
  cut: [0.05, 0.33, 0.7],                     // light levels that split core shadow / shadow / base / light
  tone: [-0.36, -0.2, 0, 0.14], toneI: [-0.34, -0.2, 0, 0.14], // the four tones (battle sprites, icons)
  line: -0.48,                                 // seam and tuck lines between parts
  amb: 0.12, ground: 0.5, ao: 0.45,           // top-to-bottom ambient, ground darkening, occlusion (in light units)
  satS: 0.5, hueS: 0.1,                       // shadow colour boost and cool shift
  ol: -0.84, olLit: -0.78,                    // outline tone, on the shadow and lit sides
  rl: 0.2, rg: 0.3,                           // blur of the part and silhouette height fields (fraction of their depth)
  thin: 2,                                    // strokes thinner than this many pixels don't split a part
  same: true,                                 // occlusion between same-coloured parts (an arm over the body)
  orI: 1.6,                                   // occlusion reach on icons
  rimY: 0.35, rimA: 0.45, rim1: 0.6,          // rim light: direction, onset, how much of the shadow it lifts
  hardOn: true, hardD: 0.045, hardRl: 0.1, hardWg: 0.2, // hard bodies: bevel depth, blur, share of the whole-body form
  tex: false                                  // the classic covering texture (fur, scales...): left to the detail pass
};
// art families with hard, flat-faced bodies
const MB_HARD = new Set(['clockwork', 'berg', 'esky', 'windmill', 'hoist', 'billy', 'thunderegg', 'ochre', 'termites']);
const MB_LIGHT = (() => { const v = [-0.55, -0.62, 0.56], n = Math.hypot(...v); return v.map(a => a / n); })();

// counts the shapes as they are painted, so the draw-order pass can spread them over 254 levels
class MBPainter extends Painter {
  constructor(size, scale) { super(size, scale); this.n = 0; }
  f(c) { this.n++; super.f(c); }
  ln(pts, w, c) { this.n++; super.ln(pts, w, c); }
  ring(x, y, r, w, c) { this.n++; super.ring(x, y, r, w, c); }
}
// paints draw order instead of colour: the red channel climbs with every shape
class MBZPainter extends Painter {
  constructor(size, scale, n) { super(size, scale); this.n = Math.max(1, n); this.i = 0; }
  zc() { this.i++; return 'rgb(' + (1 + Math.min(254, Math.floor(this.i * 254 / this.n))) + ',0,0)'; }
  f(c) { this.g.fillStyle = this.zc(); }
  ln(pts, w, c) { const g = this.g; g.strokeStyle = this.zc(); g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.stroke(); }
  ring(x, y, r, w, c) { const g = this.g; g.strokeStyle = this.zc(); g.lineWidth = w; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke(); }
}
// the same placement renderMon uses (80-unit hand-detailed art, ART_FIT, flipped for the back view)
function mbPaint(p, spId, size, flip) {
  const sp = SPECIES[spId], hd = typeof ART_HD !== 'undefined' && ART_HD[sp.art[0]], s = size / (hd ? 80 : 64);
  p.det = !hd && size >= 64;
  const fit = ART_FIT[spId] || 1;
  if (fit !== 1) { const k = s * fit, ox = size * (1 - fit) / 2, oy = size * (1 - fit) * 0.9; p.g.setTransform(flip ? -k : k, 0, 0, k, flip ? size - ox : ox, oy); }
  else if (flip) p.g.setTransform(-s, 0, 0, s, size, 0);
  (hd || ART[sp.art[0]])(p, sp.art[1]);
  return hd;
}

function renderMonHD(spId, size, back) {
  const sp = SPECIES[spId], flip = !!back;
  const p = new MBPainter(size, size / ((typeof ART_HD !== 'undefined' && ART_HD[sp.art[0]]) ? 80 : 64));
  const hd = mbPaint(p, spId, size, flip);
  const zp = new MBZPainter(size, size / (hd ? 80 : 64), p.n);
  mbPaint(zp, spId, size, flip);
  pixelize(p.c, p.pal, false);
  const tex = p.det || (hd && size >= 64 && typeof HD_TEXTURED !== 'undefined' && HD_TEXTURED.has(sp.art[0]));
  const c = mbFinish(p.c, zp.c, size, { cover: tex ? COVER[sp.art[0]] : null, flip, keep: p.keep, hard: MB_HARD.has(sp.art[0]) });
  if (sp.mystic) mbAura(c, sp.mystic, size, sp.auraFx || sp.types.find(t => AURA_FX[t]));
  return c;
}

/* shading pass: c is the palette-snapped colour canvas, zc the draw-order canvas */
function mbFinish(c, zc, size, opt) {
  const g = c.getContext('2d'), w = c.width, h = c.height, N = w * h;
  const id = g.getImageData(0, 0, w, h), d = id.data, zd = zc.getContext('2d').getImageData(0, 0, w, h).data;
  const icon = size < 100;
  const col = new Int32Array(N).fill(-1), Z = new Uint8Array(N), info = new Map();
  for (let i = 0; i < N; i++) if (d[i * 4 + 3]) {
    const k = (d[i * 4] << 16) | (d[i * 4 + 1] << 8) | d[i * 4 + 2]; col[i] = k; Z[i] = zd[i * 4];
    if (!info.has(k)) info.set(k, { hsl: rgbHsl(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]), rgb: [d[i * 4], d[i * 4 + 1], d[i * 4 + 2]], hex: '#' + k.toString(16).padStart(6, '0'), tone: {} });
  }
  const differ = (a, b) => {
    if (a === b) return false;
    const A = info.get(a).hsl, B = info.get(b).hsl;
    if (Math.abs(A[2] - B[2]) > 0.24) return true;
    if (A[1] > 0.15 && B[1] > 0.15) { let dh = Math.abs(A[0] - B[0]); if (dh > 180) dh = 360 - dh; if (dh > 22) return true; }
    return Math.abs(A[1] - B[1]) > 0.38;
  };
  const ZT = 3;
  // edges and seams between parts. A thin stroke (a fur strand, a whisker, a scale line) laid over a part is
  // not allowed to cut it into pieces: the part underneath is shaded as one form, so detail lines don't
  // leave a ring of shading noise around themselves
  const dist = new Float32Array(N).fill(1e6), distS = new Float32Array(N).fill(1e6), seam = new Int32Array(N).fill(-1);
  const occ = new Float32Array(N).fill(1e6), occZ = new Uint8Array(N);
  const DF = new Uint8Array(N);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x; if (col[i] < 0) continue;
    for (let q = 0; q < 4; q++) {
      const nx = x + (q === 0 ? 1 : q === 1 ? -1 : 0), ny = y + (q === 2 ? 1 : q === 3 ? -1 : 0), j = ny * w + nx;
      if (nx < 0 || ny < 0 || nx >= w || ny >= h || col[j] < 0) { dist[i] = 0.5; distS[i] = 0.5; continue; }
      if (differ(col[i], col[j])) { dist[i] = 0.5; DF[i] |= 1 << q; }
    }
  }
  const dist0 = new Float32Array(dist);
  mbChamfer(dist0, col, w, h); mbChamfer(distS, col, w, h);
  const thick0 = mbMax(dist0, col, w, h, 1), TH = icon ? 1.2 : MB_OPT.thin;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x; if (!DF[i]) continue;
    let keep = thick0[i] < TH;
    for (let q = 0; q < 4; q++) if (DF[i] & (1 << q)) {
      const j = q === 0 ? i + 1 : q === 1 ? i - 1 : q === 2 ? i + w : i - w;
      if (thick0[j] >= TH) { keep = true; if (seam[i] < 0) seam[i] = col[j]; }
    }
    if (!keep && distS[i] !== 0.5) dist[i] = 1e6;
  }
  mbChamfer(dist, col, w, h);
  // a part painted later sits in front: the pixels next to it are in its shadow. Only solid parts cast
  // (thin strokes such as fur strands, whiskers and claws would just smudge what is under them)
  // The draw order is read as the median over nearby pixels of the same colour: edges are antialiased in the
  // order pass too, and faint strokes that never showed in colour still nudge it, so single pixels can't be trusted
  const thickL = mbMax(dist, col, w, h, 2), CAST = icon ? 1.5 : 2.5, SAME = MB_OPT.same, ZR = icon ? 1 : 2;
  const ZM = new Int16Array(N).fill(-1), zbuf = new Uint8Array((2 * ZR + 1) * (2 * ZR + 1));
  const zmed = i => {
    if (ZM[i] >= 0) return ZM[i];
    const x = i % w, y = (i / w) | 0, k = col[i]; let n = 0;
    for (let yy = Math.max(0, y - ZR); yy <= Math.min(h - 1, y + ZR); yy++) for (let xx = Math.max(0, x - ZR); xx <= Math.min(w - 1, x + ZR); xx++) {
      const j = yy * w + xx; if (col[j] !== k) continue;
      let v = Z[j], m = n++; while (m > 0 && zbuf[m - 1] > v) { zbuf[m] = zbuf[m - 1]; m--; } zbuf[m] = v;
    }
    return ZM[i] = zbuf[n >> 1];
  };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x; if (col[i] < 0) continue;
    for (let q = 0; q < 4; q++) {
      const nx = x + (q === 0 ? 1 : q === 1 ? -1 : 0), ny = y + (q === 2 ? 1 : q === 3 ? -1 : 0), j = ny * w + nx;
      if (nx < 0 || ny < 0 || nx >= w || ny >= h || col[j] < 0) continue;
      if (Z[j] === Z[i] || thickL[j] < CAST) continue;
      if (col[i] === col[j] ? !SAME : !differ(col[i], col[j])) continue;
      const zi = zmed(i), zj = zmed(j);
      if (zj <= zi + ZT || zj <= occZ[i]) continue;
      occ[i] = 0.5; occZ[i] = zj;
    }
  }
  mbChamferZ(occ, occZ, col, w, h);
  // height fields: each part as a rounded form, and the whole silhouette as one bigger form
  // hard things (machines, ice, stone, tin) get crisp bevels and flat faces instead of soft round forms
  const hard = opt.hard && MB_OPT.hardOn, D = Math.max(2, size * (hard ? MB_OPT.hardD : 0.075)), DG = Math.max(4, size * 0.17);
  const HL = new Float32Array(N), HG = new Float32Array(N);
  for (let i = 0; i < N; i++) if (col[i] >= 0) {
    const t = Math.min(dist[i], D) / D; HL[i] = Math.sqrt(1 - (1 - t) * (1 - t));
    const u = Math.min(distS[i], DG) / DG; HG[i] = Math.sqrt(1 - (1 - u) * (1 - u));
  }
  // three box blurs make a near-Gaussian: smooth slopes, so the light has no streaks or stair-steps
  const rl = Math.max(1, Math.round(D * (hard ? MB_OPT.hardRl : MB_OPT.rl))), rg = Math.max(1, Math.round(DG * MB_OPT.rg));
  for (let k = 0; k < 3; k++) { mbBox(HL, w, h, rl); mbBox(HG, w, h, rg); }
  let y0 = h, y1 = 0;
  for (let i = 0; i < N; i++) if (col[i] >= 0) { const y = (i / w) | 0; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const at = (H, x, y) => (x < 0 || y < 0 || x >= w || y >= h) ? 0 : H[y * w + x];
  const KP = opt.keep && opt.keep.size ? new Set([...opt.keep].map(hx => parseInt(hx.slice(1), 16))) : null;
  // light per pixel
  const lamA = new Float32Array(N), band = new Int8Array(N).fill(-1);
  const WL = 0.62, WG = hard ? MB_OPT.hardWg : 0.55;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x; if (col[i] < 0) continue;
    const nx = -((at(HL, x + 1, y) - at(HL, x - 1, y)) * D * 0.5 * WL + (at(HG, x + 1, y) - at(HG, x - 1, y)) * DG * 0.5 * WG);
    const ny = -((at(HL, x, y + 1) - at(HL, x, y - 1)) * D * 0.5 * WL + (at(HG, x, y + 1) - at(HG, x, y - 1)) * DG * 0.5 * WG);
    const n = Math.hypot(nx, ny, 1), lam = (nx * MB_LIGHT[0] + ny * MB_LIGHT[1] + MB_LIGHT[2]) / n;
    lamA[i] = lam; band[i] = lam > 0.84 ? 3 : lam > 0.4 ? 2 : lam > -0.05 ? 1 : 0;
  }
  const T = MB_OPT.tex && opt.cover && opt.cover !== 'none' && opt.cover !== 'spirit' ? makeTexture({ cover: opt.cover, flip: opt.flip, keepK: KP }, w, h, col, info, dist, band) : null;
  // thickness: near the silhouette, how far in the shape goes (so thin bits keep a single fine outline)
  const thick = mbMax(distS, col, w, h, 2);
  const GH = Math.max(3, size * 0.07), OR = icon ? MB_OPT.orI : size * 0.035;
  // Cel shading: the light is worked out smoothly (form, ambient, ground, occlusion), then cut into a few flat
  // tones per colour with hard edges. The smooth fields underneath keep those edges clean curves that follow
  // the form. Levels: 0 core shadow, 1 shadow, 2 base (as painted), 3 light.
  const LV = new Int8Array(N), FLAT = new Uint8Array(N), [T0, T1, T2] = MB_OPT.cut;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, k = col[i]; if (k < 0) continue;
    const L = info.get(k).hsl[2];
    if (L < 0.1 || L > 0.93 || (KP && KP.has(k))) FLAT[i] = 1;
    let v = lamA[i];
    // ambient: a little brighter up top, darker low down
    v += MB_OPT.amb * (0.5 - (y - y0) / Math.max(1, y1 - y0));
    // the underside darkens where it meets the ground
    if (y > y1 - GH) { const t = (y - (y1 - GH)) / GH; v -= MB_OPT.ground * t; }
    // where a part painted in front overlaps this one, it throws a shadow
    if (occ[i] < OR) v -= MB_OPT.ao * (1 - occ[i] / OR);
    LV[i] = v > T2 ? 3 : v > T1 ? 2 : v > T0 ? 1 : 0;
  }
  // a pixel whose level no same-coloured neighbour shares takes the nearest neighbouring level
  for (let pass = 0; pass < 2; pass++) for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x; if (col[i] < 0 || FLAT[i]) continue;
    let same = 0, any = 0, lo = 127, hi = -128;
    for (const j of [i - 1, i + 1, i - w, i + w]) if (col[j] === col[i]) { any++; if (LV[j] === LV[i]) same++; if (LV[j] < lo) lo = LV[j]; if (LV[j] > hi) hi = LV[j]; }
    if (any >= 2 && !same) LV[i] = LV[i] < lo ? lo : LV[i] > hi ? hi : LV[i];
  }
  const TONE = icon ? MB_OPT.toneI : MB_OPT.tone;
  const out = new Uint8ClampedArray(d);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, k = col[i]; if (k < 0) continue;
    const L = info.get(k).hsl[2]; if (L < 0.1) continue;
    let lv = LV[i];
    // near-white and kept colours only take the shadow bands, never a lighter tone
    if (FLAT[i]) lv = Math.min(2, lv + 1);
    // a crisp dark line where this part tucks behind another, or on the darker side of a seam between parts
    if (occ[i] < 1 || (seam[i] >= 0 && occ[i] > 1.5 && L <= info.get(seam[i]).hsl[2] + 0.02)) lv = Math.min(lv, 0) - 1;
    const amt = lv === 3 ? TONE[3] : lv === 2 ? 0 : lv === 1 ? TONE[1] : lv === 0 ? TONE[0] : MB_OPT.line;
    if (!amt) continue;
    const t = mbTone(info.get(k), amt), o = i * 4;
    out[o] = t[0]; out[o + 1] = t[1]; out[o + 2] = t[2];
  }
  // rim light: a thin lighter edge just inside the outline on the side turned away from the light, as if a
  // second light behind caught it; it lifts the shadow side off dark backgrounds
  const RN = Math.hypot(1, MB_OPT.rimY), RX = 1 / RN, RY = MB_OPT.rimY / RN;
  if (MB_OPT.rim1 > 0) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, k = col[i]; if (k < 0 || distS[i] !== 0.5 || thick[i] < (icon ? 3 : 4)) continue;
    const L = info.get(k).hsl[2]; if (L < 0.1 || L > 0.93 || (KP && KP.has(k))) continue;
    const ox = -(at(HG, x + 1, y) - at(HG, x - 1, y)), oy = -(at(HG, x, y + 1) - at(HG, x, y - 1)), on = Math.hypot(ox, oy);
    if (on < 1e-5 || (ox * RX + oy * RY) / on < MB_OPT.rimA) continue;
    const t = mbTone(info.get(k), LV[i] <= 1 ? TONE[1] * (1 - MB_OPT.rim1) : 0), o = i * 4;
    out[o] = t[0]; out[o + 1] = t[1]; out[o + 2] = t[2];
  }
  if (T && T.tufts) T.tufts(out);
  // the outline: one fine pixel, near black but tinted by the colour it borders (the darkest neighbour)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x; if (col[i] >= 0) continue;
    let best = -1, lit = false, lum = 1e9;
    for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
      const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
      const j = ny * w + nx; if (col[j] < 0) continue;
      const l = info.get(col[j]).hsl[2]; if (l < lum) { lum = l; best = j; lit = dx > 0 || dy > 0; }
    }
    if (best < 0) continue;
    const t = mbTone(info.get(col[best]), lit ? MB_OPT.olLit : MB_OPT.ol), o = i * 4;
    out[o] = t[0]; out[o + 1] = t[1]; out[o + 2] = t[2]; out[o + 3] = 255;
  }
  id.data.set(out); g.putImageData(id, 0, 0);
  return c;
}
// a shade of a colour: shadows lean cool and violet, highlights lean warm
function mbTone(inf, amt) {
  const T = inf.tone; if (T[amt]) return T[amt];
  let [r, g, b] = inf.rgb;
  if (amt < 0) {
    // darker, a touch richer in colour, and nudged toward blue-violet so shadows stay clean rather than grey
    const a = -amt, k = 1 - a; r *= k; g *= k; b *= k;
    const m = (r + g + b) / 3, f = 1 + a * MB_OPT.satS; r = m + (r - m) * f; g = m + (g - m) * f; b = m + (b - m) * f;
    const cool = a * MB_OPT.hueS * 255 * k; r -= cool * 0.3; g -= cool * 0.1; b += cool;
  } else { r += (255 - r) * amt; g += (255 - g) * amt * 0.96; b += (255 - b) * amt * 0.82; }
  return T[amt] = [clamp(Math.round(r), 0, 255), clamp(Math.round(g), 0, 255), clamp(Math.round(b), 0, 255)];
}
function mbChamfer(D, col, w, h) {
  const S2 = 1.414;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x; if (col[i] < 0) continue; let v = D[i];
    if (x > 0 && col[i - 1] >= 0) v = Math.min(v, D[i - 1] + 1);
    if (y > 0) { if (col[i - w] >= 0) v = Math.min(v, D[i - w] + 1); if (x > 0 && col[i - w - 1] >= 0) v = Math.min(v, D[i - w - 1] + S2); if (x < w - 1 && col[i - w + 1] >= 0) v = Math.min(v, D[i - w + 1] + S2); }
    D[i] = v;
  }
  for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) {
    const i = y * w + x; if (col[i] < 0) continue; let v = D[i];
    if (x < w - 1 && col[i + 1] >= 0) v = Math.min(v, D[i + 1] + 1);
    if (y < h - 1) { if (col[i + w] >= 0) v = Math.min(v, D[i + w] + 1); if (x < w - 1 && col[i + w + 1] >= 0) v = Math.min(v, D[i + w + 1] + S2); if (x > 0 && col[i + w - 1] >= 0) v = Math.min(v, D[i + w - 1] + S2); }
    D[i] = v;
  }
}
// distance to the nearest front edge, carrying that edge's draw order along
function mbChamferZ(D, ZF, col, w, h) {
  const S2 = 1.414;
  const rel = (i, j, s) => { if (col[j] >= 0 && D[j] + s < D[i]) { D[i] = D[j] + s; ZF[i] = ZF[j]; } };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x; if (col[i] < 0) continue;
    if (x > 0) rel(i, i - 1, 1);
    if (y > 0) { rel(i, i - w, 1); if (x > 0) rel(i, i - w - 1, S2); if (x < w - 1) rel(i, i - w + 1, S2); }
  }
  for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) {
    const i = y * w + x; if (col[i] < 0) continue;
    if (x < w - 1) rel(i, i + 1, 1);
    if (y < h - 1) { rel(i, i + w, 1); if (x < w - 1) rel(i, i + w + 1, S2); if (x > 0) rel(i, i + w - 1, S2); }
  }
}
// box blur in place, rows then columns, with running sums (outside the canvas counts as 0)
function mbBox(H, w, h, r) {
  const n = Math.max(w, h), T = new Float32Array(n), k = 1 / (2 * r + 1);
  for (let y = 0; y < h; y++) {
    const o = y * w; let s = 0;
    for (let x = 0; x < r && x < w; x++) s += H[o + x];
    for (let x = 0; x < w; x++) { if (x + r < w) s += H[o + x + r]; if (x - r - 1 >= 0) s -= H[o + x - r - 1]; T[x] = s * k; }
    for (let x = 0; x < w; x++) H[o + x] = T[x];
  }
  for (let x = 0; x < w; x++) {
    let s = 0;
    for (let y = 0; y < r && y < h; y++) s += H[y * w + x];
    for (let y = 0; y < h; y++) { if (y + r < h) s += H[(y + r) * w + x]; if (y - r - 1 >= 0) s -= H[(y - r - 1) * w + x]; T[y] = s * k; }
    for (let y = 0; y < h; y++) H[y * w + x] = T[y];
  }
}
// the biggest value within r pixels (square window), on opaque pixels only
function mbMax(A, col, w, h, r) {
  const T = new Float32Array(A.length), O = new Float32Array(A.length);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let m = 0; for (let dx = -r; dx <= r; dx++) { const xx = x + dx; if (xx >= 0 && xx < w && col[y * w + xx] >= 0 && A[y * w + xx] > m) m = A[y * w + xx]; } T[y * w + x] = m; }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (col[y * w + x] < 0) continue; let m = 0; for (let dy = -r; dy <= r; dy++) { const yy = y + dy; if (yy >= 0 && yy < h && T[yy * w + x] > m) m = T[yy * w + x]; } O[y * w + x] = m; }
  return O;
}

/* glow around a mystical Wildling: a solid rim one game pixel thick against the silhouette, then a soft
   falloff measured in fine pixels, and the element motes on top. The glow is light, so it is allowed to be
   smooth; it is baked into the cached sprite, so it costs nothing per frame. The radius is deliberately the
   same as the classic one (plenty of these designs already reach the edge of their canvas), and the two
   colours are left exactly as they were, because mondetail picks aura pixels out by exact colour. */
function mbAura(c, col, size, kind) {
  const s = size >= 100 ? 2 : 1, R = (size >= 64 ? 3 : 1) * s;
  const g = c.getContext('2d'), w = c.width, h = c.height, id = g.getImageData(0, 0, w, h), d = id.data, N = w * h;
  const dist = new Uint8Array(N).fill(255); let q = [];
  for (let i = 0; i < N; i++) if (d[i * 4 + 3]) { dist[i] = 0; q.push(i); }
  for (let k = 1; k <= R; k++) {
    const nq = [];
    for (const i of q) {
      const x = i % w, y = (i / w) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        const j = ny * w + nx; if (dist[j] === 255) { dist[j] = k; nq.push(j); }
      }
    }
    q = nq;
  }
  const A = hex2rgb(col), B = hex2rgb(shade(col, 0.55)), GLOW = 0.72;
  for (let i = 0; i < N; i++) {
    const k0 = dist[i]; if (k0 === 0 || k0 === 255) continue;
    const o = i * 4;
    // the innermost game pixel is solid, so the rim reads as one clean line of light instead of a checker
    if (Math.ceil(k0 / s) === 1) { d[o] = A[0]; d[o + 1] = A[1]; d[o + 2] = A[2]; d[o + 3] = 255; continue; }
    // beyond it the glow fades out on the fine grid. The alpha never goes above 128, so the body test in
    // mondetail (alpha > 128) keeps ignoring these pixels whatever colour they end up near.
    const t = (k0 - s) / (R - s + 1);
    const a = Math.min(128, Math.round(255 * GLOW * Math.pow(1 - t, 1.6)));
    if (a <= 4) continue;
    d[o] = B[0]; d[o + 1] = B[1]; d[o + 2] = B[2]; d[o + 3] = a;
  }
  if (kind && AURA_FX[kind] && R >= 3) {
    const c1 = hex2rgb(AURA_FX[kind][0]), c2 = hex2rgb(AURA_FX[kind][1]);
    const set = (X, Y, C) => {
      for (let yy = 0; yy < s; yy++) for (let xx = 0; xx < s; xx++) {
        const x = X * s + xx, y = Y * s + yy; if (x < 0 || y < 0 || x >= w || y >= h) continue;
        const j = y * w + x; if (!dist[j]) continue; const o = j * 4; d[o] = C[0]; d[o + 1] = C[1]; d[o + 2] = C[2]; d[o + 3] = 255;
      }
    };
    // motes are placed on the game-pixel grid, as on the classic sprite
    for (let i = 0; i < N; i++) {
      if (dist[i] !== R) continue;
      const x = i % w, y = (i / w) | 0; if (x % s || y % s) continue;
      const X = x / s, Y = y / s; if ((X * 7 + Y * 13) % 29) continue;
      if (kind === 'Blaze') { if (y > h * 0.7) continue; set(X, Y - 2, c1); set(X + 1, Y - 4, c2); }
      else if (kind === 'Frost') { set(X, Y, c1); set(X - 1, Y, c2); set(X + 1, Y, c2); set(X, Y - 1, c2); set(X, Y + 1, c2); }
      else if (kind === 'Volt') { set(X, Y, c1); set(X + 1, Y - 1, c1); set(X + 2, Y, c2); set(X + 3, Y - 1, c1); }
      else { set(X, Y, c1); set(X, Y - 1, c1); set(X + 1, Y - 2, c2); set(X + 1, Y - 3, c2); }
    }
  }
  g.putImageData(id, 0, 0);
  return c;
}
