'use strict';
/* =========================================================
   WILDBOUND — gfx.js
   Every pixel is drawn in code: tiles, buildings, people,
   creatures and icons. Shapes are rasterised, then snapped
   to their palette and outlined so they read as pixel art.
   ========================================================= */
function mkCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function hex2rgb(h) { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); const n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function rgb2hex(r, g, b) { return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1); }
function shade(hex, amt) {
  let [r, g, b] = hex2rgb(hex);
  if (amt < 0) { const k = 1 + amt; r *= k; g *= k; b = b * k + (1 - k) * 28; }
  else { r += (255 - r) * amt; g += (255 - g) * amt; b += (255 - b) * amt * 0.85; }
  return rgb2hex(clamp(Math.round(r), 0, 255), clamp(Math.round(g), 0, 255), clamp(Math.round(b), 0, 255));
}
function srand(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/* hard alpha, palette snap and a 1px selective outline */
function pixelize(c, pal, outline = true, oc = null) {
  const g = c.getContext('2d'), w = c.width, h = c.height;
  const id = g.getImageData(0, 0, w, h), d = id.data;
  const P = pal ? [...pal].map(hex2rgb) : null;
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] < 120) { d[i + 3] = 0; continue; }
    if (P) {
      let best = 0, bd = 1e12;
      for (let j = 0; j < P.length; j++) {
        const p = P[j], dr = d[i] - p[0], dg = d[i + 1] - p[1], db = d[i + 2] - p[2];
        const dd = dr * dr * 0.3 + dg * dg * 0.59 + db * db * 0.11;
        if (dd < bd) { bd = dd; best = j; }
      }
      d[i] = P[best][0]; d[i + 1] = P[best][1]; d[i + 2] = P[best][2];
    }
    d[i + 3] = 255;
  }
  if (outline) {
    const src = new Uint8ClampedArray(d);
    const ocr = oc ? hex2rgb(oc) : null;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4; if (src[i + 3]) continue;
      let n = -1, lum = 1e9;
      for (const [nx, ny] of [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]]) {
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        const j = (ny * w + nx) * 4;
        if (src[j + 3]) { const l = src[j] + src[j + 1] + src[j + 2]; if (l < lum) { lum = l; n = j; } }
      }
      if (n >= 0) {
        if (ocr) { d[i] = ocr[0]; d[i + 1] = ocr[1]; d[i + 2] = ocr[2]; }
        else { d[i] = src[n] * 0.26 | 0; d[i + 1] = src[n + 1] * 0.22 | 0; d[i + 2] = Math.min(255, src[n + 2] * 0.3 + 18) | 0; }
        d[i + 3] = 255;
      }
    }
  }
  g.putImageData(id, 0, 0);
  return c;
}
function flipH(c) { const o = mkCanvas(c.width, c.height), g = o.getContext('2d'); g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(c, 0, 0); return o; }
function tint(c, col) { const o = mkCanvas(c.width, c.height), g = o.getContext('2d'); g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height); return o; }

class Painter {
  constructor(size, scale = 1, h) { this.c = mkCanvas(size, h || size); this.g = this.c.getContext('2d'); this.g.scale(scale, scale); this.pal = new Set(); this.keep = new Set(); this.det = false; }
  f(c) { this.pal.add(c); this.g.fillStyle = c; }
  e(x, y, rx, ry, c, rot = 0) { this.f(c); const g = this.g; g.beginPath(); g.ellipse(x, y, Math.max(0.3, rx), Math.max(0.3, ry), rot, 0, Math.PI * 2); g.fill(); }
  ci(x, y, r, c) { this.e(x, y, r, r, c); }
  // whole-pixel rect: snapped to real pixels whatever the scale or flip, so 1px details never blur away
  r(x, y, w, h, c) {
    this.f(c);
    x = Math.round(x); y = Math.round(y); w = Math.max(1, Math.round(w)); h = Math.max(1, Math.round(h));
    const g = this.g, m = g.getTransform();
    if (m.a === 1 && m.d === 1 && !m.b && !m.c) { g.fillRect(x, y, w, h); return; }
    const a = m.transformPoint(new DOMPoint(x, y)), b = m.transformPoint(new DOMPoint(x + w, y + h));
    const X = Math.round(Math.min(a.x, b.x)), Y = Math.round(Math.min(a.y, b.y));
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillRect(X, Y, Math.max(1, Math.round(Math.abs(b.x - a.x))), Math.max(1, Math.round(Math.abs(b.y - a.y))));
    g.restore();
  }
  p(pts, c) { this.f(c); const g = this.g; g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.closePath(); g.fill(); }
  b(x, y, rx, ry, c, rot = 0) {
    this.e(x, y, rx, ry, shade(c, -0.28), rot);
    this.e(x - rx * 0.08, y - ry * 0.12, rx * 0.88, ry * 0.86, c, rot);
    this.e(x - rx * 0.34, y - ry * 0.42, rx * 0.34, ry * 0.26, shade(c, 0.24), rot);
  }
  // det: layered eyes (rim, iris, pupil, two catchlights) for Wildlings drawn at 64px or more;
  // keep: iris colours the lighting pass leaves flat so eyes stay crisp
  eye(x, y, r = 2, col = '#1c1418') {
    if (!this.det) { this.e(x, y, r * 0.8, r, col); this.r(x - r * 0.5, y - r * 0.75, Math.max(1, r * 0.5), Math.max(1, r * 0.5), '#ffffff'); return; }
    // at battle size eyes are drawn a little larger, with an iris, a pupil and two catchlights
    r *= 1.18;
    const iris = col === '#1c1418' ? '#6e4c34' : shade(col, 0.5); this.keep.add(iris);
    this.e(x, y, r * 0.84, r * 1.04, '#140e12');
    this.e(x + r * 0.06, y + r * 0.14, r * 0.58, r * 0.76, iris);
    this.e(x + r * 0.1, y + r * 0.2, r * 0.3, r * 0.42, '#06040a');
    this.r(x - r * 0.55, y - r * 0.8, Math.max(1, r * 0.5), Math.max(1, r * 0.5), '#ffffff');
    this.r(x + r * 0.28, y + r * 0.42, 0.8, 0.8, '#d8e4ff');
  }
  ln(pts, w, c) { this.pal.add(c); const g = this.g; g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.stroke(); }
  /* mystical helpers */
  star(x, y, r, c) { const k = r * 0.32; this.p([x, y - r, x + k, y - k, x + r, y, x + k, y + k, x, y + r, x - k, y + k, x - r, y, x - k, y - k], c); }
  gem(x, y, r, c) { this.p([x, y - r, x + r * 0.7, y, x, y + r, x - r * 0.7, y], c); this.p([x, y - r, x + r * 0.7, y, x, y - r * 0.1], shade(c, 0.45)); }
  glowEye(x, y, r, c) {
    if (!this.det) { this.e(x, y, r * 0.9, r * 1.05, shade(c, -0.35)); this.e(x, y, r * 0.65, r * 0.8, c); this.r(x - r * 0.45, y - r * 0.6, 1, 1, '#ffffff'); return; }
    const core = shade(c, 0.5); this.keep.add(c); this.keep.add(core);
    this.e(x, y, r * 0.94, r * 1.1, shade(c, -0.66));
    this.e(x + r * 0.04, y + r * 0.08, r * 0.68, r * 0.84, c);
    this.e(x - r * 0.16, y - r * 0.14, r * 0.3, r * 0.34, core);
    this.e(x + r * 0.14, y + r * 0.2, r * 0.17, r * 0.56, shade(c, -0.6));
    this.r(x - r * 0.5, y - r * 0.66, 1, 1, '#ffffff');
    this.r(x + r * 0.32, y + r * 0.46, 0.8, 0.8, core);
  }
  ring(x, y, r, w, c) { this.pal.add(c); const g = this.g; g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke(); }
  wisp(x, y, len, ang, c) {
    const tx = x + Math.cos(ang) * len, ty = y + Math.sin(ang) * len, w = len * 0.32, nx = -Math.sin(ang) * w, ny = Math.cos(ang) * w;
    this.p([x + nx, y + ny, (x + tx) / 2 + nx * 0.6, (y + ty) / 2 + ny * 0.6, tx, ty, (x + tx) / 2 - nx * 0.6, (y + ty) / 2 - ny * 0.6, x - nx, y - ny], c);
    this.e(x, y, w, w, c);
  }
  done(outline = true, oc) { return pixelize(this.c, this.pal, outline, oc); }
}
const OPAL = ['#8ae8ff', '#c0a8ff', '#ff9ad8', '#a8ffc8', '#fff0a0'];

/* soft dithered glow around a mystical Wildling */
// a touch of the Wildling's element over its glow: Blaze embers, Frost glints, Volt crackle, Spirit wisps, Apex amber motes
const AURA_FX = { Blaze: ['#ffd060', '#ff7a28'], Frost: ['#f0fbff', '#9ad8ff'], Volt: ['#fff27a', '#ffb020'], Spirit: ['#e8dcff', '#a890f0'], Apex: ['#ffe6a0', '#e8a040'], Gloom: ['#e0f2ff', '#5aa0ff'] };
function addAura(c, col, R, kind) {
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
  const A = hex2rgb(col), B = hex2rgb(shade(col, 0.55));
  for (let i = 0; i < N; i++) {
    const k = dist[i]; if (k === 0 || k === 255) continue;
    const x = i % w, y = (i / w) | 0;
    const on = k === 1 ? ((x + y) & 1) === 0 || ((x * 3 + y) % 5 === 0) : k === 2 ? ((x + y) % 4 === 0) : ((x % 4 === 0) && (y % 4 === 2));
    if (!on) continue;
    const C2 = k === 1 ? A : B, o = i * 4;
    d[o] = C2[0]; d[o + 1] = C2[1]; d[o + 2] = C2[2]; d[o + 3] = 255;
  }
  if (kind && AURA_FX[kind] && R >= 3) {
    const c1 = hex2rgb(AURA_FX[kind][0]), c2 = hex2rgb(AURA_FX[kind][1]);
    const set = (x, y, C) => { if (x < 0 || y < 0 || x >= w || y >= h) return; const j = y * w + x; if (!dist[j]) return; const o = j * 4; d[o] = C[0]; d[o + 1] = C[1]; d[o + 2] = C[2]; d[o + 3] = 255; };
    for (let i = 0; i < N; i++) {
      if (dist[i] !== R) continue;
      const x = i % w, y = (i / w) | 0; if ((x * 7 + y * 13) % 29) continue;
      if (kind === 'Blaze') { if (y > h * 0.7) continue; set(x, y - 2, c1); set(x + 1, y - 4, c2); }
      else if (kind === 'Frost') { set(x, y, c1); set(x - 1, y, c2); set(x + 1, y, c2); set(x, y - 1, c2); set(x, y + 1, c2); }
      else if (kind === 'Volt') { set(x, y, c1); set(x + 1, y - 1, c1); set(x + 2, y, c2); set(x + 3, y - 1, c1); }
      else { set(x, y, c1); set(x, y - 1, c1); set(x + 1, y - 2, c2); set(x + 1, y - 3, c2); }
    }
  }
  g.putImageData(id, 0, 0);
  return c;
}

/* ---------- handheld-style finish for Wildlings and trainer portraits ----------
   After the shapes are snapped to their palette: every body part is shaded as a
   rounded form lit from the top left (four tones), parts get a thin dark contour
   where they meet, and the silhouette gets a coloured outline that is lighter on
   the lit side, the way hand-pixelled handheld sprites are drawn. */
const LIGHT = (() => { const v = [-0.5, -0.62, 0.6], n = Math.hypot(...v); return v.map(a => a / n); })();
function rgbHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
  let h = 0, s = 0;
  if (mx !== mn) { const d = mx - mn; s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); h = 60 * (mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4); }
  return [h, s, l];
}
/* ---------- covering texture ----------
   Every art family without a hand-detailed version names its covering in COVER (below).
   Once the light bands are known, the big flat parts of the body get a texture drawn in their
   own shadow tones: fur gets strand marks and jagged tufts along its outline, scales a lattice
   of small arcs, feathers rows of scallops, shells segment grooves, slick skin a specular glint,
   and plants leaf veins or bark grain. Small parts (eyes, noses, mouths), near-black and
   near-white colours, and the pixel next to any edge or seam are left clean. */
const hsh = (a, b) => (Math.imul(a + 7919, 73856093) ^ Math.imul(b + 104729, 19349663)) >>> 0;
function makeTexture(opt, w, h, col, info, dist, band) {
  const cover = opt.cover, N = w * h, flip = !!opt.flip;
  // label the same-coloured parts and measure them
  const reg = new Int32Array(N).fill(-1), R = [], st = [];
  for (let s = 0; s < N; s++) {
    if (col[s] < 0 || reg[s] >= 0) continue;
    const id = R.length, k = col[s]; let a = 0, sx = 0, sy = 0, sxx = 0, syy = 0, sxy = 0, x0 = w, x1 = 0, y0 = h, y1 = 0;
    reg[s] = id; st.push(s);
    while (st.length) {
      const i = st.pop(), x = i % w, y = (i / w) | 0;
      a++; sx += x; sy += y; sxx += x * x; syy += y * y; sxy += x * y;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      for (const j of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) if (j >= 0 && j < N && reg[j] < 0 && col[j] === k) { reg[j] = id; st.push(j); }
    }
    const cx = sx / a, cy = sy / a;
    R.push({ a, k, cx, cy, x0, x1, y0, y1, th: 0.5 * Math.atan2(2 * (sxy / a - cx * cy), (sxx / a - cx * cx) - (syy / a - cy * cy)) });
  }
  const amin = N * 0.007, keep = opt.keepK, HSL = r => info.get(r.k).hsl;
  const flat = r => { const L = HSL(r)[2]; return r.a >= amin && L >= 0.14 && L <= 0.86 && !(keep && keep.has(r.k)); };
  // the main covering is the biggest flat part; parts of a clearly different hue (beaks, shells, gems) stay clean
  let dom = null; for (const r of R) if (flat(r) && (!dom || r.a > dom.a)) dom = r;
  const kin = r => {
    if (!dom || cover === 'slick') return true;
    const A = HSL(r), B = HSL(dom); if (A[1] < 0.2 || B[1] < 0.2) return true;
    let d = Math.abs(A[0] - B[0]); if (d > 180) d = 360 - d; return d <= 50;
  };
  const ok = R.map(r => {
    if (!flat(r)) return 0;
    if (cover !== 'plant') return kin(r) ? 1 : 0;
    const [H, Sa, L] = HSL(r);
    return H >= 70 && H <= 170 && Sa >= 0.18 ? 2 : H >= 10 && H <= 50 && Sa >= 0.15 && L <= 0.62 ? 3 : 0;
  });
  // slick skin: one glint at the most lit spot of each big part, and a smaller dot below it
  const glint = new Map();
  if (cover === 'slick') R.forEach((r, id) => {
    if (!ok[id] || r.a < amin * 1.5) return;
    let best = -1, bv = 1e9;
    for (let y = r.y0; y <= r.y1; y++) for (let x = r.x0; x <= r.x1; x++) { const i = y * w + x; if (reg[i] === id && band[i] === 3 && dist[i] >= 1.5 && x + y * 1.2 < bv) { bv = x + y * 1.2; best = i; } }
    if (best < 0) return;
    const put = (j, v) => { if (j >= 0 && j < N && reg[j] === id) glint.set(j, v); };
    put(best, 0.62); put(best + 1, 0.42); put(best + w, 0.42); put(best + 2 * w + 3, 0.34);
  });
  const furHead = (X, y) => { if (X < 0 || y < 0) return false; const cx = (X / 5) | 0, cy = (y / 4) | 0, r = hsh(cx, cy); return X === cx * 5 + r % 5 && y === cy * 4 + (r >>> 5) % 4; };
  const mark = (i, x, y, amt) => {
    const id = reg[i], kind = ok[id]; if (!kind || dist[i] < 1.5) return amt;
    const X = flip ? w - 1 - x : x, b = band[i], r = R[id];
    if (cover === 'fur') return b >= 1 && (furHead(X, y) || furHead(X - 1, y - 1)) ? amt - 0.13 : amt;
    if (cover === 'scales') {
      const row = (y / 3) | 0, u = (X + (row & 1) * 3) % 6, v = y % 3;
      if ((v === 1 && u === 0) || (v === 0 && (u === 1 || u === 5))) return amt - 0.13;
      return v === 0 && u === 0 && b >= 2 ? amt + 0.1 : amt;
    }
    if (cover === 'feathers') {
      const row = (y / 4) | 0, u = (X + (row & 1) * 3) % 6, v = y % 4;
      return (v === 2 && (u === 4 || u === 2)) || (v === 3 && (u === 5 || u === 0 || u === 1)) ? amt - 0.13 : amt;
    }
    if (cover === 'shell') {
      const wide = r.x1 - r.x0 > (r.y1 - r.y0) * 1.15;
      const groove = (gx, gy) => {
        if (wide) { const t = (gy - r.cy) / Math.max(2, (r.y1 - r.y0) / 2); return (gx - r.x0 + 3 + Math.round(t * t * 1.5)) % 6 === 0; }
        const t = (gx - r.cx) / Math.max(2, (r.x1 - r.x0) / 2); return (gy - r.y0 + 3 + Math.round(t * t * 1.5)) % 6 === 0;
      };
      if (groove(x, y)) return amt - 0.2;
      return (wide ? groove(x - 1, y) : groove(x, y - 1)) ? amt + 0.1 : amt;
    }
    if (cover === 'slick') return glint.has(i) ? glint.get(i) : amt;
    if (cover === 'plant') {
      if (kind === 3) { const xs = x + (((y / 3) | 0) % 3 === 1 ? 1 : 0); return xs % 5 === 0 && hsh((xs / 5) | 0, (y / 6) | 0) % 3 ? amt - 0.13 : amt; }
      const c = Math.cos(r.th), s = Math.sin(r.th), u = (x - r.cx) * c + (y - r.cy) * s, v = -(x - r.cx) * s + (y - r.cy) * c;
      if (Math.abs(v) < 0.5) return amt + 0.12;
      return Math.abs(v) >= 1.5 && (((u - Math.abs(v) * 0.8) % 5) + 5) % 5 < 1 ? amt - 0.13 : amt;
    }
    return amt;
  };
  // fur: little swept tufts breaking the top and side edges of the outline
  const tufts = cover !== 'fur' ? null : (out) => {
    const add = [];
    for (let y = 1; y < h * 0.84; y++) for (let x = 1; x < w - 1; x++) {
      const t = y * w + x; if (col[t] >= 0) continue;
      const X = flip ? w - 1 - x : x; if ((X + 3 * y) % 7) continue;
      let b = -1, n = 0;
      for (const j of [t - 1, t + 1, t + w, t - w]) if (j >= 0 && j < N && col[j] >= 0) { n++; b = j; }
      if (n !== 1 || b === t - w || !ok[reg[b]] || dist[b] > 1) continue;
      const d = t - b, o = t + d; if (o < 0 || o >= N || col[o] >= 0) continue;
      add.push([t, b]);
      if (hsh(x, y) & 1) { const t2 = o + (d === -w ? (flip ? -1 : 1) : w); if (t2 >= 0 && t2 < N && col[t2] < 0) add.push([t2, b]); }
    }
    for (const [t, b] of add) { col[t] = col[b]; out.set(out.subarray(b * 4, b * 4 + 4), t * 4); }
  };
  return { mark, tufts };
}
function finishSprite(c, D, opt) {
  const g = c.getContext('2d'), w = c.width, h = c.height, id = g.getImageData(0, 0, w, h), d = id.data, N = w * h;
  const col = new Int32Array(N).fill(-1), info = new Map();
  for (let i = 0; i < N; i++) if (d[i * 4 + 3]) {
    const k = (d[i * 4] << 16) | (d[i * 4 + 1] << 8) | d[i * 4 + 2]; col[i] = k;
    if (!info.has(k)) { const hx = '#' + k.toString(16).padStart(6, '0'); info.set(k, { hsl: rgbHsl(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]), hex: hx, tone: {} }); }
  }
  // two neighbouring colours belong to different parts if they differ in lightness, hue or saturation
  const differ = (a, b) => {
    if (a === b) return false;
    const A = info.get(a).hsl, B = info.get(b).hsl;
    if (Math.abs(A[2] - B[2]) > 0.24) return true;
    if (A[1] > 0.15 && B[1] > 0.15) { let dh = Math.abs(A[0] - B[0]); if (dh > 180) dh = 360 - dh; if (dh > 22) return true; }
    return Math.abs(A[1] - B[1]) > 0.38;
  };
  const dist = new Float32Array(N).fill(1e6), seam = new Int32Array(N).fill(-1);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x; if (col[i] < 0) continue;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy, j = ny * w + nx;
      if (nx < 0 || ny < 0 || nx >= w || ny >= h || col[j] < 0) dist[i] = 0.5;
      else if (differ(col[i], col[j])) { dist[i] = 0.5; if (seam[i] < 0) seam[i] = col[j]; }
    }
  }
  // chamfer distance to the nearest edge or seam
  const S2 = 1.414;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x; if (col[i] < 0) continue; let v = dist[i];
    if (x > 0 && col[i - 1] >= 0) v = Math.min(v, dist[i - 1] + 1);
    if (y > 0) { if (col[i - w] >= 0) v = Math.min(v, dist[i - w] + 1); if (x > 0 && col[i - w - 1] >= 0) v = Math.min(v, dist[i - w - 1] + S2); if (x < w - 1 && col[i - w + 1] >= 0) v = Math.min(v, dist[i - w + 1] + S2); }
    dist[i] = v;
  }
  for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) {
    const i = y * w + x; if (col[i] < 0) continue; let v = dist[i];
    if (x < w - 1 && col[i + 1] >= 0) v = Math.min(v, dist[i + 1] + 1);
    if (y < h - 1) { if (col[i + w] >= 0) v = Math.min(v, dist[i + w] + 1); if (x < w - 1 && col[i + w + 1] >= 0) v = Math.min(v, dist[i + w + 1] + S2); if (x > 0 && col[i + w - 1] >= 0) v = Math.min(v, dist[i + w - 1] + S2); }
    dist[i] = v;
  }
  let H = new Float32Array(N);
  for (let i = 0; i < N; i++) if (col[i] >= 0) { const t = Math.min(dist[i], D) / D; H[i] = Math.sqrt(1 - (1 - t) * (1 - t)); }
  // soften the height field so the light bands follow clean curves instead of stair-steps
  for (let pass = 0; pass < 2; pass++) {
    const B = new Float32Array(N);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x; if (col[i] < 0) continue; let s = 0, n = 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const xx = x + dx, yy = y + dy; s += (xx < 0 || yy < 0 || xx >= w || yy >= h) ? 0 : H[yy * w + xx]; n++; }
      B[i] = Math.min(H[i], s / n + 0.08);
    }
    H = B;
  }
  const at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h) ? 0 : H[y * w + x];
  const tone = (k, amt) => { const T = info.get(k).tone; return T[amt] || (T[amt] = hex2rgb(shade(info.get(k).hex, amt))); };
  // light level per pixel: 0 deep shadow, 1 shadow, 2 base, 3 highlight (lam keeps the exact amount)
  const band = new Int8Array(N).fill(-1), lamA = new Float32Array(N);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x; if (col[i] < 0) continue;
    let nx = -(at(x + 1, y) - at(x - 1, y)) * D * 0.5, ny = -(at(x, y + 1) - at(x, y - 1)) * D * 0.5, nz = 1;
    const n = Math.hypot(nx, ny, nz);
    const lam = (nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2]) / n;
    lamA[i] = lam;
    band[i] = lam > 0.84 ? 3 : lam > 0.4 ? 2 : lam > -0.05 ? 1 : 0;
  }
  // tidy: a pixel whose band no same-coloured neighbour shares takes the most common neighbouring band
  const tidy = new Int8Array(band);
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x; if (band[i] < 0) continue;
    const cnt = [0, 0, 0, 0]; let same = 0, any = 0;
    for (const j of [i - 1, i + 1, i - w, i + w]) if (col[j] === col[i]) { any++; cnt[band[j]]++; if (band[j] === band[i]) same++; }
    if (any >= 2 && !same) tidy[i] = cnt.indexOf(Math.max(...cnt));
  }
  const AMT = [-0.26, -0.13, 0, 0.14], big = D >= 4;
  const KP = opt && opt.keep && opt.keep.size ? new Set([...opt.keep].map(hx => parseInt(hx.slice(1), 16))) : null;
  const T = opt && opt.cover && opt.cover !== 'none' && opt.cover !== 'spirit' ? makeTexture({ ...opt, keepK: KP }, w, h, col, info, dist, tidy) : null;
  const out = new Uint8ClampedArray(d);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, k = col[i]; if (k < 0) continue;
    const L = info.get(k).hsl[2]; if (L > 0.93 || L < 0.1) continue;
    if (KP && KP.has(k)) continue;
    let amt = AMT[tidy[i]];
    // on big sprites, the very brightest spots get a fifth, glossier tone
    if (big && tidy[i] === 3 && lamA[i] > 0.965 && dist[i] >= 2) amt = 0.24;
    // a contour on the darker side of a seam between two parts
    if (seam[i] >= 0 && L <= info.get(seam[i]).hsl[2] + 0.02) amt = Math.min(amt, 0) - 0.18;
    if (T) amt = T.mark(i, x, y, amt);
    // rim light: on big sprites a thin lighter edge runs down the shadowed right-hand side, lifting the
    // creature off the background the way a second light behind it would
    if (big && (x === w - 1 || col[i + 1] < 0) && tidy[i] <= 2 && !(KP && KP.has(k))) amt = Math.max(amt, 0) + 0.11;
    if (!amt) continue;
    const t = tone(k, Math.round(amt * 100) / 100), o = i * 4;
    out[o] = t[0]; out[o + 1] = t[1]; out[o + 2] = t[2];
  }
  if (T && T.tufts) T.tufts(out);
  // coloured outline: lighter on the lit (top/left) side, darker on the shadow side
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x; if (col[i] >= 0) continue;
    let best = -1, lit = false, lum = 1e9;
    for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
      const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
      const j = ny * w + nx; if (col[j] < 0) continue;
      const l = info.get(col[j]).hsl[2]; if (l < lum) { lum = l; best = j; lit = dx > 0 || dy > 0; }
    }
    if (best < 0) continue;
    const t = tone(col[best], lit ? -0.62 : -0.76), o = i * 4;
    out[o] = t[0]; out[o + 1] = t[1]; out[o + 2] = Math.min(255, t[2] + 10); out[o + 3] = 255;
  }
  id.data.set(out); g.putImageData(id, 0, 0);
  return c;
}

/* =========================================================
   CREATURES — each line has one function, stage 0/1/2.
   64x64 canvas, facing left, feet near y=60.
   ========================================================= */
const ART = {};
ART.koala = (p, s) => {
  const fu = '#97a1ad', fd = '#6c7685', lt = '#e2e6ec', ear = '#f6f3f0', no = '#3a333d', lf = '#6dae58', ld = '#47853b', bk = '#8a6646', bl = '#b08a60';
  if (s === 0) {
    p.b(23, 58, 5, 3, fd); p.b(42, 58, 5, 3, fd);
    p.b(34, 47, 14, 12, fu); p.e(31, 50, 8, 8, lt);
    p.b(17, 21, 8, 8, fu); p.e(17, 22, 5, 5, ear); p.b(44, 20, 8, 8, fu); p.e(44, 21, 5, 5, ear);
    p.b(30, 31, 14, 12, fu);
    p.e(38, 36, 3, 2, '#e8b6bc');
    p.eye(22, 29, 2); p.eye(35, 28.5, 2);
    p.e(27, 35, 4.5, 5.5, no); p.e(25.5, 32.5, 1.5, 1.2, '#6a6272');
    p.e(14, 44, 3.5, 7, lf, -0.7); p.ln([11, 49, 17, 40], 1, ld);
    p.b(20, 47, 4.5, 5, fu);
  } else if (s === 1) {
    p.b(24, 57, 6, 5, fd); p.b(45, 57, 6, 5, fd);
    p.b(47, 45, 5, 9, fd);
    p.b(35, 42, 16, 16, fu); p.e(30, 46, 9, 11, lt);
    p.p([40, 27, 52, 32, 55, 47, 47, 53, 43, 40], bk); p.ln([45, 33, 49, 46], 1, bl); p.ln([50, 35, 53, 46], 1, bl);
    p.b(15, 13, 9, 9, fu); p.e(15, 14, 6, 6, ear); p.b(45, 12, 9, 9, fu); p.e(45, 13, 6, 6, ear);
    p.e(31, 7, 3, 6, lf, -0.4); p.e(37, 8, 3, 6, ld, 0.5);
    p.b(30, 22, 15, 13, fu);
    p.eye(21, 20, 2.2); p.eye(35, 19, 2.2);
    p.e(26, 27, 5, 6, no); p.e(24.5, 24, 1.6, 1.3, '#6a6272');
    p.b(17, 44, 5, 9, fu); p.r(12, 51, 2, 2, '#efe6d6'); p.r(15, 52, 2, 2, '#efe6d6');
  } else {
    // Eucalorn: an upright forest guardian. Gum-tree antlers, bark armour, a branch staff
    // gripped in curved climbing claws, roots in the ground and a haze of eucalyptus oil.
    const hz = '#a8d4f8', hz2 = '#d4ecff', gn = '#ffe890', gb = '#ff9aa8', cl = '#f2ead8', vein = '#d8b088', eye = '#9affb0';
    // blue eucalyptus haze drifting low around its feet (its glow is the rest of the mist)
    p.wisp(6, 61, 7, -0.1, hz); p.wisp(58, 61, 7, 3.2, hz);
    for (const [x, y] of [[4, 50], [60, 48]]) p.ci(x, y, 1.1, hz2);
    // roots spreading from its feet into the ground
    for (const L of [[24, 60, 17, 63, 10, 62], [26, 61, 28, 64], [44, 60, 51, 63, 57, 62], [42, 61, 40, 64]]) p.ln(L, 1.6, bk);
    // the gum-branch staff
    p.ln([11, 63, 12, 38, 10, 18, 12, 6], 2.8, bk); p.ln([10, 18, 6, 12], 1.6, bk); p.ln([12, 30, 11, 30], 1, vein);
    p.e(5, 11, 2.8, 1.5, lf, -0.6); p.e(13, 5, 2.8, 1.5, ld, 0.4); p.e(8, 8, 2.4, 1.3, lf, -0.2); p.ci(11, 4, 1.4, gn);
    // legs and big feet
    p.b(26, 56, 7.5, 6.5, fd); p.b(43, 56, 7.5, 6.5, fd);
    for (const x of [20, 23, 26]) p.p([x, 60, x - 1.5, 63, x + 1, 61], cl);
    // far arm resting, claws out
    p.b(51, 43, 5, 10, fd); for (const x of [48, 51]) p.p([x, 51, x - 1, 55, x + 1.5, 52], cl);
    // broad, upright body
    p.b(35, 40, 16, 17, fu); p.e(31, 44, 9, 12, lt);
    // bark armour plates on both shoulders, with grain lines
    p.p([18, 29, 28, 25, 33, 31, 24, 37, 17, 35], bk); p.p([40, 26, 52, 28, 55, 37, 46, 38], bk);
    p.ln([20, 31, 28, 28], 1, vein); p.ln([21, 34, 27, 32], 1, vein); p.ln([43, 29, 52, 31], 1, vein); p.ln([45, 34, 53, 35], 1, vein);
    // ears
    p.b(16, 17, 7, 7, fu); p.e(16, 18, 4.5, 4.5, ear); p.b(46, 16, 7, 7, fu); p.e(46, 17, 4.5, 4.5, ear);
    // gum-tree antlers with leaves and glowing gumnut blossoms
    p.ln([26, 15, 23, 8, 18, 3], 3, bk); p.ln([23, 8, 26, 2], 2, bk); p.ln([18, 3, 13, 4], 1.6, bk); p.ln([20, 5, 18, 0], 1.4, bk);
    p.ln([35, 14, 40, 7, 47, 3], 3, bk); p.ln([40, 7, 38, 1], 2, bk); p.ln([47, 3, 53, 5], 1.6, bk); p.ln([44, 4, 46, 0], 1.4, bk);
    for (const [x, y, a, c] of [[12, 3, -0.3, lf], [27, 1.5, 0.5, ld], [16, 0.5, 0.2, lf], [54, 5, 0.4, lf], [37, 1, -0.5, ld], [22, 6, -0.2, lf]]) p.e(x, y, 2.6, 1.4, c, a);
    for (const [x, y, c] of [[18, 3, gn], [25, 4, gb], [41, 4, gn], [52, 3, gb], [35, 7, gn]]) p.ci(x, y, 1.4, c);
    // a little robin perched on the right antler
    p.e(48, 1.6, 2.2, 1.6, '#e8603a'); p.ci(46, 1, 1.2, '#3a3438'); p.r(44, 1, 1, 1, '#f0c040'); p.ln([50, 2, 52, 1], 1, '#3a3438');
    // head with a serious, sleepy-but-wise face
    p.b(30, 24, 13, 11.5, fu);
    p.glowEye(22, 22, 2.3, eye); p.glowEye(36, 21, 2.3, eye);
    p.r(19, 19, 7, 2.5, fu); p.r(33, 18, 7, 2.5, fu);
    p.ln([19, 21.4, 25.5, 21.6], 1, '#3a404c'); p.ln([33, 20.4, 39.5, 20.6], 1, '#3a404c');
    p.ln([18, 18, 25, 19.5], 1.6, fd); p.ln([33, 18.5, 40, 17], 1.6, fd);
    p.e(28, 28, 5.5, 6.5, no); p.e(26.5, 25, 1.8, 1.4, '#6a6272');
    p.ln([25, 35.5, 31, 35.5], 1, '#4a3a40');
    // near arm reaching across to grip the staff, bark-armoured forearm, big curved climbing claws
    p.ln([26, 33, 19, 36, 14, 33], 5, fu);
    p.p([16, 31, 23, 32, 22, 37, 16, 37], bk); p.ln([17, 33, 22, 34], 1, vein);
    p.b(13, 33, 3.6, 3.6, fu);
    for (const y of [30, 33, 36]) p.p([10, y, 7, y + 1.5, 9, y + 3, 10.5, y + 1.5], cl);
    // floating gum leaves
    for (const [x, y, a] of [[4, 28, 0.6], [59, 18, -0.5], [57, 30, 0.9], [3, 20, -0.4]]) p.e(x, y, 2.4, 1.2, lf, a);
  }
};
ART.frill = (p, s) => {
  const sk = '#d89048', sd = '#a86a30', be = '#f2d08c', fr = '#e2503a', fo = '#f28a36', fy = '#f8d24a', dk = '#4a2a1e';
  if (s === 0) {
    p.p([37, 51, 52, 48, 61, 41, 63, 44, 55, 55, 40, 58], sd);
    p.b(39, 55, 4, 5, sd); p.e(37, 60, 5, 2, sd);
    p.e(30, 32, 10, 8.5, fr); p.e(30, 32, 7, 5.5, fo); p.ci(25, 27, 1.3, fy); p.ci(35, 27, 1.3, fy); p.ci(37, 34, 1.3, fy);
    p.b(34, 46, 8, 11, sk, -0.25); p.e(31, 48, 4, 7, be, -0.25);
    p.b(29, 56, 3.5, 5, sk); p.e(26, 60, 5, 2, sk);
    p.b(24, 30, 8, 6.5, sk); p.b(16, 32, 6, 4, sk);
    p.ln([11, 34, 19, 35], 1, dk); p.eye(23, 28, 2);
    p.ln([30, 42, 25, 47, 21, 46], 2.2, sk);
  } else if (s === 1) {
    p.p([38, 49, 54, 44, 60, 34, 63, 37, 59, 51, 42, 58], sd);
    p.e(61, 31, 3, 5, fo); p.e(61, 32, 1.5, 3, fy);
    p.b(40, 55, 4.5, 6, sd); p.e(38, 60, 6, 2, sd);
    p.e(31, 23, 15, 13, fr); p.e(31, 23, 11, 9, fo);
    for (let a = 0; a < 7; a++) { const an = -Math.PI * 0.95 + a * 0.45; p.ln([31, 24, 31 + Math.cos(an) * 14, 24 + Math.sin(an) * 12], 1, '#b83a2a'); }
    p.ci(20, 15, 1.6, fy); p.ci(31, 11, 1.6, fy); p.ci(42, 15, 1.6, fy); p.ci(45, 26, 1.6, fy);
    p.b(34, 44, 9, 13, sk, -0.2); p.e(31, 46, 5, 9, be, -0.2);
    p.b(29, 56, 4, 5.5, sk); p.e(26, 60, 6, 2, sk);
    p.b(24, 25, 8.5, 7, sk); p.b(15, 27, 6.5, 4.5, sk);
    p.ln([9, 29, 19, 30], 1, dk); p.eye(22, 23, 2.2);
    p.ln([30, 38, 22, 42, 19, 39], 2.6, sk);
  } else {
    const s1 = '#9ae8ff', s2 = '#e8fbff';
    p.p([38, 47, 55, 44, 62, 32, 64, 36, 60, 52, 42, 58], sd);
    p.wisp(61, 31, 10, -1.7, s1); p.e(61, 31, 1.8, 2.6, s2);
    p.b(42, 55, 6, 7, sd); p.e(40, 61, 7, 2, sd);
    for (let a = 0; a < 9; a++) { const an = -Math.PI * 1.02 + a * 0.4; p.wisp(31 + Math.cos(an) * 21, 22 + Math.sin(an) * 16, 8, an, a % 2 ? s1 : s2); }
    p.e(31, 22, 24, 19, fy); p.e(31, 22, 20, 15.5, fo); p.e(31, 22, 14, 11, '#d8406a');
    for (let a = 0; a < 9; a++) { const an = -Math.PI + a * 0.39; p.ln([31, 22, 31 + Math.cos(an) * 23, 22 + Math.sin(an) * 18], 1.2, '#8a2a6a'); }
    for (let a = 0; a < 5; a++) { const an = -Math.PI * 0.9 + a * 0.45; p.star(31 + Math.cos(an) * 17, 22 + Math.sin(an) * 13, 2, '#fff6c0'); }
    p.b(34, 42, 11, 15, sk, -0.15); p.e(30, 44, 6, 10, be, -0.15);
    p.star(31, 42, 3.6, '#fff0a0');
    p.b(29, 56, 5, 6, sk); p.e(26, 61, 7, 2, sk);
    p.b(24, 23, 9, 7.5, sk); p.b(14, 25, 7, 5, sk);
    p.ln([7, 27, 19, 28], 1.2, dk); p.p([8, 27, 10, 25, 11, 27], '#ffffff');
    p.glowEye(22, 20.5, 2.5, '#fff0a0'); p.ln([18, 17, 26, 18], 1.4, sd);
    p.b(19, 37, 4, 5, sk); p.ln([22, 35, 14, 40, 12, 36], 3, sk);
    p.p([10, 33, 9, 30, 12, 32], '#f6ecd8'); p.p([13, 32, 13, 29, 15, 32], '#f6ecd8');
  }
};
ART.platy = (p, s) => {
  const fu = '#8c5a38', fd = '#64402a', fl = '#b47e56', bi = '#4c5666', bl = '#76829a', ft = '#59606e', wa = '#5ab8ec', wl = '#bfeaff', ve = '#a45ec4';
  if (s === 0) {
    p.b(50, 50, 10, 5.5, fd, 0.15); p.ln([44, 49, 57, 51], 1, fu); p.ln([46, 52, 56, 53.5], 1, fu);
    p.e(42, 58, 4.5, 2.5, ft);
    p.b(33, 48, 15, 10, fu); p.e(31, 53, 12, 4, fl);
    p.e(24, 58, 4.5, 2.5, ft);
    p.b(20, 44, 8.5, 7.5, fu);
    p.b(10, 47, 8, 4.2, bi); p.e(7, 45.5, 3, 1, bl); p.r(5, 45, 1, 1, '#2a2e38');
    p.eye(19, 41, 1.8);
  } else if (s === 1) {
    p.b(52, 46, 11, 6, fd, 0.3); p.ln([45, 44, 59, 49], 1, fu); p.ln([46, 48, 58, 52], 1, fu);
    p.e(44, 58, 5.5, 3, ft);
    p.p([24, 34, 33, 24, 43, 28, 47, 35], wa); p.p([28, 33, 33, 27, 38, 30, 40, 34], wl);
    p.b(34, 45, 17, 12, fu); p.e(32, 51, 14, 5, fl);
    p.e(24, 58, 5.5, 3, ft);
    p.b(18, 39, 9.5, 8, fu);
    p.b(8, 43, 9, 4.8, bi); p.e(5, 41.5, 3.5, 1.2, bl); p.r(2, 41, 1, 1, '#2a2e38');
    p.eye(17, 36, 2);
    p.ci(6, 30, 1.8, wa); p.ci(11, 26, 1.3, wa); p.ci(57, 34, 1.5, wa);
  } else {
    // Torrentypus: a river serpent-knight surging out of a wave. Electro-sense bill blade,
    // glowing venom spurs, a streaming water mane and bioluminescent spots.
    const bio = '#8af8ff', tl = '#2a6a68', tld = '#1e4c4a', br = '#7a5234', brl = '#a8784c', vg = '#d070ff', vgl = '#f4c8ff', vd = '#b050e8';
    const blade = '#3aa8d0', bladeL = '#9af4ff', circ = '#f0ffff';
    // the curling wave it bursts out of
    p.p([26, 64, 30, 54, 40, 48, 52, 45, 62, 49, 64, 56, 64, 64], wa);
    p.p([52, 45, 60, 44, 63, 49, 58, 50], wl); p.ln([30, 54, 40, 48, 52, 45], 1.6, wl);
    for (const [x0, x1, y] of [[34, 44, 58], [46, 58, 55], [40, 52, 61]]) p.ln([x0, y, x1, y], 1, wl);
    // broad flat tail curled up out of the water behind it
    p.ln([44, 45, 52, 47, 58, 42, 58, 35], 4.5, br); p.e(57, 33, 3.5, 4.5, br, 0.3); p.ln([56, 30, 58, 37], 1, brl);
    // far hind leg and venom spur
    p.ln([42, 42, 47, 47], 2.6, tld); p.p([46, 43, 51, 37, 49, 44], vg); p.p([47, 43, 50, 39, 48.5, 43], vgl);
    // flowing water mane streaming back from its head
    p.p([22, 20, 30, 12, 42, 8, 54, 10, 62, 16, 54, 18, 44, 18, 36, 22, 28, 28], wa);
    p.p([26, 20, 32, 14, 42, 11, 52, 12, 58, 15, 50, 15, 42, 15, 34, 19], wl);
    // sleek body diving up and to the left
    p.e(32, 36, 17, 7.5, br, 0.62);
    p.e(34, 33, 14, 4.5, tl, 0.62);
    p.e(29, 39, 12, 3.4, brl, 0.62);
    // bioluminescent spots along its side
    for (const [x, y] of [[24, 30], [28, 33], [32, 35], [36, 38], [40, 41], [30, 30], [38, 35]]) p.ci(x, y, 1.1, bio);
    // near hind leg with the big glowing venom spur, dripping
    p.ln([38, 42, 40, 49], 3, br); p.e(41, 51, 3.5, 2, ft);
    p.p([39, 44, 25, 55, 40, 50], vg); p.p([37, 46, 28, 53, 38, 49], vgl);
    for (const [x, y, r] of [[25, 57.5, 1.4], [26, 61, 1.1], [24, 63, 0.8]]) p.ci(x, y, r, vd);
    // webbed forefeet reaching forward
    p.ln([22, 31, 16, 34], 2.6, tld); p.e(14, 35, 3.2, 1.8, ft, -0.4);
    p.ln([26, 35, 21, 40], 2.4, br); p.e(19.5, 41, 3, 1.6, ft, -0.4);
    // head
    p.b(19, 24, 7.5, 6.5, tl); p.e(21, 27, 5, 2.5, br);
    p.glowEye(18, 21.5, 2.3, bio); p.ln([14, 18.5, 22, 19.5], 1.3, tld);
    // the electro-sense bill blade, etched with circuits
    p.p([14, 21, 3, 11, 0, 13, 0, 16, 12, 27], blade);
    p.p([13, 22, 4, 13, 2, 14, 2, 16, 11, 25], bladeL);
    p.ln([4, 14, 6, 16, 9, 16], 1, circ); p.ln([7, 19, 9, 21, 11, 21], 1, circ); p.ci(6, 16, 0.8, circ); p.ci(9, 21, 0.8, circ);
    p.star(0, 9, 1.6, '#ffffff');
    // river droplets floating around it
    for (const [x, y, r] of [[8, 34, 1.5], [12, 44, 1.2], [20, 8, 1.4], [61, 26, 1.3], [48, 26, 1]]) p.ci(x, y, r, wa);
    for (const [x, y] of [[4, 26], [30, 4], [62, 4]]) p.star(x, y, 1.6, wl);
  }
};
ART.quokka = (p, s) => {
  const fu = '#a98260', fd = '#7a5a40', lt = '#dcc0a0', no = '#2a2020', inn = '#c8957a', sm = '#5a3424';
  if (s === 0) {
    p.e(46, 56, 5, 2.5, fd, -0.3);
    p.e(27, 59, 4.5, 2, fd); p.e(39, 59, 4.5, 2, fd);
    p.b(34, 48, 11, 11, fu); p.e(32, 50, 6, 8, lt);
    p.b(23, 21, 4, 5, fu); p.e(23, 22, 2, 3, inn); p.b(37, 20, 4, 5, fu); p.e(37, 21, 2, 3, inn);
    p.b(30, 32, 11, 10, fu); p.e(23, 36, 6, 4.5, lt);
    p.e(18, 34, 2, 1.6, no);
    p.ln([19, 38, 22, 40, 27, 39], 1, sm);
    p.eye(25, 30, 1.8); p.eye(34, 30, 1.8);
    p.e(27, 46, 2.5, 2, fd); p.e(33, 47, 2.5, 2, fd);
  } else {
    const pk = '#ffb8e0', gd = '#fff0b0';
    p.ring(29, 22, 16, 2.2, '#ffe68a');
    p.star(7, 13, 2.6, gd); p.star(52, 18, 2.2, pk); p.star(57, 44, 1.8, gd); p.star(6, 46, 1.8, pk);
    p.p([42, 52, 58, 57, 58, 60, 42, 58], fd); p.wisp(58, 58, 7, -0.3, pk);
    p.b(28, 57, 5, 5, fd); p.b(41, 57, 5, 5, fd);
    p.b(35, 44, 13, 14, fu); p.e(31, 47, 8, 10, lt);
    p.b(20, 12, 5, 6, fu); p.e(20, 13, 2.5, 3.5, pk); p.b(37, 11, 5, 6, fu); p.e(37, 12, 2.5, 3.5, pk);
    p.b(29, 24, 12, 11, fu); p.e(21, 29, 7, 5, lt);
    p.gem(28, 16, 2.8, '#ff9ad8');
    p.e(15, 27, 2.2, 1.8, no);
    p.p([15, 30, 27, 31, 22, 35.5], sm); p.r(18, 30, 6, 1, '#ffffff');
    p.ln([20, 22, 23, 20.5, 26, 22], 1.2, no); p.ln([31, 21, 34, 19.5, 37, 21], 1.2, no);
    p.e(31, 28, 2.5, 1.5, '#ff9ad0');
    p.b(19, 43, 4, 6, fu); p.b(48, 34, 4, 6, fu, 0.5); p.star(51, 27, 2.4, gd);
  }
};
ART.magpie = (p, s) => {
  const bk = '#24242c', b2 = '#3a3a48', wh = '#f2f2f2', bk_ = '#c6ccd4', tip = '#3a3a44', ey = '#c84a2a', lg = '#4a4a54';
  if (s === 0) {
    p.ln([30, 52, 29, 60], 1.5, lg); p.ln([36, 52, 37, 60], 1.5, lg); p.r(26, 60, 5, 1, lg); p.r(35, 60, 5, 1, lg);
    p.p([41, 44, 58, 51, 56, 56, 39, 51], bk);
    p.b(34, 45, 12, 10, bk); p.e(46, 47, 3.5, 3, wh);
    p.e(38, 43, 9, 6, b2, -0.2); p.e(40, 41, 6, 2.2, wh, -0.2);
    p.b(25, 33, 9, 8.5, bk); p.e(31, 29, 4, 6, wh, 0.3);
    p.p([17, 31, 7, 34, 17, 36.5], bk_); p.p([10, 33, 7, 34, 10, 35], tip);
    p.ci(21, 31, 1.7, ey); p.r(20, 30, 1, 1, '#ffffff');
  } else {
    const ns = '#202454', op = '#d8ecff', op2 = '#c4b0ff';
    p.wisp(57, 51, 9, 0.45, op2); p.wisp(56, 46, 9, -0.1, op);
    p.p([40, 40, 61, 46, 59, 53, 40, 47], bk); p.p([50, 44, 61, 46, 60, 50], op);
    p.p([32, 34, 38, 16, 48, 4, 58, 2, 62, 8, 56, 12, 60, 16, 52, 20, 55, 26, 46, 30, 44, 36], ns);
    p.p([40, 24, 46, 12, 53, 7, 55, 10, 48, 17, 43, 27], op2);
    for (const [x, y, r] of [[50, 6, 2.2], [58, 11, 1.8], [53, 22, 2.4], [43, 31, 1.8], [48, 27, 1.6]]) p.star(x, y, r, '#ffffff');
    p.b(32, 39, 14, 10, bk, -0.3); p.e(43, 42, 4, 3, op);
    p.b(18, 30, 9, 8, bk); p.e(25, 26, 4, 6.5, op, 0.4);
    p.p([11, 29, 0, 34, 11, 33.5], bk_); p.p([3, 32, 0, 34, 3, 34], tip);
    p.glowEye(14, 28, 2.1, '#d0a0ff'); p.p([10, 24, 18, 26, 18, 27, 10, 26], b2);
    p.p([30, 40, 15, 57, 24, 60, 40, 45], ns); p.p([22, 50, 17, 56, 22, 58, 27, 51], op2);
    p.star(20, 54, 2, '#ffffff'); p.star(32, 48, 1.6, '#ffffff');
    p.ln([35, 47, 39, 53], 1.5, lg); p.ln([39, 53, 42, 53], 1.2, lg);
  }
};
ART.kooka = (p, s) => {
  const cr = '#f0e4c8', cd = '#d6c4a0', br = '#8a5a34', bd = '#5c3a22', bl = '#4c88d0', bu = '#3a302e', b2 = '#e8d8b4', es = '#5c3a22', lg = '#8a7a6a';
  if (s === 0) {
    p.ln([31, 54, 30, 60], 1.5, lg); p.ln([37, 54, 38, 60], 1.5, lg); p.r(27, 60, 5, 1, lg); p.r(36, 60, 5, 1, lg);
    p.p([43, 46, 57, 54, 55, 58, 40, 52], br); p.ln([46, 50, 55, 55], 1, bd);
    p.b(35, 46, 12, 11, cr);
    p.b(40, 44, 9, 8, br, -0.2); p.e(37, 41, 4, 2.5, bl); p.r(40, 46, 1, 1, cr); p.r(43, 44, 1, 1, cr);
    p.b(27, 31, 11, 10, cr); p.e(29, 25, 8, 4, cd);
    p.p([21, 30, 37, 27, 38, 31, 21, 33], es);
    p.p([18, 32, 3, 35, 18, 36.5], bu); p.p([18, 36, 5, 36, 18, 39.5], b2);
    p.eye(24, 31, 1.7);
  } else {
    for (let a = 0; a < 10; a++) { const an = a / 10 * Math.PI * 2 + 0.3; p.wisp(29 + Math.cos(an) * 13, 22 + Math.sin(an) * 13, 6, an, a % 2 ? '#ffe08a' : '#fff4c8'); }
    p.ci(29, 22, 14.5, '#ffcc50'); p.ci(29, 22, 12, '#ffe8a0');
    p.ln([32, 52, 31, 60], 1.8, lg); p.ln([39, 52, 40, 60], 1.8, lg); p.r(27, 60, 6, 1, lg); p.r(37, 60, 6, 1, lg);
    p.p([44, 42, 62, 46, 62, 52, 60, 58, 42, 52], br); p.ln([48, 46, 61, 49], 1, bd); p.ln([47, 50, 60, 55], 1, bd);
    p.ci(61.5, 47, 1.8, '#ffe8a0'); p.ci(60.5, 56, 1.8, '#ffe8a0');
    p.b(36, 43, 14, 13, cr);
    p.b(43, 40, 11, 10, br, -0.2); p.e(39, 36, 5.5, 3.2, '#8ae0ff'); p.star(44, 37, 2.6, '#ffffff'); p.r(44, 43, 1, 1, cr); p.r(47, 41, 1, 1, cr); p.r(46, 46, 1, 1, cr);
    p.b(26, 25, 13, 11, cr); p.e(29, 17, 10, 4.5, cd); p.p([22, 14, 30, 10, 36, 14], cd);
    p.p([19, 23, 39, 20, 40, 25, 19, 27], es);
    p.p([17, 23, 1, 17, 3, 20, 17, 28], bu);
    p.p([17, 30, 2, 33, 4, 35, 17, 34], b2);
    p.p([16, 27, 4, 22, 4, 33, 16, 31], '#c85050');
    p.glowEye(23, 24, 2.1, '#ffc838');
  }
};
ART.roo = (p, s) => {
  const fu = '#c67a4a', fd = '#965630', lt = '#eccaa2', inn = '#e8a890', no = '#2e2220', wr = '#d83a3a', wl = '#f06a5a';
  if (s === 0) {
    p.p([38, 54, 61, 58, 61, 61, 38, 60], fd);
    p.e(31, 60, 10, 2.5, fd);
    p.b(36, 49, 10, 11, fu); p.e(33, 51, 6, 8, lt);
    p.e(31, 20, 3.5, 9, fu, -0.25); p.e(31, 21, 1.8, 6, inn, -0.25); p.e(39, 19, 3.5, 9, fu, 0.2); p.e(39, 20, 1.8, 6, inn, 0.2);
    p.b(29, 33, 9, 8, fu); p.b(21, 36, 6, 4.5, fu); p.e(22, 38, 4, 2, lt);
    p.e(16, 35, 2, 1.6, no);
    p.eye(28, 31, 2);
    p.e(28, 46, 2, 4, fd);
  } else if (s === 1) {
    p.p([36, 48, 61, 59, 59, 62, 33, 57], fd);
    p.e(30, 61, 11, 2.6, fd); p.b(38, 51, 8, 10, fu);
    p.ln([40, 30, 46, 35, 42, 41], 4, fd); p.b(42, 42, 4, 4, wr);
    p.b(34, 37, 11, 15, fu, -0.15); p.e(30, 39, 7, 10, lt, -0.15);
    p.ln([28, 38, 32, 38], 1, '#d8b088'); p.ln([28, 42, 32, 42], 1, '#d8b088');
    p.e(31, 6, 3.5, 8, fu, -0.2); p.e(31, 7, 1.8, 5, inn, -0.2); p.e(38, 6, 3.5, 8, fu, 0.2); p.e(38, 7, 1.8, 5, inn, 0.2);
    p.b(28, 17, 8, 7.5, fu); p.b(20, 20, 6, 4.5, fu); p.e(21, 22, 4, 2, lt);
    p.e(15, 19, 2, 1.6, no);
    p.eye(26, 15, 2); p.ln([22, 12, 29, 13], 1.4, fd);
    p.ln([28, 30, 21, 33, 16, 27], 4, fu); p.b(15, 25, 4.5, 4.5, wr); p.e(14, 24, 2, 1.5, wl);
  } else {
    // Boomeroo: the Southern Cross glows on its chest and its fists burn with spirit fire
    const rd = '#b8522e', rdd = '#86361e', ch = '#f2d0aa', sp = '#a8ecff', sw = '#effcff', st = '#fffbe0';
    p.wisp(59, 60, 8, -0.15, sp);
    p.p([35, 47, 61, 57, 59, 62, 32, 57], rdd);
    p.e(29, 61, 12, 2.8, rdd); p.b(39, 51, 9, 10, rd);
    p.ln([41, 29, 48, 34, 44, 41], 4.5, rdd);
    for (let a = 0; a < 6; a++) p.wisp(45, 43, 7, -2.2 + a * 0.55, a % 2 ? sp : sw);
    p.b(45, 43, 4.5, 4.5, sw);
    p.b(34, 36, 12, 16, rd, -0.12); p.e(30, 38, 8, 11, ch, -0.12);
    p.star(30, 30, 2.6, st); p.star(31, 46, 3, st); p.star(24.5, 37, 2.4, st); p.star(36, 36, 2.4, st); p.star(33, 41, 1.6, st);
    p.e(30, 8, 3.8, 8, rd, -0.2); p.e(30, 9, 2, 5, '#ffd0a8', -0.2); p.e(38, 8, 3.8, 8, rd, 0.2); p.e(38, 9, 2, 5, '#ffd0a8', 0.2);
    p.b(28, 19, 8.5, 8, rd); p.b(19, 22, 6.5, 4.8, rd); p.e(20, 24, 4.2, 2, ch);
    p.e(14, 21, 2.2, 1.7, '#2e2220');
    p.glowEye(26, 17, 2.3, '#ffd860'); p.ln([22, 13.5, 30, 14.5], 1.4, rdd);
    p.ln([28, 31, 20, 34, 15, 29], 4.5, rd);
    for (let a = 0; a < 6; a++) p.wisp(14, 27, 7, -2.7 + a * 0.55, a % 2 ? sp : sw);
    p.b(14, 27, 5, 5, sw); p.e(13, 26, 2, 1.5, '#ffffff');
  }
};
ART.wombat = (p, s) => {
  const fu = '#7e8ca4', fd = '#56617a', lt = '#b6c2d6', no = '#2a2224', st = '#a2c8de', sd = '#6890ae', sl = '#dcf0fc', cl = '#e8e0d0';
  if (s === 0) {
    p.b(23, 57, 5, 4, fd); p.b(31, 58, 5, 3.5, fd); p.b(43, 57, 5, 4, fd); p.b(50, 58, 4.5, 3.5, fd);
    p.b(37, 48, 16, 11, fu); p.e(36, 53, 12, 4, lt);
    p.b(23, 38, 3, 3, fd); p.b(28, 37, 3, 3, fu);
    p.b(19, 46, 10, 9, fu);
    p.e(11, 48, 4.5, 4, no); p.e(10, 46.5, 1.5, 1, '#5a5254');
    p.eye(18, 44, 1.6);
  } else if (s === 1) {
    p.b(20, 57, 7, 5, fd); p.b(31, 58, 6, 4, fd); p.b(46, 57, 7, 5, fd); p.b(55, 58, 6, 4, fd);
    p.r(14, 60, 2, 2, cl); p.r(17, 61, 2, 2, cl); p.r(41, 60, 2, 2, cl); p.r(44, 61, 2, 2, cl);
    p.b(36, 43, 22, 16, fu); p.e(34, 52, 17, 5, lt);
    p.p([35, 25, 52, 27, 61, 38, 61, 52, 52, 56, 44, 44, 40, 32], st);
    p.p([41, 30, 50, 29, 55, 36, 47, 38], sl); p.ln([50, 38, 55, 48], 1, sd); p.ln([46, 41, 58, 43], 1, sd); p.ln([52, 30, 57, 36], 1, sd);
    p.ci(36, 26, 3.5, st); p.ci(43, 24, 3, sl); p.ci(49, 26, 3, st);
    p.b(20, 31, 3.5, 3.5, fd); p.b(27, 30, 3.5, 3.5, fu);
    p.b(17, 41, 12, 11, fu); p.ln([10, 34, 20, 36], 1.6, fd);
    p.e(7, 44, 5, 4.5, no); p.e(6, 42.5, 1.8, 1.2, '#5a5254');
    p.eye(15, 38, 1.8);
  } else {
    // Wombolith: carries a standing stone veined with opal
    const mo = '#8e86a0', mod = '#625e74', mol = '#bab2cc', gl = '#8afff0';
    for (const [x, y, r] of [[5, 20, 2.6], [60, 10, 2.2], [9, 30, 1.6]]) p.b(x, y, r + 1, r, mol);
    p.p([34, 34, 38, 6, 50, 2, 58, 34], mo); p.p([38, 8, 43, 5, 45, 34, 36, 34], mol); p.ln([51, 5, 55, 32], 1, mod);
    p.ln([42, 12, 46, 17, 44, 23, 49, 29], 1.3, OPAL[0]); p.ln([50, 8, 48, 14, 53, 21], 1.3, OPAL[2]); p.ln([43, 27, 52, 30], 1.2, OPAL[3]);
    p.ring(47, 18, 4.5, 1.3, gl); p.ci(47, 18, 1.6, '#ffffff');
    p.b(19, 57, 7, 5, fd); p.b(30, 58, 6, 4, fd); p.b(46, 57, 7, 5, fd); p.b(55, 58, 6, 4, fd);
    p.r(13, 60, 2, 2, cl); p.r(16, 61, 2, 2, cl); p.r(40, 60, 2, 2, cl); p.r(43, 61, 2, 2, cl);
    p.b(36, 45, 24, 15, fu); p.e(33, 53, 18, 5, lt);
    p.p([33, 33, 56, 32, 63, 42, 62, 55, 52, 58, 44, 46], st);
    p.ln([46, 38, 56, 37, 60, 47], 1.2, OPAL[1]); p.ln([49, 50, 58, 52], 1.2, OPAL[4]); p.gem(54, 44, 2.6, OPAL[2]);
    p.b(19, 34, 3.5, 3.5, fd); p.b(26, 33, 3.5, 3.5, fu);
    p.b(16, 43, 12, 11, fu); p.ln([9, 36, 19, 38], 1.6, fd);
    p.e(6, 46, 5, 4.5, no); p.e(5, 44.5, 1.8, 1.2, '#5a5254');
    p.glowEye(14, 40, 2.1, gl);
  }
};
ART.echidna = (p, s) => {
  const bo = '#5e4430', bd = '#3e2c1e', sp = '#ecdcb4', st = '#3a2a20', sn = '#3a2a22', mt = '#a8aab8', md = '#6e7080', ml = '#dcdeea';
  const spines = (cx, cy, rx, ry, n, len, tip = st) => {
    for (let i = 0; i < n; i++) {
      const a = Math.PI * (1.05 + 0.9 * i / (n - 1));
      const bx = cx + Math.cos(a) * rx * 0.75, by = cy + Math.sin(a) * ry * 0.75;
      const tx = cx + Math.cos(a) * (rx + len), ty = cy + Math.sin(a) * (ry + len);
      const nx = -Math.sin(a) * 2.6, ny = Math.cos(a) * 2.6;
      p.p([bx - nx, by - ny, tx, ty, bx + nx, by + ny], sp);
      p.p([lerp(bx, tx, 0.72) - nx * 0.35, lerp(by, ty, 0.72) - ny * 0.35, tx, ty, lerp(bx, tx, 0.72) + nx * 0.35, lerp(by, ty, 0.72) + ny * 0.35], tip);
    }
  };
  if (s === 0) {
    p.e(25, 59, 4, 2, bd); p.e(43, 59, 4, 2, bd);
    spines(36, 50, 14, 10, 11, 6);
    p.b(36, 50, 14, 9.5, bo);
    p.p([24, 48, 6, 53, 7, 55.5, 25, 54], sn);
    p.b(25, 51, 5, 4.5, bo); p.eye(24, 49.5, 1.5);
  } else {
    p.e(24, 59, 5, 2.5, bd); p.e(46, 59, 5, 2.5, bd);
    p.p([19, 61, 17, 63, 21, 62], '#e8e0d0'); p.p([41, 61, 39, 63, 43, 62], '#e8e0d0');
    spines(37, 47, 18, 13, 13, 9, '#9af0ff');
    p.b(37, 47, 18, 12.5, bo);
    for (const [x, y, k] of [[30, 40, 0], [40, 38, 1], [48, 43, 2], [37, 46, 3]]) p.gem(x, y, 2.4, OPAL[k]);
    p.p([21, 41, 0, 48, 21, 55], mt); p.p([21, 42, 8, 46, 21, 47], ml);
    p.ln([15, 43, 13, 53], 1.4, OPAL[1]); p.ln([9, 45.5, 7.5, 50.5], 1.4, OPAL[2]); p.star(3, 41, 2.4, '#ffffff');
    p.b(24, 47, 6, 6, bo); p.glowEye(23, 45, 1.9, '#ffc860'); p.ln([20, 42, 26, 43], 1.2, bd);
  }
};
ART.glider = (p, s) => {
  const fu = '#a6aabb', fd = '#767a8c', lt = '#ececf2', st = '#34343f', ear = '#e8a6b8', sp = '#f8e040', sd = '#e0a020', no = '#e88aa0';
  const bolt = (x, y, k) => p.p([x, y, x + 4 * k, y + 5 * k, x + 1.5 * k, y + 5.5 * k, x + 5 * k, y + 11 * k, x - 0.5 * k, y + 5 * k, x + 2 * k, y + 4.5 * k], sp);
  if (s === 0) {
    p.e(47, 44, 4.5, 11, fd, 0.4); p.e(51, 35, 3.5, 4.5, st, 0.4);
    p.p([27, 47, 23, 56, 41, 59, 45, 50], fd);
    p.b(34, 50, 9, 9, fu); p.e(32, 52, 5, 6, lt);
    p.e(24, 25, 4, 5.5, ear, -0.3); p.e(38, 24, 4, 5.5, ear, 0.3);
    p.b(31, 35, 10.5, 9, fu);
    p.p([29.5, 26, 32.5, 26, 31.5, 39, 30.5, 39], st);
    p.eye(25, 34, 2.8); p.eye(35, 34, 2.8);
    p.ci(21, 39, 1.3, no);
    p.e(27, 59, 3, 1.5, fd); p.e(39, 59, 3, 1.5, fd);
    bolt(10, 20, 1); bolt(50, 12, 0.8);
  } else {
    p.ln([38, 40, 46, 50, 54, 57], 5, fd); p.wisp(55, 58, 7, 0.8, '#a8f0ff');
    p.p([4, 32, 30, 16, 58, 26, 52, 38, 34, 50, 16, 46], fu);
    p.p([8, 33, 30, 19, 54, 27, 49, 36, 34, 46, 17, 43], '#263466');
    p.p([10, 34, 30, 22, 52, 28, 48, 31, 30, 26, 14, 37], '#6af0a8');
    p.p([14, 38, 30, 29, 49, 33, 46, 36, 31, 34, 17, 41], '#6ad0f0');
    p.p([20, 42, 32, 38, 44, 38, 38, 42, 30, 44], '#f08ad8');
    for (const [x, y] of [[12, 31], [44, 25], [22, 44], [50, 33], [38, 44]]) p.star(x, y, 2, '#ffffff');
    p.b(31, 33, 8, 10, fu, 0.4); p.e(29, 35, 4, 6, lt, 0.4);
    p.e(4, 32, 2.5, 2, fu); p.e(57, 26, 2.5, 2, fu); p.e(52, 39, 2.5, 2, fu); p.e(16, 47, 2.5, 2, fu);
    p.e(20, 13, 3.5, 5, '#c8b0ff', -0.3); p.e(32, 11, 3.5, 5, '#c8b0ff', 0.3);
    p.b(26, 22, 9, 8, fu);
    p.p([25, 14, 28, 14, 27.5, 25, 26.5, 25], st); p.star(26.5, 15.5, 1.8, '#fff0a0');
    p.glowEye(21, 21, 2.7, '#7af0ff'); p.glowEye(30, 21, 2.7, '#7af0ff');
    p.ci(17, 26, 1.2, no);
    bolt(5, 12, 0.8); bolt(46, 6, 0.8);
  }
};
ART.spider = (p, s) => {
  const bk = '#22202a', b2 = '#3c3a4a', gl = '#6a6880', rd = '#e0303e', rl = '#ff6a6a', fg = '#d8d0c0';
  if (s === 0) {
    const legs = [[28, 47, 18, 38, 10, 44], [28, 48, 14, 45, 8, 53], [29, 49, 16, 53, 12, 61], [30, 50, 22, 56, 20, 62], [33, 47, 40, 36, 50, 34], [34, 48, 46, 43, 56, 48], [34, 49, 44, 54, 52, 60], [33, 50, 38, 56, 40, 62]];
    for (const l of legs) p.ln(l, 1.6, bk);
    p.b(40, 43, 11, 10, bk); p.e(37, 38, 4, 2, gl);
    p.e(42, 36, 6, 2.2, rd, 0.2); p.r(40, 35, 2, 1, rl);
    p.b(27, 48, 7, 6, bk);
    p.ci(22, 46, 1.1, rl); p.ci(25, 45, 1.1, rl);
  } else {
    const legs = [[26, 44, 14, 30, 4, 34], [26, 46, 10, 41, 2, 50], [27, 48, 12, 52, 6, 62], [29, 50, 22, 57, 18, 63], [32, 44, 40, 28, 52, 26], [33, 46, 48, 38, 60, 42], [33, 48, 46, 54, 56, 62], [32, 50, 38, 57, 40, 63]];
    const wb = '#d4cef0';
    for (let a = 0; a < 8; a++) { const an = a / 8 * Math.PI * 2 + 0.2; p.ln([43, 34, 43 + Math.cos(an) * 29, 34 + Math.sin(an) * 27], 0.9, wb); }
    for (const r of [11, 19, 26]) { const pts = []; for (let a = 0; a <= 8; a++) { const an = a / 8 * Math.PI * 2 + 0.2; pts.push(43 + Math.cos(an) * r * 1.08, 34 + Math.sin(an) * r); } p.ln(pts, 0.9, wb); }
    for (const l of legs) { p.ln(l, 2.2, bk); p.gem(l[2], l[3], 2.2, '#ff5a7a'); }
    p.b(43, 37, 15, 14, bk); p.e(39, 30, 6, 3, gl);
    p.p([39, 24, 47, 24, 44, 30, 47, 36, 39, 36, 42, 30], rd); p.p([41.5, 26, 44.5, 26, 43, 30, 44.5, 34, 41.5, 34, 43, 30], '#ffe0e8');
    p.star(50, 44, 2, '#ffffff');
    p.b(26, 47, 9, 8, bk);
    p.p([19, 50, 16, 58, 21, 53], fg); p.p([23, 52, 22, 60, 26, 54], fg);
    p.ci(20, 44, 1.6, '#ff8aa0'); p.ci(24, 43, 1.6, '#ff8aa0'); p.ci(22, 40.5, 1.2, rl); p.ci(27, 42, 1.2, rl);
  }
};
ART.toad = (p, s) => {
  const sk = '#8c7c48', sd = '#665830', wt = '#6a5a30', gl = '#c8b040', be = '#e4d4a4', ey = '#d8a830', tx = '#a6d23e', tl = '#e2ff8a';
  if (s === 0) {
    p.b(45, 54, 8, 6, sd); p.e(43, 60, 7, 2, sd);
    p.b(34, 49, 16, 11, sk); p.e(30, 55, 11, 4.5, be);
    for (const [x, y] of [[34, 41], [40, 44], [45, 47], [29, 43], [38, 50], [47, 52]]) p.ci(x, y, 1.4, wt);
    p.b(20, 47, 10, 8, sk); p.ln([10, 51, 24, 53], 1, sd);
    p.e(28, 41, 5, 3, gl);
    p.b(19, 41, 4, 3.5, sk); p.ci(19, 41, 2.2, ey); p.r(17, 41, 4, 1, '#1a1410');
    p.b(20, 56, 3, 4, sk); p.e(18, 60, 4, 1.6, sd);
  } else {
    for (const [x, y, r] of [[7, 22, 3.2], [50, 14, 2.6], [60, 32, 2.2], [30, 13, 2]]) { p.ring(x, y, r, 1.1, tl); p.r(x - r * 0.45, y - r * 0.45, 1, 1, '#ffffff'); }
    p.b(48, 52, 11, 9, sd); p.e(46, 60, 10, 2.5, sd);
    p.b(35, 44, 21, 16, sk); p.e(29, 53, 15, 6, be);
    for (const [x, y] of [[30, 33], [38, 31], [46, 34], [52, 40], [41, 39], [34, 42], [49, 47], [55, 48], [26, 40]]) { p.ci(x, y, 2, wt); p.ci(x, y, 1, tx); }
    p.b(17, 43, 12, 10, sk); p.ln([5, 48, 22, 51], 1.3, sd);
    p.e(28, 33, 7.5, 4.5, tx); p.e(27, 32, 3.5, 1.8, tl); p.e(44, 30, 4.5, 3, tx); p.e(43.5, 29.5, 2, 1.2, tl);
    p.star(28, 26, 2.4, tl); p.star(38, 25, 2, tl); p.star(46, 25, 1.8, tl);
    p.b(15, 35, 5, 4.5, sk); p.ci(15, 35, 2.9, '#e8ff60'); p.r(12, 35, 6, 1, '#1a1410');
    p.b(17, 56, 4.5, 5, sk); p.e(14, 61, 6, 2, sd);
  }
};

ART.penguin = (p, s) => {
  const bk = '#4a6a9a', bd = '#33507a', wh = '#f4f4f0', bb = '#2a2a34', ft = '#f0a0b0';
  if (s === 0) {
    p.e(28, 61, 4, 1.8, ft); p.e(37, 61, 4, 1.8, ft);
    p.b(42, 45, 3.5, 8, bd, 0.5);
    p.b(33, 46, 11, 14, bk); p.e(30, 49, 7.5, 11, wh);
    p.b(30, 31, 9.5, 8.5, bk); p.e(26, 35, 5, 4, wh);
    p.p([22, 30, 12, 32, 22, 34], bb);
    p.eye(26, 29, 1.7, '#3a2420');
    p.b(22, 47, 3, 8, bd, -0.4);
  } else {
    // Faerguin: a glowing fairy penguin
    const gl = '#8ae8ff', g2 = '#e0fbff', blu = '#3a5ac8', bld = '#2a3a90';
    for (const [x, y] of [[7, 18], [56, 10], [59, 40], [6, 46]]) p.star(x, y, 2.4, g2);
    p.wisp(30, 15, 9, -1.9, gl); p.wisp(34, 15, 8, -1.3, g2); p.wisp(26, 17, 7, -2.5, g2);
    p.e(28, 61, 5, 2, ft); p.e(39, 61, 5, 2, ft);
    p.b(46, 38, 4.5, 12, bld, 0.8); p.wisp(53, 29, 7, -0.7, gl);
    p.b(34, 42, 13, 18, blu); p.e(30, 46, 8.5, 14, wh);
    for (const [x, y] of [[40, 30], [45, 38], [44, 48], [39, 54]]) p.ci(x, y, 1.5, gl);
    p.b(30, 24, 10.5, 9.5, blu); p.e(25, 28, 5.5, 4.5, wh);
    p.p([21, 22, 9, 24, 21, 26], bb);
    p.glowEye(25, 21, 2.2, gl);
    p.b(21, 45, 3.5, 10, bld, -0.5); p.wisp(16, 53, 6, 2.2, gl);
  }
};
ART.devil = (p, s) => {
  const sk = '#d89a50', sd = '#9a5a2a', lt = '#f2cc90', sp = '#b86a30', dk = '#6a3a1e';
  const spike = (x, y, h, w = 1.8) => p.p([x - w, y, x, y - h, x + w, y], sp);
  if (s === 0) {
    p.p([44, 50, 62, 52, 62, 55, 44, 55], sd);
    for (const x of [50, 55, 60]) spike(x, 52, 3);
    p.b(26, 57, 3, 4, sd); p.b(42, 57, 3, 4, sd);
    for (const [x, y] of [[24, 46], [28, 44], [32, 43], [36, 43], [40, 44], [44, 46]]) spike(x, y, 4);
    p.b(34, 50, 13, 7.5, sk);
    p.e(30, 49, 3, 2, sd); p.e(38, 48, 3, 2, sd); p.e(34, 53, 4, 1.6, lt);
    p.b(28, 44, 4, 3, sk); spike(27, 42, 3); spike(30, 42, 3);
    p.b(19, 50, 7, 5, sk); spike(16, 46, 3); spike(20, 45, 3); spike(23, 46, 3);
    p.ln([12, 52, 17, 52], 1, dk);
    p.eye(17, 48.5, 1.5);
    p.b(22, 58, 3, 4, sk); p.b(36, 58, 3, 4, sk);
  } else {
    // Thornmoloch: every thorn is tipped with a glowing desert gem
    const gm = '#ffd060', gm2 = '#ff9a40', rune = '#fff0a8';
    for (const [x, y] of [[6, 28], [58, 18], [60, 40]]) p.star(x, y, 2.2, '#fff0c0');
    p.p([42, 44, 62, 50, 62, 54, 42, 52], sd);
    for (const [x, y] of [[50, 47], [56, 49]]) { spike(x, y, 5, 2); p.gem(x, y - 6, 1.9, gm); }
    p.b(24, 56, 4, 5.5, sd); p.b(44, 56, 4, 5.5, sd);
    for (const [x, y] of [[16, 40], [21, 36], [27, 33], [33, 32], [39, 33], [45, 36], [50, 40]]) { p.p([x - 2.4, y + 2, x, y - 6, x + 2.4, y + 2], sp); p.gem(x, y - 7, 2.1, gm); }
    p.b(34, 45, 17, 11, sk);
    p.ln([20, 42, 25, 38, 30, 42, 35, 38, 40, 42, 45, 38, 49, 42], 1.4, rune);
    p.e(34, 52, 9, 2.5, lt);
    p.b(26, 36, 5, 4, sk); p.gem(26, 30, 3.2, gm2);
    p.b(14, 44, 8.5, 6.5, sk);
    for (const [x, y] of [[10, 38], [15, 37], [19, 38]]) p.p([x - 1.6, y + 1, x, y - 4, x + 1.6, y + 1], sp);
    p.ln([5, 47, 13, 47], 1.2, dk);
    p.glowEye(12, 42, 2.1, '#ffa040');
    p.b(19, 57, 4, 5, sk); p.b(38, 58, 4, 5, sk);
  }
};
ART.bilby = (p, s) => {
  const fu = '#a8a2b4', fd = '#7a7488', lt = '#ece6ee', inn = '#e8b0c0', no = '#e090a8', tl = '#26262e', tw = '#f4f4f4';
  if (s === 0) {
    p.p([44, 52, 56, 40, 60, 42, 48, 55], tl); p.e(58, 40, 3, 2.4, tw, -0.8);
    p.b(40, 57, 5, 4, fd);
    p.b(36, 50, 12, 9, fu); p.e(33, 53, 7, 5, lt);
    p.e(25, 24, 3.2, 11, fu, -0.15); p.e(25, 25, 1.6, 8, inn, -0.15);
    p.e(31, 25, 3.2, 11, fu, 0.15); p.e(31, 26, 1.6, 8, inn, 0.15);
    p.b(25, 41, 7.5, 6.5, fu);
    p.p([20, 40, 8, 46, 20, 47], fu); p.ci(8, 45.5, 1.6, no);
    p.eye(22, 39, 1.7);
    p.b(26, 58, 4, 3, fd); p.e(23, 61, 5, 1.6, fd);
  } else {
    // Lunabil: a moonlit bilby with ears of starlight
    const gl = '#c8a8ff', g2 = '#efe2ff', moon = '#fff0b0';
    for (const [x, y] of [[8, 20], [52, 6], [58, 24], [6, 42]]) p.star(x, y, 2.2, g2);
    p.p([42, 50, 56, 32, 61, 34, 47, 54], tl); p.star(59, 30, 3.4, moon);
    p.b(41, 56, 5.5, 5, fd);
    p.b(36, 47, 13, 11, fu); p.e(32, 51, 8, 7, lt);
    p.e(24, 15, 4, 13, gl, -0.18); p.e(24, 16, 2, 10, g2, -0.18);
    p.e(32, 15, 4, 13, gl, 0.18); p.e(32, 16, 2, 10, g2, 0.18);
    p.star(22, 6, 1.8, '#ffffff'); p.star(34, 7, 1.6, '#ffffff');
    p.b(25, 35, 8.5, 7.5, fu);
    p.ci(27, 30, 3.3, moon); p.ci(28.6, 29, 2.7, fu);
    p.p([19, 34, 4, 41, 19, 42], fu); p.ci(4, 40.5, 1.8, no);
    p.glowEye(21, 33, 2.1, '#b080ff');
    p.b(25, 58, 4.5, 3.5, fd); p.e(22, 61, 6, 1.8, fd);
  }
};

// what each art family is covered in, for the texture pass (hand-detailed families draw their own)
const COVER = {
  quokka: 'fur', roo: 'fur', wombat: 'fur', echidna: 'fur', glider: 'fur', devil: 'scales', bilby: 'fur', tasdevil: 'fur', dingo: 'fur',
  numbat: 'fur', flyingfox: 'fur', ghostbat: 'fur', diprotodon: 'fur', thylacine: 'fur',
  marsupialmole: 'fur', pygmypossum: 'fur', boomerang: 'fur',
  magpie: 'feathers', kooka: 'feathers', penguin: 'feathers', cassowary: 'feathers', emu: 'feathers',
  pelican: 'feathers', eagle: 'feathers', frogmouth: 'feathers',
  blackswan: 'feathers', firehawk: 'feathers',
  croc: 'scales', dragon: 'scales', goanna: 'scales', barramundi: 'scales', skink: 'scales', taipan: 'scales',
  python: 'scales', seakrait: 'scales', clownfish: 'scales', opalgecko: 'scales', seastar: 'scales',
  spider: 'shell', cicada: 'shell', turtle: 'shell', longneck: 'shell', bullant: 'shell', beetle: 'shell', peacockspider: 'shell', firefly: 'shell',
  bombardier: 'shell', termites: 'shell', earthworm: 'shell', funnelweb: 'shell', dragonfly: 'shell', mudcrab: 'shell',
  toad: 'slick', frog: 'slick', jelly: 'slick', dugong: 'slick', octopus: 'slick', humpback: 'slick', whaleshark: 'slick', cuttlefish: 'slick',
  manta: 'slick', sealion: 'slick', glowworm: 'slick', nudibranch: 'slick',
  leafinsect: 'plant', snowgum: 'plant', didgeridoo: 'plant', seadragon: 'plant',
  butterfly: 'none', bogong: 'none', dustdevil: 'spirit', billy: 'slick', esky: 'slick', minmin: 'spirit', windmill: 'none',
  hoist: 'spirit', ghostgum: 'plant', dropbear: 'fur', icypole: 'slick', aurora: 'spirit', berg: 'slick'
};
const SPRITE_CACHE = {};
// Wildling art is drawn in a 64-unit space and rendered at 80px (handheld battle size),
// 64px for the title screen and 32px for icons. Flipped art is rendered flipped and then
// lit, so the player's side is lit from the same direction as the foe's.
/* designs that reach past the edge of the frame are drawn a little smaller, shrunk towards the
   middle of the frame just above the ground line, so wings, tails and ears stay whole
   (measured from each design's painted bounds; the five protected originals are left as they are) */
const ART_FIT = { grinokka: 0.93, magswoop: 0.91, cackaburra: 0.96, boxaroo: 0.92, boomeroo: 0.87, wombolith: 0.96, echidrill: 0.96, voltglider: 0.96,
  redfang: 0.8, cicadrone: 0.93, cassowrath: 0.96, crocodread: 0.93, dingorra: 0.91, goannox: 0.89, dugaia: 0.96, ghostwing: 0.93,
  stripestral: 0.93, mandibull: 0.86, pelagrand: 0.93, pterolune: 0.93, aquilarch: 0.86, azurelle: 0.96, starmaw: 0.93,
  thylaspectre: 0.96, barrascald: 0.96, lumiflare: 0.96, scorchemist: 0.93, mantaurora: 0.93, azurascale: 0.93, swanoir: 0.96,
  fiercoil: 0.89, mothalune: 0.96, gurgulon: 0.96, mirelong: 0.91, funnelord: 0.96, zephyrdart: 0.86,
  citadclaw: 0.93, crescentail: 0.95, dronewood: 0.93, opalisk: 0.96, millstorm: 0.93, dropcub: 0.93, dreadrop: 0.96,
  bergalith: 0.96, hibernox: 0.94, tidemane: 0.95, pyrobeard: 0.96 };
function renderMon(spId, size, flip) {
  // hand-detailed lines (ART_HD) are drawn in an 80-unit space, the rest in 64 units
  const sp = SPECIES[spId], hd = typeof ART_HD !== 'undefined' && ART_HD[sp.art[0]], s = size / (hd ? 80 : 64), p = new Painter(size, s);
  p.det = !hd && size >= 64;
  const fit = ART_FIT[spId] || 1;
  if (fit !== 1) { const k = s * fit, ox = size * (1 - fit) / 2, oy = size * (1 - fit) * 0.9; p.g.setTransform(flip ? -k : k, 0, 0, k, flip ? size - ox : ox, oy); }
  else if (flip) p.g.setTransform(-s, 0, 0, s, size, 0);
  (hd || ART[sp.art[0]])(p, sp.art[1]);
  // the common families hand-detailed later keep their fur, scale or shell texture under the hand detail
  const tex = p.det || (hd && size >= 64 && typeof HD_TEXTURED !== 'undefined' && HD_TEXTURED.has(sp.art[0]));
  const c = finishSprite(pixelize(p.c, p.pal, false), Math.max(2, size * 0.075), tex ? { cover: COVER[sp.art[0]], flip, keep: p.keep } : null);
  if (sp.mystic) addAura(c, sp.mystic, size >= 64 ? 3 : 1, sp.auraFx || sp.types.find(t => AURA_FX[t]));
  return c;
}
function monSprite(spId, size = 80) {
  const key = spId + '@' + size;
  return SPRITE_CACHE[key] || (SPRITE_CACHE[key] = renderMon(spId, size, false));
}
function monBack(spId) { const k = spId + '@back'; return SPRITE_CACHE[k] || (SPRITE_CACHE[k] = renderMon(spId, 80, true)); }
function monWhite(spId, flip) { const k = spId + '@white' + (flip ? 'f' : ''); return SPRITE_CACHE[k] || (SPRITE_CACHE[k] = tint(flip ? monBack(spId) : monSprite(spId), '#ffffff')); }
function monShadow(spId) { const k = spId + '@sil'; return SPRITE_CACHE[k] || (SPRITE_CACHE[k] = tint(monSprite(spId), '#3a3340')); }
function monIcon(spId) { return monSprite(spId, 32); }

/* =========================================================
   PEOPLE — procedural 16x21 sprites
   ========================================================= */
const LOOKS = {
  player: { skin: '#f2c8a0', hair: '#5a3626', shirt: '#5e7a4a', pants: '#3a3a44', shoes: '#3a2a22', hat: '#8a5a32', band: '#3f2414', scarf: '#c8483a' },
  rival: { skin: '#e0b088', hair: '#2a2630', shirt: '#d8483a', pants: '#3a3a4c', shoes: '#2a2a34', spiky: true },
  mum: { skin: '#f2c8a0', hair: '#7a4a2e', shirt: '#e88aa2', pants: '#5a4a6e', shoes: '#4a3a3a', long: true },
  banksia: { skin: '#e8b890', hair: '#e8b860', shirt: '#5f8f5a', pants: '#6e5e42', shoes: '#4a3a2a', hat: '#4a6a3a', band: '#e8d070', long: true },
  aide: { skin: '#c89070', hair: '#2a2020', shirt: '#f2f2f2', pants: '#4a5a7a', shoes: '#333340' },
  ranger: { skin: '#f0c8a0', hair: '#a8483a', shirt: '#5f8f5a', pants: '#6e5e42', shoes: '#4a3a2a', long: true },
  clerk: { skin: '#d8a880', hair: '#3a2a20', shirt: '#4a8ac0', pants: '#3a3a4c', shoes: '#333340', cap: '#2a5a9a' },
  hiker: { skin: '#e8b48c', hair: '#6a4a2a', shirt: '#c86a3a', pants: '#5a5a3a', shoes: '#4a3424', hat: '#a87a4a', band: '#5a3a1a' },
  hiker2: { skin: '#c48a64', hair: '#2a1e18', shirt: '#4a8a8a', pants: '#4a4a3a', shoes: '#3a2a20', cap: '#d8a040' },
  birder: { skin: '#f2c8a0', hair: '#c8783a', shirt: '#7a9a4a', pants: '#5a4a3a', shoes: '#3a2a20', hat: '#6a8a4a', band: '#3a4a2a', long: true },
  kid: { skin: '#f0c098', hair: '#d0a040', shirt: '#e8c040', pants: '#3a6a9a', shoes: '#c84a3a', cap: '#e05a3a' },
  kid2: { skin: '#c08458', hair: '#2e2420', shirt: '#4a9a8a', pants: '#7a6a4a', shoes: '#e8e0d0' },
  girl: { skin: '#a87050', hair: '#2a1a14', shirt: '#9a6ac8', pants: '#4a3a5a', shoes: '#3a2a3a', long: true },
  old: { skin: '#e8b898', hair: '#e8e4dc', shirt: '#8a7a6a', pants: '#4a4a52', shoes: '#3a3030' },
  oldlady: { skin: '#e8c0a0', hair: '#d8d4e0', shirt: '#6a8ac0', pants: '#5a5a7a', shoes: '#3a3030', long: true },
  man: { skin: '#d8a078', hair: '#4a3020', shirt: '#4a7ab0', pants: '#4a4a40', shoes: '#3a2a20' },
  grunt: { skin: '#e0b090', hair: '#1e1e26', shirt: '#2c2c34', pants: '#24242a', shoes: '#18181c', beanie: '#1e1e26', mask: '#a83232' },
  gymA: { skin: '#f0c8a0', hair: '#4a3a2a', shirt: '#7ab8e0', pants: '#f2f2f2', shoes: '#4a6a8a', cap: '#4a8ac0' },
  gymB: { skin: '#c48a64', hair: '#e8c070', shirt: '#7ab8e0', pants: '#f2f2f2', shoes: '#4a6a8a', long: true },
  corella: { skin: '#f0c8a8', hair: '#f6f2ea', shirt: '#f0e8f4', pants: '#8a7aa8', shoes: '#5a4a7a', long: true, crest: '#f2a0b8' },
  guide: { skin: '#e8b48c', hair: '#3a2a20', shirt: '#e0e0e0', pants: '#5a7a9a', shoes: '#333340', cap: '#7ab8e0' },
  surfer: { skin: '#d8a070', hair: '#f0d070', shirt: '#3ac0c0', pants: '#2a5a8a', shoes: '#f0e8d0' },
  angler: { skin: '#e8b48c', hair: '#6a6a6a', shirt: '#c8a030', pants: '#4a5a4a', shoes: '#3a2a20', hat: '#5a7a5a', band: '#2a3a2a' },
  admin: { skin: '#e0b090', hair: '#1e1e26', shirt: '#3a2440', pants: '#24202a', shoes: '#18181c', beanie: '#6a2a7a', mask: '#d0a030' },
  boss: { skin: '#e0b090', hair: '#d8d8e0', shirt: '#2a1e34', pants: '#1a1420', shoes: '#141018', hat: '#1e1a24', band: '#c83a3a', scarf: '#c83a3a' },
  marlin: { skin: '#b8805a', hair: '#1e2a3a', shirt: '#2a8ac8', pants: '#f0e8d8', shoes: '#3a3a4a', cap: '#f2f2f2' },
  jasper: { skin: '#e8b48c', hair: '#8a4a2a', shirt: '#9a6ad0', pants: '#5a4a3a', shoes: '#3a2a20', cap: '#f0c030' },
  swimA: { skin: '#f0c8a0', hair: '#2a1e18', shirt: '#3ab0d8', pants: '#1e3a6a', shoes: '#e8e0d0' },
  swimB: { skin: '#c48a64', hair: '#e8c070', shirt: '#3ab0d8', pants: '#1e3a6a', shoes: '#e8e0d0', long: true },
  miner: { skin: '#d8a078', hair: '#3a2a20', shirt: '#c86a3a', pants: '#4a4a52', shoes: '#2a2a30', cap: '#f0c030' },
  gemhunter: { skin: '#f0c8a0', hair: '#5a2a4a', shirt: '#7a5aa8', pants: '#4a3a2a', shoes: '#2a2020', long: true },
  jackaroo: { skin: '#e0a880', hair: '#5a3a1a', shirt: '#4a7aa8', pants: '#3a4a5a', shoes: '#4a3424', hat: '#7a5a32', band: '#3a2a14' },
  jillaroo: { skin: '#f0c8a0', hair: '#a85a2a', shirt: '#c84a4a', pants: '#3a4a5a', shoes: '#4a3424', hat: '#a8804a', band: '#5a3a1a', long: true },
  prospector: { skin: '#d8a078', hair: '#e8e4dc', shirt: '#8a6a3a', pants: '#4a4040', shoes: '#2a2020', hat: '#5a4a3a', band: '#2a2020' }
};
const PERSON_CACHE = {};
/* Overworld people: 16x25, a big shaded head, two-tone hair with a highlight,
   sleeves and hands, a belt, shaded trousers and shoes. No noses. */
function personSprite(look, dir, frame) {
  const key = look + dir + frame;
  if (PERSON_CACHE[key]) return PERSON_CACHE[key];
  if (dir === 'right') return PERSON_CACHE[key] = flipH(personSprite(look, 'left', frame));
  const L = LOOKS[look] || LOOKS.player;
  const c = mkCanvas(16, 25), g = c.getContext('2d');
  const R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  const d = dir, st = frame, eye = '#2a1e22';
  const sk = L.skin, skS = shade(sk, -0.16), hr = L.hair, hrH = shade(hr, 0.28), hrS = shade(hr, -0.25);
  const sh = L.shirt, shS = shade(sh, -0.22), shH = shade(sh, 0.18), pa = L.pants, paS = shade(pa, -0.22), so = L.shoes, soH = shade(so, 0.3);
  const belt = shade(pa, -0.4);
  /* legs and shoes (rows 18-23) */
  if (d === 'down' || d === 'up') {
    const ll = st === 1 ? 1 : 0, rl = st === 2 ? 1 : 0;
    R(5, 18, 2, 4 - ll, pa); R(9, 18, 2, 4 - rl, paS); R(5, 18, 1, 3 - ll, shade(pa, 0.12));
    R(4, 22 - ll, 3, 2, so); R(9, 22 - rl, 3, 2, so); R(4, 22 - ll, 1, 1, soH); R(9, 22 - rl, 1, 1, soH);
  } else if (st === 0) {
    R(6, 18, 3, 4, pa); R(8, 18, 1, 4, paS); R(5, 22, 4, 2, so); R(5, 22, 1, 1, soH);
  } else {
    const a = st === 1;
    R(a ? 4 : 5, 18, 2, 4, pa); R(a ? 9 : 8, 18, 2, 4, paS);
    R(a ? 3 : 4, 22, 3, 2, so); R(a ? 9 : 8, 22, 3, 2, shade(so, -0.15)); R(a ? 3 : 4, 22, 1, 1, soH);
  }
  /* body (rows 12-17) */
  if (d === 'down' || d === 'up') {
    R(4, 12, 8, 5, sh); R(4, 13, 1, 3, shH); R(11, 12, 1, 5, shS); R(4, 16, 8, 1, shS);
    R(4, 17, 8, 1, belt); if (d === 'down') R(7, 17, 2, 1, '#d8b040');
    const la = st === 1 ? -1 : 0, ra = st === 2 ? -1 : 0;
    R(3, 12, 1, 4 + la, shH); R(12, 12, 1, 4 + ra, shS);
    R(3, 16 + la, 1, 1, sk); R(12, 16 + ra, 1, 1, skS);
    if (d === 'down') { R(7, 12, 2, 1, sk); R(6, 12, 1, 1, shH); R(9, 12, 1, 1, shH); }
    if (L.scarf && d === 'down') { R(5, 12, 6, 1, L.scarf); R(8, 13, 2, 2, L.scarf); R(9, 13, 1, 2, shade(L.scarf, -0.2)); }
    if (L.scarf && d === 'up') R(5, 12, 6, 1, L.scarf);
  } else {
    R(5, 12, 6, 5, sh); R(5, 13, 1, 3, shH); R(10, 12, 1, 5, shS); R(5, 16, 6, 1, shS); R(5, 17, 6, 1, belt);
    if (st === 1) { R(3, 13, 2, 3, shH); R(3, 16, 2, 1, sk); }
    else if (st === 2) { R(9, 13, 2, 3, shS); R(10, 16, 1, 1, skS); }
    else { R(7, 13, 2, 3, shS); R(7, 16, 2, 1, sk); }
    if (L.scarf) { R(5, 12, 4, 1, L.scarf); R(9, 12, 2, 2, L.scarf); }
  }
  /* head (rows 2-11) */
  if (d === 'down') {
    if (L.long) { R(3, 6, 10, 7, hrS); }
    R(4, 2, 8, 1, hr); R(3, 3, 10, 3, hr);
    R(4, 6, 8, 5, sk); R(5, 11, 6, 1, sk); R(11, 6, 1, 5, skS); R(5, 11, 6, 1, skS);
    R(4, 6, 3, 1, hr); R(8, 6, 4, 1, hr); R(4, 7, 1, 1, hr); R(11, 7, 1, 1, hr);
    R(3, 6, 1, L.long ? 6 : 3, hr); R(12, 6, 1, L.long ? 6 : 3, hrS);
    R(5, 3, 4, 1, hrH); R(4, 4, 2, 1, hrH);
    R(5, 8, 1, 2, eye); R(10, 8, 1, 2, eye); R(7, 10, 2, 1, shade(sk, -0.3));
    if (L.mask) R(4, 9, 8, 2, L.mask);
  } else if (d === 'up') {
    R(4, 2, 8, 1, hr); R(3, 3, 10, L.long ? 10 : 8, hr);
    R(5, 3, 4, 1, hrH); R(4, 4, 2, 1, hrH); R(12, 4, 1, L.long ? 8 : 6, hrS);
    R(4, 10 + (L.long ? 2 : 0), 8, 1, hrS);
    if (!L.long) R(6, 11, 4, 1, skS);
  } else {
    R(4, 2, 8, 1, hr); R(3, 3, 10, 3, hr);
    R(3, 6, 6, 5, sk); R(4, 11, 4, 1, skS); R(8, 7, 1, 3, skS);
    R(9, 6, 4, L.long ? 7 : 4, hr); R(12, 6, 1, L.long ? 7 : 4, hrS); R(3, 6, 4, 1, hr);
    R(5, 3, 4, 1, hrH); R(4, 4, 2, 1, hrH);
    R(4, 8, 1, 2, eye);
    if (L.mask) R(3, 9, 6, 2, L.mask);
  }
  if (L.spiky) { R(4, 1, 1, 1, hr); R(7, 1, 2, 1, hr); R(11, 1, 1, 1, hr); R(7, 1, 1, 1, hrH); if (d === 'left') R(13, 3, 1, 2, hr); }
  if (L.crest) { R(6, 0, 2, 2, L.crest); R(8, 1, 2, 1, L.crest); }
  if (L.hat) {
    const hd = shade(L.hat, -0.25), hh = shade(L.hat, 0.18);
    if (d === 'left') { R(4, 1, 8, 4, L.hat); R(1, 5, 13, 2, L.hat); R(1, 6, 13, 1, hd); R(4, 4, 8, 1, L.band); R(5, 1, 4, 1, hh); }
    else { R(4, 1, 8, 4, L.hat); R(1, 5, 14, 2, L.hat); R(1, 6, 14, 1, hd); R(4, 4, 8, 1, L.band); R(5, 1, 5, 1, hh); R(11, 2, 1, 2, hd); }
  } else if (L.cap) {
    const cd = shade(L.cap, -0.25);
    R(3, 2, 10, 4, L.cap); R(5, 2, 4, 1, shade(L.cap, 0.22)); R(12, 3, 1, 3, cd);
    if (d === 'down') R(3, 5, 10, 1, cd);
    else if (d === 'left') R(0, 5, 5, 1, cd);
  } else if (L.beanie) {
    R(3, 1, 10, 5, L.beanie); R(3, 5, 10, 1, shade(L.beanie, 0.2)); R(5, 1, 3, 1, shade(L.beanie, 0.2)); R(12, 2, 1, 3, shade(L.beanie, -0.25));
  }
  return PERSON_CACHE[key] = pixelize(c, null, true, '#2b1f22');
}

/* Battle portraits: 48x64 full-body trainers with lifelike proportions, about five heads
   tall: a smaller head, a neck, broad shoulders tapering to the waist, two-part arms with
   hands, a belt, legs with knees and proper shoes. Drawn with shapes, then shaded and
   outlined like the Wildlings; the face goes on afterwards as crisp pixels.
   back=true draws the player from behind. */
const TRAINER_CACHE = {};
function trainerSprite(look, back = false) {
  const key = look + (back ? '@b' : '');
  if (TRAINER_CACHE[key]) return TRAINER_CACHE[key];
  const L = LOOKS[look] || LOOKS.player, p = new Painter(48, 1, 64);
  const sk = L.skin, skS = shade(sk, -0.14), hr = L.hair, sh = L.shirt, shS = shade(sh, -0.16), shD = shade(sh, -0.32), pa = L.pants, paS = shade(pa, -0.14), so = L.shoes;
  const hx = 24, hy = 11;
  // long hair falls behind the shoulders
  if (L.long) p.e(hx, back ? 19 : 18, 6.4, back ? 10 : 9, hr);
  // legs: thighs, knees and shins with a seam between them, then shoes with soles
  p.p([17.4, 38, 23.6, 38, 23.2, 48, 22.8, 58, 18.6, 58, 18.2, 48], pa);
  p.p([24.4, 38, 30.6, 38, 29.8, 48, 29.4, 58, 25.2, 58, 24.8, 48], paS);
  p.ln([19.6, 47.4, 21.8, 48.6], 0.8, shade(pa, -0.28)); p.ln([28.4, 47.4, 26.4, 48.6], 0.8, shade(pa, -0.32));
  p.e(20.2, 59.6, 3.6, 2.1, so); p.e(28, 59.6, 3.6, 2.1, so);
  p.r(17, 61, 7, 1, shade(so, -0.35)); p.r(24, 61, 8, 1, shade(so, -0.35));
  // arms: shoulder to elbow to wrist, cuffs, then hands
  for (const [s, k, ks] of [[-1, sh, sk], [1, shS, skS]]) {
    const sx = hx + s * 9, ex = hx + s * 10.6, wx = hx + s * 10;
    p.ln([sx, 21.5, ex, 29.5], 4.4, k); p.ln([ex, 29.5, wx, 36.4], 3.8, k);
    p.r(wx - 2, 36, 4, 1, shade(k, -0.22));
    p.e(wx, 39, 1.9, 2.4, ks);
  }
  // torso: broad shoulders with rounded caps, tapering to the waist; the far side in shade
  p.p([15.5, 20, 32.5, 20, 31, 36.5, 17, 36.5], sh);
  p.e(16, 21.5, 3, 2.6, sh); p.e(32, 21.5, 3, 2.6, shS);
  p.p([24, 20, 32.5, 20, 31, 36.5, 24, 36.5], shS);
  p.r(17, 36, 14, 2, shade(pa, -0.45)); if (!back) p.r(22.5, 36, 3, 2, '#d8b040');
  p.r(22, 15, 4, 5, skS); p.r(22, 15, 2, 5, sk);
  if (!back) {
    // collar, button placket and a chest pocket
    p.p([20.5, 19.6, 24, 23.4, 27.5, 19.6, 27.5, 21, 24, 24.6, 20.5, 21], shade(sh, 0.18));
    p.ln([24, 24.5, 24, 35.5], 0.8, shD);
    p.r(18.5, 25, 4, 3, shS); p.r(18.5, 25, 4, 1, shD);
  }
  if (back && look === 'player') {
    p.p([17.5, 22, 30.5, 22, 30, 34.5, 18, 34.5], '#7a5030'); p.r(19, 25, 10, 2, '#5a3820'); p.r(22, 28, 4, 3, '#b88a50');
    p.ln([18.5, 22, 17.5, 30], 1, '#5a3820'); p.ln([29.5, 22, 30.5, 30], 1, '#5a3820');
  }
  if (L.scarf) { p.p([19.5, 16.5, 28.5, 16.5, 28.5, 20, 19.5, 20], L.scarf); if (!back) p.p([22, 19, 27, 19, 25, 25.5], L.scarf); }
  // head and ears
  p.e(hx, hy, 5, 5.9, sk);
  if (!back) { p.e(hx - 5.1, hy + 0.6, 1.1, 1.6, skS); p.e(hx + 5.1, hy + 0.6, 1.1, 1.6, skS); }
  // hair: a cap of hair, a light fringe and locks framing the face
  if (back) p.e(hx, hy - 0.6, 5.6, 6.2, hr);
  else {
    p.e(hx, 6.8, 5.7, 3, hr);
    p.p([18.4, 7, 29.6, 7, 29.4, 11, 27.6, 8.4, 25, 9, 22.4, 8.2, 20, 9, 18.6, 11.6], hr);
    p.p([18.2, 7, 19.6, 7, 19.4, 14, 18.4, 13], hr); p.p([28.4, 7, 29.8, 7, 29.6, 13, 28.6, 14], hr);
    if (L.mask) p.p([18.8, 13.4, 29.2, 13.4, 28.6, 16.6, 24, 17.6, 19.4, 16.6], L.mask);
  }
  if (L.spiky) for (const [x, y] of [[19.5, 5.6], [22, 4], [25, 3.6], [28, 4.6], [29.6, 7]]) p.p([x - 1.8, y + 3.6, x, y - 2.2, x + 1.8, y + 3.6], hr);
  if (L.crest) p.p([22.6, 6, 24, 0, 25.4, 6], L.crest);
  if (L.hat) {
    p.e(hx, 7.4, 10.4, 2.3, L.hat); p.p([19, 7.4, 20, 1.6, 28, 1.6, 29, 7.4], L.hat); p.r(19, 4.8, 10, 1.6, L.band);
    p.e(hx, 2, 4, 0.8, shade(L.hat, -0.14));
  } else if (L.cap) {
    p.e(hx, 6.4, 6, 3.4, L.cap); if (!back) p.e(hx - 1, 8.4, 6.8, 1.4, shade(L.cap, -0.18));
  } else if (L.beanie) {
    p.e(hx, 5.8, 5.8, 4, L.beanie); p.r(18, 7.4, 12, 2, shade(L.beanie, 0.2));
  }
  const c = finishSprite(pixelize(p.c, p.pal, false), 3);
  // the face goes on after shading, as crisp pixels: eyes with catchlights, brows, nose and mouth
  if (!back) {
    const g = c.getContext('2d'), R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    R(21, 10, 2, 2, '#2a1e22'); R(26, 10, 2, 2, '#2a1e22'); R(21, 10, 1, 1, '#ffffff'); R(26, 10, 1, 1, '#ffffff');
    if (!L.hat && !L.cap && !L.beanie) { R(20, 9, 3, 1, shade(hr, -0.3)); R(26, 9, 3, 1, shade(hr, -0.3)); }
    if (!L.mask) { R(24, 12, 1, 2, shade(sk, -0.2)); R(23, 15, 3, 1, shade(sk, -0.42)); }
  }
  return TRAINER_CACHE[key] = c;
}

/* =========================================================
   ITEMS / ICONS
   ========================================================= */
const ICON_CACHE = {};
function itemIcon(id) {
  if (ICON_CACHE[id]) return ICON_CACHE[id];
  const p = new Painter(16);
  if (typeof BADGE_ART !== 'undefined' && BADGE_ART[id]) BADGE_ART[id](p);
  else if (id === 'charm' || id === 'swift') {
    const ring = id === 'charm' ? '#c8962e' : '#8a9ac8', rl = id === 'charm' ? '#f0c858' : '#c8d6f4', gem = id === 'charm' ? '#2fa09a' : '#d8443a';
    p.r(7, 1, 2, 3, ring); p.ci(8, 9, 6, ring); p.ci(8, 9, 4.8, rl); p.ci(8, 9, 3, gem); p.r(6, 7, 2, 2, '#ffffff');
  } else if (id === 'tonic' || id === 'super') {
    const liq = id === 'tonic' ? '#5ac06a' : '#b060c0';
    p.r(6, 1, 4, 2, '#a8784a'); p.r(6, 3, 4, 3, '#d8e8e8'); p.b(8, 10, 5, 5.2, liq); p.r(5, 8, 1, 3, '#ffffff');
  } else if (id === 'opalc') {
    // a silver charm set with a fire opal that flashes green, blue and red
    p.r(7, 1, 2, 3, '#9aa4b0'); p.ci(8, 9, 6, '#7a8494'); p.ci(8, 9, 4.8, '#dfe6ee'); p.ci(8, 9, 3.2, '#3a7ad8');
    p.r(6, 8, 2, 2, '#5ad8a0'); p.r(9, 9, 2, 2, '#ff6a4a'); p.r(8, 7, 1, 1, '#ffe07a'); p.r(6, 7, 1, 1, '#ffffff');
  } else if (id === 'kakadu') {
    // a tall bottle of golden Kakadu plum tonic with a leaf on the label
    p.r(6, 0, 4, 2, '#a8784a'); p.r(6, 2, 4, 2, '#d8e8e8'); p.b(8, 10, 5.5, 5.8, '#e0a81a'); p.b(8, 10, 3.2, 3.4, '#f4d050');
    p.e(8, 10, 1.6, 2.6, '#4a9a3a', 0.5); p.r(4, 7, 1, 4, '#ffffff');
  } else if (id === 'salts') {
    // a small glass jar of white smelling salts with a cork stopper
    p.r(5, 1, 6, 3, '#b88a54'); p.r(5, 1, 6, 1, '#d8a86a'); p.r(4, 4, 8, 11, '#a8c8d8'); p.r(5, 7, 6, 7, '#f4f4f8');
    p.r(6, 8, 1, 1, '#c8d8e8'); p.r(9, 10, 1, 1, '#c8d8e8'); p.r(7, 12, 1, 1, '#c8d8e8'); p.r(4, 5, 1, 9, '#e8f4fa');
  } else if (id === 'spray') {
    // a yellow citronella spray bottle with a green nozzle and a puff of mist
    p.r(5, 6, 7, 9, '#e8c828'); p.r(5, 6, 2, 9, '#f8e070'); p.r(7, 9, 3, 3, '#7ab84a');
    p.r(7, 3, 3, 3, '#3a8a4a'); p.r(10, 3, 2, 1, '#3a8a4a'); p.r(13, 2, 1, 1, '#e8f0f8'); p.r(14, 4, 1, 1, '#e8f0f8'); p.r(13, 6, 1, 1, '#e8f0f8');
  } else if (id === 'balm') {
    p.r(3, 5, 10, 9, '#f2e4c4'); p.r(2, 3, 12, 3, '#4a9a5a'); p.r(5, 8, 6, 3, '#6ab07a'); p.r(4, 6, 1, 6, '#ffffff');
  } else if (id === 'tea') {
    // a blackened billy can with a wire handle and a wisp of steam
    p.ln([4, 6, 8, 1, 12, 6], 1, '#8a8a8a'); p.r(3, 6, 10, 9, '#3a3a3a'); p.r(3, 6, 10, 2, '#5a5a5a'); p.r(4, 8, 1, 6, '#6a6a6a');
    p.r(4, 6, 8, 1, '#c88a40'); p.r(7, 2, 1, 2, '#e8e8f0'); p.r(9, 1, 1, 2, '#e8e8f0');
  } else if (id === 'biscuit') {
    // a round golden oat biscuit with a darker baked rim and oat flecks
    p.ci(8, 8.5, 6, '#a8682a'); p.ci(8, 8.5, 5, '#d8a050'); p.ci(7, 7.5, 2.5, '#e8bc6a');
    p.r(5, 6, 1, 1, '#f4dca0'); p.r(10, 7, 1, 1, '#f4dca0'); p.r(7, 11, 1, 1, '#f4dca0'); p.r(11, 10, 1, 1, '#8a5420'); p.r(5, 10, 1, 1, '#8a5420');
  } else if (id === 'damper') {
    // a crusty round loaf of campfire bread, cross-cut on top and dusted with flour
    p.b(8, 10, 6.5, 4.5, '#8a5a2a'); p.b(8, 9.5, 6, 4, '#c88a48'); p.b(7, 8, 3.5, 2, '#e0aa64');
    p.ln([6, 7, 10, 11], 0.8, '#7a4a20'); p.ln([10, 7, 6, 11], 0.8, '#7a4a20'); p.r(4, 8, 1, 1, '#f4ecdc'); p.r(11, 6, 1, 1, '#f4ecdc'); p.r(8, 6, 1, 1, '#f4ecdc');
  } else if (id === 'badge') {
    // the Leaf Badge, from Myrtle's Bush Lodge at Galah Heights
    p.e(8, 8, 5, 7.5, '#3a9a3a', 0.6); p.e(8, 8, 3.5, 6, '#7ad86a', 0.6); p.ln([4, 13, 12, 3], 1, '#2a6a2a');
  } else if (id === 'badge2') {
    p.p([8, 1, 14, 9, 12, 14, 4, 14, 2, 9], '#3a88d8'); p.p([8, 4, 11, 9, 10, 12, 6, 12, 5, 9], '#8ad8ff'); p.ln([4, 10, 6, 8, 8, 10, 10, 8, 12, 10], 1, '#ffffff');
  } else if (id === 'badge3') {
    p.p([8, 1, 15, 7, 8, 15, 1, 7], '#c8a8ff'); p.p([8, 1, 15, 7, 8, 7], '#8ae8ff'); p.p([1, 7, 8, 7, 8, 15], '#ff9ad8'); p.r(6, 4, 2, 1, '#ffffff');
  } else if (id === 'hook') {
    // a wooden handle with a hooked steel blade
    p.ln([3, 14, 8.5, 7.5], 2.4, '#8a5a34'); p.ln([4, 12.6, 7, 9], 0.8, '#b8844e'); p.r(8, 7, 2, 1, '#5a5a64');
    p.ln([9.5, 7, 10, 3, 12, 1.5, 14, 2.5, 14.5, 5, 13, 6.5], 1.1, '#b8c0c8'); p.r(11, 2, 1, 1, '#eef2f6');
  } else if (id === 'rope') {
    // a coiled rope with a steel ring to hook onto a stake
    p.ring(8, 10, 4.6, 2, '#c8a060'); p.ring(8, 10, 2.2, 1.4, '#a8803e'); p.ln([11, 13, 14, 15], 1.4, '#c8a060');
    p.ring(8, 3.4, 1.8, 1, '#8a8a94'); p.r(7, 5, 2, 1, '#a8803e'); p.r(5, 7, 1, 1, '#f0d8a0');
  } else if (id === 'ball') {
    p.r(7, 2, 2, 3, '#c8962e'); p.ci(8, 9, 5, '#c8962e'); p.ci(8, 9, 3.6, '#f0c858'); p.ci(8, 9, 2.2, '#2fa09a');
  }
  return ICON_CACHE[id] = p.done(true);
}

/* =========================================================
   TILES
   ========================================================= */
const THEMES = {
  lush: { g: '#8fd062', gd: '#6db24c', gl: '#b4e486', tg: '#5aa642', tgd: '#3f8634', tgl: '#86cf5e', tree: '#4f9a58', treeD: '#2f6a40', treeL: '#7cc070', trunk: '#efe7d8', trunkD: '#b9ad99', path: '#e4c38c', pathD: '#cca772', pathL: '#f1d8a8' },
  forest: { g: '#74b85a', gd: '#5a9c46', gl: '#97d276', tg: '#4c943e', tgd: '#34762e', tgl: '#71b955', tree: '#3f8450', treeD: '#24553a', treeL: '#68ad62', trunk: '#e3dccb', trunkD: '#a99d8a', path: '#c8a874', pathD: '#ab8c5c', pathL: '#dcc092' },
  coast: { g: '#a8d070', gd: '#88b456', gl: '#c6e292', tg: '#76a64a', tgd: '#56883a', tgl: '#98c464', tree: '#5a9a5a', treeD: '#356a40', treeL: '#84bc74', trunk: '#efe7d8', trunkD: '#b9ad99', path: '#ecd6a4', pathD: '#d6ba84', pathL: '#f6e6c2' },
  dry: { g: '#cfc274', gd: '#b1a45a', gl: '#e3d894', tg: '#a8a048', tgd: '#868036', tgl: '#c8c066', tree: '#7a9a5a', treeD: '#4e6a3c', treeL: '#a2bd78', trunk: '#f2ebde', trunkD: '#bcb09c', path: '#d88a58', pathD: '#bf7046', pathL: '#eaa676' }
};
const TILE = {
  '.': { walk: 1 }, ',': { walk: 1, grass: 1 }, '=': { walk: 1 }, 'd': { walk: 1 }, 'n': { walk: 1 }, '*': { walk: 1 },
  'T': {}, '~': { water: 1 }, 'f': {}, 'o': {}, 'L': { ledge: 1 }, 'R': {}, 'S': { sign: 1 },
  'w': {}, 'W': {}, '_': { walk: 1 }, '-': { walk: 1 }, 'g': { walk: 1 }, 'r': { walk: 1 }, 'M': { walk: 1 },
  'B': {}, 'Z': {}, 'D': {}, 'O': {}, 'c': { counter: 1 }, 'H': { counter: 1 }, 'P': {}, 'p': {}, 'G': {}, 'X': {}, '&': {},
  'K': {}, 'F': {}, 'V': {}, 'x': {}, 'b': {}, '#': {}, '+': { walk: 1 },
  'q': { walk: 1 }, 'u': { walk: 1 }, 'k': {}, 'a': {}, 'y': { walk: 1 }
};
const TILE_CACHE = {};
function tileImg(ch, theme, frame = 0, variant = 0) {
  const key = ch + theme + frame + '.' + variant;
  if (TILE_CACHE[key]) return TILE_CACHE[key];
  const c = mkCanvas(16, 16), g = c.getContext('2d');
  const T = THEMES[theme] || THEMES.lush;
  const R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  /* grass: soft mottling so a field isn't flat, little tufts of blades, and on some tiles (variants 4-7) an
     extra: clover, pebbles, tiny flowers, or a mushroom in green country and a dry twig in dry country */
  const grass = (v) => {
    R(0, 0, 16, 16, T.g);
    const r = srand(11 + v * 977), dk = shade(T.g, -0.07), lt = shade(T.g, 0.06);
    for (let i = 0; i < 7; i++) { const x = Math.floor(r() * 15), y = Math.floor(r() * 15); R(x, y, 2, 1, i & 1 ? dk : lt); }
    for (let i = 0; i < 4; i++) {
      const x = 1 + Math.floor(r() * 12), y = 3 + Math.floor(r() * 11);
      R(x, y, 1, 2, T.gd); R(x + 2, y, 1, 2, T.gd); R(x + 1, y - 1, 1, 3, T.gd); R(x + 1, y - 2, 1, 1, T.gl); R(x, y - 1, 1, 1, T.gl);
    }
    const k = v & 7, dry = theme === 'dry' || theme === 'ash' || theme === 'coast', damp = theme === 'forest' || theme === 'jungle' || theme === 'swamp';
    if (k === 4) for (const [x, y] of [[4, 9], [6, 8], [5, 10]]) { R(x, y, 2, 2, T.gl); R(x + 1, y + 1, 1, 1, T.gd); }
    else if (k === 5) { R(10, 11, 3, 2, '#a8a296'); R(10, 11, 2, 1, '#d4cec2'); R(4, 5, 2, 1, '#9a9488'); R(4, 5, 1, 1, '#c8c2b6'); }
    else if (k === 6) for (const [x, y, col] of [[3, 4, '#ffffff'], [11, 9, '#f8e070'], [7, 13, '#ffffff']]) { R(x - 1, y, 3, 1, col); R(x, y - 1, 1, 3, col); R(x, y, 1, 1, '#e8a020'); }
    else if (k === 7) {
      if (dry) { R(4, 11, 6, 1, '#8a6a44'); R(8, 10, 2, 1, '#8a6a44'); R(5, 12, 1, 1, '#6a4e30'); }
      else if (damp) { R(6, 10, 1, 3, '#efe6d2'); R(4, 8, 5, 2, '#c84a3a'); R(5, 7, 3, 1, '#c84a3a'); R(5, 8, 1, 1, '#ffffff'); R(7, 9, 1, 1, '#ffffff'); R(4, 10, 5, 1, shade(T.g, -0.15)); }
      else for (const [x, y] of [[5, 9], [7, 8], [9, 9]]) { R(x, y, 1, 3, shade(T.gd, -0.1)); R(x, y - 1, 1, 1, T.gd); }
    }
  };
  const sprite = (fn, bg) => { const p = new Painter(16); fn(p); const s = p.done(true); bg(); g.drawImage(s, 0, 0); };
  switch (ch) {
    case '.': case '#': case '+': grass(variant); break;
    case ',': {
      // tall grass: a dense field of pointed blades in three shades over a dark base, front row taller
      R(0, 0, 16, 16, T.tgd);
      const r = srand(31 + variant * 131);
      for (const [base, lo, hi] of [[8, 4, 8], [15, 4, 9]]) for (let x = 0; x < 16; x++) {
        const h = lo + Math.floor(r() * (hi - lo + 1)), col = r() < 0.3 ? T.tgl : r() < 0.55 ? T.tg : shade(T.tg, -0.1);
        R(x, base - h + 1, 1, h, col); if (r() < 0.35) R(x, base - h + 1, 1, 1, T.tgl);
      }
      for (let i = 0; i < 4; i++) R(Math.floor(r() * 16), 10 + Math.floor(r() * 4), 1, 2, T.tgd);
      break;
    }
    case '=': case 'd': case 'n': {
      // paths: packed earth with fine grit, worn patches and the odd pebble
      const base = ch === 'n' ? '#efd9a2' : ch === 'd' ? THEMES.dry.path : T.path;
      const dk = ch === 'n' ? '#dcc284' : ch === 'd' ? THEMES.dry.pathD : T.pathD;
      const lt = ch === 'n' ? '#f8ead0' : ch === 'd' ? THEMES.dry.pathL : T.pathL;
      R(0, 0, 16, 16, base);
      const r = srand(97 + variant * 31 + ch.charCodeAt(0));
      for (let i = 0; i < 2; i++) { const x = Math.floor(r() * 12), y = Math.floor(r() * 13); R(x, y, 3, 1, shade(base, -0.045)); R(x + 1, y + 1, 3, 1, shade(base, -0.045)); }
      for (let i = 0; i < 12; i++) { const x = Math.floor(r() * 16), y = Math.floor(r() * 16); R(x, y, 1, 1, r() < 0.55 ? dk : lt); }
      if (variant === 1) { R(4, 9, 2, 2, dk); R(4, 9, 1, 1, lt); R(11, 4, 2, 1, dk); }
      else if (variant === 2) { R(9, 11, 3, 2, shade(dk, -0.1)); R(9, 11, 2, 1, lt); }
      break;
    }
    case '~': {
      // water: a shade deeper towards the bottom of each tile, drifting ripples and the odd sparkle
      R(0, 0, 16, 16, '#4ba5e5'); R(0, 9, 16, 7, '#459fdf');
      const o = frame * 4;
      for (const [x, y] of [[1, 4], [9, 12], [12, 2], [5, 8]]) { const xx = (x + o) % 16; R(xx, y, 3, 1, '#8fd0f6'); R((xx + 3) % 16, y - 1, 2, 1, '#8fd0f6'); R((xx + 5) % 16, y, 1, 1, '#6ab8ee'); }
      if (frame === 1) R(6, 5, 1, 1, '#ffffff'); else if (frame === 3) R(13, 11, 1, 1, '#ffffff');
      break;
    }
    case '*': {
      // flower beds in three mixes that nod in the breeze
      grass(variant & 3);
      const sets = [[[3, 3, '#f8d838'], [11, 2, '#f05a5a'], [7, 10, '#f8d838'], [13, 11, '#ffffff'], [2, 12, '#f05a5a']],
        [[4, 4, '#c88af0'], [11, 6, '#ffffff'], [6, 11, '#c88af0'], [13, 13, '#f8d838'], [9, 2, '#ffffff']],
        [[3, 6, '#ffffff'], [9, 3, '#f8a0c0'], [12, 10, '#ffffff'], [5, 12, '#f8a0c0'], [9, 13, '#f8d838']]];
      for (const [x, y, col] of sets[variant % 3]) {
        const s = frame && (x + y) % 2 ? 1 : 0;
        R(x, y + 2, 1, 2, T.gd); R(x + 1, y + 3, 1, 1, T.gl);
        R(x - 1 + s, y, 3, 1, col); R(x + s, y - 1, 1, 3, col); R(x + s, y, 1, 1, col === '#f8d838' ? '#e8a020' : '#f8e070');
      }
      break;
    }
    case 'T':
      sprite(p => {
        p.r(7, 11, 2, 5, T.trunk); p.r(8, 11, 1, 5, T.trunkD);
        p.ci(8, 7, 6.5, T.treeD); p.ci(7.3, 6.2, 5.6, T.tree); p.ci(5, 4, 2.4, T.treeL); p.ci(10.5, 4.5, 1.6, T.treeL);
        p.ci(11, 9, 1.8, T.treeD); p.r(4, 8, 1, 1, T.treeL);
      }, () => grass(2));
      break;
    case 'o': sprite(p => { p.e(8, 13.5, 6.5, 2, shade(T.gd, -0.2)); p.b(8, 9, 6.5, 5.5, '#a29888'); p.e(6, 6.5, 3, 2, '#d0c8bc'); p.e(10.5, 11.5, 3, 1.4, '#857b6d'); p.r(4, 10, 2, 1, T.gd); p.r(5, 9, 1, 1, T.gl); p.r(11, 6, 1, 1, '#eae4da'); }, () => grass(1)); break;
    case 'f': sprite(p => { p.r(1, 5, 14, 2, '#c08a50'); p.r(1, 10, 14, 2, '#a87440'); p.r(2, 3, 2, 12, '#b07a44'); p.r(12, 3, 2, 12, '#b07a44'); p.r(2, 3, 2, 1, '#d8a868'); p.r(12, 3, 2, 1, '#d8a868'); }, () => grass(0)); break;
    case 'S': sprite(p => { p.r(7, 9, 2, 6, '#7a5030'); p.r(8, 9, 1, 6, '#5a3a20'); p.r(2, 2, 12, 8, '#c89058'); p.r(3, 3, 10, 6, '#ddb07a'); p.r(2, 9, 12, 1, '#a06a38'); p.r(4, 4, 8, 1, '#8a5a30'); p.r(4, 6, 6, 1, '#8a5a30'); p.r(3, 3, 1, 1, '#8a6a44'); p.r(12, 3, 1, 1, '#8a6a44'); p.r(3, 8, 10, 1, '#e8c490'); }, () => grass(0)); break;
    case 'L': {
      // a ledge: a grassy lip with tufts hanging over a short earth bank
      grass(1);
      R(0, 8, 16, 1, T.gl); R(0, 9, 16, 4, shade(T.gd, -0.12));
      for (let x = 1; x < 16; x += 3) R(x, 10, 1, 2, shade(T.gd, -0.3));
      R(0, 13, 16, 2, shade(T.gd, -0.3)); R(0, 15, 16, 1, shade(T.gd, -0.45));
      for (const x of [2, 7, 12]) { R(x, 7, 1, 3, T.gd); R(x + 1, 8, 1, 2, T.gl); }
      break;
    }
    case 'R': {
      // a rock wall: dark basalt in ash country, red rock everywhere else, in lit, cracked boulders
      const ash = theme === 'ash', C3 = ash ? ['#4e464c', '#5c5458', '#625a60', '#2a2428', '#8a8288'] : ['#c46a3e', '#b45e36', '#cc7446', '#7a3a22', '#e8996a'];
      R(0, 0, 16, 16, C3[3]);
      const pr = new Painter(16);
      pr.b(4.5, 4.5, 5, 4.2, C3[0]); pr.b(12.5, 5, 4, 4.5, C3[1]); pr.b(8.5, 12, 6.5, 4.2, C3[2]); pr.b(1.5, 12, 2.5, 3.5, C3[1]); pr.b(15, 13, 2, 3, C3[0]);
      pr.e(3.2, 2.8, 2.2, 1.1, C3[4]); pr.e(11.5, 3, 1.6, 1, C3[4]); pr.e(6.5, 10, 2.6, 1, C3[4]);
      pr.ln([4, 6, 6, 8, 5, 9], 0.7, C3[3]); pr.ln([10, 13, 12, 14], 0.7, C3[3]);
      g.drawImage(pr.done(true), 0, 0);
      break;
    }
    /* ---------- indoors ---------- */
    case 'w': case 'W': {
      R(0, 0, 16, 16, '#efe0c0');
      for (let x = 1; x < 16; x += 4) R(x, 0, 1, 11, '#e4d2ae');
      R(0, 11, 16, 4, '#b08860'); R(0, 11, 16, 1, '#c9a27a'); R(0, 15, 16, 1, '#7a5a3a');
      if (ch === 'W') { R(3, 1, 10, 8, '#8a6a4a'); R(4, 2, 8, 6, '#a8d8f0'); R(8, 2, 1, 6, '#8a6a4a'); R(4, 5, 8, 1, '#8a6a4a'); R(5, 3, 2, 1, '#e6f6ff'); }
      break;
    }
    case '_': case 'r': case 'M': case 'Z': case 'D': case 'O': case 'P': case 'p': case 'K': case 'F': case 'V': case 'B': case 'b': case '&': {
      R(0, 0, 16, 16, '#d4a46a');
      for (let y = 3; y < 16; y += 4) R(0, y, 16, 1, '#bc8c54');
      R(5, 0, 1, 3, '#bc8c54'); R(12, 4, 1, 3, '#bc8c54'); R(3, 8, 1, 3, '#bc8c54'); R(10, 12, 1, 3, '#bc8c54');
      if (ch === 'r') { R(0, 0, 16, 16, '#7a8ac8'); R(1, 1, 14, 14, '#8e9ed8'); R(3, 3, 10, 10, '#7a8ac8'); R(5, 5, 6, 6, '#e8c860'); R(6, 6, 4, 4, '#7a8ac8'); }
      if (ch === 'M') { R(1, 3, 14, 11, '#a83a2e'); R(2, 4, 12, 9, '#c84a3a'); R(2, 6, 12, 1, '#e8c860'); R(2, 10, 12, 1, '#e8c860'); }
      if (ch === 'Z') { R(1, 0, 14, 16, '#8a5a3a'); R(2, 1, 12, 4, '#f6f2ea'); R(2, 5, 12, 10, '#4a7ab8'); R(2, 5, 12, 1, '#6a9ad8'); R(2, 9, 12, 1, '#3a68a0'); }
      if (ch === 'D' || ch === 'O') { R(0, 2, 16, 10, '#9a6a3e'); R(0, 2, 16, 8, '#b88250'); R(0, 2, 16, 1, '#d8a470'); R(1, 12, 2, 4, '#7a4e2c'); R(13, 12, 2, 4, '#7a4e2c'); }
      if (ch === 'P') { R(2, 6, 12, 8, '#9a6a3e'); R(3, 0, 10, 8, '#5a5a66'); R(4, 1, 8, 5, '#5ab0e0'); R(5, 2, 3, 1, '#c8ecff'); R(6, 8, 4, 1, '#3a3a44'); }
      if (ch === 'p') { R(4, 10, 8, 6, '#c06a3a'); R(4, 10, 8, 1, '#d88a5a'); const pp = new Painter(16); pp.ci(8, 6, 5, '#3f8a48'); pp.ci(6, 5, 2.5, '#5aaa5a'); pp.ci(11, 7, 2, '#5aaa5a'); g.drawImage(pp.done(true), 0, 0); }
      if (ch === 'K') { R(1, 2, 14, 14, '#9aa0aa'); R(1, 2, 14, 4, '#5a606a'); R(3, 3, 4, 2, '#2a2a30'); R(9, 3, 4, 2, '#2a2a30'); R(3, 8, 10, 6, '#7a808a'); R(4, 9, 8, 1, '#c8ccd4'); }
      if (ch === 'F') { R(2, 0, 12, 16, '#e8ecf0'); R(2, 6, 12, 1, '#a8b0bc'); R(11, 2, 1, 3, '#a8b0bc'); R(11, 8, 1, 4, '#a8b0bc'); R(13, 0, 1, 16, '#c8d0dc'); }
      if (ch === 'V') { R(3, 12, 10, 4, '#7a4e2c'); R(1, 2, 14, 10, '#2a2a30'); R(2, 3, 12, 8, '#3a5a8a'); R(3, 4, 3, 1, '#8ab0e0'); }
      if (ch === 'B') { R(0, 0, 16, 16, '#7a4e2c'); R(1, 1, 14, 6, '#4a2e1a'); R(1, 9, 14, 6, '#4a2e1a'); const cols = ['#c84a3a', '#4a8ac0', '#e8c040', '#5aa05a', '#a060c0', '#e0e0e0']; for (let i = 0; i < 6; i++) { R(2 + i * 2, 2 + (i % 2), 2, 5 - (i % 2), cols[i]); R(2 + i * 2, 10 + ((i + 1) % 2), 2, 5 - ((i + 1) % 2), cols[(i + 3) % 6]); } }
      if (ch === 'b') { R(1, 3, 14, 11, '#6a8a5a'); R(1, 3, 14, 3, '#7a9a6a'); R(1, 13, 2, 3, '#5a3a24'); R(13, 13, 2, 3, '#5a3a24'); }
      /* the Sanctuary Burrow: a hollow log lying against the wall, mossy on top, its open end facing the room.
         Old burrows run from it all the way to the Sanctuary, and a pair of eyes watches from the dark inside
         (frame 1 is a blink) */
      if (ch === '&') {
        R(2, 13, 14, 2, '#b88a52');
        R(5, 4, 11, 10, '#6a4224'); R(5, 4, 11, 8, '#8a5a32'); R(5, 4, 11, 2, '#a8723f');
        R(8, 6, 1, 5, '#6a4224'); R(11, 5, 1, 6, '#6a4224'); R(14, 6, 1, 4, '#6a4224'); R(9, 11, 3, 1, '#7a4e2c');
        const pp = new Painter(16);
        pp.e(5, 8.5, 3.6, 4.8, '#d8b080'); pp.e(5, 8.5, 2.7, 3.8, '#c09060'); pp.e(5.2, 8.8, 2, 3, '#2a1a10');
        pp.e(10, 3.6, 3.2, 1.2, '#4f9a50'); pp.e(13, 3.4, 2, 1, '#6ab868', -0.4); pp.e(7.5, 3.8, 1.4, 0.8, '#6ab868', 0.4);
        g.drawImage(pp.done(true), 0, 0);
        R(4, 6, 1, 1, '#e0c090'); R(10, 2, 1, 1, '#8ad080');
        if (!frame) { R(4, 8, 1, 1, '#f8e070'); R(6, 8, 1, 1, '#f8e070'); }
        R(1, 14, 2, 1, '#c89040'); R(13, 15, 2, 1, '#a8a040');
      }
      break;
    }
    case '-': { R(0, 0, 16, 16, '#ecebe4'); R(0, 0, 8, 8, '#dedcd2'); R(8, 8, 8, 8, '#dedcd2'); break; }
    case 'c': case 'H': {
      R(0, 0, 16, 16, '#d4a46a');
      R(0, 2, 16, 14, '#9a6a3e'); R(0, 2, 16, 5, '#f0dcb0'); R(0, 2, 16, 1, '#fff2d0'); R(0, 7, 16, 1, '#7a4e2c');
      for (let x = 2; x < 16; x += 5) R(x, 9, 1, 6, '#86582e');
      if (ch === 'H') { R(2, 0, 12, 6, '#d8dde4'); R(2, 0, 12, 1, '#f2f4f8'); for (let i = 0; i < 3; i++) { R(3 + i * 4, 2, 3, 3, ['#e05a5a', '#5ac06a', '#5a9ae0'][i]); R(3 + i * 4, 2, 1, 1, '#ffffff'); } }
      break;
    }
    case 'g': case 'G': case 'X': {
      R(0, 0, 16, 16, '#bfe0f0');
      R(0, 0, 16, 1, '#a6cfe6'); R(0, 0, 1, 16, '#a6cfe6');
      if (variant === 1) { R(4, 6, 6, 2, '#e4f4fb'); R(6, 5, 3, 1, '#e4f4fb'); R(9, 7, 3, 1, '#e4f4fb'); }
      if (ch === 'G') { const pp = new Painter(16); pp.r(3, 11, 10, 5, '#9aa4b4'); pp.r(3, 11, 10, 1, '#c4ccd8'); pp.e(8, 7, 4, 4.5, '#d8dee8'); pp.p([8, 3, 15, 1, 11, 7], '#c4ccd8'); pp.p([8, 3, 1, 1, 5, 7], '#c4ccd8'); pp.p([5, 6, 2, 7, 5, 8], '#e8b030'); pp.ci(6, 5, 0.8, '#2a2a30'); g.drawImage(pp.done(true), 0, 0); }
      if (ch === 'X') { R(3, 0, 10, 16, '#f4f0e6'); R(3, 0, 2, 16, '#ffffff'); R(11, 0, 2, 16, '#d6d0c2'); R(2, 0, 12, 2, '#e0dacc'); R(2, 14, 12, 2, '#e0dacc'); }
      break;
    }
    case 'q': {
      R(0, 0, 16, 16, '#d6eef2');
      R(0, 0, 16, 1, '#b4d6e0'); R(0, 8, 16, 1, '#b4d6e0'); R(0, 0, 1, 16, '#b4d6e0'); R(8, 0, 1, 8, '#b4d6e0'); R(4, 8, 1, 8, '#b4d6e0'); R(12, 8, 1, 8, '#b4d6e0');
      if (variant) R(3, 3, 2, 1, '#f2fbfd');
      break;
    }
    case 'u': case 'k': case 'a': {
      R(0, 0, 16, 16, '#e6c696'); R(0, 0, 16, 1, '#d4ae7c'); R(0, 0, 1, 16, '#d4ae7c');
      const r = srand(41 + variant); for (let i = 0; i < 5; i++) R(Math.floor(r() * 15), Math.floor(r() * 15), 1, 1, '#d0a878');
      if (ch === 'k') { const pp = new Painter(16); pp.b(8, 9, 7, 6, '#a87a58'); pp.r(4, 6, 3, 1, '#d0a888'); g.drawImage(pp.done(true), 0, 0); }
      if (ch === 'a') {
        const pp = new Painter(16); pp.p([2, 15, 5, 5, 8, 15], OPAL[0]); pp.p([6, 15, 9, 1, 12, 15], OPAL[1]); pp.p([10, 15, 13, 7, 15, 15], OPAL[2]); pp.r(8, 5, 1, 3, '#ffffff');
        g.drawImage(pp.done(true), 0, 0);
        if (frame) { R(12, 3, 1, 3, '#ffffff'); R(11, 4, 3, 1, '#ffffff'); } else { R(3, 8, 1, 1, '#ffffff'); }
      }
      break;
    }
    case 'y': { R(0, 0, 16, 16, '#a87850'); for (let y = 3; y < 16; y += 4) R(0, y, 16, 1, '#7a5434'); R(3, 1, 1, 1, '#c8986a'); R(10, 5, 1, 1, '#c8986a'); R(6, 13, 1, 1, '#c8986a'); break; }
    case 'x': default: R(0, 0, 16, 16, '#000'); break;
  }
  return TILE_CACHE[key] = c;
}
let _grassOverlay = {};
function grassOverlay(theme) {
  if (_grassOverlay[theme]) return _grassOverlay[theme];
  const T = THEMES[theme] || THEMES.lush, c = mkCanvas(16, 16), g = c.getContext('2d');
  const R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  // the front row of blades, drawn over whoever is standing in the tall grass
  const r = srand(977);
  for (let x = 0; x < 16; x++) { const h = 3 + Math.floor(r() * 5), col = r() < 0.3 ? T.tgl : r() < 0.55 ? T.tg : shade(T.tg, -0.1); R(x, 16 - h, 1, h, col); if (r() < 0.35) R(x, 16 - h, 1, 1, T.tgl); }
  return _grassOverlay[theme] = c;
}
/* trees: a trunk and a layered canopy (a dark mass, lit clumps, highlights and leaf specks) in three shapes,
   22x26 so the canopy spreads past its tile; the map draws them row by row so a forest overlaps into a wall */
const TREE_CACHE = {};
function treeImg(theme, v) {
  const key = theme + v;
  if (TREE_CACHE[key]) return TREE_CACHE[key];
  const T = THEMES[theme] || THEMES.lush, p = new Painter(22, 1, 26);
  const cl = [[[11, 12, 9.5, 8], [7, 9, 6, 5.5], [15, 9, 6, 5.5], [11, 5, 6.5, 5]],
    [[11, 13, 8.5, 9], [8, 8, 5.5, 6], [14, 9, 5.5, 6], [11, 3.5, 5, 4.5]],
    [[11, 12, 10.5, 7.5], [6, 10, 5.5, 5], [16, 10, 5.5, 5], [11, 6, 7, 5]]][((v % 3) + 3) % 3];
  p.r(9, 17, 4, 8, T.trunk); p.r(11, 17, 2, 8, T.trunkD); p.r(8, 24, 6, 1, T.trunkD); p.r(9, 19, 1, 2, shade(T.trunk, 0.12));
  p.e(cl[0][0], cl[0][1], cl[0][2], cl[0][3], T.treeD);
  for (const [x, y, rx, ry] of cl.slice(1)) p.e(x, y - 0.5, rx, ry, T.tree);
  for (const [x, y, rx, ry] of cl.slice(1)) p.e(x - rx * 0.3, y - ry * 0.4, rx * 0.45, ry * 0.4, T.treeL);
  p.e(11, cl[0][1] + cl[0][3] * 0.55, cl[0][2] * 0.8, 2.2, shade(T.treeD, -0.12));
  const r = srand(7 + v * 13);
  for (let i = 0; i < 7; i++) p.r(4 + Math.floor(r() * 14), 3 + Math.floor(r() * 12), 1, 1, i & 1 ? T.treeL : T.treeD);
  return TREE_CACHE[key] = p.done(true);
}
/* where a path meets grass, a ragged fringe of grass creeps over the path's edge so it isn't a hard square
   line; side 0 top, 1 right, 2 bottom, 3 left */
const FRINGE_CACHE = {};
function fringeImg(theme, side) {
  const key = theme + side;
  if (FRINGE_CACHE[key]) return FRINGE_CACHE[key];
  const T = THEMES[theme] || THEMES.lush, c = mkCanvas(16, 16), g = c.getContext('2d'), r = srand(5 + side * 17);
  const P = (i, j, col) => { g.fillStyle = col; const [x, y] = [[i, j], [15 - j, i], [i, 15 - j], [j, i]][side]; g.fillRect(x, y, 1, 1); };
  for (let i = 0; i < 16; i++) {
    const h = 1 + Math.floor(r() * 2.6);
    for (let j = 0; j < h; j++) P(i, j, j === h - 1 ? T.gd : T.g);
    if (r() < 0.4) P(i, h, 'rgba(0,0,0,0.12)');
  }
  return FRINGE_CACHE[key] = c;
}
// the tips of tall grass poking up over the top edge of a patch
const TIPS_CACHE = {};
function tipsImg(theme) {
  if (TIPS_CACHE[theme]) return TIPS_CACHE[theme];
  const T = THEMES[theme] || THEMES.lush, c = mkCanvas(16, 4), g = c.getContext('2d'), r = srand(61);
  for (let x = 0; x < 16; x++) { const h = Math.floor(r() * 4); if (!h) continue; g.fillStyle = r() < 0.4 ? T.tgl : T.tg; g.fillRect(x, 4 - h, 1, h); }
  return TIPS_CACHE[theme] = c;
}

/* =========================================================
   BUILDINGS
   ========================================================= */
const BUILDINGS = {
  house: { w: 5, h: 4, doors: [2] },
  lab: { w: 7, h: 5, doors: [3] },
  station: { w: 6, h: 5, doors: [2, 3] },
  lodge: { w: 7, h: 6, doors: [3] }
};
const BUILD_CACHE = {};
function buildingImg(type, roof, emblem) {
  const key = type + (roof || '') + (emblem || '');
  if (BUILD_CACHE[key]) return BUILD_CACHE[key];
  const bd = BUILDINGS[type], c = mkCanvas(bd.w * 16, bd.h * 16), g = c.getContext('2d');
  const R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  const W_ = bd.w * 16, H_ = bd.h * 16;
  const roofRows = (y0, y1, col, slope) => {
    const rd = shade(col, -0.25);
    for (let y = y0; y < y1; y++) { const ins = Math.round((y1 - 1 - y) * slope); R(ins, y, W_ - ins * 2, 1, (y - y0) % 5 === 4 ? rd : col); }
    for (let y = y0 + 5; y < y1; y += 5) for (let x = ((y / 5) % 2 ? 3 : 7); x < W_; x += 9) { const ins = Math.round((y1 - 1 - y) * slope); if (x > ins && x < W_ - ins) R(x, y - 4, 1, 4, rd); }
    R(Math.round((y1 - 1 - y0) * slope) + 1, y0, W_ - 2 * Math.round((y1 - 1 - y0) * slope) - 2, 2, shade(col, 0.18));
    R(4, y1, W_ - 8, 2, 'rgba(60,40,20,.25)');
  };
  const win = (x, y, w = 14, h = 12) => {
    R(x, y, w, h, '#7a5a3a'); R(x + 1, y + 1, w - 2, h - 2, '#9fd4ee'); R(x + (w >> 1), y + 1, 1, h - 2, '#7a5a3a'); R(x + 1, y + (h >> 1), w - 2, 1, '#7a5a3a');
    R(x + 2, y + 2, 3, 1, '#e0f6ff'); R(x - 1, y + h, w + 2, 2, '#c8b08a');
  };
  if (type === 'house') {
    const rf = roof || '#c8503a';
    R(4, 28, 72, 36, '#f2e4c4'); for (let x = 4; x < 76; x += 8) R(x, 30, 1, 34, '#e4d2ac'); R(4, 60, 72, 4, '#cdb88e');
    R(56, 0, 8, 12, '#a85a40'); R(55, 0, 10, 2, '#7a3e2c');
    roofRows(4, 30, rf, 0.22);
    win(10, 38); win(56, 38);
    R(9, 52, 16, 3, '#6a9a4a'); R(10, 51, 2, 2, '#f05a5a'); R(15, 51, 2, 2, '#f8d838'); R(20, 51, 2, 2, '#f05a5a');
    R(55, 52, 16, 3, '#6a9a4a'); R(57, 51, 2, 2, '#f8d838'); R(62, 51, 2, 2, '#f05a5a'); R(67, 51, 2, 2, '#f8d838');
    R(32, 44, 16, 20, '#5a3a24'); R(33, 45, 14, 19, '#8a5532'); R(35, 47, 10, 6, '#9c643c'); R(35, 55, 10, 7, '#9c643c'); R(44, 55, 2, 2, '#f0c040'); R(30, 62, 20, 2, '#c8bca8');
  } else if (type === 'lab') {
    R(4, 32, 104, 48, '#d9b98a'); for (let y = 36; y < 80; y += 5) R(4, y, 104, 1, '#c4a170'); R(4, 74, 104, 6, '#b8956a');
    roofRows(4, 32, '#4d8a6a', 0.3);
    for (let i = 0; i < 3; i++) { R(20 + i * 26, 12, 20, 12, '#2c3e66'); R(21 + i * 26, 13, 18, 10, '#3a5288'); R(30 + i * 26, 12, 1, 12, '#5a78b0'); R(20 + i * 26, 18, 20, 1, '#5a78b0'); }
    win(10, 44, 26, 16); win(76, 44, 26, 16);
    R(40, 35, 32, 9, '#5a3a24'); R(41, 36, 30, 7, '#f0e0b8'); R(52, 37, 8, 5, '#5f9a5a'); R(55, 36, 2, 2, '#5f9a5a');
    R(48, 58, 16, 22, '#3f5f50'); R(49, 59, 14, 21, '#5a8a72'); R(55, 59, 1, 21, '#3f5f50'); R(52, 68, 2, 2, '#f0c040'); R(58, 68, 2, 2, '#f0c040');
    R(46, 78, 20, 2, '#c8bca8');
  } else if (type === 'station') {
    R(4, 32, 88, 48, '#f4ead6'); R(4, 70, 88, 10, '#e0d0b0'); R(4, 32, 88, 4, '#e0703a'); R(4, 35, 88, 1, '#b85428');
    roofRows(4, 32, '#4f9a52', 0.26);
    const pp = new Painter(18); pp.ci(9, 9, 8, '#ffffff'); pp.e(9, 9, 3.5, 6, '#4f9a52', 0.6); pp.r(8, 9, 1, 6, '#2f6a32'); g.drawImage(pp.done(true), 39, 9);
    win(10, 44, 16, 14); win(70, 44, 16, 14);
    R(31, 52, 34, 28, '#5a6a72'); R(33, 54, 14, 26, '#a8daf0'); R(49, 54, 14, 26, '#a8daf0'); R(35, 56, 3, 10, '#e2f6ff'); R(51, 56, 3, 10, '#e2f6ff');
    R(30, 50, 36, 3, '#e0703a');
  } else if (type === 'lodge') {
    R(6, 38, 100, 58, '#eadcc4');
    for (let y = 42; y < 96; y += 6) { R(6, y, 100, 1, '#d4c4a8'); for (let x = (y / 6) % 2 ? 10 : 16; x < 106; x += 12) R(x, y - 5, 1, 5, '#d4c4a8'); }
    roofRows(2, 38, roof || '#d0683a', 0.42);
    const pp = new Painter(40, 1, 22);
    if (emblem === 'wave') { pp.ci(30, 7, 4, '#f6c040'); pp.ln([3, 15, 9, 9, 15, 7, 21, 9, 23, 13, 19, 14], 3, '#ffffff'); pp.ln([14, 19, 22, 15, 30, 13, 37, 16], 2.5, '#d8f4ff'); }
    else if (typeof LODGE_EMBLEMS !== 'undefined' && LODGE_EMBLEMS[emblem]) LODGE_EMBLEMS[emblem](pp);
    else if (emblem === 'gem') { pp.p([20, 1, 31, 8, 20, 21, 9, 8], '#c8a8ff'); pp.p([20, 1, 31, 8, 20, 8], '#8ae8ff'); pp.p([9, 8, 20, 8, 20, 21], '#ff9ad8'); pp.r(17, 4, 2, 1, '#ffffff'); }
    else { pp.p([20, 20, 2, 6, 6, 4, 12, 9, 10, 2, 16, 6, 18, 0, 22, 8, 26, 2, 28, 8, 34, 4, 38, 6], '#ffffff'); pp.ci(20, 15, 4, '#f6c040'); }
    g.drawImage(pp.done(true), 36, 8);
    for (const x of [14, 90]) { R(x, 40, 8, 56, '#f6f0e4'); R(x, 40, 2, 56, '#ffffff'); R(x + 6, 40, 2, 56, '#d6d0c2'); R(x - 1, 40, 10, 3, '#d6d0c2'); R(x - 1, 92, 10, 4, '#d6d0c2'); }
    win(28, 48, 14, 14); win(70, 48, 14, 14);
    R(44, 68, 24, 28, '#4a2a18'); R(45, 69, 22, 27, '#7a4428'); R(55, 69, 2, 27, '#4a2a18'); R(47, 72, 6, 10, '#8a5434'); R(59, 72, 6, 10, '#8a5434'); R(52, 82, 2, 2, '#f0c040'); R(58, 82, 2, 2, '#f0c040');
    R(42, 94, 28, 2, '#c8bca8');
  }
  return BUILD_CACHE[key] = pixelize(c, null, true);
}

