'use strict';
/* =========================================================
   WILDBOUND — linesart.js
   Barrascald redrawn: the silver barramundi in mid-leap, arcing out of a boiling splash, jaws
   gaping, its throat glowing like a kiln and ember tips on its spines.
   And the three new lines from roster4.js:
     Hornlet     a hatchling turtle beside its eggshell, horn nubs and a knobbly little tail club
     Clubshell   a battlement ridge along its shell, horns sweeping back, the spiked club raised
     Tortitan    a living fortress: rampart shell, bull horns, pillar legs, the ground cracking
     Geodling    a lumpy thunder egg on the gibbers, eyes peering out of the sparking crack
     Crackerjaw  the egg split open into a crystal-toothed jaw, lightning arcing across it
     Thundolith  a rock-and-crystal golem with a thunder egg's star blazing in its chest
     Ashkit      a quoll kit in the ashes, its grey coat spotted with live embers, tail smouldering
     Cinderquoll still round, grown fierce: charcoal saddle, ash mane, a growl; sits up on its
                 haunches with a paw up on a smouldering stump, its tail a burning plume
     Pyrequoll   a big quoll snarling on a burnt log, ash streaming off its back like smoke, a
                 ghost-blue eye and spirit fire at its tail tip (it's Blaze/Spirit)
   Loaded after legendart.js (uses redrawStage from finals.js and the WK kit).
   ========================================================= */
(() => {
  const { taper, rings, sand, stones, along } = WK;
  const RED = ['#d8905a', '#a8603a', '#f0b080'], GIBBER = ['#a0583a', '#6e3a26', '#c87a50'];
  // points round an arc, angles in radians (y down)
  const arc = (cx, cy, rx, ry, a0, a1, n) => { const o = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; o.push(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry); } return o; };
  // a tongue of flame from (x, y) pointing along a, three layers
  // (curl bends the tip sideways, as if the flame is blowing)
  const flame = (p, x, y, h, w, a, curl = 0, cols = ['#ff5a1a', '#ffa030', '#ffe070']) => {
    const f = (hh, ww, c) => {
      const dx = Math.cos(a), dy = Math.sin(a), nx = -dy, ny = dx, P = (t, s) => [x + dx * hh * t + nx * (ww * s + curl * hh * t * t), y + dy * hh * t + ny * (ww * s + curl * hh * t * t)];
      p.p([...P(0, 1), ...P(0.3, 1.15), ...P(0.6, 0.75), ...P(1, 0), ...P(0.68, -0.45), ...P(0.36, -0.95), ...P(0, -1)], c);
    };
    f(h, w, cols[0]); f(h * 0.72, w * 0.66, cols[1]); f(h * 0.42, w * 0.36, cols[2]);
  };
  // a zigzag bolt of lightning
  const bolt = (p, pts, c = '#ffe45a', w = 1) => { p.ln(pts, w + 0.8, '#fff6c0'); p.ln(pts, w, c); };
  // a crystal prism pointing along a
  const prism = (p, x, y, h, w, a, c, cl) => {
    const tx = x + Math.cos(a) * h, ty = y + Math.sin(a) * h, nx = -Math.sin(a) * w, ny = Math.cos(a) * w, mx = x + Math.cos(a) * h * 0.72, my = y + Math.sin(a) * h * 0.72;
    p.p([x + nx, y + ny, mx + nx, my + ny, tx, ty, mx - nx, my - ny, x - nx, y - ny], c);
    p.p([x + nx * 0.1, y + ny * 0.1, mx + nx * 0.1, my + ny * 0.1, tx, ty, mx - nx * 0.9, my - ny * 0.9, x - nx * 0.9, y - ny * 0.9], cl);
  };

  /* ---------------- Barrascald ---------------- */
  redrawStage('barrascald', p => {
    const sv = '#c4cad4', svm = '#8e9cac', bk = '#52657a', bel = '#eef2f6', fn = '#e8602a', fnd = '#a8381a', fnl = '#ffd060',
      tl = '#56626e', tld = '#3a444e', mw = '#4a1418', jw = '#dfe4ec', em = '#ff8a3a', wt = '#4aa8e0', wl = '#c4ecff', st = '#e6eef4';
    // the river surface, ripples and the splash it bursts out of
    p.e(50, 60.8, 14, 2.8, wt); p.e(47, 60, 8, 1.2, '#7ac8f0');
    for (const [x, h, a] of [[40, 7, -0.6], [44, 10, -0.3], [48.6, 12, -0.06], [53, 13, 0.14], [57.6, 11, 0.4], [61.6, 7, 0.7]]) p.p([x - 1.8, 61, x + Math.sin(a) * h, 60.6 - h, x + 1.8, 61], wl);
    p.e(50, 61.4, 12, 1.2, '#ffffff');
    for (const [x, y, r] of [[41, 47, 1.1], [63, 46, 0.9], [46, 44, 0.8], [39, 52, 0.8]]) { p.ci(x, y, r, wl); p.p([x - r * 0.9, y - r * 0.3, x, y - r * 2.4, x + r * 0.9, y - r * 0.3], wl); }
    // steam curling off the splash
    p.wisp(50, 47, 9, -1.9, st); p.wisp(58, 50, 8, -1.3, st);
    // the broad tail fin, rimmed with embers where it leaves the water
    p.p([55.6, 42.6, 60.6, 39.6, 64, 44, 64, 51, 62, 56.6, 57, 59, 52, 56.6, 50.6, 50], em);
    p.p([55.4, 44, 60, 41.6, 62.6, 45, 62.8, 51, 61, 55.4, 57, 57.4, 53, 55.6, 51.6, 50.4], tl);
    for (const [x, y] of [[60.6, 43.4], [62.4, 48.6], [61.4, 53.4], [57.4, 56]]) p.ln([54, 48.4, x, y], 0.8, tld);
    // the soft dorsal and the anal fin
    p.p([39, 18.6, 42.6, 13.4, 46.8, 15, 49.4, 20.6, 47.6, 26.6], fn); p.ln([41, 18, 44, 15], 0.8, fnd); p.ln([43.6, 21, 47, 18], 0.8, fnd);
    p.p([40.6, 41.4, 39.4, 47.8, 43.6, 50.4, 46.6, 45.4], fn); p.ln([41.6, 43, 41.6, 47.6], 0.8, fnd);
    // the spiny dorsal, every spine tipped with a glowing ember
    p.p([20.6, 13.4, 18.6, 5, 21.8, 8.6, 23.4, 3.4, 25.6, 7.6, 27.6, 3.6, 29.6, 8, 31.8, 5.2, 33.2, 9.8, 35.8, 8.6, 36.2, 12.4, 38.4, 12.6, 38, 16.4], fn);
    for (const [x0, y0, x1, y1] of [[21.6, 13, 18.6, 5], [24.6, 12.4, 23.4, 3.4], [27.8, 12.2, 27.6, 3.6], [31, 12.8, 31.8, 5.2], [34, 13.6, 35.8, 8.6], [36.6, 15, 38.4, 12.6]]) {
      p.ln([x0, y0, x1, y1], 0.9, fnd); p.ci(x1, y1, 0.9, fnl);
    }
    // the deep silver body arcing out of the water
    p.p([8, 19, 11, 16.6, 14.6, 14.8, 19, 13, 24, 12, 29, 12.2, 34, 13.8, 39, 17, 44, 21.6, 48, 27, 51.4, 33, 54, 39, 56.2, 44.4,
      50.6, 49.6, 47, 46, 43, 42.4, 38, 39.6, 32, 38, 26, 37.4, 20, 36.6, 15, 34.6, 12, 32], sv);
    // the steel-blue back, shading into the silver
    p.p([11, 16.6, 14.6, 14.8, 19, 13, 24, 12, 29, 12.2, 34, 13.8, 39, 17, 44, 21.6, 48, 27, 51.4, 33, 54, 39, 56.2, 44.4,
      52.6, 45.8, 49.6, 41, 46.4, 35.6, 42.4, 30.6, 38, 26.6, 33.6, 23.8, 28, 22.4, 23, 21.6, 19.6, 21, 15.4, 20.2, 11.6, 19.4], svm);
    p.p([11, 16.6, 14.6, 14.8, 19, 13, 24, 12, 29, 12.2, 34, 13.8, 39, 17, 44, 21.6, 48, 27, 51.4, 33, 54, 39, 56.2, 44.4,
      53.6, 45.2, 50.6, 40.4, 47.6, 35, 43.8, 29.7, 39.9, 25.3, 35.5, 22.4, 29, 19.6, 24, 18.6, 20.4, 17.8, 15.8, 17.6, 11.8, 18.2], bk);
    // the pale belly
    p.p([50.6, 49.6, 47, 46, 43, 42.4, 38, 39.6, 32, 38, 26, 37.4, 20, 36.6, 15, 34.6, 13, 32.6, 17, 32.2, 22, 33.2, 28, 33.8, 34, 34.6,
      39, 36.4, 44, 39.6, 48, 44, 51.6, 48.4], bel);
    // the lateral line, glowing scales strung along it like coals
    const LL = [27, 25, 32, 26.4, 38, 28.8, 43, 32.4, 47.4, 37.2, 51.2, 42.6];
    p.ln(LL, 0.8, '#7a8898');
    for (const [x, y] of [[30.4, 26], [35.6, 27.6], [40.6, 30.4], [45.2, 34.6], [49.2, 39.8]]) { p.gem(x, y, 1.3, em); p.r(x - 0.4, y - 0.4, 1, 1, fnl); }
    // the gill cover, a glowing slit behind it
    p.ln([25.8, 15.6, 27.8, 21, 28, 26.6, 26.2, 31.6], 1, em);
    p.ln([22.6, 14.4, 24.8, 20, 25, 26, 23, 31.8], 1.2, '#6a7888');
    // the pectoral and pelvic fins
    p.e(31, 30.6, 5, 2.2, fn, 0.45); p.ln([27, 29, 34.6, 32], 0.8, fnd);
    p.p([22, 36.2, 20, 42.4, 25.6, 41, 27, 36.6], fn); p.ln([23, 37, 22, 41], 0.8, fnd);
    // jaws thrown wide: a kiln-hot throat, tiny teeth along the lips
    p.p([4.6, 17.2, 8, 18.6, 18, 26.4, 3, 34], mw);
    p.e(13.6, 26.4, 4, 2.4, '#c8401e', 0.4); p.e(14.2, 26.2, 2.2, 1.3, '#ffd070', 0.4);
    p.p([4, 16.2, 8, 17.6, 12, 20.6, 18, 25.6, 17.6, 27, 11.4, 22.6, 6.8, 19.6, 4.2, 18.6], '#9aa6b4');
    for (const [x, y] of [[7.4, 19.2], [10, 21.2], [12.6, 23]]) p.r(x, y, 1, 1, '#ffffff');
    p.p([1.8, 33.2, 18.2, 26.8, 19.8, 30.4, 12, 35, 3.4, 36], '#b4bcc8'); p.ln([2.6, 33.6, 17.6, 27.6], 1, jw);
    for (const [x, y] of [[5.4, 31.6], [8.6, 30.4], [11.8, 29.2]]) p.r(x, y, 1, 1, '#ffffff');
    // a breath of steam from its mouth
    p.wisp(3.4, 24.6, 6, -2.2, st);
    // the eye shining red, the way it does in torchlight
    p.ci(17.6, 18.8, 3.1, '#26202a');
    p.glowEye(17.6, 18.8, 2.3, '#ff4a2a');
    // water streaming off the leap
    for (const [x, y, r] of [[8, 44, 1], [12, 50, 1.2], [18, 46, 0.8], [26, 46.6, 0.9]]) { p.ci(x, y, r, wl); p.p([x - r * 0.9, y - r * 0.3, x, y - r * 2.4, x + r * 0.9, y - r * 0.3], wl); }
  }, q => {
    q.glow(17.6, 18.8, 2.4, '#ff6a3a');
    q.glow(14.6, 25.6, 2.2, '#ffb050');
    q.px(16.6, 17.6, '#ffffff');
    for (const [x, y] of [[30.4, 26], [35.6, 27.6], [40.6, 30.4], [45.2, 34.6], [49.2, 39.8]]) q.glow(x, y, 1.4, '#ffb060');
    for (const [x, y] of [[18.6, 5], [23.4, 3.4], [27.6, 3.6], [31.8, 5.2], [35.8, 8.6]]) q.px(x, y - 0.4, '#fff4c0');
    q.ln([14, 15.6, 22, 13.2, 30, 13], 1, '#7a90a6');
    q.ln([16, 34.4, 24, 35.6, 32, 36.2], 1, '#ffffff');
  }, 0.94, 'Leaps clear of the billabong with its huge mouth wide open. Its throat glows like a kiln, and the water boils into steam wherever it lands.');

  /* ---------------- the horned turtle ---------------- */
  const TS = { gap: '#5a3e20', pl: '#a8804a', pll: '#c8a066', pld: '#86622e', sk: '#a8966e', skd: '#76694a', skl: '#d0c29a', hn: '#efe4c8', hnd: '#bfae86', bk: '#4e4232' };
  const hex = (p, x, y, w, h, c) => p.p([x - w, y, x - w * 0.55, y - h, x + w * 0.55, y - h, x + w, y, x + w * 0.55, y + h, x - w * 0.55, y + h], c);
  // a domed shell of horn plates: dark seams, a row of plates along the top, a row on the sides,
  // little plates round the rim; the rim sits at cy + ry * 0.5
  const shell = (p, cx, cy, rx, ry) => {
    const T = TS, rim = cy + ry * 0.5;
    p.e(cx, cy, rx, ry, T.gap); p.p([cx - rx, cy, cx + rx, cy, cx + rx * 0.98, rim + 1.6, cx - rx * 0.98, rim + 1.6], T.gap);
    for (const k of [-0.46, 0, 0.46]) { const x = cx + rx * k, y = cy - ry * 0.62 * Math.sqrt(1 - k * k) + ry * 0.05, w = rx * 0.2 * (1 - Math.abs(k) * 0.3), h = ry * 0.21;
      hex(p, x, y, w, h, T.pl); hex(p, x - w * 0.08, y - h * 0.14, w * 0.6, h * 0.55, T.pll); }
    for (const k of [-0.7, -0.24, 0.24, 0.7]) { const x = cx + rx * k, y = cy + ry * 0.04, w = rx * 0.2 * (1 - Math.abs(k) * 0.35), h = ry * 0.24;
      hex(p, x, y, w, h, T.pl); hex(p, x - w * 0.08, y - h * 0.14, w * 0.6, h * 0.55, T.pll); }
    const n = Math.round(rx / 2.6);
    for (let i = 0; i < n; i++) { const x = cx - rx * 0.92 + (i + 0.5) * rx * 1.84 / n; p.r(x - rx * 0.92 / n + 0.5, rim - 1.6, rx * 1.84 / n - 1, 2.6, T.pld); }
  };
  const nails = (p, x, y, n, c = '#e8dcc0') => { for (let i = 0; i < n; i++) p.e(x - 1.6 + i * 1.6, y, 0.7, 0.6, c); };
  // a pillar leg from the shell to the ground, a couple of hide creases, nails at the foot
  const leg = (p, x, y0, y1, w, c, cd) => {
    p.p([x - w * 0.9, y0, x + w * 0.9, y0, x + w * 1.05, y1 - 1.6, x - w * 1.15, y1 - 1.6], c);
    p.e(x - w * 0.1, y1 - 1.4, w * 1.25, 1.8, c);
    p.ln([x + w * 0.7, y0 + 1, x + w * 0.85, y1 - 2], 1, cd);
    for (const k of [0.38, 0.62]) p.ln([x - w * 0.8, y0 + (y1 - y0) * k, x - w * 0.1, y0 + (y1 - y0) * k + 0.6, x + w * 0.6, y0 + (y1 - y0) * k], 0.8, cd);
    nails(p, x - w * 0.35, y1 - 0.4, 3);
  };
  // a spike off a point: base half-width w, length h, direction a
  const spike = (p, x, y, h, w, a, c) => p.p([x - Math.sin(a) * w, y + Math.cos(a) * w, x + Math.cos(a) * h, y + Math.sin(a) * h, x + Math.sin(a) * w, y - Math.cos(a) * w], c);

  redrawStage('hornlet', p => {
    const T = TS, eg = '#f4eedc', egd = '#cfc4a8';
    sand(p, 32, 58.6, 27);
    // the eggshell it has just hatched out of
    p.p([3.4, 60.2, 4, 53, 6.4, 55.4, 8, 51.4, 10, 54.6, 12, 51.8, 13.6, 55, 14.6, 60.2], eg); p.e(9, 60, 5.8, 1.4, egd);
    p.p([54, 60.4, 55.4, 56.4, 57.4, 58.2, 59, 55.6, 61.4, 60.4], eg);
    // far legs
    leg(p, 47.6, 50, 59, 3.4, T.skd, T.bk); leg(p, 28.4, 50, 59, 3, T.skd, T.bk);
    // a stubby tail in little ring plates, a knobbly club on the end
    p.ln([48, 49, 53, 50, 56, 48.6], 3.4, T.sk); for (const x of [51, 54]) p.ln([x, 48, x - 0.3, 51.4], 0.9, T.skd);
    p.b(57.8, 47.4, 3, 2.7, T.sk); spike(p, 57.6, 44.8, 2.4, 1, -1.7, T.hn); spike(p, 60.4, 46.4, 2.4, 1, -0.5, T.hn); spike(p, 60, 49.4, 2, 0.9, 0.5, T.hn);
    // the domed shell
    shell(p, 37, 43, 14, 12.4);
    // near legs, chunky as tree stumps
    leg(p, 29.6, 50, 59.6, 3.8, T.sk, T.skd); leg(p, 45.4, 50, 59.6, 3.8, T.sk, T.skd);
    // the neck and a big baby head
    p.e(24.6, 46.4, 5.4, 4.4, T.sk, -0.3); p.ln([22.6, 43.4, 25.4, 49.4], 0.8, T.skd);
    p.b(17.4, 42.6, 8.6, 7.4, T.sk); p.e(15.6, 46.8, 5.6, 2.4, T.skl);
    // two stubby horns at the back of its skull, pointing back
    taper(p, [17.6, 36.4, 19.4, 34, 22.4, 33.4], 2.8, 0.9, T.hnd);
    taper(p, [20.6, 37.6, 23, 35.4, 26.4, 35.2], 3.2, 1, T.hn);
    // a little beak, smiling
    p.p([9.2, 41.4, 7.8, 44.6, 10.6, 46.6, 12.4, 43.6], T.bk); p.ln([10.4, 46, 15, 47.6, 18.4, 46.8], 1, T.bk);
    p.eye(14.6, 41.4, 2.5);
  }, q => {
    q.eye(14.6, 41.4, 2.5, '#c88a2a');
    q.px(9.6, 42.6, '#8a7e60');
    q.px(25, 34.8, '#ffffff');
  });

  redrawStage('clubshell', p => {
    const T = TS;
    stones(p, 32, 59.4, 28);
    // far legs
    leg(p, 51, 46, 59, 4.4, T.skd, T.bk); leg(p, 29.6, 46, 59, 4, T.skd, T.bk);
    // the armoured tail: bony rings with spikes, the spiked club lifted to swing
    const tail = [52, 44, 56.6, 44.6, 59.6, 42, 60.4, 37.6];
    taper(p, tail, 5.4, 3.2, T.sk); rings(p, tail, 5.4, 3.2, 4, T.skd, 0.15, 0.85, 1);
    spike(p, 55, 42.4, 3, 1, -1.8, T.hn); spike(p, 58.8, 40.6, 3, 1, -1, T.hn);
    p.b(60.6, 34.4, 4, 3.6, T.sk);
    for (const a of [-2.6, -1.6, -0.6, 0.4]) spike(p, 60.6 + Math.cos(a) * 3.4, 34.4 + Math.sin(a) * 3.1, 3.4, 1.2, a, T.hn);
    // the shell, a keel of big pointed plates down the ridge like a castle wall
    for (const [x, y, a] of [[28, 27.6, -2.1], [37.6, 23.6, -1.6], [47, 26.4, -1.05]]) { spike(p, x, y, 6, 3.2, a, T.pld); spike(p, x - 0.6, y, 5.4, 1.6, a, T.pll); }
    shell(p, 38, 37, 18, 15);
    // near legs, plated, with blunt nails
    leg(p, 29, 46, 59.6, 4.6, T.sk, T.skd); leg(p, 47.4, 46, 59.8, 4.6, T.sk, T.skd);
    // the thick neck
    p.e(22, 41.6, 6.4, 5, T.sk, -0.35); p.ln([19.4, 38.4, 23.4, 44.8], 0.9, T.skd); p.ln([23, 37.6, 26.4, 43.4], 0.9, T.skd);
    // horns sweeping back off the skull, the far one behind
    taper(p, [13.6, 31, 13.2, 25.6, 15.8, 21.6, 20.4, 20], 3.2, 0.9, T.hnd);
    taper(p, [18, 31.6, 19.8, 25.4, 24.4, 22, 29.8, 21.8], 4, 1, T.hn); p.ln([19.8, 27.6, 23.4, 23.8], 0.8, '#ffffff');
    // a heavy head with a bony brow and a hooked beak
    p.b(15.4, 35.8, 8, 6.6, T.sk); p.e(14, 39.8, 5.4, 2.2, T.skl);
    p.p([7.8, 33.4, 5.8, 37, 8, 39.8, 10.6, 37], T.bk); p.ln([8, 38.8, 13.6, 40.4, 18, 39.8], 1, T.bk);
    p.p([9.6, 31.2, 18, 29.8, 19.6, 32.4, 10.8, 33.4], T.skd);
    p.eye(13, 34.4, 2);
  }, q => {
    q.eye(13, 34.4, 2, '#d89a2a');
    q.px(9, 35, '#8a7e60');
  }, 0.94);

  redrawStage('tortitan', p => {
    const T = TS, rk = '#8a7a64', rkd = '#5e5242', rkl = '#b4a48a', gl = '#ffb040', mo = '#6a8a3e', ml = '#8ab05a', dt = '#7a5a3a';
    // cracked earth under its weight
    p.e(33, 61, 31, 2.8, dt); p.e(30, 60.2, 20, 1.2, '#9a7650');
    for (const L of [[6, 61.6, 11, 60.4, 14, 61.8], [44, 61.4, 50, 60.2, 55, 61.6], [26, 62, 30, 61]]) p.ln(L, 0.8, '#4a3220');
    for (const [x, y, r] of [[3, 57, 1.2], [60, 56, 1], [62, 59, 1.4]]) p.b(x, y, r * 1.3, r, rk);
    // far legs
    leg(p, 52.6, 42, 59.4, 5.2, T.skd, T.bk); leg(p, 30, 42, 59.4, 4.8, T.skd, T.bk);
    // the tail, ringed in bony armour, the great spiked club off the ground
    const tail = [56, 41, 59.6, 41.6, 61.6, 38.4, 61.4, 33.6];
    taper(p, tail, 6, 4, T.sk); rings(p, tail, 6, 4, 4, T.skd, 0.15, 0.85, 1);
    p.b(60.8, 29.6, 4.4, 4.2, T.sk);
    for (const a of [-2.5, -1.7, -0.9, -0.1, 0.7]) spike(p, 60.8 + Math.cos(a) * 3.8, 29.6 + Math.sin(a) * 3.6, 4, 1.4, a, T.hn);
    // the fortress shell: three squat towers of plate along the ridge, battlements on top,
    // slit windows lit from inside
    const tur = [[28.4, 19.6, 6, 4.6], [39, 15.4, 8, 5.6], [49.6, 19.2, 6, 4.6]];
    for (const [x, y, h, w] of tur) { p.p([x - w - 0.8, y + 3, x - w - 0.4, y - h - 0.8, x + w + 0.4, y - h - 0.8, x + w + 0.8, y + 3], T.gap); for (const dx of [-w, -0.9, w - 1.8]) p.r(x + dx - 0.4, y - h - 3.4, 2.8, 3, T.gap); }
    shell(p, 39, 30, 21, 19);
    for (const [x, y, h, w] of tur) {
      p.p([x - w, y + 2, x - w + 0.4, y - h, x + w - 0.4, y - h, x + w, y + 2], T.pl); p.p([x - w + 0.4, y - h, x - w * 0.3, y - h, x - w * 0.4, y + 2, x - w, y + 2], T.pll);
      for (const dx of [-w + 0.4, -0.5, w - 1.4]) p.r(x + dx, y - h - 2.6, 1.8, 2.8, T.pl);
      p.ln([x - w + 0.6, y - h * 0.3, x + w - 0.6, y - h * 0.3], 0.8, T.pld);
      p.r(x - 0.5, y - h * 0.8, 1, 2.6, gl);
    }
    // moss and a fern growing in the seams
    p.e(33, 24.4, 3.2, 1.2, mo); p.e(46.4, 25, 2.6, 1, mo); p.e(31, 23.8, 1.4, 0.7, ml);
    p.ln([43, 25, 42.4, 21, 44, 18.6], 0.8, mo); for (const [x, y] of [[42.6, 22.8], [43, 20.4]]) { p.e(x - 1.4, y, 1.3, 0.5, ml, 0.4); p.e(x + 1.2, y - 0.4, 1.3, 0.5, ml, -0.4); }
    // old amber light glowing in the seams between its plates
    p.ln([31.6, 36.6, 33, 33, 32.4, 29.6], 1, gl); p.ln([46.6, 36.4, 47.6, 32.4], 1, gl);
    // near legs: pillars of plated hide, nails like paving stones
    leg(p, 27.4, 44, 60.2, 5.8, T.sk, T.skd); leg(p, 49, 44, 60.4, 5.8, T.sk, T.skd);
    // the neck, thick as a log
    p.e(20, 36.6, 7.4, 6, T.sk, -0.4); for (const k of [0, 3]) p.ln([16 + k, 32.6 + k * 0.2, 19.6 + k, 40.6], 0.9, T.skd);
    // the bony frill at the back of the skull, then the two great bull horns
    for (const [x, y, a] of [[20.4, 28.4, -0.6], [21.4, 32.4, 0.1], [20.2, 36, 0.7]]) spike(p, x, y, 4.4, 1.5, a, T.hnd);
    taper(p, [10, 25, 7.6, 18.6, 9.6, 12.6, 14.6, 9.4, 19.4, 9.8], 4.6, 1.1, T.hnd);
    taper(p, [15, 25.6, 16, 18.6, 20.4, 13.4, 26.4, 11, 31.4, 12.4], 5.6, 1.2, T.hn); p.ln([16.6, 19.6, 20.4, 14.8, 25, 12.4], 0.9, '#ffffff');
    // the massive head, a hooked beak, eyes burning with the first age
    p.b(12.6, 31.4, 9.4, 7.6, T.sk); p.e(11, 36.4, 6.6, 2.6, T.skl);
    p.p([3.6, 28.6, 1.2, 33.4, 3.8, 37, 7.4, 33.8], T.bk); p.ln([4, 36, 10.6, 38, 17, 37.2], 1.1, T.bk);
    p.p([5.8, 25.6, 16.4, 24, 18.4, 27.2, 7, 28.4], T.skd);
    p.ci(10.2, 29.2, 2.7, '#3a2a1a'); p.glowEye(10.2, 29.2, 2.1, gl);
    // dust shaken off by its stride
    for (const [x, y, r] of [[3, 54, 1.4], [7, 52, 1], [63, 52, 1.2]]) p.ci(x, y, r, '#c8a478');
  }, q => {
    q.glow(10.2, 29.2, 2.3, '#ffb040');
    for (const [x, y] of [[28.4, 16.2], [39, 10.4], [49.6, 15.8], [32.6, 33], [47.1, 34.4]]) q.glow(x, y, 1.2, '#ffc060');
    q.px(4.6, 29.6, '#8a7e60');
  }, 0.9);

  /* ---------------- the thunder egg ---------------- */
  const GE = { rk: '#8a6e5c', rkd: '#5e4a3e', rkl: '#b09482', pit: '#6e5848', in: '#2a1e44', cr: '#b49ae8', crl: '#ece4ff', ag: '#7ad0ff', bo: '#ffe45a', ey: '#fff27a' };
  // a lumpy rock outline round (cx, cy)
  const lumpy = (cx, cy, rx, ry, seed, n = 16) => { const o = []; for (let i = 0; i < n; i++) { const a = i * Math.PI * 2 / n, k = 1 + 0.06 * Math.sin(i * 2.7 + seed) + 0.04 * Math.cos(i * 5.1 + seed); o.push(cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k); } return o; };
  // a gibber plain: red dirt scattered with polished stones
  const gibbers = (p, cx, y, w) => {
    p.e(cx, y + 1.6, w, 2.4, '#b8643a'); p.ln([cx - w * 0.7, y + 1.2, cx - w * 0.2, y + 0.8, cx + w * 0.3, y + 1.3], 1, '#d8905a');
    for (const [k, r, c] of [[-0.82, 1.5, '#6e3a26'], [-0.5, 1.1, '#8a4a2e'], [0.06, 1.3, '#6e3a26'], [0.46, 1.6, '#7a4028'], [0.84, 1.1, '#8a4a2e']]) { p.b(cx + w * k, y + 1.8, r * 1.4, r, c); }
  };
  const pits = (p, list) => { for (const [x, y, r] of list) { p.e(x, y, r, r * 0.8, GE.pit); p.e(x - r * 0.3, y - r * 0.3, r * 0.4, r * 0.3, GE.rkl); } };

  redrawStage('geodling', p => {
    const G = GE;
    gibbers(p, 32, 58.6, 25);
    // two stubby feet of rock
    p.b(26, 56, 3.4, 2.6, G.rkd); p.b(38.6, 56.2, 3.4, 2.6, G.rkd);
    // the lumpy egg of rock
    p.p(lumpy(32, 43, 14.6, 13.6, 1), G.rkd); p.p(lumpy(31.4, 42.2, 13.6, 12.6, 1), G.rk);
    p.e(27, 35, 6, 3.4, G.rkl, -0.3);
    pits(p, [[38, 35, 1.6], [23, 50, 1.4], [40, 51, 1.8], [44, 40, 1.2], [21, 37.6, 1.1]]);
    // the crack round its middle, wider at the front where it peers out
    const crack = [17.4, 44, 20, 41.6, 26, 40.4, 32, 41.2, 36, 44.6, 40, 42, 43.6, 45, 46.4, 43];
    p.ln(crack, 2.2, G.in);
    p.p([18.6, 43.6, 22, 40.2, 27.6, 39.2, 32.4, 40.4, 33.4, 43.4, 28, 46.8, 22, 46.6], G.in);
    for (const [x, y, d] of [[21, 41.8, 1], [24.6, 40.2, 1], [28.4, 39.8, 1], [31.4, 40.8, 1], [23, 46.2, -1], [27, 46.4, -1], [30.6, 45.2, -1]]) p.p([x - 0.9, y, x, y + d * 2, x + 0.9, y], G.crl);
    p.ln([36.4, 44.2, 40, 42.4, 43.6, 44.6], 0.8, G.ag);
    // eyes glowing out of the dark inside
    p.glowEye(24.4, 43.4, 1.5, G.ey); p.glowEye(29.6, 43.2, 1.4, G.ey);
    // sparks fizzing out of the crack
    bolt(p, [46.4, 42.6, 50, 39.4, 48.6, 38, 52.4, 34.6]);
    bolt(p, [17.4, 43, 13.6, 41.4, 14.6, 39.6, 10.6, 37.6]);
    for (const [x, y] of [[54, 40], [12, 45], [50, 31]]) { p.r(x - 0.5, y - 0.5, 1, 1, G.bo); }
  }, q => {
    q.glow(24.4, 43.4, 1.6, '#fff6a0'); q.glow(29.6, 43.2, 1.5, '#fff6a0');
    q.glow(41, 43.4, 1.2, '#9ae0ff');
    q.px(25, 33.6, '#d8c4b4');
  });

  redrawStage('crackerjaw', p => {
    const G = GE;
    gibbers(p, 32, 59, 27);
    for (const [x, y, a] of [[8, 59.6, -1.9], [11, 60, -1.3], [56, 59.4, -1.4]]) prism(p, x, y, 4, 1, a, G.cr, G.crl);
    // stubby rock legs
    p.b(24, 55.6, 4, 3.4, G.rkd); p.b(43, 55.8, 4, 3.4, G.rkd);
    // the lower half of the egg: the body and the lower jaw
    p.p([16, 42, 18, 49, 24, 54.4, 33, 56.4, 42, 55, 48.6, 50, 51, 43], G.rk);
    p.e(30, 51, 8, 2.6, G.rkl, -0.08); pits(p, [[40, 51, 1.6], [24, 49.4, 1.3]]);
    // the hollow of the egg: crystal-lined, a storm sparking at the back of its throat
    p.e(33.6, 42.6, 17.4, 4.8, G.cr); p.e(34.4, 42, 14.8, 3.4, G.in);
    p.ci(41.4, 41.6, 2.6, G.ag); p.ci(41.4, 41.6, 1.2, '#ffffff');
    // a row of crystal teeth along the lower jaw
    for (let i = 0; i < 7; i++) { const x = 19.4 + i * 4, y = 43.6 + Math.abs(i - 3) * 0.1; prism(p, x, y, 4.4 - (i === 6 ? 1.6 : 0), 1.2, -1.75, G.cr, G.crl); }
    // the upper half thrown open on its hinge, teeth hanging from its rim
    p.p([50, 41, 52.4, 32, 49, 23.6, 41.6, 17.8, 32, 16.4, 22.6, 18.6, 16.6, 23.4, 16, 26], G.rk);
    p.p([16, 26, 22, 30.4, 30, 35.4, 38.6, 39.4, 47, 41.6, 50, 41, 46, 36.4, 38, 31, 29.4, 26.2, 21.4, 22.6, 16.6, 23.4], G.cr);
    p.p([19.4, 26.2, 26, 30, 33, 33.8, 40, 37, 46.6, 39.6, 44.4, 36.8, 37.6, 32.6, 29.6, 28.2, 22.6, 25], G.in);
    for (let i = 0; i < 6; i++) { const x = 19.6 + i * 5, y = 27 + i * 2.4; prism(p, x, y, 4.2, 1.2, 1.15, G.cr, G.crl); }
    p.e(36, 21.4, 9, 3, G.rkl, -0.1); pits(p, [[44, 24.6, 1.6], [27, 19.6, 1.2], [48, 33, 1.3]]);
    // lightning crackling from tooth to tooth
    bolt(p, [27, 33, 25.6, 37.4, 28.4, 38, 26.4, 42.2]);
    bolt(p, [37.6, 37.4, 35.2, 39.6, 37, 40.6]);
    // eyes on top of the upper jaw like a croc's, under a rocky brow
    p.b(28.6, 17.6, 3.6, 2.8, G.rk); p.b(36.6, 16.6, 3.4, 2.6, G.rkd);
    p.ci(28, 17.4, 2, G.in); p.glowEye(28, 17.4, 1.5, G.ey);
    p.ln([25, 14.8, 31, 15.6], 1.2, G.rkd);
    for (const [x, y] of [[12, 30], [10, 38], [55, 26]]) p.r(x - 0.5, y - 0.5, 1, 1, G.bo);
  }, q => {
    q.glow(28, 17.4, 1.6, '#fff6a0'); q.glow(41.4, 41.6, 2.2, '#bfe8ff');
    q.px(33, 19, '#d8c4b4');
  }, 0.94);

  redrawStage('thundolith', p => {
    const G = GE;
    gibbers(p, 32, 59.4, 28);
    for (const L of [[10, 61.6, 14, 60.4, 18, 61.4], [44, 61.4, 50, 60.6]]) p.ln(L, 0.8, '#4a2618');
    // far arm hanging, a fist of rock
    p.ln([46, 26, 52, 34, 52.6, 42], 6, G.rkd); p.b(53, 45, 5, 4.4, G.rkd);
    for (const [x, a] of [[50.6, -1.8], [54.4, -1.4]]) prism(p, x, 41.6, 3.4, 1, a, '#8a72c0', G.cr);
    // legs like boulders
    p.p([24, 44, 30, 44, 29.6, 56, 22.6, 56], G.rkd); p.b(25.4, 57.4, 6, 2.8, G.rkd);
    p.p([34, 44, 41, 44, 42, 56, 35, 56], G.rk); p.b(39.6, 57.4, 6.4, 3, G.rk); p.e(37, 49, 2.4, 3, G.rkl);
    // crystal spires growing out of its back and shoulders
    for (const [x, y, h, a] of [[44, 20, 10, -1.1], [47.4, 25, 8, -0.7], [40, 17.6, 7, -1.5], [18, 21, 8, -2.1]]) prism(p, x, y, h, 2.2, a, G.cr, G.crl);
    // the great body: a thunder egg split open, its star blazing in the chest
    p.p(lumpy(33, 33, 15.6, 14, 3), G.rkd); p.p(lumpy(32.4, 32.4, 14.6, 13, 3), G.rk);
    p.e(27, 24, 7, 3, G.rkl, -0.25); pits(p, [[44, 40, 1.6], [20, 41, 1.3], [41, 22.6, 1.2]]);
    p.p(lumpy(31, 34, 8.6, 9, 5, 12), G.cr); p.p(lumpy(31, 34, 7, 7.6, 5, 12), G.in);
    for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + 0.2, x = 31 + Math.cos(a) * 7.2, y = 34 + Math.sin(a) * 7.8; prism(p, x, y, 2.6, 0.9, a + Math.PI, G.cr, G.crl); }
    p.star(31, 34, 5.6, G.ag); p.star(31, 34, 3.4, '#d8f4ff'); p.ci(31, 34, 1.6, '#ffffff');
    // a small hard head sunk between its shoulders, a crown of crystal
    p.b(28, 16.6, 6.6, 5.4, G.rk); p.ln([22.4, 14.2, 28, 15, 33, 13.6], 1.4, G.rkd);
    for (const [x, h, a] of [[25, 4, -1.9], [28, 5.4, -1.6], [31, 4, -1.25]]) prism(p, x, 12.6, h, 1.3, a, G.cr, G.crl);
    p.ci(24.4, 17.4, 1.9, G.in); p.glowEye(24.4, 17.4, 1.5, G.ey);
    p.ci(30, 17.2, 1.7, G.in); p.glowEye(30, 17.2, 1.3, G.ey);
    // the near arm raised, a crystal-knuckled fist crackling with lightning
    p.ln([21, 27, 13, 32, 10.6, 24], 6.4, G.rk); p.e(16, 29.6, 3, 2, G.rkl, -0.5);
    p.b(10, 20, 5.6, 5.2, G.rk); p.ln([6, 18.6, 13.6, 17.6], 0.9, G.rkd); p.ln([6.4, 21.4, 13, 21], 0.9, G.rkd);
    for (const [x, y, a] of [[6.4, 15.6, -2], [9.4, 14.6, -1.6], [12.6, 15, -1.2]]) prism(p, x, y, 3.4, 1.1, a, G.cr, G.crl);
    bolt(p, [4, 12, 1.6, 8.4, 4.6, 7.6, 2.6, 3.4]); bolt(p, [15, 12, 17.4, 8.6, 15.6, 7, 18.6, 3]);
    bolt(p, [6, 25, 2.4, 27.6, 4, 29.6, 1, 32]);
    for (const [x, y] of [[20, 6], [58, 18], [56, 52]]) p.r(x - 0.5, y - 0.5, 1, 1, G.bo);
  }, q => {
    q.glow(31, 34, 3.4, '#bfe8ff'); q.glow(24.4, 17.4, 1.6, '#fff6a0'); q.glow(30, 17.2, 1.4, '#fff6a0');
    q.px(25, 22.6, '#d8c4b4');
  }, 0.94);

  /* ---------------- the ash quoll ---------------- */
  const AQ = { fu: '#a09890', fd: '#625a54', ch: '#3e3834', pa: '#d6cfc4', ash: '#bab2a8', em: '#ff7a2a', emc: '#ffd060', ns: '#e8908a', sm: '#8e8882' };
  // an ember spot: a dark scorch ring, the glowing coal, a hot centre
  const ember = (p, x, y, r) => { p.e(x, y, r * 1.25, r * 1.05, AQ.ch); p.e(x, y, r, r * 0.82, AQ.em); p.e(x - r * 0.2, y - r * 0.2, r * 0.45, r * 0.38, AQ.emc); };
  // flakes of ash drifting up
  // a trail of soft smoke puffs, shrinking as they rise
  const puffs = (p, list) => { for (const [x, y, r, c] of list) p.ci(x, y, r, c || AQ.sm); };
  const flakes = (p, list) => { for (const [x, y, c] of list) p.r(x - 0.5, y - 0.5, 1.2, 1, c || AQ.ash); };
  // a ragged crest of ash fur along a line of points, each tuft pointing along a
  const ashTufts = (p, pts, len, a, c) => { for (let i = 0; i + 1 < pts.length; i += 2) { const x = pts[i], y = pts[i + 1], l = len * (0.8 + 0.4 * ((i / 2) % 2)); p.p([x - 1.4, y + 0.6, x + Math.cos(a) * l, y + Math.sin(a) * l, x + 1.4, y - 0.6], c); } };

  redrawStage('ashkit', p => {
    const Q = AQ;
    // a bed of ash, a charred twig and a couple of coals in it
    p.e(32, 60.4, 25, 2.6, '#7e7872'); p.e(29, 59.6, 15, 1.2, Q.ash);
    p.ln([46, 60.6, 56, 58.4, 59, 59], 1.6, '#2e2824'); p.r(51, 58.8, 1, 1, Q.em);
    for (const [x, y] of [[12, 60.4], [40, 61.2]]) { p.e(x, y, 1.4, 0.8, Q.em); p.r(x - 0.4, y - 0.6, 1, 1, Q.emc); }
    // the bushy tail curled up behind, its tip smouldering
    const tail = [42, 49, 49.6, 47.6, 54.6, 42, 55.4, 35, 52.4, 29.6];
    puffs(p, [[52.4, 21.6, 2.2, '#9a948c'], [54, 17.4, 1.8, '#aaa49c'], [53, 13.4, 1.4, '#bab4ac'], [54.6, 10.4, 1, '#cac4bc']]);
    taper(p, tail, 8, 6.4, Q.fd); taper(p, [42, 48, 49.2, 46.6, 53.6, 41.4, 54.2, 35, 51.6, 30.2], 6.2, 4.6, Q.fu);
    p.ln([44, 46.2, 50, 44.6, 53, 40], 1, Q.ash);
    p.b(52, 29.4, 3.4, 3, Q.ch); flame(p, 51.6, 27.4, 5, 2, -1.75, -0.1);
    ember(p, 52.4, 40, 1.1); ember(p, 53.6, 34.4, 0.9);
    // far legs
    p.ln([45, 50, 46.4, 58.6], 3.2, Q.fd); p.e(47, 59, 2.4, 1.2, Q.ch);
    p.ln([28, 51, 28.6, 58.6], 2.8, Q.fd); p.e(28.4, 59, 2.2, 1.1, Q.ch);
    // the body, ash grey, a pale belly, live embers for spots
    p.b(34, 47.6, 11.6, 7.4, Q.fu); p.e(31.6, 52.4, 8, 2.4, Q.pa);
    p.ln([24, 42.6, 32, 40.6, 42, 42.4], 1.4, Q.fd);
    for (const [x, y, r] of [[27.6, 45, 1.3], [33, 44, 1.5], [38.6, 45.2, 1.4], [30.6, 48.6, 1.2], [36.4, 49.2, 1.3], [42.6, 47.6, 1.1], [24.6, 48, 1]]) ember(p, x, y, r);
    // near legs, little dark paws
    p.ln([41, 51, 42, 58.6], 3.4, Q.fu); p.e(41.4, 59, 2.6, 1.3, Q.ch);
    p.ln([24, 51, 22.6, 58.6], 3.2, Q.fu); p.e(22, 59, 2.6, 1.3, Q.ch);
    // a ruff of ash crumbling off its shoulders
    ashTufts(p, [24, 41.6, 27, 40.4, 30, 40], 3.2, -2, Q.ash);
    // ears lit from inside by its embers
    p.e(25.4, 32.8, 2.8, 3.4, Q.fd, 0.3); p.e(25.4, 33.2, 1.4, 2, '#d8704a', 0.3);
    p.e(19.4, 32.2, 3.2, 3.8, Q.fu, -0.2); p.e(19.4, 32.8, 1.7, 2.3, '#ff9a6a', -0.2);
    // the head: a pointed snout, a pink nose, big dark eyes
    p.b(20.4, 39.6, 7.6, 6.6, Q.fu); p.e(18, 43.4, 5, 2.4, Q.pa);
    p.p([15, 38.4, 9, 41.8, 10, 43.8, 15.6, 44.4], Q.fu); p.p([10, 43.6, 15, 44.2, 15.2, 45.4, 11, 45], Q.pa);
    p.e(9.6, 41.6, 1.4, 1.1, Q.ns);
    p.ln([11.6, 44.4, 15.4, 45], 0.8, Q.fd);
    p.eye(17.4, 38.6, 2.4);
    ember(p, 24, 36.6, 0.7);
    flakes(p, [[30, 34], [36, 30], [44, 24], [40, 18, '#d0cac2'], [58, 26], [8, 30]]);
  }, q => {
    q.eye(17.4, 38.6, 2.4, '#6a3a1a');
    for (const [x, y] of [[33, 44], [38.6, 45.2], [27.6, 45], [52, 29]]) q.glow(x, y, 1.3, '#ffb060');
    q.tufts(34, 47.6, 11.6, 7.4, '#b8b0a6', -2.6, -0.6, 5, 1.6);
    q.px(9.2, 41.2, '#ffd0cc');
  });

  // Cinderquoll: still round like Ashkit, but grown and fierce on the way to Pyrequoll: a charcoal
  // saddle, a thick mane of ash, big live embers, glowing amber eyes and a growl. It sits up on its
  // haunches beside a smouldering stump, one front paw up on it, its tail a burning plume
  redrawStage('cinderquoll', p => {
    const Q = AQ, lg = '#2a2220', lgl = '#4a3e38';
    // ash on the ground, still hot in places
    p.e(36, 60.8, 27, 2.4, '#6e6862'); p.e(42, 60, 14, 1.1, '#9a948c');
    p.ln([48, 61.4, 52, 60.6, 56, 61.4], 0.9, Q.em);
    // the bushy tail sweeping round behind and up in a plume, burning at the tip
    puffs(p, [[57.4, 22, 1.8, '#9a948c'], [59, 18.4, 1.4, '#aaa49c'], [58, 15.4, 1, '#bab4ac']]);
    taper(p, [42, 58, 50, 58, 56, 54, 59, 46, 58.4, 37, 57, 32.6], 10.4, 6.4, Q.ch);
    taper(p, [42, 57.2, 50, 57.2, 55.4, 53.4, 58, 46, 57.4, 37.4, 56.4, 33.2], 8, 4.6, Q.fd);
    for (const [x, y, r] of [[50.4, 56, 1.3], [55.6, 50.6, 1.3], [57.6, 43.6, 1.2], [57.4, 37.6, 1.1]]) ember(p, x, y, r);
    flame(p, 56.8, 33, 10, 3.6, -1.75, -0.12);
    // the smouldering stump its front paw is up on
    p.p([6, 60, 7, 49.6, 10, 48.4, 17, 48.6, 20, 50, 21, 60], lg);
    p.e(13.4, 49.2, 7, 1.8, lgl); p.e(13.4, 49.2, 4.4, 1, '#3a2e28');
    for (const L of [[9, 53, 10.4, 56.6], [16.4, 52, 18, 55.6], [12.6, 54.4, 13.6, 58]]) p.ln(L, 0.9, Q.em);
    p.ln([10, 49.2, 12, 48.6, 16, 49], 0.8, Q.em);
    // the far front leg, straight down
    p.ln([33, 47, 33.4, 58.4], 3.2, Q.ch); p.e(33.2, 58.8, 2.4, 1.2, lg);
    // the round body sitting up: a big haunch, an upright chest, the charcoal saddle down its back
    p.b(43, 51.4, 9, 7.4, Q.fu); p.b(35.6, 43.6, 10.4, 12, Q.fu, 0.08);
    p.p([33, 32.6, 39, 33.6, 44, 38.6, 47.6, 44, 50.4, 48.4, 49, 51, 45, 47, 41.6, 41.6, 37, 37.4, 32, 35.4], Q.fd);
    p.e(29.8, 46, 5, 8.6, Q.pa, 0.12);
    for (const [x, y, r] of [[38.4, 39, 1.5], [42.6, 43.4, 1.7], [37.4, 45, 1.5], [41.6, 49.6, 1.7], [47, 51.4, 1.4], [35.4, 51, 1.2], [44.6, 55.2, 1.1], [40, 34.8, 1]]) ember(p, x, y, r);
    // the near hind foot tucked under the haunch
    p.e(39.4, 58.4, 6, 1.8, Q.fu); p.e(35.4, 59, 2.8, 1.2, Q.ch);
    for (const x of [33.2, 35.2]) p.r(x, 59.4, 1, 1, Q.pa);
    // the near front leg reaching up onto the stump, claws dug into the charcoal
    p.ln([28.4, 45, 22, 47, 16.6, 47], 4.2, Q.fu); p.e(15.4, 47.4, 3.2, 1.6, Q.ch);
    for (const x of [11.4, 13.4, 15.4]) p.ln([x, 48.2, x - 1, 49.6], 0.9, Q.pa);
    // a thick mane of ash swept back over its neck and shoulders, fluffed out at the chest
    ashTufts(p, [23, 31, 26, 28.6, 29, 27.8, 32, 28.6, 34.6, 30.4, 36.6, 33], 5.4, -1.15, Q.ash);
    ashTufts(p, [25, 30.6, 28, 29.4, 31, 29.8, 33.4, 31.4], 3.8, -0.95, Q.pa);
    ashTufts(p, [20.6, 34.6, 22.6, 37, 24.6, 39], 3.6, 2.1, Q.ash);
    // ears up, lit from inside, an ember at the tip
    p.e(25.4, 19.6, 2.8, 4, Q.ch, 0.5); p.e(20, 18.6, 3.4, 4.6, Q.fd, 0.3); p.e(20.2, 19.2, 1.8, 2.8, '#ff8a5a', 0.3);
    ember(p, 21, 14.6, 0.8);
    // the head held high and growling: a dark brow patch, a glowing throat
    p.b(19, 27, 8.8, 7.4, Q.fu); p.p([21.4, 21, 26.4, 23.6, 26, 28, 20.4, 24.4], Q.fd);
    p.e(17.4, 31.6, 4.6, 2, Q.pa);
    p.p([13.4, 24, 5.4, 27.4, 6, 29.6, 14, 29.2], Q.fu); p.e(5.6, 27.8, 1.6, 1.2, Q.ns);
    p.p([14, 29.2, 6.4, 30, 7.8, 32.4, 15, 31.6], '#5a1a14'); p.e(11.4, 31, 2.2, 0.9, '#e8502a');
    p.p([15, 31.8, 7.4, 32.6, 8.6, 34.6, 16, 34], Q.pa);
    for (const [x, y, d] of [[8, 29.6, 1], [11.8, 29.4, 1], [9.4, 32.4, -1]]) p.p([x - 0.7, y, x, y + d * 1.8, x + 0.7, y], '#ffffff');
    p.ln([11, 24.4, 17, 25], 1.4, Q.ch);
    p.ci(14.4, 26.2, 2.1, Q.ch); p.glowEye(14.4, 26.2, 1.7, '#ffb040');
    ember(p, 22, 25.4, 0.9); ember(p, 19.4, 21.8, 0.7);
    // a wisp of smoke curling from its jaws
    puffs(p, [[4.4, 25.4, 1.2, '#a8a29c'], [3.4, 23, 1, '#bab4ac'], [4.4, 20.6, 0.8, '#cac4bc']]);
    flakes(p, [[34, 20], [44, 24, '#d0cac2'], [40, 14], [50, 18], [30, 12, '#d0cac2'], [62, 30]]);
  }, q => {
    q.glow(14.4, 26.2, 1.7, '#ffc060');
    for (const [x, y] of [[42.6, 43.4], [38.4, 39], [41.6, 49.6], [37.4, 45], [56.8, 29]]) q.glow(x, y, 1.3, '#ffb060');
    q.tufts(35.6, 43.6, 10.4, 12, '#b8b0a6', 0.3, 2.6, 5, 1.6);
    q.px(5.2, 27.4, '#ffd0cc');
  }, 0.92);

  // Pyrequoll: the long, low, snarling quoll that used to be Cinderquoll, drawn full size, ash
  // streaming off its back like smoke; a ghost-blue eye and spirit fire at its tail tip for its Spirit type
  redrawStage('pyrequoll', p => {
    const Q = AQ, lg = '#2a2220', lgl = '#4a3e38';
    // ash on the ground, glowing where it is still hot
    p.e(34, 61, 30, 2.6, '#6e6862'); p.e(40, 60.2, 16, 1.1, '#9a948c');
    for (const L of [[44, 61.4, 49, 60.6, 53, 61.4], [56, 60.8, 60, 61.6]]) p.ln(L, 0.9, Q.em);
    // the ash streaming off its back like smoke
    puffs(p, [[44, 33, 3.4, '#8e8882'], [49, 29.6, 3, '#9a948c'], [53.6, 25.6, 2.6, '#a8a29c'], [37, 32, 3, '#9a948c'], [41.6, 27.6, 2.6, '#a8a29c'], [46, 23.6, 2.2, '#b4aea6'], [31, 31.6, 2.4, '#a8a29c'], [35, 26.6, 2, '#bab4ac'], [39, 22.4, 1.6, '#c4beb6'], [50.6, 20.6, 1.6, '#c4beb6']]);
    // the long spotted tail, swept up behind, its tip smoking
    const tail = [47, 44, 54, 41.6, 59.4, 36, 61, 28.6, 58.6, 22.6];
    taper(p, tail, 8, 4.8, Q.ch); taper(p, [47, 43.2, 54, 40.8, 58.6, 35.6, 60, 28.6, 57.8, 23.2], 6, 3.4, Q.fd);
    for (const [x, y, r] of [[52.6, 41, 1.1], [57.6, 37, 1], [60, 31, 0.9]]) ember(p, x, y, r);
    puffs(p, [[57, 17.6, 1.8, '#9a948c'], [58.6, 14, 1.4, '#aaa49c'], [57.6, 10.8, 1, '#bab4ac']]); flame(p, 58.4, 22.6, 7, 2.4, -1.9, -0.1, ['#5a9ae0', '#9edcff', '#eefaff']);
    // a charred log under its front paws, cracks glowing
    p.ln([2, 58.6, 22, 55.6, 30, 56.4], 5.4, lg); p.ln([3, 56.6, 21, 53.8], 1.2, lgl); p.e(2.6, 58.4, 2.2, 2.8, '#3e322c');
    for (const L of [[8, 57.6, 11, 56.4], [16, 56.8, 19.6, 55.4], [25, 56.6, 27.6, 57]]) p.ln(L, 0.9, Q.em);
    // far legs
    p.ln([49, 46, 52, 52, 51, 59], 4, Q.ch); p.e(51.6, 59.4, 3, 1.3, lg);
    p.ln([28, 46, 26, 54], 3.6, Q.ch); p.e(25.4, 54, 2.8, 1.3, lg);
    // the long, low body: charcoal back, ash flanks, a pale belly, embers for spots
    p.b(36, 43, 14.6, 8.4, Q.fu, -0.06); p.p([22, 40, 30, 35.6, 42, 35.2, 50, 38, 48, 41, 38, 39, 28, 41.6], Q.fd);
    p.e(35, 49.4, 11, 2.6, Q.pa, -0.04);
    for (const [x, y, r] of [[30, 39.6, 1.4], [36, 38.6, 1.6], [42.4, 39.4, 1.5], [47, 42.4, 1.3], [27, 44, 1.3], [33, 43.8, 1.6], [39.4, 44.6, 1.5], [45, 46.6, 1.2], [30, 48, 1.1], [36.6, 48.6, 1.2]]) ember(p, x, y, r);
    // near hind leg, braced
    p.ln([44, 46, 48, 51.6, 46.4, 58.8], 4.6, Q.fu); p.e(46, 59.4, 3.4, 1.4, Q.ch);
    for (const x of [43.4, 45.4, 47.4]) p.r(x, 59.8, 1, 1, Q.pa);
    // the ruff of ash round its neck, crumbling away into flakes
    ashTufts(p, [20, 34, 22.6, 32.4, 25.4, 31.6, 28.4, 31.8, 21, 38.6, 24, 37], 4.4, -2.1, Q.ash);
    ashTufts(p, [22, 35.6, 25, 34, 28, 33.6], 3.2, -1.7, Q.pa);
    // near front leg planted on the log, claws out
    p.ln([24, 44, 18, 49.6, 15.6, 53.4], 4.4, Q.fu); p.e(14.6, 53.6, 3.2, 1.6, Q.ch);
    for (const x of [11.4, 13.4, 15.4]) p.ln([x, 54.4, x - 1.2, 55.8], 0.9, Q.pa);
    // ears laid back
    p.e(21.6, 30, 2.6, 3.6, Q.ch, 0.7); p.e(17.4, 29.6, 3, 4, Q.fd, 0.5); p.e(17.6, 30.2, 1.5, 2.4, '#ff8a5a', 0.5);
    // the head low and snarling, jaws open on a glowing throat
    p.b(15.4, 36.4, 7.6, 6, Q.fu); p.p([18, 31, 22, 33.6, 21, 37, 16, 34], Q.fd);
    p.p([11, 33, 3.6, 36.6, 4.4, 38.4, 11.6, 37.4], Q.fu); p.e(3.8, 36.6, 1.4, 1.1, Q.ns);
    p.p([11.6, 37.4, 4.4, 38.6, 6.4, 40.8, 12.6, 39.2], '#5a1a14'); p.e(9.6, 39, 2.2, 1, '#e8502a');
    p.p([12.6, 39.4, 5.6, 41, 6.6, 43, 13, 42], Q.pa);
    for (const [x, y, d] of [[6, 38.4, 1], [10, 37.8, 1], [7.4, 40.8, -1]]) p.p([x - 0.7, y, x, y + d * 1.8, x + 0.7, y], '#ffffff');
    p.ln([9.6, 33.2, 15, 33.8], 1.3, Q.ch);
    p.ci(12.4, 35.2, 2, Q.ch); p.glowEye(12.4, 35.2, 1.6, '#9edcff');
    flakes(p, [[26, 24], [34, 20], [44, 22, '#d0cac2'], [50, 16], [38, 12, '#d0cac2'], [30, 27], [56, 12]]);
  }, q => {
    q.glow(12.4, 35.2, 1.8, '#c8f0ff'); q.glow(58.4, 18, 1.6, '#bfe8ff');
    for (const [x, y] of [[36, 38.6], [42.4, 39.4], [33, 43.8], [39.4, 44.6], [30, 39.6]]) q.glow(x, y, 1.4, '#ffb060');
    q.tufts(36, 43, 14.6, 8.4, '#b8b0a6', 0.2, 2.6, 6, 1.6);
    q.px(3.4, 36.2, '#ffd0cc');
  }, 1);
})();

