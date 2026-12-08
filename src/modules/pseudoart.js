'use strict';
/* =========================================================
   WILDBOUND — pseudoart.js
   Sprites for the pseudo-legendary lines that needed new art, facing left like every sprite:
     Wedgetalon  a young eagle on a dead branch, stretching one wing up and back, beak open calling
     Aquilarch   diving in for the kill, wings swept back in a V, gold-armoured talons through a shattering rock
     Stormbank   a grumpy cloud bank over the sea, starting to tower, sparks crackling inside
     Hectorus    Hector the thunderstorm: a towering top sheared off by the wind, a glaring face in its dark base,
                 lightning-bolt arms
   and the leafy seadragon line (data in seadragon.js).
   (The other new pseudo-legendary line, the ash quoll, is drawn with the rest of it in linesart.js.)
     Driftlet    a tiny golden seadragon curled upright like a seahorse, a few leafy buds
     Frondrake   swimming level now, a tube snout, leafy fronds sprouting all along it
     Kelpwyrm    a great sea dragon rearing out of a whirlpool and roaring, its fronds fanned out
                 behind it like wings, a crown of kelp, trailing barbels and deep-sea lights
   Golden body with pale blue stripes, olive leaves with golden edges, like the real thing.
   Loaded after apexfinals.js (uses redrawStage from finals.js and the WK kit).
   ========================================================= */
(() => {
  const { taper } = WK;
  const gold = '#e8a23c', goldD = '#b06a24', goldL = '#f8cf74', stripe = '#cfe6f2',
    leaf = '#7e9a34', leafD = '#4e6820', leafL = '#b4c85a', edge = '#e8c060', fin = 'rgba(220,240,250,0.55)', bub = '#dff4ff';
  // a leafy lobe growing from (x, y) at angle a: L long, W wide, with notched edges and a vein
  const frond = (p, x, y, a, L, W, c = leaf, cd = leafD) => {
    const ux = Math.cos(a), uy = Math.sin(a), nx = -uy, ny = ux;
    const P = (t, s) => [x + ux * L * t + nx * W * s, y + uy * L * t + ny * W * s];
    p.p([P(0, 0.3), P(0.28, 0.95), P(0.42, 0.45), P(0.62, 0.85), P(0.76, 0.35), P(1, 0), P(0.76, -0.35), P(0.62, -0.85), P(0.42, -0.45), P(0.28, -0.95), P(0, -0.3)].flat(), c);
    p.ln([...P(0.05, 0), ...P(0.88, 0)], Math.max(0.5, W * 0.2), cd);
  };
  // a frond with a golden rim: the same shape a touch bigger underneath
  const rimFrond = (p, x, y, a, L, W) => { frond(p, x, y, a, L * 1.08, W * 1.15, edge, edge); frond(p, x, y, a, L, W); };
  const bubbles = (p, list) => { for (const [x, y, r] of list) { p.ci(x, y, r, bub); p.ci(x - r * 0.3, y - r * 0.3, r * 0.35, '#ffffff'); } };

  /* ---------------- Driftlet ---------------- */
  redrawStage('driftlet', p => {
    bubbles(p, [[14, 12, 1.4], [19, 7, 1], [11, 5, 0.8]]);
    // the curled tail, wrapped around a strand of weed
    p.ln([38, 62, 36, 50, 39, 40, 37, 30], 1.6, leafD);
    taper(p, [31, 44, 30, 50, 32, 55, 36, 56, 38, 52, 35, 50], 4.6, 1.4, gold);
    // leaves on the back and tail
    rimFrond(p, 33, 52, 0.9, 6, 2.6); rimFrond(p, 36, 31, -0.5, 7, 3); rimFrond(p, 37, 38, 0.25, 6.5, 2.8);
    rimFrond(p, 26, 38, 2.7, 6, 2.6);
    // the body, upright like a seahorse
    taper(p, [29, 24, 33, 31, 33, 38, 31, 45], 10, 5.4, gold);
    p.ln([33.6, 28, 35, 34, 34.4, 40, 32, 45], 1, goldD);
    for (const [x, y] of [[29, 29], [30, 34], [30, 39], [29.6, 43]]) p.ln([x - 3, y + 0.4, x + 3, y - 0.4], 0.8, stripe);
    // a see-through dorsal fin
    p.e(36.2, 34, 2, 4, fin, 0.2);
    // the head and its long tube snout
    taper(p, [25, 21.6, 17, 22.4, 11, 23.6], 3.6, 2.4, gold); p.ln([12, 24.6, 22, 23.6], 0.7, goldD);
    p.e(11, 23.6, 1.2, 1.4, goldD);
    p.e(28, 21, 5.2, 4.2, gold); p.e(27, 19.6, 3, 1.6, goldL);
    rimFrond(p, 30, 17, -1.9, 6, 2.8); rimFrond(p, 32.6, 19, -1.1, 5, 2.4);
    p.ln([24, 23.4, 31, 23.4], 0.7, stripe);
    p.ci(27, 20.6, 1.5, '#1a1a24'); p.ci(26.5, 20.1, 0.5, '#ffffff');
  }, q => { q.px(26.5, 20.1, '#ffffff'); }, 0.72);

  /* ---------------- Frondrake ---------------- */
  redrawStage('frondrake', p => {
    bubbles(p, [[8, 12, 1.4], [13, 7, 1], [6, 4, 0.8], [58, 20, 1]]);
    // the tail, sweeping down and curling under
    taper(p, [46, 34, 53, 38, 57, 45, 54, 51, 49, 50], 6.4, 1.4, gold);
    rimFrond(p, 56, 44, 0.3, 8, 3.4); rimFrond(p, 51, 51, 2.0, 7, 3); rimFrond(p, 53, 37, -0.9, 7, 3);
    // leaves under the belly
    rimFrond(p, 27, 36, 2.1, 9, 3.8); rimFrond(p, 39, 37, 1.5, 9, 3.6);
    // the body, swimming level
    taper(p, [18, 26, 26, 30, 36, 33, 46, 34], 11, 7, gold);
    p.ln([20, 30.4, 28, 34, 38, 36.4, 46, 37], 1, goldD);
    p.ln([20, 23, 28, 26.4, 38, 29.4, 46, 31], 1, goldL);
    for (const x of [24, 29, 34, 39, 43]) p.ln([x - 1, 28 + (x - 24) * 0.25, x + 0.6, 34 + (x - 24) * 0.12], 0.8, stripe);
    // leaves on the back, and a see-through dorsal fin
    p.e(36, 27.6, 5, 2.2, fin, 0.25);
    rimFrond(p, 28, 26, -1.6, 10, 4); rimFrond(p, 40, 29, -1.2, 9, 3.6);
    // the head and long tube snout
    taper(p, [12, 24.4, 6, 26, 2, 27.4], 4, 2.6, gold); p.ln([3, 28.4, 11, 26.8], 0.7, goldD);
    p.e(2, 27.4, 1.2, 1.5, goldD);
    p.e(15, 23.6, 5.6, 4.4, gold, -0.2); p.e(14, 22, 3.2, 1.6, goldL, -0.2);
    rimFrond(p, 17, 19, -2.0, 9, 3.6); rimFrond(p, 20, 21, -1.2, 7, 3);
    p.ln([11, 26.4, 19, 25.6], 0.7, stripe);
    p.ci(13.4, 22.8, 1.6, '#1a1a24'); p.ci(12.9, 22.3, 0.55, '#ffffff');
  }, q => { q.px(12.9, 22.3, '#ffffff'); }, 0.9);

  /* ---------------- Kelpwyrm ---------------- */
  // Rearing up out of a whirlpool and roaring: its leafy fronds spread behind it like great wings,
  // a crown of kelp sweeps back from its head, long barbels trail from its jaw, and lights glow
  // along its body like the deep sea's
  redrawStage('kelpwyrm', p => {
    const sea = '#2f7fb0', seaD = '#1e5a88', seaL = '#6ec0e8', foam = '#e8f8ff', glo = '#7ff6ff', mouth = '#7a2438', tooth = '#fff6e0';
    bubbles(p, [[10, 6, 1.2], [6, 12, 0.9], [62, 6, 1.1], [58, 2, 0.8]]);
    // the frond wings, fanned out from its shoulders
    rimFrond(p, 36, 30, -1.15, 26, 9); rimFrond(p, 38, 32, -0.6, 25, 8.6); rimFrond(p, 40, 35, -0.05, 20, 7);
    p.ln([37, 31, 46, 12], 0.7, edge); p.ln([39, 33, 58, 23], 0.7, edge);
    // the tail breaking the water on the far side, curling up
    taper(p, [52, 60, 56, 52, 61, 47, 62, 41, 59, 37.4], 7.4, 1.8, gold);
    rimFrond(p, 61, 47, 0.4, 6, 2.6); rimFrond(p, 61, 40, -0.9, 6, 2.6);
    // the body, rising from the whirlpool and arching up into the neck
    taper(p, [46, 60, 45, 49, 40, 40, 33, 32, 26, 25, 20, 19], 15, 8, gold);
    p.ln([39, 58, 38, 49, 33, 41.6, 27, 34, 21, 27], 1.4, goldL);
    p.ln([52, 58, 51.4, 48, 46, 39, 39, 30.4, 31, 22.6], 1.2, goldD);
    for (const [x, y, a] of [[24, 27, 0.75], [28.6, 32, 0.68], [33, 36.6, 0.55], [37.6, 41.4, 0.38], [40.6, 47, 0.18], [41.6, 53, 0.04]]) {
      const c = Math.cos(a) * 3.4, s = Math.sin(a) * 3.4; p.ln([x - c, y + s, x + c, y - s], 1, stripe);
    }
    // the deep-sea lights along its flank
    for (const [x, y] of [[30, 30, ], [35, 35], [40, 40.6], [43, 46.4], [44.6, 52.4], [26, 26]]) { p.ci(x + 3, y - 1, 1.1, glo); p.ci(x + 2.8, y - 1.2, 0.45, '#ffffff'); }
    // fronds along its back and hanging from its chest
    rimFrond(p, 31, 26, -0.5, 9, 3.6); rimFrond(p, 45, 41, 0.1, 8, 3.2);
    rimFrond(p, 32, 39, 2.6, 8, 3.2);
    // the whirlpool round its base, spray flying
    p.p([18, 64, 18, 57, 26, 54.6, 36, 55, 46, 53.4, 56, 55, 64, 54, 64, 64], sea);
    p.p([22, 64, 24, 60, 34, 58, 46, 57.6, 58, 59, 62, 64], seaD);
    for (const c of [[22, 58, 30, 56.4, 38, 57.4], [48, 59.6, 56, 58.2, 61, 59.4], [28, 61.6, 38, 60.4, 46, 61.6]]) p.ln(c, 1, seaL);
    p.e(38, 55.2, 6, 1.6, foam); p.e(52.6, 55.4, 5, 1.4, foam); p.e(58, 57.6, 3, 1, foam);
    for (const [x, y, r] of [[32, 50, 1.1], [34.4, 47, 0.8], [54, 50, 1], [57, 46.6, 0.8], [29, 52.6, 0.7], [50, 47, 0.6]]) p.ci(x, y, r, foam);
    // the crown of kelp sweeping back from its head
    rimFrond(p, 19, 12, -1.25, 11, 3.8); rimFrond(p, 21, 13, -0.6, 12, 4.2); rimFrond(p, 22, 17, -0.1, 10, 3.8); rimFrond(p, 17, 12, -1.9, 8, 3);
    // the long barbels trailing from its jaw
    taper(p, [9, 23, 7, 29, 9, 34, 6, 39], 1.4, 0.5, leafD); frond(p, 6, 39, 1.9, 5, 2);
    taper(p, [12, 24, 13, 30, 11, 35], 1.2, 0.5, leafD); frond(p, 11, 35, 1.6, 4, 1.6);
    // the head, jaws flung wide in a roar
    p.e(17, 18, 7.4, 5.8, gold, -0.35);
    p.p([14, 12.6, 6, 12.4, 1.6, 14.4, 2.4, 16.4, 9, 17, 15, 17.6], gold);
    p.ln([3, 13.6, 9, 12.2, 15, 12.2], 0.9, goldL);
    p.p([14, 21, 7, 22, 2.6, 25, 3.4, 26.8, 9, 25.6, 16, 23], goldD);
    p.p([2.4, 16.4, 9, 17, 15, 17.6, 16, 21, 14, 21, 7, 22, 2.6, 25], mouth);
    for (const x of [3.6, 6, 8.4, 10.8]) p.p([x - 0.7, 16.5 + (x - 3) * 0.08, x, 18.6 + (x - 3) * 0.08, x + 0.7, 16.6 + (x - 3) * 0.08], tooth);
    for (const x of [4.4, 7, 9.6]) p.p([x - 0.7, 24.4 - (x - 4) * 0.3, x, 22.4 - (x - 4) * 0.3, x + 0.7, 24.2 - (x - 4) * 0.3], tooth);
    p.ci(2.4, 13.6, 0.6, '#5a2a1a');
    // a brow ridge over a blazing golden eye
    p.ln([12, 14.6, 16, 12.6, 21, 13.8], 1.6, goldD);
    for (const y of [19.4, 21.4]) p.ln([16, y, 22, y - 1.4], 0.7, stripe);
    p.glowEye(16, 15.6, 1.8, '#f6c040');
  }, q => {
    q.glow(16, 15.6, 1.6, '#ffd860'); q.px(15.4, 15, '#ffffff');
    for (const [x, y] of [[33, 29], [38, 34], [43, 39.6], [46, 45.4], [47.6, 51.4]]) q.glow(x, y, 1, '#a8fcff');
  }, 0.94);

  /* ---------------- the wedge-tailed eagle line ---------------- */
  const EG = { wf: '#2e1c12', wn: '#4a3020', cv: '#6a4630', dk: '#583822', ch: '#7a5638', mot: '#b8946a', gd: '#e8b050', gdl: '#f8d890',
    bk: '#f0d060', bkd: '#b08a2a', ft: '#e8c040', tl: '#16100c', inn: '#a83a3a' };
  // primary feathers spread like fingers from the wing tip (x, y), fanning between angles a0 and a1
  const fingers = (p, x, y, a0, a1, n, len, w, c) => {
    for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / (n - 1); taper(p, [x, y, x + Math.cos(a) * len, y + Math.sin(a) * len], w, 0.6, c); }
  };

  // a wing built from real feather layers: S shoulder, W wrist, T wing tip (the leading edge), feathers
  // trailing at angle a, L the length of the secondaries. Primaries fan from the hand, secondaries hang
  // from the arm, lighter coverts with scalloped edges lie over their roots.
  const wingF = (p, S, W, T, a, L, C) => {
    const lerp = (A, B, t) => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t];
    const ta = Math.atan2(T[1] - W[1], T[0] - W[0]), hand = Math.hypot(T[0] - W[0], T[1] - W[1]);
    const dx = Math.cos(a), dy = Math.sin(a);
    for (let i = 4; i >= 0; i--) {
      const u = i / 4, b = lerp(W, T, 0.15 + 0.55 * u), ang = a + (ta - a) * (0.3 + 0.7 * u), len = L * 1.1 + hand * 0.5 * u;
      taper(p, [b[0], b[1], b[0] + Math.cos(ang) * len, b[1] + Math.sin(ang) * len], 3.6, 1.3, i % 2 ? C.pri : C.pri2);
    }
    for (let i = 0; i < 6; i++) {
      const b = lerp(S, W, 0.08 + i * 0.17);
      taper(p, [b[0], b[1], b[0] + dx * L, b[1] + dy * L], 4, 2.8, i % 2 ? C.sec : C.sec2);
      p.ci(b[0] + dx * L, b[1] + dy * L, 1.3, i % 2 ? C.sec : C.sec2);
    }
    const H = lerp(W, T, 0.4), o = (pt, k) => [pt[0] + dx * L * k, pt[1] + dy * L * k];
    taper(p, [...o(S, 0.22), ...o(W, 0.22), ...o(H, 0.15)], L * 0.62, L * 0.3, C.cov);
    for (let i = 0; i < 5; i++) { const b = o(lerp(S, W, 0.12 + i * 0.19), 0.48); p.e(b[0], b[1], 1.6, 1.1, C.mot, a); }
    for (let i = 0; i < 4; i++) { const b = o(lerp(S, W, 0.2 + i * 0.2), 0.2); p.e(b[0], b[1], 1.2, 0.9, C.mot, a); }
    p.ln([...S, ...W, ...lerp(W, T, 0.55)], 1.6, C.edge);
  };
  const EW = { edge: '#24160e', cov: '#7a5436', mot: '#a8825a', sec: '#3a2416', sec2: '#4a3020', pri: '#24160e', pri2: '#30200f' };

  // Wedgetalon: a young eagle perched on a dead branch, stretching one wing up and back to show off
  // its new flight feathers, beak open calling; still mottled, the first gold coming in on its nape
  redrawStage('wedgetalon', p => {
    const E = EG, br = '#8a7a68', brd = '#5e5244', brl = '#b0a28e';
    // the stretched wing, raised up and back behind it
    wingF(p, [38, 30], [47, 17], [58, 4], 0.75, 10, EW);
    // the dead branch it grips
    p.ln([1, 55, 22, 51.6, 44, 49, 63, 46.4], 4.2, br); p.ln([2, 53.6, 22, 50.2, 44, 47.6, 62, 45], 1, brl);
    p.ln([50, 48, 56, 52, 58, 56], 1.8, brd); p.ci(14, 53, 1.2, brd);
    // the wedge tail, hanging down behind the branch, barred
    p.p([33, 46, 41, 46, 46, 60, 40.4, 63.6, 35, 60], E.wn);
    for (const y of [51, 55, 59]) p.ln([34.6 + (y - 51) * 0.2, y, 43 + (y - 51) * 0.3, y - 0.5], 0.8, E.wf);
    // the body, upright, a mottled pale chest
    p.b(33, 38, 8.6, 11.4, E.dk, 0.12); p.e(30, 40, 4.8, 8, E.ch, 0.12);
    for (const [x, y] of [[29, 36], [31, 40], [28, 43], [31, 46], [30, 33]]) p.ln([x - 1.2, y - 0.8, x, y, x + 1.2, y - 0.8], 0.9, E.mot);
    // the near wing, folded, its feathers in rows
    p.p([33, 30, 40, 31, 43, 40, 42, 50, 38, 55, 35, 48], E.wn);
    for (const [x, y] of [[37, 33], [40, 36], [37.6, 39], [40.6, 42], [38, 45.6], [40, 49]]) p.e(x, y, 1.7, 1.1, E.mot, 0.9);
    p.ln([40, 46, 39, 54], 1.2, EW.pri); p.ln([42, 44, 41.6, 51], 1.2, EW.pri);
    // feathered legs and yellow feet clamped on the branch
    p.b(30, 48.4, 3.4, 3, E.dk); p.b(35, 48, 3.2, 2.8, E.dk);
    for (const [x, y] of [[29, 51.2], [35, 50.6]]) { p.r(x - 2.6, y, 5.2, 1.6, E.ft); for (const d of [-2.4, 0, 2.4]) p.p([x + d - 0.6, y + 1.4, x + d + 0.8, y + 1.4, x + d - 0.2, y + 3.4], E.tl); }
    // the first gold on its nape
    p.p([28, 22, 34, 22, 36, 27, 31, 28], E.gd); p.ln([30, 23, 34, 23.4], 0.8, E.gdl);
    // the head turned to call, beak open
    p.b(27, 25, 6, 5.4, E.cv);
    p.p([23, 22.4, 16, 23.6, 14, 26.4, 16, 26, 18, 25.4, 22, 26], E.bk); p.p([14, 26.4, 15.4, 28, 16.4, 26], E.wf);
    p.p([22, 27.6, 17, 28, 18.4, 30.2, 23, 29.4], E.bkd);
    p.p([16, 26, 22, 26, 22, 27.6, 17, 28], E.inn);
    p.e(23.4, 24, 1.8, 1.3, E.ft);
    p.ln([21.6, 21, 27, 20.2, 30.4, 21.6], 1.4, E.wf);
    p.eye(25.8, 23.2, 1.6);
  }, q => {
    q.eye(25.8, 23.2, 1.6, '#c8781e');
    q.feathers(33, 38, 7.6, 10, '#3e2818', 3, 2.4);
    q.ln([16.6, 24.4, 20, 23.6], 1, '#fff0a0');
  }, 0.92);

  // Aquilarch: diving in for the kill. Wings swept back in a great V, armoured talons thrust forward
  // through a shattering rock, a mane of golden hackles flared, eyes burning
  redrawStage('aquilarch', p => {
    const E = EG, rk = '#8a8070', rkd = '#5a5246', rkl = '#b4aa98', wind = 'rgba(255,255,255,0.6)', arm = '#c89a3a';
    const EF = { edge: '#1c110a', cov: '#5e3e26', mot: '#8a6644', sec: '#2a1a10', sec2: '#341f12', pri: '#1a100a', pri2: '#24160c' };
    // streaks of wind trailing the dive
    for (const L of [[46, 48, 62, 40], [40, 54, 58, 47], [52, 42, 63, 35], [6, 16, 18, 9], [2, 24, 12, 18]]) p.ln(L, 0.8, wind);
    // the far wing, swept back and up
    wingF(p, [32, 28], [37, 14], [43, 1], 0.35, 8, EF);
    // the wedge tail fanned out behind
    p.p([44, 33, 54, 26, 63, 29, 57, 37, 48, 39], E.wn);
    for (const t of [0.3, 0.6]) p.ln([46 + t * 4, 35 - t * 6, 56 + t * 4, 31 + t * 2], 0.8, E.wf);
    // the body, angled down into the dive
    p.e(35, 36, 14, 8.4, E.dk, -0.42); p.e(30, 40, 9, 5, E.ch, -0.42);
    for (const [x, y] of [[26, 41], [30, 42], [34, 39], [29, 37.6], [37, 36]]) p.ln([x - 1.2, y - 0.8, x, y, x + 1.2, y - 0.8], 0.9, '#a07a50');
    // the near wing, a huge blade of feathers swept back over it, a gold bar along its leading edge
    wingF(p, [29, 32], [44, 18], [62, 3], 0.62, 11, EW);
    p.ln([30, 31, 37, 25, 43, 19.6], 1.4, E.gd);
    p.ln([47, 26, 51, 22.6], 0.8, '#d8c0a0');
    // rock shattering under its talons
    for (const [pts, c] of [[[2, 58, 8, 54, 14, 56, 13, 62, 4, 63], rk], [[14, 60, 20, 57, 25, 60, 22, 64, 15, 64], rkd], [[4, 49, 7, 47, 8, 50], rkl], [[22, 51, 25, 50, 25, 53], rk], [[1, 52, 3, 51, 3, 54], rkd]]) p.p(pts, c);
    p.ln([8, 55, 10, 59, 9, 62], 0.8, rkd); p.ln([17, 58, 19, 61], 0.8, '#3e3830');
    // the legs thrust forward, gold-scaled like armour, talons wide
    taper(p, [30, 42, 24, 48, 17, 52], 6.6, 4.4, E.dk); taper(p, [34, 42, 29, 49, 24, 54], 6, 4, E.wf);
    for (const [x, y] of [[16, 52.6], [23.4, 54.6]]) {
      p.e(x, y, 3, 2.2, E.ft); p.ln([x + 2, y - 1.4, x - 1.6, y + 0.4], 0.8, arm);
      for (const [dx, dy, a] of [[-2.4, 0, 2.5], [-1.4, 1.8, 2.0], [0.8, 2, 1.6], [2.4, 0.6, 1.1]]) {
        const cx = x + dx, cy = y + dy; p.p([cx - 0.8, cy, cx + Math.cos(a) * 4, cy + Math.sin(a) * 4, cx + 0.8, cy - 0.4], E.tl);
      }
    }
    // the golden mane flared back from its nape
    for (const [x, y, a, l] of [[24, 24, -1.2, 9], [27, 25, -0.8, 10], [30, 27, -0.45, 9], [26, 28, -0.2, 8], [22, 26, -1.6, 7], [29, 30, 0.05, 7]]) taper(p, [x, y, x + Math.cos(a) * l, y + Math.sin(a) * l], 3.4, 0.6, E.gd);
    for (const [x, y, a, l] of [[25, 25, -1.0, 6], [28, 27, -0.55, 6]]) taper(p, [x, y, x + Math.cos(a) * l, y + Math.sin(a) * l], 1.4, 0.4, E.gdl);
    // the head, beak wide in a war cry
    p.b(21, 31, 7, 6, E.cv, -0.3);
    p.p([16, 27.4, 8, 28.4, 5, 31.6, 7, 31.6, 9.6, 30.6, 15, 31.6], E.bk); p.p([5, 31.6, 6.4, 33.6, 7.6, 31.6], E.wf);
    p.p([15, 33.6, 9, 34.4, 10, 37, 16.6, 35.6], E.bkd);
    p.p([7.6, 31.6, 15, 31.6, 15, 33.6, 9, 34.4], E.inn);
    p.e(16.6, 28.8, 2, 1.4, E.ft);
    p.ln([13.6, 25.6, 19.6, 24.4, 24.6, 26.4], 1.8, E.wf);
    p.glowEye(18.6, 27.8, 1.7, '#ffa628');
  }, q => {
    q.glow(18.6, 27.8, 1.6, '#ffc060');
    q.feathers(35, 37, 10, 6, '#3e2818', 3.2, 2.6);
    q.ln([9, 29.2, 13, 28.6], 1, '#fff0a0');
    for (const [x, y] of [[27, 16], [31, 17]]) q.px(x, y, '#fff6c8');
  }, 0.96, 'It dives on its prey from so high up that the air screams around its wings. Its talons strike harder than a falling boulder.');

  /* ---------------- the Hector thunderstorm line ---------------- */
  const ST = { wh: '#f2f5fa', lt: '#d6dde9', md: '#a9b3c6', dk: '#6c7690', base: '#454c62', bolt: '#fff06a', boltL: '#ffffff', sea: '#2f7fb0', seaL: '#7ec8ea' };
  // a heap of cloud puffs: each is a shadow circle a little lower, the cloud itself, then a highlight
  const puffsC = (p, list, top, mid, low) => {
    for (const [x, y, r] of list) p.ci(x + 0.6, y + r * 0.35, r, low);
    for (const [x, y, r] of list) p.ci(x, y, r, mid);
    for (const [x, y, r] of list) p.ci(x - r * 0.25, y - r * 0.3, r * 0.62, top);
  };
  const bolt = (p, pts, w) => { p.ln(pts, w, ST.bolt); p.ln(pts, w * 0.4, ST.boltL); };

  // Stormbank: a cloud bank grumbling over the sea, starting to tower, drizzle under it, sparks inside
  redrawStage('stormbank', p => {
    // the sea, with drizzle falling into it
    p.p([0, 54, 64, 54, 64, 64, 0, 64], ST.sea); p.ln([0, 54.4, 64, 54.4], 0.8, ST.seaL);
    for (const x of [16, 22, 28, 34, 40, 46]) p.ln([x, 46, x - 2.4, 53], 0.7, 'rgba(200,220,240,0.7)');
    for (const [x, y] of [[20, 57], [33, 59], [44, 57]]) p.e(x, y, 2.4, 0.6, ST.seaL);
    // the bank: a wide low base, puffs heaping up into the first tower
    p.e(32, 44, 27, 4.4, ST.dk);
    puffsC(p, [[10, 39, 6.4], [19, 38, 8], [30, 37, 9], [41, 38, 8], [51, 39, 7], [56, 41, 5]], ST.wh, ST.lt, ST.md);
    puffsC(p, [[22, 30, 7], [32, 27, 8.4], [42, 30, 7]], ST.wh, ST.lt, ST.md);
    puffsC(p, [[30, 19, 6], [37, 20, 5]], ST.wh, ST.lt, ST.md);
    p.e(32, 45, 24, 2.4, ST.base);
    // a grumpy face
    p.ln([22, 31, 27.6, 33.4], 1.4, ST.base); p.ln([42, 31, 36.4, 33.4], 1.4, ST.base);
    p.ci(25.4, 35, 2.2, ST.base); p.ci(38.6, 35, 2.2, ST.base);
    p.glowEye(25.4, 35, 1.5, '#ffe14a'); p.glowEye(38.6, 35, 1.5, '#ffe14a');
    p.ln([27, 41, 30, 39.6, 34, 39.6, 37, 41], 1.2, ST.base);
    // sparks crackling through it
    bolt(p, [49, 36, 47, 40, 50, 41, 48, 45], 1.2); bolt(p, [12, 34, 14, 37.6, 11.6, 38.4, 13.4, 42], 1);
    bolt(p, [36, 14, 34.6, 16.6, 37, 17], 0.8);
  }, q => {
    q.glow(25.4, 35, 1.4, '#fff4a0'); q.glow(38.6, 35, 1.4, '#fff4a0');
    q.glow(49, 40, 2, '#fff6b0'); q.glow(12.6, 38, 1.6, '#fff6b0');
  }, 0.94);

  // Hectorus: Hector the thunderstorm, towering over a little island. An anvil of cloud spreads across
  // the top, a face glares out of its dark base, and its arms are bolts of lightning striking the sea
  redrawStage('hectorus', p => {
    // the sea and an island with two palms
    p.p([0, 55, 64, 55, 64, 64, 0, 64], ST.sea); p.ln([0, 55.4, 64, 55.4], 0.8, ST.seaL);
    p.p([2, 56, 6, 52.6, 14, 52, 20, 54, 22, 56], '#3a5a2a'); p.e(12, 56.2, 10, 0.8, '#e8d8a0');
    for (const [x, h, l] of [[8, 9, -1], [14, 7, 1]]) {
      p.ln([x, 53, x + l * 1.4, 53 - h], 0.9, '#6a4a2a');
      const tx = x + l * 1.4, ty = 53 - h;
      for (const a of [-2.8, -2.2, -1.2, -0.4, 0.2]) p.ln([tx, ty, tx + Math.cos(a) * 3.4, ty + Math.sin(a) * 3.4 + 1], 0.9, '#2e5a24');
    }
    // rain shafts under the storm
    for (const x of [24, 29, 34, 39, 44]) p.ln([x, 46, x - 3, 55], 1.2, 'rgba(150,170,200,0.55)');
    // the top boils up and spreads, sheared off to one side by the high winds, thinning into wisps
    for (const [x, y, rx, ry] of [[50, 9, 12, 3], [58, 10, 6, 2]]) p.e(x, y, rx, ry, 'rgba(226,232,242,0.75)');
    puffsC(p, [[58, 9, 3.2], [52, 8.4, 4.6], [45, 8, 5.8], [37, 7.4, 6.6], [28, 8.4, 6.2], [20, 10.6, 4.8], [14, 13, 3.4]], ST.wh, ST.lt, ST.md);
    // the tower: dark at the base, bright at the top
    puffsC(p, [[27, 17, 6.4], [36, 15.6, 7.4], [44, 17.4, 5.4], [29, 21, 7], [37, 21.6, 7.4]], ST.wh, ST.lt, ST.md);
    puffsC(p, [[24, 29, 8], [34, 27, 9], [43, 30, 7.6]], ST.lt, ST.md, ST.dk);
    puffsC(p, [[18, 39, 8], [29, 37, 10], [40, 37, 10], [49, 40, 7.6]], ST.md, ST.dk, ST.base);
    p.e(33, 45, 20, 3.6, ST.base);
    // lightning glowing inside the cloud
    for (const [x, y, r] of [[36, 25, 3.4], [26, 31, 2.6], [44, 34, 2.4]]) p.ci(x, y, r, 'rgba(255,244,150,0.45)');
    // the lightning arms, striking the sea on either side
    bolt(p, [16, 42, 11, 46, 14, 47, 8, 52, 11, 52.6, 5, 56.6], 2.2);
    bolt(p, [50, 42, 55, 46, 52, 47.4, 58, 51, 55, 52, 61, 56.6], 2.2);
    for (const [x, y] of [[5, 57], [61, 57]]) p.e(x, y, 3, 0.8, '#fff6b0');
    // a face glaring out of the dark base: burning eyes and a jagged mouth of light
    p.ln([23, 34, 29.6, 37], 1.8, '#2c3040'); p.ln([43, 34, 36.4, 37], 1.8, '#2c3040');
    p.glowEye(27, 38.6, 1.9, '#fff06a'); p.glowEye(39, 38.6, 1.9, '#fff06a');
    p.p([26, 42, 29, 44.4, 31, 42.6, 33, 44.6, 35, 42.6, 37, 44.4, 40, 42, 37, 43, 35, 41.6, 33, 43, 31, 41.6, 29, 43], ST.bolt);
  }, q => {
    q.glow(27, 38.6, 1.8, '#fff8b0'); q.glow(39, 38.6, 1.8, '#fff8b0');
    for (const [x, y] of [[36, 25], [11, 49], [55, 49], [33, 43]]) q.glow(x, y, 2, '#fff6b0');
  }, 0.98, 'A thunderstorm taller than any mountain, which rises over the same islands almost every afternoon. Its arms are lightning, and pilots steer well around it.');
})();

