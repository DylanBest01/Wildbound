'use strict';
/* =========================================================
   WILDBOUND — wildart5.js
   The Wildling art revamp, batch 5 (see wildart.js for the kit and the idea):
     Neckling   on the mud bank by a puddle, the long neck curled out in an S
     Raylet     gliding over the sandy floor, its shadow below, little fish riding along
     Beardlet   on a warm sandstone rock, beard puffed out, one arm raised in a slow wave
     Dugling    over the seagrass meadow, munching a strand and humming
     Wombit     digging its burrow into a snowy bank
   and something to stand on for the octopus, sea lion, mole, termite, billy,
   wombat and diprotodon lines.
   Loaded after wildart4.js (uses WK).
   ========================================================= */
(() => {
  const { taper, rings, grass, puddle, sand, stones, litter, branch, drop, dress, along } = WK;
  const SEA = ['#d8c088', '#b8a068', '#ece0b0'], RED = ['#d8905a', '#a8603a', '#f0b080'];
  const snow = (p, cx, y, w) => { p.e(cx, y + 1.6, w, 2.4, '#cfe6f6'); p.e(cx - w * 0.15, y + 0.9, w * 0.7, 1.3, '#f4faff'); };
  const note = (p, x, y, c) => { p.e(x, y, 1.4, 1.1, c, -0.3); p.ln([x + 1.2, y, x + 1.2, y - 5, x + 3.2, y - 3.8], 1, c); };

  /* ---------------- Neckling ---------------- */
  redrawStage('neckling', p => {
    const sh = '#5a5a3a', shl = '#7a7a52', shd = '#3a3a24', sk = '#7a7a5a', skl = '#a8a884', pl = '#c8b878';
    // the mud bank and the puddle it has found
    p.e(40, 60.6, 21, 2.4, '#8a7a5a'); puddle(p, 12, 59.6, 12);
    // far legs
    p.e(28, 58, 3, 2, sk); p.e(51, 58, 3, 2, sk);
    // the shell, plastron and scutes
    p.b(40, 50, 13, 8, sh); p.e(38, 56, 14, 2.5, pl);
    p.e(35, 46.6, 4, 2.6, shl); p.e(43, 46.2, 4, 2.6, shl); p.e(48, 50, 3, 2, shl);
    p.ln([31, 49, 52, 49], 1, shd); p.ln([39, 43, 39, 55], 1, shd);
    // near legs and the tail
    p.p([52, 54, 57, 55, 52, 56.6], sk);
    p.b(30, 58.6, 3.2, 2.4, sk); p.b(47, 58.6, 3.2, 2.4, sk);
    // the long neck curled out in an S, pale underneath
    const N = [30, 52, 24, 50.6, 20, 45, 16, 40.6];
    taper(p, N, 4.4, 3, sk); p.ln([28, 53, 23, 51.6, 19.6, 47], 1, skl);
    // the head
    p.b(13, 38.6, 4.6, 3.4, sk); p.ln([8.6, 40, 12, 40.4], 1, shd);
    p.eye(11.6, 37.6, 1.2);
  }, q => {
    q.eye(11.6, 37.6, 1.2, '#3a2a18');
    q.scales(40, 49, 11, 5, 18, '#8a8a62', '#2e2e1c');
    q.claws([[27.4, 59.4, 2.9, 1.2], [44.4, 59.4, 2.9, 1.2]], '#3a3a24');
  });

  /* ---------------- Raylet ---------------- */
  redrawStage('raylet', p => {
    const bd = '#3a4a6a', bdl = '#56688c', bdd = '#26304a', wh = '#d8e0e8', fi = '#f0c040', fid = '#d08020';
    sand(p, 32, 60.4, 27, SEA); p.e(32, 61.4, 17, 1.6, '#b8a068');
    // the tail
    p.ln([32, 52, 34, 58.6], 1, bdd);
    // the wings: a flat diamond kite
    p.p([32, 36, 4, 46, 14, 50, 32, 54, 50, 50, 60, 46], bd);
    p.p([32, 39, 12, 46, 20, 48, 32, 50.6, 44, 48, 52, 46], bdl);
    p.e(21, 45.4, 4, 1.6, wh, -0.2); p.e(43, 45.4, 4, 1.6, wh, 0.2);
    // the head fins curled forward like horns
    p.p([27, 40, 23, 32, 26, 32, 29.6, 38], bd); p.p([37, 40, 41, 32, 38, 32, 34.4, 38], bd);
    p.eye(26.6, 42, 1.3); p.eye(37.4, 42, 1.3);
    p.ln([29, 46, 32, 47.4, 35, 46], 1, bdd);
    // little fish riding along with it
    for (const [x, y] of [[10, 32], [51, 27], [56, 36]]) { p.e(x, y, 2.4, 1.2, fi); p.p([x + 2, y, x + 4, y - 1.4, x + 4, y + 1.4], fid); }
  }, q => {
    q.eye(26.6, 42, 1.3, '#1a2030'); q.eye(37.4, 42, 1.3, '#1a2030');
    for (const [x, y] of [[9, 31.6], [50, 26.6], [55, 35.6]]) q.px(x, y, '#2a2020');
    q.ln([14, 47, 30, 52], 1, '#2e3a58'); q.ln([50, 47, 34, 52], 1, '#2e3a58');
  });

  /* ---------------- Beardlet ---------------- */
  redrawStage('beardlet', p => {
    const sk = '#c8a060', sd = '#8a6a3a', be = '#ecd8a8', bd = '#4a3a2a', bdl = '#7a5a3a', sp = '#a87a40';
    const spike = (x, y, h, c) => p.p([x - 1.4, y, x, y - h, x + 1.4, y], c);
    stones(p, 34, 58.6, 27, ['#c8a070', '#8a6a48', '#e8c49a']);
    // the tail, banded
    const T = [42, 52, 52, 54, 62, 56.4];
    taper(p, T, 6, 1.6, sd); rings(p, T, 6, 1.6, 3, '#6a4a28', 0.3, 0.85, 1.4);
    // far legs
    p.ln([42, 53, 46, 57.6], 3, sd); p.ln([24, 53, 22.6, 58], 2.6, sd);
    // the body, soft spikes along its sides, darker spots on its back
    for (let x = 24; x <= 42; x += 3.6) { const t = (x - 33) / 12; spike(x, 50 - 7 * Math.sqrt(Math.max(0, 1 - t * t)) + 1, 3, sp); }
    p.b(33, 50, 12, 7, sk); p.e(32, 54, 9, 2.4, be);
    for (const [x, y] of [[28, 47], [34, 46], [39, 48]]) p.e(x, y, 2.2, 1.4, sd);
    // the near back leg
    p.ln([38, 54, 40, 58.6, 36, 59], 3.2, sk);
    // the head, its spiky beard puffed out under the chin
    p.p([7.6, 50.6, 19, 51, 18, 57, 15, 55, 12.4, 57.4, 9.6, 55], bdl);
    for (const [x, y] of [[9.6, 55], [12.6, 57.2], [16, 56.6]]) spike(x, y + 1.8, 2.2, bd);
    p.b(13, 47.4, 6.8, 5, sk); spike(15, 43.6, 2.6, sp); spike(18, 44.4, 2.4, sp);
    p.ln([6.6, 49.6, 13, 50], 1, sd);
    p.eye(12, 46, 1.5);
    // the near front leg raised in a slow wave hello
    p.ln([25, 53, 28, 46, 25, 39.6], 2.6, sk);
    p.ln([25, 39.6, 22.4, 37.4], 1, sk); p.ln([25, 39.6, 24.4, 36.2], 1, sk); p.ln([25, 39.6, 26.8, 36.8], 1, sk);
  }, q => {
    q.eye(12, 46, 1.5, '#4a2a10');
    q.scales(33, 50, 10, 5, 26, '#e8c890', '#6a4a28');
    q.scales(13, 47, 5, 3, 8, '#e8c890', '#6a4a28');
    q.claws([[35.6, 59.6, 2.9, 1.2], [21.8, 58.6, 2.9, 1.2]], '#5a3a20');
  });

  /* ---------------- Dugling ---------------- */
  redrawStage('dugling', p => {
    const gy = '#9aa0aa', gd = '#6e7480', lt = '#c8ccd4', no = '#5a5e66', sg = '#4a9a58', sgl = '#7ac884', nt = '#e8f4ff';
    // the seagrass meadow below
    sand(p, 32, 60.4, 28, SEA);
    for (let x = 4, i = 0; x < 62; x += 3.4, i++) { const h = 5 + (i * 5 % 4) * 1.6, lean = (i & 1 ? 1 : -1) * 1.6; p.p([x - 1, 62, x + lean, 62 - h, x + 1, 62], i % 3 ? sg : sgl); }
    // the tail flukes
    p.p([44, 46, 58, 40, 62, 47, 58, 54, 46, 52], gd);
    // the body and pale belly, a flipper
    p.b(32, 47, 15, 9, gy); p.e(30, 51, 12, 4, lt);
    p.e(28, 55, 4, 2, gd, 0.5);
    // the head, its bristly snout munching a strand of seagrass
    p.b(16, 45, 7, 6, gy); p.e(10, 48, 3.6, 3.2, no);
    p.ln([8, 50.4, 5, 55, 6.4, 60], 1.4, sg);
    p.eye(17, 42.4, 1.5);
    // humming away to itself
    note(p, 22, 34, nt); note(p, 29, 29, nt);
  }, q => {
    q.eye(17, 42.4, 1.5, '#2a2a34');
    for (const [x, y] of [[8, 47], [10, 49.6], [12, 47.4], [9.4, 46]]) q.px(x, y, '#3a3e46');
    q.ln([22, 41, 40, 39.4], 1, '#b4bac4');
  });

  /* ---------------- Wombit ---------------- */
  redrawStage('wombit', p => {
    const fu = '#7e8ca4', fd = '#56617a', lt = '#b6c2d6', no = '#2a2224', sn = '#cfe6f6', snl = '#f4faff';
    // snow underfoot, flicking up behind it as it digs
    snow(p, 34, 60, 28); p.e(54, 58.6, 6, 3, sn); p.e(56, 56.6, 3, 1.6, snl);
    for (const [x, y, r] of [[56, 40, 1.4], [60, 46, 1.1], [52, 34, 1], [61, 36, 0.8]]) p.ci(x, y, r, snl);
    // legs
    p.b(23, 57, 5, 4, fd); p.b(31, 58, 5, 3.5, fd); p.b(43, 57, 5, 4, fd); p.b(50, 58, 4.5, 3.5, fd);
    // the barrel body, snow dusted on its back
    p.b(37, 48, 16, 11, fu); p.e(36, 53, 12, 4, lt); p.e(40, 38.4, 8, 1.8, snl, 0.1);
    // ears, the broad head and the big square nose
    p.b(23, 38, 3, 3, fd); p.b(28, 37, 3, 3, fu);
    p.b(19, 46, 10, 9, fu);
    p.e(11, 48, 4.5, 4, no); p.e(10, 46.5, 1.5, 1, '#5a5254');
    p.eye(18, 44, 1.6);
  }, q => {
    q.eye(18, 44, 1.6, '#2a2020');
    q.tufts(37, 48, 16, 11, '#7e8ca4', -2.6, -0.3, 6, 1.8, 1.2);
    q.strands(37, 48, 16, 11, '#5e6a82', -0.6, 1.0, 5, 2.6);
    q.claws([[17.6, 58.8, 2.8, 1.4], [19.6, 60, 2.5, 1.4], [26, 60, 2.8, 1.4]], '#e8e0d0');
  });

  /* ---------------- something to stand on ---------------- */
  dress('ringling', p => { stones(p, 32, 59.6, 24, ['#8a8a7a', '#5e5e52', '#b4b4a2']); puddle(p, 14, 61, 9); });
  dress('flipup', p => sand(p, 34, 60, 26));
  dress('goldig', p => sand(p, 32, 61, 27, RED));
  dress('termound', p => sand(p, 32, 61, 22, RED));
  dress('billet', p => {
    p.e(30, 61.2, 20, 2.2, '#8a8078'); p.e(26, 60.6, 9, 1.1, '#b0a89e');
    for (const [x, y] of [[12, 60.4], [48, 60.6], [44, 62], [16, 62]]) p.e(x, y, 2.6, 1.6, '#8a8a7a');
    p.ln([30, 61.6, 38, 60.4], 1.6, '#3a2a20'); p.ci(36, 60.8, 0.8, '#ff7a28');
  });
  dress('wombastion', p => snow(p, 34, 61, 28));
  dress('relicub', p => stones(p, 34, 58.6, 23));
})();

