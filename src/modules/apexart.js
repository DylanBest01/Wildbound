'use strict';
/* =========================================================
   WILDBOUND — apexart.js
   Tyrandart, the Apex third stage of the Nymphlet line (added in apex.js): a griffinfly from the
   first age, hovering over the reedy pool it grew up in. Four long veined wings spread in a wide X,
   a deep indigo body banded with amber, a segmented tail curled up behind it, spiny legs folded
   forward into a catching basket, and huge glowing amber eyes.
   Loaded after starters.js (uses redrawStage from finals.js).
   ========================================================= */
(() => {
  const T = {
    bd: '#3c3ca8', bdd: '#262670', bl: '#6a78e0', am: '#e8a040', amd: '#a86420', am2: '#ffd890',
    ey: '#2eb878', eyd: '#17704a', eyl: '#b8ffd0', eyf: '#1e8a58', lgl: '#5050b8', wg: '#e6f2ff', wg2: '#b4cdf2', wgf: '#c8d8f0', vn: '#c89a50', spot: '#5a3a20',
    lg: '#22224a', sp: '#f0e0b0', wa: '#5ab8ec', wl: '#c4ecff', rd: '#6a8a3a', ct: '#7a4a28'
  };
  // a tapering stroke along a path, w0 and w1 the widths at each end
  const taper = (p, pts, w0, w1, c) => {
    const n = pts.length / 2, Lt = [], R = [];
    for (let i = 0; i < n; i++) {
      const x = pts[i * 2], y = pts[i * 2 + 1], a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1);
      let dx = pts[b * 2] - pts[a * 2], dy = pts[b * 2 + 1] - pts[a * 2 + 1]; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
      const w = (w0 + (w1 - w0) * i / (n - 1)) / 2;
      Lt.push(x - dy * w, y + dx * w); R.unshift(x + dy * w, y - dx * w);
    }
    p.p([...Lt, ...R], c);
  };
  // one wing from its root (bx, by) to its tip (tx, ty), w its half-width: a pale membrane with a tinted
  // root, a vein down the middle, a few cross veins and the dark spot near the tip
  const wing = (p, bx, by, tx, ty, w, col, root) => {
    const dx = tx - bx, dy = ty - by, len = Math.hypot(dx, dy), a = Math.atan2(dy, dx), nx = -Math.sin(a), ny = Math.cos(a);
    const at = (k, o = 0) => [bx + dx * k + nx * w * o, by + dy * k + ny * w * o];
    p.e(bx + dx / 2, by + dy / 2, len / 2, w, col, a);
    p.e(...at(0.2), len * 0.18, w * 0.75, root, a);
    p.ln([...at(0.04), ...at(0.94)], 1, T.vn);
    for (const k of [0.36, 0.56, 0.74]) p.ln([...at(k, -0.8), ...at(k + 0.05, 0.8)], 1, T.vn);
    p.e(...at(0.85, -0.45), 1.9, 1, T.spot, a);
  };
  const leg = (p, pts, c) => { p.ln(pts, 1.7, c); p.ci(pts[pts.length - 2], pts[pts.length - 1], 0.9, c); };
  const TAIL = [33, 39, 41, 42, 48.5, 41, 54.5, 36.5, 58.5, 29.5, 60.5, 22];

  redrawStage('tyrandart', p => {
    const { bd, bdd, bl, am, am2, ey, eyd, eyl, eyf, lgl, wg, wg2, wgf, lg, sp, wa, wl, rd, ct } = T;
    // the reedy pool below, rippling from its wingbeats
    p.e(32, 61, 28, 2.8, wa); p.ln([8, 61, 20, 60.2, 32, 60, 44, 60.2, 56, 61], 1, wl);
    p.e(28, 61, 9, 1.4, wl); p.e(28, 61, 6.5, 0.8, wa);
    p.ln([5, 62, 6, 50, 5.4, 40], 1.4, rd); p.e(5.6, 42.5, 1.4, 3.4, ct); p.ln([9, 62, 8.4, 54], 1.2, rd);
    p.ln([59, 62, 60, 52, 61, 46], 1.4, rd); p.e(60.8, 48, 1.3, 3, ct);
    // the far pair of wings, behind everything
    wing(p, 29, 31, 9, 6, 3.8, wgf, wg2);
    wing(p, 32, 32, 53, 6.5, 4, wgf, wg2);
    // the far legs, in shadow
    leg(p, [26, 42, 22.5, 48, 17.5, 47.5], bdd); leg(p, [30, 43, 28.5, 50.5, 23.5, 52.5], bdd);
    // the long segmented tail curled up behind, amber bands and a row of spines along the top
    taper(p, TAIL, 7.5, 2.6, bd);
    taper(p, TAIL.map((v, i) => v + (i & 1 ? 1.2 : 0)), 3, 1, bdd);
    for (let i = 1; i < TAIL.length / 2; i++) {
      const x = TAIL[i * 2], y = TAIL[i * 2 + 1], w = 3.6 - i * 0.35, px = TAIL[i * 2 - 2], py = TAIL[i * 2 - 1];
      const d = Math.hypot(x - px, y - py), nx = -(y - py) / d, ny = (x - px) / d;
      p.ln([x - nx * w, y - ny * w, x + nx * w, y + ny * w], 1.2, am);
      p.p([x - nx * w - 0.8, y - ny * w + 0.4, x - nx * (w + 2.2), y - ny * (w + 2.2), x - nx * w + 0.8, y - ny * w - 0.4], sp);
    }
    p.ln([60.5, 22, 62.6, 17.6], 1.2, bdd); p.ln([60.5, 22, 58.6, 17.8], 1.2, bdd);
    // the near pair of wings, spread wide
    wing(p, 28, 32, 3.5, 17, 4.4, wg, wg2);
    wing(p, 33, 33, 60.5, 17, 4.8, wg, wg2);
    // the armoured thorax: deep indigo with amber shoulder stripes
    p.b(29.5, 37, 9.5, 8, bd, -0.35); p.e(27, 33.6, 5, 2.6, bl, -0.35);
    p.ln([24.4, 31.6, 29.6, 43], 2.2, am); p.ln([30.2, 30.6, 35.4, 40.6], 2.2, am); p.ln([25, 33, 28.6, 41], 0.9, am2);
    // the near legs folded forward into a basket, ready to snatch, amber at the joints
    for (const L of [[25, 41, 19.5, 45.5, 13.6, 43.4], [28, 43, 24.5, 50.5, 18.5, 52.6], [32, 43, 32.4, 50.5, 28, 55]]) { leg(p, L, lgl); p.ci(L[2], L[3], 1.1, am); }
    // the head: a pale face, open mandibles, short antennae and two great compound eyes on top
    p.ln([14.6, 28, 11, 23.6], 1, lg); p.ln([17.6, 27.4, 16, 22.4], 1, lg);
    p.b(16.4, 36.4, 6.8, 6, bd);
    p.e(11.2, 38.8, 3.6, 3, bl);
    p.p([9.4, 40.2, 5.4, 44.4, 7.6, 44.8, 11.4, 42], am2); p.p([12.6, 41.4, 10.4, 46.4, 12.6, 46.4, 14.6, 43], am2);
    p.e(21, 29.6, 4.2, 3.8, eyf);
    p.e(17.4, 31.8, 5.6, 5.2, eyd); p.e(17, 31.2, 5, 4.6, ey); p.e(15.4, 29.6, 2.4, 1.8, eyl, -0.4);
  }, q => {
    const { bdd, amd, vn, sp, wl } = T;
    // a few facets glinting on the eye, and its glow
    for (const [x, y] of [[18.6, 33], [20, 31.4], [16.4, 34.2], [19.2, 34.8], [21, 33.4]]) q.px(x, y, '#1e8a58');
    q.glow(15.6, 29.8, 1.6, '#d0ffe0');
    // fine cross veins in the near wings
    for (const [bx, by, tx, ty] of [[28, 32, 3.5, 17], [33, 33, 60.5, 17]]) {
      const dx = tx - bx, dy = ty - by, d = Math.hypot(dx, dy), nx = -dy / d * 3.4, ny = dx / d * 3.4;
      for (const k of [0.27, 0.46, 0.65, 0.83]) q.ln([bx + dx * k - nx, by + dy * k - ny, bx + dx * (k + 0.03) + nx, by + dy * (k + 0.03) + ny], 1, vn);
    }
    // spines along the legs, amber edges on the thorax plates, a sheen on the tail
    for (const [x, y] of [[20.6, 44.6], [17, 44.8], [25.6, 47.6], [22, 51.4], [32, 48], [30.4, 52.6]]) q.ln([x, y, x - 0.6, y - 1.4], 1, sp);
    q.ln([26, 31, 31.6, 29.6], 1, amd); q.ln([22.6, 40.4, 26.4, 44.4], 1, bdd);
    q.ln([42, 40.2, 48.4, 39.4, 53.6, 35.4], 1, '#5a68d0');
    // the mandibles' tips, the water's sparkle
    q.px(6.8, 43.4, '#ffffff'); q.px(10.8, 44.6, '#ffffff');
    for (const [x, y] of [[14, 60.4], [44, 60.4], [50, 61.2]]) q.px(x, y, wl);
  }, 0.97);
})();

