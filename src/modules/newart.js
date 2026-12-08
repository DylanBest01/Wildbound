'use strict';
/* =========================================================
   WILDBOUND — newart.js
   Sprites for the seven lines in newlines.js, facing left like every sprite:
     Fuselet / Sparkwick / Pyrocket   a firecracker with arms / a little rocket with fists and a grin / a big space rocket lifting off
     Rimespore / Frostcap / Glacimanita   a frosty toadstool / a waddling ice-crusted mushroom / a giant icy toadstool
     Flurrabit / Blizzhare            a white snow bunny / a hare racing with a blizzard behind it
     Tinkit / Cogwind / Dynamech      a wind-up tin toy / an upright clockwork critter / a clockwork giant with a dynamo heart
     Salamite / Pyromander            a spotted black salamander on coals / a big one with ember spots and flames down its back
   Also drops any wild encounter for a Wildling that no longer exists (the cut pelican and cuttlefish lines).
   Loaded after pseudoart.js (uses redrawStage from finals.js and the WK kit).
   ========================================================= */
for (const M of Object.values(MAPS)) if (Array.isArray(M.encounters)) M.encounters = M.encounters.filter(e => SPECIES[e.sp]);
(() => {
  const { taper } = WK;
  const bolt = (p, pts, w = 1.2) => { p.ln(pts, w, '#fff06a'); p.ln(pts, w * 0.4, '#ffffff'); };
  const star = (p, x, y, r, c, c2) => { p.p([x, y - r, x + r * 0.3, y - r * 0.3, x + r, y, x + r * 0.3, y + r * 0.3, x, y + r, x - r * 0.3, y + r * 0.3, x - r, y, x - r * 0.3, y - r * 0.3], c); if (c2) p.ci(x, y, r * 0.3, c2); };
  const shadow = (p, x, y, rx) => p.e(x, y, rx, rx * 0.12, 'rgba(30,30,40,0.22)');

  /* ---------------- the living firework ---------------- */
  const FW = { red: '#d83a3a', redd: '#9a2228', gold: '#f0c040', paper: '#f4e6c8', cord: '#8a5a32', cordd: '#5a3a1e', sp: '#ffd84a', sp2: '#ff8a2a' };
  const sparks = (p, x, y, n, r) => { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; p.ln([x + Math.cos(a) * r * 0.4, y + Math.sin(a) * r * 0.4, x + Math.cos(a) * r, y + Math.sin(a) * r], 0.8, i % 2 ? FW.sp : FW.sp2); } };
  redrawStage('fuselet', p => {
    shadow(p, 32, 60, 13);
    // a firecracker: a paper tube with gold bands, little arms, sparking from the fuse on its head
    p.ln([26, 58, 25, 52], 3, FW.redd); p.ln([37, 58, 38, 52], 3, FW.redd);
    p.r(22, 28, 20, 26, FW.red); p.r(22, 28, 4, 26, FW.redd); p.r(38, 28, 4, 26, '#e85a50');
    for (const y of [31, 50]) p.r(21, y, 22, 2.4, FW.gold);
    p.e(32, 28, 10, 2.4, FW.paper); p.e(32, 28, 7, 1.4, '#d8c8a4');
    p.ln([20, 38, 14, 42, 12, 38], 2.4, FW.red); p.ln([44, 38, 50, 42, 52, 37], 2.4, FW.red);
    p.ln([32, 27, 33, 22, 30, 18], 1.6, FW.cord);
    sparks(p, 30, 15, 10, 8); star(p, 30, 15, 4, FW.sp);
    p.ci(27.6, 39, 2.2, '#ffffff'); p.ci(35, 39, 2.2, '#ffffff'); p.ci(27.2, 39.4, 1.2, '#2a0a0a'); p.ci(34.6, 39.4, 1.2, '#2a0a0a');
    p.p([28, 44, 35, 44, 31.6, 47], '#5a1414');
    bolt(p, [12, 26, 10, 30, 13, 31, 11, 35], 1); bolt(p, [52, 24, 55, 28, 52, 29, 54, 33], 1);
  }, q => { q.glow(30, 15, 3, '#fff2a0'); q.px(26.9, 38.6, '#ffffff'); q.px(34.3, 38.6, '#ffffff'); }, 0.8,
    'A little firecracker with a sparking fuse on its head. It fizzes with excitement at everything, which keeps burning its fuse shorter.');
  // Sparkwick is drawn along its own axis: u runs from the nozzle (0) to the nose tip (40), v across the body
  const RK = (u, v) => [41 - 0.6 * u + 0.8 * v, 43 - 0.8 * u - 0.6 * v];
  const burst = (p, x, y, r, c, c2) => {
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * Math.PI * 2 + 0.2, cs = Math.cos(a), sn = Math.sin(a);
      p.ln([x + cs * r * 0.3, y + sn * r * 0.3, x + cs * r, y + sn * r], 0.7, c); p.ci(x + cs * r * 1.1, y + sn * r * 1.1, 0.7, c2);
    }
    p.ci(x, y, r * 0.2, c2);
  };
  redrawStage('sparkwick', p => {
    // Fuselet grown up: a roaring little rocket with a big angry grin, blasting up and to the left,
    // fists crackling with charge, fins kicked out like legs, fireworks bursting in the sky behind it
    const P = (pts, c) => p.p(pts.flatMap(([u, v]) => RK(u, v)), c);
    const Ln = (pts, w, c) => p.ln(pts.flatMap(([u, v]) => RK(u, v)), w, c);
    const Ci = (u, v, r, c) => { const [x, y] = RK(u, v); p.ci(x, y, r, c); };
    burst(p, 52, 11, 9, '#ff6ad0', '#ffd8f4'); burst(p, 9, 42, 7, '#6ad8ff', '#e4faff'); burst(p, 57, 34, 5, '#a8ff6a', '#f2ffd8');
    for (const [x, y, r] of [[58, 61, 5], [53, 63, 4], [62, 55, 3]]) p.ci(x, y, r, 'rgba(210,200,220,0.55)');
    // the exhaust: a long roaring plume, white-hot at the core
    P([[2, -6.2], [-5, -7.6], [-11, -6.4], [-15, -8.4], [-17, -4.6], [-24, -5.6], [-21, -1.8], [-29, 0], [-21, 1.8], [-24, 5.6], [-17, 4.6], [-15, 8.4], [-11, 6.4], [-5, 7.6], [2, 6.2]], '#ff5a1a');
    P([[2, -4.4], [-6, -5.4], [-12, -4], [-17, -2], [-22, 0], [-17, 2], [-12, 4], [-6, 5.4], [2, 4.4]], '#ffa030');
    P([[2, -2.8], [-6, -3], [-13, 0], [-6, 3], [2, 2.8]], '#ffe070');
    P([[2, -1.3], [-4, -1.3], [-7, 0], [-4, 1.3], [2, 1.3]], '#ffffff');
    // fins kicked out like legs, and the nozzle
    P([[7, -6.2], [-1, -13.4], [-4, -12.6], [0, -6.2]], FW.redd); P([[7, 6.2], [-1, 13.4], [-4, 12.6], [0, 6.2]], FW.redd);
    P([[1.4, -6.4], [1.4, 6.4], [-1.6, 4.6], [-1.6, -4.6]], '#4a3a40');
    // the body, lit from the right
    P([[0, -6.4], [28, -7.8], [28, 7.8], [0, 6.4]], FW.red);
    P([[0, 3.4], [28, 4.4], [28, 7.8], [0, 6.4]], '#f26a5e');
    P([[0, -6.4], [28, -7.8], [28, -5.8], [0, -4.8]], FW.redd);
    for (const u of [4, 24]) P([[u, -6.7], [u + 2.2, -6.9], [u + 2.2, 6.9], [u, 6.7]], FW.gold);
    // the nose cone, banded blue for its spark, with a crown of sparks at the tip
    P([[27.6, -7.9], [34, -5.8], [38.6, -2.4], [40.6, 0], [38.6, 2.4], [34, 5.8], [27.6, 7.9]], FW.gold);
    P([[27.6, 3.4], [34, 3], [38.6, 1.2], [40.6, 0], [38.6, 2.4], [34, 5.8], [27.6, 7.9]], '#ffe080');
    P([[27.6, -7.9], [34, -5.8], [34, -4.2], [27.6, -6]], '#c08a2a');
    P([[30.8, -7.2], [32.8, -6.5], [32.8, 6.5], [30.8, 7.2]], '#4a8ad8');
    { const [x, y] = RK(41.6, 0); sparks(p, x, y, 10, 6); star(p, x, y, 3, FW.sp, '#ffffff'); }
    // arms: one fist punched forward, the other flung back, both crackling
    Ln([[15, -7], [18, -11.6], [23.4, -13.6]], 2.8, FW.red); Ci(24.2, -14, 2.6, FW.redd); Ci(24.6, -14.2, 1.6, '#e85a50');
    Ln([[12, 7], [9.6, 11.6], [13, 15.4]], 2.8, FW.red); Ci(13.6, 16, 2.6, FW.redd); Ci(14, 16.2, 1.6, '#e85a50');
    { const [x, y] = RK(24.2, -14); bolt(p, [x - 2, y - 1, x - 5, y + 1, x - 3.4, y + 2.4, x - 7, y + 4.6], 1); }
    { const [x, y] = RK(13.6, 16); bolt(p, [x + 2, y - 1, x + 5, y - 3.6, x + 3.6, y - 4.6, x + 7, y - 7.6], 1); }
    // the face, big like Sparkwick's: angry brows, glinting eyes, a wide toothy grin
    for (const s of [-1, 1]) {
      Ci(19.6, 3.3 * s, 2.5, '#ffffff'); Ci(20.3, 3.1 * s, 1.35, '#2a0a0a');
      Ln([[23.4, 5.2 * s], [21.4, 1.4 * s]], 1.1, '#3a0a0a');
    }
    P([[14.8, -3.8], [15.2, 3.8], [11.6, 2.6], [10.8, 0], [11.4, -2.6]], '#4a0a0e');
    P([[14.8, -3.6], [15.2, 3.6], [13.8, 3.2], [13.6, -3.2]], '#fff4e0');
    P([[11.8, -1.8], [12.2, 1.8], [10.9, 0.4]], '#e8506a');
  }, q => {
    const g = (u, v, r, c) => { const [x, y] = RK(u, v); q.glow(x, y, r, c); };
    g(41.6, 0, 3, '#fff8d0'); g(24.2, -14, 2, '#fff6a0'); g(13.6, 16, 2, '#fff6a0');
    for (const s of [-1, 1]) { const [x, y] = RK(20.6, 3.4 * s); q.px(x, y, '#ffffff'); }
    for (const [x, y] of [[52, 11], [9, 42], [57, 34]]) q.glow(x, y, 2, '#ffffff');
  }, 0.92, 'It blasts about on a plume of fire with its fists crackling, and bursts into fireworks whenever it gets excited. It never looks where it is going.');

  // Pyrocket: a towering space rocket lifting off its pad, nearly upright. u runs from the engines (0)
  // to the nose tip (46), v across the hull; its strap-on boosters are its arms
  const SR = (u, v) => [36 - 0.196 * u + 0.981 * v, 54 - 0.981 * u - 0.196 * v];
  const SRc = { hull: '#eef0f4', hulls: '#b4bccc', hulll: '#ffffff', red: '#d83a3a', redd: '#9a2228', gold: '#f0c040', visor: '#14223e', eye: '#8ae8ff', smoke: '#ebe6ef', smoked: '#c4bccc' };
  redrawStage('pyrocket', p => {
    const P = (pts, c) => p.p(pts.flatMap(([u, v]) => SR(u, v)), c);
    const Ln = (pts, w, c) => p.ln(pts.flatMap(([u, v]) => SR(u, v)), w, c);
    const at = (u, v) => SR(u, v);
    // space behind it: stars and a ringed planet
    for (const [x, y] of [[6, 6], [14, 18], [48, 28], [58, 40], [8, 32], [42, 4], [60, 4]]) p.ci(x, y, 0.6, '#fff8d8');
    star(p, 10, 12, 1.8, '#fff2a0'); star(p, 55, 33, 1.4, '#e0f4ff');
    p.e(51, 13, 9, 2.2, '#c89a5a', -0.35); p.ci(51, 13, 5, '#e0a060'); p.e(49.6, 11.6, 2.6, 1.6, '#f4c888'); p.e(51, 13, 9, 1.2, '#f0d0a0', -0.35);
    p.ln([44, 16.4, 51, 13.6, 58, 10.6], 0.8, '#e8c088');
    // smoke billowing off the pad, behind the flames
    for (const [x, y, r] of [[8, 58, 6], [18, 60, 6], [54, 60, 6], [62, 56, 5], [4, 52, 4]]) { p.ci(x, y, r, SRc.smoked); p.ci(x - 1, y - 1, r * 0.8, SRc.smoke); }
    // the three engine flames: the main one and one under each booster
    const flame = (v, w, len) => {
      P([[0, v - w], [-len * 0.5, v - w * 1.3], [-len, v], [-len * 0.5, v + w * 1.3], [0, v + w]], '#ff5a1a');
      P([[0, v - w * 0.7], [-len * 0.4, v - w * 0.8], [-len * 0.8, v], [-len * 0.4, v + w * 0.8], [0, v + w * 0.7]], '#ffb030');
      P([[0, v - w * 0.35], [-len * 0.5, v], [0, v + w * 0.35]], '#fff4c0');
    };
    flame(0, 6, 12); flame(-12.4, 2.6, 8); flame(12.4, 2.6, 8);
    // smoke in front, low
    for (const [x, y, r] of [[26, 63, 6], [38, 64, 6], [46, 63, 5], [12, 64, 4]]) { p.ci(x, y, r, SRc.smoked); p.ci(x, y - 1, r * 0.8, SRc.smoke); }
    // big swept fins, like legs braced for lift-off
    P([[12, -9], [1, -19], [-2, -18], [2, -9]], SRc.redd); P([[12, -9], [3, -16], [2, -9]], SRc.red);
    P([[12, 9], [1, 19], [-2, 18], [2, 9]], SRc.redd); P([[12, 9], [3, 16], [2, 9]], '#e85a50');
    // the strap-on boosters: its arms, crackling with charge where they join the hull
    for (const s of [-1, 1]) {
      const v0 = 12.4 * s;
      P([[1, v0 - 3], [22, v0 - 3], [22, v0 + 3], [1, v0 + 3]], SRc.hull);
      P([[1, v0 - 3], [22, v0 - 3], [22, v0 - 1.6], [1, v0 - 1.6]], SRc.hulls);
      P([[22, v0 - 3], [26, v0 - 1.4], [27.4, v0], [26, v0 + 1.4], [22, v0 + 3]], SRc.red);
      for (const u of [5, 17]) P([[u, v0 - 3.1], [u + 1.6, v0 - 3.1], [u + 1.6, v0 + 3.1], [u, v0 + 3.1]], SRc.gold);
      P([[0, v0 - 2.6], [1.4, v0 - 3], [1.4, v0 + 3], [0, v0 + 2.6]], '#4a4450');
      for (const u of [8, 19]) Ln([[u, v0 - 3 * s], [u, 9 * s]], 1.2, '#8a92a0');
      { const [x, y] = at(14, 9.6 * s); bolt(p, [x, y - 2, x + 1.4 * s, y, x - 0.4 * s, y + 0.6, x + 1.2 * s, y + 2.6], 0.8); }
    }
    // the hull, lit from the right
    P([[0, -9], [34, -9.4], [34, 9.4], [0, 9]], SRc.hull);
    P([[0, -9], [34, -9.4], [34, -6], [0, -5.8]], SRc.hulls);
    P([[0, 5.6], [34, 6], [34, 9.4], [0, 9]], SRc.hulll);
    P([[0, -9.2], [4.4, -9.3], [4.4, 9.3], [0, 9.2]], SRc.red);
    P([[-1.4, -7], [0, -9], [0, 9], [-1.4, 7]], '#4a4450');
    P([[31, -9.4], [33, -9.4], [33, 9.4], [31, 9.4]], SRc.gold);
    for (const u of [7, 12]) for (const v of [-6.4, 6.4]) { const [x, y] = at(u, v); p.ci(x, y, 0.5, '#8a92a0'); }
    // the face, Sparkwick's grown up: a dark visor with two big glowing eyes under a scowling red brow,
    // and the same wide toothy grin below
    P([[20, -8.8], [29.4, -9], [29.4, 9], [20, 8.8]], SRc.visor);
    P([[28.2, -9], [29.4, -9], [29.4, 9], [28.2, 9]], '#2a3e64');
    for (const s of [-1, 1]) {
      const [x, y] = at(24.2, 4 * s);
      p.e(x, y, 3, 2.7, '#ffffff'); p.e(x - 0.6, y, 1.9, 1.9, '#3aa8e8'); p.glowEye(x - 0.7, y, 1.1, SRc.eye);
      Ln([[29.8, 7.6 * s], [27, 1.2 * s]], 1.8, SRc.red);
    }
    P([[18.6, -5.6], [18.6, 5.6], [15.8, 4], [14.8, 0], [15.8, -4]], '#3a0a0e');
    P([[18.6, -5.4], [18.6, 5.4], [17.4, 4.8], [17.4, -4.8]], '#fff4e0');
    P([[15.8, -2], [15.8, 2], [15, 0]], '#e8506a');
    // the nose cone with a star burning at the tip
    P([[34, -9.4], [40, -7], [44, -3.6], [46.4, 0], [44, 3.6], [40, 7], [34, 9.4]], SRc.red);
    P([[34, 5.4], [40, 4.4], [44, 2.4], [46.4, 0], [44, 3.6], [40, 7], [34, 9.4]], '#f26a5e');
    P([[34, -9.4], [40, -7], [40, -5], [34, -6.8]], SRc.redd);
    { const [x, y] = at(48, 0); sparks(p, x, y, 10, 5.4); star(p, x, y, 2.6, FW.sp, '#ffffff'); }
  }, q => {
    const g = (u, v, r, c) => { const [x, y] = SR(u, v); q.glow(x, y, r, c); };
    g(48, 0, 3, '#fff8d0');
    for (const s of [-1, 1]) { const [x, y] = SR(24.6, 4.6 * s); q.px(x, y, '#ffffff'); }
  }, 1, 'A towering rocket that roars up past the clouds and out into space. It comes back down glowing hot, trailing fire like a falling star.');

  /* ---------------- the frosty toadstool ---------------- */
  const RC = { cap: '#cfe6f8', capd: '#8ab0d4', capl: '#f4fbff', spot: '#a86ad8', spotl: '#d8b0f8', stem: '#efe8f4', stemd: '#c4b8d0', snow: '#f4f8fc', snowd: '#c8d6e6', spore: 'rgba(200,170,240,0.55)' };
  const icicles = (p, x0, x1, y, n, len) => { for (let i = 0; i < n; i++) { const x = x0 + (x1 - x0) * i / (n - 1); p.p([x - 1, y, x + 1, y, x, y + len * (0.6 + 0.4 * (i % 2))], RC.capl); } };
  redrawStage('rimespore', p => {
    p.e(32, 58, 18, 3, RC.snow); p.e(34, 58.6, 10, 1.2, RC.snowd);
    p.b(32, 50, 5.6, 7, RC.stem); p.ln([29, 50, 29.4, 55], 0.8, RC.stemd);
    p.e(32, 42, 13, 7, RC.capd); p.e(32, 41, 12.4, 6.4, RC.cap); p.e(29, 39, 6, 2.6, RC.capl);
    for (const [x, y, r] of [[25, 41, 1.6], [32, 38, 1.8], [38, 41, 1.6], [34, 43, 1.2]]) { p.ci(x, y, r, RC.spot); p.ci(x - r * 0.3, y - r * 0.3, r * 0.4, RC.spotl); }
    icicles(p, 22, 42, 46.4, 6, 3);
    p.ci(29.6, 51, 1.4, '#2a2040'); p.ci(34.4, 51, 1.4, '#2a2040'); p.ci(29.2, 50.6, 0.5, '#ffffff'); p.ci(34, 50.6, 0.5, '#ffffff');
    p.ln([30.4, 54, 32, 54.8, 33.6, 54], 0.8, '#7a6a90');
    for (const [x, y] of [[18, 34], [44, 32], [40, 28]]) star(p, x, y, 1.4, RC.spotl);
  }, q => { q.px(29.2, 50.6, '#ffffff'); q.px(34, 50.6, '#ffffff'); }, 0.78);
  redrawStage('frostcap', p => {
    shadow(p, 32, 60, 18); p.e(32, 59, 20, 2.4, RC.snow);
    // little stubby legs waddling, a stalk body with a face, the ice-crusted cap
    p.ln([27, 52, 25, 58], 3.2, RC.stemd); p.ln([37, 52, 39, 58], 3.2, RC.stemd);
    p.b(32, 46, 8, 9, RC.stem); p.e(30, 44, 3, 5, '#fbf8fc');
    p.ln([24, 44, 19, 47], 2.4, RC.stem); p.ln([40, 44, 45, 41], 2.4, RC.stem);
    p.e(32, 33, 19, 9, RC.capd); p.e(32, 32, 18, 8.4, RC.cap); p.e(27, 29, 9, 3.4, RC.capl);
    for (const [x, y] of [[20, 30], [28, 26], [36, 26], [44, 30], [32, 24]]) p.p([x - 1.6, y + 1, x, y - 4, x + 1.6, y + 1], RC.capl);
    for (const [x, y, r] of [[22, 33, 2], [31, 30, 2.4], [41, 33, 2], [35, 35, 1.4], [26, 36, 1.4]]) { p.ci(x, y, r, RC.spot); p.ci(x - r * 0.3, y - r * 0.3, r * 0.4, RC.spotl); }
    icicles(p, 16, 48, 39.6, 8, 3.4);
    p.ci(29, 46, 1.6, '#2a2040'); p.ci(35, 46, 1.6, '#2a2040'); p.ci(28.6, 45.6, 0.6, '#ffffff'); p.ci(34.6, 45.6, 0.6, '#ffffff');
    p.e(32, 50, 2, 1.2, '#7a6a90');
    for (const [x, y, r] of [[48, 40, 3], [53, 36, 2.4], [56, 31, 1.8], [51, 30, 1.4]]) p.ci(x, y, r, RC.spore);
  }, q => { q.px(28.6, 45.6, '#ffffff'); q.px(34.6, 45.6, '#ffffff'); }, 0.92);
  redrawStage('glacimanita', p => {
    p.e(32, 60, 28, 3.4, RC.snow); p.e(30, 59.6, 16, 1.4, RC.snowd);
    for (const [x, h] of [[8, 6], [56, 8], [50, 5]]) p.p([x - 2.4, 60, x, 60 - h, x + 2.4, 60], RC.capl);
    // a spore cloud swirling round it
    for (const [x, y, r] of [[6, 44, 4], [10, 38, 3], [58, 44, 4], [55, 38, 3], [4, 30, 2], [60, 30, 2]]) p.ci(x, y, r, RC.spore);
    // the thick stalk with a frilled ring, and a stern face
    p.b(32, 50, 9, 10, RC.stem); p.p([20, 42, 44, 42, 46, 46, 18, 46], RC.stemd); p.p([21, 42, 43, 42, 44, 44.6, 20, 44.6], RC.stem);
    p.ln([24, 47, 24, 57], 0.9, RC.stemd); p.ln([40, 47, 40, 57], 0.9, RC.stemd);
    p.ln([27, 49, 31, 50.6], 1.2, '#4a3a60'); p.ln([37, 49, 33, 50.6], 1.2, '#4a3a60');
    p.glowEye(29, 52, 1.5, '#b88aff'); p.glowEye(35, 52, 1.5, '#b88aff');
    p.ln([29, 56, 32, 55, 35, 56], 1, '#4a3a60');
    // the great cap: an umbrella of ice, crystals on top, icicles hanging round the rim
    p.e(32, 30, 30, 12, RC.capd); p.e(32, 29, 29, 11.4, RC.cap); p.e(26, 24, 15, 5, RC.capl);
    for (const [x, y, h] of [[12, 26, 5], [20, 21, 7], [28, 19, 8], [36, 19, 8], [44, 21, 7], [52, 26, 5]]) { p.p([x - 2, y + 2, x, y - h, x + 2, y + 2], RC.capl); p.ln([x, y + 1, x, y - h + 2], 0.6, '#ffffff'); }
    for (const [x, y, r] of [[14, 31, 2.6], [24, 28, 3], [34, 25, 3.4], [44, 28, 3], [52, 32, 2.2], [30, 34, 2], [40, 34, 2]]) { p.ci(x, y, r, RC.spot); p.ci(x - r * 0.3, y - r * 0.3, r * 0.4, RC.spotl); }
    icicles(p, 5, 59, 38.6, 12, 5);
  }, q => { q.glow(29, 52, 1.6, '#d8c0ff'); q.glow(35, 52, 1.6, '#d8c0ff'); for (const [x, y] of [[28, 11], [36, 11]]) q.px(x, y, '#ffffff'); }, 1);

  /* ---------------- the snow hare ---------------- */
  const SH = { fur: '#f4f6fa', furd: '#c8d2e2', furs: '#a8b6cc', pink: '#f0a0b0', ice: '#9ad0f0', snow: '#ffffff', snowd: '#d4e2f0' };
  redrawStage('flurrabit', p => {
    p.e(32, 58.6, 22, 3, SH.snowd); p.e(31, 58, 18, 2, SH.snow);
    p.b(36, 49, 10, 8.4, SH.fur); p.e(40, 52, 6, 5, SH.furd); p.ci(46, 48, 3, SH.snow);
    p.e(28, 56.6, 4, 1.6, SH.furd); p.e(41, 57, 5, 1.6, SH.furd);
    p.b(25, 41, 7.4, 6.6, SH.fur);
    p.e(25, 28, 2.6, 8, SH.fur, -0.15); p.e(25, 28.4, 1.2, 6, SH.pink, -0.15);
    p.e(30, 29, 2.6, 8, SH.furd, 0.25); p.e(30, 29.4, 1.2, 6, '#e08a9a', 0.25);
    p.e(23, 45, 4, 2.4, SH.snow); p.ci(18.6, 42.6, 1.2, SH.pink);
    p.eye(22, 39.6, 2);
    p.ln([19, 44, 15, 43], 0.5, SH.furs); p.ln([19, 45, 15, 46], 0.5, SH.furs);
    for (const [x, y] of [[12, 30], [44, 30], [52, 40], [8, 44]]) star(p, x, y, 1.4, SH.ice);
  }, q => { q.eye(22, 39.6, 2, '#5a8ac8'); q.px(18.3, 42.3, '#ffe0e8'); }, 0.82);
  redrawStage('blizzhare', p => {
    // racing left with a blizzard swirling up behind it
    for (const [x, y, r] of [[50, 50, 6], [56, 42, 5], [58, 32, 4], [52, 30, 3], [60, 52, 4]]) { p.ci(x, y, r, 'rgba(220,236,250,0.8)'); }
    for (const L of [[44, 40, 60, 36], [46, 46, 62, 46], [42, 34, 56, 26]]) p.ln(L, 0.9, '#c8e0f4');
    p.e(28, 60, 20, 2.4, SH.snowd);
    // hind legs flung out behind, front legs reaching
    taper(p, [40, 44, 48, 50, 56, 52], 7, 3.6, SH.furd); p.e(57, 52.6, 4, 1.6, SH.furs);
    taper(p, [22, 46, 14, 52, 8, 54], 4, 2.4, SH.furd); taper(p, [26, 46, 20, 54, 14, 58], 4.4, 2.6, SH.fur);
    p.e(13, 58.6, 3.4, 1.4, SH.furs);
    p.e(32, 42, 15, 8, SH.fur, -0.12); p.e(30, 46, 10, 3.6, SH.snow, -0.12);
    p.p([22, 37, 34, 34, 42, 36, 32, 38], SH.ice); p.p([36, 38, 44, 39, 40, 42], SH.ice);
    taper(p, [40, 42, 46, 46, 52, 47], 7, 4, SH.fur); p.ci(46, 39, 3, SH.snow);
    // the head stretched forward, ears streaming back
    p.b(17, 36, 7, 5.8, SH.fur, -0.2);
    taper(p, [20, 31, 30, 25, 40, 22], 3.6, 1.6, SH.fur); taper(p, [21, 31.4, 30, 26, 38, 23.6], 1.6, 0.6, SH.pink);
    taper(p, [18, 31, 26, 23, 34, 18], 3.4, 1.4, SH.furd);
    p.e(11.6, 38, 3, 2, SH.snow); p.ci(10, 36.6, 1.1, SH.pink);
    p.ln([14, 33.6, 18, 32.6], 1, '#5a6a80'); p.eye(15.6, 34.6, 1.6);
  }, q => { q.eye(15.6, 34.6, 1.6, '#3a6ab8'); q.px(9.7, 36.3, '#ffe0e8'); }, 0.96);

  /* ---------------- the clockwork critter ---------------- */
  const CW = { tin: '#c8ccd4', tind: '#8a909c', tinl: '#eef0f4', brass: '#d8a848', brassd: '#a07a2a', rivet: '#6a707c', glow: '#8ae8ff', glowd: '#3aa8d8' };
  const gear = (p, x, y, r, c, cd, n = 8) => { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; p.ci(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.28, c); } p.ci(x, y, r, c); p.ci(x, y, r * 0.4, cd); };
  const key = (p, x, y, s, c, cd) => { p.ln([x, y, x + 5 * s, y - 2 * s], 1.6 * s, cd); p.e(x + 7 * s, y - 5 * s, 3 * s, 2 * s, c, -0.5); p.e(x + 7 * s, y + 0 * s, 3 * s, 2 * s, c, 0.5); p.ci(x + 6 * s, y - 2.4 * s, 1.4 * s, cd); };
  redrawStage('tinkit', p => {
    shadow(p, 32, 59, 16);
    key(p, 40, 40, 1, CW.brass, CW.brassd);
    for (const x of [24, 38]) { p.ci(x, 55, 4, CW.tind); p.ci(x, 55, 2, CW.rivet); }
    p.b(31, 46, 13, 9, CW.tin); p.e(28, 42, 8, 3, CW.tinl); p.ln([18, 50, 44, 50], 1.2, CW.tind);
    for (const x of [22, 28, 34, 40]) p.ci(x, 50, 0.9, CW.rivet);
    p.ci(16, 40, 3, CW.brass); p.ci(26, 34, 3, CW.brass); p.ci(26, 34, 1.4, CW.brassd); p.ci(16, 40, 1.4, CW.brassd);
    p.ci(20, 44, 2.4, '#ffffff'); p.ci(20, 44, 1.3, '#1a2030'); p.ci(27, 43, 2.4, '#ffffff'); p.ci(27, 43, 1.3, '#1a2030');
    p.ln([19, 48, 22, 49, 25, 48], 0.9, CW.rivet);
    bolt(p, [46, 34, 48, 37, 46, 38, 48, 41], 0.8);
  }, q => { q.px(19.6, 43.6, '#ffffff'); q.px(26.6, 42.6, '#ffffff'); }, 0.78);
  redrawStage('cogwind', p => {
    shadow(p, 32, 60, 16);
    key(p, 40, 34, 1.2, CW.brass, CW.brassd);
    p.r(24, 50, 5, 9, CW.tind); p.r(35, 50, 5, 9, CW.tind); p.r(22, 57, 9, 3, CW.rivet); p.r(33, 57, 9, 3, CW.rivet);
    p.b(32, 40, 11, 12, CW.tin); p.e(28, 34, 6, 4, CW.tinl);
    gear(p, 31, 43, 5, CW.brass, CW.brassd); gear(p, 37, 49, 3, CW.brassd, CW.brass, 6);
    for (const [x, y] of [[22, 32], [42, 32], [22, 50], [42, 50]]) p.ci(x, y, 0.9, CW.rivet);
    p.ln([21, 36, 14, 42, 12, 48], 3.2, CW.tind); p.ln([43, 36, 49, 42, 50, 48], 3.2, CW.tind);
    p.ci(12, 49, 2.4, CW.brass); p.ci(50, 49, 2.4, CW.brass);
    p.b(30, 21, 9, 7.4, CW.tin); p.e(27, 18, 5, 2.4, CW.tinl);
    p.ci(22, 12, 2.6, CW.brass); p.ci(38, 12, 2.6, CW.brass); p.ln([24, 14, 26, 15], 1.4, CW.tind); p.ln([36, 14, 34, 15], 1.4, CW.tind);
    p.ci(26, 21, 2.6, CW.glowd); p.ci(34, 21, 2.6, CW.glowd); p.glowEye(26, 21, 1.6, CW.glow); p.glowEye(34, 21, 1.6, CW.glow);
    p.r(26, 25, 8, 1.6, CW.rivet); for (const x of [28, 30, 32]) p.ln([x, 25, x, 26.6], 0.5, CW.tinl);
    bolt(p, [14, 40, 10, 38, 12, 36, 8, 34], 1); bolt(p, [49, 42, 53, 40, 51, 38, 55, 36], 1); bolt(p, [24, 50, 20, 52, 22, 54], 0.8);
  }, q => { q.glow(26, 21, 1.6, '#c8f6ff'); q.glow(34, 21, 1.6, '#c8f6ff'); }, 0.92);
  redrawStage('dynamech', p => {
    shadow(p, 32, 61, 24);
    // a clockwork giant: blocky legs, a broad chest with a glowing dynamo heart, big fists
    p.r(18, 46, 10, 14, CW.tind); p.r(36, 46, 10, 14, CW.tind); p.r(15, 57, 15, 4, CW.rivet); p.r(34, 57, 15, 4, CW.rivet);
    gear(p, 23, 50, 3, CW.brass, CW.brassd, 6); gear(p, 41, 50, 3, CW.brass, CW.brassd, 6);
    p.p([12, 22, 52, 22, 50, 46, 14, 46], CW.tin); p.p([12, 22, 52, 22, 50, 26, 14, 26], CW.tinl); p.p([14, 42, 50, 42, 50, 46, 14, 46], CW.tind);
    for (const [x, y] of [[15, 25], [49, 25], [15, 43], [49, 43], [32, 25]]) p.ci(x, y, 1, CW.rivet);
    p.ci(32, 34, 8, CW.brassd); p.ci(32, 34, 6.6, '#2a3a4a'); p.ci(32, 34, 5, CW.glowd); p.ci(32, 34, 3, CW.glow); p.ci(32, 34, 1.4, '#ffffff');
    gear(p, 20, 34, 4, CW.brass, CW.brassd); gear(p, 44, 34, 4, CW.brass, CW.brassd);
    bolt(p, [24, 34, 26, 31, 28, 35, 30, 32], 1); bolt(p, [40, 34, 38, 31, 36, 35, 34, 32], 1);
    // shoulders and arms, fists like anvils
    p.b(8, 26, 7, 6, CW.tind); p.b(56, 26, 7, 6, CW.tind);
    p.r(3, 30, 9, 14, CW.tin); p.r(52, 30, 9, 14, CW.tin);
    p.r(1, 44, 13, 10, CW.tind); p.r(50, 44, 13, 10, CW.tind); for (const x of [3, 7, 11]) p.ln([x, 44, x, 54], 0.8, CW.rivet); for (const x of [53, 57, 61]) p.ln([x, 44, x, 54], 0.8, CW.rivet);
    bolt(p, [2, 54, 4, 58, 1, 59, 3, 63], 1.2); bolt(p, [62, 54, 60, 58, 63, 59, 61, 63], 1.2);
    // the head, a riveted helm with a visor of light, a big key turning on its back
    key(p, 46, 16, 1.3, CW.brass, CW.brassd);
    p.r(22, 8, 20, 14, CW.tin); p.r(22, 8, 20, 3, CW.tinl); p.r(22, 19, 20, 3, CW.tind);
    p.r(24, 13, 16, 4, '#1a2a3a'); p.r(25, 14, 14, 2, CW.glow);
    p.ln([32, 8, 32, 3], 1.2, CW.rivet); p.ci(32, 3, 1.6, CW.glow);
  }, q => { q.glow(32, 34, 5, '#c8f6ff'); q.glow(32, 15, 3, '#c8f6ff'); q.glow(32, 3, 1.4, '#ffffff'); }, 1);

  /* ---------------- the fire salamander ---------------- */
  const SA = { blk: '#24222a', blkl: '#3e3a46', spot: '#ffb02a', spotl: '#ffe070', coal: '#3a2a24', ember: '#ff6a2a', ooze: '#b8f040' };
  const coals = (p, x, y, w) => { p.e(x, y, w, 3, SA.coal); for (let i = 0; i < 6; i++) { const cx = x - w * 0.8 + i * w * 0.32; p.e(cx, y - 0.6, 2.2, 1.2, i % 2 ? '#5a3a2a' : '#4a2e24'); p.ci(cx + 0.6, y - 0.8, 0.7, SA.ember); } };
  redrawStage('salamite', p => {
    // a glossy black salamander basking on hot coals, orange spots, a wisp of smoke off its back
    coals(p, 32, 58, 26);
    taper(p, [44, 52, 53, 54, 59, 50, 61, 44], 6.6, 1.6, SA.blk);
    p.ln([40, 52, 43, 57.4], 3.4, SA.blk); p.ln([20, 52, 17, 57.4], 3.4, SA.blk);
    p.e(31, 49, 15, 6, SA.blk); p.e(30, 46.6, 12, 2.4, SA.blkl);
    p.ln([36, 53, 38, 57.6], 3.4, SA.blkl); p.ln([24, 53, 22.6, 57.8], 3.4, SA.blkl);
    p.e(14, 47.6, 8, 5.4, SA.blk); p.e(13, 45.6, 5.4, 2, SA.blkl);
    for (const [x, y, r] of [[19, 46, 2], [26, 47, 2.2], [33, 46.4, 2], [40, 48, 2.2], [48, 51.4, 1.6], [55, 50, 1.3], [12, 45, 1.4], [30, 51.6, 1.4]]) { p.ci(x, y, r, SA.spot); p.ci(x - r * 0.3, y - r * 0.3, r * 0.4, SA.spotl); }
    p.ci(10, 46.6, 2, '#ffffff'); p.ci(9.6, 46.8, 1.1, '#101014'); p.ln([6.4, 50.4, 10, 51.2, 13, 50.6], 0.9, SA.blkl);
    for (const [x, y, r] of [[32, 40, 1.6], [34, 36, 2], [31, 31, 2.4]]) p.ci(x, y, r, 'rgba(120,110,120,0.35)');
    for (const [x, y] of [[44, 40], [22, 38], [50, 44]]) p.ci(x, y, 0.8, SA.ember);
  }, q => { q.px(9.3, 46.3, '#ffffff'); for (const [x, y] of [[26, 47], [40, 48]]) q.glow(x, y, 1.4, '#ffd070'); }, 0.86);  redrawStage('pyromander', p => {
    coals(p, 32, 58, 28);
    // reared up on its front legs, flames running down its back, poison dripping glowing from its jaw
    taper(p, [42, 52, 52, 54, 58, 50, 60, 42, 57, 36], 7.4, 2, SA.blk);
    for (const [x, y] of [[52, 52], [57, 46], [59, 40]]) { p.ci(x, y, 1.4, SA.spot); }
    p.ln([38, 50, 42, 57], 4, SA.blk); p.ln([28, 50, 30, 57], 4, SA.blk);
    p.e(34, 44, 13, 7, SA.blk, -0.35); p.e(32, 41, 10, 2.6, SA.blkl, -0.35);
    for (const [x, y, h] of [[26, 37, 7], [31, 35, 9], [36, 33.6, 10], [41, 35, 8], [45, 38, 6]]) { p.p([x - 2.4, y + 1, x - 1, y - h * 0.6, x, y - h, x + 1.2, y - h * 0.5, x + 2.4, y + 1], SA.ember); p.p([x - 1.2, y + 1, x, y - h * 0.6, x + 1.2, y + 1], SA.spotl); }
    p.ln([22, 46, 16, 52, 14, 57], 4, SA.blk); p.ln([26, 48, 22, 54, 21, 57.6], 4, SA.blkl);
    p.b(18, 38, 8, 6, SA.blk, -0.4); p.e(14, 41, 6, 3, SA.blk, -0.3);
    for (const [x, y, r] of [[28, 42, 2], [35, 40, 2.2], [41, 43, 2], [32, 47, 1.6], [24, 44, 1.6], [20, 36, 1.4], [15, 39, 1.2]]) { p.ci(x, y, r * 1.3, 'rgba(255,140,40,0.5)'); p.ci(x, y, r, SA.spot); p.ci(x - r * 0.3, y - r * 0.3, r * 0.4, SA.spotl); }
    p.p([8, 41, 16, 42, 12, 45], '#7a1a1a');
    for (const [x, y] of [[10, 45], [10, 49]]) p.e(x, y, 1, 1.8, SA.ooze); p.ci(10, 52, 1.2, '#8ad020');
    p.ln([13, 35.4, 18, 34.6], 1.2, SA.blkl); p.glowEye(15, 37, 1.6, '#ffb02a');
  }, q => { q.glow(15, 37, 1.6, '#ffe070'); for (const [x, y] of [[35, 40], [28, 42], [41, 43]]) q.glow(x, y, 1.6, '#ffc060'); q.glow(10, 48, 1.4, '#e0ff90'); }, 0.98);
})();

