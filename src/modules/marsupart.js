'use strict';
/* =========================================================
   WILDBOUND — marsupart.js
   The Tassie devil and thylacine lines redrawn, at the user's request ("could look a bit better"):
     Tazzle       perched on a snow-capped rock, head thrown back in a screech, ears flushed red
     Devilash     charging low over frozen ground, a freezing mist steaming off it (Frost/Brawl)
     Nightgnash   the ice-age giant on frosty ground, a great bone under its talons, eyes red,
                  ears flushed red and swept back as it screeches at a blood moon, eyes narrowed under a scowling brow: jagged ice crystals burst from its
                  spine, a frost-tipped ruff round its neck, old scars on its
                  flank (Apex/Frost: snow on its back and round its paws, snow falling)
     Thylakit     a stripy pup in the tussocks, mid-way through a huge yawn
     Thylaspectre bounding across a storm cloud, its stripes crackling with lightning, jaws wide
   The Field Journal entries stay as they were. Aeonox (now Aeonodon) was redrawn here too, then again
   in apexfinals.js.
   Fur is dark brown-black with a cool rim light on the devils, so they read as more than a
   black shape. Thylarion, the legend, keeps its own art.
   Loaded after linesart.js (uses redrawStage from finals.js and the WK kit).
   ========================================================= */
(() => {
  const { taper, grass, litter } = WK;
  const arc = (cx, cy, rx, ry, a0, a1, n) => { const o = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; o.push(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry); } return o; };
  const puffs = (p, list, c0) => { for (const [x, y, r, c] of list) p.ci(x, y, r, c || c0); };
  const bolt = (p, pts, c = '#9ae8ff', w = 1) => { p.ln(pts, w + 0.9, '#e8f8ff'); p.ln(pts, w, c); };
  // a fang from (x, y), pointing down (d = 1) or up (d = -1)
  const fang = (p, x, y, h, d, c = '#fffaf0') => p.p([x - 0.8, y, x, y + d * h, x + 0.8, y], c);
  const claws = (p, list, c = '#d8d0c4') => { for (const [x, y] of list) p.ln([x, y, x - 1.2, y + 1.4], 0.9, c); };
  // a cry: three arcs fanning out to the left of (x, y)
  const cry = (p, x, y, c) => { for (const r of [3, 5.6, 8.2]) p.ln(arc(x, y, r, r * 1.1, 2.6, 3.7, 5), 0.9, c); };

  /* ---------------- the Tassie devils ---------------- */
  const DV = { fu: '#3a3036', fd: '#221c22', fh: '#6a6078', wh: '#f2eee6', pk: '#e88a9a', rd: '#ff4a5a', mo: '#5a1420', tg: '#d8506a', wk: '#8a8090' };
  // a devil's head, facing left: (x, y) the middle of the skull, gape how far the jaw drops,
  // tilt how far the snout lifts; ears drawn by the caller
  const devilHead = (p, x, y, s, gape, tilt, eyeFn) => {
    const D = DV, k = s;
    p.b(x, y, 8.8 * k, 7.6 * k, D.fu);
    // the upper jaw and snout
    p.p([x - 6.4 * k, y - 4 * k - tilt * 0.3, x - 13 * k, y - 3.4 * k - tilt, x - 14 * k, y - 0.8 * k - tilt, x - 6.8 * k, y + 1.2 * k], D.fu);
    p.e(x - 13.6 * k, y - 2.4 * k - tilt, 1.6 * k, 1.3 * k, D.pk);
    // the open mouth, tongue, lower jaw
    const mx = x - 6.8 * k, my = y + 1.2 * k, lx = x - 13.4 * k, ly = y - 0.6 * k - tilt;
    p.p([mx, my, lx, ly, lx + 0.6 * k, ly + gape, mx + 0.8 * k, my + gape * 0.7], D.mo);
    p.e((mx + lx) / 2 + 0.6, (my + ly) / 2 + gape * 0.72, 2.6 * k, 1 * k, D.tg);
    p.p([lx + 0.6 * k, ly + gape, mx + 0.8 * k, my + gape * 0.7, x - 3 * k, my + gape * 0.7 + 2.4 * k, lx + 2.6 * k, ly + gape + 2.6 * k], D.fu);
    fang(p, lx + 1.6 * k, ly + 0.4, 2.4 * k, 1); fang(p, lx + 4.6 * k, ly + 1.2 * k, 2 * k, 1);
    fang(p, lx + 1.8 * k, ly + gape - 0.2, 2 * k, -1); fang(p, lx + 4.8 * k, ly + gape - 0.6 * k, 1.8 * k, -1);
    // whiskers
    p.ln([x - 9 * k, y + 0.6 * k, x - 15 * k, y + 2 * k], 0.6, D.wk); p.ln([x - 9 * k, y - 0.6 * k, x - 15.4 * k, y - 0.4 * k], 0.6, D.wk);
    eyeFn(x - 4 * k, y - 3 * k);
    p.ln([x - 6.6 * k, y - 5.2 * k, x - 1.6 * k, y - 4.8 * k], 1.2, D.fd);
  };
  const devilEar = (p, x, y, s, rot, c, inner) => { p.e(x, y, 3.6 * s, 4.4 * s, c, rot); p.e(x, y + 0.5 * s, 2 * s, 2.8 * s, inner, rot); };

  redrawStage('tazzle', p => {
    const D = DV, mo = '#dce8f2', ml = '#ffffff', rk = '#7a7e88';
    // a snow-capped rock to shout from, frosted grass and a drift round its foot, snow falling
    p.e(10, 61, 9, 1.6, '#cfdeea'); for (const x of [4, 8, 12, 16]) p.p([x - 1, 61.6, x + 0.6, 57, x + 1, 61.6], '#9ab8b0'); for (const x of [4, 8, 12, 16]) p.r(x + 0.2, 57.2, 0.8, 1, '#ffffff');
    for (const [x, y] of [[6, 8], [44, 6], [56, 16], [50, 30], [10, 40], [60, 42]]) { p.r(x - 1, y, 3, 1, '#e8f4ff'); p.r(x, y - 1, 1, 3, '#e8f4ff'); }
    p.b(38, 56, 21, 6.4, rk); p.e(36, 59, 16, 1.6, '#5e5a50');
    p.e(38, 51.4, 19.4, 2.6, mo); p.e(33, 50.8, 10, 1.1, ml);
    for (const x of [22, 28, 47, 54]) p.p([x - 1.2, 51.6, x, 49, x + 1.2, 51.6], ml);
    // the thick tail
    taper(p, [46, 46.6, 52, 48.6, 57, 48], 5.6, 3.6, D.fd);
    // its haunch, sitting up
    p.b(42, 44.6, 8, 6.6, D.fu); p.e(44.6, 50.6, 4.6, 1.6, D.fd);
    // the body, leaning forward, a cool rim of light along its back
    p.b(33, 39, 9.8, 10.8, D.fu, -0.35);
    p.ln([33, 29.6, 39.4, 33, 45.6, 39.4], 1.2, D.fh);
    p.e(45.8, 41.2, 2, 1.1, D.wh, -0.3);
    // the white crescent across its chest
    p.ln([24.6, 35, 26.4, 39.4, 30.6, 41.8], 2.8, D.wh);
    // front legs braced on the rock
    p.ln([30, 42, 30.4, 47, 29.6, 50.4], 3.2, D.fd);
    p.ln([27, 41, 25.4, 46, 23.6, 50], 3.8, D.fu); p.e(23, 50.8, 3, 1.4, D.fd); claws(p, [[20.6, 50.6], [22.4, 51], [24.2, 51]]);
    // ears flushed red with temper
    devilEar(p, 28.6, 19.4, 0.9, 0.3, D.fd, '#d83a4a'); devilEar(p, 23.4, 18.6, 1, -0.1, D.fu, D.rd);
    // head thrown back in a screech
    devilHead(p, 21.6, 27.4, 1, 7.4, 2.2, (x, y) => p.eye(x, y, 1.8));
    cry(p, 6, 26, '#c8b8c8');
    // breath fogging in the cold
    puffs(p, [[4.4, 33.6, 1.4, '#c8d4e0'], [2, 31.4, 1, '#dce6ee']]);
  }, q => {
    q.eye(17.6, 24.4, 1.8, '#6a2a2a');
    q.tufts(33, 39, 9.8, 10.8, '#4e4450', -2.6, -1.2, 4, 1.6);
    q.tufts(21.6, 27.4, 8.8, 7.6, '#4e4450', -2.2, -1.2, 3, 1.4);
    q.px(7.6, 24.4, '#ffd0d8');
  }, 0.95);

  redrawStage('devilash', p => {
    const D = DV, hz = ['#3a6a9a', '#5a9ac8', '#8ac8f0', '#d4f0ff'];
    // frozen ground, frost spreading out where it runs
    p.e(34, 61, 29, 2.6, '#c8d8e6'); p.e(32, 60.2, 20, 1.2, '#eef6fc');
    for (const [x, y] of [[8, 59.6], [20, 60.4], [42, 60.6], [56, 59.8]]) p.p([x, y - 2, x + 1, y, x, y + 0.7, x - 1, y], '#a8d8f0');
    // a freezing mist steaming off its shoulders and back
    for (const [x, y, l, a, c] of [[30, 31, 13, -1.35, hz[0]], [36.6, 30, 14, -1.1, hz[0]], [43, 31, 12, -0.85, hz[0]], [33, 27, 10, -1.4, hz[1]], [39.4, 26, 11, -1.05, hz[1]],
      [45.4, 28, 9, -0.75, hz[1]], [35.4, 21, 7, -1.25, hz[2]], [42, 21, 7, -0.95, hz[2]], [38, 16, 4.6, -1.1, hz[3]], [45, 17.6, 4, -0.8, hz[3]]]) p.wisp(x, y, l, a, c);
    // the tail, up as it charges
    taper(p, [50, 37.4, 56, 34.4, 61, 32.6], 6, 3, D.fd);
    // far legs: the hind one pushing off, the front one reaching
    p.ln([50, 42, 54, 48, 57, 54], 4.4, D.fd); p.e(57.6, 55, 2.8, 1.4, D.fd);
    p.ln([29, 44, 27, 50, 24.6, 56], 4, D.fd); p.e(24, 56.6, 3, 1.3, D.fd);
    // the body, long and low
    p.b(38, 37.6, 14.6, 9.2, D.fu, -0.08);
    p.ln([27, 29.6, 36, 28, 46, 29.2, 52, 33.4], 1.2, D.fh);
    // near hind leg, the claws dug in
    p.b(47, 43, 6.2, 6.4, D.fu); p.ln([47.4, 46, 50, 52, 48.6, 57.4], 4.6, D.fu); p.e(47.6, 58, 3.2, 1.4, D.fd);
    claws(p, [[45.4, 58], [47.2, 58.4], [49, 58.4]]);
    // the white chest band
    p.ln([24, 36.6, 25.6, 41, 29.4, 44.2], 3, D.wh);
    // near front leg thrown forward
    p.ln([27, 43, 21, 49.4, 15.6, 55.4], 4.6, D.fu); p.e(14.6, 56.2, 3.4, 1.4, D.fd); claws(p, [[11.8, 56.2], [13.6, 56.6], [15.4, 56.8]]);
    // ears pinned back, burning red
    devilEar(p, 26.6, 24.6, 0.86, 0.9, D.fd, '#d83a4a'); devilEar(p, 23, 23.6, 0.96, 0.7, D.fu, D.rd);
    // the head low and forward, jaws wide, venom-red eye
    devilHead(p, 18, 32, 1, 7, 0, (x, y) => { p.ci(x, y, 2, D.fd); p.glowEye(x, y, 1.6, '#ff3a5a'); });
    // mist curling off the shoulders in front of it
    p.wisp(29, 30.6, 5, -1.4, hz[2]); p.wisp(32.6, 29.4, 4, -1.2, hz[3]);
  }, q => {
    q.glow(14, 29, 1.8, '#ff5a4a');
    q.tufts(38, 37.6, 14.6, 9.2, '#4e4450', -2.4, -0.6, 6, 1.6);
    q.px(3.8, 28.6, '#ffd0d8');
  }, 0.94);

  redrawStage('nightgnash', p => {
    const D = DV, fr = '#b8c8d8', bn = '#e8e0cc', bnd = '#b8ae98', snow = '#f4f8fc', snd = '#c4d4e4', ice = '#cfe8f8', rime = '#e8f4ff';
    // frosty ground, a crescent moon behind it
    p.e(33, 61, 30, 2.6, '#3e4652'); p.e(30, 60.2, 20, 1.2, '#7a8a9c');
    for (const [x, y] of [[10, 61], [40, 61.6], [54, 60.6]]) p.r(x, y, 1, 1, '#e8f4ff');
    for (const [x, y, rx] of [[40, 60.4, 7], [56, 60.2, 6], [8, 60.4, 5]]) { p.e(x, y, rx, 1.4, snd); p.e(x, y - 0.3, rx * 0.85, 1, snow); }
    p.ci(55, 9, 5.2, '#e8a090'); p.e(53.4, 8, 1.4, 1.1, '#c87a6a'); p.e(56.6, 11.4, 1, 0.8, '#c87a6a');
    // snowflakes drifting down, and ice crystals in the frozen ground
    for (const [x, y] of [[8, 8], [14, 3], [41, 5], [47, 11], [61, 21], [5, 41], [60, 36]]) { p.r(x - 1, y, 3, 1, rime); p.r(x, y - 1, 1, 3, rime); }
    for (const [x, y] of [[38, 60.2], [12, 59.6], [58, 59.8]]) p.p([x, y - 2.2, x + 1.1, y, x, y + 0.8, x - 1.1, y], '#a8d8f0');
    // the giant bone under its claws
    p.ln([4, 57.6, 27, 55.2], 3.4, bn); p.ln([5, 56.6, 26, 54.4], 1, '#ffffff');
    for (const [x, y] of [[3.2, 55.8], [4, 59.2], [27, 53.6], [28.2, 56.8]]) p.ci(x, y, 2.2, bn);
    p.ln([8, 58.6, 24, 56.6], 0.9, bnd);
    p.e(13, 54.4, 5, 0.9, snow); p.e(23, 53.6, 2.6, 0.7, snow);
    // the line of its back: a great hump over the shoulders sloping down to the rump
    const back = x => Math.min(...[[30, 33, 11, 12.4], [40.6, 36.4, 13, 10], [50.4, 38.6, 7.4, 8.2]].map(([cx, cy, rx, ry]) => { const u = (x - cx) / rx; return u * u < 1 ? cy - ry * Math.sqrt(1 - u * u) : 99; }));
    // the tail
    taper(p, [54.6, 41.6, 59, 44.6, 62.8, 44], 7, 3.6, D.fd);
    // far legs
    p.ln([50, 46, 52, 52, 52, 58.4], 5.4, D.fd); p.e(52.4, 59, 3.6, 1.4, D.fd);
    p.ln([31, 45, 31, 51, 31, 57.6], 5, D.fd); p.e(30.4, 58.2, 3.4, 1.4, D.fd);
    // jagged ice crystals burst out along its spine, the biggest over its shoulders
    const shard = (x, y, a, h, w) => {
      const dx = Math.cos(a), dy = Math.sin(a), px = -dy * w, py = dx * w, tx = x + dx * h, ty = y + dy * h;
      p.p([x + px, y + py, tx, ty, x - px, y - py], '#7ab4dc'); p.p([x + px, y + py, tx, ty, x, y], '#d4eeff');
      p.ln([x + px * 0.3 + dx * h * 0.2, y + py * 0.3 + dy * h * 0.2, tx - dx * 1.2, ty - dy * 1.2], 0.5, '#ffffff');
    };
    const H = [[23.6, -2.3, 7, 1.8], [28.4, -2, 11, 2.4], [33.8, -1.75, 14, 2.8], [39.4, -1.5, 12, 2.6], [45, -1.25, 10, 2.3], [50, -1, 8, 2], [54, -0.75, 6, 1.6]].map(([x, a, h, w]) => [x, back(x) + 1.4, a, h, w]);
    for (const [x, y, a, h, w] of H) { shard(x + Math.cos(a + 0.5) * 2.4, y + Math.sin(a + 0.5) * 2.4, a + 0.35, h * 0.5, w * 0.6); }
    for (const [x, y, a, h, w] of H) shard(x, y, a, h, w);
    // the huge hunched body: shoulders, barrel and haunch, the belly tucked up between the legs
    p.e(40.6, 36.4, 13, 10, D.fu); p.e(50.4, 38.6, 7.4, 8.2, D.fu); p.e(30, 33, 11, 12.4, D.fu);
    p.e(38.6, 44.2, 9, 3.4, D.fu);
    const BK = []; for (let x = 23; x <= 56; x += 3) BK.push(x, back(x) + 1.6);
    p.ln(BK, 1.3, D.fh);
    // rime along its back
    const RM = []; for (let x = 24; x <= 55; x += 3) RM.push(x, back(x) + 0.5);
    p.ln(RM, 0.8, rime);
    // snow settled in a lumpy drift along its back and shoulders
    for (const [x, rx, ry] of [[27.4, 3.4, 1.6], [33, 3.8, 1.7], [39, 4, 1.8], [45, 3.8, 1.6], [50.6, 3, 1.5]]) { const y = back(x) + 0.8; p.e(x, y + 0.6, rx, ry, snd); p.e(x, y, rx * 0.9, ry * 0.85, snow); }
    // a shaggy ruff of fur round its neck and shoulders, frost on every tip
    for (let i = 0; i < 9; i++) { const a = -1.5 + i * 0.33, c = Math.cos(a), s = Math.sin(a), b = 4.6, tp = 11.4 + (i % 2) * 2, x0 = 24.6, y0 = 26.4;
      const bx1 = x0 + Math.cos(a - 0.22) * b, by1 = y0 + Math.sin(a - 0.22) * b, bx2 = x0 + Math.cos(a + 0.22) * b, by2 = y0 + Math.sin(a + 0.22) * b, tx = x0 + c * tp, ty = y0 + s * tp + 1.2;
      p.p([bx1, by1, tx, ty, bx2, by2, x0, y0], '#2a222a'); p.ln([x0 + c * b, y0 + s * b, tx - c * 2.4, ty - s * 2.4 - 0.4], 0.7, '#5a5060'); p.p([tx - c * 3 - s * 1, ty - s * 3 + c * 1, tx, ty, tx - c * 3 + s * 1, ty - s * 3 - c * 1], rime); }
    // old battle scars raked across its flank
    for (const x of [39.4, 42.4, 45.4]) { const y = back(x) + 3.4; p.ln([x, y, x + 4.4, y + 7], 0.9, '#8a5a68'); p.ln([x + 0.6, y + 0.6, x + 4, y + 6], 0.4, '#c48a96'); }
    // near hind leg: a rounded haunch, the leg bent at the hock
    p.e(48.4, 43.6, 6.8, 8, D.fu, 0.2); p.ln([49.4, 48, 51.4, 52.6, 49.4, 58.4], 5.6, D.fu); p.e(48.6, 59, 3.8, 1.5, D.fd);
    claws(p, [[46.4, 59.2], [48.4, 59.6], [50.4, 59.6]]); p.e(48.6, 57.9, 3, 0.8, rime);
    // the white crescent across its chest, bold as bone
    p.p([20.6, 31, 24.4, 29.6, 27.8, 37.6, 31.6, 44.6, 27.4, 45.8, 23, 38.6], D.wh);
    // near front leg like a tree trunk, the claws gripping the bone
    p.ln([25, 40, 22, 47.6, 19.4, 53.6], 6.4, D.fu); p.e(18.4, 54.4, 4.4, 2, D.fd);
    for (const x of [14.2, 16.8, 19.4, 22]) { p.p([x - 0.4, 53.6, x + 1.2, 54.2, x - 1, 57.8, x - 2.4, 58.4], '#f0e8d4'); p.ln([x, 54.2, x - 1.6, 57.6], 0.4, '#b8ac94'); }
    p.e(18.8, 53, 3.6, 0.9, rime); p.ln([22.4, 47, 20.6, 51.4], 0.8, rime);
    // ears swept back, flushed red inside
    devilEar(p, 25.6, 14.6, 1.05, 0.95, D.fd, '#b82a3a'); devilEar(p, 21, 13.6, 1.15, 0.75, D.fu, D.rd);
    // the head raised to the moon, screeching, a mouthful of great teeth
    devilHead(p, 17.4, 23, 1.12, 10, 4.6, (x, y) => { p.e(x, y + 0.4, 3, 1.9, D.fd, -0.35); p.e(x, y + 0.4, 2.4, 1.05, '#ff2a2a', -0.35); p.e(x - 0.3, y + 0.5, 1.1, 0.5, '#ffc080', -0.35); });
    // a heavy bony brow
    p.ln([17.8, 17.4, 13.6, 18.6, 9.4, 20.8], 2.6, D.fd); p.ln([17.2, 16.4, 13.6, 17.6, 9.8, 19.6], 0.6, '#5a5060');
    cry(p, 1.6, 22, '#9aa8b8');
    // breath fogging in the cold
    puffs(p, [[1.4, 31, 1.6, '#c8d4e0'], [4, 33.6, 1.2, '#dce6ee']]);
  }, q => {
    q.glow(12.9, 20.6, 1.5, '#ff3a2a');
    for (const [x, y] of [[30.6, 9], [32, 4], [37.4, 6], [43, 10.8], [47.6, 18]]) q.px(x, y, '#ffffff');
    q.tufts(31, 32, 10, 11, '#4e4450', -2.6, -0.4, 6, 1.8); q.tufts(44, 37, 11, 8, '#4e4450', -2.4, -0.6, 5, 1.6);
    q.px(1.8, 16.6, '#ffd0d8');
  }, 0.92);

  /* ---------------- the thylacines ---------------- */
  const TH = { fu: '#c8a06a', fd: '#9a7848', fl: '#e6cc9c', st: '#4a3420', mz: '#f0e2c4', mo: '#6a2226', tg: '#e07a8a', ein: '#e8b8a0', ns: '#3a2a20' };
  // the dark stripes across a thylacine's back and rump: xs along the back, top/bottom lines
  const stripes = (p, xs, top, bot, c, w = 1.1) => { for (const [x, k] of xs) p.p([x - w * k, top(x) + 0.4, x + w * k, top(x) + 0.4, x + w * k * 0.5, bot(x), x - w * k * 0.2, bot(x)], c); };

  redrawStage('thylakit', p => {
    const T = TH, tus = ['#c8b060', '#a08a48', '#e0cc80'];
    grass(p, 32, 58.6, 27);
    // a tussock behind on either side
    for (const [cx, n] of [[7, 7], [57, 6]]) for (let i = 0; i < n; i++) { const a = -2.2 + i * (1.4 / (n - 1)), l = 8 + (i % 3) * 2; p.p([cx - 1, 59.6, cx + Math.cos(a) * l, 59.6 + Math.sin(a) * l, cx + 1, 59.6], tus[i % 3]); }
    // the stiff tail, thick at the root
    taper(p, [45, 41, 53, 44, 60.6, 46.6], 5.6, 1.8, T.fu); p.ln([55, 44.8, 60.6, 46.6], 1.2, T.fd);
    for (const x of [48, 51]) p.ln([x, 40.6 + (x - 45) * 0.36, x - 0.4, 44.4 + (x - 45) * 0.36], 1.2, T.st);
    // far legs
    p.ln([47, 45, 49, 51, 49, 57.6], 3, T.fd); p.e(49.6, 58, 2.4, 1.1, T.fd);
    p.ln([28, 46, 28.4, 52, 28, 57.6], 3, T.fd); p.e(27.6, 58, 2.4, 1.1, T.fd);
    // the body, a pale belly, stripes across the back and rump
    p.b(35, 41, 12.6, 7, T.fu); p.e(33, 46.4, 9.6, 2, T.fl);
    stripes(p, [[34, 0.6], [37.4, 0.8], [40.6, 0.95], [43.6, 1], [46.4, 0.95]], x => 34.6 + Math.pow((x - 37) / 12, 2) * 4, x => 40.4 + (x - 34) * 0.12, T.st);
    // near legs
    p.b(45, 44, 5, 4.6, T.fu); p.ln([45, 46, 47, 51, 46, 57.8], 3.4, T.fu); p.e(45.4, 58.2, 2.6, 1.2, T.fd);
    p.ln([25, 45, 24, 51, 23, 57.8], 3.4, T.fu); p.e(22.4, 58.2, 2.6, 1.2, T.fd);
    // the neck, then big round ears
    p.e(24, 38, 5, 5.6, T.fu, -0.5);
    p.e(25, 24.6, 2.6, 3.6, T.fd, 0.3); p.e(25, 25, 1.3, 2.2, T.ein, 0.3);
    p.e(20.8, 24.2, 2.9, 3.9, T.fu, -0.1); p.e(20.8, 24.8, 1.5, 2.4, T.ein, -0.1);
    // its head tipped back in an enormous yawn, jaws open as wide as they go
    p.b(19.6, 31, 6.8, 5.8, T.fu); p.e(16.6, 33.4, 4, 2.6, T.mz);
    p.p([15, 27.6, 7.4, 22.4, 6, 24.4, 14, 31], T.fu); p.e(6.8, 23.2, 1.3, 1, T.ns);
    p.p([14, 31, 6, 24.4, 4.6, 33, 13.6, 34], T.mo); p.e(9.4, 32, 2.8, 1.2, T.tg, -0.3);
    p.p([4.6, 33, 13.6, 34, 16, 36.4, 7, 36.4], T.mz);
    for (const [x, y, d] of [[8, 25.6, 1], [11, 27.8, 1], [6.4, 32.6, -1], [9.6, 33.2, -1]]) fang(p, x, y, 1.4, d);
    // eyes squeezed shut
    p.ln([16.4, 28.4, 18.4, 27.4, 20.4, 28.2], 1, T.ns);
    p.ln([21, 31, 25, 30.4], 0.9, T.fd);
  }, q => {
    q.tufts(35, 41, 12.6, 7, '#dcb880', -2.6, -0.6, 5, 1.4);
    q.px(6.4, 22.8, '#8a7a6a');
  });

  redrawStage('thylaspectre', p => {
    const T = TH, cl = ['#4e566a', '#6e7890', '#9aa6ba'], sb = '#2a3048', el = '#9ae8ff';
    // the storm cloud it runs across, a bolt dropping out of the bottom
    p.e(35, 59.6, 28, 3.6, cl[0]);
    const C = [[9, 56.6, 4.4], [17, 54.4, 6], [27, 53.4, 7.4], [38.4, 52.4, 8], [49.6, 54, 6.6], [58.6, 56.6, 4.6]];
    puffs(p, C.map(([x, y, r]) => [x, y + 0.8, r + 0.8]), cl[0]); puffs(p, C, cl[1]);
    puffs(p, C.map(([x, y, r]) => [x - r * 0.3, y - r * 0.38, r * 0.5]), cl[2]);
    bolt(p, [30, 61, 28, 63.4, 30.6, 63.6]);
    // the stiff tail streaming out behind
    taper(p, [46, 33, 55, 31.4, 63, 30], 5.6, 1.8, T.fu);
    bolt(p, [50, 31.6, 53, 33.4, 55.6, 31, 58.6, 32.4], el, 0.8);
    // far legs, stretched out in the bound
    p.ln([48, 38, 54, 44, 60, 46], 3.4, T.fd); p.e(60.6, 46.4, 2.4, 1.1, T.fd);
    p.ln([27, 38, 19, 42.6, 12.6, 44], 3.2, T.fd); p.e(12, 44.4, 2.4, 1.1, T.fd);
    // the body at full stretch, its stripes crackling with lightning
    p.b(36, 33.6, 14, 7.4, T.fu, -0.06); p.e(34, 39.4, 10, 2, T.fl, -0.06);
    const top = x => 26.8 + Math.pow((x - 36) / 13, 2) * 4, bot = x => 33.6 + (x - 34) * 0.1;
    stripes(p, [[34, 0.8], [37.6, 1], [41, 1.15], [44.4, 1.2], [47.4, 1.1]], top, bot, sb, 1.3);
    for (const x of [34, 37.6, 41, 44.4, 47.4]) bolt(p, [x + 0.4, top(x) + 0.8, x - 0.6, (top(x) + bot(x)) / 2, x + 0.8, (top(x) + bot(x)) / 2 + 0.6, x, bot(x) - 0.6], el, 0.8);
    // near legs: the hind one kicking back, the front one reaching
    p.b(46, 37.6, 5.4, 5, T.fu); p.ln([47, 40, 53, 46, 59, 49], 3.8, T.fu); p.e(59.6, 49.6, 2.6, 1.2, T.fd);
    p.ln([24, 37.6, 16, 42.4, 8.6, 41.6], 3.8, T.fu); p.e(8, 42.2, 2.6, 1.2, T.fd);
    // the neck and ears
    p.e(25.6, 30.4, 5.4, 4.6, T.fu, -0.6);
    p.e(27, 20.6, 2.4, 3.4, T.fd, 0.5); p.e(27, 21, 1.2, 2, '#7ad0ff', 0.5);
    p.e(23, 20, 2.7, 3.7, T.fu, 0.2); p.e(23, 20.6, 1.4, 2.2, '#9ae8ff', 0.2);
    // jaws open impossibly wide, a storm glowing in its throat
    p.b(20.6, 27, 7, 5.6, T.fu); p.e(18, 29.4, 4, 2.4, T.mz);
    p.p([16, 23.6, 6.4, 16.2, 4.6, 18.4, 14, 27.6], T.fu); p.e(5.6, 17, 1.3, 1, T.ns);
    p.p([14, 27.6, 4.6, 18.4, 2.4, 31, 13.6, 30.6], '#3a1a3a'); p.e(8.4, 29, 3, 1.1, T.tg, -0.1);
    bolt(p, [12.6, 25.6, 9.6, 24.2, 10.6, 26.6, 6.6, 25.6], el, 0.8);
    p.p([2.4, 31, 13.6, 30.6, 16.4, 33.2, 6.4, 34.6], T.mz);
    for (const [x, y, d] of [[6.6, 19.6, 1], [10, 22.6, 1], [12.4, 25.4, 1], [3.6, 30.4, -1], [7, 30.6, -1], [10.4, 30.4, -1]]) fang(p, x, y, 1.6, d);
    p.ci(18.4, 23.8, 1.9, sb); p.glowEye(18.4, 23.8, 1.5, el);
    p.ln([15.4, 21.6, 20.6, 21.8], 1, T.st);
    // lightning crackling off it
    bolt(p, [38, 24.6, 40, 19, 38.4, 17.6, 41.4, 11.6]); bolt(p, [29, 24, 30, 19.4, 28.4, 18.4, 29.4, 14]);
    for (const [x, y] of [[44, 14], [33, 10], [2, 12], [56, 22], [62, 38]]) p.r(x - 0.5, y - 0.5, 1, 1, '#fff6a0');
  }, q => {
    q.glow(18.4, 23.8, 1.8, '#bff0ff'); q.glow(9.6, 25.4, 1.8, '#bff0ff');
    for (const x of [37.6, 41, 44.4]) q.glow(x, 30.6, 1.4, '#bff0ff');
    q.tufts(36, 33.6, 14, 7.4, '#dcb880', -2.6, -0.6, 5, 1.4);
  }, 0.95);

  /* ---------------- the drop bears ---------------- */
  // rusty brown-orange fur with deep blue stripes, belly and claws, a black bandit mask over cold glowing eyes:
  // nothing like the grey Koalip starter (or is the blue accent colour, fu the orange fur)
  const DB = { fu: '#b0602c', fl: '#d4884c', fd: '#76381a', or: '#2e4e96', ol: '#5a7ec8', od: '#1e3466', mk: '#1e120c', ns: '#140e0e',
    cl: '#24407e', eye: '#8ad8ff', gh: '#bfe4ff', th: '#fff6e8', br: '#7a5a3a', brl: '#9a7a52' };
  // a hooked claw from (x, y) curving towards (dx, dy)
  const hook = (p, x, y, dx, dy, c = DB.cl) => p.p([x - 0.7, y, x + dx * 0.6 - dy * 0.3, y + dy * 0.6 + dx * 0.3, x + dx, y + dy, x + 0.7, y], c);

  redrawStage('dropcub', p => {
    const B = DB;
    // far below, a patch of grass; above, the gum branch it hangs from
    p.e(32, 61, 15, 1.5, '#5e8a44'); for (const x of [20, 26, 38, 44]) p.p([x - 1, 61.4, x + 0.4, 58, x + 1, 61.4], '#7aa85a');
    p.ln([0, 9, 64, 12.4], 3.6, B.br); p.ln([0, 8, 64, 11.4], 1, B.brl);
    for (const [x, y, a, c] of [[8, 13.6, 0.7, '#7aa86a'], [13, 14.4, 1.1, '#5a8a5a'], [52, 15.4, -0.7, '#5a8a5a'], [57, 15.6, -1.1, '#7aa86a']]) p.e(x, y, 3.4, 1.2, c, a);
    // both arms up, hooked over the branch
    p.ln([24.6, 27, 20, 20, 16.6, 12.4], 3.8, B.fu); p.ln([37.4, 27, 42, 20, 45.4, 13], 3.8, B.fu);
    for (const [x, y] of [[16.4, 11.6], [45.6, 12.2]]) { p.ci(x, y, 2.3, B.fd); for (const o of [-1.4, 0, 1.4]) hook(p, x + o, y - 1, -0.4, -2.6); }
    // legs dangling, one kicking out
    p.ln([27, 39, 25.4, 46.6], 3.8, B.fu); p.e(25, 47.8, 2.6, 1.7, B.fd); for (const o of [-1.2, 0.2, 1.6]) hook(p, 25 + o, 49, -0.3, 1.8);
    p.ln([35, 39, 39.4, 45], 3.8, B.fu); p.e(40, 46, 2.6, 1.7, B.fd, -0.5); for (const o of [-0.6, 0.8, 2.2]) hook(p, 40 + o, 47.2, 0.4, 1.6);
    // the body, a rusty orange belly
    p.e(31, 32, 8.6, 9.6, B.fu); p.e(31, 34.4, 5.4, 6.6, B.or); p.e(30.4, 33.4, 3, 4, B.ol);
    // big round ears with orange tufts
    for (const [x, d] of [[22.4, -1], [39.6, 1]]) { p.e(x, 15, 4.8, 4.6, B.fu); p.e(x, 15.4, 3, 3, B.or); for (const a of [-2.3, -1.7]) { const ax = d < 0 ? a : -Math.PI - a; p.p([x + Math.cos(ax) * 3.8 - 1.1, 15 + Math.sin(ax) * 3.8, x + Math.cos(ax) * 5.6, 15 + Math.sin(ax) * 5.4, x + Math.cos(ax) * 3.8 + 1.1, 15 + Math.sin(ax) * 3.8], B.ol); } }
    // the head: a black bandit mask over cold, glaring eyes, a big nose, a wide grin full of fangs
    p.e(31, 28, 7, 1.8, B.fd);
    p.e(31, 20.6, 8.6, 7.6, B.fu); p.e(31, 25.2, 5.8, 3, B.fl);
    p.e(31, 19.4, 7.4, 2.3, B.mk);
    p.e(27.4, 19.6, 1.9, 0.95, B.eye, 0.35); p.e(34.6, 19.6, 1.9, 0.95, B.eye, -0.35);
    for (const x of [27.4, 34.6]) p.ln([x, 18.8, x, 20.4], 0.5, B.mk);
    p.ln([24.4, 17, 29.6, 18.6], 1.2, B.mk); p.ln([32.4, 18.6, 37.6, 17], 1.2, B.mk);
    p.e(31, 22.4, 1.8, 1.6, B.ns); p.ci(30.5, 21.8, 0.5, '#4a4a5c');
    p.p([26, 24.4, 36, 24.4, 34.4, 27.4, 27.6, 27.4], '#4a0e14');
    for (const x of [27.2, 29.6, 32.4, 34.8]) fang(p, x, 24.6, 1.8, 1, B.th); for (const x of [28.8, 33.2]) fang(p, x, 27.3, 1.2, -1, B.th);
  }, q => {
    const B = DB;
    q.tufts(31, 20.6, 8.6, 7.6, B.fl, -2.6, -0.6, 4, 1.4); q.tufts(31, 32, 8.6, 9.6, B.fl, -0.2, 0.4, 2, 1.6); q.tufts(31, 32, 8.6, 9.6, B.fl, 2.7, 3.3, 2, 1.6);
    q.strands(31, 34.4, 5.4, 6.6, B.ol, 1, 2.2, 3, 1.6);
    q.glow(27.4, 19.6, 1.6, '#bfeaff'); q.glow(34.6, 19.6, 1.6, '#bfeaff');
  }, 0.93);

  redrawStage('dreadrop', p => {
    // darker and gloomier than Dropcub: deep rust-brown fur, midnight-blue claws and slash marks, cold eyes. It has
    // just let go of the gum branch overhead and is dropping on its prey, one paw still raking the bark, the other
    // flung out to swipe, leaves and bark shaken loose around it
    const C = { fu: '#6a3a24', fl: '#8e5636', fll: '#a8704a', fd: '#3e2014', st: '#1e2e5a', stl: '#3a5290', mo: '#3a0a10', ns: '#120a0a', sk: '#24120a' };
    // the branch, with fresh claw scratches where it let go
    p.ln([0, 7, 26, 3.4, 42, 0.6], 4, DB.br); p.ln([0, 5.8, 26, 2.2, 42, -0.6], 1.1, DB.brl);
    for (const [x, y, a, c] of [[31, 5.4, 0.6, '#5a8a5a'], [37, 4.2, 1.1, '#7aa86a'], [44, 2.4, 0.3, '#5a8a5a']]) p.e(x, y, 3.2, 1.1, c, a);
    for (const y of [3.4, 4.6]) p.ln([11.6, y + 0.4, 17, y - 0.4], 0.6, '#d8b888');
    // leaves and bark flakes falling with it, speed streaks trailing up
    for (const [x, y, a] of [[52, 12, 0.9], [60, 27, -0.6], [4, 40, 0.4], [58, 54, 1.2]]) p.e(x, y, 1.8, 0.8, '#7aa86a', a);
    for (const [x, y] of [[48, 20], [16, 44], [3, 30]]) p.r(x, y, 1.2, 0.8, DB.brl);
    for (const [x, y, l] of [[54, 2, 9], [60, 8, 11], [63, 32, 7]]) { p.ln([x, y, x, y + l], 1.1, DB.gh); p.ln([x + 0.8, y + 1, x + 0.8, y + l * 0.6], 0.5, '#e8f6ff'); }
    // legs dangling, claws out underneath
    for (const d of [-1, 1]) { p.e(32 + d * 8, 51, 5.4, 4.8, C.fu); p.ln([32 + d * 9, 53, 32 + d * 10, 58], 4.4, C.fu); p.e(32 + d * 10.4, 59.2, 3.4, 1.8, C.fd);
      for (const o of [-1.6, 0, 1.6]) hook(p, 32 + d * 10.4 + o, 60.2, d * 0.3, 2.2, C.st); }
    // one arm still reaching up to the branch, claws dragging down the bark
    p.ln([22, 34, 10.6, 24, 7.4, 9], 5, C.fu);
    for (const y of [17, 22]) p.ln([6.6, y, 11.4, y + 1.4], 1.1, C.st);
    p.e(7.6, 4.6, 3.4, 2.6, C.fd); for (const o of [-1.8, 0, 1.8]) hook(p, 7.6 + o, 5.8, 0.4, 2.6, C.st);
    // the other flung out wide to swipe, hooked claws curling down
    p.ln([42, 34, 51, 33.4, 57.4, 40.6], 5.2, C.fu);
    for (const x of [48, 52.6]) p.ln([x - 0.6, 31, x + 0.8, 35.6], 1.1, C.st);
    p.e(57.8, 42.2, 3.2, 2.8, C.fd); for (const o of [-1.8, 0, 1.8]) hook(p, 57.8 + o, 44.2, 0.6, 3.4, C.st);
    // a barrel body under hunched shoulders, a paler shaggy chest, blue slash marks on the flanks
    p.e(32, 45, 12, 11, C.fu); p.e(32, 35, 13.4, 6, C.fu);
    p.e(32, 46, 7, 8, C.fl); for (const [x, y] of [[29, 40], [32, 42], [35, 40], [30.4, 45], [33.6, 45], [32, 49]]) p.p([x - 1.4, y, x, y + 2.6, x + 1.4, y], C.fll);
    for (const d of [-1, 1]) for (const y of [42, 47]) p.ln([32 + d * 11.6, y - 2, 32 + d * 9, y + 1, 32 + d * 9.6, y + 2.4], 1.4, C.st);
    // shaggy hackles round the neck
    for (let i = 0; i < 9; i++) { const a = Math.PI + 0.3 + i * 0.35, x = 32 + Math.cos(a) * 9.6, y = 32 + Math.sin(a) * 3.6; p.p([x - 1.6, y + 1.8, x + Math.cos(a) * 3, y + Math.sin(a) * 3.2 - 0.6, x + 1.6, y + 1.8], C.fd); }
    // big fluffy koala ears up top, ragged at the edges
    for (const d of [-1, 1]) { const x = 32 + d * 11.4, y = 14.6; p.e(x, y, 6.4, 5.8, C.fu); p.e(x + d * 0.6, y + 0.6, 4, 3.6, C.fll);
      for (const a of [-2.4, -1.8, -1.2, -0.5, 0.2]) { const aa = d < 0 ? Math.PI - a : a; p.p([x + Math.cos(aa) * 5.4 - 1.1, y + Math.sin(aa) * 5.2, x + Math.cos(aa) * 8, y + Math.sin(aa) * 7.4, x + Math.cos(aa) * 5.4 + 1.1, y + Math.sin(aa) * 5.2], C.fu); } }
    // a broad koala face, a huge nose, cold slit eyes in dark sockets, jaws wide
    p.e(32, 23.6, 10, 8.6, C.fu); p.e(32, 29, 6.6, 3.4, C.fl);
    for (const d of [-1, 1]) { const x = 32 + d * 5.8; p.e(x, 21.4, 3, 2, C.sk, d * -0.35); p.e(x, 21.6, 2.1, 0.9, DB.eye, d * -0.4); p.ln([x, 20.8, x, 22.4], 0.5, C.sk); }
    p.ln([22.8, 18.6, 29.4, 21], 1.9, C.sk); p.ln([34.6, 21, 41.2, 18.6], 1.9, C.sk);
    p.e(32, 24.6, 3, 3.4, C.ns); p.ci(31, 23.2, 0.7, '#4a3a3a');
    p.p([27, 28, 37, 28, 35.6, 32.8, 28.4, 32.8], C.mo); p.e(32, 31.6, 2.6, 0.8, '#8a2a34');
    for (const [x, h] of [[28.2, 2.6], [30.6, 1.5], [33.4, 1.5], [35.8, 2.6]]) fang(p, x, 28.2, h, 1, DB.th);
    for (const x of [29.6, 32, 34.4]) fang(p, x, 32.6, 1.4, -1, DB.th);
  }, q => {
    const C = { fu: '#8e5636', fl: '#a8704a' };
    q.tufts(32, 45, 12, 11, C.fl, -2.8, -0.4, 6, 1.6); q.tufts(32, 23.6, 10, 8.6, C.fl, -2.6, -0.6, 4, 1.4);
    q.tufts(20.6, 14.6, 6.4, 5.8, C.fl, -3, -1.6, 3, 1.4); q.tufts(43.4, 14.6, 6.4, 5.8, C.fl, -1.6, -0.2, 3, 1.4);
    q.glow(26.2, 21.6, 1.5, '#bfeaff'); q.glow(37.8, 21.6, 1.5, '#bfeaff');
  }, 0.96);
})();

