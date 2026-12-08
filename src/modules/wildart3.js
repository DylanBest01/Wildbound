'use strict';
/* =========================================================
   WILDBOUND — wildart3.js
   The Wildling art revamp, batch 3 (see wildart.js for the kit and the idea):
     Inkygnet  a fluffy grey cygnet paddling across the lake, reeds behind
     Thornit   a thorny devil on red sand, a bead of dew running down its back
     Goanlet   sunning on a fallen log, head up, tongue flicking
     Goannox   reared up on its hind legs and tail, venom glowing down its spine
     Hisslet   coiled in the cracked dry earth, head raised
   and something to stand on for the esky, opal gecko, bilby, bull ant, dingo, boomerang, taipan,
   ochre and soak lines (red sand for the inland ones, opal-seamed rock for the geckos).
   Loaded after wildart2.js (uses WK).
   ========================================================= */
(() => {
  const { taper, rings, grass, puddle, sand, stones, litter, branch, drop, dress, along } = WK;
  const RED = ['#d8905a', '#a8603a', '#f0b080'];
  const spinifex = (p, x, y, s = 1) => {
    for (const [dx, h, a, c] of [[-2, 7, -0.5, '#a8a850'], [0, 9, -0.1, '#c8c060'], [2, 8, 0.35, '#a8a850'], [-3.4, 5, -0.9, '#8a8a40'], [3.6, 5.4, 0.8, '#8a8a40']])
      p.p([x + dx * s - 0.8, y, x + dx * s + Math.sin(a) * h * s, y - h * s, x + dx * s + 0.8, y], c);
  };

  /* ---------------- Inkygnet ---------------- */
  redrawStage('inkygnet', p => {
    const fu = '#8a8a92', fd = '#6a6a74', fl = '#b0b0ba', wa = '#5ab8ec', wl = '#c4ecff', bk = '#4a4a52', rd = '#6a8a3a', rdl = '#8aac50';
    // the lake, and reeds behind
    p.e(34, 58.8, 28, 3, wa);
    p.ln([55, 58, 56, 40, 54, 28], 1.6, rd); p.e(54.4, 33, 1.6, 4, '#7a4a28'); p.ln([59, 58, 59.6, 44], 1.4, rdl); p.ln([51, 58, 50, 47], 1.2, rdl);
    // the fluffy body riding low, little wing stubs fluffed up
    p.e(48, 48.6, 3.4, 2.2, fu, -0.5);
    p.b(36, 50, 12, 8, fu); p.e(30, 52, 6, 4, fl);
    p.e(42, 45.4, 5.6, 3.4, fd, 0.5); p.e(43.4, 44, 3, 1.6, fl, 0.5);
    // neck and round head
    p.ln([28, 47, 26, 40, 25, 35], 3.8, fu);
    p.b(24, 33, 5.8, 5.2, fl);
    p.p([19.4, 32.4, 11.6, 34.6, 19.4, 36.4], bk); p.e(12.6, 34.6, 1.2, 0.8, '#c86a6a');
    p.eye(22.6, 31.6, 1.5);
    // the waterline and its wake
    p.ln([22, 55.6, 30, 56.6, 40, 56.4, 50, 55.4], 1.2, wl);
    p.ln([8, 57.4, 16, 56.6], 1, wl); p.ln([4, 60.4, 12, 60], 1, wl); p.ln([50, 60.2, 58, 59.6], 1, wl);
  }, q => {
    q.eye(22.6, 31.6, 1.5, '#3a2a2a');
    q.tufts(36, 50, 12, 8, '#8a8a92', -2.8, -0.4, 6, 1.8, 1.2);
    q.tufts(24, 33, 5.8, 5.2, '#b0b0ba', -2.8, -0.4, 4, 1.6, 1.1);
    q.strands(36, 50, 12, 8, '#727280', -1.2, 0.2, 4, 2.4);
    q.ln([12.4, 34, 19, 34.2], 1, '#2e2e36');
  });

  /* ---------------- Thornit ---------------- */
  redrawStage('thornit', p => {
    const sk = '#d89a50', sd = '#9a5a2a', lt = '#f2cc90', sp = '#b86a30', dk = '#6a3a1e', dew = '#9ad8ff';
    const spike = (x, y, h, w = 1.6) => p.p([x - w, y, x, y - h, x + w, y], sp);
    sand(p, 34, 59.4, 25, RED); spinifex(p, 6, 60.4, 0.9);
    // the tail curled up behind, spiked
    const tail = [44, 52, 53, 51.4, 59, 47, 58, 41.6];
    taper(p, tail, 5.4, 2, sd);
    for (const k of [0.3, 0.55, 0.8]) { const [x, y, nx, ny] = along(tail, k); p.p([x - 1, y, x - nx * 3, y - ny * 3, x + 1, y], sp); }
    // far legs
    p.b(26, 57, 3, 3.4, sd); p.b(42, 57, 3, 3.4, sd);
    // the body: a row of thorns along the back, dark saddles, a pale belly
    for (let x = 24; x <= 44; x += 4) { const t = (x - 34) / 13; spike(x, 50 - 7.5 * Math.sqrt(1 - t * t) + 1, 4); }
    p.b(34, 50, 13, 7.5, sk);
    p.e(30, 48.6, 3.4, 2, sd); p.e(38.6, 48, 3.4, 2, sd); p.e(34, 53.6, 9, 1.6, lt);
    // the false head on its neck, to fool hungry birds
    p.b(27, 44, 4, 3, sk); spike(26, 42, 3); spike(29.4, 42, 3);
    // the real head
    p.b(19, 50, 7, 5, sk); spike(16, 46, 3); spike(20, 45, 3.4); spike(23, 46, 3);
    p.ln([12, 50.4, 17.4, 49], 1, dk);
    p.eye(17, 48.6, 1.4);
    // near legs
    p.b(22, 58, 3, 3.4, sk); p.b(38, 58, 3, 3.4, sk);
    // a bead of dew rolling down its back to its mouth
    drop(p, 36.4, 41, 1.4, dew);
  }, q => {
    q.eye(17, 48.6, 1.4, '#3a1a08');
    q.scales(34, 50, 11, 5, 28, '#f2cc90', '#7a4220');
    q.px(35.8, 40, '#ffffff');
    q.claws([[19.6, 60.4, 2.9, 1.2], [35.6, 60.4, 2.9, 1.2]], '#6a3a1e');
  });

  /* ---------------- Goanlet ---------------- */
  redrawStage('goanlet', p => {
    const sk = '#7a7060', sd = '#544c40', sl = '#a09684', sp = '#d8c070', tg = '#d85a7a', lb = '#7a5434', lbl = '#a8805a', lbd = '#5e3e24';
    // the fallen log it is sunning on, its cut end showing the rings
    p.ln([4, 58.4, 62, 57.4], 7, lb); p.ln([4, 55.2, 62, 54.2], 1.2, lbl);
    for (const [x0, x1] of [[12, 20], [30, 38], [46, 54]]) p.ln([x0, 58.6, x1, 59.2], 1, lbd);
    p.e(4, 58.4, 2.4, 3.6, '#c8a070'); p.e(4, 58.4, 1.2, 1.8, lbl);
    // the long banded tail hanging off the end
    const tail = [44, 50, 54, 51, 60, 55, 62, 61];
    taper(p, tail, 6, 1.6, sk); rings(p, tail, 6, 1.6, 4, sd, 0.25, 0.9, 1.4);
    // far legs gripping the log
    p.ln([24, 52, 21, 54.6], 2.6, sd); p.ln([42, 52, 45, 54.6], 2.6, sd);
    // the body with its rows of pale spots
    p.b(33, 49, 12, 5.6, sk);
    for (const [x, y] of [[26, 47], [31, 46], [36, 46], [41, 47.4], [28.6, 50.4], [34, 50], [39, 50.6]]) p.ci(x, y, 1.2, sp);
    // near legs
    p.ln([26, 52, 24, 55, 20, 55.4], 3, sk); p.ln([40, 52, 42, 55.4, 38, 56], 3, sk);
    // neck and head lifted, tongue flicking out to taste the air
    p.ln([25, 48, 18, 44], 4.6, sk);
    p.b(14, 42, 6.6, 4.2, sk); p.e(12, 44.6, 4, 1.2, sl);
    p.ln([8, 43, 2.6, 43], 1, tg); p.ln([2.6, 43, 0.6, 41.4], 1, tg); p.ln([2.6, 43, 0.6, 44.6], 1, tg);
    p.eye(13, 40.6, 1.5);
  }, q => {
    q.eye(13, 40.6, 1.5, '#4a3018');
    q.scales(33, 49, 10, 4, 26, '#9a9080', '#3a342a');
    q.claws([[19.4, 55.6, 2.9, 1.2], [37.4, 56.2, 2.9, 1.2]], '#3a342a');
    q.px(9, 42.4, '#2a2420');
  });

  /* ---------------- Goannox ---------------- */
  redrawStage('goannox', p => {
    const sk = '#7a7060', sd = '#544c40', sl = '#a09684', sp = '#d8c070', tg = '#d85a7a', vg = '#c070ff', vgl = '#ecc8ff', cl = '#e8e0c8';
    sand(p, 34, 60, 28, RED); spinifex(p, 58, 61, 0.9);
    // the long tail braced on the ground behind like a third leg
    const tail = [38, 50, 47, 56, 56, 58.4, 63, 57];
    taper(p, tail, 9, 2, sk); rings(p, tail, 9, 2, 4, sd, 0.3, 0.92, 1.6);
    // the far hind leg
    p.ln([37, 46, 41, 54, 40, 60], 4, sd); p.e(38, 60.6, 4, 1.4, sd);
    // the body reared bolt upright to look out over the desert
    const body = [37, 50, 33.6, 42, 29, 33, 25, 26];
    taper(p, body, 13, 8, sk);
    p.e(28.6, 40, 3.4, 8.6, sl, 0.4);
    for (const [x, y] of [[33, 44], [35.4, 38], [30.6, 36], [32, 30]]) p.ci(x, y, 1.3, sp);
    // violet venom glowing down its spine
    for (const k of [0.1, 0.3, 0.5, 0.7, 0.9]) { const [x, y, nx, ny] = along(body, k), w = (13 + (8 - 13) * k) / 2 - 0.6; p.ci(x - nx * w, y - ny * w, 1.7, vg); p.r(x - nx * w - 0.5, y - ny * w - 0.8, 1, 1, vgl); }
    // the near hind leg with big claws
    p.ln([33, 48, 31, 55, 26.6, 60], 4.8, sk); p.e(24.6, 60.6, 4.6, 1.6, sk);
    // forelegs held up in front
    p.ln([28, 33, 22, 37, 19, 41.4], 2.8, sk); p.ln([30.6, 36, 25.6, 41.6, 23, 45], 2.6, sd);
    // the head, forked tongue out
    p.b(20, 22, 7.6, 5, sk, -0.2); p.e(17, 25.4, 5, 1.4, sl, -0.2);
    p.ln([12.6, 24, 5, 25.6], 1.2, tg); p.ln([5, 25.6, 2.6, 24], 1, tg); p.ln([5, 25.6, 3, 27.6], 1, tg);
    p.glowEye(18, 20, 1.9, '#d8a0ff');
  }, q => {
    q.glow(18, 20, 1.9, '#e8c8ff');
    q.scales(31, 40, 4, 10, 18, '#9a9080', '#3a342a');
    q.claws([[22.4, 60.8, 3, 1.4], [24.4, 61.8, 2.6, 1.4], [17.6, 41.6, 2.6, 1.3], [21.6, 45.2, 2.6, 1.3]], '#e8e0c8');
    q.px(14, 22.6, '#2a2420');
  }, 0.94);

  /* ---------------- Hisslet ---------------- */
  redrawStage('hisslet', p => {
    const sc = '#b8884a', sd = '#8a5e2a', sl = '#e0c890', hd = '#6a4a2c', tg = '#e03a3a', ea = '#c8a070', ead = '#8a6a40';
    // the cracked dry earth it hides in
    p.e(34, 59.8, 29, 3, ea);
    for (const L of [[8, 60, 14, 58.6, 20, 60.4], [14, 58.6, 15, 57.4], [46, 61, 52, 59, 60, 60.2], [52, 59, 53, 57.6]]) p.ln(L, 1, ead);
    // the coils, one stacked on the other
    p.e(38, 55.6, 13, 4, sd); p.e(38, 54.6, 12.4, 3.4, sc); p.ln([27, 55, 38, 58, 49, 55], 1, sd);
    p.e(37, 50.6, 10, 3.4, sd); p.e(37, 49.8, 9.4, 2.8, sc);
    // the neck rising in an S, pale underneath
    const neck = [44, 49, 40, 46, 34, 44, 30, 40, 27, 35];
    taper(p, neck, 5, 4, sc); p.ln([31, 44, 28.6, 40.6, 27, 37], 1.2, sl);
    // the darker head, tongue flicking
    p.b(23, 33, 5.2, 3.8, hd, -0.2);
    p.ln([18.6, 34, 14.6, 34, 12.6, 32.6], 0.9, tg); p.ln([14.6, 34, 12.6, 35.6], 0.9, tg);
    p.eye(22, 32.2, 1.3);
  }, q => {
    q.eye(22, 32.2, 1.3, '#c87a2a');
    q.scales(38, 54, 10, 2.4, 14, '#d0a868', '#6a4420');
    rings(q, [44, 49, 40, 46, 34, 44, 30, 40, 27, 35], 5, 4, 5, '#9a6a34', 0.1, 0.8);
  });

  /* ---------------- something to stand on ---------------- */
  const opalRock = (p, cx, y, w) => {
    stones(p, cx, y, w, ['#c89a6a', '#8a6a48', '#e8c49a']);
    p.ln([cx - w * 0.6, y + 1.6, cx - w * 0.2, y + 0.8], 1.4, '#7ae0ff'); p.ci(cx + w * 0.4, y + 1.4, 1, '#ff7ab0'); p.ci(cx + w * 0.55, y + 0.8, 0.8, '#ffe060');
  };
  dress('geckopal', p => opalRock(p, 34, 56.4, 26));
  dress('opalisk', p => opalRock(p, 34, 57.4, 28));
  dress('icelid', p => sand(p, 32, 60, 22));
  dress('coolabox', p => sand(p, 30, 61, 26));
  dress('bilbit', p => sand(p, 30, 60.6, 20, RED));
  dress('lunabil', p => sand(p, 30, 60.6, 22, RED));
  dress('antick', p => litter(p, 34, 58.4, 22));
  dress('mandibull', p => litter(p, 38, 60.6, 25));
  dress('dinglet', p => { sand(p, 34, 60, 22, RED); spinifex(p, 54, 60.6, 0.8); });
  dress('dingorra', p => sand(p, 34, 61, 27, RED));
  dress('rangling', p => grass(p, 32, 60, 22));
  dress('wallarang', p => grass(p, 30, 61, 20));
  dress('fiercoil', p => stones(p, 34, 61, 29, ['#9a5a3a', '#6a3a24', '#c07a52']));
  // a Sturt's desert pea growing out of the red sand beside the ochre line, quartz glinting in their stone
  const desertPea = (p, x, y, sx = 1) => {
    p.ln([x, y, x + sx * 0.6, y - 6, x + sx * 3, y - 8.6], 1, '#6a8a4a'); p.e(x - sx * 1.6, y - 2.6, 2, 0.8, '#8aa070', sx * 0.6);
    p.e(x + sx * 1.8, y - 7.2, 2.4, 1.1, '#e02a2a', sx * 0.9); p.e(x + sx * 4.4, y - 7.2, 2.4, 1.1, '#e02a2a', -sx * 0.9);
    p.e(x + sx * 3.2, y - 10.4, 1.2, 1.8, '#f04040'); p.ci(x + sx * 3.1, y - 8.4, 1, '#1a1010');
  };
  const quartz = (p, pts) => { for (const [x, y, r] of pts) p.gem(x, y, r, '#efe8f2'); };
  dress('ochrelet', p => { sand(p, 32, 61, 22, RED); desertPea(p, 13, 61, -1); spinifex(p, 52, 61.6, 0.8); }, p => quartz(p, [[40, 52, 1.6], [24, 54, 1.2]]));
  dress('ochrewalk', p => { sand(p, 32, 61, 25, RED); desertPea(p, 54, 61.4, 1); }, p => quartz(p, [[22, 32, 1.8], [44, 33, 1.6], [38, 44, 1.2]]));
  dress('ochrelith', p => sand(p, 32, 61.4, 30, RED));
  dress('soaklet', p => sand(p, 32, 60, 18, RED));
})();

