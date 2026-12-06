'use strict';
/* =========================================================
   WILDBOUND — wildart6.js
   The Wildling art revamp, batch 6 (see wildart.js for the kit and the idea):
     Kindlet    at the edge of a grass fire, beak open to snap up a fleeing grasshopper
     Wedgling   a fluffy eaglet in its stick nest on a rock ledge, wings out, glaring
     Snapling   a croc hatchling on the river bank beside the egg it came out of
     Saltjaw    barnacles growing on its armour, in the shallows at the river mouth
   and something to stand on for the pygmy possum, snow gum, yowie, eagle, kangaroo lines and
   the three Keepers.
   Loaded after wildart5.js (uses WK).
   ========================================================= */
(() => {
  const { taper, rings, grass, puddle, sand, stones, litter, branch, drop, dress, along } = WK;
  const RED = ['#d8905a', '#a8603a', '#f0b080'];
  const snow = (p, cx, y, w) => { p.e(cx, y + 1.6, w, 2.4, '#cfe6f6'); p.e(cx - w * 0.15, y + 0.9, w * 0.7, 1.3, '#f4faff'); };

  /* ---------------- Kindlet ---------------- */
  redrawStage('kindlet', p => {
    const dn = '#7a5a48', dk = '#4e382c', ch = '#d8b890', em = '#ff8a30', eml = '#ffd060', sm = '#a8a8b0', sml = '#d0d0d8', lg = '#d8a840', bu = '#3a3028', gr = '#c8b060';
    // the scorched edge of a grass fire: flames licking behind, smoke rising, dry grass still standing in front
    p.e(32, 61.2, 29, 2.4, '#5a4a3a'); p.e(16, 60.6, 11, 1.2, '#8a7a58');
    p.e(54, 40, 5, 3.6, sm); p.e(57.6, 32, 4, 3, sml); p.e(52.6, 25, 3, 2.4, sml);
    for (const [x, y, h] of [[49, 60.6, 10], [55, 61.4, 13], [60.6, 60, 9]]) { p.p([x - 3.4, y, x, y - h, x + 3.4, y], em); p.p([x - 1.8, y, x + 0.4, y - h * 0.55, x + 1.8, y], eml); }
    for (const [x, h, a] of [[6, 7, -0.2], [9, 9, 0.15], [12, 6, -0.1], [21, 5, 0.25]]) p.p([x - 0.8, 61.4, x + Math.sin(a) * h, 61.4 - h, x + 0.8, 61.4], gr);
    p.ln([40, 61.4, 39, 57], 1, bu); p.ln([43, 61.4, 44, 58], 1, bu);
    // legs
    p.ln([30, 54, 29, 60.6], 1.4, lg); p.ln([36, 54, 37, 60.6], 1.4, lg);
    // tail, then the smoky body flecked with ember colours
    p.p([44, 48, 56, 53, 53, 57.6, 42, 54], dk);
    p.b(35, 46, 12, 11, dn); p.e(31, 49, 7, 7, ch);
    for (const [x, y] of [[29, 47], [33, 51], [30, 53]]) p.ci(x, y, 1.1, '#c07a50');
    p.e(41, 45, 7, 8, dk, 0.35); p.e(45, 51, 3, 1.8, em, 0.6); p.ci(46, 52, 0.9, eml);
    // the head lunging forward, beak wide to snap
    p.b(26, 32, 9, 8, '#8a6a56'); p.e(22, 34, 4, 3, '#e8d4b8');
    // a raptor's hooked upper bill over a short lower one, yellow cere at the base
    p.p([18.6, 29.2, 15, 29.4, 12.2, 31, 11.6, 34.2, 13.2, 32.8, 18.6, 33], bu); p.p([18, 34.6, 14, 35.2, 18, 36.6], bu);
    p.e(16.4, 33.9, 1.8, 0.8, '#e07a6a'); p.e(18.8, 31, 1.5, 1.4, lg);
    p.eye(24.6, 30, 1.7);
    // the grasshopper leaping away
    p.e(6, 25, 3, 1.3, '#8aa040', -0.3); p.ln([7, 25.4, 10, 21, 12, 26.6], 1, '#6a8030'); p.ln([3.6, 24, 1.6, 21], 0.8, '#6a8030');
  }, q => {
    q.eye(24.6, 30, 1.7, '#c87a2a');
    q.tufts(35, 46, 12, 11, '#7a5a48', -2.8, -0.2, 6, 1.8, 1.2);
    q.tufts(26, 32, 9, 8, '#8a6a56', -2.6, -0.4, 4, 1.6, 1.1);
    for (const [x, y] of [[47, 47], [52, 54], [58, 51]]) q.px(x, y, '#ffd060');
    q.claws([[27, 61, 2.9, 1.2], [35, 61, 2.9, 1.2]], '#a88030');
  });

  /* ---------------- Wedgling ---------------- */
  redrawStage('wedgling', p => {
    const dn = '#ece4d2', dd = '#d4c8b0', dw = '#f6f2e8', br = '#7a5434', bk = '#d8c050', bkd = '#3a3028', nt = '#8a6a44', ntl = '#b08a5a', rk = '#9a8e7a', rkd = '#6a5e4e', bw = '#c0b090';
    // the rock ledge and its big stick nest
    p.e(32, 62, 31, 3, rkd); p.e(10, 60, 9, 3, rk);
    p.e(33, 58.6, 25, 4, nt);
    for (const L of [[10, 57, 26, 60.6], [18, 61, 34, 56.6], [30, 61, 50, 56.4], [42, 61, 58, 57], [12, 59.6, 22, 55.6]]) p.ln(L, 1.4, ntl);
    // wings held out behind it as it practises a pounce, the first brown pin-feathers coming through
    p.p([42, 42, 56, 35, 59, 41, 52, 48, 44, 50], dd); p.ln([46, 42, 56, 37.4], 1.3, br); p.ln([46, 46, 55.6, 42.6], 1.3, br);
    p.p([24, 43, 12, 37, 9, 43, 14, 48, 24, 50], dd); p.ln([20, 44, 12, 39.6], 1.3, br); p.ln([20, 47, 12, 44], 1.3, br);
    // yellow feet gripping the nest
    p.ln([29, 55, 28, 58], 2, bk); p.ln([37, 55, 38, 58], 2, bk);
    // the fluffy body
    p.b(34, 47, 12, 10.6, dn); p.e(30, 49, 6, 7, dw);
    // the big fluffy head, a fierce scowl and a hooked beak
    p.b(26, 32, 9.5, 8.5, dn);
    p.p([18.4, 32, 12, 33, 10.6, 36.4, 13.6, 35.6, 18.4, 35.4], bk); p.p([12, 33, 10, 36.6, 12.4, 35.4], bkd);
    p.eye(22, 30.6, 1.7);
    p.p([18.6, 27.6, 26.6, 26.6, 26.4, 28.4, 19.2, 29.4], bw);
  }, q => {
    q.eye(22, 30.6, 1.7, '#6a3a18');
    q.tufts(26, 32, 9.5, 8.5, '#ece4d2', -2.9, -0.3, 6, 1.8, 1.2);
    q.tufts(34, 47, 12, 10.6, '#ece4d2', -0.8, 0.6, 4, 1.8, 1.2);
    q.claws([[26.4, 58.6, 2.8, 1.3], [36.4, 58.6, 2.8, 1.3]], '#2a2420');
    q.ln([16, 60, 30, 58], 1, '#5e4630'); q.ln([38, 60.4, 52, 58.4], 1, '#5e4630');
  });

  /* ---------------- Snapling ---------------- */
  redrawStage('snapling', p => {
    const ol = '#889a50', od = '#4a5a34', oll = '#a8b868', be = '#d8d0a0', th = '#f8f8f0', ey = '#e8c040', sh = '#f4f0e4', shd = '#c8c0a8', wa = '#5ab8ec', wl = '#c4ecff';
    // the river's edge: the muddy bank, water lapping in front, the egg it hatched from
    p.e(40, 60.6, 24, 2.6, '#8a7a5a'); p.e(12, 61.4, 13, 2.4, wa); p.ln([2, 60.6, 10, 60], 1, wl);
    p.e(55, 58, 5, 3.2, sh); p.p([50, 57.6, 52, 54.2, 54, 56.4, 56, 53.4, 58, 56.2, 60, 57.6], sh); p.e(55, 59.4, 4, 1, shd);
    // the tail curling round behind
    const T = [38, 52, 45, 54, 49, 58, 45, 60.4];
    taper(p, T, 6, 1.6, ol);
    for (const k of [0.2, 0.45, 0.7]) { const [x, y, nx, ny] = along(T, k); p.p([x - 1.2, y, x - nx * 2.6, y - ny * 2.6, x + 1.2, y], od); }
    // far legs
    p.b(36, 56.4, 3.2, 2.8, od); p.b(22, 56.4, 3.2, 2.8, od);
    // the body, rows of keeled scutes
    p.b(30, 50, 11, 6, ol); p.e(28, 54, 9, 2, be);
    for (let x = 22; x <= 38; x += 4) p.p([x - 1.6, 45.6, x, 42.4, x + 1.6, 45.6], od);
    // near legs
    p.b(25, 57.4, 3.6, 3, ol); p.b(38.6, 57, 3.4, 3, ol);
    // the head, mouth a little open on a row of tiny teeth, a bright eye up top
    p.b(16, 48, 6, 4.4, ol); p.p([12, 45.6, 3, 47.6, 3, 50.6, 12, 51.4], ol);
    p.ln([4, 49.6, 14, 50.2], 1, od);
    for (const x of [5, 8, 11]) p.p([x, 49.6, x + 1, 51.8, x + 2, 49.6], th);
    p.b(15, 44, 2.8, 2.4, ol); p.ci(15, 44, 1.5, ey); p.r(14.2, 43.8, 1.6, 0.8, '#1a1410');
  }, q => {
    q.scales(30, 49, 9, 4, 20, '#a8b868', '#3a4a28');
    q.px(14.2, 43.2, '#ffffff');
    q.px(4, 47.4, '#3a4a28'); q.px(1.4, 60, '#ffffff');
    q.claws([[22, 59.6, 2.9, 1.2], [35.6, 59.4, 2.9, 1.2]], '#d8d0b0');
  });

  /* ---------------- Saltjaw: barnacles on its armour, the river mouth around it ---------------- */
  dress('saltjaw', p => { sand(p, 34, 58.6, 28); p.e(6, 60.6, 9, 2.4, '#5ab8ec'); p.ln([0, 58.8, 4, 58, 8, 59, 12, 58.4, 15, 59.6], 1.4, '#f2faff'); },
    p => { for (const [x, y, r] of [[27.6, 44.4, 1.3], [29.8, 43.6, 1.05], [28.8, 45.8, 0.85], [40.8, 44.2, 1.15], [42.6, 45, 0.85]]) { p.p([x - r, y + 0.6, x - r * 0.4, y - r * 1.1, x + r * 0.4, y - r * 1.1, x + r, y + 0.6], '#e8e4d8'); p.ci(x, y - r * 0.8, r * 0.36, '#8a8478'); } });

  /* ---------------- something to stand on ---------------- */
  dress('snoozum', p => snow(p, 34, 60, 21));
  dress('hibernox', p => snow(p, 34, 61.4, 27));
  dress('snowsprig', p => snow(p, 32, 60.4, 18));
  dress('frostbark', p => snow(p, 32, 61, 26));
  dress('yowlet', p => grass(p, 32, 60.2, 19));
  dress('yowlurk', p => litter(p, 36, 61.2, 22));
  dress('wedgetalon', p => stones(p, 40, 59.4, 24, ['#9a8e7a', '#6a5e4e', '#c4b8a2']));
  dress('joeling', p => grass(p, 40, 61, 22));
  dress('boxaroo', p => sand(p, 38, 62, 25, RED));
  // (the three Keepers are redrawn whole in legendart.js)

  /* ---------------- the floaters: a little sea, sky or desert around them ---------------- */
  const SEABED = ['#d8c088', '#b8a068', '#ece0b0'];
  const bubbles = (p, pts) => { for (const [x, y, r] of pts) { p.ci(x, y, r, '#bfe8f8'); p.ci(x - r * 0.35, y - r * 0.35, r * 0.4, '#ffffff'); } };
  const weed = (p, y, blades) => { for (const [x, h, a] of blades) p.p([x - 0.9, y, x + Math.sin(a) * h, y - h, x + 0.9, y], '#6a9a4a'); };
  const outback = (p, cx, y, w) => {
    sand(p, cx, y, w, RED);
    for (const [x, h, a] of [[cx - w * 0.82, 6, -0.3], [cx - w * 0.76, 7, 0.1], [cx - w * 0.7, 5, 0.35], [cx + w * 0.74, 5, -0.2], [cx + w * 0.8, 6, 0.25]]) p.p([x - 0.7, y + 0.6, x + Math.sin(a) * h, y + 0.6 - h, x + 0.7, y + 0.6], '#b8a050');
  };
  const nightStars = (p, pts) => { for (const [x, y] of pts) { p.ci(x, y, 0.7, '#fff4b0'); p.ln([x - 1.6, y, x + 1.6, y], 0.4, '#fff4b0'); p.ln([x, y - 1.6, x, y + 1.6], 0.4, '#fff4b0'); } };

  dress('jellbox', p => { sand(p, 32, 61, 22, SEABED); weed(p, 62, [[12, 9, -0.2], [15, 6, 0.25], [50, 8, 0.2], [53, 5, -0.2]]); },
    p => bubbles(p, [[52, 22, 1.4], [55, 16, 1], [50, 12, 0.8], [13, 30, 1]]));
  dress('speckling', p => { sand(p, 36, 61.4, 26, SEABED); weed(p, 62.4, [[6, 7, -0.2], [9, 5, 0.25]]); },
    p => { for (const [x, y] of [[5, 41], [3, 45], [7, 47], [4, 50], [8, 43]]) p.ci(x, y, 0.7, '#f0a0a0'); bubbles(p, [[14, 26, 1.3], [18, 21, 1], [15, 16, 0.8]]); });
  // a morning cloud drifting over a little island
  dress('cumulet', p => {
    p.e(32, 61.8, 26, 1.8, '#5aa0d8'); p.e(24, 61.2, 10, 0.8, '#a8d8f4');
    p.e(47, 60.8, 7, 1.8, '#e8d098');
    p.ln([47, 60.4, 48, 52.6], 1.2, '#8a6a44');
    for (const L of [[48, 52.6, 44, 54.4], [48, 52.6, 52.4, 54], [48, 52.6, 47, 49.6], [48, 52.6, 50.6, 50.4]]) p.ln(L, 1.2, '#4a9a4a');
  });
  // the min min lights hover over red sand under the stars, leaving it white with frost
  const frostyOutback = (p, cx, y, w) => {
    outback(p, cx, y, w);
    p.e(cx - w * 0.2, y + 0.5, w * 0.42, 1.1, '#e6f2fc'); p.e(cx + w * 0.42, y + 1, w * 0.2, 0.8, '#e6f2fc');
    for (const k of [-0.82, -0.76, -0.7, 0.74, 0.8]) p.ci(cx + w * k, y - 4.4, 0.8, '#f4faff');
  };
  dress('mindle', p => frostyOutback(p, 31, 60.4, 22), p => nightStars(p, [[6, 12], [57, 16], [52, 7]]));
  dress('minmirage', p => frostyOutback(p, 32, 61, 27), p => nightStars(p, [[3, 4], [61, 20]]));
  dress('spectrafan', p => litter(p, 32, 60.6, 24));
  dress('scorchemist', p => litter(p, 36, 61.6, 26));
})();
