'use strict';
/* =========================================================
   WILDBOUND — hdart.js
   Hand-detailed sprites for every Wildling family: the starters and legendaries
   first, then all the wild families in batches.
   Each one is the original design drawn at 80px, with detail placed
   on the 80px grid on top: fur tufts and strands, layered eyes, nostrils,
   mouths, claws, scale and frill texture, bark knots, crystal facets.
   ========================================================= */
const ART_HD = {};
// draw an original 64-unit design underneath, scaled to the 80-unit grid
const hdBase = (p, fn) => { p.g.save(); p.g.scale(1.25, 1.25); fn(); p.g.restore(); };
// little pointed tufts sticking out of an ellipse's edge, so fur reads as fur
function tufts(p, cx, cy, rx, ry, col, a0, a1, n, len, w = 1.5) {
  for (let i = 0; i < n; i++) {
    const a = a0 + (a1 - a0) * (i + 0.5) / n, ca = Math.cos(a), sa = Math.sin(a);
    const bx = cx + ca * rx * 0.95, by = cy + sa * ry * 0.95;
    let nx = ca / rx, ny = sa / ry; const nl = Math.hypot(nx, ny); nx /= nl; ny /= nl;
    const tx = -ny, ty = nx;
    p.p([bx + tx * w, by + ty * w, bx + nx * len + tx * w * 0.35, by + ny * len + ty * w * 0.35, bx - tx * w, by - ty * w], col);
  }
}
// short strands just inside an ellipse's edge, pointing inwards
function strands(p, cx, cy, rx, ry, col, a0, a1, n, len, depth = 0.82) {
  for (let i = 0; i < n; i++) {
    const a = a0 + (a1 - a0) * (i + 0.5) / n, ca = Math.cos(a), sa = Math.sin(a);
    const x = cx + ca * rx * depth, y = cy + sa * ry * depth;
    p.ln([x, y, x - ca * len, y - sa * len * 0.85], 1, col);
  }
}
// a layered eye: rim, iris, pupil (round or slit) and two catchlights
function hdEye(p, x, y, r, iris = '#4a3428', slit = false) {
  p.e(x, y, r, r * 1.15, '#1a1214');
  p.e(x + r * 0.08, y + r * 0.12, r * 0.74, r * 0.88, iris);
  if (slit) p.e(x + r * 0.1, y + r * 0.12, r * 0.2, r * 0.78, '#0a0608');
  else p.e(x + r * 0.12, y + r * 0.2, r * 0.42, r * 0.52, '#0a0608');
  const big = r > 2.4 ? 2 : 1;
  p.r(x - r * 0.6, y - r * 0.8, big, big, '#ffffff');
  p.r(x + r * 0.3, y + r * 0.45, 1, 1, '#dfe8ff');
}
// curved claws: [x, y, angle, length]
function clawsAt(p, list, col = '#f2ead8') {
  for (const [x, y, a, len] of list) {
    const ca = Math.cos(a), sa = Math.sin(a), w = 1.1;
    p.p([x - sa * w, y + ca * w, x + ca * len, y + sa * len, x + sa * w, y - ca * w], col);
  }
}

/* ---------------- Koalip, Gumbark, Eucalorn ---------------- */
ART_HD.koala = (p, s) => {
  hdBase(p, () => ART.koala(p, s));
  const fu = '#97a1ad', fs = '#7c8694', fl = '#b6bec9', ear = '#f6f3f0', earS = '#d6ccce', no = '#3a333d', nd = '#1e1a22', lt = '#e2e6ec', lts = '#c6cbd3';
  const lf = '#6dae58', ld = '#47853b', lv = '#a8d890', bk = '#8a6646', bkd = '#5e4430', bl = '#c0986a', cl = '#f2ead8', clS = '#b8aa90';
  if (s === 0) {
    tufts(p, 42.5, 58.75, 17.5, 15, fu, -0.9, 0.7, 5, 2.4);
    strands(p, 42.5, 58.75, 17.5, 15, fs, -0.5, 1.1, 6, 3.5);
    strands(p, 38.75, 62.5, 10, 10, lts, 1.4, 2.8, 4, 2.4);
    tufts(p, 21.25, 26.25, 10, 10, fu, 2.3, 4.9, 6, 2.6);
    tufts(p, 55, 25, 10, 10, fu, -1.7, 0.6, 6, 2.6);
    strands(p, 21.25, 27.5, 6.25, 6.25, earS, 2.3, 4.6, 5, 2.4, 0.95); strands(p, 55, 26.25, 6.25, 6.25, earS, -1.7, 0.6, 5, 2.4, 0.95);
    tufts(p, 37.5, 38.75, 17.5, 15, fu, 2.7, 3.5, 3, 2.4);
    tufts(p, 37.5, 38.75, 17.5, 15, fu, -0.25, 0.55, 3, 2.4);
    tufts(p, 37.5, 38.75, 17.5, 15, fu, -1.85, -1.3, 3, 2.2);
    strands(p, 37.5, 38.75, 17.5, 15, fs, 0.2, 1.3, 4, 3);
    hdEye(p, 27.5, 36.25, 2.8, '#4a3024'); hdEye(p, 43.75, 35.6, 2.8, '#4a3024');
    p.e(33.75, 43.75, 5.8, 7, no); p.e(31.6, 40.2, 2.2, 1.7, '#6e6478'); p.r(31, 39, 1, 1, '#a49ab4');
    p.ln([31, 47.6, 32.6, 48.8], 1, nd); p.ln([36.6, 47.6, 35, 48.8], 1, nd);
    p.ln([31, 52.6, 33.75, 53.8, 36.5, 52.6], 1, '#4a3a44');
    p.ln([15.5, 57.5, 13.5, 55.5], 1, ld); p.ln([18, 54.5, 15.6, 52.4], 1, ld); p.ln([17.4, 57, 20.6, 58.2], 1, ld); p.ln([12.6, 57.4, 15.8, 50.6], 1, lv);
    p.ln([20.5, 62.8, 25, 65, 29.5, 62.5], 1.2, fs);
    clawsAt(p, [[20.4, 60.6, 2.5, 2.4], [21.6, 62.6, 2.2, 2.4], [23.4, 64, 1.9, 2.2]], cl);
    for (const [x, y] of [[26, 72.5], [29, 73.5], [50, 72.5], [53, 73.5]]) p.ln([x, y - 1.5, x, y + 1], 1, '#565e6c');
    clawsAt(p, [[24, 74.6, 2.6, 1.8], [27.4, 75.4, 2.2, 1.8], [48, 74.6, 2.6, 1.8]], cl);
  } else if (s === 1) {
    tufts(p, 43.75, 52.5, 20, 20, fu, 1.0, 1.5, 2, 2.6);
    strands(p, 43.75, 52.5, 20, 20, fs, 1.0, 2.0, 4, 4);
    strands(p, 37.5, 57.5, 11.25, 13.75, lts, 1.5, 2.9, 4, 2.6);
    tufts(p, 18.75, 16.25, 11.25, 11.25, fu, 2.2, 4.9, 6, 2.8);
    tufts(p, 56.25, 15, 11.25, 11.25, fu, -1.8, 0.7, 6, 2.8);
    strands(p, 18.75, 17.5, 7.5, 7.5, earS, 2.3, 4.6, 6, 2.8, 0.95); strands(p, 56.25, 16.25, 7.5, 7.5, earS, -1.7, 0.6, 6, 2.8, 0.95);
    tufts(p, 37.5, 27.5, 18.75, 16.25, fu, 2.7, 3.5, 3, 2.6);
    tufts(p, 37.5, 27.5, 18.75, 16.25, fu, -0.2, 0.6, 3, 2.6);
    strands(p, 37.5, 27.5, 18.75, 16.25, fs, 0.25, 1.3, 4, 3);
    // the bark shield: knots, deeper grain and a worn light edge
    p.ln([51.5, 35, 64, 40.5], 1, bl); p.ln([55, 51, 51, 37], 1, bl);
    p.ln([57, 44, 60, 61], 1, bkd); p.ln([64, 46, 66.5, 58], 1, bkd);
    p.e(60.5, 50, 2.2, 1.6, bkd); p.e(60.5, 50, 1, 0.6, bl);
    // leaf sprout on its head
    p.ln([38.4, 14, 39, 3], 1, ld); p.ln([46, 15.5, 46.5, 5], 1, '#2e6a28');
    hdEye(p, 26.25, 25, 3, '#4a3024'); hdEye(p, 43.75, 23.75, 3, '#4a3024');
    p.ln([22.5, 20.6, 29.5, 21.4], 1.2, fs); p.ln([40.5, 19.6, 47.5, 19.2], 1.2, fs);
    p.e(32.5, 33.75, 6.5, 7.6, no); p.e(30.2, 29.6, 2.4, 1.8, '#6e6478'); p.r(29.5, 28.5, 1, 1, '#a49ab4');
    p.ln([29.6, 38.2, 31.2, 39.4], 1, nd); p.ln([35.4, 38.2, 33.8, 39.4], 1, nd);
    p.ln([29.5, 43.5, 35.5, 43.5], 1, '#4a3a44');
    p.ln([16, 63.5, 21.25, 66.4, 26.5, 63], 1.2, fs);
    clawsAt(p, [[15.4, 62.4, 2.3, 2.8], [17.8, 64.6, 2.0, 2.8], [20.6, 65.6, 1.8, 2.6]], cl);
    for (const [x, y] of [[26.5, 71], [30, 72.5], [53, 71], [56.5, 72.5]]) p.ln([x, y - 2, x, y + 1.5], 1, '#565e6c');
    clawsAt(p, [[23.6, 74.6, 2.6, 2], [27.2, 75.8, 2.2, 2], [50, 74.6, 2.6, 2]], cl);
  } else {
    tufts(p, 44, 50, 20, 21, fu, 0.4, 0.95, 3, 2.6);
    strands(p, 44, 50, 20, 21, fs, 0.45, 1.3, 4, 4);
    strands(p, 39, 55, 11, 15, lts, 1.6, 2.9, 4, 3);
    tufts(p, 37.5, 30, 16, 14.4, fu, 2.6, 3.3, 2, 2.4);
    tufts(p, 37.5, 30, 16, 14.4, fu, -0.1, 0.6, 2, 2.4);
    tufts(p, 20, 21, 9, 9, fu, 2.4, 4.3, 4, 2.4);
    tufts(p, 57.5, 20, 9, 9, fu, -1.2, 0.7, 4, 2.4);
    // bark plates: knots and a worn light edge
    p.e(29, 39, 1.8, 1.3, bkd); p.e(29, 39, 0.8, 0.5, bl); p.e(60, 41, 1.8, 1.3, bkd); p.e(60, 41, 0.8, 0.5, bl);
    p.ln([23, 36, 34, 31.5], 1, bl); p.ln([50.5, 33, 64.5, 35.5], 1, bl);
    // gumnut cups under the blossoms, and leaf midribs
    for (const [x, y] of [[22.5, 4], [31, 5], [51, 5], [65, 4], [44, 9]]) p.r(x - 1, y + 1, 2, 1, '#8a6a3a');
    for (const [x, y, a] of [[15, 4, -0.3], [34, 2, 0.5], [67.5, 6, 0.4], [46, 1, -0.5], [27.5, 7.5, -0.2], [5, 35, 0.6], [74, 22.5, -0.5], [71, 37.5, 0.9], [4, 25, -0.4]]) p.ln([x - Math.cos(a) * 2.4, y - Math.sin(a) * 2.4, x + Math.cos(a) * 2.4, y + Math.sin(a) * 2.4], 1, ld);
    // staff knots and claws with shaded bases
    p.e(15, 52, 1.2, 1.8, bkd); p.e(14.2, 30, 1, 1.5, bkd);
    clawsAt(p, [[11.6, 38, 2.9, 1.6], [11.6, 41.6, 2.9, 1.6], [11.6, 45.2, 2.9, 1.6]], clS);
    p.ln([28.6, 74.4, 31, 75.2], 1, '#565e6c'); p.ln([50.6, 74.4, 53, 75.2], 1, '#565e6c');
  }
};

/* ---------------- Frillit, Cindrill, Pyrofrill ---------------- */
ART_HD.frill = (p, s) => {
  hdBase(p, () => ART.frill(p, s));
  const sk = '#d89048', sd = '#a86a30', sc = '#b87838', be = '#f2d08c', bes = '#d8b070', rib = '#a8302a', fy = '#f8d24a', cl = '#f6ecd8', nost = '#5a3020';
  // scale texture: a lattice of small darker scales over the back
  const scales = (cx, cy, rx, ry, rot, n) => {
    const c = Math.cos(rot), sn = Math.sin(rot);
    for (let i = 0; i < n; i++) {
      const u = ((i * 0.61803) % 1) * 1.6 - 0.8, v = ((i * 0.3819 + 0.13) % 1) * 1.4 - 0.9;
      if (u * u + v * v > 0.7 || u < -0.35) continue;
      const x = cx + (u * rx) * c - (v * ry) * sn, y = cy + (u * rx) * sn + (v * ry) * c;
      p.r(x, y, 1, 1, sc); p.r(x + 1, y + 1, 1, 1, sd);
    }
  };
  // dark bands across a tapering tail, from its base (x0,y0) to its tip (x1,y1)
  const tailBands = (x0, y0, x1, y1, w0, w1, n, col) => {
    const L = Math.hypot(x1 - x0, y1 - y0), dx = (x1 - x0) / L, dy = (y1 - y0) / L;
    for (let i = 1; i <= n; i++) {
      const t = i / (n + 1), cx = x0 + dx * L * t, cy = y0 + dy * L * t, w = w0 + (w1 - w0) * t;
      p.ln([cx + dy * w, cy - dx * w, cx - dy * w, cy + dx * w], 1, col);
    }
  };
  if (s === 0) {
    scales(42.5, 57.5, 10, 13.75, -0.25, 22);
    for (let a = 0; a < 6; a++) { const an = -Math.PI * 0.95 + a * 0.55; p.ln([37.5, 40, 37.5 + Math.cos(an) * 11.5, 40 + Math.sin(an) * 9.6], 1, rib); }
    tufts(p, 37.5, 40, 12.5, 10.6, '#e2503a', -2.9, -0.2, 6, 2, 1.2);
    tailBands(48, 68, 77, 53, 4.6, 1.6, 5, sd);
    hdEye(p, 28.75, 35, 2.6, '#e8b030', true);
    p.ln([24.5, 31.8, 32, 32.6], 1.2, sd);
    p.r(16, 39, 1, 1, nost);
    clawsAt(p, [[27.6, 75.6, 2.8, 2], [30.6, 76.4, 2.4, 2], [40.6, 76, 2.7, 2]], cl);
    clawsAt(p, [[26, 57.6, 2.8, 2], [26.8, 59.4, 2.4, 2]], cl);
  } else if (s === 1) {
    scales(42.5, 55, 11.25, 16.25, -0.2, 28);
    tufts(p, 38.75, 28.75, 18.75, 16.25, '#e2503a', -3.0, -0.15, 8, 2.4, 1.4);
    for (let a = 0; a < 6; a++) { const an = -Math.PI * 0.92 + a * 0.5 + 0.22; p.ln([38.75 + Math.cos(an) * 6, 29 + Math.sin(an) * 5, 38.75 + Math.cos(an) * 13, 29 + Math.sin(an) * 11], 1, '#f6b060'); }
    tailBands(50, 67, 76, 45, 5, 1.8, 5, sd);
    p.e(76.25, 40, 1.6, 2.6, '#fff6b0');
    hdEye(p, 27.5, 28.75, 2.9, '#e8b030', true);
    p.ln([22.5, 25, 31.5, 25.6], 1.3, sd);
    p.r(13, 32, 1, 1, nost);
    clawsAt(p, [[27, 76, 2.8, 2.2], [30.4, 76.8, 2.4, 2.2], [40.6, 76.4, 2.7, 2.2]], cl);
    clawsAt(p, [[23.6, 49, 2.9, 2.2], [24.4, 51, 2.5, 2.2]], cl);
  } else {
    scales(42.5, 52.5, 13.75, 18.75, -0.15, 34);
    for (let a = 0; a < 9; a++) { const an = -Math.PI + a * 0.39 + 0.2; p.ln([38.75 + Math.cos(an) * 19, 27.5 + Math.sin(an) * 15, 38.75 + Math.cos(an) * 27, 27.5 + Math.sin(an) * 21], 1, '#fff0a0'); }
    for (const [x, y] of [[48, 37], [52, 41], [56, 45], [59.5, 50]]) p.p([x - 1.6, y + 1, x + 1.5, y - 3, x + 1.6, y + 1.4], sd);
    tailBands(51, 66, 78, 43, 5.4, 1.8, 5, sd);
    p.ln([22.5, 21.6, 32.5, 22.6], 1.4, sd);
    p.r(10, 28, 1, 1, nost);
    clawsAt(p, [[26, 77, 2.8, 2.4], [29.6, 77.8, 2.4, 2.4], [42.6, 77.6, 2.6, 2.4]], cl);
  }
};

/* ---------------- Platypup, Plashbill, Torrentypus ---------------- */
ART_HD.platy = (p, s) => {
  hdBase(p, () => ART.platy(p, s));
  const fu = '#8c5a38', fs = '#704628', fl = '#c49268', fd = '#64402a', bi = '#4c5666', bh = '#8a96aa', nd = '#262a34', ft = '#59606e', fts = '#444a56', wl = '#dff6ff';
  const tailHatch = (cx, cy, rx, ry, rot) => {
    const c = Math.cos(rot), sn = Math.sin(rot);
    for (let k = -3; k <= 3; k++) for (const sgn of [1, -1]) {
      const u0 = k * 0.28, x0 = cx + u0 * rx * c, y0 = cy + u0 * rx * sn;
      p.ln([x0 - sgn * 0.5 * ry * sn * 0.9 - c * 1.6, y0 + sgn * 0.5 * ry * c * 0.9 - sn * 1.6, x0 + sgn * 0.5 * ry * sn * 0.9 + c * 1.6, y0 - sgn * 0.5 * ry * c * 0.9 + sn * 1.6], 1, '#523420');
    }
  };
  if (s === 0) {
    tailHatch(62.5, 62.5, 12.5, 6.9, 0.15);
    tufts(p, 41.25, 60, 18.75, 12.5, fu, -1.5, -0.3, 5, 1.8);
    strands(p, 41.25, 60, 18.75, 12.5, fs, -0.4, 1.0, 6, 3);
    strands(p, 25, 55, 10.6, 9.4, fs, 0.2, 1.3, 3, 2.4);
    p.ln([4.6, 60.6, 16, 61.6], 1, nd); p.r(6, 56, 1, 1, nd); p.r(8.5, 55.6, 1, 1, nd);
    p.ln([7, 56.6, 14, 55.6], 1, bh);
    hdEye(p, 23.75, 51.25, 2.4, '#3a2418');
    for (const x of [27.5, 30, 32.5]) p.ln([x, 71.5, x - 1, 74], 1, fts);
    for (const x of [50, 52.5, 55]) p.ln([x, 71.5, x - 1, 74], 1, fts);
  } else if (s === 1) {
    tailHatch(65, 57.5, 13.75, 7.5, 0.3);
    tufts(p, 42.5, 56.25, 21.25, 15, fu, -0.6, 0.4, 3, 2);
    strands(p, 42.5, 56.25, 21.25, 15, fs, -0.3, 1.1, 7, 3.4);
    strands(p, 22.5, 48.75, 11.9, 10, fs, 0.2, 1.3, 3, 2.6);
    p.ln([0.6, 55.4, 14, 56.6], 1, nd); p.r(1.5, 50.6, 1, 1, nd); p.r(4.5, 50.2, 1, 1, nd);
    p.ln([3, 51.4, 12, 50.4], 1, bh);
    hdEye(p, 21.25, 45, 2.7, '#3a2418');
    p.ln([17.6, 41.2, 24.4, 41.8], 1.2, fs);
    for (const [x, y] of [[37, 39], [44, 33], [50, 38]]) p.ci(x, y, 0.9, wl);
    for (const x of [27.5, 30, 32.5]) p.ln([x, 71, x - 1, 74.5], 1, fts);
    for (const x of [52.5, 55, 57.5]) p.ln([x, 71, x - 1, 74.5], 1, fts);
  } else {
    // Torrentypus: fur streaks along the dive, bio-spot catchlights, spur facets, finer circuits
    const c = Math.cos(0.62), sn = Math.sin(0.62);
    for (let k = -3; k <= 3; k++) { const x = 40 + k * 4 * c, y = 45 + k * 4 * sn; p.ln([x + 2.6 * sn, y - 2.6 * c, x + 2.6 * sn + 3.2 * c, y - 2.6 * c + 3.2 * sn], 1, '#5e3e26'); }
    for (const [x, y] of [[30, 37.5], [35, 41.25], [40, 43.75], [45, 47.5], [50, 51.25], [37.5, 37.5], [47.5, 43.75]]) p.r(x - 1, y - 1, 1, 1, '#ffffff');
    p.ln([47.5, 56, 37, 66], 1, '#ffe8ff'); p.ln([59, 53.5, 62, 49.5], 1, '#ffe8ff');
    p.ln([8, 19.5, 12, 22.5, 15, 22.5], 1, '#f0ffff'); p.r(14, 21.5, 2, 2, '#f0ffff');
    for (const [x, y] of [[34, 16], [44, 12.5], [56, 14], [66, 19], [72, 22]]) p.ci(x, y, 1, '#dff6ff');
    p.ln([68.5, 38.5, 73.5, 39.5], 1, '#523420'); p.ln([68, 42.5, 74, 43.5], 1, '#523420');
  }
};

/* ---------------- the Thylarion ---------------- */
ART_HD.thylarion = (p) => {
  hdBase(p, () => ART.thylarion(p));
  const hd = '#a8442c', mus = '#8a3422', dk = '#6a2418', ru = '#ffe070', cr = '#bff4ff', ce = '#5ab8e0', th = '#fffbe8', mo = '#3a0a08', cm = '#f0d0a0';
  // muscle lines on the shoulder and haunch
  p.ln([33, 41, 36.5, 46.5, 35, 52], 1, mus); p.ln([53, 50, 58.5, 55, 59, 62], 1, mus); p.ln([44, 43, 48, 47], 1, mus);
  // ruff strands and a few tufts breaking its outline
  for (const [x0, y0, x1, y1] of [[26, 33, 29, 39], [30, 33, 33, 40], [33, 37, 36, 43], [29, 42, 31, 48], [25, 38, 26, 44]]) p.ln([x0, y0, x1, y1], 1, '#4a160e');
  tufts(p, 37.5, 46.25, 11.25, 10.6, hd, 2.0, 2.7, 3, 2);
  tufts(p, 57.5, 55, 8.75, 10.6, hd, -1.0, 0.2, 3, 2.2);
  // tail tip tuft
  p.p([69.5, 25.5, 73, 19.5, 72, 26.5], dk); p.p([71.5, 27, 75, 23, 73.5, 28.5], dk);
  // catchlights on the glowing rosettes
  for (const [x, y] of [[36, 35], [42.5, 38.75], [52.5, 47.5], [58.75, 50], [38.75, 51.25], [57.5, 58.75]]) p.r(x - 1, y - 1, 1, 1, '#fff8d0');
  // crystal sickle: facets and glints
  p.ln([18, 13, 10, 11.5, 4, 17], 1, '#ffffff'); p.ln([12, 14, 5, 20], 1, '#8ad8f0'); p.ln([16, 16, 8, 16.5], 1, '#8ad8f0');
  p.r(3, 21, 1, 1, '#ffffff'); p.r(9, 11, 1, 1, '#ffffff'); p.r(2, 25, 1, 2, '#e8fcff');
  // the mouth, relaid on whole pixels: dark gape, tongue, saw-edged teeth and long fangs
  p.r(9, 47, 10, 6, mo); p.r(18, 48, 1, 4, mo);
  p.r(11, 51, 5, 1, '#c84a50'); p.r(12, 50, 3, 1, '#c84a50');
  // upper: a long front fang, a shorter back fang and two small points; lower: a fang and two points
  p.r(9, 47, 1, 3, th); p.r(16, 47, 1, 2, th);
  p.r(12, 47, 1, 1, th); p.r(14, 47, 1, 1, th);
  p.r(11, 51, 1, 2, th); p.r(13, 52, 1, 1, th); p.r(15, 52, 1, 1, th);
  p.e(13.5, 55, 5.6, 2, '#b85030'); p.e(13.5, 55.4, 3.2, 1.2, cm);
  // whisker spots and a sharper brow
  for (const [x, y] of [[10, 45], [12.5, 45], [11, 46]]) p.r(x, y, 1, 1, '#5a2010');
  p.ln([25, 37, 15, 39.4], 1.4, '#4a160e');
  // the planted forepaw's toes and claws
  clawsAt(p, [[27.5, 73.5, 2.9, 3], [30, 75, 2.6, 2.6], [48.5, 74, 2.9, 3]], cr);
};

/* ---------------- the Bunyawl ---------------- */
ART_HD.bunyip = (p) => {
  hdBase(p, () => ART.bunyip(p));
  const fur = '#5a4c38', fd = '#382e22', fl = '#8a7458', wl = '#bfe6f8', tusk = '#f0ead0', tuskS = '#c8bea0';
  // shaggy strands over the back and down the neck, with tufts on the outline
  for (let i = 0; i < 9; i++) { const x = 34 + i * 4.4; p.ln([x, 50, x - 1.5, 57], 1, fl); }
  tufts(p, 50, 58.75, 21.25, 13.75, fur, -2.6, -0.4, 7, 2.6, 1.6);
  for (const [x0, y0, x1, y1] of [[36, 52, 31, 44], [33, 49, 28, 40], [30, 43, 26, 35], [27, 37, 25, 30]]) p.ln([x0, y0, x1, y1], 1, fl);
  tufts(p, 22.5, 26.25, 9.4, 8.1, fur, -2.4, -0.6, 4, 2.4);
  // tusks shaded on their back edge, a glint on the nose
  p.ln([12.5, 33, 11, 40.5], 1, tuskS); p.ln([18.5, 34, 17, 40.5], 1, tuskS);
  p.r(5.5, 27.5, 1, 1, '#6a5a48');
  // dripping water and ripple highlights
  for (const [x, y] of [[38, 62], [52, 63.5], [61, 62]]) { p.ci(x, y, 0.9, wl); p.r(x, y + 2, 1, 1, wl); }
  for (const [x0, x1, y] of [[12, 22, 73], [56, 66, 72]]) p.ln([x0, y, x1, y], 1, '#ffffff');
  // cattail heads get a little texture
  for (const [x, h] of [[5, 30], [8.75, 36], [72.5, 32], [76, 38]]) p.r(x + 1, h * 1.25 - 4, 1, 2, '#9a7a48');
};

/* =========================================================
   Twenty more hand-detailed families: the Lodge Leaders' signature Wildlings,
   Jarrah's and Kestrel's partners and the early-route commons.
   Detail is written in each design's own 64-unit coordinates (at64) and lands
   on the 80px grid, with lines kept 1px wide.
   ========================================================= */
// a glowing eye on the 80px grid: dark rim, glowing iris with a hot core, slit pupil, two catchlights
function hdGlow(p, x, y, r, c) {
  const core = shade(c, 0.5);
  p.e(x, y, r * 0.94, r * 1.1, shade(c, -0.66));
  p.e(x + r * 0.04, y + r * 0.08, r * 0.68, r * 0.84, c);
  p.e(x - r * 0.16, y - r * 0.14, r * 0.3, r * 0.34, core);
  p.e(x + r * 0.14, y + r * 0.2, r * 0.17, r * 0.56, shade(c, -0.6));
  p.r(x - r * 0.5, y - r * 0.66, 1, 1, '#ffffff');
  p.r(x + r * 0.32, y + r * 0.46, 1, 1, core);
}
// a toad or frog eye: rim, iris lit along the top, a horizontal pupil and two catchlights
function hdHEye(p, x, y, r, iris) {
  p.e(x, y, r * 1.05, r, '#1a1410');
  p.e(x, y + r * 0.05, r * 0.82, r * 0.78, iris);
  p.e(x - r * 0.2, y - r * 0.34, r * 0.42, r * 0.2, shade(iris, 0.4));
  p.r(x - r * 0.7, y, r * 1.4, 1, '#0a0608');
  p.r(x - r * 0.5, y - r * 0.6, 1, 1, '#ffffff');
  p.r(x + r * 0.4, y + r * 0.4, 1, 1, '#fff8d0');
}
// draw in a design's 64-unit coordinates (with its own offset and scale) on the 80px grid
function at64(p, ox = 0, oy = 0, sc = 1) {
  const k = 1.25, X = x => (ox + x * sc) * k, Y = y => (oy + y * sc) * k, L = v => v * sc * k;
  const m = a => a.map((v, i) => i & 1 ? Y(v) : X(v));
  return {
    e: (x, y, rx, ry, c, rot) => p.e(X(x), Y(y), L(rx), L(ry), c, rot),
    px: (x, y, c, w = 1, h = 1) => p.r(X(x), Y(y), w, h, c),
    p: (pts, c) => p.p(m(pts), c),
    ln: (pts, w, c) => p.ln(m(pts), w, c),
    eye: (x, y, r, iris, slit) => hdEye(p, X(x), Y(y), L(r), iris, slit),
    glow: (x, y, r, c) => hdGlow(p, X(x), Y(y), L(r), c),
    hEye: (x, y, r, iris) => hdHEye(p, X(x), Y(y), L(r), iris),
    tufts: (cx, cy, rx, ry, col, a0, a1, n, len = 2, w) => tufts(p, X(cx), Y(cy), L(rx), L(ry), col, a0, a1, n, len, w),
    strands: (cx, cy, rx, ry, col, a0, a1, n, len = 3, depth) => strands(p, X(cx), Y(cy), L(rx), L(ry), col, a0, a1, n, len, depth),
    claws: (list, col = '#f2ead8') => clawsAt(p, list.map(([x, y, a, l]) => [X(x), Y(y), a, l]), col),
    // raised scales scattered over an ellipse: a lit pixel with its shadow below-right
    scales: (cx, cy, rx, ry, n, c1, c2) => {
      for (let i = 0; i < n; i++) {
        const u = ((0.5 + i * 0.7548777) % 1) * 2 - 1, v = ((0.5 + i * 0.5698403) % 1) * 2 - 1;
        if (u * u + v * v > 0.8) continue;
        const x = X(cx + u * rx), y = Y(cy + v * ry); p.r(x, y, 1, 1, c1); p.r(x + 1, y + 1, 1, 1, c2);
      }
    },
    // rows of small feather scallops inside an ellipse
    feathers: (cx, cy, rx, ry, col, dx = 4, dy = 3) => {
      for (let y = cy - ry, row = 0; y <= cy + ry; y += dy, row++) for (let x = cx - rx + (row & 1) * dx / 2; x <= cx + rx; x += dx) {
        const u = (x - cx) / rx, v = (y - cy) / ry; if (u * u + v * v > 0.8) continue;
        const a = X(x), b = Y(y), w = Math.max(1.5, L(dx) * 0.38); p.ln([a - w, b - 1, a, b, a + w, b - 1], 1, col);
      }
    }
  };
}

/* ---------------- Quokkit, Grinokka ---------------- */
ART_HD.quokka = (p, s) => {
  hdBase(p, () => ART.quokka(p, s));
  const q = at64(p), fu = '#a98260', fd = '#7a5a40', bl = '#c4a888', cl = '#ecdcc4', ir = '#4a2e1e', ink = '#2a2020';
  if (s === 0) {
    q.tufts(30, 32, 11, 10, fu, -2.5, -0.6, 5, 2.2); q.tufts(30, 32, 11, 10, fu, -0.3, 0.5, 2, 2);
    q.strands(30, 32, 11, 10, fd, -1.0, 0.6, 4, 2.4);
    q.tufts(34, 48, 11, 11, fu, -0.7, 0.7, 4, 2.2); q.strands(34, 48, 11, 11, fd, -0.5, 1.2, 5, 3);
    q.strands(32, 50, 6, 8, bl, 2.2, 4.0, 3, 2);
    q.ln([23.2, 20, 23.4, 24], 1, '#a8705c'); q.ln([37.2, 19, 37.4, 23], 1, '#a8705c');
    q.eye(25, 30, 1.8, ir); q.eye(34, 30, 1.8, ir);
    q.px(17.2, 33, '#6a5a58'); q.px(20.5, 36.6, '#b8a08a'); q.px(21.5, 38, '#b8a08a');
    q.claws([[25.5, 47, 2.2, 1.6], [31.5, 48, 2.2, 1.6]], cl);
    for (const x of [24, 26.5, 36, 38.5]) q.ln([x, 58.6, x, 60.4], 1, '#5e4430');
  } else {
    q.tufts(29, 24, 12, 11, fu, -2.3, -0.8, 4, 2.4); q.tufts(29, 24, 12, 11, fu, -0.4, 0.4, 2, 2.2);
    q.strands(29, 24, 12, 11, fd, -0.9, 0.8, 4, 2.6);
    q.tufts(35, 44, 13, 14, fu, -0.5, 0.9, 4, 2.4); q.strands(35, 44, 13, 14, fd, -0.3, 1.3, 5, 3.2);
    q.strands(31, 47, 8, 10, bl, 2.0, 4.0, 4, 2.2);
    q.ln([20, 22, 18.8, 20.8], 1, ink); q.ln([37, 21, 38.2, 19.8], 1, ink);
    q.e(21.5, 33.6, 2.4, 1.2, '#d86a7a');
    q.px(14.2, 26, '#6a5a58');
    q.claws([[17.5, 48.5, 2.0, 1.6], [19.5, 49.2, 1.7, 1.6], [24.5, 60, 2.6, 1.6], [27, 61.4, 2.2, 1.6], [37.5, 60, 2.6, 1.6], [40, 61.4, 2.2, 1.6]], cl);
  }
};

/* ---------------- Swooplet, Magswoop ---------------- */
ART_HD.magpie = (p, s) => {
  hdBase(p, () => ART.magpie(p, s));
  const q = at64(p), b2 = '#3a3a48', fe = '#50506a', bm = '#8a90a0', nv = '#343c78';
  if (s === 0) {
    q.eye(21, 31, 1.75, '#c84a2a');
    q.ln([36, 46.5, 44, 45], 1, fe); q.ln([38, 48, 46, 46.4], 1, fe);
    q.feathers(30, 49, 5, 4, b2); q.ln([45, 48.5, 56, 53], 1, b2);
    q.ln([30, 27, 32, 28.6], 1, '#cfd2da'); q.ln([21, 27, 26, 25.6], 1, '#3e3e50');
    q.ln([8.5, 34, 16, 34.2], 1, bm); q.px(15, 32.4, '#5a5e6a');
    q.claws([[26, 60.5, 2.8, 1.4], [35, 60.5, 2.8, 1.4]], '#2a2a30');
  } else {
    q.glow(14, 28, 2.1, '#d0a0ff');
    q.ln([40, 26, 55, 9], 1, nv); q.ln([42, 29, 57, 15], 1, nv); q.ln([44, 31, 52, 22], 1, nv);
    q.feathers(30, 42, 7, 4, b2); q.ln([28, 45, 19, 57], 1, nv);
    q.ln([2, 33.6, 10, 32.6], 1, bm); q.px(9, 30.6, '#5a5e6a');
    q.claws([[42, 53, 0.6, 1.5]], '#2a2a30');
  }
};

/* ---------------- Kookit, Cackaburra ---------------- */
ART_HD.kooka = (p, s) => {
  hdBase(p, () => ART.kooka(p, s));
  const q = at64(p), cd = '#d6c4a0', bd = '#5c3a22', st = '#b8a47e', hl = '#5c504c', cw = '#4a4038';
  if (s === 0) {
    q.eye(24, 31, 1.7, '#3a2418');
    q.tufts(29, 25, 8, 4, cd, -2.8, -0.4, 5, 2.2, 1.3);
    for (const x of [24, 28, 32]) q.ln([x, 23.6, x + 1, 25.8], 1, st);
    q.feathers(41, 46, 6, 4.5, bd); q.ln([34.5, 40.2, 38, 39.6], 1, '#8ac0f0');
    q.feathers(29, 49, 4, 4, cd);
    q.ln([6, 34.2, 16, 32.8], 1, hl); q.px(16, 33, '#1e1816');
    q.ln([49, 50, 48.2, 53.4], 1, bd); q.ln([53, 52.4, 52.2, 55.6], 1, bd);
    q.claws([[27, 60.5, 2.8, 1.4], [36, 60.5, 2.8, 1.4]], cw);
  } else {
    q.glow(23, 24, 2.1, '#ffc838');
    q.tufts(29, 17, 10, 4.5, cd, -2.9, -0.3, 6, 2.4, 1.4);
    for (const x of [24, 29, 34]) q.ln([x, 15.4, x + 1, 18], 1, st);
    q.e(9, 28.5, 3.2, 1.3, '#f08a8a');
    q.ln([4, 19, 15, 23.6], 1, hl); q.px(15, 22.4, '#1e1816');
    q.feathers(45, 43, 6, 5, bd); q.feathers(30, 46, 5, 5, cd);
    q.claws([[27, 60.5, 2.8, 1.6], [37, 60.5, 2.8, 1.6]], cw);
  }
};

/* ---------------- Joeling, Boxaroo, Boomeroo ---------------- */
ART_HD.roo = (p, s) => {
  hdBase(p, () => ART.roo(p, s));
  const q = at64(p), ir = '#3a2418', toe = '#6e3e22', mo = '#7a4a30', cuff = '#f4efe6', ein = '#f2c4b0';
  if (s === 0) {
    const fu = '#c67a4a', fd = '#965630';
    q.eye(28, 31, 2, ir);
    q.tufts(29, 33, 9, 8, fu, -0.9, 0.3, 3, 2);
    q.tufts(36, 49, 10, 11, fu, -1.0, 0.6, 4, 2.2); q.strands(36, 49, 10, 11, fd, -0.6, 1.1, 5, 3);
    q.ln([31.6, 16, 31, 24], 1, ein); q.ln([39.4, 15, 39.8, 23], 1, ein);
    q.px(15.2, 34, '#6a5a58'); q.ln([17, 37.6, 19.5, 38.6], 1, mo);
    q.claws([[27.5, 49.6, 1.9, 1.5], [29, 49.8, 1.5, 1.5], [21.5, 60.5, 2.9, 1.6]]);
    q.ln([24, 59, 24, 61], 1, toe); q.ln([27, 59, 27, 61.5], 1, toe);
  } else if (s === 1) {
    const fu = '#c67a4a', fd = '#965630';
    q.eye(26, 15, 2, ir);
    q.tufts(28, 17, 8, 7.5, fu, -0.8, 0.5, 3, 2);
    q.tufts(34, 37, 11, 15, fu, -0.9, 0.4, 4, 2.2); q.strands(34, 37, 11, 15, fd, -0.6, 0.9, 5, 3);
    q.strands(38, 51, 8, 10, fd, -0.6, 0.8, 3, 2.6);
    q.ln([31.4, 3, 31, 10], 1, ein); q.ln([38.4, 3, 38.6, 10], 1, ein);
    q.px(14.2, 18, '#6a5a58'); q.ln([16, 21.6, 18.5, 22.6], 1, mo);
    q.ln([16.5, 29, 19.5, 27.5], 1.6, cuff); q.ln([40.5, 39.5, 44, 40], 1.4, cuff); q.ln([12.5, 23, 14, 26.5], 1, '#a82a2a');
    q.ln([22, 60, 22, 62], 1, toe); q.ln([25, 60, 25, 62.5], 1, toe); q.claws([[20, 61, 2.9, 1.6]]);
  } else {
    const rd = '#b8522e', rdd = '#86361e';
    q.glow(26, 17, 2.3, '#ffd860');
    q.tufts(28, 19, 8.5, 8, rd, -0.8, 0.5, 3, 2);
    q.tufts(34, 36, 12, 16, rd, -0.9, 0.3, 4, 2.2); q.strands(34, 36, 12, 16, rdd, -0.6, 0.9, 5, 3);
    q.strands(39, 51, 9, 10, rdd, -0.6, 0.8, 3, 2.6);
    q.ln([30.4, 5, 30, 12], 1, '#ffe4c8'); q.ln([38.4, 5, 38.6, 12], 1, '#ffe4c8');
    q.px(13.2, 20, '#6a5a58'); q.ln([15, 23.6, 17.5, 24.6], 1, rdd);
    q.ln([20, 60, 20, 62], 1, rdd); q.ln([23, 60, 23, 62.5], 1, rdd); q.claws([[18, 61, 2.9, 1.6]]);
  }
};

/* ---------------- Wombit, Wombastion, Wombolith ---------------- */
ART_HD.wombat = (p, s) => {
  hdBase(p, () => ART.wombat(p, s));
  const q = at64(p), fu = '#7e8ca4', fd = '#56617a', no = '#141012', ir = '#3a2418', sd = '#6890ae', hi = '#eef8ff', cl = '#e8e0d0';
  if (s === 0) {
    q.eye(18, 44, 1.6, ir);
    q.px(8, 49, no); q.px(11, 49.6, no);
    q.tufts(37, 48, 16, 11, fu, -2.4, -0.3, 7, 2); q.strands(37, 48, 16, 11, fd, -1.8, 0.6, 8, 3);
    q.tufts(19, 46, 10, 9, fu, -1.9, -1.0, 2, 1.8); q.strands(19, 46, 10, 9, fd, -0.6, 0.5, 3, 2.2);
    q.claws([[18.6, 58.5, 2.8, 1.8], [19.4, 60, 2.5, 1.8], [38.6, 58.5, 2.8, 1.8], [39.4, 60, 2.5, 1.8]], cl);
  } else if (s === 1) {
    q.eye(15, 38, 1.8, ir);
    q.px(4, 45, no); q.px(7, 46, no);
    q.tufts(17, 41, 12, 11, fu, -2.3, -1.4, 3, 2); q.tufts(17, 41, 12, 11, fu, 2.0, 2.4, 2, 1.8);
    q.strands(36, 43, 22, 16, fd, 1.7, 2.6, 4, 3);
    q.ln([44, 34, 47, 38, 45, 43], 1, sd); q.ln([55, 44, 58, 48], 1, sd); q.e(56, 50, 1.4, 1, '#9aa47a');
    q.px(35, 24.5, hi); q.px(48, 24.5, hi);
  } else {
    q.glow(14, 40, 2.1, '#8afff0');
    q.px(3, 47, no); q.px(6, 48, no);
    q.tufts(16, 43, 12, 11, fu, -2.3, -1.4, 3, 2); q.tufts(16, 43, 12, 11, fu, 2.0, 2.4, 2, 1.8);
    q.strands(36, 45, 24, 15, fd, 1.7, 2.6, 4, 3);
    q.ln([38, 36, 41, 40, 39, 44], 1, sd); q.ln([57, 46, 60, 51], 1, sd); q.e(58, 55, 1.4, 1, '#9aa47a');
    q.ln([45, 8, 46, 30], 1, '#a8a0bc'); q.px(40, 10, '#e8e4f4');
  }
  // high-country wombats: snow settled along the back and frost on the brow
  const sn = '#f4fbff', snD = '#d0e8f4';
  if (s === 0) { q.e(35, 38.4, 6, 1.6, sn); q.e(44, 39.6, 3.6, 1.2, snD); q.e(18, 38, 3.4, 1.1, sn); }
  else if (s === 1) { q.e(30, 28.2, 7, 1.8, sn); q.e(42, 28.8, 5, 1.5, snD); q.e(16, 31, 3.6, 1.2, sn); }
  else { q.e(28, 31.2, 7, 1.8, sn); q.e(16, 33, 3.6, 1.2, sn); q.e(44.5, 8.6, 3, 1.1, sn); }
};

/* ---------------- Spikidna, Echidrill ---------------- */
ART_HD.echidna = (p, s) => {
  hdBase(p, () => ART.echidna(p, s));
  const q = at64(p), bd = '#3e2c1e', md = '#6e7080', ridge = '#fff6e0';
  const ridges = (cx, cy, rx, ry, n, len) => {
    for (let i = 0; i < n; i++) {
      const a = Math.PI * (1.05 + 0.9 * i / (n - 1)), bx = cx + Math.cos(a) * rx * 0.85, by = cy + Math.sin(a) * ry * 0.85;
      q.ln([bx, by, cx + Math.cos(a) * (rx + len * 0.5), cy + Math.sin(a) * (ry + len * 0.5)], 1, ridge);
    }
  };
  if (s === 0) {
    ridges(36, 50, 14, 10, 11, 6);
    q.eye(24, 49.5, 1.5, '#2a1a12');
    q.strands(36, 50, 14, 9.5, bd, 0.4, 2.4, 6, 2.4);
    q.ln([10, 52, 21, 49.4], 1, '#5a4636'); q.px(7, 53.6, '#1e1410');
    q.claws([[21.5, 59.4, 2.8, 1.8], [22.5, 60.6, 2.5, 1.8], [39.5, 59.4, 2.8, 1.8], [40.5, 60.6, 2.5, 1.8]], '#e8e0d0');
  } else {
    ridges(37, 47, 18, 13, 13, 9);
    q.glow(23, 45, 1.9, '#ffc860');
    q.strands(37, 47, 18, 12.5, bd, 0.4, 2.3, 7, 2.6);
    q.ln([17, 42.4, 15, 53.6], 1, md); q.ln([11, 44.4, 9.5, 51.6], 1, md); q.ln([5, 46.2, 4.4, 50], 1, md);
    for (const [x, y] of [[30, 40], [40, 38], [48, 43], [37, 46]]) q.px(x - 0.6, y - 1.6, '#ffffff');
  }
};

/* ---------------- Sugaspark, Voltglider ---------------- */
ART_HD.glider = (p, s) => {
  hdBase(p, () => ART.glider(p, s));
  const q = at64(p), fu = '#a6aabb', fd = '#767a8c', dk = '#5e6274', ein = '#d4909e';
  if (s === 0) {
    q.eye(25, 34, 2.8, '#3a2a44'); q.eye(35, 34, 2.8, '#3a2a44');
    q.tufts(31, 35, 10.5, 9, fu, 2.0, 2.5, 2, 2); q.tufts(31, 35, 10.5, 9, fu, -0.5, 0.3, 2, 2);
    q.e(24.2, 25.6, 2, 3.4, ein, -0.3); q.e(37.8, 24.6, 2, 3.4, ein, 0.3);
    q.tufts(34, 50, 9, 9, fu, -0.6, 0.4, 2, 2); q.strands(34, 50, 9, 9, fd, -0.4, 0.9, 3, 2.4);
    q.ln([45, 38, 47.5, 44], 1, dk); q.ln([47, 47, 49.5, 52], 1, dk); q.ln([28, 49, 40, 56], 1, dk);
    q.px(20.4, 38.4, '#ffc0cc');
    for (const x of [25, 27, 37, 39]) q.px(x, 59.6, dk);
  } else {
    q.glow(21, 21, 2.7, '#7af0ff'); q.glow(30, 21, 2.7, '#7af0ff');
    q.tufts(26, 22, 9, 8, fu, 2.2, 2.8, 2, 1.8); q.tufts(26, 22, 9, 8, fu, -0.4, 0.3, 2, 1.8);
    q.strands(31, 33, 8, 10, fd, -0.4, 0.8, 3, 2.4);
    q.e(20.2, 13.6, 1.8, 3, '#a890e0', -0.3); q.e(31.8, 11.6, 1.8, 3, '#a890e0', 0.3);
    q.claws([[2, 32.5, 2.9, 1.4], [59, 26.5, 0.1, 1.4], [54, 39.6, 0.4, 1.4], [14, 47.6, 2.6, 1.4]]);
    q.px(16.4, 25.4, '#ffc0cc');
  }
};

/* ---------------- Redbit, Redfang ---------------- */
ART_HD.spider = (p, s) => {
  hdBase(p, () => ART.spider(p, s));
  const q = at64(p), bk = '#22202a', jt = '#4a4858', gl = '#a8a6c0';
  if (s === 0) {
    for (const l of [[28, 47, 18, 38, 10, 44], [28, 48, 14, 45, 8, 53], [29, 49, 16, 53, 12, 61], [30, 50, 22, 56, 20, 62], [33, 47, 40, 36, 50, 34], [34, 48, 46, 43, 56, 48], [34, 49, 44, 54, 52, 60], [33, 50, 38, 56, 40, 62]]) q.px(l[2], l[3], jt);
    q.px(21.4, 45.2, '#ffffff'); q.px(24.4, 44.2, '#ffffff'); q.px(23.5, 43.2, '#c84a5a');
    q.px(21, 50.6, '#d8d0c0');
    q.tufts(40, 43, 11, 10, bk, -1.4, 0.4, 5, 1.8, 1.1); q.px(36, 37.6, gl);
  } else {
    for (const l of [[26, 44, 14, 30, 4, 34], [26, 46, 10, 41, 2, 50], [27, 48, 12, 52, 6, 62], [29, 50, 22, 57, 18, 63], [32, 44, 40, 28, 52, 26], [33, 46, 48, 38, 60, 42], [33, 48, 46, 54, 56, 62], [32, 50, 38, 57, 40, 63]]) q.px(lerp(l[2], l[4], 0.55), lerp(l[3], l[5], 0.55), jt);
    q.px(19.2, 43, '#ffffff'); q.px(23.2, 42, '#ffffff'); q.px(21.6, 40, '#ffd0d8');
    q.ln([18.4, 51, 16.8, 56.5], 1, '#a89c88'); q.ln([23, 53, 22.4, 58], 1, '#a89c88'); q.px(16, 59, '#9aff7a');
    q.tufts(43, 37, 15, 14, bk, -1.6, 0.5, 6, 2, 1.2); q.px(37, 28.6, gl);
  }
};

/* ---------------- Toxoad, Canebrute ---------------- */
ART_HD.toad = (p, s) => {
  hdBase(p, () => ART.toad(p, s));
  const q = at64(p), wl = '#a89a60', pore = '#9a8424', ns = '#3a3018', gl = '#d8cc94', mot = '#c8b888', toe = '#4a4020';
  if (s === 0) {
    q.hEye(19, 41, 2.2, '#d8a830');
    for (const [x, y] of [[34, 41], [40, 44], [45, 47], [29, 43], [38, 50], [47, 52]]) q.px(x - 0.8, y - 1, wl);
    q.px(26, 40.4, pore); q.px(28.6, 41.6, pore); q.px(30.4, 40.6, pore);
    q.px(11.6, 47.4, ns); q.px(15.5, 44.4, gl, 2, 1);
    q.px(26, 56, mot); q.px(31, 57, mot);
    q.ln([15, 59.6, 14.2, 61], 1, toe); q.ln([40, 59, 39, 61], 1, toe); q.ln([44, 59, 43.6, 61.4], 1, toe);
  } else {
    q.hEye(15, 35, 2.9, '#e8ff60');
    for (const [x, y] of [[30, 33], [38, 31], [46, 34], [52, 40], [41, 39], [34, 42], [49, 47], [55, 48], [26, 40]]) q.px(x - 1.4, y - 1.6, wl);
    for (const [x, y] of [[25, 33], [28, 34.5], [31, 32.6], [43, 31], [45.5, 29.6]]) q.px(x, y, '#7aa02a');
    q.px(6, 45, ns); q.px(12, 41, gl, 2, 1);
    q.px(24, 54, mot); q.px(30, 56, mot); q.px(36, 54.6, mot);
    q.ln([11, 60.4, 10, 62.4], 1, toe); q.ln([14.5, 60.4, 14, 62.6], 1, toe); q.ln([42, 59.4, 41, 61.6], 1, toe); q.ln([47, 59.4, 46.6, 61.8], 1, toe);
  }
};

/* ---------------- Pipguin, Faerguin ---------------- */
ART_HD.penguin = (p, s) => {
  hdBase(p, () => ART.penguin(p, s));
  const q = at64(p), tick = '#dcdce8', bh = '#4c4c5a', toe = '#d07a8a';
  if (s === 0) {
    const bd = '#33507a';
    q.eye(26, 29, 1.7, '#8a5a4a');
    q.feathers(32, 27, 5, 3, bd, 4, 2.5); q.feathers(40, 46, 3.5, 9, bd, 3.5, 3);
    for (const [x, y] of [[27, 45], [31, 52], [27, 56]]) q.ln([x, y, x + 1, y + 1], 1, tick);
    q.ln([14, 31.6, 21, 30.8], 1, bh); q.ln([21, 41, 19.5, 47], 1, '#4a6890');
    for (const x of [25.5, 28, 34.5, 37]) q.ln([x, 60.6, x - 0.4, 62.2], 1, toe);
  } else {
    const bld = '#2a3a90';
    q.glow(25, 21, 2.2, '#8ae8ff');
    q.feathers(33, 20, 5, 3.5, bld, 4, 2.5); q.feathers(41, 42, 4, 11, bld, 3.5, 3);
    for (const [x, y] of [[26, 40], [31, 48], [26, 53]]) q.ln([x, y, x + 1, y + 1], 1, tick);
    q.ln([11, 23.6, 20, 22.8], 1, bh);
    for (const x of [25, 28, 36, 39]) q.ln([x, 60.6, x - 0.4, 62.4], 1, toe);
  }
};

/* ---------------- Thornit, Thornmoloch ---------------- */
ART_HD.devil = (p, s) => {
  hdBase(p, () => ART.devil(p, s));
  const q = at64(p), sd = '#9a5a2a', lt = '#f2cc90', dk = '#6a3a1e', cl = '#f2e0c0';
  if (s === 0) {
    q.eye(17, 48.5, 1.5, '#7a4a1e');
    q.scales(34, 50, 12, 6.5, 40, lt, sd); q.scales(19, 50, 5, 3.5, 8, lt, sd);
    q.ln([27.5, 47.4, 30, 46.6, 32.5, 47.4], 1, lt); q.ln([35.5, 46.4, 38, 45.6, 40.5, 46.4], 1, lt);
    for (const [x, y] of [[24, 46], [28, 44], [32, 43], [36, 43], [40, 44], [44, 46]]) q.px(x - 0.4, y - 3.6, dk);
    q.claws([[20, 61, 2.6, 1.4], [34, 61, 2.6, 1.4]], cl);
    q.px(12.6, 49.4, dk);
  } else {
    q.glow(12, 42, 2.1, '#ffa040');
    q.scales(34, 45, 15, 9, 60, lt, sd); q.scales(15, 45, 6, 4, 10, lt, sd);
    for (const [x, y] of [[16, 40], [21, 36], [27, 33], [33, 32], [39, 33], [45, 36], [50, 40]]) q.px(x - 0.6, y - 8.4, '#ffffff');
    q.px(25, 27.6, '#ffffff');
    q.claws([[16, 61, 2.6, 1.6], [35, 62, 2.6, 1.6]], cl);
    q.px(6, 45.4, dk);
  }
};

/* ---------------- Chirrup, Cicadrone ---------------- */
ART_HD.cicada = (p, s) => {
  hdBase(p, () => ART.cicada(p, s));
  const q = at64(p), gd = '#3a9a3a', wv = '#7ab8a8', fac = '#a82a24', oc = '#ffe070';
  if (s === 0) {
    q.ln([15, 40.6, 17, 41.6, 19, 40.6], 1, '#8a2420'); q.ln([22.2, 39.6, 24, 40.4, 25.8, 39.6], 1, '#8a2420');
    q.px(18, 39.4, fac); q.px(16.4, 40, fac); q.px(25, 38.4, fac); q.px(23, 37, '#ffffff');
    q.px(20.6, 38.8, oc);
    for (const x of [28, 33, 38, 43]) q.ln([x, 49.4, x - 0.6, 51.4, x, 53.2], 1, gd);
    q.ln([34, 40.4, 35, 43.6], 1, wv); q.ln([42, 41.6, 43, 45], 1, wv); q.ln([49, 43, 49.6, 46], 1, wv);
    q.px(30, 38.6, '#ffffff', 2, 1);
  } else {
    q.glow(13, 36, 2.9, '#ff6a5a'); q.glow(21, 35, 2.6, '#ff6a5a');
    q.px(17.2, 33.6, oc);
    q.ln([32.4, 24.9, 34, 27.5], 1, wv); q.ln([42.6, 18.6, 44.2, 21.2], 1, wv); q.ln([49.4, 14.5, 51, 17.1], 1, wv);
    q.ln([39.8, 31.7, 40.4, 34.7], 1, wv); q.ln([51.6, 29.3, 52.2, 32.3], 1, wv);
    q.px(28, 27, '#ffffff', 2, 1); q.px(36, 31, '#ffffff');
    for (const x of [30, 35, 40]) q.ln([x, 46.6, x - 0.6, 49, x, 51.6], 1, gd);
  }
};

/* ---------------- Fronglet, Frondfrog ---------------- */
ART_HD.frog = (p, s) => {
  hdBase(p, () => ART.frog(p, s));
  const q = at64(p), gd = '#3a9a3a', ty = '#4aa840', gl = '#c8f8b0', ns = '#2a6a2a', ph = '#ffe0d4', toe = '#2a7a2a';
  if (s === 0) {
    q.hEye(20, 38, 3, '#e8c040');
    q.e(25.5, 44, 1.6, 1.6, ty); q.px(16, 42.6, gl, 2, 1); q.px(27, 43.4, gl, 2, 1);
    q.e(36, 45, 1.4, 1, gd); q.e(41, 48, 1.2, 0.9, gd);
    q.px(13.4, 45.4, ns); q.px(14.4, 60.2, ph); q.px(19.4, 60.2, ph);
    q.ln([36, 58.6, 35, 60.6], 1, toe); q.ln([40, 58.6, 39.4, 60.8], 1, toe);
  } else {
    q.glow(17, 32, 3.3, '#ffd84a');
    q.e(22.5, 39.5, 1.8, 1.8, ty); q.px(12, 38, gl, 2, 1); q.px(27, 37, gl, 2, 1);
    for (const [x, y] of [[30, 40], [38, 38], [45, 42], [40, 46], [26, 45]]) q.px(x - 0.6, y - 0.8, '#ffffff');
    for (const [x, y, a] of [[40, 26, 0.4], [48, 28, 0.9], [34, 26, -0.1]]) for (const t of [-6, -1, 4]) {
      const cx = x - Math.sin(a) * t, cy = y + Math.cos(a) * t;
      q.ln([cx, cy, cx + Math.cos(a) * 2.6 + Math.sin(a) * 2, cy + Math.sin(a) * 2.6 - Math.cos(a) * 2], 1, '#6ad86a');
    }
    q.px(8.6, 40.4, ns); q.px(11.4, 60, ph); q.px(17.4, 60, ph);
  }
};

/* ---------------- Cassowlet, Cassowrath, Cassowarden ---------------- */
ART_HD.cassowary = (p, s) => {
  hdBase(p, () => ART.cassowary(p, s));
  const q = at64(p), sc = '#a88848', cl = '#e8e0d0', bh = '#6a6a74';
  if (s === 0) {
    const br = '#a87a4a';
    q.eye(20, 28, 1.6, '#5a3a1e');
    q.tufts(34, 44, 12, 10, br, -2.6, 0.3, 7, 2, 1.3); q.tufts(22, 30, 6, 6, br, -2.4, -0.8, 3, 1.8);
    q.ln([11, 31.4, 15.5, 30.6], 1, '#7a6a5a');
    q.ln([28.6, 54, 30.6, 54.2], 1, sc); q.ln([28.2, 57, 30.2, 57.2], 1, sc); q.ln([36.6, 54, 38.6, 53.8], 1, sc); q.ln([37, 57, 39, 56.8], 1, sc);
    q.claws([[25, 60.5, 2.9, 1.6], [36, 60.5, 2.9, 1.6]], cl);
  } else if (s === 2) {
    q.eye(23, 17, 1.6, '#8a5a1e');
    q.tufts(36, 42, 14, 11, '#3a302c', -2.8, 0.1, 8, 2.4, 1.3);
    q.ln([25, 26, 29, 27], 1, '#3a68a8'); q.ln([24.6, 31, 28.6, 32], 1, '#3a68a8');
    q.ln([23.4, 12, 24.4, 8.4], 1, '#e8d0a0'); q.ln([12, 19.4, 19, 18.6], 1, bh);
    q.ln([27.6, 53, 30.4, 53.4], 1, sc); q.ln([27, 56.5, 29.8, 56.9], 1, sc); q.ln([38.6, 53.4, 41.4, 53], 1, sc); q.ln([39.2, 56.9, 42, 56.5], 1, sc);
    q.claws([[23, 60.6, 2.9, 2.2], [38, 60.6, 2.9, 2.2]], cl);
  } else {
    q.glow(23, 12, 1.7, '#ffd040');
    q.tufts(38, 40, 17, 13, '#24242c', -2.8, 0.2, 9, 2.6, 1.3);
    q.ln([25, 22, 30, 23], 1, '#2a6ac0'); q.ln([24.4, 28, 29.6, 29], 1, '#2a6ac0');
    q.ln([24, 1.5, 27, 9], 1, '#6ad0e8'); q.ln([10, 14.4, 18, 13.6], 1, bh);
    q.ln([26.6, 52, 29.8, 52.6], 1, sc); q.ln([26, 55.5, 29.2, 56], 1, sc); q.ln([40.6, 52.6, 43.6, 52], 1, sc); q.ln([41.4, 56, 44.4, 55.5], 1, sc);
  }
};

/* ---------------- Jellbox, Stingulus ---------------- */
ART_HD.jelly = (p, s) => {
  hdBase(p, () => ART.jelly(p, s));
  const q = at64(p), rim = '#7ab4d8', dot = '#ffe8ff';
  if (s === 0) {
    q.eye(28, 33, 1.5, '#6a5aa0'); q.eye(37, 33, 1.5, '#6a5aa0');
    q.px(23, 22, '#ffffff', 2, 1); q.px(22, 25, '#e8f8ff');
    for (const x of [22, 28, 34, 40, 45]) q.ln([x - 1.6, 40.4, x, 41.2, x + 1.6, 40.4], 1, rim);
    for (const x of [24, 30, 36, 42]) { q.px(x - 1.2, 46, dot); q.px(x - 0.4, 54, dot); }
  } else {
    q.glow(26, 30, 2, '#ff7ad0'); q.glow(40, 30, 2, '#ff7ad0');
    q.px(18, 10, '#ffffff', 2, 1); q.px(16, 13, '#f0faff');
    q.ln([20, 19, 19, 33], 1, '#b8dcf0'); q.ln([46, 19, 47, 33], 1, '#b8dcf0');
    for (const x of [18, 26, 34, 42, 50]) { q.px(x - 2, 43, dot); q.px(x - 1, 51, dot); q.px(x, 59, dot); }
  }
};

/* ---------------- Beardlet, Pyrobeard ---------------- */
ART_HD.dragon = (p, s) => {
  hdBase(p, () => ART.dragon(p, s));
  const q = at64(p), sd = '#8a6a3a', bd = '#4a3a2a', band = '#6a4e28', cl = '#f2e0c0';
  if (s === 0) {
    q.eye(17, 46, 1.5, '#7a4a1e');
    q.scales(33, 50, 11, 6, 30, '#dcbc80', sd); q.scales(19, 47, 5, 3.5, 8, '#dcbc80', sd);
    q.px(16, 53.4, '#6a5a4a'); q.px(19, 53.6, '#6a5a4a');
    q.p([20.6, 44.6, 22, 42, 23, 45], bd); q.p([23.4, 46, 25, 43.6, 25.8, 46.6], bd);
    q.ln([48, 51.6, 48, 56.4], 1, band); q.ln([54, 52.8, 54, 56.8], 1, band);
    q.claws([[20, 61.4, 2.6, 1.4], [34, 61.4, 2.6, 1.4]], cl);
    q.px(11.6, 47.6, bd);
  } else {
    q.glow(14, 41, 2, '#ffd040');
    q.scales(35, 46, 14, 8, 50, '#d8a060', '#8a5226'); q.scales(16, 45, 6, 4, 10, '#e0bc80', sd);
    q.p([19, 39.4, 20.6, 36.6, 21.6, 40], bd); q.p([22, 40.6, 23.8, 38, 24.6, 41.4], bd);
    q.ln([49, 47.6, 49, 53.6], 1, band); q.ln([55, 48.8, 55, 53.8], 1, band);
    q.claws([[16, 61, 2.6, 1.6], [35, 62, 2.6, 1.6]], cl);
    q.px(8, 45.4, bd);
  }
};

/* ---------------- Tazzle, Devilash ---------------- */
ART_HD.tasdevil = (p, s) => {
  hdBase(p, () => ART.tasdevil(p, s));
  const q = at64(p), bk = '#26242a', b2 = '#3e3a44', ein = '#c87a8a', cl = '#e8e0d0';
  if (s === 0) {
    q.e(22, 44, 2.1, 2.4, b2); q.eye(22, 44, 1.5, '#8a3a3a');
    q.tufts(35, 49, 12, 9, bk, -1.8, 0.4, 6, 2, 1.3); q.strands(35, 49, 12, 9, b2, -1.4, 0.6, 5, 2.6);
    q.strands(24, 47, 9, 8, b2, -0.8, 0.4, 3, 2);
    q.ln([21, 40, 21, 42.4], 1, ein); q.ln([30, 39, 30, 41.4], 1, ein);
    q.px(13.4, 45.2, '#ffd0d8');
    q.claws([[23, 59.6, 2.6, 1.6], [39, 59.6, 2.6, 1.6]], cl);
  } else {
    q.glow(20, 37, 2.1, '#ff5a5a');
    q.tufts(36, 45, 16, 12, bk, -1.6, 0.5, 7, 2.2, 1.3); q.strands(36, 45, 16, 12, b2, -1.2, 0.8, 6, 3);
    q.tufts(22, 41, 11, 10, bk, 0.4, 1.2, 3, 2); q.strands(22, 41, 11, 10, b2, -0.8, 0.3, 3, 2.2);
    q.ln([18, 30.6, 18, 33.6], 1, ein); q.ln([30, 29.6, 30, 32.6], 1, ein);
    q.px(8.2, 38.2, '#ffd0d8');
  }
};

/* ---------------- Snapling, Saltjaw, Crocodread ---------------- */
ART_HD.croc = (p, s) => {
  hdBase(p, () => ART.croc(p, s));
  const sc = [0.72, 0.9, 1][s], q = at64(p, 32 * (1 - sc), 60 * (1 - sc), sc), od = '#4a5a34', bs = '#b8b088';
  // Snapling hatchlings wear pale yellow bands across the back
  if (s === 0) for (const x of [25, 32, 39, 46]) q.ln([x, 41.5, x - 0.6, 49], 2.8, '#e0d468');
  q.ln([22, 45, 46, 45], 1, od); q.ln([21, 48.4, 47, 48.4], 1, od);
  for (let x = 24; x <= 44; x += 4) q.ln([x, 45, x, 48.4], 1, od);
  for (let x = 22; x <= 46; x += 4) q.ln([x, 48.4, x, 51], 1, od);
  for (let x = 23; x <= 41; x += 3) q.ln([x, 51.8, x, 54], 1, bs);
  if (s === 2) q.glow(14, 41, 1.9, '#7af0ff'); else q.eye(14, 41, s === 0 ? 2.1 : 1.6, '#e8c040', true);
  // Saltjaw: barnacles crusted along its back and river weed trailing down its flanks
  if (s === 1) {
    for (const [x, y, r] of [[17, 42, 1.8], [25.6, 43, 2.4], [29.8, 42, 1.9], [34, 43.2, 1.7], [38, 42.4, 2.6], [42.2, 43.4, 2], [46, 44.6, 2.2]]) { q.e(x, y, r, r * 0.85, '#f2eee0'); q.e(x, y - 0.3, r * 0.42, r * 0.34, '#4a443a'); }
    q.ln([29, 42, 30, 46.5, 28.6, 51], 1.3, '#6a8a3a'); q.ln([41.6, 42.6, 43.4, 47, 42.4, 51.4], 1.3, '#6a8a3a');
  }
  q.px(2, 45.2, od); q.px(5, 46.4, od); q.px(8, 45.6, od);
  for (const [x, y] of [[49, 43.2], [54, 41], [59, 39]]) q.p([x - 1.4, y + 0.6, x + 0.4, y - 2.2, x + 1.4, y - 0.4], s === 2 ? '#7af0e0' : od);
  q.claws([[18, 58.6, 2.7, 1.6], [42, 58.6, 2.7, 1.6]], '#e8e0c8');
};

/* ---------------- Wedgling, Aquilarch, Wedgetalon ---------------- */
ART_HD.eagle = (p, s) => {
  hdBase(p, () => ART.eagle(p, s));
  const q = at64(p), br = '#7a5434', hd = '#8a6040', mt = '#8a6440', tal = '#2a1a10';
  if (s === 0) {
    // Wedgling is still a downy chick: cream fluff everywhere, a few brown pin-feathers coming through
    q.eye(23.5, 30.5, 1.9, '#5a3a1e');
    q.tufts(26, 32, 9.5, 8.5, '#f6f0e2', -2.6, 0.4, 7, 2.4, 1.4); q.tufts(34, 47, 12, 11, '#e4dac6', -1.6, 0.4, 6, 2.4, 1.4);
    q.feathers(30, 49, 4.5, 6, '#e8e0cc', 3.5, 3);
    q.ln([39, 44, 45, 50], 1, mt); q.ln([40, 48, 46, 53], 1, mt);
    q.px(17.6, 31.4, '#a89030');
    q.claws([[28.5, 60.4, 2.4, 1.4], [35.5, 60.4, 2.4, 1.4]], '#3a3a3a');
  } else if (s === 2) {
    q.eye(26, 27, 1.6, '#6a4a1e');
    q.tufts(28, 29, 7, 6, hd, -1.0, 0.3, 3, 2, 1.2);
    q.ln([46, 38, 58, 27], 1, '#3e2616'); q.ln([48, 41, 57, 31], 1, '#3e2616');
    q.feathers(31, 47, 4.5, 6, mt, 3.5, 3); q.ln([46, 51, 58, 55], 1, br);
    q.px(20.6, 28, '#a89030');
    q.claws([[27, 60.4, 2.8, 1.6], [35, 60.4, 2.8, 1.6]], '#3a3a3a');
  } else {
    const wl = '#6a4a30';
    q.glow(28, 23, 1.8, '#ffd040');
    q.ln([42, 38, 61, 10], 1, wl); q.ln([44, 41, 58, 24], 1, wl); q.ln([46, 43, 54, 34], 1, wl);
    q.ln([24, 38, 5, 10], 1, wl); q.ln([22, 41, 8, 24], 1, wl); q.ln([20, 43, 12, 34], 1, wl);
    q.tufts(33, 29, 7, 5, '#e8b050', 1.6, 2.9, 4, 2, 1.2);
    q.feathers(32, 46, 5, 7, '#4e3420', 3.5, 3);
    q.ln([22.6, 23.8, 23.4, 28], 1, '#c8a830'); q.px(22, 25, '#8a6a20');
    q.claws([[28, 58, 2.4, 1.6], [30.4, 58.4, 1.8, 1.6], [37, 58, 2.4, 1.6], [39.4, 58.4, 1.8, 1.6]], tal);
  }
};

/* ---------------- Dinglet, Dingorra ---------------- */
ART_HD.dingo = (p, s) => {
  hdBase(p, () => ART.dingo(p, s));
  const q = at64(p), fu = '#d89a50', fd = '#a86e34', cr = '#f2dcb4', cf = '#dcc090', mo = '#a8784a', ein = '#f6d0c0', cl = '#f2e6d0';
  if (s === 0) {
    q.eye(26, 32, 1.8, '#9a6a24');
    q.tufts(28, 34, 9, 8, fu, -0.6, 0.5, 3, 2); q.strands(28, 34, 9, 8, fd, -1.2, 0.4, 3, 2.2);
    q.tufts(35, 50, 11, 9, fu, -1.6, 0.2, 5, 2.2); q.strands(35, 50, 11, 9, fd, -1.2, 0.8, 5, 3);
    q.strands(32, 53, 6, 6, cf, 2.4, 3.6, 3, 1.8);
    q.ln([45, 52, 52, 46.6], 1, fd); q.ln([26, 22.6, 26.2, 25.6], 1, ein);
    q.px(14.4, 36, '#6a5a58'); q.ln([16, 39.6, 19.6, 40.6], 1, mo);
    q.claws([[24.6, 60.6, 2.7, 1.4], [36.6, 60.6, 2.7, 1.4]], cl);
  } else {
    // the base design leaves a gap between the raised head and the body: a neck and cream throat join them
    q.p([16, 28, 27, 25, 37, 38, 25, 42], fu); q.p([17, 29, 21, 28.5, 28.5, 41.5, 25, 42], cr);
    q.glow(20, 20, 1.9, '#9ad8ff');
    q.ln([9, 21.6, 14, 25.6], 1, mo);
    q.tufts(22, 24, 9, 8, fu, 0.2, 1.2, 3, 2.2);
    q.tufts(36, 46, 14, 10, fu, -1.7, 0.1, 6, 2.2); q.strands(36, 46, 14, 10, fd, -1.3, 0.7, 6, 3);
    q.strands(30, 49, 7, 7, cf, 2.4, 3.6, 3, 2);
    q.ln([20, 10.6, 20.2, 14], 1, ein); q.ln([27.6, 10.6, 28, 14.6], 1, ein);
    q.px(6.2, 14, '#6a5a58');
    q.claws([[22, 61, 2.7, 1.4], [40, 61, 2.7, 1.4]], cl);
  }
};

/* =========================================================
   The most common wild families, hand-detailed the same way: the original
   64-unit design underneath, with fur, scales, layered eyes and claws
   placed on the 80px grid on top. These keep the texture pass (fur grain,
   scales, shell) underneath the hand detail.
   ========================================================= */
const HD_TEXTURED = new Set(['possum', 'bilby', 'bandicoot', 'frogmouth', 'goanna', 'ghostbat', 'skink', 'bogong', 'opalgecko', 'pygmypossum', 'diprotodon', 'numbat',
  'icypole', 'firefly', 'snowgum', 'hoist', 'butterfly', 'boomerang', 'ghostgum', 'seadragon', 'humpback', 'whaleshark', 'blackswan', 'marsupialmole',
  'python', 'termites', 'rosella', 'didgeridoo', 'esky', 'minmin', 'dropbear', 'berg', 'emu', 'turtle', 'octopus', 'flyingfox',
  'beetle', 'peacockspider', 'leafinsect', 'cuttlefish', 'bombardier', 'sealion', 'seastar', 'honeypossum', 'earthworm', 'longneck', 'billy', 'aurora',
  'quoll', 'dugong', 'bullant', 'pelican', 'thylacine', 'barramundi', 'hoppingmouse', 'treekangaroo', 'manta', 'taipan',
  'funnelweb', 'dragonfly', 'rakali', 'mudcrab', 'nudibranch', 'seakrait', 'clownfish', 'windmill', 'dustdevil', 'glowworm']);

/* ---------------- Possip, Lumitail ---------------- */
ART_HD.possum = (p, s) => {
  hdBase(p, () => ART.possum(p, s));
  const q = at64(p), be = '#bcb4ac', cl = '#ece4dc';
  if (s === 0) {
    const fu = '#8a8a94', fl = '#9a9aa4', fd = '#6e6e78', wh = '#5c5c66';
    q.eye(20, 35, 2.3, '#4a2e24'); q.eye(27, 35, 2.1, '#4a2e24');
    q.tufts(24, 36, 9, 8, fl, -0.9, -0.1, 2, 1.8); q.tufts(24, 36, 9, 8, fl, 0.6, 1.5, 3, 1.8);
    q.tufts(36, 48, 11, 10, fu, -1.5, 0.3, 5, 2.2); q.strands(36, 48, 11, 10, fd, -1.2, 0.9, 6, 2.6);
    q.strands(32, 50, 6, 7, be, 1.9, 3.4, 3, 2);
    q.ln([15, 40.5, 9, 39], 1, wh); q.ln([15, 41.8, 9, 43], 1, wh);
    q.ln([44, 50.6, 51.6, 48.6, 56.4, 41.6, 54.8, 34.4], 1, '#4a4a54');
    q.claws([[24.6, 59.6, 2.6, 1.4], [26.6, 60.6, 2.2, 1.3], [38.6, 59.6, 2.6, 1.4], [40.6, 60.6, 2.2, 1.3]], cl);
  } else {
    const fu = '#8a8aa0', fl = '#9a9ab0', fd = '#6c6c84', wh = '#5c5c70', gl = '#ffe860';
    q.glow(18, 29, 2.4, gl); q.glow(26, 29, 2.2, gl);
    q.tufts(22, 30, 10, 9, fl, -0.9, -0.1, 2, 2); q.tufts(22, 30, 10, 9, fl, 0.6, 1.5, 3, 2);
    q.tufts(36, 46, 13, 12, fu, -1.5, 0.3, 6, 2.4); q.strands(36, 46, 13, 12, fd, -1.2, 0.9, 6, 3);
    q.strands(31, 48, 7, 8, be, 1.9, 3.4, 3, 2.2);
    q.ln([12, 35.6, 5, 34], 1, wh); q.ln([12, 36.8, 5, 38.4], 1, wh);
    q.ln([44, 43, 54, 41, 59.4, 30, 56, 17], 1, '#44445a');
    q.claws([[22.6, 59.6, 2.6, 1.5], [24.8, 60.8, 2.2, 1.4], [38.6, 59.6, 2.6, 1.5], [40.8, 60.8, 2.2, 1.4]], cl);
  }
};

/* ---------------- Bilbit, Lunabil ---------------- */
ART_HD.bilby = (p, s) => {
  hdBase(p, () => ART.bilby(p, s));
  const q = at64(p), fu = '#a8a2b4', fd = '#7a7488', lt = '#d0c8d4', cl = '#f2eae8';
  if (s === 0) {
    q.eye(22, 39, 1.7, '#3a2424');
    q.tufts(36, 50, 12, 9, fu, -1.8, 0.2, 6, 2.2); q.strands(36, 50, 12, 9, fd, -1.5, 0.7, 6, 2.6);
    q.strands(33, 53, 7, 5, lt, 2.0, 3.6, 3, 1.6);
    q.tufts(25, 41, 7.5, 6.5, fu, -0.8, 0.4, 2, 1.8);
    q.ln([24.6, 19, 25.6, 30], 1, '#d496a8'); q.ln([30.8, 20, 31.4, 31], 1, '#d496a8');
    q.ln([12, 44.6, 6, 42.6], 1, fd); q.ln([12, 45.8, 6, 47.4], 1, fd);
    q.tufts(58, 40, 3, 2.4, '#f4f4f4', -2.2, -0.4, 3, 1.6, 1.1);
    q.claws([[18.4, 61.2, 2.9, 1.3], [20.4, 61.8, 2.6, 1.3]], cl);
  } else {
    q.glow(21, 33, 2.1, '#b080ff');
    q.tufts(36, 47, 13, 11, fu, -1.8, 0.2, 6, 2.4); q.strands(36, 47, 13, 11, fd, -1.5, 0.7, 6, 3);
    q.strands(32, 51, 8, 7, lt, 2.0, 3.6, 3, 2);
    q.tufts(25, 35, 8.5, 7.5, fu, -0.6, 0.5, 2, 2);
    q.ln([23.8, 9, 24.6, 22], 1, '#fbf6ff'); q.ln([32.2, 9, 31.6, 22], 1, '#fbf6ff');
    q.ln([8.6, 39, 5, 37.4], 1, fd); q.ln([8.6, 40.4, 5, 42], 1, fd);
    q.claws([[16.4, 61.2, 2.9, 1.4], [18.6, 62, 2.6, 1.3]], cl);
  }
};

/* ---------------- Snufflo, Delvicoot ---------------- */
ART_HD.bandicoot = (p, s) => {
  hdBase(p, () => ART.bandicoot(p, s));
  const q = at64(p), fu = '#9a8a74', fh = '#a8987e', fd = '#6e6050', cl = '#ece0d0';
  if (s === 0) {
    q.eye(21, 42, 1.5, '#3a2418');
    q.tufts(36, 48, 12, 9, fu, -1.9, -0.2, 5, 2.2); q.strands(36, 48, 12, 9, fd, -1.4, 0.4, 5, 2.6);
    q.tufts(24, 44, 7, 6, fh, -1.3, -0.3, 3, 1.8);
    q.ln([17, 43.2, 9, 45.6], 1, '#bcac90');
    q.claws([[24.8, 58.6, 2.6, 1.3], [38.8, 58.6, 2.6, 1.3]], cl);
  } else {
    q.glow(18, 36, 1.8, '#ffe060');
    q.tufts(36, 44, 15, 12, fu, -1.2, 0.2, 5, 2.4); q.strands(36, 44, 15, 12, fd, -1.3, 0.5, 6, 3);
    q.tufts(21, 38, 8, 7, fh, -1.2, -0.3, 3, 2);
    q.ln([13, 37.4, 4, 40.4], 1, '#bcac90');
    q.claws([[21.6, 58.8, 2.6, 1.4], [39.6, 58.8, 2.6, 1.4]], cl);
  }
};

/* ---------------- Stumplet, Hollowmaw ---------------- */
ART_HD.frogmouth = (p, s) => {
  hdBase(p, () => ART.frogmouth(p, s));
  const q = at64(p), st = '#6a6058', ta = '#4a3e34', bark = '#54381e';
  if (s === 0) {
    q.eye(26, 26, 2.3, '#e8b830'); q.eye(33, 26, 2.0, '#e8b830');
    q.ln([23.4, 23.2, 28.4, 22.8], 1, st); q.ln([31, 22.8, 35.4, 23.2], 1, st);
    q.tufts(30, 29, 10, 7, '#a8a098', -2.4, -0.6, 5, 1.8, 1.2);
    q.feathers(32, 46, 8, 11, '#7a7068', 4, 3.4);
    q.ln([21, 33.6, 32, 32.4], 1, '#5a4a3a');
    q.claws([[28, 57.6, 1.9, 1.4], [30, 57.8, 1.4, 1.2], [35, 57.6, 1.9, 1.4], [37, 57.8, 1.4, 1.2]], ta);
    q.ln([14, 59.4, 24, 59.4], 1, bark); q.ln([34, 59.6, 50, 59.6], 1, bark); q.px(44, 58.4, '#8a6a42');
  } else {
    const ru = '#c8a0ff';
    q.glow(25, 20, 2.5, ru); q.glow(34, 20, 2.3, ru);
    q.ln([21.4, 16.8, 27.6, 16.6], 1, st); q.ln([31.4, 16.6, 37, 17], 1, st);
    q.tufts(30, 22, 12, 8, '#9a9080', -2.4, -0.6, 6, 2, 1.3);
    q.strands(32, 41, 13, 18, '#6e6658', -0.6, 0.9, 5, 3); q.strands(32, 41, 13, 18, '#6e6658', 2.2, 3.8, 5, 3);
    q.ln([18, 28.6, 32, 26.4], 1, '#5a4a3a');
    q.claws([[27, 58.4, 1.9, 1.5], [29, 58.8, 1.4, 1.3], [37, 58.4, 1.9, 1.5], [39, 58.8, 1.4, 1.3]], ta);
    q.ln([8, 59.4, 22, 59.4], 1, bark); q.ln([42, 59.6, 56, 59.6], 1, bark);
  }
};

/* ---------------- Goanlet, Goannox ---------------- */
ART_HD.goanna = (p, s) => {
  hdBase(p, () => ART.goanna(p, s));
  const q = at64(p), sl = '#968c7a', sd = '#544c40', ink = '#4a4236', cl = '#3a342a', band = '#443c32';
  if (s === 0) {
    q.eye(17, 47, 1.5, '#b08a30');
    q.scales(33, 51, 12, 6, 22, sl, sd); q.scales(18, 49, 7, 4.5, 6, sl, sd);
    q.ln([11.4, 50.6, 18, 50.4], 1, ink); q.px(12.2, 48, '#3a3228');
    for (const [x, a, b] of [[46, 51.6, 55.2], [51, 52.6, 55.6], [56, 53.6, 56.2]]) q.ln([x, a, x, b], 1, band);
    q.claws([[20, 60.8, 2.5, 1.4], [21.6, 61.2, 2.1, 1.3], [34, 60.8, 2.5, 1.4], [35.6, 61.2, 2.1, 1.3]], cl);
  } else {
    q.glow(14, 42, 1.9, '#d8a0ff');
    q.scales(34, 48, 15, 7, 30, sl, sd); q.scales(15, 45, 9, 6, 8, sl, sd);
    q.ln([6, 48, 15, 47.6], 1, ink); q.px(7.4, 44.4, '#3a3228');
    for (const [x, a, b] of [[48, 48, 54.2], [53, 49, 54.4], [58, 50, 54.6]]) q.ln([x, a, x, b], 1, band);
    q.claws([[16, 61.4, 2.5, 1.4], [17.8, 61.8, 2.1, 1.3], [35, 61.4, 2.5, 1.4], [36.8, 61.8, 2.1, 1.3]], cl);
  }
};

/* ---------------- Flitlet, Ghostwing ---------------- */
ART_HD.ghostbat = (p, s) => {
  hdBase(p, () => ART.ghostbat(p, s));
  const q = at64(p), fu = '#d8d8e0', fd = '#b4b4c4', fi = '#9a9ab0', ei = '#d4a0ac', nl = '#e0b8c0';
  if (s === 0) {
    q.eye(31, 37, 1.3, '#5a3a3a'); q.eye(35.5, 37, 1.3, '#5a3a3a');
    q.tufts(33, 44, 6, 7, fu, -0.2, 3.3, 6, 1.6, 1.2); q.strands(33, 44, 6, 7, fd, -0.4, 3.5, 5, 2);
    q.ln([30, 44, 12, 40], 1, fi); q.ln([30, 46, 18, 48], 1, fi); q.ln([36, 44, 54, 40], 1, fi); q.ln([36, 46, 48, 48], 1, fi);
    q.ln([28.6, 29, 29.6, 35], 1, ei); q.ln([37.4, 29, 36.4, 35], 1, ei);
    q.p([32.4, 39.4, 33.2, 38.2, 34, 39.4], nl);
    q.claws([[8.4, 30.4, -2.4, 1.3], [57.6, 30.4, -0.7, 1.3]], '#5a5a6a');
  } else {
    q.glow(30.5, 33, 1.6, '#a8a0ff'); q.glow(35.5, 33, 1.6, '#a8a0ff');
    q.tufts(33, 42, 7, 8, fu, -0.2, 3.3, 6, 1.8, 1.2); q.strands(33, 42, 7, 8, fd, -0.4, 3.5, 5, 2.2);
    q.ln([30, 42, 10, 30], 1, fi); q.ln([36, 42, 56, 30], 1, fi);
    q.ln([27.4, 22, 28.4, 30], 1, ei); q.ln([38.6, 22, 37.6, 30], 1, ei);
    q.p([32.2, 36.2, 33, 34.8, 33.8, 36.2], nl);
  }
};

/* ---------------- Skinklet, Azurascale ---------------- */
ART_HD.skink = (p, s) => {
  hdBase(p, () => ART.skink(p, s));
  const q = at64(p);
  if (s === 0) {
    q.eye(17, 47, 1.4, '#8a5a2a');
    q.scales(34, 50, 14, 5, 26, '#c4ac88', '#7a6850'); q.scales(18, 49, 6, 5, 5, '#ccb490', '#8a7458');
    q.ln([12.6, 50.6, 18.4, 51], 1, '#6a5a44'); q.px(13, 48.4, '#5a4a3a');
    q.ln([22, 55, 44, 55.4], 1, '#c8b08c');
    q.claws([[22, 59, 2.4, 1.4], [23.4, 59.4, 1.9, 1.3], [42, 59, 2.4, 1.4], [43.4, 59.4, 1.9, 1.3]], '#4a3e30');
  } else {
    q.glow(14, 43, 1.8, '#40e0ff');
    q.scales(34, 48, 17, 6, 34, '#a89e8c', '#5e5648'); q.scales(15, 46, 8, 6.5, 6, '#b0a694', '#6a6252');
    q.ln([8, 48.6, 15, 49.4], 1, '#5a5244');
    q.claws([[20, 60, 2.4, 1.5], [21.6, 60.4, 1.9, 1.4], [44, 60, 2.4, 1.5], [45.6, 60.4, 1.9, 1.4]], '#3a362e');
  }
};

/* ---------------- Fluttle, Mothalune ---------------- */
ART_HD.bogong = (p, s) => {
  hdBase(p, () => ART.bogong(p, s));
  const q = at64(p), fz = '#8a6a4a', vein = '#5a3c24';
  if (s === 0) {
    q.eye(30, 19.5, 1.4, '#3a2a20'); q.eye(34, 19.5, 1.4, '#3a2a20');
    q.tufts(32, 27, 6.5, 6, fz, -0.4, 3.5, 6, 1.4, 1.1); q.tufts(32, 20, 4.5, 4.5, '#9a7a5a', -2.6, -0.5, 4, 1.2, 1);
    q.scales(22, 42, 8, 5, 10, '#8a6a46', '#4e3620'); q.scales(42, 42, 8, 5, 10, '#8a6a46', '#4e3620');
    q.ln([11, 51, 30, 46.6], 1, '#8e6e48'); q.ln([53, 51, 34, 46.6], 1, '#8e6e48');
  } else {
    q.glow(31.5, 33, 1.3, '#e8d8a0'); q.glow(35, 33, 1.3, '#e8d8a0');
    q.tufts(33, 42, 4, 10, fz, -0.6, 0.6, 3, 1.4, 1); q.tufts(33, 42, 4, 10, fz, 2.5, 3.8, 3, 1.4, 1);
    for (const y of [40, 44, 48]) q.ln([30.4, y, 35.6, y], 1, '#6a4c30');
    q.scales(14, 26, 8, 7, 10, '#82603e', '#4a321e'); q.scales(52, 26, 8, 7, 10, '#82603e', '#4a321e');
    q.ln([30, 42, 10, 46], 1, vein); q.ln([36, 42, 56, 46], 1, vein);
  }
};

/* ---------------- Geckopal, Opalisk ---------------- */
ART_HD.opalgecko = (p, s) => {
  hdBase(p, () => ART.opalgecko(p, s));
  const q = at64(p);
  if (s === 0) {
    // keeps the big yellow gecko eye: a thin rim, the slit pupil and a catchlight
    q.e(21, 41, 2.9, 3.0, '#3a2a14'); q.e(21, 41, 2.45, 2.55, '#f0e070'); q.e(21.2, 41.2, 0.45, 2.0, '#0a0608'); q.px(19.6, 39.2, '#ffffff');
    q.scales(34, 48, 10, 3, 12, '#e8d4ac', '#b0946c'); q.scales(16, 45, 4, 2.5, 4, '#e8d4ac', '#b0946c');
    for (const x of [21, 23.5, 26, 43, 45.5, 48]) q.px(x - 0.5, 55.4, '#ecdcbc');
    q.px(28.5, 42, '#ffffff'); q.px(37.5, 41.8, '#ffffff'); q.px(12, 44, '#8a7050');
  } else {
    q.glow(19, 39, 2.4, '#9af8ff');
    q.scales(34, 47, 14, 3.5, 16, '#dcc8a0', '#9a8058'); q.scales(13, 44, 4, 2, 4, '#dcc8a0', '#9a8058');
    for (const x of [17, 20, 23, 45, 48, 51]) q.px(x - 0.5, 56.4, '#e0cca8');
    q.px(25, 31, '#ffffff'); q.px(33.6, 28, '#ffffff'); q.px(42, 31, '#ffffff'); q.px(8.4, 42, '#7a6040');
  }
};

/* ---------------- Snoozum, Hibernox ---------------- */
ART_HD.pygmypossum = (p, s) => {
  hdBase(p, () => ART.pygmypossum(p, s));
  const q = at64(p);
  if (s === 0) {
    const fu = '#aab4d0', fd = '#76809e';
    q.eye(26, 42, 2.4, '#3a2a2a');
    q.tufts(29, 44, 8, 7, fu, -1.0, -0.1, 2, 1.8); q.tufts(29, 44, 8, 7, fu, 0.8, 1.6, 2, 1.6);
    q.tufts(36, 50, 11, 9, fu, -1.4, 0.4, 5, 2); q.strands(36, 50, 11, 9, fd, -1.1, 0.8, 5, 2.4);
    q.strands(33, 53, 6, 5, '#d4dcee', 1.9, 3.4, 3, 1.6);
    q.ln([20.6, 46.6, 15, 46], 1, fd); q.ln([20.6, 47.6, 15, 49], 1, fd);
    q.px(44, 46, '#ffffff');
    q.claws([[25.2, 56.4, 2.6, 1.2], [31.2, 57.4, 2.6, 1.2]], '#e8eef8');
  } else {
    const fu = '#e2ecf6', fd = '#8ea4c0';
    q.glow(25, 33, 2.9, '#9af0ff');
    q.tufts(28, 35, 9, 8, fu, -0.9, -0.1, 2, 2); q.tufts(28, 35, 9, 8, fu, 0.7, 1.5, 2, 1.8);
    q.tufts(36, 47, 13, 12, fu, -1.4, 0.4, 6, 2.4); q.strands(36, 47, 13, 12, fd, -1.1, 0.9, 6, 3);
    q.ln([17.6, 38.6, 12, 38], 1, fd); q.ln([17.6, 39.6, 12, 41], 1, fd);
    q.claws([[24.2, 59.4, 2.6, 1.3], [32.2, 60.4, 2.6, 1.3]], '#f6f9ff');
  }
};

/* ---------------- Relicub, Aeonox ---------------- */
ART_HD.diprotodon = (p, s) => {
  hdBase(p, () => ART.diprotodon(p, s));
  const q = at64(p), cl = '#e8dcc4';
  if (s === 0) {
    q.eye(16, 42, 1.5, '#4a2e1e');
    q.tufts(36, 44, 16, 11, '#8a6a50', -1.9, 0.2, 7, 2.2); q.strands(36, 44, 16, 11, '#664c38', -1.5, 0.8, 7, 3);
    q.tufts(18, 44, 9, 8, '#9a7a5c', -1.6, -0.4, 3, 1.8);
    q.px(9.4, 44.6, '#5a4a3e'); q.ln([12, 40.6, 15.6, 40], 1, '#7a5c44'); q.e(22, 36.6, 1.2, 1.6, '#6a4a38');
    q.claws([[24.4, 60.2, 2.3, 1.4], [26.4, 60.6, 1.9, 1.3], [43.4, 60.2, 2.3, 1.4], [45.4, 60.6, 1.9, 1.3]], cl);
  } else {
    q.glow(12, 38, 2, '#ffb030');
    q.tufts(37, 38, 22, 15, '#7a5a44', -0.9, 0.4, 5, 2.4); q.strands(37, 38, 22, 15, '#5c4232', -0.6, 1.2, 6, 3.2);
    q.tufts(14, 40, 10, 9, '#8a6a50', -1.8, -0.6, 3, 2);
    q.px(4.4, 40.6, '#4a3a2e'); q.e(18, 30.8, 1.4, 1.9, '#5a3e2c');
    q.claws([[18.4, 60.2, 2.3, 1.5], [20.6, 60.6, 1.9, 1.4], [46.4, 60.2, 2.3, 1.5], [48.6, 60.6, 1.9, 1.4]], cl);
  }
};

/* ---------------- Numbling, Stripestral ---------------- */
ART_HD.numbat = (p, s) => {
  hdBase(p, () => ART.numbat(p, s));
  const q = at64(p), rb = '#b8683a', fd = '#8a4c2a', tl = '#8a5a3a', cl = '#e8dccc';
  if (s === 0) {
    q.eye(20, 42, 1.5, '#3a2418');
    q.ln([49, 37, 55, 47], 1, '#6e4630'); q.ln([47.6, 40, 52.6, 49], 1, '#a8704a');
    q.tufts(48.4, 35.6, 3, 3, tl, -2.6, -0.6, 4, 1.8, 1.1);
    q.tufts(36, 48, 13, 8, rb, -1.9, 0.1, 6, 2); q.strands(36, 48, 13, 8, fd, -1.4, 0.6, 6, 2.4);
    q.claws([[26, 60, 2.4, 1.4], [27.6, 60.4, 2, 1.3], [43, 60, 2.4, 1.4], [44.6, 60.4, 2, 1.3]], cl);
  } else {
    q.glow(15, 36, 1.9, '#ffd060');
    q.ln([50, 22, 56, 38], 1, '#6e4630');
    q.tufts(34, 44, 17, 11, rb, -0.9, 0.2, 4, 2.2); q.strands(34, 44, 17, 11, fd, -0.8, 0.9, 5, 3);
    q.claws([[21, 60, 2.4, 1.5], [22.8, 60.4, 2, 1.4], [42, 60, 2.4, 1.5], [43.8, 60.4, 2, 1.4]], cl);
  }
};

/* ---------------- second batch: more of the common wild families ---------------- */

/* Icypip, Frostpole */
ART_HD.icypole = (p, s) => {
  hdBase(p, () => ART.icypole(p, s));
  const q = at64(p), shine = '#c8f0ff';
  if (s === 0) {
    q.eye(28, 27, 1.9, '#2a4a7a'); q.eye(36, 27, 1.9, '#2a4a7a');
    q.e(25.6, 30.4, 1.4, 0.8, '#f0a0c0'); q.e(38.4, 30.4, 1.4, 0.8, '#f0a0c0');
    q.ln([24, 22, 24, 33], 1, shine); q.ln([40, 23, 40.4, 30], 1, '#8ad8ff');
    q.ln([28, 50, 26, 55], 1, '#b89060');
  } else {
    q.glow(28, 25.6, 2.2, '#40c8ff'); q.glow(37.5, 26, 2.1, '#40c8ff');
    q.ln([25, 24, 24.6, 30], 1, shine); q.ln([25, 40, 24.4, 47], 1, shine);
    q.ln([26, 5, 26.6, 9], 1, '#ffffff'); q.ln([33, 3, 33.4, 8], 1, '#ffffff');
  }
};

/* Glimmet, Lumiflare */
ART_HD.firefly = (p, s) => {
  hdBase(p, () => ART.firefly(p, s));
  const q = at64(p), seg = '#2a2a1e';
  if (s === 0) {
    const gl = '#e8ff80';
    q.eye(20, 46, 1.4, '#2a1a10'); q.px(21, 43.6, '#f0a080');
    q.ln([31, 40.4, 40, 39.8], 1, '#f0fcff');
    q.ln([30, 44, 30, 50.6], 1, seg); q.ln([35, 44, 35, 50.8], 1, seg);
    q.px(44.4, 45, '#ffffff');
    q.ln([46, 39.6, 46, 41], 1, gl); q.ln([52.4, 47, 53.8, 47], 1, gl); q.ln([50.6, 42.4, 51.6, 41.4], 1, gl); q.ln([50.6, 51.6, 51.6, 52.6], 1, gl);
  } else {
    const gl = '#f0ff80';
    q.glow(18, 43, 1.6, gl);
    q.ln([30, 37, 50, 23.4], 1, '#b8d8e8'); q.ln([25.4, 37, 34.6, 19], 1, '#a8c8d8');
    q.px(46, 25, '#ffffff'); q.px(33, 20, '#ffffff');
    q.ln([28, 39.4, 28, 48.6], 1, seg); q.ln([34, 38.6, 34, 49.4], 1, seg);
    q.px(46, 42, '#ffffff');
    q.ln([48, 33, 48, 34.6], 1, gl); q.ln([55, 37, 56.2, 35.8], 1, gl); q.ln([55, 51, 56.2, 52.2], 1, gl);
  }
};

/* Snowsprig, Frostbark */
ART_HD.snowgum = (p, s) => {
  hdBase(p, () => ART.snowgum(p, s));
  const q = at64(p);
  if (s === 0) {
    for (const [x, y, a] of [[22, 22, 0.5], [28, 24, 0.2], [36, 24, -0.3], [42, 21, -0.6], [30, 19, 0.9], [38, 17, -0.2], [25, 17, 0.4]]) q.e(x, y, 2.4, 0.8, '#a8c8a8', a);
    q.eye(29, 37, 1.8, '#4a3428'); q.eye(35, 37, 1.8, '#4a3428');
    q.e(27, 40, 1.2, 0.7, '#f0a8a0'); q.e(37, 40, 1.2, 0.7, '#f0a8a0');
    q.ln([31, 47, 31.4, 51], 1, '#d8885a'); q.ln([33.4, 44, 33, 40], 1, '#9ab0a0');
    q.px(30, 9.6, '#ffffff'); q.px(46, 22.6, '#ffffff');
    q.ln([22, 59, 19.6, 60.6], 1, '#7a6a50'); q.ln([42, 59, 44.4, 60.4], 1, '#7a6a50');
  } else {
    for (const [x, y, a] of [[22, 14, 0.5], [28, 16, 0.2], [36, 15, -0.3], [42, 12, -0.6], [18, 9, 0.6], [33, 8, -0.2], [47, 17, -0.5], [13, 11, 0.4]]) q.e(x, y, 2.4, 0.8, '#b8d8c8', a);
    q.glow(29, 36, 2.1, '#ffd890');
    for (const [x, y] of [[24, 18], [38, 18], [14, 14]]) q.ln([x, y, x, y + 3], 1, '#dff6ff');
    q.ln([31, 40, 30.4, 44], 1, '#ffd8a0'); q.ln([33, 48, 31.6, 52], 1, '#b8b0a8');
    q.px(26, 4.6, '#ffffff');
  }
};

/* Peglet, Hoistergeist */
ART_HD.hoist = (p, s) => {
  hdBase(p, () => ART.hoist(p, s));
  const q = at64(p), fold = '#dde0ec';
  if (s === 0) {
    q.eye(28, 28, 2.2, '#4a4a7a'); q.eye(36, 28, 2.2, '#4a4a7a');
    q.e(25, 31.6, 1.6, 0.9, '#f4c0d0'); q.e(39, 31.6, 1.6, 0.9, '#f4c0d0');
    q.ln([29, 38, 28, 46], 1, fold); q.ln([35, 38, 36, 45], 1, fold); q.ln([22, 30, 21, 40], 1, '#e4e6f0');
    q.ln([26, 17, 30, 15], 1, '#ffffff');
    q.ln([24.6, 18, 26.6, 22.6], 1, '#a8804e'); q.ln([37.6, 17, 37.6, 22.8], 1, '#a8804e');
  } else {
    q.glow(28.5, 18.5, 2.2, '#a080ff'); q.glow(35.5, 18.5, 2.1, '#a080ff');
    for (const x of [27, 29.5, 32, 34.5, 37]) q.ln([x, 38, x, 49], 1, x >= 33 ? '#18306a' : '#22408a');
    q.ln([12, 30, 13, 44], 1, fold); q.ln([50, 30, 51, 44], 1, '#c8ccdc');
    q.ln([26, 12, 30, 10.6], 1, '#ffffff'); q.ln([31.4, 32, 31.4, 56], 1, '#d0d6de');
  }
};

/* Larvel, Chrysalim, Azurelle */
ART_HD.butterfly = (p, s) => {
  hdBase(p, () => ART.butterfly(p, s));
  const q = at64(p);
  if (s === 0) {
    for (const [x, y] of [[49, 54], [42, 54], [35, 51], [28, 51], [21, 54]]) { q.e(x - 1.6, y - 2.4, 1.4, 0.8, '#b0f080'); q.ln([x, y - 5, x + 0.6, y - 6.6], 1, '#5a9a3a'); }
    q.eye(11, 49, 1.6, '#2a3a1a');
    q.e(14, 53, 1.4, 0.9, '#f0a0a0'); q.ln([9, 52.6, 10.6, 53.4, 12, 52.8], 1, '#2a3a1a');
    q.e(12, 38, 1, 1, '#ffc060'); q.e(18, 38, 1, 1, '#ffc060');
  } else if (s === 1) {
    q.eye(30, 38, 1.5, '#2a3a1a'); q.eye(37, 38, 1.5, '#2a3a1a');
    q.ln([27.4, 31.2, 40.6, 31.2], 1, '#2a4a1a'); for (const x of [28, 31, 34, 37, 40]) q.px(x, 30, '#f0d040');
    q.ln([29, 44, 39, 44], 1, '#6aa84a'); q.ln([30, 48, 38, 48], 1, '#6aa84a');
    q.ln([20, 7, 30, 7], 1, '#8a6a42'); q.px(42, 7.4, '#4a3a22'); q.px(30, 20, '#e8ffd0');
  } else {
    const vein = '#1a1a2a';
    q.glow(32, 26, 1.3, '#a0e8ff');
    q.ln([29, 30, 12, 14], 1, vein); q.ln([28, 33, 8, 24], 1, vein); q.ln([37, 30, 54, 14], 1, vein); q.ln([38, 33, 58, 24], 1, vein);
    q.ln([30, 42, 18, 48], 1, vein); q.ln([36, 42, 48, 48], 1, vein);
    q.ln([12, 15, 20, 22], 1, '#6ab8ff'); q.ln([54, 15, 46, 22], 1, '#6ab8ff');
    for (const [x, y] of [[4, 20], [6, 26], [9, 32], [60, 20], [58, 26], [55, 32], [16, 54], [50, 54]]) q.px(x, y, '#e8f4ff');
    for (const y of [36, 40, 44, 48]) q.ln([31.6, y, 34.4, y], 1, '#3a3a4e');
  }
};

/* Rangling, Wallarang, Crescentail */
ART_HD.boomerang = (p, s) => {
  hdBase(p, () => ART.boomerang(p, s));
  const q = at64(p), ein = '#d08878', cl = '#e8e0d8';
  if (s === 0) {
    const fu = '#7c7684', fd = '#55505e';
    q.eye(28, 32, 2, '#4a3428');
    q.tufts(29, 34, 8, 7, fu, -1.0, 0.3, 3, 1.8); q.tufts(36, 49, 9, 10, fu, -1.2, 0.5, 5, 2); q.strands(36, 49, 9, 10, fd, -1.0, 0.9, 5, 2.6);
    q.strands(33, 51, 5, 7, '#b0a8b0', 1.8, 3.4, 3, 2);
    q.ln([31, 17, 31.6, 27], 1, ein); q.ln([38, 16, 37.6, 26], 1, ein);
    q.ln([19, 38.4, 14, 38], 1, fd); q.ln([19, 39.4, 14, 40.6], 1, fd);
    q.claws([[22.4, 60.4, 2.8, 1.4], [24.4, 61, 2.5, 1.3]], cl);
  } else if (s === 1) {
    const fu = '#6c6678', fd = '#484454';
    q.eye(26, 17, 2, '#4a3428');
    q.tufts(28, 19, 7.5, 7, fu, -0.9, 0.4, 3, 1.8); q.tufts(34, 38, 9, 13, fu, -0.8, 0.6, 5, 2); q.strands(34, 38, 9, 13, fd, -0.7, 1.0, 5, 2.8);
    q.strands(31, 40, 5.5, 9, '#b0a8b0', 1.8, 3.4, 3, 2);
    q.ln([31, 2.6, 31.4, 12], 1, ein); q.ln([37, 2.6, 36.8, 12], 1, ein);
    q.ln([17, 23.4, 12, 23], 1, fd); q.ln([17, 24.4, 12, 25.6], 1, fd);
    q.claws([[20.6, 60.8, 2.8, 1.3], [22.6, 61.2, 2.5, 1.2]], cl);
  } else {
    const rd = '#5c628a', rdd = '#3c4064';
    q.glow(26, 16, 2.2, '#ffe880');
    q.tufts(28, 18, 8, 7.5, rd, -0.9, 0.4, 3, 2); q.tufts(34, 37, 10, 14, rd, -0.3, 0.5, 3, 2.2); q.strands(34, 37, 10, 14, rdd, -0.7, 1.0, 5, 3);
    q.ln([16, 22.4, 11, 22], 1, rdd); q.ln([16, 23.4, 11, 24.6], 1, rdd);
    q.claws([[19.6, 61.4, 2.8, 1.4], [21.6, 62, 2.5, 1.3]], '#e8e0f0');
    q.px(30, 36, '#fffbe0');
  }
};

/* Gumshade, Wraithgum: scribbly-gum marks on the white bark */
ART_HD.ghostgum = (p, s) => {
  hdBase(p, () => ART.ghostgum(p, s));
  const q = at64(p), scr = '#b8b0a4', glow = '#9affd0';
  if (s === 0) {
    q.glow(28.5, 31, 1.9, glow); q.glow(35, 31, 1.8, glow);
    q.ln([26.6, 44, 28, 45.4, 29.4, 44, 30.8, 45.4], 1, '#9a8a7a'); q.ln([32, 25, 33.4, 26.2, 34.8, 25, 36.2, 26.2], 1, scr);
    q.ln([38, 24, 38.8, 47], 1, '#d8d4c8'); q.px(17.4, 60, '#8a8274');
  } else {
    q.glow(28.6, 30, 2, glow); q.glow(33.8, 30, 1.9, glow);
    q.ln([24, 42, 25.6, 43.4, 27.2, 42, 28.8, 43.4], 1, scr); q.ln([33, 22, 34.6, 23.2, 36.2, 22, 37.8, 23.2], 1, scr); q.ln([24, 23, 25.4, 24.4, 26.8, 23], 1, scr);
    q.ln([39.6, 20, 41.2, 49], 1, '#d8d4c8'); q.px(14, 58, '#ffffff');
  }
};

/* Seadrift, Seadryad */
ART_HD.seadragon = (p, s) => {
  hdBase(p, () => ART.seadragon(p, s));
  const q = at64(p), spot = '#f0e090', hl = '#e0cc70';
  if (s === 0) {
    q.eye(24, 35, 1.5, '#5a3a20');
    for (const [x, y, a] of [[30, 34, -1.8], [38, 36, -1.2], [42, 46, 0.4], [26, 44, 2.2]]) q.ln([x, y, x + Math.cos(a) * 7, y + Math.sin(a) * 7], 1, '#7a9a3a');
    q.ln([30, 37, 29, 43], 1, '#a8923c'); q.ln([35, 38.6, 34, 44.4], 1, '#a8923c'); q.ln([40, 40.4, 39, 45.6], 1, '#a8923c');
    q.px(32, 39, spot); q.px(37, 41, spot); q.px(27, 38, spot);
    q.ln([41, 39.4, 47.6, 46.4, 49.4, 54], 1, hl); q.px(12.6, 35.6, '#9a8434');
  } else {
    q.glow(23, 31, 1.8, '#7affd0');
    for (const [x, y, a] of [[28, 26, -1.9], [36, 26, -1.4], [44, 30, -0.9], [48, 42, 0.2], [52, 52, 0.6], [26, 40, 2.3], [34, 46, 1.8]]) q.ln([x, y, x + Math.cos(a) * 10.5, y + Math.sin(a) * 10.5], 1, a > 1.5 || a < -1.6 ? '#7ad8a0' : '#5a8a3a');
    q.px(33, 35, spot); q.px(39, 38, spot); q.px(29, 33.6, spot); q.px(43, 39.6, spot);
    q.ln([43, 35, 51.6, 44, 53.4, 54], 1, hl);
    for (const [x, y, r] of [[12, 40, 1.2], [16, 46, 0.9], [56, 28, 1.1]]) { q.e(x, y, r, r, '#d8fff0'); q.px(x - 0.4, y - 0.4, '#ffffff'); }
  }
};

/* Calfin, Breachorus */
ART_HD.humpback = (p, s) => {
  hdBase(p, () => ART.humpback(p, s));
  const q = at64(p);
  if (s === 0) {
    q.eye(17, 46, 1.4, '#2a3448');
    q.ln([18, 38.6, 30, 36.4, 42, 38], 1, '#6a7a94'); q.ln([12, 47.6, 20, 49], 1, '#3a4a60');
    for (const [x, y] of [[24, 40], [27, 39], [36, 39.4], [44, 42]]) q.px(x, y, '#c8d0dc');
    q.px(40, 57.4, '#9aa4b4'); q.px(37, 56.6, '#9aa4b4');
    q.px(10, 59, '#ffffff'); q.px(52, 59.6, '#ffffff'); q.ln([44, 59, 50, 59], 1, '#b8e8ff');
  } else {
    q.glow(14, 35, 1.9, '#80e0ff');
    q.ln([16, 28.4, 26, 28.6, 36, 31.6, 46, 37.6], 1, '#5a6a8c'); q.ln([8, 36, 16, 40.4], 1, '#2a3a58');
    for (const [x, y] of [[24, 30], [30, 31], [40, 35]]) q.px(x, y, '#c8d4e8');
    q.px(8, 59, '#ffffff'); q.px(56, 60, '#ffffff');
  }
};

/* Speckling, Starmaw */
ART_HD.whaleshark = (p, s) => {
  hdBase(p, () => ART.whaleshark(p, s));
  const q = at64(p);
  if (s === 0) {
    q.eye(16, 45, 1.3, '#1e2a38');
    for (const x of [21, 23, 25]) q.ln([x, 44, x - 0.6, 49], 1, '#3a5a7a');
    for (const [x, y] of [[30, 42.6], [36, 43.4], [42, 43], [24, 42.4], [48, 44]]) q.px(x, y, '#dce8f0');
    q.ln([16, 40, 30, 37.4, 44, 39.4], 1, '#6a8aaa'); q.ln([35, 37, 40, 31], 1, '#6a8aaa');
  } else {
    q.glow(13, 41, 1.7, '#a0e0ff');
    for (const x of [18, 20.4, 22.8]) q.ln([x, 39, x - 0.6, 45], 1, '#1e2e5a');
    q.ln([12, 35, 28, 31.4, 44, 33.6], 1, '#3e5088'); q.ln([35, 31, 41, 22], 1, '#3e5088');
    q.px(30, 36, '#ffffff'); q.px(44, 44, '#ffffff');
  }
};

/* Inkygnet, Swanoir */
ART_HD.blackswan = (p, s) => {
  hdBase(p, () => ART.blackswan(p, s));
  const q = at64(p);
  if (s === 0) {
    q.tufts(36, 50, 11, 8, '#8a8a90', -2.2, 0.2, 7, 1.8, 1.2); q.tufts(24, 33, 5, 4.5, '#9a9aa0', -2.6, -0.6, 3, 1.4, 1);
    q.feathers(40, 48, 5, 3, '#606068', 3, 2);
    q.eye(23, 32, 1.4, '#3a2a2a'); q.e(25, 35, 1.2, 0.8, '#b8a0a8');
    q.ln([14.6, 34.4, 19, 33.4], 1, '#7a7a7a'); q.px(16, 34, '#3a3a3a');
    q.ln([16, 58, 22, 58], 1, '#b8e8ff'); q.px(50, 58, '#ffffff');
  } else {
    q.glow(22, 17, 1.6, '#ff6a8a');
    q.feathers(34, 51, 8, 4, '#3a3a4a', 3.4, 2.6);
    q.ln([27, 44, 21.6, 36, 25, 27], 1, '#3a3a4c'); q.px(21, 15, '#4a4a5c');
    q.ln([9.4, 20.4, 17, 19], 1, '#ff7a6a'); q.ln([50, 47, 56, 46.4], 1, '#c8c8d0');
    q.ln([14, 59, 20, 59], 1, '#b8e8ff'); q.px(54, 59.4, '#ffffff');
  }
};

/* Goldig, Aurumole: no eyes in the wild, so a happy closed-eye smile instead */
ART_HD.marsupialmole = (p, s) => {
  hdBase(p, () => ART.marsupialmole(p, s));
  const q = at64(p), sand = '#c8a060';
  if (s === 0) {
    q.tufts(36, 51, 12, 8, '#f0c860', -2.0, 0.2, 7, 2, 1.3); q.strands(36, 51, 12, 8, '#c8a040', -1.6, 0.6, 6, 2.4);
    q.tufts(24, 51, 6, 5.5, '#f0d070', -2.2, -1.0, 3, 1.6);
    q.ln([20.6, 49.4, 22, 48.6, 23.4, 49.4], 1, '#9a6a20'); q.e(24, 53.6, 1.4, 0.8, '#f0a890');
    q.ln([15, 51, 17.4, 50.2], 1, '#d08880'); q.ln([15, 53, 17.4, 53.6], 1, '#d08880');
    q.ln([22.4, 59.8, 26.4, 57.4], 1, '#c8c8b8'); q.ln([38, 60.2, 41, 57.2], 1, '#c8c8b8');
    q.px(12, 58.4, sand); q.px(54, 59, sand); q.px(46, 61, sand);
  } else {
    q.tufts(36, 47, 16, 11, '#ffd860', -1.6, 0.3, 7, 2.2, 1.4); q.strands(36, 47, 16, 11, '#c8a030', -1.3, 0.8, 7, 3);
    q.ln([15, 45, 17, 44.2, 19, 45], 1, '#b8901c'); q.e(21, 51, 1.6, 0.9, '#f0a890');
    q.ln([8, 46.4, 11, 45.6], 1, '#e08898'); q.ln([8, 49.6, 11, 50.4], 1, '#e08898');
    q.ln([17, 60.4, 21.6, 56.6], 1, '#d8d0b0'); q.ln([40, 61, 43.6, 56.6], 1, '#d8d0b0');
    q.px(30, 40, '#ffffff'); q.px(44, 44, '#fff8d0'); q.px(26, 52, '#fff8d0');
  }
};

/* ---------------- third batch ---------------- */

/* Coilet, Tapestrix */
ART_HD.python = (p, s) => {
  hdBase(p, () => ART.python(p, s));
  const q = at64(p);
  if (s === 0) {
    const lt = '#5aba68', dk = '#22663a';
    q.eye(17, 34, 1.4, '#e8c030', true);
    q.scales(36, 55, 15, 4, 24, lt, dk); q.scales(38, 50, 11, 3, 14, lt, dk);
    q.ln([28, 53.6, 48, 53.6], 1, '#2a7a3a'); q.ln([29, 46, 24, 39.4, 21, 36.4], 1, '#6ace78');
    q.scales(18, 35, 5, 3.5, 4, '#6ace78', '#2a7a3a'); q.px(13.6, 34.4, '#1e4a28'); q.ln([13.6, 36.4, 19, 37], 1, '#2a7a3a');
  } else {
    const lt = '#8aaa5a', dk = '#3a4a20';
    q.glow(16, 23, 1.8, '#e8d870');
    q.scales(36, 56, 19, 5, 28, lt, dk); q.scales(38, 50, 15, 4, 20, lt, dk); q.scales(40, 45, 10, 3, 10, lt, dk);
    q.ln([24, 53.4, 52, 53.4], 1, '#4a6a2a'); q.ln([30, 48.4, 50, 48.4], 1, '#4a6a2a');
    q.ln([32, 41, 25.6, 31, 21, 27], 1, '#9aba68');
    q.scales(17, 25, 6, 4, 5, '#9aba68', '#4a6a2a'); q.px(11, 24, '#2c3a18'); q.ln([11, 27, 18, 28], 1, '#4a6a2a');
    q.ln([47, 58, 52.4, 44, 48.4, 30, 52.4, 17], 1, '#7a6a42');
  }
};

/* Termound, Cathedrite */
ART_HD.termites = (p, s) => {
  hdBase(p, () => ART.termites(p, s));
  const q = at64(p), grass = '#8aa850';
  if (s === 0) {
    q.ln([27, 40, 25, 58], 1, '#a8582a'); q.ln([38, 42, 40, 58], 1, '#a8582a'); q.ln([33, 24, 32, 36], 1, '#a8582a');
    q.ln([29, 30, 27.4, 38], 1, '#e08a50'); q.ln([31, 24, 30, 28], 1, '#e08a50');
    q.e(30, 54, 1.2, 1.6, '#5a2a1a'); q.e(36, 36, 0.9, 1.2, '#5a2a1a');
    q.eye(29, 44, 1.7, '#3a1a10'); q.eye(36, 44, 1.7, '#3a1a10');
    q.e(26.4, 47, 1.2, 0.7, '#f0a080'); q.e(38.6, 47, 1.2, 0.7, '#f0a080');
    q.ln([16, 60, 15, 56.6], 1, grass); q.ln([17.4, 60, 18, 57], 1, grass); q.ln([47, 60, 48, 56.4], 1, grass);
  } else {
    q.glow(29, 50, 1.8, '#ffb060'); q.glow(36, 50, 1.8, '#ffb060');
    q.ln([22, 30, 18, 58], 1, '#9a4a2a'); q.ln([42, 30, 46, 58], 1, '#9a4a2a'); q.ln([31, 8, 30, 20], 1, '#9a4a2a');
    q.ln([27, 14, 25, 24], 1, '#e88a50'); q.ln([16, 44, 14, 52], 1, '#e88a50');
    for (const [x, y] of [[24, 40], [40, 40], [32, 26], [16, 50], [48, 50]]) q.px(x - 0.6, y - 1.6, '#fff0c0');
    q.ln([10, 61, 9, 57.6], 1, grass); q.ln([54, 61, 55, 57.4], 1, grass);
  }
};

/* Rosekin, Crimsoar */
ART_HD.rosella = (p, s) => {
  hdBase(p, () => ART.rosella(p, s));
  const q = at64(p), tl = '#2a4ab0', tl2 = '#6a9af0', ft = '#5a5a5a';
  if (s === 0) {
    q.eye(25, 32, 1.6, '#3a1a10');
    q.feathers(32, 48, 6, 6, '#b82a2a', 3, 2.6); q.tufts(26, 34, 7, 6, '#e04a3a', -2.4, -0.8, 4, 1.6, 1.1);
    q.ln([45, 51, 56, 58.4], 1, tl); q.ln([46, 49.6, 57, 56.4], 1, tl2);
    q.px(15.6, 35.6, '#c8c0a8'); q.ln([16, 35, 19, 35], 1, '#b8b098'); q.px(22, 37, '#8ab8ff');
    q.claws([[29, 60, 2.6, 1.2], [35, 60, 0.6, 1.2]], ft);
  } else {
    q.glow(23, 29, 1.8, '#ffd060');
    q.feathers(32, 46, 8, 7, '#b82424', 3.4, 2.8);
    q.ln([40, 38, 60, 24], 1, '#4a4a4a'); q.ln([44, 42, 60, 30], 1, '#4a4a4a');
    q.ln([45, 49, 58, 57.6], 1, tl); q.ln([46, 47.6, 59, 55], 1, tl2);
    q.px(12.6, 33.4, '#c8c0a8'); q.px(20.6, 35, '#9ad0ff');
    q.claws([[29, 61, 2.6, 1.3], [36, 61, 0.6, 1.3]], ft);
  }
};

/* Didgelet, Dronewood: a hollow log, with knots and wood grain */
ART_HD.didgeridoo = (p, s) => {
  hdBase(p, () => ART.didgeridoo(p, s));
  const q = at64(p);
  if (s === 0) {
    q.eye(27, 39, 1.9, '#4a2a14');
    q.ln([22, 36.6, 36, 35.6, 50, 37], 1, '#a87448');
    q.ln([30, 40, 36, 39.4], 1, '#a87448'); q.ln([40, 47.4, 46, 46.6], 1, '#6a4024'); q.ln([24, 48, 30, 47.6], 1, '#6a4024');
    q.e(44, 40, 1.4, 1, '#6a4024'); q.px(43.6, 39.6, '#b07a4a');
    q.ln([15.4, 40, 14.6, 46, 15.4, 52], 1, '#c8905a'); q.px(40, 29, '#9ad070');
  } else {
    q.glow(29, 26, 2.1, '#ffd080');
    q.ln([38, 22, 42, 30], 1, '#5a3218'); q.ln([40, 40, 42, 50], 1, '#5a3218'); q.ln([28, 44, 27, 52], 1, '#a8703e');
    q.ln([16, 13, 20, 10, 26, 9.4], 1, '#c8905a'); q.e(38, 36, 1.4, 1, '#5a3218');
  }
};

/* Icelid, Coolabox */
ART_HD.esky = (p, s) => {
  hdBase(p, () => ART.esky(p, s));
  const q = at64(p), rib = '#b8c4d2', band = '#5a9af0';
  if (s === 0) {
    q.eye(25, 44, 2, '#2a4a7a'); q.eye(34, 44, 2, '#2a4a7a');
    q.ln([16, 33.6, 44, 34.4], 1, band); q.ln([18, 51.6, 42, 51.6], 1, band);
    q.ln([45.6, 37, 45.6, 49], 1, rib); q.ln([48, 35.6, 48, 47.6], 1, rib);
    q.ln([19, 40, 19, 48], 1, '#ffffff'); q.px(6.4, 38.2, '#ffffff');
    q.px(21.4, 59.8, '#f8f8f8'); q.px(41, 58, '#f8f8f8');
  } else {
    q.glow(19, 23, 2, '#7ae8ff'); q.glow(32, 23, 2, '#7ae8ff');
    q.ln([44.6, 30, 44.6, 52], 1, rib); q.ln([48, 28, 48, 49], 1, rib);
    q.ln([14, 34, 14, 40], 1, '#ffffff'); q.ln([14, 46, 14, 49], 1, '#ffffff');
    q.ln([13, 42.6, 41, 42.6], 1, band); q.ln([13, 50.6, 41, 50.6], 1, band); q.ln([12, 20.6, 44, 20.6], 1, '#6aa8f8');
    q.px(56, 38, '#ffffff');
  }
};

/* Mindle, Minmirage: the light flickers round its edge like a flame */
ART_HD.minmin = (p, s) => {
  hdBase(p, () => ART.minmin(p, s));
  const q = at64(p), fl = '#c8ffe0';
  if (s === 0) {
    q.tufts(30, 36, 10, 10, fl, -2.8, -0.4, 6, 1.6, 1);
    q.eye(26, 36, 1.9, '#2a6a5a'); q.eye(33, 36, 1.9, '#2a6a5a');
    q.e(23, 39.6, 1.4, 0.8, '#ffc0d0'); q.e(36, 39.6, 1.4, 0.8, '#ffc0d0');
    q.px(34, 30, '#ffffff'); q.px(44, 44, '#e8fff0'); q.px(48, 47, '#e8fff0');
  } else {
    q.tufts(31, 33, 11, 11, fl, -2.8, -0.4, 7, 1.8, 1.1);
    q.glow(27, 32, 2.2, '#4ad8a8'); q.glow(35, 32, 2.1, '#4ad8a8');
    q.px(10.6, 20.4, '#ffffff'); q.px(52.4, 18.2, '#ffffff'); q.px(20, 58, '#fff0c8'); q.px(44, 58, '#fff0c8');
  }
};

/* Dropcub, Dreadrop */
ART_HD.dropbear = (p, s) => {
  hdBase(p, () => ART.dropbear(p, s));
  const q = at64(p), fur = '#9a94b0', furL = '#d8d4e8', furD = '#6a6488', glow = '#c080ff';
  if (s === 0) {
    q.ln([4, 9.6, 28, 10.8], 1, '#9a7a52'); q.ln([36, 11.6, 60, 12.6], 1, '#5a3e24');
    q.tufts(20.5, 24, 5, 5, furL, -3.0, -1.6, 3, 1.6, 1); q.tufts(39.5, 24, 5, 5, furL, -1.5, -0.1, 3, 1.6, 1);
    q.tufts(30, 30, 10, 9, fur, 0.3, 1.0, 2, 1.8); q.tufts(30, 30, 10, 9, fur, 2.1, 2.8, 2, 1.8);
    q.strands(31, 44, 8, 9, furD, -0.8, 0.9, 4, 2.4); q.strands(31, 46, 5, 6, '#b8b4d0', 1.8, 3.4, 3, 1.6);
    q.glow(25.5, 28.5, 1.9, glow); q.glow(34.5, 28.5, 1.9, glow); q.px(29, 30.6, '#5a5a66');
  } else {
    q.tufts(20, 15, 6, 6, furL, -3.0, -1.6, 3, 1.8, 1.1); q.tufts(44, 15, 6, 6, furL, -1.5, -0.1, 3, 1.8, 1.1);
    q.tufts(32, 22, 11, 9.5, fur, 0.2, 1.0, 3, 2); q.tufts(32, 22, 11, 9.5, fur, 2.1, 2.9, 3, 2);
    q.tufts(32, 37, 13, 13, fur, -0.6, 0.7, 4, 2.2); q.tufts(32, 37, 13, 13, fur, 2.4, 3.7, 4, 2.2);
    q.strands(32, 37, 13, 13, furD, -0.5, 1.0, 5, 3); q.strands(32, 40, 8, 9.5, '#b8b4d0', 1.6, 3.4, 4, 2);
    q.glow(26.5, 20.5, 2.2, glow); q.glow(37.5, 20.5, 2.2, glow); q.px(31, 23, '#5a5a66');
  }
};

/* Floelet, Bergalith */
ART_HD.berg = (p, s) => {
  hdBase(p, () => ART.berg(p, s));
  const q = at64(p), crack = '#7ab0d0';
  if (s === 0) {
    q.eye(28, 34, 2, '#2a5a8a'); q.eye(36, 34, 2, '#2a5a8a');
    q.e(25, 37.4, 1.3, 0.8, '#f0b0c8'); q.e(39, 37.4, 1.3, 0.8, '#f0b0c8');
    q.px(24, 26, '#ffffff'); q.px(32, 24.6, '#ffffff');
    q.ln([22, 36, 24, 40, 22.6, 43], 1, crack);
    q.ln([26, 23, 26, 25], 1, '#ffffff'); q.ln([34, 23.4, 34, 25.6], 1, '#ffffff');
    q.px(30, 48, '#6a5a4a'); q.px(41, 47.4, '#a89888');
  } else {
    q.glow(28.5, 25.5, 2.2, '#60d8ff'); q.glow(35.5, 25.2, 2.1, '#60d8ff');
    q.px(20, 16, '#ffffff'); q.px(32, 12.4, '#ffffff'); q.px(46, 20, '#ffffff');
    q.ln([20, 32, 22, 38, 20, 42], 1, crack); q.ln([44, 40, 46, 44], 1, crack);
    q.ln([24, 13, 24, 15.6], 1, '#ffffff'); q.ln([42, 11.4, 42, 14], 1, '#ffffff');
    q.ln([4, 41, 9, 40], 1, '#e0f6ff'); q.ln([55, 6, 60, 5], 1, '#e0f6ff');
  }
};

/* Emulet, Emurge */
ART_HD.emu = (p, s) => {
  hdBase(p, () => ART.emu(p, s));
  const q = at64(p);
  if (s === 0) {
    const cr = '#e8d8b0';
    q.tufts(34, 44, 12, 10, cr, -2.4, 0.6, 8, 1.8, 1.3); q.tufts(23, 26, 6, 5.5, cr, -2.4, -0.6, 3, 1.6, 1.1);
    q.eye(21, 24, 1.7, '#5a3a20'); q.e(24.6, 28.6, 1.2, 0.7, '#f0b0a0');
    q.px(30, 42.4, '#c8b890'); q.px(38, 47, '#c8b890'); q.ln([13, 27.4, 16.6, 26.8], 1, '#6a5a50');
    q.claws([[28, 61, 2.9, 1.6], [28, 61, 1.9, 1.4], [38, 61, 2.9, 1.6], [38, 61, 1.9, 1.4]], '#6a5a4a');
  } else {
    const br = '#7a5a40', nk = '#6a7a9a';
    q.tufts(38, 38, 15, 12, br, -2.0, 0.9, 9, 2.6, 1.4); q.strands(38, 38, 15, 12, '#5a4030', -1.6, 1.2, 7, 3);
    q.ln([25, 14, 26, 30], 1, '#5a6a88'); q.ln([28, 13, 28.4, 31], 1, '#8a9aba');
    q.tufts(25, 9, 5.5, 5, nk, -2.2, -1.0, 3, 1.6, 1);
    q.glow(24, 7, 1.7, '#ffd040'); q.ln([14, 9.6, 19, 8.6], 1, '#5a5a64');
    q.claws([[20, 61, 2.9, 1.6], [20, 61, 1.9, 1.4], [52, 60, 2.9, 1.6], [52, 60, 1.9, 1.4]], '#5a4a3a');
  }
};

/* Turtleaf, Coralback */
ART_HD.turtle = (p, s) => {
  hdBase(p, () => ART.turtle(p, s));
  const q = at64(p), marg = '#4a7a4a', fl = '#a0d0a8';
  if (s === 0) {
    for (const x of [25, 30, 35, 40, 45]) q.ln([x, 51, x, 56.6], 1, marg);
    for (const [x, y] of [[28, 48], [36, 46], [42, 50], [32, 53]]) q.e(x - 1, y - 0.8, 1.4, 0.7, '#b0e0a8', 0.4);
    q.ln([36, 42, 37, 39], 1, '#5a8a3a'); q.e(38.6, 38.4, 2, 0.9, '#8ad070', -0.5);
    q.eye(14, 46, 1.6, '#3a2a1a');
    q.px(17, 46, '#9ad0a8'); q.px(19, 49, '#9ad0a8'); q.px(15, 50, '#5e9070');
    q.px(16, 56, fl); q.px(20, 56.6, fl); q.px(45, 57, fl);
  } else {
    for (const x of [18, 24, 30, 36, 42, 48]) q.ln([x, 49, x, 55.6], 1, marg);
    q.e(22, 42, 1.8, 0.9, '#8ac08a', 0.3); q.e(46, 42, 1.8, 0.9, '#8ac08a', -0.3); q.e(34, 41, 2, 0.9, '#8ac08a');
    for (const [x, y] of [[24, 30], [32, 26], [40, 28], [46, 32]]) q.px(x + 1, y - 2, '#ffe0d8');
    q.glow(10, 41, 1.8, '#9af0ff'); q.px(14, 43, '#9ad0a8'); q.px(15, 47, '#5e9070');
    q.e(4, 32, 1.1, 1.1, '#c8fff4'); q.e(8, 26, 0.8, 0.8, '#c8fff4');
  }
};

/* Ringling, Octavenom */
ART_HD.octopus = (p, s) => {
  hdBase(p, () => ART.octopus(p, s));
  const q = at64(p), su = '#f8e0a0', sp = '#c8a858';
  if (s === 0) {
    for (let i = 0; i < 5; i++) { const x = 22 + i * 5; q.px(x - 3 + (i % 2) * 6 + 0.6, 55, su); q.px(x + (i % 2 ? -2 : 2), 59, su); }
    q.e(28, 34, 2.4, 1.2, '#fff0b0', -0.4); q.px(26, 40, sp); q.px(38, 37, sp); q.px(33, 38, sp);
    q.hEye(27, 44, 1.7, '#e8b040'); q.hEye(35, 44, 1.7, '#e8b040');
    q.e(24, 47.4, 1.2, 0.7, '#f0a090'); q.e(38, 47.4, 1.2, 0.7, '#f0a090');
  } else {
    for (let i = 0; i < 7; i++) q.px(14 + i * 6 + 2.6, 58.4, su);
    q.e(28, 23, 3, 1.4, '#fff0b0', -0.4); q.px(44, 30, sp); q.px(20, 30, sp); q.px(34, 30, sp);
    q.glow(27, 40, 1.8, '#7ad0ff'); q.glow(37, 40, 1.8, '#7ad0ff'); q.ln([30, 45, 32, 46, 34, 45], 1, '#8a6a30');
  }
};

/* Pteroo, Pterolune */
ART_HD.flyingfox = (p, s) => {
  hdBase(p, () => ART.flyingfox(p, s));
  const q = at64(p), cl = '#e8dccc';
  if (s === 0) {
    q.strands(34, 45, 8, 11, '#44342a', -0.8, 1.4, 5, 2.6);
    q.ln([44, 35, 49, 50], 1, '#3a2a24'); q.claws([[40, 33, -1.8, 1.4]], cl);
    q.tufts(30, 33, 8, 6, '#d88a3a', -2.4, 0.6, 6, 1.8, 1.2); q.strands(30, 33, 8, 6, '#b06a28', -1.2, 0.8, 4, 2);
    q.ln([26.8, 20, 27.2, 24.6], 1, '#8a6050');
    q.eye(21, 28, 1.8, '#4a2a18'); q.ln([12, 30.8, 17, 29.6], 1, '#8a6a58');
    q.px(22, 47.4, '#ffb0c0'); q.claws([[30, 60, 2.2, 1.3], [38, 60, 1.0, 1.3]], '#2a1a14');
  } else {
    q.ln([30, 40, 10, 46], 1, '#2a1a2a'); q.ln([38, 40, 56, 46], 1, '#2a1a2a');
    q.ln([8, 24, 26, 31], 1, '#6a5a6a'); q.ln([58, 24, 42, 31], 1, '#6a5a6a');
    q.claws([[30, 30, -2.0, 1.4], [38, 30, -1.1, 1.4]], cl);
    q.strands(34, 42, 8, 11, '#44342a', -0.8, 1.4, 5, 2.6);
    q.tufts(34, 30, 8, 6, '#f0a040', -2.6, 0.5, 7, 1.8, 1.2); q.strands(34, 30, 8, 6, '#c07a28', -1.2, 0.8, 4, 2);
    q.ln([30.8, 13, 31.2, 18], 1, '#8a6050'); q.ln([37.2, 13, 36.8, 18], 1, '#8a6050');
    q.glow(30, 21, 1.8, '#ffd060');
  }
};

/* ---------------- fourth batch ---------------- */

/* Glintle, Aurocarab */
ART_HD.beetle = (p, s) => {
  hdBase(p, () => ART.beetle(p, s));
  const q = at64(p), lg = '#3a2a14';
  if (s === 0) {
    q.e(30, 39.4, 2.4, 0.9, '#fff4c0', -0.2); q.px(40, 41, '#fff0b0');
    q.ln([30, 46, 31, 54], 1, '#a87e2a'); q.ln([38, 46, 39, 55], 1, '#a87e2a'); q.ln([44, 46, 45, 53], 1, '#a87e2a'); q.ln([25, 45, 26, 54], 1, '#6a4a1a');
    q.eye(20, 49, 1.4, '#2a1a08'); q.e(10, 43, 1, 1, '#c89a38');
    q.claws([[24, 60, 2.4, 1.2], [36, 61, 1.6, 1.2], [48, 60, 0.8, 1.2]], lg);
  } else {
    q.e(30, 30.6, 3, 1.1, '#ffffff', -0.2); q.px(46, 34, '#fff4c0');
    q.ln([30, 42, 31, 52], 1, '#a07018'); q.ln([40, 42, 41, 53], 1, '#a07018'); q.ln([48, 42, 49, 50], 1, '#a07018');
    q.e(36, 32, 1.6, 0.8, '#9ad060', -0.6); q.e(46, 32, 1.6, 0.8, '#9ad060', -0.6); q.e(38, 48, 1.6, 0.8, '#9ad060', 0.6);
    q.glow(17, 45, 1.7, '#ffd040');
    q.claws([[20, 60.4, 2.4, 1.3], [36, 61, 1.6, 1.3], [52, 60.4, 0.8, 1.3]], lg);
  }
};

/* Fanlet, Spectrafan */
ART_HD.peacockspider = (p, s) => {
  hdBase(p, () => ART.peacockspider(p, s));
  const q = at64(p), hair = '#4a4040';
  if (s === 0) {
    q.e(37, 45, 1.4, 0.6, '#8ac0ff'); q.px(44, 45, '#f0c040'); q.px(36, 49, '#4ad8c8');
    q.tufts(28, 50, 6, 5, '#3a3030', -2.6, -0.6, 4, 1.2, 0.9);
    for (const [x, y] of [[22, 55], [26, 56.4], [33, 56.6], [37, 55.4]]) q.px(x, y, hair);
    q.eye(24, 48, 2, '#3a2a2a'); q.eye(27, 46, 1.4, '#3a2a2a'); q.e(25, 51.6, 1, 0.6, '#f0a0a0');
  } else {
    // a fringe of feather ribs round the edge of the fan
    for (const a of [-2.9, -2.6, -2.3, -2.0, -1.75, -1.5, -1.25, -1.0, -0.75, -0.5, -0.2]) {
      const c = Math.cos(a), sn = Math.sin(a);
      q.ln([42 + c * 20 * 0.8, 28 + sn * 15 * 0.8, 42 + c * 20 * 0.97, 28 + sn * 15 * 0.97], 1, '#1a3aa0');
    }
    q.tufts(30, 48, 7, 6, '#3a3030', -2.6, -0.6, 4, 1.3, 1); q.px(40, 44, '#ff9a8a');
    q.glow(25, 46, 2.2, '#60e0ff'); q.glow(29, 44, 1.6, '#60e0ff');
  }
};

/* Stickle, Thornphasm */
ART_HD.leafinsect = (p, s) => {
  hdBase(p, () => ART.leafinsect(p, s));
  const q = at64(p);
  if (s === 0) {
    for (const x of [26, 31, 36, 41, 46]) { const o = (x - 35) * 0.1; q.ln([x, 45.3 + o, x + 2.6, 42 + o], 1, '#a8c070'); q.ln([x, 45.6 + o, x + 2.6, 48.6 + o], 1, '#6a8040'); }
    q.e(52, 30, 1.6, 0.8, '#a8c070', -1.2);
    q.eye(18, 44, 1.4, '#3a3a1a');
  } else {
    for (const x of [24, 30, 36, 42, 47]) q.ln([x, 42.6, x + 3, 46.6], 1, '#5a8a3a');
    for (const [x, y] of [[26, 32], [32, 30], [38, 30], [44, 32]]) q.px(x, y, '#e0ffc0');
    q.ln([47, 41, 55, 36, 57, 25], 1, '#9ad070');
    q.glow(16, 41, 1.6, '#d090ff');
  }
};

/* Cuttlet, Chromacuttle */
ART_HD.cuttlefish = (p, s) => {
  hdBase(p, () => ART.cuttlefish(p, s));
  const q = at64(p);
  if (s === 0) {
    for (const [x, y] of [[30.6, 46], [35.6, 41], [40.6, 47], [45.6, 41], [35.6, 48.6]]) q.px(x, y, '#b8704a');
    for (const x of [24, 32, 40, 48]) { const d = Math.abs(x - 38) * 0.14; q.px(x, 32.6 + d, '#fff4e4'); }
    q.px(14, 45.4, '#f0c8b0'); q.px(14, 49.4, '#f0c8b0'); q.px(10, 47, '#f0c8b0');
    q.px(20, 42, '#ffffff'); q.e(24, 48, 1.2, 0.7, '#f09a8a');
  } else {
    q.px(30, 30, '#ffffff'); q.px(48, 40, '#ffffff'); q.px(38, 45, '#ffffff');
    for (const x of [26, 32, 38, 44, 50]) { const y = 38 - 14 * Math.sqrt(1 - ((x - 38) / 21) ** 2) + 1.2; q.ln([x - 1, y, x + 1, y], 1, '#ffffff'); }
    q.px(12, 40, '#f8d8c0'); q.px(12, 44, '#f8d8c0'); q.px(12, 48, '#f8d8c0');
    q.glow(20, 40, 2.2, '#fff0a0');
  }
};

/* Boomble, Scorchemist */
ART_HD.bombardier = (p, s) => {
  hdBase(p, () => ART.bombardier(p, s));
  const q = at64(p), lg = '#1a1a1a';
  if (s === 0) {
    q.e(32, 42.6, 2.4, 0.8, '#8a9ae0', -0.2); q.px(44, 44, '#6a7ac0'); q.ln([37.6, 41, 37.6, 55], 1, '#1a2250');
    q.e(50.4, 46.4, 0.8, 0.8, '#ffffff'); q.ln([47, 48.6, 49, 47.8], 1, '#d8d8c8');
    q.eye(22, 48, 1.4, '#2a1a08'); q.px(24, 47, '#f8b060');
    q.claws([[24, 60, 2.4, 1.2], [36, 61, 1.6, 1.2], [48, 60, 0.8, 1.2]], lg);
  } else {
    q.e(31, 33.6, 2.6, 0.9, '#8a9ae0', -0.2); q.ln([37, 31, 37.6, 53], 1, '#1a2250');
    q.px(56, 40, '#ffffff'); q.px(58, 46, '#ffe0c0'); q.px(20, 42.4, '#f8a050');
    q.glow(18, 44, 1.8, '#ff9050');
    q.claws([[20, 60.6, 2.4, 1.3], [36, 61.2, 1.6, 1.3], [52, 60.6, 0.8, 1.3]], lg);
  }
};

/* Flipup, Tidemane */
ART_HD.sealion = (p, s) => {
  hdBase(p, () => ART.sealion(p, s));
  const q = at64(p);
  if (s === 0) {
    q.ln([24, 25.4, 26, 24.8], 1, '#c8b098'); q.ln([30, 43, 26, 36], 1, '#b89878'); q.ln([34, 42.6, 44, 42.6], 1, '#b89878');
    q.ln([24, 57.4, 30, 56.6], 1, '#4a3a2e'); q.px(25, 27, '#6a5a4a');
    q.eye(20, 28, 1.8, '#2a1a14');
    q.ln([14, 33.6, 8, 32.6], 1, '#e8dcc8'); q.ln([14, 34.6, 8, 35.6], 1, '#e8dcc8');
    q.px(12, 60, '#fff0c0'); q.px(54, 60.4, '#fff0c0');
  } else {
    q.ln([32, 40, 46, 39.6], 1, '#8a8094'); q.ln([16, 20.4, 20, 19], 1, '#9a90a4'); q.ln([22, 56.6, 28, 55.6], 1, '#3a3a48');
    q.glow(19, 23, 1.8, '#80d8ff');
    q.ln([11, 28.6, 5, 27.6], 1, '#e8f8ff'); q.ln([11, 29.6, 5, 30.8], 1, '#e8f8ff');
    q.px(10, 60.4, '#ffffff'); q.px(48, 61, '#ffffff');
  }
};

/* Spinestar, Thornacle: rows of little bumps down every arm */
ART_HD.seastar = (p, s) => {
  hdBase(p, () => ART.seastar(p, s));
  const q = at64(p), bumps = (n, cy, ts, col) => {
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + i * Math.PI * 2 / n, c = Math.cos(a), sn = Math.sin(a);
      for (const t of ts) { const x = 32 + c * t, y = cy + sn * t; q.px(x - sn * 1.6, y + c * 1.6, col); q.px(x + sn * 1.6, y - c * 1.6, col); }
    }
  };
  if (s === 0) {
    bumps(5, 44, [7, 10, 13], '#f0a090');
    q.eye(29, 43, 1.5, '#3a1a14'); q.eye(35, 43, 1.5, '#3a1a14');
    q.ln([30.4, 46.4, 32, 47.2, 33.6, 46.4], 1, '#7a2a2a'); q.e(27, 46, 1, 0.6, '#f0a0a0'); q.e(37, 46, 1, 0.6, '#f0a0a0');
    q.px(14, 58.4, '#c8a868'); q.px(50, 58, '#c8a868');
  } else {
    bumps(7, 40, [9, 13, 17], '#e080b8');
    q.glow(29, 39, 1.6, '#ff80c0'); q.glow(35, 39, 1.6, '#ff80c0');
    q.px(10, 60.4, '#c8a868'); q.px(54, 60, '#c8a868');
  }
};

/* Nectip, Honeyglow: its long tongue reaches into the flower */
ART_HD.honeypossum = (p, s) => {
  hdBase(p, () => ART.honeypossum(p, s));
  const q = at64(p), tg = '#f08aa0';
  if (s === 0) {
    q.ln([16, 57.6, 30, 57.6], 1, '#8a6a42'); q.ln([38, 58.4, 52, 58.4], 1, '#4a3018');
    q.tufts(34, 50, 8, 6, '#9a7a5a', -1.6, 0.3, 4, 1.6, 1.1); q.strands(34, 50, 8, 6, '#7a5a40', -1.2, 0.6, 4, 2);
    q.tufts(25, 47, 5, 4.5, '#a88a6a', -1.6, -0.6, 2, 1.3, 1); q.e(28, 41.4, 1, 1.4, '#e8b0a8');
    q.eye(23, 46, 1.5, '#2a1a10');
    q.ln([12.4, 48, 10.4, 46.4], 1, tg); q.e(10, 44, 1, 0.8, '#ffe080'); q.px(12, 41, '#ffffff');
  } else {
    q.ln([10, 57.6, 30, 57.6], 1, '#8a6a42');
    q.tufts(35, 47, 10, 8, '#a88050', -1.4, 0.3, 5, 1.8, 1.2); q.strands(35, 47, 10, 8, '#7a5830', -1.2, 0.6, 4, 2.4);
    q.tufts(24, 42, 6.5, 6, '#b89060', -1.8, -0.6, 3, 1.4, 1);
    q.e(28, 34.4, 1.3, 1.8, '#e8b0a8'); q.e(34, 34.4, 1.2, 1.6, '#e8b0a8');
    q.glow(22, 41, 1.6, '#ffe080');
    q.ln([9.4, 44.6, 8, 47.6], 1, tg); q.px(55.4, 59.4, '#ffffff');
  }
};

/* Squirmlet, Gurgulon */
ART_HD.earthworm = (p, s) => {
  hdBase(p, () => ART.earthworm(p, s));
  const q = at64(p);
  if (s === 0) {
    q.ln([13, 50, 20, 44.6, 30, 50.6, 40, 44.6, 50, 50.6], 1, '#e8b0a0');
    q.eye(9, 51, 1.4, '#3a1a14'); q.e(12, 54.6, 1, 0.6, '#f08080'); q.ln([7.6, 53.6, 9, 54.4, 10.4, 53.6], 1, '#7a3a2a');
    q.px(52, 57, '#7a5a3a'); q.px(56, 56.4, '#3a2414'); q.px(20, 60.4, '#8a6a48');
  } else {
    q.ln([14, 37, 18, 25.4, 28, 23, 33, 37, 37, 49.6, 46, 51, 51, 42, 55, 27.6], 1, '#e0a8b8');
    q.glow(11, 40, 1.7, '#60f0e0');
    q.px(28, 46, '#3a2414'); q.px(54, 46, '#3a2414');
  }
};

/* Neckling, Mirelong */
ART_HD.longneck = (p, s) => {
  hdBase(p, () => ART.longneck(p, s));
  const q = at64(p), cl = '#e8e0c8';
  if (s === 0) {
    q.e(34, 47, 2.2, 1, '#7a7a52', 0.2); q.e(46, 47, 2.2, 1, '#7a7a52', -0.2); q.e(40, 45, 2, 0.9, '#7a7a52');
    for (const x of [30, 35, 45, 50]) q.ln([x, 51, x, 54.4], 1, '#3a3a24');
    q.ln([24, 48.6, 25.6, 50], 1, '#5a5a3e'); q.ln([20, 45, 21.6, 46.6], 1, '#5a5a3e'); q.ln([17, 41.4, 18.6, 42.8], 1, '#5a5a3e');
    q.eye(12, 38, 1.4, '#2a2a14'); q.ln([10, 40.4, 13, 40.6], 1, '#4a4a30'); q.px(10, 38.4, '#3a3a24');
    q.claws([[23.4, 58.6, 2.8, 1.2], [47.4, 58.6, 2.8, 1.2]], cl);
  } else {
    for (const x of [28, 34, 46, 52]) q.ln([x, 49, x, 53], 1, '#3a4a2a');
    for (const [x, y, a] of [[32, 38, -2.2], [38, 36, -1.7], [44, 36, -1.3], [50, 39, -0.9]]) q.ln([x, y, x + Math.cos(a) * 8, y + Math.sin(a) * 8], 1, '#4a8a30');
    q.ln([22, 47, 23.6, 48.4], 1, '#4e5e40'); q.ln([19, 38, 21, 38.4], 1, '#4e5e40'); q.ln([19, 30, 20.6, 31], 1, '#4e5e40');
    q.glow(12, 22, 1.5, '#c0ff90'); q.ln([9, 24.6, 12.6, 24.8], 1, '#4a5a3a');
    q.claws([[21.4, 58.6, 2.8, 1.3], [49.4, 58.6, 2.8, 1.3]], cl);
  }
};

/* Billet, Billyblaze */
ART_HD.billy = (p, s) => {
  hdBase(p, () => ART.billy(p, s));
  const q = at64(p);
  if (s === 0) {
    q.ln([23.6, 34, 23, 47], 1, '#e8eef4'); q.ln([34, 34, 34, 40], 1, '#c0c6ce');
    q.px(22.6, 33.6, '#6a7078'); q.px(41.4, 33.6, '#6a7078'); q.px(28, 49, '#4a444a'); q.px(35, 50, '#4a444a');
    q.e(35, 27, 1, 1.6, '#fff8c0'); q.px(11.4, 34.6, '#fff0a0');
    q.eye(27, 40, 1.9, '#3a2a2a'); q.eye(36, 40, 1.9, '#3a2a2a');
    q.e(24.6, 43.6, 1.2, 0.7, '#f0a0a0'); q.e(38.6, 43.6, 1.2, 0.7, '#f0a0a0');
  } else {
    q.ln([21.6, 30, 21, 46], 1, '#7a7a86'); q.px(20.6, 28.6, '#2a2a32'); q.px(43.6, 29.6, '#2a2a32');
    q.ln([24, 46, 27, 44], 1, '#ff7a30'); q.ln([38, 45, 41, 43.6], 1, '#ff7a30');
    q.e(26, 18, 1, 1.8, '#fff8c0'); q.e(32, 16, 1.2, 2, '#fff8c0'); q.e(38, 18, 1, 1.8, '#fff8c0');
    q.ln([39, 50, 41.4, 54], 1, '#9a6a3a');
    q.glow(27, 35, 2.2, '#ffd040'); q.glow(36.5, 35.2, 2.1, '#ffd040');
  }
};

/* Auralet, Australis */
ART_HD.aurora = (p, s) => {
  hdBase(p, () => ART.aurora(p, s));
  const q = at64(p);
  if (s === 0) {
    q.ln([32, 25, 32, 41], 1, '#c0e8f8'); q.ln([24.6, 27, 28, 24], 1, '#ffffff');
    q.ln([23, 31, 16, 27.4], 1, '#b8ffd8'); q.ln([41, 31, 48, 26.6], 1, '#ffc0e8');
    q.eye(29, 29.5, 1.9, '#2a6a8a'); q.eye(35.5, 29.5, 1.9, '#2a6a8a');
    q.e(26.6, 32.6, 1.2, 0.7, '#f8b0d8'); q.e(37.6, 32.6, 1.2, 0.7, '#f8b0d8');
    q.px(20, 42, '#ffffff'); q.px(12, 50, '#ffffff');
  } else {
    q.ln([20, 30, 19, 50], 1, '#e0fff8'); q.ln([44, 30, 45, 50], 1, '#e0fff8');
    q.ln([32, 23, 32, 45], 1, '#c0e8f8'); q.ln([27, 13, 30, 8.6], 1, '#ffffff'); q.px(32, 1.6, '#ffffff');
    q.px(25, 49, '#ffd8f0'); q.px(39, 49, '#ffd8f0'); q.px(46, 54, '#ffd8f0');
    q.glow(29.4, 14.6, 1.9, '#7af0b0'); q.glow(34.6, 14.6, 1.9, '#7af0b0');
  }
};

/* ---------------- fifth batch: the last of the wild families ---------------- */

/* Quollet, Quollstar */
ART_HD.quoll = (p, s) => {
  hdBase(p, () => ART.quoll(p, s));
  const q = at64(p), pk = '#e8a0a0';
  if (s === 0) {
    const fu = '#8a5a3a', fd = '#64402a';
    q.tufts(56, 46, 3, 3, fd, -1.8, 0.6, 4, 1.6, 1.1);
    q.tufts(34, 50, 11, 8, fu, -1.8, 0.2, 6, 2, 1.3); q.strands(34, 50, 11, 8, fd, -1.4, 0.6, 5, 2.4);
    q.tufts(23, 45, 8, 7, fu, -1.4, -0.3, 3, 1.6);
    q.e(25, 38.4, 1.2, 1.6, pk); q.e(31, 38.4, 1.2, 1.6, pk);
    q.eye(20, 43, 1.8, '#2a1a10'); q.ln([13, 48.6, 7, 47.6], 1, fd); q.ln([13, 49.6, 7, 51], 1, fd);
    q.claws([[25, 60.6, 2.6, 1.2], [37, 60.6, 2.6, 1.2]], '#f0e8e0');
  } else {
    const nf = '#46467e', nd = '#2e2e5a';
    q.tufts(34, 47, 14, 10, nf, -1.8, 0.2, 7, 2.2, 1.4); q.strands(34, 47, 14, 10, nd, -1.4, 0.6, 6, 2.8);
    q.tufts(21, 40, 9.5, 8.5, nf, -1.3, -0.3, 3, 1.8);
    q.e(23, 32.4, 1.4, 1.8, '#e8a0c0'); q.e(30, 31.4, 1.4, 1.8, '#e8a0c0');
    q.glow(18, 37, 2, '#7ae0ff'); q.ln([9, 44.6, 4.8, 43.8], 1, '#8a8ad0'); q.ln([9, 45.6, 4.8, 46.6], 1, '#8a8ad0');
    q.px(30, 40, '#ffffff'); q.claws([[22, 60.6, 2.6, 1.2], [38, 60.6, 2.6, 1.2]], '#e0e0ff');
  }
};

/* Dugling, Dugaia */
ART_HD.dugong = (p, s) => {
  hdBase(p, () => ART.dugong(p, s));
  const q = at64(p), br = '#c8ccd4';
  if (s === 0) {
    q.ln([20, 42.4, 32, 41.2, 42, 43], 1, '#b8bcc6'); q.px(28, 46, '#8a909a'); q.px(36, 47, '#8a909a');
    q.ln([25, 58.6, 31, 57.4], 1, '#5a5e68');
    q.eye(17, 44, 1.6, '#2a2a30'); q.e(19, 49, 1.2, 0.7, '#e8b0b8');
    q.px(8, 48, br); q.px(9.6, 50.6, br); q.px(7.4, 50, br);
  } else {
    q.ln([16, 37.6, 30, 35.6, 44, 38], 1, '#b8bcc6'); q.ln([30, 35.6, 29, 32], 1, '#5ac87a'); q.ln([36, 35.4, 37, 32], 1, '#9af0b0');
    q.ln([22, 57.6, 30, 56], 1, '#5a5e68');
    q.glow(12, 41, 1.8, '#9affd0'); q.px(3, 45, br); q.px(4.4, 48, br);
  }
};

/* Antick, Mandibull */
ART_HD.bullant = (p, s) => {
  hdBase(p, () => ART.bullant(p, s));
  const q = at64(p), lg = '#3a2a2a';
  if (s === 0) {
    q.tufts(46, 46, 9, 8, '#2a2026', -1.6, 0.6, 4, 1.4, 0.8);
    q.e(44, 42, 2.6, 1, '#5a4a56', -0.3); q.ln([44, 39.6, 43, 52], 1, '#1a1418'); q.ln([49, 39, 48.4, 53], 1, '#1a1418');
    q.px(33, 43.6, '#e07a50'); q.e(22, 38, 1.8, 0.8, '#f08a58', -0.3);
    q.px(10, 44, '#b89020'); q.px(10, 50, '#b89020');
    q.eye(22, 40, 1.8, '#1a0a08');
    q.claws([[26, 58, 2.2, 1.2], [36, 59, 1.6, 1.2], [46, 58, 0.9, 1.2]], lg);
  } else {
    q.tufts(48, 44, 12, 11, '#2a2030', -1.4, 0.6, 5, 1.6, 0.9);
    q.e(45, 38.4, 3, 1.2, '#5a4a66', -0.3); q.ln([46, 35, 45, 54], 1, '#1a1420'); q.ln([52, 35, 51.4, 54], 1, '#1a1420');
    q.px(32, 36.4, '#e06a4a'); q.e(19, 28, 2.2, 1, '#f07a50', -0.3);
    q.px(6, 32, '#7ac030'); q.px(6, 42, '#7ac030');
    q.glow(19, 30, 2, '#c8ff40');
    q.claws([[30, 60, 2.2, 1.3], [40, 60.6, 1.6, 1.3], [50, 60, 0.9, 1.3]], lg);
  }
};

/* Scoopling, Pelagrand */
ART_HD.pelican = (p, s) => {
  hdBase(p, () => ART.pelican(p, s));
  const q = at64(p), web = '#e8a050', pouch = '#fff0c8', bill = '#d89a40';
  if (s === 0) {
    q.feathers(41, 46, 6, 5, '#9898a4', 3, 2.4); q.tufts(36, 46, 11, 11, '#ececf0', 2.0, 3.2, 4, 1.6, 1.1);
    q.tufts(28, 31, 7, 6, '#f6f6f8', -2.2, -1.2, 3, 1.4, 1);
    q.ln([6, 35.4, 22, 32], 1, bill); q.px(4.6, 35.6, '#c88a30'); q.ln([10, 39, 18, 37], 1, pouch);
    q.eye(28, 29, 1.6, '#3a2a1a');
    q.e(33, 61, 2.4, 0.8, web); q.e(41, 61, 2.4, 0.8, web);
  } else {
    q.ln([42, 40, 60, 24], 1, '#b8b8c8'); q.ln([44, 44, 58, 34], 1, '#b8b8c8'); q.ln([46, 46, 56, 40], 1, '#b8b8c8');
    q.tufts(36, 46, 13, 12, '#f6f6fa', 2.0, 3.2, 4, 1.8, 1.2); q.tufts(26, 21, 7, 6, '#ffffff', -2.2, -1.2, 3, 1.6, 1);
    q.ln([4, 25, 20, 21.6], 1, bill); q.ln([6, 30, 16, 28], 1, pouch);
    q.glow(26, 19, 1.7, '#60d8ff');
    q.e(35, 60.4, 2.6, 0.7, web); q.e(43, 60.4, 2.6, 0.7, web);
  }
};

/* Thylakit, Thylaspectre */
ART_HD.thylacine = (p, s) => {
  hdBase(p, () => ART.thylacine(p, s));
  const q = at64(p), cl = '#f0e0c8';
  if (s === 0) {
    const fu = '#c8a070';
    q.tufts(36, 46, 13, 8, fu, -1.9, 0.2, 6, 1.8, 1.2); q.strands(36, 46, 13, 8, '#a88050', -1.6, 0.4, 5, 2.2);
    q.tufts(22, 40, 7.5, 6.5, fu, 0.6, 1.6, 3, 1.6); q.e(28, 33.6, 1.2, 1.8, '#e8b0a0');
    q.eye(20, 38, 1.8, '#3a2a1a'); q.ln([10, 42.6, 4, 41.6], 1, '#7a5a3a'); q.ln([10, 43.6, 4, 45], 1, '#7a5a3a');
    q.claws([[23, 60.6, 2.8, 1.2], [42, 60.6, 2.8, 1.2]], cl);
  } else {
    q.tufts(37, 43, 15, 10, '#d4a060', -1.9, 0.2, 7, 2, 1.3); q.strands(37, 43, 15, 10, '#9e6c3a', -1.6, 0.4, 5, 2.6);
    q.glow(17, 31, 2, '#ffe24a'); q.px(56, 44, '#fffbe0');
    q.claws([[21, 60.6, 2.8, 1.3], [43, 60.6, 2.8, 1.3]], cl);
  }
};

/* Barrafry, Barrascald: rows of scales and a lateral line */
ART_HD.barramundi = (p, s) => {
  hdBase(p, () => ART.barramundi(p, s));
  const q = at64(p);
  if (s === 0) {
    q.feathers(34, 47, 11, 5, '#a8b0b8', 3, 2.4);
    q.ln([22, 45, 46, 45.6], 1, '#9aa4ac'); q.ln([22, 51, 38, 52], 1, '#eef0f4'); q.ln([24, 40, 23, 49], 1, '#9aa4ac');
    q.ln([31, 33, 31, 38], 1, '#5a6a6a'); q.ln([37, 33, 37, 38], 1, '#5a6a6a'); q.ln([50, 45, 56, 40], 1, '#6a7a7a'); q.ln([50, 47, 56, 52], 1, '#6a7a7a');
    q.eye(20, 44, 2.2, '#e8703a');
  } else {
    q.feathers(32, 44, 14, 6, '#9aa0ac', 3.2, 2.6);
    q.ln([22, 41, 48, 41.6], 1, '#8a90a0'); q.ln([22, 35, 21, 47], 1, '#8a90a0'); q.ln([18, 49, 40, 50], 1, '#e0e4ee');
    q.ln([28, 26, 30, 31], 1, '#ffc070'); q.ln([36, 25, 36, 31], 1, '#ffc070');
    q.glow(17, 40, 2.3, '#ff8a3a');
  }
};

/* Hopplet, Sunhopper */
ART_HD.hoppingmouse = (p, s) => {
  hdBase(p, () => ART.hoppingmouse(p, s));
  const q = at64(p), fu = '#d8b080', fd = '#b08a5a', wh = '#8a6a4a', toe = '#f0e0d0';
  if (s === 0) {
    q.tufts(60, 38, 2, 3.5, '#f0e0c0', -2.6, 0.2, 4, 1.6, 1);
    q.tufts(36, 51, 9, 8, fu, -1.8, 0.3, 5, 1.8, 1.2); q.strands(36, 51, 9, 8, fd, -1.4, 0.6, 4, 2.2);
    q.tufts(26, 42, 7, 6, fu, -1.3, -0.2, 3, 1.6); q.ln([27, 27, 27.4, 35], 1, '#d08890');
    q.eye(24, 41, 2.1, '#2a1a10'); q.e(22.6, 45, 1.2, 0.7, '#f0a0a8'); q.ln([21, 44, 15, 46.6], 1, wh);
    q.claws([[28.4, 59.6, 2.9, 1.2], [30, 60.4, 2.6, 1.2]], toe);
  } else {
    q.tufts(36, 49, 11, 10, fu, -1.8, 0.3, 6, 2, 1.3); q.strands(36, 49, 11, 10, fd, -1.4, 0.6, 5, 2.6);
    q.tufts(26, 37, 8, 7, fu, -1.2, -0.2, 3, 1.6);
    q.e(24, 24, 0.8, 2.4, '#fff8c0', -0.1); q.e(32, 24, 0.8, 2.4, '#fff8c0', 0.25);
    q.glow(24, 36, 2.1, '#ffc040'); q.ln([19, 39.6, 12, 38.6], 1, wh); q.ln([19, 40.6, 12, 42.4], 1, wh);
    q.claws([[27.4, 59.6, 2.9, 1.3], [29, 60.4, 2.6, 1.3]], toe);
  }
};

/* Canopeep, Arborroo */
ART_HD.treekangaroo = (p, s) => {
  hdBase(p, () => ART.treekangaroo(p, s));
  const q = at64(p), fu = '#a85a34', fd = '#84401f', be = '#c8a058', ein = '#e8b0a0';
  if (s === 0) {
    q.ln([12, 56.6, 24, 56.6], 1, '#8a6a42'); q.ln([30, 58.4, 52, 58.4], 1, '#4a3018');
    q.tufts(34, 46, 10, 10, fu, -1.6, 0.4, 6, 1.8, 1.2); q.strands(34, 46, 10, 10, fd, -1.3, 0.6, 5, 2.4); q.strands(30, 48, 6, 7, be, 1.9, 3.6, 3, 1.8);
    q.tufts(25, 34, 7, 6, fu, -1.0, 0.2, 2, 1.6); q.e(28, 28.4, 1.2, 1.2, ein); q.e(21, 29.4, 1.1, 1.1, ein);
    q.eye(23, 33, 1.7, '#2a1a10');
    q.claws([[23, 56.4, 2.4, 1.2], [39, 56.4, 0.9, 1.2]], '#f0e0d0');
  } else {
    q.ln([6, 58.6, 30, 58.6], 1, '#8a6a42');
    q.tufts(34, 42, 13, 13, fu, -1.6, 0.4, 7, 2, 1.3); q.strands(34, 42, 13, 13, fd, -1.3, 0.6, 6, 2.8); q.strands(29, 45, 8, 9, be, 1.9, 3.6, 4, 2);
    q.e(28, 19.4, 1.3, 1.3, ein); q.e(20, 20.4, 1.2, 1.2, ein);
    for (const [x, y, a] of [[18, 14, -0.6], [24, 12, -1.2], [30, 13, -1.8]]) q.ln([x - Math.cos(a) * 2.6, y - Math.sin(a) * 2.6, x + Math.cos(a) * 2.6, y + Math.sin(a) * 2.6], 1, '#6ad06a');
    q.e(14, 34, 1.4, 0.7, '#8ad070', 0.5); q.e(50, 40, 1.4, 0.7, '#8ad070', -0.5);
    q.glow(22, 25, 1.8, '#a0ffa0');
  }
};

/* Raylet, Mantaurora */
ART_HD.manta = (p, s) => {
  hdBase(p, () => ART.manta(p, s));
  const q = at64(p);
  if (s === 0) {
    q.ln([8, 49.4, 30, 39.6], 1, '#5a6a8c'); q.ln([56, 49.4, 34, 39.6], 1, '#5a6a8c');
    q.px(22, 46, '#c8d4e8'); q.px(42, 46, '#c8d4e8'); q.px(32, 48, '#c8d4e8');
    q.eye(27, 44, 1.4, '#1a2a4a'); q.eye(37, 44, 1.4, '#1a2a4a'); q.ln([30, 48.6, 32, 49.4, 34, 48.6], 1, '#1a2a4a');
    q.e(24.6, 46.6, 1, 0.6, '#e8a0c0'); q.e(39.4, 46.6, 1, 0.6, '#e8a0c0');
    q.e(12, 40, 1, 1, '#c8f0ff'); q.e(52, 38, 0.8, 0.8, '#c8f0ff');
  } else {
    q.ln([4, 41.4, 30, 29.6], 1, '#4a5a8c'); q.ln([60, 41.4, 34, 29.6], 1, '#4a5a8c');
    q.px(32, 40, '#e0e8f8'); q.px(26, 44, '#e0e8f8'); q.px(38, 44, '#e0e8f8'); q.px(12, 40, '#ffffff'); q.px(52, 40, '#ffffff');
    q.glow(27, 35, 1.6, '#a8ffc8'); q.glow(37, 35, 1.6, '#a8ffc8');
  }
};

/* Hisslet, Fiercoil */
ART_HD.taipan = (p, s) => {
  hdBase(p, () => ART.taipan(p, s));
  const q = at64(p);
  if (s === 0) {
    q.scales(36, 55, 13, 4, 20, '#d0a868', '#8a6030'); q.scales(37, 50, 10, 3, 12, '#d0a868', '#8a6030');
    q.ln([28, 53.6, 46, 53.6], 1, '#8a6030'); q.ln([29, 47, 25.4, 41, 22, 37.6], 1, '#d8b070');
    q.scales(20, 35, 4.4, 3, 4, '#e0b878', '#9a7038'); q.px(15.6, 34.4, '#5a3a18'); q.ln([15.6, 36.6, 20, 37], 1, '#8a6030');
    q.eye(19, 34, 1.4, '#c8a030', true);
  } else {
    q.scales(36, 57, 19, 4, 26, '#b88a4a', '#6a4220'); q.scales(38, 51, 15, 3, 18, '#c0904c', '#6a4220'); q.scales(40, 45.6, 11, 2.6, 10, '#c89a58', '#6a4220');
    q.ln([33, 41, 27.4, 30, 22.6, 23.4], 1, '#c89a58'); q.ln([15, 17, 20, 16], 1, '#6a4a3a'); q.px(13, 19.6, '#1a0a04');
    q.glow(18, 18, 1.9, '#ffb030');
  }
};

/* Weblurk, Funnelord */
ART_HD.funnelweb = (p, s) => {
  hdBase(p, () => ART.funnelweb(p, s));
  const q = at64(p);
  if (s === 0) {
    const hair = '#3a3a48';
    q.ln([44, 59, 52, 48], 1, '#ffffff'); q.ln([60, 59, 52, 48], 1, '#d8d8d0');
    for (const [x, y] of [[18, 53], [24, 56], [35, 56], [43, 56], [16, 40]]) q.px(x, y, hair);
    q.px(20, 52.4, '#4a5a9c'); q.px(40, 54, '#4a5a9c');
    q.tufts(40, 47, 8, 7, '#262e5c', -1.8, 0.8, 5, 1.3, 0.9); q.ln([25, 42.4, 30, 41.6], 1, '#8a9ad8');
    q.px(24.6, 43.4, '#ffffff'); q.px(27.6, 42.4, '#ffffff');
  } else {
    const hair = '#3a3a50';
    for (const [x, y] of [[16, 52], [24, 57], [37, 56], [46, 56], [14, 26], [22, 28]]) q.px(x, y, hair);
    q.tufts(42, 44, 11, 9, '#242a58', -1.8, 0.8, 6, 1.5, 1);
    q.ln([38, 46, 42, 48, 46, 46], 1, '#3a4488'); q.ln([38, 50, 42, 52, 46, 50], 1, '#3a4488');
    q.ln([24, 37, 30, 36], 1, '#9aaae0'); q.px(52, 40, '#ffffff');
  }
};

/* Nymphlet, Zephyrdart */
ART_HD.dragonfly = (p, s) => {
  hdBase(p, () => ART.dragonfly(p, s));
  const q = at64(p);
  if (s === 0) {
    q.p([48, 47, 53, 45, 52, 48], '#8a9a5a'); q.p([48, 49, 53, 51, 52, 48], '#8a9a5a');
    q.px(38, 45.6, '#8a9a6a'); q.px(42, 45.6, '#8a9a6a'); q.px(46, 46, '#8a9a6a');
    q.eye(18, 45, 2, '#a8c060'); q.e(22, 49.4, 1, 0.6, '#e8a0a0');
    q.claws([[20, 57, 2.4, 1.1], [32, 58, 1.6, 1.1], [44, 57, 0.8, 1.1]], '#3a4a24');
    q.px(10, 60, '#ffffff'); q.px(54, 60, '#ffffff');
  } else {
    const vein = '#c0eef8';
    q.ln([8, 30, 28, 32], 1, vein); q.ln([56, 30, 36, 32], 1, vein); q.ln([10, 38, 28, 36.6], 1, vein); q.ln([54, 38, 36, 36.6], 1, vein);
    q.e(5, 28.6, 1.4, 0.7, '#3a8ae8', 0.22); q.e(59, 28.6, 1.4, 0.7, '#3a8ae8', -0.22);
    for (const y of [42, 47, 52, 57]) q.ln([31.6, y, 35, y], 1, '#1a4aa8');
    q.ln([31, 31, 31, 36], 1, '#7ab8ff'); q.px(26.6, 26.2, '#ffffff'); q.px(33.6, 26.2, '#ffffff');
  }
};

/* Wetwhisk, Tidewhisker */
ART_HD.rakali = (p, s) => {
  hdBase(p, () => ART.rakali(p, s));
  const q = at64(p), rip = '#c0e8ff', toe = '#e8d8c8';
  if (s === 0) {
    const fu = '#5a4434';
    q.tufts(34, 48, 11, 8, fu, -1.8, 0.3, 6, 1.8, 1.2); q.strands(34, 48, 11, 8, '#3e2c20', -1.4, 0.6, 5, 2.2);
    q.ln([26, 41.6, 38, 40.4], 1, '#7a6454'); q.tufts(22, 46, 6, 5, fu, -1.4, -0.4, 2, 1.4);
    q.eye(20, 44, 1.5, '#1a0e08');
    q.claws([[25.4, 57.6, 2.8, 1.1], [37.4, 57.6, 2.8, 1.1]], toe);
    q.ln([12, 59.4, 20, 59.4], 1, rip); q.ln([46, 59.6, 54, 59.6], 1, rip);
  } else {
    const fu = '#4a3830';
    q.tufts(34, 46, 13, 10, fu, -1.8, 0.3, 7, 2, 1.3); q.strands(34, 46, 13, 10, '#30241e', -1.4, 0.6, 6, 2.6);
    q.ln([24, 37.6, 40, 36.4], 1, '#6a5850'); q.tufts(20, 42, 7, 6, fu, -1.4, -0.4, 2, 1.6);
    q.glow(18, 40, 1.7, '#60e8ff');
    q.claws([[22.4, 57.8, 2.8, 1.2], [38.4, 57.8, 2.8, 1.2]], toe);
    q.ln([10, 60.4, 18, 60.4], 1, rip); q.ln([48, 60.6, 56, 60.6], 1, rip);
  }
};

/* Mudnip, Citadclaw */
ART_HD.mudcrab = (p, s) => {
  hdBase(p, () => ART.mudcrab(p, s));
  const q = at64(p);
  if (s === 0) {
    q.scales(32, 46, 13, 7, 14, '#6a7c50', '#2a3a24'); q.e(28, 42, 2.6, 1, '#8aa070', -0.2);
    q.e(11, 28, 1.6, 0.8, '#6a7c50', -0.6); q.e(49, 28, 1.6, 0.8, '#6a7c50', 0.6);
    q.px(14.5, 24, '#f8c870'); q.px(49.5, 24, '#f8c870');
    q.eye(27, 32, 1.7, '#2a2a14'); q.eye(37, 32, 1.7, '#2a2a14'); q.ln([30, 49.4, 32, 50.2, 34, 49.4], 1, '#2a3a24');
    q.px(20, 56, '#5a4a30'); q.px(44, 55, '#5a4a30');
  } else {
    q.scales(36, 46, 16, 8, 20, '#4a6a6a', '#1e3436'); q.e(30, 38, 3, 1, '#5a7a7a', -0.2);
    for (const x of [24, 32, 40, 48]) q.ln([x - 2, 34.6, x + 2, 34.6], 1, '#3a5a5a');
    q.e(12, 35, 2, 0.8, '#5a7a7a', -0.3); q.e(14, 50, 1.6, 0.7, '#5a7a7a', 0.3);
    q.glow(28, 26, 1.6, '#a0d8ff'); q.glow(36, 26, 1.6, '#a0d8ff');
  }
};

/* Nudiling, Opaluster */
ART_HD.nudibranch = (p, s) => {
  hdBase(p, () => ART.nudibranch(p, s));
  const q = at64(p);
  if (s === 0) {
    q.ln([20, 47.6, 40, 46.6], 1, '#a07af0');
    for (const x of [24, 30, 36, 42]) q.px(x - 0.5, 48.4, '#ffffff');
    for (let i = 0; i < 5; i++) q.px(44 + i * 2, 41.6, '#ffd080');
    q.px(15.4, 44, '#ffd080'); q.px(21.2, 43, '#ffd080');
    q.eye(19, 51, 1.4, '#2a1a3a'); q.e(22, 54, 1, 0.6, '#f0a0c0');
  } else {
    q.ln([18, 44, 40, 43], 1, '#e8d8ff'); q.px(26, 48, '#ffffff'); q.px(36, 46, '#ffffff');
    q.px(11, 40, '#ffd0f0'); q.px(17.6, 38, '#ffd0f0');
    q.glow(16, 49, 1.6, '#ffe0f0');
  }
};

/* Kraitlet, Tidelash */
ART_HD.seakrait = (p, s) => {
  hdBase(p, () => ART.seakrait(p, s));
  const q = at64(p), rip = '#c0e8ff', tg = '#e04a4a';
  if (s === 0) {
    q.ln([15, 38.6, 22, 43.6, 32, 39.6, 42, 45.6, 52, 41.6], 1, '#7a9ad8');
    q.px(14, 37, '#7a9ad8'); q.px(9.4, 38.4, '#1a1a2a'); q.ln([8.6, 40, 6, 40.6], 1, tg);
    q.eye(12, 38, 1.4, '#1a1a2a');
    q.ln([8, 59.4, 16, 59.4], 1, rip); q.ln([40, 59.6, 48, 59.6], 1, rip);
  } else {
    q.ln([13, 27.4, 19, 37, 28, 33, 36, 43, 46, 37, 54, 45], 1, '#8a7ae0'); q.ln([5, 29.6, 2, 30.6], 1, tg);
    q.glow(9, 27, 1.5, '#c0a0ff');
    q.ln([6, 60.4, 14, 60.4], 1, rip); q.ln([36, 60.6, 44, 60.6], 1, rip);
  }
};

/* Anemite, Anemonarch: thin dark edges on the white bands */
ART_HD.clownfish = (p, s) => {
  hdBase(p, () => ART.clownfish(p, s));
  const q = at64(p), edge = '#3a1a10';
  if (s === 0) {
    q.e(26, 38.6, 3, 0.9, '#ffb060');
    q.ln([23.4, 38, 23.4, 50], 1, edge); q.ln([34.4, 37.4, 34.6, 51], 1, edge); q.ln([41, 40.6, 41, 47.6], 1, edge);
    q.ln([49.6, 38.6, 48.4, 44, 49.6, 49.4], 1, edge); q.ln([15.4, 45, 17, 45.4], 1, '#a84a10');
    q.px(40, 46, '#ffd0f0'); q.px(46, 46, '#ffd0f0'); q.px(52, 46, '#ffd0f0');
    q.eye(19, 42, 1.6, '#2a1a10');
  } else {
    q.e(26, 33, 3.4, 1, '#ffb060');
    q.ln([22.6, 31.4, 22.6, 48.6], 1, edge); q.ln([33.6, 30.6, 33.8, 49.4], 1, edge); q.ln([41.2, 34.6, 41.2, 45.4], 1, edge);
    q.ln([53.6, 30.6, 52.4, 40, 53.6, 51.4], 1, edge); q.ln([13, 42, 15, 42.6], 1, '#a84a10');
    q.glow(17, 38, 1.8, '#ffb060');
  }
};

/* Vanelet, Millstorm */
ART_HD.windmill = (p, s) => {
  hdBase(p, () => ART.windmill(p, s));
  const q = at64(p), shine = '#e8ecf0', rust = '#b8784a', foot = '#c0bab0';
  if (s === 0) {
    q.ln([20, 12, 23, 16], 1, shine); q.ln([36, 12, 33, 16], 1, shine);
    q.px(17, 25, rust); q.px(38, 28, rust); q.px(45, 18, '#a09a8a'); q.px(55, 15.6, '#a09a8a');
    q.ln([14, 57.8, 19, 57.8], 1, foot);
    q.eye(25.8, 21.4, 1.6, '#2a2e36'); q.eye(30.4, 21.4, 1.6, '#2a2e36');
    q.e(24, 24.4, 1, 0.6, '#f0a0a0'); q.e(32.4, 24.4, 1, 0.6, '#f0a0a0');
  } else {
    q.ln([16, 8, 20, 13], 1, shine); q.ln([36, 8, 32, 13], 1, shine);
    q.ln([18, 36.6, 18, 49], 1, '#c0c6ce'); for (const x of [20, 26, 34]) q.px(x, 37, '#5a606a');
    q.px(36, 46, rust); q.ln([6.5, 60.6, 12, 60.6], 1, foot);
    q.glow(23.6, 19.6, 1.9, '#fff060'); q.glow(28.6, 19.6, 1.8, '#fff060');
  }
};

/* Dustling, Willywraith */
ART_HD.dustdevil = (p, s) => {
  hdBase(p, () => ART.dustdevil(p, s));
  const q = at64(p), streak = '#f0b080', grit = '#7a5a40';
  if (s === 0) {
    q.ln([22, 25, 30, 24, 38, 26], 1, streak); q.ln([24, 35, 30, 34.4, 36, 35.6], 1, streak); q.ln([27, 45, 31, 44.6, 35, 45.4], 1, streak);
    q.ln([28, 56, 32, 57.6, 36, 56], 1, '#d8906a');
    q.px(16, 30, grit); q.px(46, 34, grit); q.px(20, 46, grit); q.px(44, 48, '#a87a58');
    q.glow(27, 31, 1.7, '#ffe0a0'); q.glow(35, 31, 1.7, '#ffe0a0');
  } else {
    q.ln([14, 14, 22, 13, 30, 15], 1, streak); q.ln([36, 24, 44, 22.6, 50, 24], 1, streak); q.ln([18, 36, 26, 35, 34, 37], 1, streak); q.ln([26, 48, 32, 47, 38, 48.6], 1, streak);
    q.px(8, 20, grit); q.px(56, 30, grit); q.px(12, 40, '#a87a58'); q.px(52, 48, grit);
    q.e(32, 27.6, 2, 0.8, '#8a2a10'); q.px(24.6, 17.6, '#ffffff'); q.px(38.6, 17.6, '#ffffff');
  }
};

/* Dangleglow */
ART_HD.glowworm = (p, s) => {
  hdBase(p, () => ART.glowworm(p, s));
  const q = at64(p);
  if (s === 0) {
    q.px(20, 4, '#6a6478'); q.px(40, 3, '#6a6478'); q.px(56, 5, '#46405a'); q.ln([4, 6, 10, 6.6], 1, '#46405a');
    for (const [x, y] of [[13.6, 22.6], [20.6, 28.6], [45.6, 34.6], [52.6, 22.6]]) q.px(x, y, '#ffffff');
    q.ln([29, 14, 28.6, 19], 1, '#f0f6e8'); q.px(38, 32, '#ffffff');
    q.eye(28.6, 13, 1.4, '#1a2a2a'); q.eye(33, 13, 1.4, '#1a2a2a');
    q.e(27, 15.6, 0.9, 0.5, '#f0b0b0'); q.e(34.6, 15.6, 0.9, 0.5, '#f0b0b0');
  } else {
    q.ln([24, 11, 24, 17], 1, '#c0c8c0'); q.ln([30, 10, 30, 18], 1, '#c0c8c0'); q.ln([36, 10.6, 36, 17.4], 1, '#c0c8c0');
    q.px(10, 3, '#5a5a70'); q.px(44, 2.6, '#5a5a70');
    q.glow(21, 14, 1.6, '#80f0ff');
  }
};
