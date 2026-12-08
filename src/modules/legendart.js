'use strict';
/* =========================================================
   WILDBOUND — legendart.js
   Bigger, bolder art for the giants:
     Yowraith   Apex/Spirit now (id yowrath): the ape of the first-age forests, moss and ferns growing in its
                fur, roaring with both long shaggy arms flung up and its hands open (the user
                liked Yowlurk's arms and asked for the same in a new pose), bark over one forearm
     Monsoona   the Wet: a storm heron rearing up in the lagoon, wings flung up as thunderheads,
                rain pouring off them and lightning striking the water
     Arridune   the Dry: a red sandstone scorpion (it was a thorny devil), claws raised, a blazing
                sun for a stinger, gibber stones floating in the heat around it
     Ashbloom   the Burn: the fire possum standing tall on a burnt log, a flower of flame
                opening behind it, its banksia crown alight and green shoots in the ash
   Loaded after wildart6.js (uses redrawStage from finals.js).
   ========================================================= */
(() => {
  const shagOf = p => (cx, cy, rx, ry, c, n = 14) => { const pts = []; for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n, k = i & 1 ? 0.86 : 1.08; pts.push(cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k); } p.p(pts, c); };
  const fernOf = p => (x, y, a, len, c) => {
    const ex = x + Math.cos(a) * len, ey = y + Math.sin(a) * len;
    p.ln([x, y, (x + ex) / 2 + Math.sin(a) * 1.4, (y + ey) / 2 - Math.cos(a) * 1.4, ex, ey], 0.9, c);
    for (let i = 1; i < 6; i++) {
      const t = i / 6, px = x + (ex - x) * t, py = y + (ey - y) * t, l = (1 - t) * 3.2 + 0.8;
      p.ln([px, py, px + Math.cos(a - 1.1) * l, py + Math.sin(a - 1.1) * l], 0.8, c); p.ln([px, py, px + Math.cos(a + 1.1) * l, py + Math.sin(a + 1.1) * l], 0.8, c);
    }
  };

  /* ---------------- Yowraith (id yowrath) ---------------- */
  redrawStage('yowrath', p => {
    const fur = '#5e4430', fd = '#3e2c1e', fdd = '#2e2016', fl = '#7a5a40', fc = '#9a7a58', mo = '#5f8f3c', md = '#3f6a2a', ml = '#8abf5a',
      bk = '#7a5a3a', bd = '#4e3622', lf = '#5a9a4a', ld = '#3a6a30', tk = '#f0e6c8';
    const shag = shagOf(p), fern = fernOf(p);
    const leaf = (x, y, a) => p.e(x, y, 2.2, 0.9, lf, a);
    // the forest floor, mossy, ferns at both edges
    p.e(32, 61, 30, 2.6, '#4a3a2a'); p.e(30, 60.4, 20, 1.3, '#6a5a3a');
    p.e(8, 60.4, 7, 1.4, mo); p.e(56, 60.6, 7, 1.4, mo);
    fern(2, 61.4, -1.2, 11, ld); fern(5.4, 61.4, -1.7, 8, lf); fern(62, 61.4, -1.9, 12, ld); fern(58.6, 61.4, -1.45, 8, lf);
    // a long shaggy arm like Yowlurk's: hair hanging off its outer side (side picks which), and a big
    // open hand at the wrist, its fingers fanned at the angles fa and hooked over at the nails (curl)
    const arm = (pts, side, c, fa, curl) => {
      WK.taper(p, pts, 7.4, 5.4, c);
      for (let i = 0; i < 7; i++) {
        const [x, y, nx, ny] = WK.along(pts, 0.1 + i * 0.12);
        let dx = side * nx, dy = side * ny + 0.7; const d = Math.hypot(dx, dy); dx /= d; dy /= d;
        const L = 5.6 + (i % 3) * 0.9;
        p.p([x - dy * 1.5, y + dx * 1.5, x + dx * L, y + dy * L, x + dy * 1.5, y - dx * 1.5], c);
      }
      const wx = pts[pts.length - 2], wy = pts[pts.length - 1];
      p.b(wx, wy, 3.6, 3.2, c);
      for (const a of fa) {
        const tx = wx + Math.cos(a) * 6.4, ty = wy + Math.sin(a) * 6.4;
        p.ln([wx + Math.cos(a) * 2.4, wy + Math.sin(a) * 2.4, tx, ty], 1.9, c);
        p.ln([tx, ty, tx + Math.cos(a + curl) * 1.6, ty + Math.sin(a + curl) * 1.6], 1.1, '#e0d4b8');
      }
    };
    // legs braced wide and enormous feet
    p.ln([24, 47, 19, 53, 18, 60], 7.4, fur); p.ln([40, 47, 45, 53, 46, 60], 7.4, fd);
    p.e(15, 61, 7.4, 2.4, fd); p.e(48, 61, 7, 2.4, fdd);
    // the far arm flung up and out, hand open
    arm([42, 27, 52, 22, 55, 11], 1, fd, [-1.95, -1.55, -1.15, -0.75], -0.9);
    // the huge shaggy body
    shag(32, 38, 16, 18, fur, 18);
    p.e(29, 41, 9, 12, fl);
    for (const [x, y] of [[25, 34], [30, 37], [26, 43], [31, 46], [27, 50]]) p.ln([x, y, x - 1, y + 2.8], 0.8, fur);
    // moss over the shoulders and down the back, with ferns sprouting out of it
    p.b(40, 24.6, 7, 3.6, mo); p.b(46.4, 33, 3.6, 5, md); p.b(43, 46, 3, 2.4, md);
    for (const [x, y] of [[38, 23.4], [42.6, 23.8], [46, 31]]) p.ci(x, y, 0.8, ml);
    fern(41, 22.6, -1.0, 9, lf); fern(45.4, 24.6, -0.4, 8, ld);
    // the near arm flung up too, bark grown over the forearm, a vine of gum leaves round it
    arm([21, 29, 11, 24, 8, 12], -1, fur, [-2.75, -2.35, -1.95, -1.55], 0.9);
    p.ln([10.6, 22, 9.2, 15.4], 8, bk); p.ln([7, 19, 12.6, 18.2], 0.7, bd); p.ln([6.8, 16.4, 11.6, 15.6], 0.7, bd);
    for (const [x, y, a] of [[13.6, 20.4, 0.6], [6, 21, -0.8], [12.6, 15, -0.4]]) leaf(x, y, a);
    // the head: a mossy cap with a fern growing from it, a roaring face, tusks and a mossy beard
    shag(26, 20, 11, 10, fur, 14);
    p.b(29, 11.6, 6, 2.8, mo); fern(31, 10.4, -1.25, 7, lf); p.ci(27, 10.6, 0.8, ml);
    p.e(23, 23, 7, 6.5, fc);
    p.p([17, 25, 28, 25, 26, 30, 19, 30], '#3a1a14');
    for (const x of [18.6, 21.6, 24.6]) p.p([x, 25, x + 1, 27, x + 2, 25], tk);
    p.p([18.4, 30, 19.4, 26.8, 20.6, 30], tk); p.p([24.4, 30, 25.6, 26.8, 26.6, 30], tk);
    p.glowEye(19, 20, 1.9, '#b8ff6a'); p.glowEye(26, 20, 1.9, '#b8ff6a');
    p.ln([16, 17, 21, 18.4], 1.5, fd); p.ln([24, 18.4, 30, 17], 1.5, fd);
    p.p([18, 30, 19.6, 35.6, 21.6, 31, 23.4, 36.4, 25.4, 31, 27, 34.4, 27.4, 30], md);
    // gum leaves drifting down
    for (const [x, y, a] of [[60, 40, -0.5], [4, 40, 0.3], [40, 6, 0.9], [60, 24, 0.4]]) leaf(x, y, a);
  }, q => {
    q.tufts(32, 38, 16, 18, '#5e4430', -0.4, 1.2, 6, 2.2, 1.3);
    q.tufts(26, 20, 11, 10, '#5e4430', 2.4, 3.6, 4, 1.8, 1.1);
    q.glow(19, 20, 1.9, '#b8ff6a'); q.glow(26, 20, 1.9, '#b8ff6a');
    q.claws([[9.4, 61.4, 3.0, 1.4], [12.4, 62, 2.9, 1.4], [43.4, 61.6, 3.0, 1.2]], '#d8ccb0');
    for (const [x, y] of [[39, 23], [43.6, 24.6], [28, 10.6]]) q.px(x, y, '#a8d870');
  });

  /* ---------------- Monsoona ---------------- */
  redrawStage('monsoona', p => {
    const sl = '#5c7590', sd = '#3a4c64', sh = '#8fa6bc', ch = '#dfe8f0', cl = '#8a96a6', cd = '#4e5868', ck = '#c4ced8', rn = '#9ad8ff', bo = '#ffe870', bl = '#e8b440', bll = '#ffd870';
    // the lagoon, ringed with ripples and rain splashes
    p.e(34, 59.6, 29, 3.8, '#2e5a86'); p.e(34, 59.2, 21, 2.6, '#4a86bc'); p.e(34, 59, 10, 1.3, '#8ac4ec');
    for (const [x, y] of [[10, 60], [50, 61], [58, 58.8], [20, 61.6], [44, 58.4]]) p.ln([x - 2, y, x, y - 1.3, x + 2, y], 0.7, '#cfeaff');
    // the far wing: a thunderhead raised high behind it, primaries trailing
    p.p([40, 34, 44, 22, 50, 12, 58, 4, 63, 6, 61, 14, 63, 22, 58, 28, 59, 34, 52, 38, 46, 40], cd);
    for (const [x0, y0, x1, y1] of [[58, 28, 62, 33], [53, 34, 56, 40], [47, 38, 48, 44]]) p.ln([x0, y0, x1, y1], 1.8, cd);
    p.b(50, 14, 5, 4, cl); p.b(57, 8.6, 4.4, 3.6, cl); p.b(61, 15, 3, 3, cl);
    p.e(55, 6.8, 2.4, 1.4, ck); p.e(48.4, 12, 2.6, 1.4, ck);
    // rain pouring off it into the lagoon, and lightning striking the water
    for (let i = 0; i < 7; i++) { const x = 46 + i * 2.4; p.ln([x, 38 - (i % 2) * 2, x - 2.6, 56], 0.6, rn); }
    const bolt = [60, 29, 56, 39, 59.6, 39.6, 54, 50, 57, 50.4, 52.6, 58];
    p.ln(bolt, 1.8, bo); p.ln(bolt, 0.6, '#ffffff');
    // the long tail plumes
    p.p([42, 40, 58, 50, 55, 52.6, 40, 45], sd); p.p([42, 41, 54, 48.4, 44, 46], sh);
    // the tucked leg and the standing leg
    p.ln([38, 44, 42, 49, 37, 50.4], 1.4, sd);
    p.ln([35, 44, 36, 51, 34.6, 58.4], 1.7, sd); p.ln([34.6, 58.4, 30.6, 59.4], 1, sd); p.ln([34.6, 58.4, 38, 59.4], 1, sd);
    // body and pale breast
    p.e(37, 38, 11, 7, sl, -0.35); p.e(31, 38, 5.6, 6.8, ch);
    for (const y of [34.6, 37.6, 40.6]) p.ln([28, y, 31, y + 1.5], 0.7, sh);
    // the near wing flung up: storm-cloud coverts along its leading edge, lightning inside
    p.p([34, 34, 33, 24, 35, 14, 40, 5, 45, 1, 48, 6, 50, 14, 49, 24, 46, 32, 42, 36], sl);
    for (const [x0, y0, x1, y1] of [[47, 5, 53, 2.4], [49.6, 11, 55.6, 9.6], [50, 17, 56, 17], [49, 23, 54, 25]]) p.ln([x0, y0, x1, y1], 2, sd);
    p.b(35.6, 20.4, 4, 4.4, cl); p.b(37.6, 12.4, 4, 4, cl); p.b(42, 6, 3.8, 3.4, cl); p.b(35.4, 28.4, 3.4, 3.4, cd);
    p.e(36.6, 11, 2, 1.2, ck); p.e(41, 4.8, 2, 1.1, ck); p.e(34.6, 19, 1.8, 1.1, ck);
    p.ln([45, 10, 42, 16, 45.6, 16.6, 42, 24], 1.2, bo);
    // the neck in a heron's S
    p.ln([30, 34, 24, 29, 26, 22, 21, 16], 4.2, sl); p.ln([29, 35, 24, 29.4, 25.6, 23], 1.4, ch);
    // a crest of storm plumes streaming back
    p.wisp(22, 11, 17, -0.32, cd); p.wisp(22, 12, 14, -0.08, cl); p.wisp(22, 13.6, 10, 0.2, ck);
    // head, and the dagger bill open in a cry
    p.e(18.6, 14, 4.6, 3.4, sl);
    p.ln([16, 15.6, 21, 16.2], 0.8, '#1e2a38');
    p.p([15.6, 12.4, 1.4, 13.4, 15.6, 14.6], bl); p.p([15.6, 12.4, 1.4, 13.4, 15.6, 13.4], bll);
    p.p([15.4, 15.4, 3.4, 17.8, 15.4, 16.8], '#c89430');
    p.glowEye(18.6, 13, 1.7, '#7ad0ff');
    // rain glinting all round
    for (const [x, y] of [[6, 26], [10, 36], [4, 44], [26, 4], [14, 50]]) p.ln([x, y, x - 0.8, y + 3], 0.7, rn);
  }, q => {
    q.glow(18.6, 13, 1.7, '#7ad0ff');
    for (const [x, y] of [[36.6, 10], [55, 6], [41, 4], [48, 11]]) q.px(x, y, '#ffffff');
  });

  /* ---------------- Arridune: a red sandstone scorpion with a sun in its tail ---------------- */
  redrawStage('arridune', p => {
    const sa = '#d87a48', ru = '#a84e2a', dk = '#6a2a14', st = '#f0a874', nl = '#c8683a', fl = '#7a3418', gl = '#ffd070';
    const stone = (x, y, r) => { p.p([x - r, y + r * 0.3, x - r * 0.4, y - r * 0.8, x + r * 0.7, y - r * 0.6, x + r, y + r * 0.4, x + r * 0.1, y + r * 0.9], '#8a4a2a'); p.p([x - r * 0.4, y - r * 0.8, x + r * 0.7, y - r * 0.6, x + r * 0.1, y], '#c07a52'); };
    // cracked red earth
    p.e(32, 60.6, 31, 3, '#a85a34'); p.e(30, 59.8, 24, 1.6, '#c8784a');
    for (const L of [[6, 60, 10, 61.4, 14, 60.6], [40, 61, 44, 59.8, 48, 61.2], [24, 61.6, 28, 60.4]]) p.ln(L, 0.7, dk);
    // gibber stones floating in the heat, lifted by its spirit
    stone(61, 7, 2.4); stone(9, 6, 1.8); stone(27, 2.6, 1.4);
    // far legs and the far claw, in shadow
    for (const L of [[30, 45, 26, 42, 22, 58.6], [36, 46, 35, 42.6, 31, 59], [42, 46, 46, 42.6, 48, 58.6], [47, 45, 53, 41.6, 57, 58]]) p.ln(L, 2.4, fl);
    // (the far claw is held low and forward, ready to grab)
    p.ln([22, 45, 14, 50.6, 9.6, 50.4], 3.2, fl); p.b(8, 50.4, 4.6, 3.4, fl);
    p.p([5.6, 48.6, 1.6, 46.4, 0.8, 48, 4.6, 50], fl); p.p([5.6, 52, 1.8, 54.2, 1.2, 52.6, 4.6, 51], fl);
    // the tail, arched high over its back in banded sandstone segments
    for (const [x, y, r] of [[50, 42, 4.4], [55.4, 35, 4.1], [57.8, 27, 3.9], [56, 19, 3.7], [51, 12.6, 3.5], [44.4, 9, 3.3]]) { p.b(x, y, r, r * 0.92, sa); p.e(x - r * 0.3, y - r * 0.35, r * 0.45, r * 0.25, st); }
    // the sun in its tail: the stinger bulb blazing with the heat of a hundred summers
    const ox = 36.4, oy = 10.4;
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + 0.1; p.p([ox + Math.cos(a - 0.2) * 5.6, oy + Math.sin(a - 0.2) * 5.6, ox + Math.cos(a) * 9, oy + Math.sin(a) * 9, ox + Math.cos(a + 0.2) * 5.6, oy + Math.sin(a + 0.2) * 5.6], '#ffb040'); }
    p.ci(ox, oy, 6, '#f08a2a'); p.ci(ox, oy, 4.8, '#ffc850'); p.ci(ox - 0.6, oy - 0.6, 3, '#fff0a8'); p.ci(ox - 1.2, oy - 1.2, 1.2, '#ffffff');
    // the barb, curving down and forward
    p.p([32, 13, 26.4, 19.6, 30.6, 14.6], dk);
    // the body, plated like layered red sandstone, heat glowing in the cracks between the plates
    p.b(38, 44, 15, 6.6, sa);
    for (const x of [30, 35, 40, 45, 50]) { p.ln([x, 38.4, x - 0.6, 49.6], 1, dk); p.ln([x + 0.5, 39.4, x - 0.1, 48.6], 0.5, gl); }
    p.ln([25, 41, 36, 39.6, 51, 41], 1, st); p.ln([26, 46.6, 38, 47.6, 50, 46.4], 0.8, ru);
    // the head: a heavy sandstone helm raised to face you, paler than its body, a darker face plate at the front
    p.b(21, 38.4, 10, 8, '#e8925a'); p.e(23.6, 33.6, 6, 1.8, st);
    p.p([11.4, 39.6, 17, 40.4, 17.6, 45.4, 11.6, 46], ru);
    // the jaws: two little pincers at the mouth, fangs showing between them
    p.p([13, 40.4, 8, 40, 7.4, 42, 12.4, 42.6], ru); p.p([13, 43.6, 8.4, 44.4, 8.2, 46.2, 12.8, 45.6], ru);
    p.p([8, 40, 6.8, 41.4, 7.4, 42], dk); p.p([8.4, 44.4, 7.4, 45.6, 8.2, 46.2], dk);
    p.r(11, 42.6, 1, 1, '#f6e8d0'); p.r(10, 43.6, 1, 1, '#f6e8d0');
    // big glowing eyes in dark sockets under an angry brow, and the little side eyes behind them
    const eyeBig = (x, y) => { p.e(x, y, 2.7, 2.5, '#3a160a'); p.ci(x, y + 0.2, 1.8, '#ffc030'); p.ci(x - 0.2, y, 1, '#fff6b0'); p.r(x - 1.2, y - 1.2, 1, 1, '#ffffff'); };
    eyeBig(15.2, 36.6); eyeBig(22.6, 35.8);
    p.p([11.6, 32.8, 18.6, 34.4, 18.2, 35.8, 11.8, 34.4], dk); p.p([19.6, 34.6, 26.2, 31.8, 26.4, 33.4, 20, 36], dk);
    for (const [x, y] of [[28, 35], [29.6, 36.2]]) p.r(x, y, 1, 1, '#ffd040');
    // near legs
    for (const L of [[24, 48, 15, 47, 10, 59], [29, 49, 23, 51, 20, 59.6], [37, 49.6, 42, 51.4, 40, 59.8], [44, 49, 52, 48, 55, 59]]) {
      p.ln(L, 2.8, nl); p.ln([L[4], L[5] - 2, L[4], L[5]], 2.2, dk); p.ci(L[2], L[3], 1.3, sa);
    }
    // the near claw raised, a big pincer held open
    p.ln([17, 46.6, 9, 46.6, 4.8, 39], 3.8, sa); p.ln([16, 46, 9.4, 46], 0.8, st);
    p.b(5.4, 33, 5.6, 4.4, sa, -1.3); p.e(4, 32, 1.4, 2.8, st, -1.3);
    p.p([1.6, 30, 0.4, 23, 1.4, 17.6, 3.8, 22.4, 5, 28], ru); p.p([7, 28.4, 11, 23.6, 10.4, 17.4, 7.4, 22, 5.6, 28], ru);
    p.ln([1.4, 17.6, 1, 20], 1, dk); p.ln([10.4, 17.4, 10.8, 19.8], 1, dk);
  }, q => {
    q.px(14, 35.4, '#ffffff'); q.px(21.4, 34.6, '#ffffff');
    for (const [x, y] of [[34.6, 8.4], [38.6, 13], [56, 18], [4, 28]]) q.px(x, y, '#ffffff');
  });

  /* ---------------- Ashbloom ---------------- */
  redrawStage('ashbloom', p => {
    const fu = '#8a807c', fd = '#5e5452', fl = '#b4aaa4', em = '#f29a4a', ec = '#ffd27a', ko = '#b77a34', kd = '#6e4220', lf = '#4f7d3c', ld = '#335a28',
      fo = '#ff7a2a', fy = '#ffe070', fr = '#e8502a', ch = '#3a302c';
    const flame = (x, y, h, w = 2) => { p.p([x - w, y, x - w * 0.5, y - h * 0.6, x, y - h, x + w * 0.5, y - h * 0.55, x + w, y], fo); p.p([x - w * 0.5, y, x, y - h * 0.6, x + w * 0.5, y], fy); };
    const leaf = (x, y, a, len) => {
      const at = (t, s) => { const w = Math.sin(t * Math.PI) * 2.3 * (Math.round(t * 5) % 2 ? 1 : 0.62); return [x + Math.cos(a) * len * t - Math.sin(a) * w * s, y + Math.sin(a) * len * t + Math.cos(a) * w * s]; };
      const pts = [x, y]; for (let i = 1; i <= 5; i++) pts.push(...at(i / 5, 1)); for (let i = 4; i >= 1; i--) pts.push(...at(i / 5, -1));
      p.p(pts, lf); p.ln([x, y, x + Math.cos(a) * len * 0.9, y + Math.sin(a) * len * 0.9], 0.6, ld);
    };
    // the fire bloom: petals of flame opening behind it
    const cx = 30, cy = 28;
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * Math.PI * 2 - Math.PI / 2, R = i % 2 ? 21 : 26.6;
      const pt = (r, da) => [cx + Math.cos(a + da) * r, cy + Math.sin(a + da) * r];
      p.p([...pt(6, -0.34), ...pt(R * 0.7, -0.2), ...pt(R, 0.08), ...pt(R * 0.68, 0.22), ...pt(6, 0.34)], i % 2 ? fr : fo);
      p.p([...pt(7, -0.12), ...pt(R * 0.6, 0.02), ...pt(7, 0.14)], fy);
    }
    // burnt ground, a charred log with embers in its cracks, and green shoots coming up through the ash
    p.e(32, 60.4, 29, 2.6, '#4e423c'); p.e(28, 59.8, 16, 1.2, '#7a6e66');
    p.ln([10, 57.4, 50, 58.4], 4.6, ch); p.ln([12, 56.4, 48, 57.2], 1, '#5a4a42');
    for (const [x, y] of [[18, 58.4], [34, 58.8], [45, 58.6]]) p.ln([x - 1.6, y, x + 1.6, y + 0.2], 0.8, '#ff8a30');
    for (const [x, h, a] of [[5, 6, -0.2], [8, 8, 0.2], [55, 7, 0.15], [58.6, 5, -0.25], [52, 4.6, -0.1]]) p.p([x - 0.8, 61, x + Math.sin(a) * h, 61 - h, x + 0.8, 61], '#6ac050');
    // the far arm reaching out, and the long tail curling up to a flame
    p.ln([36, 38, 42, 42, 45, 46.6], 2.4, fd); p.ci(45.4, 47.4, 1.5, fd);
    p.ln([38, 52, 48, 52.4, 54, 46, 54, 38.6, 50.4, 35, 46.6, 36.6, 47.4, 40.4], 2.8, fd);
    flame(47.6, 40, 5.6, 1.6);
    // feet on the log, haunches and the upright body with its ember belly
    p.e(25.4, 55, 4.2, 1.8, fd); p.e(36, 55, 4.2, 1.8, fd);
    p.b(31, 49, 8.6, 6.4, fu);
    p.b(31, 41, 7.6, 9.6, fu);
    p.e(29.6, 43, 5, 7, em); p.e(29, 44, 3, 4.4, ec);
    // a cape of serrated banksia leaves round its shoulders
    leaf(26, 34, 2.45, 10); leaf(28, 35, 2.0, 9); leaf(35, 35, 0.9, 9); leaf(37, 34, 0.5, 10);
    // the near arm thrust up, a flame held in its paw
    p.ln([26, 37, 20, 31, 16, 24.6], 2.6, fd); p.ci(15.6, 23.6, 1.8, fd);
    flame(15.4, 22.4, 10, 2.6);
    // big round ears lined with embers
    p.e(21, 17, 4.6, 5.8, fd, -0.3); p.e(21, 17, 2.6, 3.6, '#ff9a5a', -0.3);
    p.e(39, 16.6, 4.6, 5.8, fd, 0.3); p.e(39, 16.6, 2.6, 3.6, '#ff9a5a', 0.3);
    // the head, a honey possum's long snout, ember eyes and a flame mark on the brow
    p.b(30, 26, 8.6, 7.6, fu); p.e(29, 30, 5.6, 3.2, fl);
    p.e(21, 29.6, 4.2, 2.4, fu); p.ci(17.4, 29.4, 1.2, '#2a1a1a');
    p.p([28.6, 21.6, 30, 17.6, 31.4, 21.6, 30, 23], em);
    p.glowEye(26, 25.6, 2, '#ffb040'); p.glowEye(33.4, 25.6, 2, '#ffb040');
    // the banksia-cone crown, its pods cracking open in flame
    p.b(30, 12, 4.4, 6.6, ko);
    for (let y = 7.4; y <= 17; y += 2.4) for (let x = 27.4 + (Math.round(y) % 2) * 1.2; x <= 33; x += 2.4) p.e(x, y, 0.8, 0.6, kd);
    flame(30, 5.6, 9, 2.4); flame(26.6, 8, 5.6, 1.6); flame(33.4, 8, 5.6, 1.6);
    // embers drifting up
    for (const [x, y] of [[8, 14], [52, 6], [57, 20], [6, 34], [47, 1]]) p.r(x, y, 1, 1, '#ffb040');
  }, q => {
    q.glow(26, 25.6, 2, '#ffb040'); q.glow(33.4, 25.6, 2, '#ffb040');
    q.tufts(31, 41, 7.6, 9.6, '#8a807c', -0.5, 0.7, 3, 1.4, 1);
    for (const [x, y] of [[30, 1.4], [15.4, 13.4], [30, 34], [6, 50]]) q.px(x, y, '#fff6c0');
  });
})();

