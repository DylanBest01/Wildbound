'use strict';
/* =========================================================
   WILDBOUND — mondetail.js   (Modern graphics only)
   Fine detail laid over the finished Wildling sprites at twice the pixel density, in the clean handheld style:
   crisp shapes, few tones, no speckle.
   monDetail(c, sp, back, icon) takes the painted canvas and returns it with the detail added.
   The design is painted once more off-screen with every shape in its own flat colour, so we know which shape
   shows at each pixel, what it's made of and which shapes sit in front of others. With that:
   - eyes: a bold upper lid, a clear iris with light pooling low, a big crisp catchlight and a small second one
   - hard-edged highlights: a clean one- or two-tone cluster on the lit (upper-left) side of each rounded part
   - internal lines: a darker line of a part's own colour where a part of the same stuff overlaps it
     (a limb against the body, the jaw, ear bases, the tail root)
   - a few deliberate covering marks (fur clumps, scales, feather tips) on the big parts' shaded sides
   - crisp glints on wet skin, shell and crystal, and a thin light along the top edges
   The outline and the main light and shade are the body pass's (renderMonHD); this pass leaves them alone.
   ========================================================= */
// coverings for the families COVER doesn't name (the hand-detailed starters, legends and late families)
const MD_COVER = {
  koala: 'fur', frill: 'scales', platy: 'fur', bunyip: 'fur', thylarion: 'fur', snowhare: 'fur', ashquoll: 'fur',
  salamander: 'slick', leafydragon: 'plant', ashbloom: 'plant', rimecap: 'plant', hornturtle: 'shell', clockwork: 'metal',
  firework: 'none', thunderegg: 'crystal', fallenstar: 'crystal', stormcloud: 'none', monsoona: 'none', arridune: 'scales', scoriath: 'scales'
};
// parts that shine: wet skin, polished shell and metal, ice and gems
const MD_SHINE = { slick: 'wet', shell: 'gloss', metal: 'gloss', crystal: 'crystal' };
const MD_CRYSTAL = new Set(['opalgecko', 'berg', 'icypole', 'thunderegg', 'fallenstar', 'rimecap', 'esky']);
const MD_LD = [-0.62, -0.78];   // the light comes from the upper left of the screen
const mdH = (a, b) => { let h = Math.imul(a + 7919, 73856093) ^ Math.imul(b + 104729, 19349663); h = Math.imul(h ^ (h >>> 13), 1274126177); return (h ^ (h >>> 16)) >>> 0; };
const mdLum = c => { const [r, g, b] = hex2rgb(c); return (r * 0.3 + g * 0.59 + b * 0.11) / 255; };

/* Paint the design again (the same placement renderMon uses), each shape in its own flat colour.
   Returns the shapes in draw order and, per pixel, the shape that shows there (0 = nothing). */
function mdParts(spId, size, flip) {
  const sp = SPECIES[spId], hd = typeof ART_HD !== 'undefined' && ART_HD[sp.art[0]], fn = hd || ART[sp.art[0]];
  if (!fn) return null;
  const s = size / (hd ? 80 : 64), p = new Painter(size, s), g = p.g, S = [null], key = new Map();
  p.det = !hd && size >= 64;
  const fit = (typeof ART_FIT !== 'undefined' && ART_FIT[spId]) || 1;
  if (fit !== 1) { const k = s * fit, ox = size * (1 - fit) / 2, oy = size * (1 - fit) * 0.9; g.setTransform(flip ? -k : k, 0, 0, k, flip ? size - ox : ox, oy); }
  else if (flip) g.setTransform(-s, 0, 0, s, size, 0);
  // shape n is painted in a colour no blend of two others is likely to hit
  const idc = n => { const v = (Math.imul(n, 0x9E3779B1) >>> 8) | 0x010101; return v & 0xffffff; };
  const css = v => '#' + v.toString(16).padStart(6, '0');
  let cur = { t: 'p' };
  const add = (sh) => { const n = S.length; sh.n = n; S.push(sh); key.set(idc(n), n); return css(idc(n)); };
  p.f = function (c) { this.g.fillStyle = add({ ...cur, c }); cur = { t: 'p' }; };
  const pe = Painter.prototype.e, pr = Painter.prototype.r, pp = Painter.prototype.p;
  p.e = function (x, y, rx, ry, c, rot = 0) { cur = { t: 'e', x, y, rx: Math.max(0.3, rx), ry: Math.max(0.3, ry), rot, m: this.g.getTransform() }; pe.call(this, x, y, rx, ry, c, rot); };
  p.r = function (x, y, w, h, c) { cur = { t: 'r' }; pr.call(this, x, y, w, h, c); };
  p.p = function (pts, c) { cur = { t: 'p' }; pp.call(this, pts, c); };
  const stroke = (w, c, path) => { const m = g.getTransform(); g.strokeStyle = add({ t: 'ln', c, w: w * Math.hypot(m.a, m.b) }); g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); path(); g.stroke(); };
  p.ln = (pts, w, c) => stroke(w, c, () => { g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); });
  p.ring = (x, y, r, w, c) => stroke(w, c, () => g.arc(x, y, r, 0, Math.PI * 2));
  try { fn(p, sp.art[1]); } catch (e) { return null; }
  // which shape shows at each pixel; antialiased edges (a blend of two shapes) take their neighbours' shape
  const N = size * size, d = g.getImageData(0, 0, size, size).data, V = new Int32Array(N), O8 = [-1, 1, -size, size, -size - 1, -size + 1, size - 1, size + 1];
  for (let i = 0; i < N; i++) {
    const a = d[i * 4 + 3]; if (a < 120) continue;
    const n = a > 250 ? key.get((d[i * 4] << 16) | (d[i * 4 + 1] << 8) | d[i * 4 + 2]) : undefined;
    V[i] = n === undefined ? -1 : n;
  }
  for (let pass = 0; pass < 3; pass++) {
    let left = 0;
    for (let i = 0; i < N; i++) {
      if (V[i] !== -1) continue;
      const x = i % size; let best = -1, bc = 0;
      for (let t = 0; t < 8; t++) {
        const j = i + O8[t]; if (j < 0 || j >= N || Math.abs((j % size) - x) > 1 || V[j] <= 0) continue;
        let c = 0; for (let u = 0; u < 8; u++) { const kk = i + O8[u]; if (kk >= 0 && kk < N && V[kk] === V[j]) c++; }
        if (c > bc || (c === bc && V[j] > best)) { bc = c; best = V[j]; }
      }
      if (best > 0) V[i] = best; else left++;
    }
    if (!left) break;
  }
  for (let i = 0; i < N; i++) if (V[i] < 0) V[i] = 0;
  // per shape: colour facts, visible area, and for ellipses the map from screen to the unit disc
  for (let n = 1; n < S.length; n++) {
    const sh = S[n], [r, gg, b] = hex2rgb(sh.c); sh.hsl = rgbHsl(r, gg, b); sh.vis = 0;
    if (sh.t === 'e') {
      const m = sh.m, cs = Math.cos(sh.rot), sn = Math.sin(sh.rot);
      sh.cx = m.a * sh.x + m.c * sh.y + m.e; sh.cy = m.b * sh.x + m.d * sh.y + m.f;
      // T = A R diag(rx, ry): unit disc to screen
      const t11 = (m.a * cs + m.c * sn) * sh.rx, t12 = (-m.a * sn + m.c * cs) * sh.ry, t21 = (m.b * cs + m.d * sn) * sh.rx, t22 = (-m.b * sn + m.d * cs) * sh.ry;
      const det = t11 * t22 - t12 * t21;
      sh.T = [t11, t12, t21, t22]; sh.Ti = [t22 / det, -t12 / det, -t21 / det, t11 / det]; sh.area = Math.PI * Math.abs(det);
      sh.R = [Math.hypot(t11, t21), Math.hypot(t12, t22)];
      sh.bb = Math.ceil(Math.max(sh.R[0], sh.R[1])) + 1;
    }
  }
  for (let i = 0; i < N; i++) if (V[i]) S[V[i]].vis++;
  // a rounded part painted as a dark ellipse with a lighter one just inside it (Painter.b) is one part:
  // the dark one is its shadow side, and it's made of the lighter one's stuff
  for (let n = 1; n < S.length; n++) {
    const a = S[n], b = S[n + 1]; a.mat = a;
    if (a.t !== 'e' || !b || b.t !== 'e') continue;
    const R = Math.max(a.R[0], a.R[1]), r0 = b.R[0] / a.R[0], r1 = b.R[1] / a.R[1];
    if (r0 > 0.78 && r0 < 0.97 && r1 > 0.78 && r1 < 0.97 && Math.hypot(b.cx - a.cx, b.cy - a.cy) < R * 0.2 && b.hsl[2] > a.hsl[2]) a.mat = b;
  }
  return { S, V };
}

/* eyes in the shape list: a small dark ellipse followed straight away by a nested lighter one (the iris),
   or by a white dot (a beady eye) */
function mdFindEyes(S, size, s) {
  const L = S.filter(sh => sh && (sh.t === 'e' || sh.t === 'r')), eyes = [];
  for (let i = 0; i < L.length; i++) {
    const a = L[i]; if (a.t !== 'e') continue;
    const la = mdLum(a.c); if (la > 0.36) continue;
    const R = Math.max(a.R[0], a.R[1]); if (R < 1.4 * s || R > size * 0.07) continue;
    const b = L[i + 1]; if (!b) continue;
    let e = null;
    const white = b.c === '#ffffff' && (b.t === 'r' || (Math.hypot(b.cx - a.cx, b.cy - a.cy) < R && b.R[0] < a.R[0] * 0.6));
    if (b.t === 'e' && !white && Math.hypot(b.cx - a.cx, b.cy - a.cy) < R * 0.35 && b.R[0] > a.R[0] * 0.4 && b.R[0] < a.R[0] * 0.84 && b.R[1] < a.R[1] * 0.9 && mdLum(b.c) > la + 0.05) {
      // a lit core after the iris means a glowing eye; a dark pupil means an ordinary one
      const c3 = L[i + 2], glow = c3 && c3.t === 'e' && mdLum(c3.c) > mdLum(b.c) && a.c !== '#1a1410';
      e = { x: a.cx, y: a.cy, rx: a.R[0], ry: a.R[1], iris: hex2rgb(b.c), kind: glow ? 'glow' : 'eye', n: a.n };
    } else if (white && la < 0.2) e = { x: a.cx, y: a.cy, rx: a.R[0], ry: a.R[1], iris: null, kind: 'plain', n: a.n };
    if (!e) continue;
    // a later eye drawn over an earlier one replaces it
    for (let j = eyes.length - 1; j >= 0; j--) if (Math.hypot(eyes[j].x - e.x, eyes[j].y - e.y) < Math.max(eyes[j].rx, e.rx)) eyes.splice(j, 1);
    eyes.push(e);
  }
  return eyes;
}

function monDetail(c, sp, back, icon) {
  const SP = SPECIES[sp]; if (!SP || !c || !c.width) return c;
  const w = c.width, h = c.height, N = w * h, g = c.getContext('2d');
  const id = g.getImageData(0, 0, w, h), out = id.data, src = new Uint8ClampedArray(out);
  const big = !icon && w >= 120, k = w / 160;     // k: pixels per battle-sprite pixel
  const N4 = [-1, 1, -w, w];
  const fam = SP.art[0], cover = COVER[fam] || MD_COVER[fam] || 'none';
  const shine = MD_CRYSTAL.has(fam) ? 'crystal' : MD_SHINE[cover] || (SP.types.includes('Reef') && cover === 'scales' ? 'wet' : null);

  // ---- what's body: everything painted, less the dithered aura dots around mystic Wildlings ----
  const aura = new Set();
  if (SP.mystic) {
    for (const hx of [SP.mystic, shade(SP.mystic, 0.55)]) { const [r, gg, b] = hex2rgb(hx); aura.add((r << 16) | (gg << 8) | b); }
    for (const t in AURA_FX) for (const hx of AURA_FX[t]) { const [r, gg, b] = hex2rgb(hx); aura.add((r << 16) | (gg << 8) | b); }
  }
  let M = new Uint8Array(N);
  for (let i = 0; i < N; i++) { const o = i * 4; if (src[o + 3] > 128 && !aura.has((src[o] << 16) | (src[o + 1] << 8) | src[o + 2])) M[i] = 1; }
  for (let pass = 0; pass < 2; pass++) {   // drop loose specks (sparkles, stray aura dots)
    const M2 = new Uint8Array(M);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x; if (!M[i]) continue;
      if ((x > 0 && M[i - 1]) + (x < w - 1 && M[i + 1]) + (y > 0 && M[i - w]) + (y < h - 1 && M[i + w]) <= 1) M2[i] = 0;
    }
    M = M2;
  }
  const Lm = new Float32Array(N);
  for (let i = 0; i < N; i++) { const o = i * 4; Lm[i] = (src[o] * 0.3 + src[o + 1] * 0.59 + src[o + 2] * 0.11) / 255; }
  // distance in from the silhouette (1 = the outermost painted ring)
  const D = new Uint8Array(N), Q = new Int32Array(N); let qh = 0, qt = 0;
  for (let i = 0; i < N; i++) if (M[i]) { const x = i % w, y = (i / w) | 0; if (x === 0 || y === 0 || x === w - 1 || y === h - 1 || !M[i - 1] || !M[i + 1] || !M[i - w] || !M[i + w]) { D[i] = 1; Q[qt++] = i; } }
  while (qh < qt) {
    const i = Q[qh++], dd = D[i] + 1; if (dd > 40) continue;
    for (let t = 0; t < 4; t++) { const j = i + N4[t]; if (j >= 0 && j < N && M[j] && !D[j]) { D[j] = dd; Q[qt++] = j; } }
  }
  // the outline: an edge band clearly darker than what's inside it (one or two pixels thick)
  const outl = new Uint8Array(N);
  for (const ring of [1, 2]) for (let i = 0; i < N; i++) {
    if (D[i] !== ring) continue;
    if (ring === 2) { let by = false; for (let t = 0; t < 4; t++) if (outl[i + N4[t]]) by = true; if (!by) continue; }
    let inner = -1; for (let t = 0; t < 4; t++) { const j = i + N4[t]; if (j >= 0 && j < N && D[j] > D[i] && (inner < 0 || Lm[j] > Lm[inner])) inner = j; }
    if (Lm[i] < 0.13 || (inner >= 0 && Lm[i] < Lm[inner] - 0.1)) outl[i] = 1;
  }

  const put = (i, r, gg, b) => { const o = i * 4; out[o] = r; out[o + 1] = gg; out[o + 2] = b; };
  // lighten towards a warm white; darken within the pixel's own hue (deeper and a touch cooler)
  const lift = (i, a) => { const o = i * 4; put(i, out[o] + (255 - out[o]) * a, out[o + 1] + (250 - out[o + 1]) * a, out[o + 2] + (236 - out[o + 2]) * a * 0.92); };
  const sink = (i, a) => { const o = i * 4, f = 1 - a; put(i, out[o] * f, out[o + 1] * f, out[o + 2] * f + a * 24); };
  const lumOut = i => (out[i * 4] * 0.3 + out[i * 4 + 1] * 0.59 + out[i * 4 + 2] * 0.11) / 255;
  const busy = new Uint8Array(N);   // pixels a feature has claimed (eyes first, so nothing else touches them)

  // ---- the design's shapes, checked against the finished pixels ----
  let P = null;
  try { P = mdParts(sp, w, back); } catch (e) { P = null; }
  let aligned = false;
  if (P) {
    let inV = 0, both = 0;
    for (let i = 0; i < N; i++) if (P.V[i]) { inV++; if (src[i * 4 + 3] > 128) both++; }
    aligned = inV > 50 && both / inV > 0.97;
  }
  const S = P ? P.S : [null], V = aligned ? P.V : new Int32Array(N);
  // two shapes are the same stuff if their colours are close in hue and lightness
  const same = (A, B, dl) => {
    if (Math.abs(A.hsl[2] - B.hsl[2]) > dl) return false;
    if (A.hsl[1] < 0.14 || B.hsl[1] < 0.14) return Math.abs(A.hsl[1] - B.hsl[1]) < 0.2;
    let dh = Math.abs(A.hsl[0] - B.hsl[0]); if (dh > 180) dh = 360 - dh; return dh < 24;
  };
  // a pixel that's part of a drawn dark line (darker than the pixels around it) is left alone
  const lineDark = i => { let mx = 0; for (let t = 0; t < 4; t++) { const j = i + N4[t]; if (j >= 0 && j < N && M[j] && Lm[j] > mx) mx = Lm[j]; } return Lm[i] < mx - 0.12; };

  // ---- eyes ----
  const eyes = P ? mdFindEyes(S, w, w / 80) : [];
  const eyeWork = [];
  for (const e of eyes) {
    const rx = e.rx + 0.6, ry = e.ry + 0.6, px = [];
    for (let y = Math.floor(e.y - ry); y <= Math.ceil(e.y + ry); y++) for (let x = Math.floor(e.x - rx); x <= Math.ceil(e.x + rx); x++) {
      if (x < 0 || y < 0 || x >= w || y >= h) continue;
      const u = (x + 0.5 - e.x) / rx, v = (y + 0.5 - e.y) / ry; if (u * u + v * v > 1) continue;
      px.push([y * w + x, u, v]);
    }
    if (px.length < 6) continue;
    // the eye must really be there in the finished pixels (not covered, not moved by the body pass)
    const nearIris = o => e.iris && Math.abs(src[o] - e.iris[0]) + Math.abs(src[o + 1] - e.iris[1]) + Math.abs(src[o + 2] - e.iris[2]) < 120;
    let dark = 0, near = 0;
    for (const [i] of px) { const o = i * 4; if (!src[o + 3]) continue; if (Lm[i] < 0.24) dark++; else if (nearIris(o) || Lm[i] > 0.88) near++; }
    if ((dark + near) / px.length < 0.6 || (e.kind !== 'glow' && dark < px.length * 0.15)) continue;
    // the iris as painted: the mid-tone pixels inside the rim
    if (e.kind !== 'glow') {
      let n = 0, r = 0, gg = 0, bb = 0;
      for (const [i, u, v] of px) { const o = i * 4; if (u * u + v * v < 0.7 && Lm[i] > 0.1 && Lm[i] < 0.86 && src[o + 3]) { n++; r += src[o]; gg += src[o + 1]; bb += src[o + 2]; } }
      if (n >= 3) { e.iris = [r / n, gg / n, bb / n]; e.kind = 'eye'; } else if (e.kind === 'eye') e.kind = 'plain';
    }
    for (const [i] of px) busy[i] = 1;
    eyeWork.push([e, px]);
  }
  for (const [e, px] of eyeWork) {
    const iris = e.iris, small = e.rx < 2.6 * k * 2 || !big;
    const isIris = o => iris && Math.abs(src[o] - iris[0]) + Math.abs(src[o + 1] - iris[1]) + Math.abs(src[o + 2] - iris[2]) < 120;
    for (const [i, u, v] of px) {
      const o = i * 4, l = Lm[i]; if (!src[o + 3] || l > 0.86) continue;
      if (e.kind === 'glow') { if (isIris(o) && l >= 0.06 && v > 0.25) lift(i, 0.14); continue; }
      if (l >= 0.06 && isIris(o)) {
        if (v < -0.25) sink(i, 0.32);   // the upper lid shades the top of the iris
        else {
          // light comes through the lens and gathers low in the iris, opposite the catchlight, in the iris's own hue
          const t = Math.max(0, Math.min(1, (v * 0.85 + u * 0.35 - 0.05) * 1.6)), a = t * (small ? 0.55 : 0.85);
          if (t > 0) put(i, out[o] + (out[o] * 0.8 + 18) * a, out[o + 1] + (out[o + 1] * 0.8 + 14) * a, out[o + 2] + (out[o + 2] * 0.7 + 10) * a);
        }
      } else if (e.kind === 'plain' && !small && l < 0.2 && v > 0.15 && u * u + v * v < 0.5) {
        // beady eyes get a hint of a dark brown iris low down
        put(i, out[o] + (92 - out[o]) * 0.3, out[o + 1] + (60 - out[o + 1]) * 0.3, out[o + 2] + (54 - out[o + 2]) * 0.3);
      }
    }
    if (big && e.kind !== 'plain') {
      // a bold upper lid: the rim pixels across the top of the eye go to near black, and the skin just above
      // them darkens to a lash line in its own colour
      for (const [i, u, v] of px) if (v < -0.55 && Math.abs(u) < 0.85 && Lm[i] < 0.3) put(i, out[i * 4] * 0.45, out[i * 4 + 1] * 0.4, out[i * 4 + 2] * 0.45 + 6);
      const rx1 = e.rx + 1.2, ry1 = e.ry + 1.2;
      for (let y = Math.floor(e.y - ry1); y < e.y; y++) for (let x = Math.floor(e.x - rx1); x <= Math.ceil(e.x + rx1); x++) {
        if (x < 0 || y < 0 || x >= w) continue;
        const i = y * w + x; if (busy[i] || !M[i] || outl[i] || Lm[i] > 0.8) continue;
        const u = (x + 0.5 - e.x) / rx1, v = (y + 0.5 - e.y) / ry1, r2 = u * u + v * v;
        if (r2 > 1 || v > -0.5 || Math.abs(u) > 0.8) continue;
        sink(i, 0.42); busy[i] = 2;
      }
    }
    if (e.kind === 'glow' && e.rx < 3) continue;
    // a big crisp catchlight on the upper left (2x2, 3x3 on big eyes) and a small second one low on the right
    // grown from the catchlight the art already has, if there is one, so there's one clean block and not two
    const cs = !big ? 1 : e.rx >= 5.5 ? 3 : 2;
    let cx = Math.round(e.x - e.rx * 0.42 - cs / 2), cy = Math.round(e.y - e.ry * 0.5 - cs / 2 + 0.3);
    let bx0 = w, by0 = h, bx1 = -1, by1 = -1;
    for (const [i, u, v] of px) if (v < 0.15 && u < 0.3 && Lm[i] > 0.86) { const x = i % w, y = (i / w) | 0; bx0 = Math.min(bx0, x); by0 = Math.min(by0, y); bx1 = Math.max(bx1, x); by1 = Math.max(by1, y); }
    if (bx1 >= 0) { cx = bx0; cy = by0; if (bx1 - bx0 + 1 >= cs && by1 - by0 + 1 >= cs) cx = -999; }
    if (cx !== -999) for (let y = cy; y < cy + cs; y++) for (let x = cx; x < cx + cs; x++) {
      if (cs === 3 && (x === cx + 2 && y === cy + 2)) continue;   // nick one corner so it reads round
      const i = y * w + x; if (x < 0 || y < 0 || x >= w || y >= h || busy[i] !== 1) continue;
      put(i, 255, 255, 255);
    }
    if (big && e.rx >= 3) {
      const x = Math.round(e.x + e.rx * 0.38), y = Math.round(e.y + e.ry * 0.42), i = y * w + x;
      if (x >= 0 && y >= 0 && x < w && y < h && busy[i] && lumOut(i) < 0.7) put(i, 214, 228, 255);
    }
  }

  // ---- hard-edged highlights on the lit side of each rounded part ----
  if (aligned) {
    const minR = big ? 3.5 : 3, minVis = big ? 60 : 24;
    for (let n = 1; n < S.length; n++) {
      const sh = S[n]; if (sh.t !== 'e' || sh.vis < minVis) continue;
      const rmin = Math.min(sh.R[0], sh.R[1]), rmax = Math.max(sh.R[0], sh.R[1]);
      if (rmin < minR || rmin / rmax < 0.33 || sh.vis < sh.area * 0.3) continue;   // flat ground pads and hidden parts get none
      const L = sh.hsl[2]; if (L < 0.05 || L > 0.9) continue;
      if (eyes.some(e => e.n === sh.n || Math.hypot(e.x - sh.cx, e.y - sh.cy) < Math.max(e.rx, e.ry) * 1.2)) continue;
      // the light's direction in the disc's own coordinates
      const [a11, a12, a21, a22] = sh.Ti, Tx = sh.T;
      let dx = a11 * MD_LD[0] + a12 * MD_LD[1], dy = a21 * MD_LD[0] + a22 * MD_LD[1]; const dn = Math.hypot(dx, dy); dx /= dn; dy /= dn;
      const two = big && rmin >= 7;     // big parts get a brighter core inside the highlight
      // a crescent hugging the lit edge of the part, so it follows the form; at least a pixel and a bit thick
      const band = Math.max(0.26, 1.3 / rmin), rO = 0.88, rI = rO - band, cO = 0.74;
      const x0 = Math.max(0, Math.floor(sh.cx - sh.bb)), x1 = Math.min(w - 1, Math.ceil(sh.cx + sh.bb)), y0 = Math.max(0, Math.floor(sh.cy - sh.bb)), y1 = Math.min(h - 1, Math.ceil(sh.cy + sh.bb));
      const amtO = big ? 0.2 : 0.14, amtC = 0.38;
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const i = y * w + x, vn = V[i]; if (!vn || busy[i] || !M[i] || D[i] < 2 || outl[i]) continue;
        const pv = S[vn]; if (vn !== n && !(vn > n && same(sh, pv, 0.3) && pv.hsl[2] >= L - 0.06)) continue;
        const X = x + 0.5 - sh.cx, Y = y + 0.5 - sh.cy, u = a11 * X + a12 * Y, v = a21 * X + a22 * Y, r = Math.hypot(u, v);
        if (r > rO || r < rI) continue;
        const ca = (u * dx + v * dy) / r; if (ca < cO) continue;
        if (lineDark(i)) continue;
        const amt = two && ca > 0.95 && r > rI + band * 0.2 && r < rO - band * 0.25 ? amtC : amtO;
        lift(i, L > 0.75 ? amt * 0.6 : amt); busy[i] = 3;
      }
    }
  }

  // ---- internal lines: where a part of the same stuff sits in front, a darker line of the behind part's own colour ----
  if (aligned && big) {
    const solid = sh => (sh.t === 'e' && Math.min(sh.R[0], sh.R[1]) >= 2.5 && sh.vis >= 25) || (sh.t === 'ln' && sh.w >= 5 && sh.vis >= 25) || (sh.t === 'p' && sh.vis >= 60);
    const frontOK = sh => (sh.t === 'e' || sh.t === 'ln') && solid(sh);
    const line = new Float32Array(N);
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x, b = V[i]; if (!b || !M[i] || outl[i] || busy[i] === 1 || D[i] < 2) continue;
      const B = S[b]; if (!solid(B) || B.hsl[2] < 0.1) continue;
      let lit = 0, hit = 0;
      for (let t = 0; t < 4; t++) {
        const j = i + N4[t], a = V[j]; if (a <= b) continue;
        const A = S[a]; if (!frontOK(A) || !same(A.mat || A, B.mat || B, 0.07)) continue;
        hit++; if (t === 1 || t === 3) lit++;   // the front part lies right of or below this pixel: its lit edge
      }
      if (!hit) continue;
      // nothing around the eyes: a stray fold there reads as a frown or a grin
      if (eyeWork.some(([e]) => Math.hypot(x - e.x, y - e.y) < Math.max(e.rx, e.ry) * 3.4 + 2)) continue;
      // where a darker line is already drawn, the run still counts but the pixel is left as it is
      line[i] = lineDark(i) ? -1 : lit === hit ? 0.24 : 0.4;
    }
    // keep only runs long enough to read as a line, not a dot
    const seen = new Uint8Array(N), st = [];
    for (let s0 = 0; s0 < N; s0++) {
      if (!line[s0] || seen[s0]) continue;
      const comp = []; seen[s0] = 1; st.push(s0);
      while (st.length) { const i = st.pop(); comp.push(i); for (const j of [i - 1, i + 1, i - w, i + w, i - w - 1, i - w + 1, i + w - 1, i + w + 1]) if (j >= 0 && j < N && line[j] && !seen[j]) { seen[j] = 1; st.push(j); } }
      if (comp.length < 5) continue;
      for (const i of comp) if (line[i] > 0) { sink(i, line[i]); busy[i] = 4; }
    }
  }

  // ---- a few deliberate covering marks on the big parts' shaded sides ----
  if (aligned && big && cover !== 'none' && cover !== 'spirit' && cover !== 'slick' && cover !== 'crystal') {
    // the main covering colour: the shape with the most visible pixels among the mid-tones
    let dom = null; for (let n = 1; n < S.length; n++) { const sh = S[n]; if (sh.hsl[2] > 0.12 && sh.hsl[2] < 0.86 && (!dom || sh.vis > dom.vis)) dom = sh; }
    const stamp = {
      // a short fur clump line that follows the form, curling in at the ends
      fur: [[-2, 1, 1], [-1, 0, 1], [0, 0, 1], [1, 0, 1], [2, 1, 1]],
      // a small scale: a dark lower lip with a lit top
      scales: [[-1, 0, 1], [0, 1, 1], [1, 0, 1], [0, -1, -1]],
      // two feather tips side by side
      feathers: [[-2, 0, 1], [-1, 1, 1], [0, 0, 1], [1, 1, 1], [2, 0, 1], [-1, -1, -1], [1, -1, -1]],
      shell: [[-2, 0, 1], [-1, 0, 1], [0, 0, 1], [1, 0, 1], [2, 0, 1], [-1, -1, -1], [0, -1, -1], [1, -1, -1]],
      metal: [[-1, 0, 1], [0, 0, 1], [1, 0, 1], [-1, -1, -1], [0, -1, -1], [1, -1, -1]],
      plant: [[0, -1, 1], [0, 0, 1], [0, 1, 1], [-1, 2, 1], [1, 2, 1]]
    }[cover];
    const along = cover === 'fur' || cover === 'shell';   // these follow the part's outline; the rest sit square
    if (stamp && dom) for (let n = 1; n < S.length; n++) {
      const sh = S[n]; if (sh.t !== 'e' || sh.vis < 360 || !same(sh, dom, 0.2) || sh.vis < sh.area * 0.45) continue;
      const rmin = Math.min(sh.R[0], sh.R[1]); if (rmin < 9) continue;
      const [a11, a12, a21, a22] = sh.Ti, [t11, t12, t21, t22] = sh.T;
      // not on the face: a mark near the eyes reads as a frown or a grin
      if (eyeWork.some(([e]) => { const X = e.x - sh.cx, Y = e.y - sh.cy, u = a11 * X + a12 * Y, v = a21 * X + a22 * Y; return u * u + v * v < 1.6; })) continue;
      let dx = a11 * MD_LD[0] + a12 * MD_LD[1], dy = a21 * MD_LD[0] + a22 * MD_LD[1]; const dn = Math.hypot(dx, dy); dx /= dn; dy /= dn;
      const cnt = Math.max(2, Math.min(5, Math.round(sh.vis / 450))), base = Math.atan2(-dy, -dx), r0 = mdH(n, sh.vis) % 1000 / 1000;
      for (let m = 0; m < cnt; m++) {
        // spread over the shaded half, a little uneven so it doesn't look stamped
        const ang = base + (m - (cnt - 1) / 2) * (2.2 / cnt) + (r0 - 0.5) * 0.4, rad = 0.6 + ((mdH(n, m) >> 4) % 100) / 100 * 0.18;
        const u = Math.cos(ang) * rad, v = Math.sin(ang) * rad;
        const px0 = sh.cx + t11 * u + t12 * v, py0 = sh.cy + t21 * u + t22 * v;
        // tangent along the outline at that spot, in screen pixels
        let tx = -t11 * Math.sin(ang) + t12 * Math.cos(ang), ty = -t21 * Math.sin(ang) + t22 * Math.cos(ang); const tn = Math.hypot(tx, ty); tx /= tn; ty /= tn;
        if (!along) { tx = 1; ty = 0; }
        let nx = px0 - sh.cx, ny = py0 - sh.cy; const nl = Math.hypot(nx, ny) || 1; nx /= nl; ny /= nl;   // pointing out of the part
        const cells = stamp.map(([a, b, s]) => [Math.round(px0 + tx * a - (along ? nx : 0) * b), Math.round(py0 + ty * a + (along ? -ny : 1) * b), s]);
        // the whole mark must land on this part, clear of other detail
        if (!cells.every(([x, y]) => { const i = y * w + x; return x >= 0 && y >= 0 && x < w && y < h && M[i] && D[i] >= 3 && !busy[i] && (V[i] === n || (V[i] > n && same(sh, S[V[i]], 0.12))); })) continue;
        for (const [x, y, s] of cells) { const i = y * w + x; if (s > 0) sink(i, 0.3); else lift(i, 0.22); busy[i] = 5; }
      }
    }
  }

  // ---- crisp glints on the brightest spots of shiny parts ----
  if (big && shine) {
    const cand = [];
    for (let y = 4; y < h - 4; y++) for (let x = 4; x < w - 4; x++) {
      const i = y * w + x; if (!M[i] || D[i] < 4 || busy[i] || Lm[i] < 0.2 || Lm[i] > 0.86) continue;
      // inside one smooth patch (nothing drawn within two pixels)
      let ok = true; const o = i * 4;
      for (const j of [i - 2, i + 2, i - 2 * w, i + 2 * w, i - 2 * w - 2, i + 2 * w + 2, i - 1, i + 1, i - w, i + w]) { const p = j * 4; if (busy[j] || Math.abs(src[p] - src[o]) + Math.abs(src[p + 1] - src[o + 1]) + Math.abs(src[p + 2] - src[o + 2]) > 50) { ok = false; break; } }
      if (ok) cand.push([Lm[i] - (x + y) / (w + h) * 0.2, i]);
    }
    cand.sort((a, b) => b[0] - a[0]);
    let area = 0; for (let i = 0; i < N; i++) area += M[i];
    const picked = [], maxN = Math.min(4, 1 + (area / 2600) | 0);
    for (const [, i] of cand) {
      if (picked.length >= maxN) break;
      const x = i % w, y = (i / w) | 0;
      if (picked.some(j => Math.hypot(j % w - x, ((j / w) | 0) - y) < 24)) continue;
      let near = false;   // skip spots that already have a highlight
      for (let yy = y - 4; yy <= y + 4 && !near; yy++) for (let xx = x - 4; xx <= x + 4; xx++) if (Lm[yy * w + xx] > 0.9) { near = true; break; }
      if (!near) picked.push(i);
    }
    const ok = j => M[j] && D[j] >= 2 && !busy[j];
    for (const i of picked) {
      if (shine === 'crystal') {
        // a four-point sparkle: a white heart, white arms, softer tips
        put(i, 255, 255, 255);
        for (const j of [i - 1, i + 1, i - w, i + w]) if (ok(j)) lift(j, 0.75);
        for (const j of [i - 2 * w, i + 2 * w]) if (ok(j)) lift(j, 0.4);
      } else if (shine === 'wet') {
        // a 2x2 white bead and a single pixel further down
        for (const j of [i, i + 1, i + w, i + w + 1]) if (ok(j) || j === i) put(j, 255, 255, 255);
        const j = i + 4 * w + 4; if (ok(j)) lift(j, 0.7);
      } else {
        // gloss: a short slanted white streak
        for (const [dx, dy] of [[0, 0], [1, 0], [-1, 1], [2, -1]]) { const j = i + dy * w + dx; if (ok(j) || j === i) put(j, 250, 250, 246); }
      }
    }
  }

  // ---- a thin light along the top edges: the first pixel inside the outline, where the edge faces the light ----
  {
    // a blurred silhouette (box sums across, then down) for a smooth outward normal
    const r = Math.max(1, Math.round(2 * k)), Tb = new Float32Array(N), Mb = new Float32Array(N);
    for (let y = 0; y < h; y++) { let acc = 0; const o = y * w; for (let x = 0; x < w + r; x++) { if (x < w) acc += M[o + x]; if (x - 2 * r - 1 >= 0) acc -= M[o + x - 2 * r - 1]; if (x - r >= 0 && x - r < w) Tb[o + x - r] = acc; } }
    for (let x = 0; x < w; x++) { let acc = 0; for (let y = 0; y < h + r; y++) { if (y < h) acc += Tb[y * w + x]; if (y - 2 * r - 1 >= 0) acc -= Tb[(y - 2 * r - 1) * w + x]; if (y - r >= 0 && y - r < h) Mb[(y - r) * w + x] = acc; } }
    const amt = big ? 0.18 : 0.1;
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x; if (!M[i] || outl[i] || busy[i] || D[i] > 3) continue;
      // only the first pixel in from the outline (or the edge itself, where there's no dark outline)
      let edge = D[i] === 1; for (let t = 0; t < 4; t++) if (outl[i + N4[t]]) edge = true;
      if (!edge) continue;
      const nx = Mb[i - 1] - Mb[i + 1], ny = Mb[i - w] - Mb[i + w], n = Math.hypot(nx, ny); if (n < 0.05) continue;
      const f = (-nx * 0.62 - ny * 0.78) / n; if (f < 0.4) continue;
      if (Lm[i] > 0.9 || Lm[i] < 0.05) continue;
      lift(i, amt * (f > 0.7 ? 1 : 0.6) * (Lm[i] < 0.16 ? 0.7 : 1));
    }
  }
  g.putImageData(id, 0, 0);
  return c;
}
