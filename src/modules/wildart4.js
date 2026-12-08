'use strict';
/* =========================================================
   WILDBOUND — wildart4.js
   The Wildling art revamp, batch 4 (see wildart.js for the kit and the idea):
     Pteroo     clinging to a branch wrapped in one wing, a fig in its thumb claw
     Barrafry   lurking under a sunken snag, red eye glowing
     Cassowlet  a stripy chick on the rainforest floor beside fallen blue fruit
     Tazzle     on a mossy rock, ears flushed red, jaws wide in a screeching growl
     Thylakit   in the grass, mid-way through a huge yawn
   and something to stand on for the dust devil, cicada, didgeridoo, python, spider, beetle,
   cassowary, berg, devil, icypole and mud crab lines.
   Loaded after wildart3.js (uses WK).
   ========================================================= */
(() => {
  const { taper, rings, grass, puddle, sand, stones, litter, branch, drop, dress, along } = WK;
  const snow = (p, cx, y, w) => {
    p.e(cx, y + 1.6, w, 2.4, '#cfe6f6'); p.e(cx - w * 0.15, y + 0.9, w * 0.7, 1.3, '#f4faff');
    for (const k of [-0.6, 0.2, 0.7]) p.r(cx + w * k, y + 1.2, 1, 1, '#ffffff');
  };

  /* ---------------- Pteroo ---------------- */
  redrawStage('pteroo', p => {
    const wg = '#4a3a34', wgd = '#2e2420', wgl = '#7a6458', bd = '#5a463a', mn = '#d88a3a', mnl = '#f0b060', hd = '#6a5040', fig = '#8a3a6a', figl = '#c8609a';
    branch(p, 4, 61, 60, 59);
    // the far wing half open, long finger bones through it
    p.p([40, 36, 54, 24, 60, 32, 58, 40, 61, 48, 54, 50, 46, 54], wg);
    p.ln([40, 37, 54, 24.6], 1.4, wgd); p.ln([54, 25, 58, 40], 1, wgd); p.ln([54, 25, 53.6, 50], 1, wgd); p.ci(54, 24.4, 1.2, wgl);
    // feet gripping the branch
    p.ln([31, 54, 30, 59], 1.5, wgd); p.ln([37, 54, 38, 58.6], 1.5, wgd);
    // the body wrapped in the near wing like a cloak
    p.b(34, 45, 8.6, 11, bd);
    p.p([30, 36, 26, 48, 30, 56, 40, 56, 42, 44, 38, 36], wg); p.ln([29, 40, 28, 54], 1, wgd); p.ln([35, 40, 36, 55], 1, wgd);
    // the golden mantle round its shoulders
    p.b(30, 33, 8.6, 6, mn); p.e(28.6, 31.4, 4, 2, mnl);
    // ears and the fox-like face
    p.e(26.4, 21.6, 2.2, 3.8, wg, -0.25); p.e(31, 21.4, 2, 3.4, wg, 0.3);
    p.b(24, 29.6, 7, 6, hd); p.p([18, 28.6, 10, 31.6, 18, 35], hd); p.ci(10.4, 31.8, 1.1, '#1a1010');
    p.eye(21, 27.6, 1.7);
    // a fig held up in its thumb claw
    p.ci(22, 40, 2.6, fig); p.ci(21.2, 39, 0.9, figl); p.ln([22, 37.4, 23, 36], 1, '#5a8a3a');
    p.e(25.6, 41.2, 1.8, 1.4, wg);
  }, q => {
    q.eye(21, 27.6, 1.7, '#4a2a18');
    q.tufts(30, 33, 8.6, 6, '#d88a3a', 2.4, 4.6, 4, 1.6);
    q.strands(30, 33, 8.6, 6, '#b86a2a', -0.4, 1.4, 4, 2);
    q.claws([[28.6, 58.6, 2.8, 1.2], [36.4, 58.2, 2.8, 1.2], [24, 41.6, 2.6, 1.2]], '#2a1e1a');
    q.px(14, 30.4, '#8a6a58');
  });

  /* ---------------- Barrafry ---------------- */
  redrawStage('barrafry', p => {
    const sv = '#c8ccd0', bk = '#6a7a7a', fn = '#9aa8a8', fnd = '#6a7a7a', ey = '#ff6a3a', sn = '#6a5038', snl = '#8a6a4a', wd = '#5a8a4a', bu = '#c4ecff';
    // the sunken snag it lurks beside, weed on the riverbed, bubbles rising
    p.ln([30, 64, 40, 52, 58, 42], 4, sn); p.ln([46, 47.6, 54, 51], 2.4, sn); p.ln([31.6, 62, 40.6, 52.6, 56, 43], 1, snl);
    for (const [x, h, a] of [[8, 10, -0.2], [12, 7, 0.25], [50, 8, 0.1], [57, 11, -0.15]]) p.p([x - 1, 64, x + Math.sin(a) * h, 64 - h, x + 1, 64], wd);
    for (const [x, y, r] of [[12, 30, 1.4], [9, 24, 1], [14, 19, 0.8]]) p.ring(x, y, r, 0.8, bu);
    // tail, the spiny dorsal fin, the fin underneath
    p.p([46, 44, 58, 36, 56, 44, 58, 52], fn); p.ln([48, 44, 56, 39.6], 1, fnd); p.ln([48, 45, 56, 49], 1, fnd);
    p.p([27, 37, 30, 30, 33, 35.4, 36, 30, 39, 35.4, 42, 31, 44, 38], bk);
    p.p([33, 52, 38, 58, 40, 51], fn);
    // the silver body with its dark back
    p.e(32, 44, 16, 9, sv); p.e(34, 40, 14, 4, bk); p.e(30, 48.6, 10, 2.2, '#e4e8ea');
    // the big jaw, a fin, the eye glowing red
    p.ln([16, 48, 24, 49.4], 1, '#5a6a6a'); p.p([16, 47, 17.6, 50.4, 23, 49], '#a8b0b4');
    p.e(28.6, 48, 3.2, 1.6, fn, 0.5);
    p.ci(21, 43, 2.7, ey); p.ci(21.6, 43.4, 1.1, '#1a1010');
  }, q => {
    q.scales(33, 45, 12, 6, 30, '#e8ecee', '#8a9a9a');
    q.px(20, 42, '#ffffff'); q.glow(21, 43, 2.6, '#ffb08a');
    q.ln([25, 41, 25.6, 47], 1, '#a0aab0');
  });

  /* ---------------- Cassowlet ---------------- */
  redrawStage('cassowlet', p => {
    const br = '#a87a4a', st = '#ecd09a', lg = '#c8a860', lgd = '#9a8048', bk = '#4a3a30', fr = '#3a6ae0', frl = '#8ab0ff', fn = '#4a8a3a', fnl = '#6aaa4a';
    litter(p, 32, 60, 24);
    // a fern frond behind
    const F = [52, 61, 54, 48, 58, 37]; p.ln(F, 1.2, fn);
    for (const k of [0.25, 0.45, 0.65, 0.85]) { const [x, y] = along(F, k); p.e(x - 2.6, y + 0.4, 2.4, 0.9, fnl, 0.3); p.e(x + 2.6, y - 0.4, 2.4, 0.9, fnl, -0.3); }
    // blue rainforest fruit fallen on the floor
    p.ci(10, 58.4, 2.6, fr); p.ci(9.2, 57.4, 0.9, frl); p.ci(15.4, 59.6, 2, fr);
    // legs
    p.ln([31, 50, 29.6, 59.6], 2.2, lgd); p.ln([29.6, 59.6, 26.6, 60], 1.2, lgd);
    p.ln([36, 50, 38, 60], 2.4, lg); p.ln([38, 60, 34.6, 60.6], 1.3, lg); p.ln([38, 60, 41, 60.6], 1.2, lg);
    // the striped body and tail fluff
    p.e(46.6, 41, 3.4, 2.6, br, 0.5);
    p.b(35, 44, 12, 10, br);
    p.ln([24, 40, 32, 37, 42, 37, 47, 40], 2, st); p.ln([23.6, 45, 34, 43.6, 46.6, 44.6], 2, st); p.ln([26, 50, 35, 49.4, 44, 50], 1.6, st);
    // neck and head, striped too
    p.e(25, 37, 3.6, 6, br, 0.3); p.ln([24, 32, 26, 42], 1.4, st);
    p.b(21.4, 30, 6, 5.6, br); p.ln([16, 28.6, 26.6, 27], 1.4, st);
    p.p([16, 30, 9.6, 32.4, 16, 33.4], bk);
    p.eye(19.4, 28.6, 1.6);
  }, q => {
    q.eye(19.4, 28.6, 1.6, '#3a2418');
    q.tufts(35, 44, 12, 10, '#a87a4a', -2.8, 0.2, 7, 1.8, 1.2);
    q.tufts(21.4, 30, 6, 5.6, '#a87a4a', -2.6, -0.6, 3, 1.4, 1.1);
    q.px(8.6, 57, '#ffffff');
  });

  /* ---------------- Tazzle ---------------- */
  redrawStage('tazzle', p => {
    const bk = '#26242a', b2 = '#3e3a44', wh = '#f2f2f2', pk = '#e89aa8', ear = '#f07a8a', mo = '#c84a5a', mod = '#8a2a3a', th = '#ffffff', gl = '#ff9aa8';
    stones(p, 34, 59.6, 26, ['#8a8a7a', '#5e5e52', '#b4b4a2']);
    p.e(20, 58.4, 4, 1, '#6a9a4a'); p.e(48, 58.8, 3, 0.9, '#6a9a4a');
    // the thick tail
    p.p([44, 50, 57, 45, 58.6, 49, 46, 55], bk);
    // legs braced for a fight
    p.b(26, 57, 4, 4, bk); p.b(42, 57, 4, 4, bk);
    // the body and its white chest blaze
    p.b(35, 49, 12, 9, bk); p.e(37, 44.6, 8, 3, b2, -0.1);
    p.p([27, 45, 38, 43.6, 37, 47, 29, 48.4], wh);
    // ears flushed red with anger
    p.b(21, 40, 4, 4, bk); p.e(21, 40, 2.2, 2.4, ear); p.b(30, 39, 4, 4, bk); p.e(30, 39, 2.2, 2.4, ear);
    // the head, jaws wide in a screeching growl
    p.b(24, 47, 9, 8, bk);
    p.p([13.6, 46.4, 23, 46.6, 22, 54, 15, 52.6], mo); p.e(18, 50.4, 3, 1.6, mod);
    p.p([15, 46.8, 16, 49.4, 17, 46.8], th); p.p([19, 47, 20, 49.6, 21, 47], th); p.p([16, 52.4, 17, 50, 18, 52.8], th);
    p.e(13.4, 45.2, 1.8, 1.5, pk);
    p.eye(22.6, 43.4, 1.6);
    // the growl
    p.ln([7, 40, 4, 36.6], 1, gl); p.ln([10, 37, 9, 32.6], 1, gl); p.ln([5, 45.6, 1, 44.6], 1, gl);
  }, q => {
    q.eye(22.6, 43.4, 1.6, '#3a1a1a');
    q.tufts(35, 49, 12, 9, '#26242a', -2.6, -0.4, 5, 1.6, 1.1);
    q.strands(35, 49, 12, 9, '#4a4652', -1.4, 0.4, 4, 2.4);
    q.claws([[22.6, 60.6, 2.9, 1.2], [38.6, 60.6, 2.9, 1.2]], '#d8d0c0');
  });

  /* ---------------- Thylakit ---------------- */
  redrawStage('thylakit', p => {
    const fu = '#c8a070', fd = '#a88050', fl = '#e4c89a', st = '#5a3a24', ear = '#e8b0a0', mo = '#b84a4a', th = '#ffffff';
    grass(p, 34, 60, 24);
    // the stiff tapering tail
    taper(p, [47, 44, 55, 48, 61, 52], 5, 1.6, '#b89060');
    // far legs
    p.ln([28, 50, 27, 59.4], 3, fd); p.ln([44, 50, 46, 59.4], 3, fd);
    // the body with dark stripes across its back and rump
    p.b(36, 46, 13, 8, fu); p.e(30, 50, 7, 3, fl);
    for (const x of [38, 42, 46, 50]) { const t = (x - 36) / 13, top = 46 - 8 * Math.sqrt(Math.max(0, 1 - t * t)); p.ln([x, top + 0.8, x - 1.6, top + 7], 2.2, st); }
    // near legs and feet
    p.ln([25, 51, 24, 59.6], 3.2, fu); p.ln([42, 51, 42, 59.6], 3.2, fu); p.e(22.6, 60.2, 2.6, 1.1, fd); p.e(40.6, 60.2, 2.6, 1.1, fd);
    // ears up
    p.e(23, 32, 3.2, 3.8, '#b08860'); p.e(23, 33, 1.6, 2.2, ear); p.e(28, 33, 2.8, 3.4, '#b08860');
    // the head mid-way through its famous wide yawn, eyes squeezed shut
    p.b(22, 40, 7.5, 6.5, fu);
    p.p([17, 37, 8, 38.4, 7.4, 41, 16, 42], fu); p.p([16, 44, 8.4, 47.8, 9.4, 49.2, 18, 47], fu);
    p.p([8, 41, 16, 42, 16, 44.4, 8.6, 47.6], mo);
    p.p([9, 41.2, 10, 42.8, 11, 41.4], th); p.p([12.4, 41.6, 13.4, 43, 14.4, 41.8], th); p.e(11.6, 45.4, 2.4, 0.9, '#e88aa0');
    p.ci(7.6, 38.4, 1.3, '#2a1a14');
    p.ln([19, 37.4, 21, 38.6, 23, 37.4], 1, '#2a1a14');
  }, q => {
    q.tufts(36, 46, 13, 8, '#c8a070', -2.6, -0.6, 5, 1.6, 1.1);
    q.strands(36, 46, 13, 8, '#a88050', -0.4, 1.2, 4, 2.4);
    q.claws([[20.4, 60.2, 2.9, 1.2], [38.4, 60.2, 2.9, 1.2]], '#5a4028');
  });

  /* ---------------- something to stand on ---------------- */
  const RED = ['#d8905a', '#a8603a', '#f0b080'];
  dress('dustling', p => sand(p, 32, 60, 18, RED));
  dress('chirrup', p => branch(p, 4, 59.8, 60, 58.2));
  dress('didgelet', p => grass(p, 30, 57.4, 24));
  dress('coilet', p => { p.ln([0, 60.6, 64, 60], 5.4, '#9a7a54'); p.ln([0, 58.2, 64, 57.6], 1, '#c0a07a'); for (const x of [8, 56]) p.ci(x, 60.4, 0.9, '#5a5a62'); });
  dress('fanlet', p => litter(p, 30, 59, 20));
  dress('boomble', p => litter(p, 34, 60, 22));
  dress('glintle', p => litter(p, 30, 60, 20));
  dress('cassowarden', p => litter(p, 34, 61, 22));
  dress('floelet', p => snow(p, 32, 59.6, 22));
  dress('bergalith', p => snow(p, 32, 59.4, 29));
  dress('devilash', p => stones(p, 34, 61, 28, ['#8a8a7a', '#5e5e52', '#b4b4a2']));
  dress('mudnip', p => {
    puddle(p, 32, 60, 29, ['#7a5a3a', '#a8885e']);
    for (const [x0, x1] of [[2, 10], [54, 62]]) p.ln([x0, 62, (x0 + x1) / 2, 54, x1, 62], 1.8, '#6a5038');
  });
})();

