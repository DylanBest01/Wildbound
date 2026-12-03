'use strict';
/* =========================================================
   WILDBOUND — finals.js (batch 4)
   Ten tough finals redrawn with bold shapes in place of the old glow,
   sparkles and wisps, and the floating sparkles taken off the other
   finals that lost their glow in batch 1.
   Loaded after hdart3.js, so it wraps the finished ART and ART_HD.
   ========================================================= */
(() => {
  // swap in a new drawing for one stage of a family, in both the base art and the hand-detailed art
  const redrawStage = (sp, artFn, hdFn, fit, dex) => {
    const S = SPECIES[sp]; if (!S) return;
    const [fam, st] = S.art, oldA = ART[fam], oldH = ART_HD[fam];
    ART[fam] = (p, s) => s === st ? artFn(p) : oldA(p, s);
    ART_HD[fam] = (p, s) => {
      if (s !== st) return oldH ? oldH(p, s) : hdBase(p, () => ART[fam](p, s));
      hdBase(p, () => artFn(p));
      if (hdFn) hdFn(at64(p));
    };
    if (fit) ART_FIT[sp] = fit; else delete ART_FIT[sp];
    if (dex) S.dex = dex;
  };

  /* Boomeroo: a hulking boxer braced on its tail, fists bound in river stone */
  redrawStage('boomeroo', p => {
    const rd = '#b8522e', rdd = '#86361e', ch = '#f2d0aa', ab = '#d8a880', inn = '#ffd0a8', rk = '#9a8e7a', rkd = '#655c4e', rkl = '#c8bca6', wr = '#e8dcc4';
    // tail braced on the ground, the far foot, then the big near leg
    p.p([36, 46, 62, 56, 61, 62, 33, 58], rdd);
    p.e(46, 61, 8, 2.2, rdd);
    p.b(40, 50, 10, 10, rd); p.ln([36, 55, 31, 60], 5, rd);
    p.e(23, 61, 12, 2.8, rdd); p.e(19, 60.2, 6, 1.1, '#a04a2a');
    // far arm: the guard fist tucked under the chin
    p.ln([36, 28, 30, 37, 23, 35], 4.5, rdd);
    p.b(20, 34, 4.6, 4.2, rkd); p.ln([17, 32, 17, 36], 1, '#4a4238');
    // a deep, muscled chest
    p.b(32, 36, 13, 15, rd, -0.12); p.e(28, 38, 8.5, 11.5, ch, -0.12);
    p.ln([21, 31, 27, 34, 33, 31], 1.3, ab); p.ln([27, 34, 27.5, 48], 1, ab);
    p.ln([23, 39.5, 31, 39.5], 1, ab); p.ln([23.5, 44, 31, 44], 1, ab);
    // a slab of stone across the near shoulder
    p.p([28, 23, 39, 20, 45, 26, 40, 32, 31, 30], rk); p.p([29, 23, 39, 20.5, 41, 23, 31, 25.5], rkl); p.ln([36, 25, 38, 30], 1, rkd);
    // ears laid back, a small hard head and a heavy brow
    p.e(30, 7, 3.4, 6.4, rd, 0.35); p.e(30, 8, 1.7, 4.2, inn, 0.35);
    p.e(26, 6, 3.4, 6.4, rd, 0.15); p.e(26, 7, 1.7, 4.2, inn, 0.15);
    p.b(25, 16, 7.5, 7, rd); p.b(17, 19, 6, 4.4, rd); p.e(18, 21, 4, 1.8, ch);
    p.e(12, 18, 2, 1.6, '#2e2220');
    p.ln([19, 12.5, 27, 14.5], 1.8, rdd); p.eye(23, 15.5, 2.1);
    // lead arm thrown out in a jab, the fist bound in stone
    p.ln([31, 29, 22, 28.5, 14, 26.5], 5.2, rd);
    p.p([17, 23.6, 19, 29.6, 16, 30, 14.5, 24], wr);
    p.b(10, 26, 5.6, 5.2, rk); p.p([6, 22, 10, 21, 9, 24], rkl); p.ln([6, 25, 9, 24.5], 1, rkd); p.ln([6, 28, 9, 28], 1, rkd);
  }, q => {
    q.eye(23, 15.5, 2.1, '#a8681e');
    q.tufts(25, 16, 7.5, 7, '#b8522e', -2.2, -1.2, 3, 1.8);
    q.strands(40, 50, 10, 10, '#86361e', -0.5, 0.9, 5, 3);
    q.strands(32, 36, 13, 15, '#86361e', -0.9, 0.3, 4, 3);
    q.claws([[11.5, 61.2, 2.9, 1.6], [14, 61.8, 2.7, 1.4]]);
    q.ln([5, 23.4, 7.5, 21.8], 1, '#e8e0d0');
  }, 0.9, 'Boxes with its fists bound in river stone, braced on its mighty tail. Legends say one punch can split a boulder in two.');

  /* Cassowrath: a towering horn casque, a cloak of shaggy plumes and a dagger claw */
  redrawStage('cassowrath', p => {
    const bk = '#24242c', b2 = '#3a3a48', b3 = '#4a4a5c', bl = '#3a8ae0', bll = '#7ab8f0', pu = '#5a4ab0', rd = '#e03a3a', rdd = '#a82424',
      lg = '#c8a860', lgd = '#8a7040', hn = '#b88a4a', hnd = '#7a5a30', hnl = '#e0c088', cl = '#efe6d6';
    // far leg and foot
    p.ln([44, 44, 47, 53, 44, 60], 4, lgd); p.p([44, 59, 36, 61, 44, 62.5], lgd);
    // a shaggy cloak of hair-like plumes
    p.p([54, 28, 64, 40, 60, 46, 52, 44], bk);
    p.b(40, 36, 18, 13, bk);
    for (let i = 0; i < 10; i++) { const x = 24 + i * 3.4; p.p([x - 2, 42, x + 0.4, 50 + (i % 3) * 2.5, x + 2, 42], i % 2 ? b2 : bk); }
    for (let i = 0; i < 6; i++) p.ln([30 + i * 4.5, 28 + Math.abs(i - 2) * 0.8, 27 + i * 4.5, 40], 1.2, b3);
    // near leg: a thick shin, and the long dagger claw held forward
    p.ln([31, 44, 27, 53, 29, 60], 5, lg); p.ln([28, 46, 25, 53], 1, lgd);
    p.p([30, 59, 21, 60.5, 30, 62.5], lg);
    p.p([27, 57, 19, 55, 12, 57.5, 20, 60, 27, 61], cl); p.ln([14, 57.4, 25, 58.4], 0.8, '#c8bca8');
    // tall blue neck, purple nape and the red wattles
    p.p([21, 38, 19, 28, 20, 19, 27, 16, 30, 24, 33, 36], bl); p.p([27, 16.5, 29.5, 17, 33, 34, 30.5, 31, 28.5, 24], pu);
    p.p([21, 27, 21, 20, 24, 19.5, 23, 27], bll);
    p.e(22, 33, 2.4, 5, rd); p.e(26.5, 35, 2.2, 4.4, rdd);
    // head, and a towering ridged casque swept back like a helmet
    p.b(23, 15, 5.5, 4.8, bl);
    p.p([18, 13, 18.4, 6, 21, 1.5, 25, 0.8, 29, 3, 32, 8, 29, 12], hn); p.p([19, 11.5, 19.4, 6, 21.4, 2.6, 24, 2, 21.6, 7, 21, 11.5], hnl);
    p.ln([23.5, 2.6, 24.6, 11], 1, hnd); p.ln([27.4, 3.4, 27.8, 11.6], 1, hnd);
    p.p([18, 14, 7, 17, 18, 18.5], '#3a3a40'); p.ln([9, 16.7, 17, 16.5], 0.6, '#5a5a64');
    p.ln([19, 12, 25, 13.2], 1.3, '#1a3060'); p.eye(22, 14.6, 1.7);
    // a few rainforest leaves caught in the plumes
    p.e(47, 29, 2.4, 1.1, '#5a9a3a', 0.6); p.e(38, 27.5, 2.2, 1, '#6aa84a', -0.5); p.e(55, 38, 2, 1, '#4a8a32', 0.2);
  }, q => {
    q.eye(22, 14.6, 1.7, '#e0a020');
    q.strands(40, 36, 18, 13, '#3a3a48', -2.8, -0.3, 9, 4);
    q.ln([19.4, 10.5, 19.6, 6, 21.2, 3], 1, '#f4dcaa');
    q.claws([[20.5, 61.2, 3, 1.3], [36.5, 61.4, 3, 1.2]], '#3a3020');
    q.scales(28, 53, 2, 5, 6, '#e0c888', '#8a7040');
  }, 0.96, 'A towering horn casque, a cloak of shaggy plumes and a dagger claw that can fell a tree. Nothing in the rainforest blocks its path.');

  /* Echidrill: two rows of quills, steel under cream, and a spinning drill of a snout */
  redrawStage('echidrill', p => {
    const bo = '#5e4430', bd = '#3e2c1e', sp = '#ecdcb4', st = '#3a2a20', mt = '#a8aab8', md = '#6e7080', ml = '#dcdeea', dt = '#7a5a3a';
    const spines = (cx, cy, rx, ry, n, len, a0, a1, base, tip, w) => {
      for (let i = 0; i < n; i++) {
        const a = Math.PI * (a0 + (a1 - a0) * i / (n - 1));
        const bx = cx + Math.cos(a) * rx * 0.75, by = cy + Math.sin(a) * ry * 0.75;
        const tx = cx + Math.cos(a) * (rx + len), ty = cy + Math.sin(a) * (ry + len);
        const nx = -Math.sin(a) * w, ny = Math.cos(a) * w, mx = lerp(bx, tx, 0.7), my = lerp(by, ty, 0.7);
        p.p([bx - nx, by - ny, tx, ty, bx + nx, by + ny], base);
        p.p([mx - nx * 0.4, my - ny * 0.4, tx, ty, mx + nx * 0.4, my + ny * 0.4], tip);
      }
    };
    // back foot, then the long cream quills over a row of shorter steel ones
    p.b(50, 57, 6, 4.5, bd); p.p([46, 60, 43, 63, 48, 62], sp);
    spines(37, 46, 16, 12, 15, 11, 1.08, 1.98, sp, st, 2.8);
    spines(37, 46, 15, 11, 11, 6, 1.12, 1.94, md, ml, 2.4);
    p.b(37, 47, 17, 12, bo); p.e(36, 55, 13, 3.5, bd);
    // the drill: a steel cone with spiral grooves, spinning out of the snout
    p.p([21, 41, 1, 47.5, 21, 54], mt); p.p([21, 41, 1, 47.5, 21, 45], ml);
    for (let k = 0; k < 5; k++) { const x = 4 + k * 3.4; p.ln([x, 47.5 - (x - 1) * 0.29, x + 2.6, 47.5 + (x + 1.6) * 0.29], 1, md); }
    p.e(21, 47.5, 2.2, 6.6, md); p.e(20.4, 46.5, 1.1, 5, ml);
    // head with a heavy brow, and big digging claws flung forward
    p.b(26, 46, 7, 6.5, bo); p.ln([22, 42, 29, 43.5], 1.3, bd); p.eye(25, 44.5, 1.8);
    p.b(25, 56, 5, 4.5, bo);
    p.p([22, 56, 15, 59, 21, 60], sp); p.p([23, 58, 17, 62.5, 23, 61], sp); p.p([26, 59, 22, 63, 27, 61], sp);
    // grit spraying off the drill tip
    p.b(4, 56, 2.2, 1.7, dt); p.b(9, 59.5, 1.6, 1.3, '#6a4a2e'); p.b(2.5, 40, 1.5, 1.2, dt); p.r(6, 37, 1, 1, dt); p.r(1, 52, 1, 1, dt);
  }, q => {
    q.eye(25, 44.5, 1.8, '#d08a2a');
    q.strands(37, 47, 17, 12, '#3e2c1e', -0.2, 1.2, 5, 2.6);
    q.ln([4, 46.6, 19, 41.9], 1, '#f4f6ff'); q.px(20, 43, '#ffffff');
  }, 0.96, 'Its snout has hardened into a spinning drill and its quills into steel. It bores through solid rock in search of ant nests.');

  /* Pyrobeard: rearing, jaws open, its beard flared into a fan of black spikes with red-hot roots */
  redrawStage('pyrobeard', p => {
    const sk = '#c8a060', sd = '#8a6a3a', be = '#ecd8a8', bd = '#4a3a2a', bo = '#b8783a', ob = '#2e1c18', fo = '#f87a30', lava = '#ff9a40';
    const spike = (x, y, h, c) => p.p([x - 1.8, y, x, y - h, x + 1.8, y], c);
    // long tail with a spiked ridge, back legs planted
    p.p([42, 46, 63, 52, 63, 56, 42, 55], sd);
    for (let x = 47; x <= 59; x += 4) spike(x, 49 + (x - 47) * 0.28, 3, bd);
    p.b(48, 56, 5, 5, sd); p.p([44, 60, 40, 62, 46, 62], bd);
    // a row of tall spikes along the spine, hot at the tips
    for (let i = 0; i < 7; i++) {
      const x = 24 + i * 3.8, y = 36 + (x - 28.5) * 0.31, h = 7.5 - i * 0.45;
      spike(x, y, h, bd); p.p([x - 0.7, y - h * 0.62, x, y - h, x + 0.7, y - h * 0.62], lava);
    }
    // the body rearing up at the front
    p.b(36, 44, 16, 9, bo, 0.3); p.e(32, 50, 11, 3, be, 0.3);
    p.ln([25, 40, 31, 45, 37, 41, 43, 46, 48, 43], 1.3, lava);
    p.ln([22, 44, 18, 53, 20, 60], 4, sk); p.p([20, 59, 14, 61, 21, 62], bd);
    // the beard flared into a fan of black spikes with orange roots
    for (let i = 0; i < 9; i++) {
      const a = 1.25 + i * 0.27, r = i % 2 ? 11 : 14, cx = 19, cy = 35, ca = Math.cos(a), sa = Math.sin(a);
      p.p([cx + Math.cos(a - 0.2) * 4, cy + Math.sin(a - 0.2) * 4, cx + ca * r, cy + sa * r, cx + Math.cos(a + 0.2) * 4, cy + Math.sin(a + 0.2) * 4], ob);
      p.p([cx + Math.cos(a - 0.12) * 4, cy + Math.sin(a - 0.12) * 4, cx + ca * r * 0.62, cy + sa * r * 0.62, cx + Math.cos(a + 0.12) * 4, cy + Math.sin(a + 0.12) * 4], fo);
    }
    p.e(19, 35, 5.4, 4.6, '#c84a1e'); p.e(18.5, 34.5, 3.6, 3, lava);
    // head held high with its jaws open, and a crest of short spikes
    spike(14, 24, 3, bd); spike(18, 23.4, 3.6, bd); spike(22, 24.4, 3, bd);
    p.b(17, 29, 8.5, 6.2, sk, -0.2);
    p.p([10, 29, 2, 30, 9, 31.5], sk); p.p([3, 30.6, 12, 31.4, 11, 34.5, 5, 33], '#a83a22'); p.p([4, 33, 12, 34, 11, 36, 5, 35], sk);
    p.r(5, 30.6, 1, 1, '#fff0d8'); p.r(8, 33.6, 1, 1, '#fff0d8');
    p.ln([12, 25, 19, 26.4], 1.4, bd); p.eye(16, 27.4, 1.9);
  }, q => {
    q.eye(16, 27.4, 1.9, '#f0a020', true);
    q.scales(36, 44, 14, 7, 30, '#d89a5a', '#6a4420'); q.scales(17, 29, 7, 5, 8, '#e0c080', '#8a6a3a');
    q.claws([[14.5, 61.2, 3, 1.3], [40.5, 61.4, 3, 1.2]], '#2a1a10');
  }, 0.96, 'When angered it flares its beard into a fan of black spikes, red-hot at the roots. The ground smoulders wherever it stands.');

  /* Octavenom: arms reared up and spread wide, every ring flashing a warning */
  redrawStage('octavenom', p => {
    const bd = '#e8c870', bdd = '#b8984a', bl = '#d8b860', rg = '#3a6af0', rk = '#1e1e3a';
    const ringAt = (x, y, r) => { p.ring(x, y, r + 0.7, 1, rk); p.ring(x, y, r, 1.2, rg); };
    // arms spread over the sea floor, tips curled
    for (const A of [[25, 43, 14, 53, 6, 58, 2, 54, 4, 51], [29, 44, 24, 56, 18, 62], [37, 44, 41, 56, 47, 62], [41, 43, 52, 53, 60, 58, 63, 54, 61, 51]]) p.ln(A, 3.4, bdd);
    // two arms reared up high and curling
    p.ln([24, 38, 14, 31, 9, 21, 10, 15, 13, 12.5, 16, 14, 15.5, 17], 3.4, bdd);
    p.ln([42, 38, 52, 31, 57, 21, 56, 15, 53, 12.5, 50, 14, 50.5, 17], 3.4, bdd);
    for (const [x, y] of [[14, 53], [6, 58], [24, 55], [41, 55], [52, 53], [60, 58], [13, 29], [9.5, 22], [53, 29], [56.5, 22]]) ringAt(x, y, 1.2);
    // a tall mantle covered in warning rings
    p.b(33, 25, 13, 14, bd);
    p.e(33, 39, 12, 6.5, bl);
    for (const [x, y] of [[27, 19], [35, 14], [40, 22], [31, 27], [24, 28], [39, 31], [33, 20.5]]) ringAt(x, y, 2);
    // bulging eyes with flat, sideways pupils under a furious brow
    p.b(26, 38, 4.4, 4, bd); p.b(40, 38, 4.4, 4, bd);
    p.e(26, 38.5, 2.6, 2.1, '#f4ecc8'); p.e(40, 38.5, 2.6, 2.1, '#f4ecc8');
    p.e(26, 38.8, 2, 0.75, '#140e12'); p.e(40, 38.8, 2, 0.75, '#140e12');
    p.ln([21.5, 34, 29.5, 36.2], 1.8, bdd); p.ln([44.5, 34, 36.5, 36.2], 1.8, bdd);
    p.e(47, 41, 1.8, 2.8, bdd, 0.4);
  }, q => {
    q.px(24.6, 37.4, '#ffffff'); q.px(38.6, 37.4, '#ffffff');
    q.scales(33, 24, 11, 12, 22, '#f8e0a0', '#b8984a');
    for (const [x, y] of [[12, 33], [9.5, 25], [10.5, 16], [54, 33], [56.5, 25], [55.5, 16], [19, 50], [47, 50]]) q.px(x, y, '#f8ecc0');
  }, null, 'Rears its arms and flashes dozens of blue rings as a warning. Anything that ignores the warning soon regrets it.');

  /* Mandibull: reared up on its hind legs, long toothed jaws opened wide and the sting curled under */
  redrawStage('mandibull', p => {
    const ab = '#2a2030', ab2 = '#4a3a50', th = '#c83a2a', hd = '#d84a2a', hdl = '#f07a4a', mj = '#e8c040', mjd = '#a88420', lg = '#3a2a2a', vn = '#a8f060';
    // abdomen low at the back, its sting curled under and dripping
    p.ln([57, 51, 61, 57, 57, 61.5], 1.8, mjd); p.e(56, 62, 1.2, 1.5, vn);
    p.b(49, 45, 11, 10, ab); for (const k of [0, 1, 2]) p.ln([41 + k * 5, 37 + k, 44 + k * 5, 46, 42 + k * 5, 54 - k], 1, ab2);
    // the planted legs
    p.ln([36, 44, 44, 52, 48, 61], 2.4, lg); p.ln([34, 45, 35, 53, 31, 61], 2.4, lg); p.ln([32, 44, 24, 51, 21, 61], 2.4, lg);
    p.e(40, 43, 2.6, 2.2, th);
    // the thorax angled up, armoured with a spiked ridge
    p.b(33, 37, 6.5, 8.5, th, 0.5);
    p.p([31, 31, 33, 26, 35.5, 31], th); p.p([36, 33, 40, 29.5, 39.5, 35], th);
    // the big head and its long toothed mandibles opened wide
    p.ln([21, 18, 17, 9, 9, 7], 1.4, lg); p.ln([25, 17, 26, 8, 19, 3], 1.4, lg);
    p.b(21, 25, 9, 8.5, hd); p.e(19, 20.5, 4.5, 2.2, hdl, -0.3);
    p.p([14, 21, 2, 13, 3, 17, 14, 25.5], mj); p.p([14, 29, 2, 37, 4, 40, 15, 32], mj);
    for (const x of [5, 8.5, 12]) {
      const u = 17 + (x - 3) * 0.77, v = 29 + (14 - x) * 0.667;
      p.p([x - 1, u, x, u + 2.4, x + 1, u + 0.8], mjd); p.p([x - 1, v, x, v - 2.4, x + 1, v - 0.8], mjd);
    }
    p.e(19, 23, 2.6, 3, '#1a1214'); p.r(18, 21, 1, 1, '#ffffff'); p.r(20, 24.5, 1, 1, '#8a6a6a');
    p.ln([15, 19.5, 23, 21.5], 1.4, '#8a2a1a');
    // a front leg reaching out under the jaws
    p.ln([29, 36, 22, 43, 13, 45], 2.4, lg);
  }, q => {
    q.px(17.6, 21.4, '#ffffff'); q.px(20.4, 24, '#6a4a4a'); q.px(18.4, 25.4, '#6a4a4a');
    q.strands(49, 45, 11, 10, '#5a4a60', -1.5, 0.5, 6, 2.4);
    q.ln([4, 15, 13, 21.6], 1, '#fff0a0'); q.ln([4, 38.4, 13, 31], 1, '#fff0a0');
    q.claws([[48, 61, 1.6, 1.2], [31, 61, 1.6, 1.2], [21, 61, 1.6, 1.2]], '#1a1214');
  }, 0.9, 'Rears up and snaps its long toothed jaws before it charges. A single sting from its tail can bring down a bull.');

  /* Aquilarch: wings mantled wide with fingered tips, golden hackles flared, talons locked on a rock */
  redrawStage('aquilarch', p => {
    const wf = '#3a2418', wn = '#4a3020', cv = '#6a4630', dk = '#5a3a24', ch = '#7a5638', gd = '#e8b050', gdl = '#f8d890', bk = '#f0d060', ft = '#e8c040', tl = '#1a1410', rk = '#7a7060', rkl = '#a09888';
    const wing = (m, col) => {
      const X = x => m ? 66 - x : x;
      p.p([X(30), 38, X(22), 26, X(14), 14, X(8), 9, X(3), 16, X(4), 26, X(10), 36, X(19), 44, X(27), 47], col);
      for (const [a, b, c, d] of [[13, 12, 11, 2], [10, 11, 6, 3], [7, 12, 2, 7], [5, 16, 0.5, 13]]) p.ln([X(a), b, X(c), d], 2.4, col);
      p.ln([X(27), 36, X(19), 25, X(12), 16], 1.2, cv); p.ln([X(24), 42, X(14), 33, X(7), 24], 1.2, cv);
    };
    wing(true, wf); wing(false, wn);
    // the rock it grips, and its wedge tail hanging over it
    p.b(33, 60, 15, 3.6, rk); p.e(30, 57.6, 9, 1.1, rkl);
    p.p([27, 48, 39, 48, 43, 58, 33, 63, 23, 58], wf); p.ln([33, 50, 33, 61], 1, cv);
    p.b(33, 42, 10, 12, dk); p.e(31, 45, 6, 8, ch);
    for (const [x, y] of [[29, 41], [33, 44], [28, 47], [32, 50], [35, 39]]) p.ln([x - 1.4, y - 1, x, y, x + 1.4, y - 1], 1, '#a07a50');
    // shaggy feathered legs and huge yellow talons
    p.b(28, 53, 4.2, 4.4, dk); p.b(38, 53, 4.2, 4.4, dk);
    p.r(25, 56, 5, 2.4, ft); p.r(36, 56, 5, 2.4, ft);
    for (const x of [24, 27, 30, 35, 38, 41]) p.p([x, 57.6, x + 1.8, 57.6, x + 0.6, 61], tl);
    // golden hackles flared on the nape
    p.p([31, 20, 41, 18, 46, 24, 42, 31, 35, 30], gd);
    p.p([38, 19, 45, 16, 43, 22], gd); p.p([42, 23, 48, 25, 43, 27], gd); p.p([40, 28, 45, 32, 39, 31], gd);
    p.ln([36, 22, 42, 21], 1, gdl);
    // head, heavy brow and a hooked beak
    p.b(30, 25, 7, 6, cv);
    p.p([24, 22, 17, 26, 18, 31, 21, 29, 25, 30], bk); p.p([17, 26, 16, 30.5, 18, 31], '#3a3a3a'); p.e(24, 24.5, 2, 1.5, ft);
    p.p([23, 20, 33, 20, 32, 23, 25, 23.5], wf); p.eye(28, 24.6, 1.8);
  }, q => {
    q.eye(28, 24.6, 1.8, '#c8781e');
    q.feathers(33, 42, 9, 11, '#3e2818', 3.2, 2.6);
    q.tufts(28, 53, 4.2, 4.4, '#5a3a24', 1.6, 3, 3, 1.6); q.tufts(38, 53, 4.2, 4.4, '#5a3a24', 0.2, 1.6, 3, 1.6);
    q.ln([19, 26.6, 22.6, 24.6], 1, '#fff0a0');
  }, 0.88, 'Its wings span the width of a gorge and its talons can crack rock. It rules the sky over the high ranges.');

  /* Funnelord: reared up at the mouth of its silk funnel, fangs bared and dripping */
  redrawStage('funnelord', p => {
    const lg = '#1a1a26', lgl = '#3a3e5a', bo = '#242a58', bo2 = '#2a3262', sh = '#7a8ac8', fg = '#0c0c10', vn = '#c0ff60', sk = '#d8dcd0', skd = '#b8c0b0';
    // the silk funnel of its burrow behind it
    p.p([40, 62, 47, 46, 58, 39, 64, 41, 64, 62], sk);
    for (const [a, b] of [[48, 48], [53, 44], [58, 42]]) p.ln([a, b, a + 4, 62], 0.8, skd);
    p.ln([44, 54, 64, 50], 0.8, skd);
    // abdomen and the four planted back legs
    p.b(46, 47, 10, 8.5, bo);
    for (const L of [[40, 48, 48, 55, 53, 62], [38, 50, 41, 57, 39, 62], [34, 49, 29, 56, 24, 62], [36, 50, 34, 57, 31, 62]]) p.ln(L, 2.8, lg);
    // reared up: the front legs lifted high
    p.ln([27, 33, 19, 21, 22, 9], 2.8, lg); p.ln([31, 32, 30, 18, 36, 7], 2.8, lg);
    p.ln([20, 21, 19, 19], 1, lgl); p.ln([30, 18, 30.5, 16], 1, lgl);
    p.b(30, 39, 9, 7.5, bo2, -0.6); p.e(27, 34, 4.4, 1.8, sh, -0.6);
    p.ln([23, 40, 17, 35, 13, 37], 2.2, lg); p.ln([24, 42, 18, 40, 14, 43], 2.2, lg);
    // heavy fang bases and long, dripping fangs
    p.b(21, 44, 4.4, 5, '#1e2448'); p.b(26.5, 45, 4, 4.6, '#1e2448');
    p.p([18.5, 47, 16, 57, 21.5, 48.5], fg); p.p([24, 48, 22, 58, 27, 49], fg);
    p.e(16, 58.6, 1.2, 1.7, vn); p.e(22, 59.6, 1.2, 1.7, vn);
    for (const [x, y] of [[23, 35.5], [25.5, 34.2], [28, 33.4], [24.4, 37.6]]) { p.ci(x, y, 1, '#0a0a10'); p.r(x - 0.6, y - 0.8, 1, 1, '#d0d8ff'); }
  }, q => {
    q.ln([24.4, 34.6, 30, 31.4], 1, '#a8b8f0');
    q.strands(46, 47, 10, 8.5, '#3a4070', -2, 0.6, 6, 2.4);
    q.ln([18.6, 48.4, 16.8, 55], 1, '#3a3a50'); q.ln([24.2, 49.4, 22.6, 56], 1, '#3a3a50');
    q.px(15.6, 58, '#f0ffd0'); q.px(21.6, 59, '#f0ffd0');
  }, 0.96, 'Rears up at the mouth of its silk funnel and bares fangs that drip with venom. Even the bravest ranger takes a step back.');

  /* Citadclaw: a fortress of a crab, tower and battlements on its shell, crusher claw raised */
  redrawStage('citadclaw', p => {
    const sh = '#3a5a5a', shl = '#4e7272', st = '#4a6a6a', stl = '#6a8a88', dk = '#1e3436', tp = '#e8a040', tk = '#1e1e1e', bn = '#d8d4c8';
    p.e(34, 61, 28, 2.5, '#6a5a40');
    // walking legs braced in the mud
    for (const L of [[44, 50, 54, 55, 60, 62], [48, 48, 58, 51, 63, 58], [40, 51, 46, 57, 50, 62]]) p.ln(L, 2.2, dk);
    // a stone tower and battlements raised out of the shell
    p.r(34, 20, 8, 14, st); for (const x of [34, 37, 40]) p.r(x, 17, 2, 3, st); p.r(37, 24, 1.5, 4, dk); p.r(35, 20, 1, 13, stl);
    for (const x of [44, 51]) { p.r(x, 28, 5, 8, st); p.r(x, 26, 2, 2, st); p.r(x + 3, 26, 2, 2, st); p.r(x, 28, 1, 7, stl); }
    // the broad shell, toothed along its front edge and crusted with barnacles
    p.b(38, 44, 19, 11, sh); p.e(38, 39, 13, 3.5, shl);
    for (let i = 0; i < 4; i++) p.p([20 + i * 3, 38 - i * 1.4, 21.5 + i * 3, 34.5 - i * 1.4, 23 + i * 3, 38.2 - i * 1.4], sh);
    for (const [x, y, r] of [[48, 40, 1.6], [52, 45, 1.3], [44, 47, 1.2], [55, 41, 1]]) { p.ci(x, y, r, bn); p.ci(x, y + 0.2, r * 0.45, dk); }
    p.ln([24, 50, 38, 54, 52, 50], 1, dk);
    // eyes up on stalks
    p.ln([23, 38, 22, 31], 1.3, dk); p.ln([28, 37, 28, 30], 1.3, dk); p.eye(22, 30, 1.6); p.eye(28, 29.4, 1.6);
    // the small claw low at the front
    p.ln([22, 50, 15, 53], 3, sh); p.e(12, 53, 5, 3.5, sh, 0.3); p.p([8, 51, 2, 49, 7, 53.5], tp); p.p([8, 55, 2, 57, 7, 55.5], tp);
    // the huge crusher claw raised like a siege hammer
    p.ln([24, 44, 17, 38, 14, 32], 5, sh);
    p.p([6, 19, 1.5, 7, 3, 3, 7.5, 8, 11, 16], tp); p.p([13, 15, 11, 4, 13, 1, 18, 6, 19.5, 15], tp);
    p.p([2, 6, 3, 3, 5, 5.4], tk); p.p([11.4, 4, 13, 1, 14.8, 3.2], tk);
    for (const [x, y] of [[8.4, 10.6], [9.6, 13.4], [11.9, 8], [12.4, 11.4]]) p.ci(x, y, 0.9, '#c87a2a');
    p.b(14, 23, 8, 10, sh, -0.35); p.e(11, 19, 3.4, 4.6, shl, -0.35);
  }, q => {
    q.eye(22, 30, 1.6, '#c8a040'); q.eye(28, 29.4, 1.6, '#c8a040');
    q.scales(38, 46, 16, 7, 24, '#5a7a7a', '#1e3436');
    q.ln([34, 24.4, 42, 24.4], 1, '#3a5656'); q.ln([34, 29, 42, 29], 1, '#3a5656'); q.ln([44, 31.6, 56, 31.6], 1, '#3a5656');
    q.ln([4.4, 15, 2, 7], 1, '#ffd890'); q.ln([16.6, 12, 15.4, 5], 1, '#ffd890');
  }, 0.93, 'Its shell has grown into a little fortress, battlements and all. Its crusher claw can snap a mangrove root clean through.');

  /* Tidemane: a great bull rearing out of a breaking wave, shaggy mane up, roaring */
  redrawStage('tidemane', p => {
    const bo = '#6a6070', bol = '#7a7080', be = '#a89a90', fl = '#4a4a5a', mn = '#b4a898', mnd = '#857a6e', wv = '#4aa0d8', wvl = '#7ac8f0', fm = '#e8f8ff';
    // a breaking wave curling up behind it
    p.p([30, 62, 40, 57, 50, 55, 56, 46, 64, 42, 64, 62], wv);
    p.p([50, 55, 55, 44, 62, 38, 64, 40, 60, 46, 56, 52], wvl);
    p.ln([54, 46, 58, 41, 63, 39], 1.6, fm); p.ln([36, 59, 46, 56], 1.2, fm);
    // body reared up, hind flippers splayed
    p.p([44, 52, 60, 50, 62, 57, 44, 58], fl);
    p.b(38, 46, 14, 11, bo); p.e(31, 51, 9, 5.5, be);
    p.p([30, 50, 17, 59, 26, 62, 35, 55], fl);
    // the great shaggy mane over the neck and shoulders
    for (let i = 0; i < 9; i++) {
      const a = -1.9 + i * 0.36, r = i % 2 ? 12 : 15, cx = 29, cy = 32;
      p.p([cx + Math.cos(a - 0.22) * 6, cy + Math.sin(a - 0.22) * 6, cx + Math.cos(a) * r, cy + Math.sin(a) * r, cx + Math.cos(a + 0.22) * 6, cy + Math.sin(a + 0.22) * 6], i % 2 ? mn : mnd);
    }
    p.b(28, 33, 10, 10, mn); p.ln([22, 30, 28, 36, 26, 41], 1, mnd); p.ln([31, 27, 34, 34, 33, 40], 1, mnd);
    // head thrown back in a roar
    p.b(19, 22, 8, 7, bol);
    p.e(12, 23, 5.5, 3, bol, -0.15); p.p([7, 25, 15, 25.6, 14, 30, 8, 29], '#8a3a3a'); p.e(12, 30.5, 4.6, 1.8, bol, 0.1);
    p.r(8, 25.4, 1, 1, '#ffffff'); p.r(10, 28.6, 1, 1, '#ffffff');
    p.ci(7.4, 21.6, 1.2, '#1a1a24'); p.ln([10, 24, 5, 23.4], 0.6, '#3a3440'); p.ln([10, 25, 5.5, 26], 0.6, '#3a3440');
    p.ln([16, 17, 22, 18.4], 1.4, '#3a3440'); p.eye(19, 19.6, 1.8);
  }, q => {
    q.eye(19, 19.6, 1.8, '#3a3040');
    q.strands(28, 33, 10, 10, '#857a6e', -2, 1, 8, 3.4);
    q.tufts(28, 33, 10, 10, '#b4a898', -2.4, -0.4, 5, 2.2);
    q.px(9, 23.6, '#2a2430'); q.px(10.4, 24.4, '#2a2430');
  }, 0.95, 'A great bull with a shaggy mane that rides in on the breaking waves. Its roar carries right across the bay.');

  // the batch 1 Crocodread redraw has no glow, so its entry shouldn't promise one
  if (SPECIES.crocodread) SPECIES.crocodread.dex = 'An ancient giant that rears out of the river with its jaws wide open. Rivers are said to change course to make way for it.';

  /* ---- the other 24 finals that lost their glow, redrawn the same way ---- */
  // walk a polyline at even steps: fn(x, y, tx, ty) with the unit tangent
  const along = (pts, step, fn) => {
    for (let i = 0; i + 3 < pts.length; i += 2) {
      const x0 = pts[i], y0 = pts[i + 1], dx = pts[i + 2] - x0, dy = pts[i + 3] - y0, L = Math.hypot(dx, dy);
      for (let t = step / 2; t < L; t += step) fn(x0 + dx * t / L, y0 + dy * t / L, dx / L, dy / L);
    }
  };
  // a thorn or spike: base centred on (x, y), half-width w, tip h away in direction a (up by default)
  const thorn = (p, x, y, h, w, c, a = -Math.PI / 2) => {
    const ca = Math.cos(a), sa = Math.sin(a);
    p.p([x - sa * w, y + ca * w, x + ca * h, y + sa * h, x + sa * w, y - ca * w], c);
  };

  /* Grinokka: up on its hind legs with both paws thrown up in a cheer and the widest grin on the island */
  redrawStage('grinokka', p => {
    const fu = '#a98260', fd = '#7a5a40', lt = '#dcc0a0', no = '#2a2020', inn = '#c8957a', sm = '#5a3424', lf = '#6aa040';
    p.p([42, 52, 57, 57, 57, 61, 42, 59], fd);
    p.e(25, 61, 7, 2.4, fd); p.e(42, 61, 7, 2.4, fd);
    p.ln([42, 36, 50, 26, 52, 15], 4.5, fd); p.b(52, 13, 3.2, 3, fd);
    p.b(34, 46, 14, 15, fu); p.e(31, 49, 8.5, 11, lt);
    p.b(28, 58, 6, 4, fu); p.b(41, 58, 6, 4, fu);
    p.b(24, 14, 4, 4.6, fu); p.e(24, 14.6, 2, 2.6, inn); p.b(39, 13, 4, 4.6, fu); p.e(39, 13.6, 2, 2.6, inn);
    p.b(32, 25, 11, 10, fu); p.e(24, 30, 6.5, 4.6, lt); p.e(39, 29, 4, 3, '#e0a890');
    p.e(19, 27, 2.2, 1.8, no);
    p.p([18, 31, 30, 31.5, 27.5, 36, 21.5, 36], sm); p.r(19.5, 31.2, 8, 1.3, '#ffffff'); p.e(24.5, 34.6, 2.6, 1.1, '#e06a6a');
    p.eye(26, 22.5, 1.9); p.eye(35, 22, 1.9);
    p.ln([24, 34, 16, 25, 13, 15], 4.8, fu); p.b(13, 13, 3.4, 3.2, fu);
    p.e(10, 8, 3, 1.3, lf, -0.9); p.e(14, 7, 2.6, 1.2, '#8ac050', -0.3); p.ln([12, 12, 10, 8.5], 0.8, '#4a7a2a');
  }, q => {
    q.eye(26, 22.5, 1.9, '#4a2e1e'); q.eye(35, 22, 1.9, '#4a2e1e');
    q.tufts(32, 25, 11, 10, '#a98260', -2.4, -0.7, 5, 1.8);
    q.strands(34, 46, 14, 15, '#7a5a40', -0.6, 0.8, 5, 3);
  }, null, 'Throws both paws in the air and flashes the widest grin on the island. Its good mood is catching, and whole families of Wildlings follow it about.');

  /* Canebrute: a hulking warty toad, poison glands swollen and dripping */
  redrawStage('canebrute', p => {
    const sk = '#8c7c48', sd = '#665830', wt = '#6a5a30', wl = '#b0a060', gl = '#c8b040', be = '#e4d4a4', tx = '#a6d23e';
    p.b(49, 52, 11, 9, sd); p.e(47, 60.5, 10, 2.5, sd);
    p.b(36, 42, 21, 16, sk); p.e(30, 52, 14, 6, be);
    for (const [x, y, r] of [[40, 32, 2.4], [48, 36, 2.2], [53, 43, 2], [44, 44, 2.4], [36, 40, 2], [50, 50, 1.8], [30, 44, 1.8], [42, 28, 1.6]]) { p.ci(x, y, r, wt); p.ci(x - r * 0.3, y - r * 0.3, r * 0.4, wl); }
    p.e(31, 30, 8, 4.4, gl, -0.15); for (const [x, y] of [[27, 30], [30, 29], [33, 30], [36, 29]]) p.ci(x, y, 0.8, sd);
    p.e(27, 36, 1.1, 1.8, tx); p.e(35.5, 35.5, 1, 1.6, tx);
    p.b(17, 40, 12, 10, sk); p.ln([4, 45, 22, 48.5], 1.4, sd);
    p.p([9, 31, 22, 29, 25, 33, 12, 35], sd);
    p.b(15, 34, 4.6, 4.2, sk); p.ci(15, 34.6, 2.6, '#d8a830'); p.e(15, 34.8, 2.2, 0.7, '#1a1410');
    p.b(19, 53, 5.5, 7, sk); p.e(15, 60.5, 7, 2.2, sd); p.ln([10, 60, 8, 62], 1.2, sd); p.ln([14, 61, 13, 63], 1.2, sd);
  }, q => {
    q.px(13.6, 33.4, '#ffffff');
    q.scales(36, 42, 18, 12, 40, '#a89858', '#4a3e20');
    q.ln([5, 44.6, 12, 46], 1, '#4a3e20');
  }, null, 'A hulking toad with poison glands as big as fists. Anything that bites it learns its lesson fast, and it will eat almost anything that fits in its mouth.');

  /* Thornmoloch: armoured in big conical thorns, with the thorny devil's spiky false head on its neck */
  redrawStage('thornmoloch', p => {
    const sk = '#d89a50', sd = '#9a5a2a', lt = '#f2cc90', sp = '#b86a30', dk = '#6a3a1e', rd = '#a8482a';
    p.ln([46, 48, 55, 45, 60, 37, 58, 28], 4.2, sd);
    for (const [x, y, a] of [[53, 44, -1.9], [58, 39, -1.2], [60, 32, -0.6], [56, 46, 0.6]]) thorn(p, x, y, 4, 1.4, sp, a);
    p.b(24, 56, 4.5, 5.5, sd); p.b(45, 56, 4.5, 5.5, sd);
    for (const [x, y, h] of [[22, 37, 7], [28, 34, 8], [34, 33, 8.5], [40, 34, 8], [46, 37, 7], [50, 41, 6]]) { thorn(p, x, y, h, 2.6, sp); thorn(p, x, y - h * 0.55, h * 0.45, 1.1, dk); }
    p.b(35, 45, 17, 11, sk);
    p.p([24, 40, 30, 38, 34, 44, 28, 46], rd); p.p([38, 39, 46, 41, 46, 47, 40, 46], rd); p.e(35, 50, 4, 2, dk);
    p.ln([20, 41, 30, 37.6, 40, 37.6, 50, 42], 1.6, lt);
    for (const [x, y] of [[26, 49], [33, 47], [41, 50], [47, 47], [22, 45]]) thorn(p, x, y, 3, 1.3, sp);
    p.e(35, 53, 10, 2.5, lt);
    // the false head: a thorned knob on the neck that fools hungry birds
    p.b(25, 34, 5, 4.6, sk); thorn(p, 23.4, 31, 5, 1.6, sp, -1.9); thorn(p, 27, 31, 5, 1.6, sp, -1.3);
    p.b(14, 44, 8.5, 6.5, sk);
    thorn(p, 11, 39, 7, 1.8, sp, -1.9); thorn(p, 17, 38.5, 7, 1.8, sp, -1.35);
    p.ln([5, 47, 13, 47], 1.2, dk); p.eye(12, 42.5, 2);
    p.b(19, 57, 4, 5, sk); p.b(38, 58, 4, 5, sk);
    for (const x of [15, 34]) p.ln([x, 61, x - 2, 62.5], 1, dk);
  }, q => {
    q.eye(12, 42.5, 2, '#b8702a', true);
    q.scales(35, 46, 15, 8, 30, '#f2cc90', '#8a4a20');
  }, null, 'Armoured from snout to tail in thorns, with a spiky false head on its neck to fool hungry birds. It drinks the morning dew through tiny grooves in its skin.');

  /* Frondfrog: a crest of fern fronds unfurling from its back, throat puffed out to sing */
  redrawStage('frondfrog', p => {
    const gr = '#5ac850', gd = '#3a9a3a', be = '#f0f0d0', ey = '#e8c040', pad = '#f0b8a0', fr = '#2a9a4a', fl = '#6ad86a';
    p.e(34, 60, 27, 3.5, '#3e7a34'); p.e(32, 59, 24, 2.2, '#5a9a44'); p.ln([34, 59, 50, 57], 1, '#3e7a34');
    for (const a of [-2.3, -1.85, -1.4, -0.95, -0.55]) {
      const bx = 38, by = 40, ca = Math.cos(a), sa = Math.sin(a), L = a > -1 ? 16 : 20;
      p.e(bx + ca * L / 2, by + sa * L / 2, 3, L / 2, fr, a - Math.PI / 2);
      for (let k = 1; k <= 3; k++) { const x = bx + ca * k * L / 4, y = by + sa * k * L / 4; p.ln([x - sa * 3.4, y + ca * 3.4, x + sa * 3.4, y - ca * 3.4], 1.2, fl); }
    }
    p.b(48, 52, 10, 7, gd); p.e(47, 59.5, 8, 2, gd);
    p.b(34, 46, 17, 12, gr); p.e(31, 53, 12, 5, be);
    for (const [x, y, r] of [[38, 40, 2.2], [45, 44, 1.8], [30, 41, 1.6], [42, 48, 1.4]]) p.e(x, y, r * 1.3, r, gd);
    p.b(18, 41, 10, 9, gr); p.ln([7, 45, 21, 48], 1.2, gd);
    p.b(15, 50, 6.4, 4.8, '#e4f2c0'); p.ln([11, 50, 19, 51], 0.8, '#c8d8a0');
    p.b(17, 31, 5.5, 5.5, gr); p.ci(17, 31, 3.3, ey); p.e(17, 31.3, 2.6, 0.9, '#1a1410');
    p.e(16, 56, 3.5, 5, gr); p.ci(12, 60.5, 2, pad); p.ci(18, 60.5, 2, pad);
  }, q => {
    q.px(15.4, 29.4, '#ffffff'); q.px(18.4, 32.4, '#fff4c0');
  }, null, 'Ferns unfurl along its back, so it vanishes among the creekside fronds. When it puffs out its throat and sings, the whole rainforest pool answers.');

  /* Stingulus: a box jellyfish with a bundle of stinging tentacles at every corner and eyes on its bell */
  redrawStage('stingulus', p => {
    const bell = '#9ad0ee', bi = '#d8f0fa', bd = '#6aa8d0', tn = '#b8a0ee', tl = '#e8d8ff', nm = '#8a5ad0';
    const bundle = (x, y, dir) => {
      for (let k = 0; k < 3; k++) {
        const pts = [x, y, x + dir * (2 + k * 2), y + 8, x - dir * (1 + k), y + 16, x + dir * (3 + k * 2), y + 23 - k * 2];
        p.ln(pts, 1.5, k % 2 ? tl : tn); along(pts, 4, (px, py) => p.ci(px, py, 0.7, nm));
      }
    };
    bundle(22, 38, 1); bundle(44, 38, -1);
    p.p([12, 12, 52, 10, 55, 36, 9, 38], bell); p.e(32, 11, 20, 5.5, bell);
    p.p([17, 15, 47, 14, 49, 33, 15, 34], bi);
    for (const [x, a] of [[24, 0.35], [40, -0.35]]) { p.e(x, 23, 3, 7, '#c8b8f0', a); p.e(x, 23, 1.6, 5, '#e0d4ff', a); }
    p.ln([12, 12, 9, 38], 1.4, bd); p.ln([52, 10, 55, 36], 1.4, bd);
    p.p([8, 36, 15, 37, 14, 43, 7, 42], bell); p.p([49, 36, 56, 35, 57, 41, 50, 42], bell);
    bundle(10, 42, 1); bundle(53, 41, -1);
    p.ln([25, 27, 30, 29], 1.4, '#5a3a8a'); p.ln([39, 27, 34, 29], 1.4, '#5a3a8a');
    p.eye(27, 31, 1.8); p.eye(37, 31, 1.8);
  }, q => {
    q.eye(27, 31, 1.8, '#8a3ab0'); q.eye(37, 31, 1.8, '#8a3ab0');
    q.ln([14, 16, 13, 30], 1, '#ffffff');
  }, null, 'A box jellyfish with a bundle of stinging tentacles at every corner and real eyes on its bell. It does not drift: it swims after its prey on purpose.');

  /* Coralback: a great sea turtle swimming with a whole reef growing on its shell */
  redrawStage('coralback', p => {
    const sk = '#7ab08a', sd = '#4e8060', sh = '#5a8a5a', shd = '#3e6640', shl = '#8ac08a', co = ['#ff8a7a', '#ffb070', '#f070b0'];
    p.p([46, 48, 60, 50, 63, 57, 48, 54], sd);
    p.p([24, 40, 12, 26, 7, 28, 18, 44], sd);
    p.b(36, 43, 20, 12, sh); p.e(34, 52, 17, 3.4, '#c8d8a0');
    for (const [x, y] of [[26, 42], [36, 39], [46, 43], [31, 47], [41, 48]]) { p.e(x, y, 4.4, 3, shl, 0.2); p.ln([x - 3, y + 2.6, x + 3, y + 2.6], 0.8, shd); }
    for (const [x, y, c, h] of [[26, 33, 0, 11], [33, 31, 2, 13], [21, 37, 1, 8]]) {
      p.ln([x, y, x, y - h], 2.2, co[c]); p.ln([x, y - h * 0.5, x - 3.5, y - h * 0.8], 1.8, co[c]); p.ln([x, y - h * 0.65, x + 3.5, y - h * 0.95], 1.8, co[c]);
    }
    p.b(46, 32, 5.5, 4, '#f0a8a0'); p.ln([42, 32, 44, 30.5, 46, 32, 48, 30.5, 50, 32], 1, '#c87870');
    p.p([38, 32, 36, 20, 42, 18, 46, 22, 41, 32], '#c060a8'); for (const a of [-2.1, -1.6, -1.1]) p.ln([40, 32, 40 + Math.cos(a) * 11, 32 + Math.sin(a) * 11], 0.8, '#e890d0');
    p.p([24, 48, 6, 58, 3, 55, 17, 44], sk); p.ln([18, 47, 7, 55], 0.8, sd);
    p.b(12, 40, 8, 6.5, sk); p.p([5, 40, 2, 43.5, 7, 44], sd);
    for (const [x, y] of [[12, 36], [16, 39], [10, 43]]) p.e(x, y, 1.8, 1.2, sd);
    p.eye(9, 38.6, 1.8);
  }, q => {
    q.eye(9, 38.6, 1.8, '#3a2418');
    q.scales(36, 44, 17, 8, 24, '#a8d8a8', '#2e5030');
  }, null, 'An ancient sea turtle with a whole reef growing on its shell. Fish follow it across the sea, and it always swims home to the beach where it hatched.');

  /* Stripestral: its bottlebrush tail raised like a flag, tongue down a termite log */
  redrawStage('stripestral', p => {
    const rb = '#b8683a', hd = '#c87a48', dk = '#7a4a2a', rear = '#5a3a28', st = '#f0e8d8', ln = '#3a2418', tf = '#8a5a3a', tl = '#c8a080';
    p.e(53, 24, 5, 16, tf, 0.12);
    for (let k = 0; k < 9; k++) { const y = 10 + k * 3.6, x = 53 - (y - 24) * 0.12; thorn(p, x - 4, y, 5, 1.4, k % 2 ? tl : tf, Math.PI + 0.3); thorn(p, x + 4, y, 5, 1.4, k % 2 ? tf : tl, -0.3); }
    thorn(p, 55, 9, 6, 2, tf, -1.4);
    p.b(46, 54, 6, 6, rb); p.e(48, 60.5, 5, 1.8, dk);
    p.b(34, 45, 17, 10, rb); p.e(45, 45, 9, 9, rear);
    for (const x of [37, 42, 47, 51.5]) p.p([x, 36, x + 2.4, 36, x + 1.6, 53, x - 0.8, 53], st);
    p.ln([24, 48, 21, 55, 18, 60], 3.6, dk); p.e(16, 61, 4, 1.6, dk);
    p.e(21, 30, 2.5, 4, '#a85a30');
    p.b(17, 38, 8, 7, hd); p.p([10, 36, 1, 41, 10, 43], hd); p.ci(2, 41, 1.4, ln);
    p.ln([3, 39.4, 23, 34], 1.8, ln); p.ln([5, 37.6, 21, 33], 0.9, st); p.ln([6, 41, 22, 36.6], 0.9, st);
    p.eye(15, 36.4, 1.9);
    p.ln([2.5, 42.5, 2, 50, 5, 55], 0.9, '#e8708a');
    p.b(8, 59, 8, 3.2, '#7a5a3a'); for (const [x, y] of [[5, 56.4], [9, 57], [12, 56.6]]) p.ci(x, y, 0.7, '#f0d8b0');
  }, q => {
    q.eye(15, 36.4, 1.9, '#3a2418');
    q.strands(34, 45, 17, 10, '#8a4a28', -1.4, 0.2, 6, 2.6);
  }, null, 'Raises its huge bottlebrush tail like a flag. Its long sticky tongue can lap up twenty thousand termites in a single day.');

  /* Pelagrand: lording it over a jetty post, a fish tail poking out of its bulging pouch */
  redrawStage('pelagrand', p => {
    const wh = '#ececf0', wf = '#f6f6fa', gr = '#b8b8c0', bk = '#3a3a44', bl = '#f0b860', po = '#f8d090', pod = '#e0b070', lg = '#e8a050', wd = '#7a5a3a';
    p.r(34, 50, 10, 14, wd); p.e(39, 50, 5.5, 1.6, '#9a7a54'); p.ln([37, 52, 37, 63], 1, '#5a4028'); p.ln([41, 53, 41, 63], 1, '#5a4028');
    p.ln([36, 45, 35, 50], 2.4, lg); p.ln([42, 45, 43, 50], 2.4, lg); p.e(35, 50, 3, 1.2, lg); p.e(43, 50, 3, 1.2, lg);
    p.p([40, 30, 62, 22, 61, 36, 54, 44, 40, 46], gr); p.p([52, 25, 63, 21, 62, 32, 56, 38], bk);
    for (const y of [30, 35, 40]) p.ln([42, y + 2, 54, y - 3], 0.9, '#8a8a94');
    p.b(40, 38, 13, 11, wf);
    p.e(29, 26, 4.5, 9, wh, -0.15);
    p.b(28, 15, 6.5, 5.5, '#ffffff'); p.p([31, 10, 36, 8, 33, 12], '#e8e8f0');
    p.p([24, 19, 3, 23, 6, 33, 14, 37, 22, 30], po); p.e(13, 29, 5.5, 2.6, pod, 0.3);
    p.p([24, 13.5, 1, 21, 2.5, 23.5, 24, 18.5], bl); p.ln([4, 21.6, 23, 16.5], 0.8, '#c88a40');
    p.p([4, 23, 0.5, 19, 1, 24, 0.5, 29, 4, 25], '#8ab0c8');
    p.ci(26.5, 13.8, 2.4, '#f8e0a0'); p.eye(26.5, 13.8, 1.5);
  }, q => {
    q.eye(26.5, 13.8, 1.5, '#5a7a9a');
    q.feathers(40, 38, 11, 9, '#d8d8e0', 3.4, 3);
  }, 0.95, 'Guards its favourite jetty post like a throne. Its bill pouch holds more than its belly, and there is usually a fish tail poking out of it.');

  /* Hollowmaw: a tawny frogmouth fluffed right up, wings out and its huge yellow mouth gaping */
  redrawStage('hollowmaw', p => {
    const gr = '#9a9088', gl = '#b0a898', st = '#6a6058', bk = '#7a6a58', br = '#6a4a2a', bd = '#4a3018', mo = '#e8d060';
    p.ln([0, 59, 30, 57, 64, 59], 5, br); p.ln([6, 58, 20, 57.4], 1, bd); p.ln([40, 57.6, 56, 58.4], 1, bd);
    p.p([36, 50, 46, 62, 40, 62, 31, 52], st);
    p.p([42, 30, 54, 36, 52, 50, 44, 52], bk); p.p([22, 32, 12, 40, 16, 50, 22, 48], bk);
    p.b(32, 40, 15, 17, '#8a8070');
    for (const x of [25, 30, 35, 40]) p.ln([x, 28, x - 1, 54], 1.2, st);
    for (const [x, y] of [[27, 36], [33, 42], [38, 34], [29, 48], [36, 50]]) p.ln([x - 2, y, x, y + 2, x + 2, y], 1, gl);
    p.ln([28, 55, 27, 58], 1.6, '#4a4038'); p.ln([36, 55, 37, 58], 1.6, '#4a4038');
    p.b(30, 21, 13, 9, gr);
    p.p([22, 13, 17, 6, 26, 11], gl); p.p([36, 12, 40, 5, 41, 13], gl);
    p.p([22, 25, 6, 31, 8, 33.4, 22, 28.4], bk);
    p.p([22, 20, 5, 19.6, 8, 31.4, 22, 25.6], mo); p.e(19, 23, 2.4, 3, '#c8a030');
    p.p([23, 15.6, 4, 17.6, 5, 20.4, 23, 21], bk); p.ln([5, 18.6, 21, 17], 0.8, '#5a4a3a');
    for (const [x, y] of [[9, 17], [13, 16.4], [17, 16]]) p.ln([x, y, x - 3, y - 4], 1, st);
    p.eye(25, 17, 2.4); p.eye(34, 17, 2.2);
  }, q => {
    q.eye(25, 17, 2.4, '#e89a30'); q.eye(34, 17, 2.2, '#e89a30');
    q.feathers(32, 40, 12, 14, '#6a6058', 3.6, 3);
  }, null, 'By day it freezes on a branch and passes for a broken stump. Corner it and it puffs up, spreads its wings and gapes its huge yellow mouth.');

  /* Barrascald: leaping clear of the billabong, mouth wide open and eyes shining red */
  redrawStage('barrascald', p => {
    const bo = '#b8bcc8', bk = '#5a6a7a', be = '#e4e8f0', fn = '#ff9a40', fd = '#d86a20', wt = '#7ac8f0', sp = '#d8f4ff';
    p.e(34, 61, 28, 2.5, wt);
    for (const [x, y, a, h] of [[42, 59, -2, 7], [48, 59, -1.3, 9], [54, 60, -0.8, 6], [36, 60, -2.5, 5]]) thorn(p, x, y, h, 1.6, sp, a);
    p.p([46, 42, 58, 44, 56, 52, 62, 60, 48, 50], bk);
    p.e(30, 36, 20, 10, bo, -0.35); p.e(32, 31, 17, 4.6, bk, -0.35); p.e(28, 41, 14, 4, be, -0.35);
    for (const [x, y, h] of [[22, 30.5, 8], [26, 29, 9], [30, 27.5, 9], [34, 26, 8], [38, 24.5, 6]]) thorn(p, x, y, h, 1.6, fn);
    p.p([38, 24, 47, 20.5, 46, 25.5, 39, 27], fd);
    p.p([30, 44, 32, 52, 37, 44], fn); p.p([22, 38, 15, 46, 24, 42], fn);
    p.p([12, 30, 2, 27, 2, 32, 11, 34], '#2a1a1e'); p.p([11, 34, 1, 33, 2.5, 36.5, 13, 38], '#a8acb8');
    p.ln([3, 27.4, 12, 29.4], 1.2, bk);
    p.ci(15, 29, 2.8, '#1a1a1e'); p.ci(15, 29, 1.9, '#e8502a');
    for (const [x, y] of [[8, 46], [12, 52], [58, 34], [52, 28]]) p.e(x, y, 1.1, 1.6, sp);
  }, q => {
    q.eye(15, 29, 2, '#ff5a2a');
    q.scales(30, 36, 16, 7, 34, '#e8ecf4', '#6a7484');
  }, null, 'Leaps clear of the billabong with its huge mouth wide open. Its eyes shine red in torchlight, and it can swallow a fish half its size in one gulp.');

  /* Thornphasm: a giant spiny stick insect with its tail curled over its back like a scorpion's */
  redrawStage('thornphasm', p => {
    const gr = '#7ab050', gd = '#5a8a3a', gl = '#a8d870', sp = '#d8f0a0', br = '#8a6a3a';
    const tail = [36, 44, 46, 44, 54, 38, 56, 28, 50, 20, 43, 21, 41, 27];
    p.ln(tail, 7, gr);
    along(tail, 5, (x, y, tx, ty) => { thorn(p, x - ty * 3.4, y + tx * 3.4, 3, 1.3, gd, Math.atan2(tx, -ty)); thorn(p, x + ty * 3.4, y - tx * 3.4, 2.4, 1, sp, Math.atan2(-tx, ty)); });
    p.ln([38, 43, 52, 40, 54, 30], 1, gl);
    for (const L of [[28, 47, 22, 54, 16, 61], [34, 47, 34, 54, 30, 61], [40, 46, 46, 53, 50, 61]]) { p.ln(L, 1.6, gd); p.e((L[0] + L[2]) / 2, (L[1] + L[3]) / 2, 3.4, 1.6, gr, Math.atan2(L[3] - L[1], L[2] - L[0])); }
    p.e(30, 44, 11, 4.8, gr, 0.08);
    for (const x of [24, 29, 34]) thorn(p, x, 40.5, 4, 1.4, sp);
    p.ln([22, 44, 15, 35, 9, 38], 2, gd); p.e(18, 39, 3.6, 1.8, gr, -1); p.ln([9, 38, 6, 43], 1.4, gd);
    p.b(17, 44, 5, 4.2, gr); p.ln([14, 41, 8, 30, 3, 27], 1, br); p.ln([16, 41, 13, 30, 10, 25], 1, br);
    p.eye(15.6, 43, 1.5);
  }, q => {
    q.eye(15.6, 43, 1.5, '#6a5a20');
  }, null, 'When threatened it curls its spiny tail over its back like a scorpion and rears up its leafy forelegs. It is all bluff: it only eats gum leaves.');

  /* Scorchemist: a bombardier beetle firing a boiling jet from the tip of its abdomen */
  redrawStage('scorchemist', p => {
    const lg = '#1a1a1a', el = '#24306c', eh = '#4a5aa8', bd = '#f0c840', or = '#e8802a', od = '#b85a1a';
    p.p([50, 44, 64, 28, 64, 54], '#ff7a30'); p.p([50, 44, 64, 34, 64, 48], '#ffc060'); p.p([50, 44, 64, 39, 64, 44], '#fff0c0');
    for (const [x, y, r] of [[58, 26, 1.2], [61, 56, 1], [55, 30, 0.9], [62, 22, 0.8]]) p.ci(x, y, r, '#ffc060');
    p.e(50, 44, 2.4, 2.8, or);
    for (const L of [[28, 50, 22, 56, 18, 62], [36, 52, 36, 58, 34, 63], [44, 50, 50, 56, 54, 62]]) p.ln(L, 2.2, lg);
    p.b(36, 41, 15, 11, el); p.e(33, 35, 7, 2.2, eh);
    p.ln([24, 41, 36, 31, 48, 41], 2.4, bd); p.ln([26, 48, 37, 41, 48, 48], 2.4, bd); p.ln([36, 31, 37, 52], 1, '#141a40');
    p.b(22, 42, 6, 7, or); p.ln([19, 38, 25, 38], 1, od);
    p.b(14, 44, 5, 4.5, '#d87020');
    p.p([10, 46, 4, 48, 9, 49], od); p.p([10, 43, 4, 41, 9, 45], od);
    p.ln([13, 40, 7, 32, 2, 30], 1.2, lg); p.ln([15, 40, 12, 30, 9, 26], 1.2, lg);
    p.ln([18, 46, 12, 54, 8, 60], 2.2, lg);
    p.eye(12, 42.6, 1.4);
  }, q => {
    q.eye(12, 42.6, 1.4, '#3a1a08');
    q.ln([28, 37.6, 34, 33.6], 1, '#8a9ad8');
  }, null, 'Mixes two chemicals inside its body and fires them out at boiling point with a loud pop. It can aim the scalding spray in almost any direction.');

  /* Azurascale: a blue-tongued skink in full threat display, jaws wide and the fat blue tongue out */
  redrawStage('azurascale', p => {
    const sc = '#a89a80', dk = '#4a4234', hd = '#9a9080', lp = '#e8909a', tg = '#3a7af8', tgl = '#8ab8ff';
    p.p([48, 44, 64, 52, 48, 55], sc); for (const x of [52, 57]) p.p([x, 46, x + 2.4, 47, x + 2, 53, x - 0.4, 53], dk);
    p.ln([22, 52, 18, 58, 14, 60], 3.4, '#5a5040'); p.ln([44, 52, 46, 58, 50, 60], 3.4, '#5a5040');
    p.e(34, 47, 18, 8.5, sc); p.e(34, 53, 15, 2.6, '#d8ccb0');
    for (const x of [24, 30, 36, 42, 48]) p.p([x - 2, 39, x + 1.5, 39, x + 2.5, 55, x - 1, 55], dk);
    p.ln([18, 40, 50, 40], 1, '#c8bca0');
    p.b(15, 44, 9, 7, hd);
    p.p([1, 42.4, 12, 43, 12, 50, 2, 49.6], lp);
    p.p([1, 49.6, 12, 50, 13, 53, 3, 52.4], hd);
    p.e(4, 46.6, 5, 2.4, tg); p.e(3, 45.8, 2, 0.9, tgl);
    p.ln([2, 42.2, 14, 41], 1.4, dk);
    p.eye(14, 41.4, 1.6);
  }, q => {
    q.eye(14, 41.4, 1.6, '#6a3a18');
    q.scales(34, 47, 16, 6, 30, '#d8ccb0', '#3a3428');
  }, null, 'Flattens its body, hisses and flashes a fat blue tongue at anything that comes too close. The trick works so well it hardly ever has to bite.');

  /* Aurumole: a blind golden mole surging through red sand behind two great spade claws */
  redrawStage('aurumole', p => {
    const gd = '#ffd860', gdl = '#fff4c0', gdd = '#e8b040', sd = '#d8803a', sdl = '#f0a860', cl = '#fff8e0', ns = '#f0a8b8';
    p.p([30, 62, 40, 52, 52, 49, 64, 54, 64, 62], sd); p.ln([40, 52, 52, 49, 64, 54], 1.4, sdl);
    p.e(52, 47, 2.6, 4, gdd, 0.4);
    p.b(36, 44, 15, 11, gd, -0.2); p.e(32, 39, 7, 2.8, gdl, -0.2);
    for (const [x, y] of [[40, 38], [45, 42], [36, 47]]) p.ln([x - 2, y, x + 2, y + 1], 0.8, gdd);
    p.b(20, 45, 8, 7, '#ffe080');
    p.p([14, 40, 5, 44, 14, 50], ns); p.ln([12, 41, 8, 44, 12, 48], 0.8, '#c87890');
    p.b(19, 51, 4.6, 3.6, '#ffe080');
    for (const [x, y, a] of [[16, 49, 2.9], [16, 51.6, 2.65], [17, 54, 2.4]]) thorn(p, x, y, 9.5, 1.8, '#e8d098', a);
    p.b(26, 57, 4.4, 3.4, '#f0c850');
    for (const [x, y, a] of [[23, 56, 2.75], [23.4, 58.6, 2.6]]) thorn(p, x, y, 7.5, 1.6, '#d8bc80', a);
    p.p([4, 62, 12, 58, 26, 60, 30, 62], sd);
    for (const [x, y, r] of [[4, 40, 2], [8, 36, 1.4], [2, 54, 1.6], [26, 34, 1.2], [12, 32, 1]]) p.b(x, y, r * 1.2, r, sdl);
  }, q => {
    q.strands(36, 44, 15, 11, '#e8b040', -2.6, -0.6, 7, 2.4);
    q.px(18, 42, '#ffffff');
  }, null, 'It has no eyes at all and swims through desert sand as if it were water. A tough shield on its nose and two spade claws push the dunes aside.');

  /* Tapestrix: a carpet python coiled round a branch, its neck raised in an S to strike */
  redrawStage('tapestrix', p => {
    const sc = '#6a8a3a', dk = '#2c3a18', gd = '#e8d870', br = '#5a4a2a', bd = '#3a2e18';
    const patch = (x, y) => { p.e(x, y, 2.2, 1.6, dk); p.ci(x + 0.6, y - 0.4, 0.8, gd); };
    p.ln([0, 47, 30, 49, 64, 45], 8, br); p.ln([4, 45.6, 24, 47], 1, bd); p.ln([40, 46.6, 60, 44], 1, bd);
    const coil = [58, 40, 54, 52, 46, 56, 40, 50, 42, 40, 36, 36, 28, 42, 30, 54, 38, 62, 24, 60, 18, 52];
    p.ln(coil, 6.5, sc); along(coil, 5, patch);
    p.ln([58, 40, 61, 32], 4, sc);
    const neck = [18, 52, 22, 42, 30, 34, 26, 24, 16, 20];
    p.ln(neck, 6.5, sc); along(neck, 5, patch);
    p.b(12, 19, 7, 5, '#7a9a48'); p.e(10, 22, 5, 1.6, '#c8c878');
    for (const x of [6, 8.4, 10.8]) p.ci(x, 22.4, 0.55, dk);
    p.ln([6, 20, 1, 20, 0, 18], 0.9, '#e04a4a'); p.ln([1, 20, 0, 22.4], 0.9, '#e04a4a');
    p.eye(11, 17, 1.7);
  }, q => {
    q.eye(11, 17, 1.7, '#c8a030', true);
    q.ln([8, 15.5, 15, 15], 1, '#2c3a18');
  }, null, 'Wraps its patterned coils around a branch and waits for days without moving. Heat-sensing pits along its lips let it strike at prey in total darkness.');

  /* Thornacle: a crown-of-thorns sea star, a dozen arms bristling with venomous spines */
  redrawStage('thornacle', p => {
    const c = '#b84a8a', cd = '#8a2e66', sp = '#f0d0e8', tp = '#d83a6a', sand = '#e0c890';
    p.e(32, 61, 28, 3, sand);
    for (const [x, h] of [[8, 8], [56, 10], [50, 6]]) { p.ln([x, 61, x, 61 - h], 1.8, '#f0f0e0'); p.ln([x, 61 - h * 0.5, x + 3, 61 - h * 0.9], 1.4, '#f0f0e0'); }
    for (let i = 0; i < 12; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 6, ca = Math.cos(a), sa = Math.sin(a), L = 21;
      p.e(32 + ca * 11, 38 + sa * 10, 11, 3.6, i % 2 ? cd : c, a);
      for (const k of [0.6, 0.85, 1.05]) { const x = 32 + ca * L * k, y = 38 + sa * L * k * 0.92; thorn(p, x, y, 4, 1.1, sp, a - 1.1); thorn(p, x, y, 4, 1.1, sp, a + 1.1); }
      thorn(p, 32 + ca * 20, 38 + sa * 18.5, 3, 1.4, tp, a);
    }
    p.b(32, 38, 11, 10, c);
    for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + 0.3; thorn(p, 32 + Math.cos(a) * 7, 38 + Math.sin(a) * 6.5, 4, 1.2, sp, a); }
    p.ln([25, 33.6, 30.4, 35.6], 1.4, cd); p.ln([39, 33.6, 33.6, 35.6], 1.4, cd);
    p.eye(28.4, 38, 1.7); p.eye(35.6, 38, 1.7);
  }, q => {
    q.eye(28.4, 38, 1.7, '#d83a6a'); q.eye(35.6, 38, 1.7, '#d83a6a');
  }, null, 'A crown of a dozen arms, every one bristling with venomous spines. It can strip a whole reef bare, so other reef Wildlings keep a careful eye on it.');

  /* Cathedrite: a living cathedral mound of red earth, soldier termites guarding every door */
  redrawStage('cathedrite', p => {
    const cl = '#c8603a', dk = '#9a4a2a', lt = '#e08a54', ho = '#2a120a', am = '#ffb060', so = '#e0a060', gs = '#9a9a3a';
    const soldier = (x, y, f) => { p.b(x, y, 2.2, 1.7, so); p.ln([x - f * 2, y - 0.4, x - f * 3.6, y - 1.6], 0.8, ho); p.ln([x - f * 2, y + 0.4, x - f * 3.6, y + 1.4], 0.8, ho); };
    p.e(32, 61, 29, 2.5, '#8a5030');
    p.p([34, 61, 40, 34, 45, 16, 49, 24, 52, 38, 58, 61], dk); p.p([4, 61, 8, 44, 12, 34, 16, 42, 20, 61], dk);
    p.p([12, 61, 17, 42, 21, 28, 26, 13, 30, 2, 34, 12, 38, 26, 43, 42, 48, 61], cl);
    for (const [a, b, c2, d] of [[20, 58, 24, 30], [27, 58, 28, 18], [34, 58, 33, 22], [41, 58, 37, 30]]) p.ln([a, b, c2, d], 1.2, lt);
    for (const [a, b, c2, d] of [[23, 58, 26, 26], [31, 58, 30.6, 12], [38, 58, 35.6, 26]]) p.ln([a, b, c2, d], 1, dk);
    p.p([24, 61, 25, 53, 30, 49, 35, 53, 36, 61], ho);
    p.e(26, 38, 2.6, 3.4, ho); p.e(34, 37, 2.6, 3.4, ho);
    p.eye(26, 38.6, 1.6, am); p.eye(34, 37.6, 1.6, am);
    soldier(27, 56, 1); soldier(33, 56, -1);
    for (const [x, y, f] of [[44, 49, -1], [15, 50, 1]]) { p.e(x, y, 2.8, 2.2, ho); soldier(x, y, f); }
    for (const [x, h] of [[6, 5], [10, 4], [52, 6], [57, 4]]) { p.ln([x, 61, x - 1, 61 - h], 1, gs); p.ln([x, 61, x + 1.4, 61 - h * 0.8], 1, gs); }
  }, q => {
    q.eye(26, 38.6, 1.6, '#e8902a'); q.eye(34, 37.6, 1.6, '#e8902a');
    q.scales(30, 40, 12, 18, 24, '#e8986a', '#8a3a20');
  }, null, 'A living cathedral of red earth, taller than a ranger and raised grain by grain over a hundred years. Soldier termites guard every door.');

  /* Gurgulon: a giant earthworm arching up out of its flooded burrow */
  redrawStage('gurgulon', p => {
    const pk = '#b87a8a', pd = '#8a5060', pl = '#d8a0b0', sad = '#e8a8a0', so = '#5a3a24', sl = '#7a5638';
    p.e(34, 61, 30, 3, so); p.e(52, 58.6, 7, 2.4, '#2a1a10');
    const body = [52, 60, 54, 46, 48, 33, 38, 25, 28, 24, 20, 28, 15, 35];
    p.ln(body, 10, pk); p.ln([53, 52, 50, 38, 42, 28, 32, 24.4], 1.6, pl);
    along(body, 3.6, (x, y, tx, ty) => p.ln([x - ty * 4.6, y + tx * 4.6, x + ty * 4.6, y - tx * 4.6], 0.9, pd));
    p.e(29, 24, 5, 6.2, sad);
    p.b(13, 37, 7, 6.5, '#c88a9a'); p.e(8, 40, 3, 3.6, '#4a1e26'); p.e(8.6, 40.6, 1.6, 2, '#8a3a48');
    p.eye(13, 34, 1.5);
    for (const [x, y, r] of [[44, 54, 2.2], [58, 52, 1.6], [62, 57, 1.4], [46, 49, 1.2]]) p.b(x, y, r * 1.2, r, sl);
    for (const [x, y] of [[4, 34], [2, 39], [5, 44]]) p.ci(x, y, 1, '#d8c8b8');
  }, q => {
    q.eye(13, 34, 1.5, '#4a2a2a');
  }, null, 'One of the longest earthworms in the world. You can hear it gurgling through its flooded burrows long before it rises out of the soil.');

  /* Mirelong: a snake-necked turtle in the swamp, neck flung out in an S to snatch a yabby */
  redrawStage('mirelong', p => {
    const sh = '#4a5a3a', shd = '#36422a', sk = '#6a7a5a', skd = '#4e5a40', al = '#6a9a40', wt = '#5a8070', wl = '#7aa090', rd = '#8a9a4a', ct = '#6a4a2a';
    for (const [x, h] of [[50, 30], [55, 36], [60, 26], [4, 22]]) { p.ln([x, 61, x + 1, 61 - h], 1.2, rd); p.e(x + 1, 61 - h + 5, 1.6, 4, ct); }
    p.e(34, 61, 30, 3, wt); p.ln([10, 60, 26, 60], 1, wl); p.ln([42, 60.6, 58, 60.6], 1, wl);
    p.e(24, 58, 4, 2.4, sk); p.e(54, 58, 4, 2.4, sk);
    p.b(40, 48, 17, 9, sh); p.e(40, 54.6, 16, 2.6, '#b8a868');
    p.ln([30, 44, 50, 44], 1, shd); for (const x of [34, 40, 46]) p.ln([x, 40, x + 1, 52], 1, shd);
    p.e(36, 42, 4, 1.8, al, 0.2); p.e(48, 45, 3, 1.4, al, -0.2);
    p.ln([28, 50, 20, 44, 22, 34, 16, 25, 9, 21], 4, sk);
    for (const [x, y] of [[21, 42], [20, 36], [17, 28]]) p.ln([x - 2, y, x + 2, y + 0.6], 0.8, skd);
    p.b(8, 19.6, 4.8, 3.6, sk); p.p([3, 20, 0.5, 21.6, 4, 22.4], skd); p.ln([1, 21.6, 6, 21.4], 0.8, '#2a2a1a');
    p.eye(7.4, 18.4, 1.3);
  }, q => {
    q.eye(7.4, 18.4, 1.3, '#c8a030');
    q.scales(40, 47, 14, 6, 20, '#6a7a50', '#26301c');
  }, null, 'Its neck is as long as its shell, and it strikes like a snake to snatch yabbies from the mud. It can stay buried in a dry swamp for months, waiting for rain.');

  /* Tidelash: a banded sea krait rearing out of the swell in a loop, paddle tail raised */
  redrawStage('tidelash', p => {
    const bo = '#6a7ac8', bl = '#9aa8e0', bn = '#1a1a2a', lp = '#e8d870', wt = '#7ac8f0', wd = '#4aa0d8', fm = '#e8f8ff', tg = '#3a1a2a';
    p.p([0, 62, 0, 56, 14, 52, 30, 56, 46, 52, 64, 55, 64, 62], wd); p.e(32, 61, 30, 2.5, wt); p.ln([14, 52.4, 22, 53.6], 1.2, fm);
    const body = [60, 44, 57, 54, 47, 57, 39, 51, 35, 43, 28, 40, 22, 44, 19, 36, 16, 27, 11, 21];
    p.ln(body, 6, bo); p.ln([60, 46, 56, 54], 1, bl);
    along(body, 4.6, (x, y, tx, ty) => p.ln([x - ty * 3.2, y + tx * 3.2, x + ty * 3.2, y - tx * 3.2], 2.2, bn));
    p.e(61, 40, 3.4, 6, bo, 0.35); p.ln([60, 36, 62.6, 44], 1.6, bn);
    p.b(9, 19.6, 6, 4.4, bo); p.p([5, 15.6, 13, 15, 14, 18, 6, 18.4], bn);
    p.e(6, 21.8, 4, 1.4, lp);
    p.ln([3, 21, -0.5, 21.6], 0.9, tg); p.ln([-0.5, 21.6, -1.5, 20], 0.7, tg); p.ln([-0.5, 21.6, -1.5, 23], 0.7, tg);
    p.eye(8, 18.8, 1.4);
  }, q => {
    q.eye(8, 18.8, 1.4, '#2a2a3a');
  }, 0.95, 'A banded sea krait that hunts eels in the reef by night and comes ashore to rest on the rocks. Its paddle of a tail drives it through the surf.');

  /* Anemonarch: the king of the anemone, nestled in a throne of thick tentacles */
  redrawStage('anemonarch', p => {
    const fo = '#f87a20', fd = '#d85a10', wh = '#ffffff', ed = '#1a1a1a', ab = '#b04aa0', t1 = '#ff9ad8', t2 = '#c080ff';
    p.b(40, 57, 18, 5.5, ab);
    for (let i = 0; i < 11; i++) {
      const bx = 26 + i * 2.2, a = -2.4 + i * 0.16, L = 20 + (i % 3) * 3, tx = bx + Math.cos(a) * L, ty = 55 + Math.sin(a) * L;
      p.ln([bx, 55, (bx + tx) / 2 + Math.cos(a + 1.4) * 2, (55 + ty) / 2 + Math.sin(a + 1.4) * 2, tx, ty], 3.2, i % 2 ? t1 : t2);
      p.ci(tx, ty, 2, i % 2 ? '#ffc8ec' : '#e0c0ff');
    }
    p.p([40, 40, 54, 31, 52, 40, 54, 51], fo); p.ln([54, 31, 52, 40, 54, 51], 1.4, ed);
    p.p([22, 31, 30, 23, 36, 32], fo); p.ln([22, 31, 30, 23, 36, 32], 1.2, ed);
    p.e(28, 40, 15, 10, fo);
    for (const [x, y0, y1, w] of [[21, 31, 49, 3], [31, 30.5, 49.5, 3.2], [39, 34, 46, 2.4]]) { p.ln([x, y0, x + 0.6, y1], w + 1.6, ed); p.ln([x, y0, x + 0.6, y1], w, wh); }
    p.e(25, 46, 3, 5, fd, 0.5);
    for (const [x, a] of [[30, -1.9], [37, -1.5], [44, -1.2]]) p.ln([x, 57, x + Math.cos(a) * 9, 57 + Math.sin(a) * 9, x + Math.cos(a) * 12 - 2, 57 + Math.sin(a) * 12], 3, t1);
    p.ln([13, 43, 16, 44], 1.2, '#8a3a1a');
    p.eye(17, 38, 1.9);
  }, q => {
    q.eye(17, 38, 1.9, '#3a1a10');
  }, 0.95, 'Rules over a giant anemone and is never stung by it, thanks to a coat of slime. Every clownfish on the reef knows its bold, black-edged bands.');

  /* Crescentail: caught mid-throw, its boomerang already spinning away on its curve */
  redrawStage('crescentail', p => {
    const rd = '#5c628a', rdd = '#3c4064', ch = '#d8d4ea', inn = '#f0c8dc', wd = '#c8904a', wl = '#f0c070', st = '#8a5a34', mo = '#a8a4c4';
    const rang = (x, y, a, len, w) => {
      for (const da of [-0.95, 0.95]) {
        const mx = x + Math.cos(a + da * 0.6) * len * 0.55, my = y + Math.sin(a + da * 0.6) * len * 0.55;
        p.ln([x, y, mx, my, x + Math.cos(a + da) * len, y + Math.sin(a + da) * len], w, wd); p.ln([x, y, mx, my], 1, wl);
      }
    };
    along([13, 12, 19, 7, 27, 4.4, 36, 4.6, 42, 7], 3.2, (x, y, tx, ty) => p.ln([x - tx * 0.9, y - ty * 0.9, x + tx * 0.9, y + ty * 0.9], 1, mo));
    rang(48, 13, -1.44, 10, 3.2);
    p.ln([55, 12, 58, 15, 57, 19], 1, mo); p.ln([41, 15, 42, 19, 46, 21], 1, mo);
    p.ln([40, 50, 52, 55, 62, 56], 3.6, rdd);
    p.e(27, 61, 11, 2.6, rdd); p.e(48, 60, 6, 2, rdd); p.b(39, 51, 8, 9, rd); p.ln([42, 56, 46, 60], 4, rd);
    p.ln([34, 30, 42, 33, 47, 28], 3, rdd);
    p.b(31, 37, 10, 14, rd, -0.45); p.e(27, 39, 6, 10, ch, -0.45);
    p.ln([33, 26, 26, 37, 31, 46], 1.6, st); rang(37, 43, -0.6, 6, 2);
    p.e(30, 9, 3, 7.5, rd, 0.7); p.e(30, 10, 1.5, 5, inn, 0.7); p.e(26, 10, 3, 7.5, rd, 0.5); p.e(26, 11, 1.5, 5, inn, 0.5);
    p.b(22, 19, 7.5, 7, rd); p.b(14, 22, 5.5, 4, rd); p.e(15, 24, 3.5, 1.8, ch); p.e(9, 21, 1.9, 1.5, '#2e2220');
    p.ln([16, 15.6, 24, 17], 1.4, rdd); p.eye(20, 18.4, 2);
    p.ln([30, 28, 21, 26, 12, 16], 3.6, rd); p.ci(11, 15, 2.4, rdd);
  }, q => {
    q.eye(20, 18.4, 2, '#4a3a5a');
    q.tufts(22, 19, 7.5, 7, '#5c628a', -2.6, -1.4, 3, 1.6);
  }, 0.95, 'Throws its boomerang in a great curve over the treetops and is already waiting when it comes back. It carries a spare in a sling, just in case.');

  /* Dronewood: a towering hollow trunk on root feet, its drone rolling out in great rings */
  redrawStage('dronewood', p => {
    const bk = '#7a4a2a', bd = '#5a3218', bl = '#a8703e', ho = '#1e0e08', oc = '#e0a040', lf = '#5a9a3a', ll = '#7ab850', sw = '#c89a60';
    p.ln([30, 52, 22, 58, 15, 62], 4.4, bd); p.ln([37, 54, 38, 62], 4.4, bd); p.ln([43, 51, 51, 57, 58, 62], 4.4, bd);
    p.ln([44, 30, 52, 22, 56, 13], 3, bd); p.e(57, 11, 4, 2.2, lf, -0.5); p.e(53, 17, 3, 1.6, ll, 0.4); p.e(60, 16, 2.6, 1.4, ll, 0.2);
    p.e(35, 36, 12, 22, bk, -0.35);
    for (const [x0, y0, x1, y1] of [[30, 18, 33, 54], [36, 16, 40, 54], [42, 22, 45, 50]]) p.ln([x0, y0, x1, y1], 1, bd);
    for (const y of [32, 40, 48]) p.ln([25, y + 3, 46, y - 4], 2, oc);
    p.e(22, 14, 11, 7.5, bl, -0.6); p.e(22, 14, 8, 5, ho, -0.6); p.ln([14, 18, 22, 7], 1.2, '#c88a50');
    for (const [x, y] of [[40, 44], [34, 52], [43, 34]]) p.ci(x, y, 1.3, ho);
    p.ln([26, 40, 15, 43, 9, 39], 3, bd); p.e(8, 37, 3.4, 1.8, lf, 0.4); p.e(12, 39.5, 2.4, 1.3, ll, -0.4);
    p.ln([25, 22, 31, 25.6], 1.4, bd); p.ln([37, 22.4, 32, 25.6], 1.4, bd);
    p.eye(28, 27.6, 2); p.eye(35, 27, 1.9);
    for (const [r, w] of [[6, 1.6], [10, 1.4], [14, 1.2]]) p.ln([14 - r * 0.6, 14 - r, 14 - r, 14, 14 - r * 0.6, 14 + r], w, sw);
  }, q => {
    q.eye(28, 27.6, 2, '#6a3a18'); q.eye(35, 27, 1.9, '#6a3a18');
  }, null, 'A towering hollow trunk that walks on its roots. When it hums, the drone rolls out across the plains for kilometres and lulls every listener into a deep sleep.');

  /* Billyblaze: a soot-black billy stomping along with one great flame roaring out of its top */
  redrawStage('billyblaze', p => {
    const bk = '#4a4a52', bkL = '#6a6a74', bkD = '#3a3a42', log = '#7a4a2a', logD = '#5a3418', boot = '#2a1a12', fo = '#f87a30', fy = '#f8d040', fr = '#e04a2a';
    p.ln([26, 48, 24, 55, 19, 60], 5, logD); p.e(16.5, 61, 5, 2.2, boot);
    p.ln([38, 48, 41, 55, 42, 60], 5, log); p.e(45, 61, 5, 2.2, boot);
    p.ln([19, 30, 18, 18, 24, 13, 38, 12, 45, 17, 46, 30], 1.6, '#8a8a94');
    p.p([18, 28, 15, 18, 20, 21, 21, 9, 26, 17, 29, 3, 34, 15, 38, 7, 40, 17, 46, 11, 45, 22, 48, 28], fr);
    p.p([21, 28, 21, 21, 25, 23, 28, 11, 32, 21, 37, 14, 39, 23, 43, 19, 43, 28], fo);
    p.p([25, 28, 27, 23, 30.5, 17, 34, 24, 38, 21, 40, 28], fy);
    p.ci(48, 9, 2.4, '#6a6a74'); p.ci(51, 5.4, 1.9, '#7a7a84'); p.ci(54.6, 2.6, 1.4, '#8a8a94');
    p.p([18, 27, 46, 28, 44, 50, 20, 50], bk); p.p([38, 27.7, 46, 28, 44, 50, 38, 50], bkD);
    p.e(32, 27.6, 14, 3.2, bkL); p.e(32, 50, 12, 2.6, bkD);
    p.ln([19, 34, 45, 35], 1.4, bkL); for (const x of [22, 28, 34, 40]) p.ci(x, 34.3, 0.8, '#8a8a94');
    p.p([25, 42, 39, 42.5, 37.5, 46.5, 26.5, 46], '#ff9a30'); p.p([27, 42.4, 37, 42.7, 36, 44.6, 28, 44.3], '#ffe080');
    for (const x of [29, 32, 35]) p.ln([x, 42.2, x, 46.2], 1, bkD);
    p.ln([24, 36.4, 30, 38], 1.4, '#1a1a20'); p.ln([39, 36.4, 33, 38], 1.4, '#1a1a20');
    p.eye(27, 39.4, 1.8); p.eye(36, 39.4, 1.8);
    p.ln([20, 36, 13, 40, 10, 32], 3.4, logD); p.ln([8, 40, 12, 22], 1.8, log);
    p.p([9, 23, 9, 15, 11.5, 18, 13, 10, 15, 19, 15, 23], fo); p.p([10.6, 23, 11, 18.6, 12.8, 16, 13.8, 23], fy);
    p.ci(10, 32, 2.6, boot);
    p.ln([44, 38, 51, 42, 55, 37], 3.4, logD); p.ci(56, 36.4, 2.8, boot);
  }, q => {
    q.eye(27, 39.4, 1.8, '#c84a1a'); q.eye(36, 39.4, 1.8, '#c84a1a');
  }, null, 'A soot-black billy that stomps from camp to camp with a fire roaring out of its top and a burning branch held high. Drovers say its whistle carries to the next station.');
})();
