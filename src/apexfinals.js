'use strict';
/* =========================================================
   WILDBOUND — apexfinals.js
   Three Apex finals redrawn to look properly mighty, at the user's request ("all of the apex final
   evolutions need to look very strong"). Megalanox, Aeonox and Cassowrath were also renamed
   (in chapter2.js and roster3.js) so they don't share endings with each other or with Yowrath;
   their ids are unchanged, so saves, teams and wild tables are untouched:
     Cassoraptor (cassowrath)  the Apex bird: the cassowary mid-kick, its dagger claw slashing
                               forward, wing quills flared, the horn casque swept back like a helm
     Megalasaur  (megalanox)   the giant goanna reared up on its tail, jaws wide, throat puffed,
                               claws out, violet venom dripping from its teeth
     Aeonodon    (aeonox)      the diprotodon standing tall (as tall as a person at the shoulder), a true
                               diprotodon face, amber shards along its spine, a wagtail riding on its back
   Crocodread (crocodread), added later: low on all fours at the river's edge with a barramundi in its
                               jaws, so it no longer looks like Megalasaur rearing up
   And the Blaze Apex, added later (its data is in roster4.js):
     Scoriath    (scoriath)    a giant fire python coiled on black basalt, lava glowing in the cracks
                               between its plates, obsidian spikes down its back, fire in its throat
   Loaded after marsupart.js (uses redrawStage from finals.js and the WK kit).
   ========================================================= */
(() => {
  const { taper, rings, drop } = WK;
  const arc = (cx, cy, rx, ry, a0, a1, n) => { const o = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; o.push(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry); } return o; };
  const puffs = (p, list, c0) => { for (const [x, y, r, c] of list) p.ci(x, y, r, c || c0); };
  // a ragged fringe hanging from a line of points: each point drops a strand about h long
  const fringe = (p, pts, h, c) => { for (let i = 0; i < pts.length; i += 2) { const x = pts[i], y = pts[i + 1], k = h * (0.7 + ((i * 7) % 5) * 0.1); p.p([x - 1.6, y - 1, x + 0.4, y + k, x + 1.6, y - 1], c); } };
  const fang = (p, x, y, h, d, c = '#f6efdc') => p.p([x - 0.8, y, x, y + d * h, x + 0.8, y], c);

  /* ---------------- Cassoraptor ---------------- */
  redrawStage('cassowrath', p => {
    const bk = '#22222a', b2 = '#34343f', b3 = '#4e4e60', bl = '#3a8ae0', bll = '#8ac4f8', bld = '#2a62a8', pu = '#5a4ab0', rd = '#e03a3a', rdd = '#a82424',
      lg = '#8e8c6a', lgd = '#63624a', lgl = '#b4b28e', hn = '#b88a4a', hnd = '#7a5a30', hnl = '#e8c890', bkk = '#3a3a42', cl = '#f0e8d4',
      ea = '#4a3a2a', eal = '#6a5438', lf = '#5a9a3a', ld = '#3a6a2a', sl = '#e8fff0', slg = '#9ae8b8';
    // the rainforest floor: dark earth, leaf litter, a fern behind
    p.e(34, 61, 30, 2.8, ea); p.e(38, 60.3, 20, 1.3, eal);
    for (const [x, y, a, c] of [[22, 61, 0.3, '#c89a48'], [30, 61.6, -0.2, lf], [52, 60.8, 0.4, '#b06a3a'], [58, 61.6, -0.3, ld]]) p.e(x, y, 2.8, 1, c, a);
    for (const [a, l] of [[-1.9, 13], [-1.5, 15], [-1.15, 12]]) { const ex = 60 + Math.cos(a) * l, ey = 61 + Math.sin(a) * l; p.ln([60, 61, ex, ey], 1, ld); for (let i = 1; i < 6; i++) { const t = i / 6, x = 60 + (ex - 60) * t, y = 61 + (ey - 61) * t, k = (1 - t) * 3 + 0.8; p.ln([x, y, x - k, y + k * 0.4], 0.8, lf); p.ln([x, y, x + k, y + k * 0.2], 0.8, ld); } }
    // the slash of the dagger claw cutting the air
    p.ln(arc(17, 36, 14, 15, Math.PI * 0.62, Math.PI * 1.1, 12), 1.6, slg); p.ln(arc(17, 36, 14, 15, Math.PI * 0.66, Math.PI * 1.06, 10), 0.7, sl);
    p.ln(arc(18, 37, 10, 11, Math.PI * 0.68, Math.PI * 1.0, 8), 0.8, slg);
    // the far leg, planted, three toes gripping and the inner one's dagger
    taper(p, [47, 40, 50, 51, 46, 58.6], 6.6, 4.6, lgd);
    for (const [x, y] of [[40, 61], [43.4, 61.6], [49.6, 61.2]]) p.ln([46, 58.6, x, y], 2.4, lgd);
    p.p([41, 60.4, 34.6, 60.8, 41, 62.2], cl);
    // wing quills flared out behind like spears
    for (const [x, y] of [[56, 13], [60, 17.6], [62.4, 23], [63, 29]]) { p.ln([46, 28, x, y], 1.6, bk); p.ln([47, 27.4, x - 0.6, y + 0.2], 0.6, b3); }
    // the cloak of hair-like plumes, a long train sweeping behind
    p.p([52, 26, 63, 34, 62, 42, 56, 46, 50, 40], bk);
    p.b(42, 31, 16, 12, bk, 0.18);
    fringe(p, [28, 36, 31.6, 39, 35.2, 41, 38.8, 42.4, 42.4, 43, 46, 42.6, 49.6, 41.4, 53.2, 39.4, 56.8, 38, 60, 40], 6.4, bk);
    fringe(p, [33, 41, 40, 43.4, 47, 43, 54, 40.6], 4.4, b2);
    for (let i = 0; i < 7; i++) p.ln([32 + i * 4, 23 + Math.abs(i - 2) * 0.9, 30 + i * 4, 33 + (i % 2) * 2], 1.1, b3);
    // the near leg kicking high and forward: a feathered thigh, a scaly shin, toes splayed
    // and the inner toe's dagger claw curving out like a blade
    p.b(35, 38, 7.6, 7.2, bk);
    taper(p, [33, 41, 26, 40, 20.4, 37.6], 7, 5.4, lg);
    p.ln([31, 39, 25, 38.4], 1, lgl); p.ln([31, 43.4, 25, 42], 0.9, lgd);
    p.ci(20.4, 37.8, 3, lg);
    for (const [x, y] of [[14.6, 33.4], [13.6, 36.6]]) { p.ln([20, 37.4, x, y], 2.4, lg); p.p([x + 0.4, y - 1, x - 2.4, y - 0.2, x + 0.2, y + 1], bkk); }
    p.ln([20, 38.6, 15.6, 40.4], 2.8, lg);
    p.p([16.6, 39, 11, 39.4, 6.4, 38, 3, 35.4, 7, 36.8, 12, 37.2, 16, 37.6], bkk);
    p.p([15.6, 39.6, 11, 40.6, 6.2, 40, 2.4, 37.4, 3, 35.4, 6.4, 38, 11, 39.4, 16.6, 39], cl);
    p.ln([14, 40.2, 9, 40, 4.6, 38], 0.7, '#b8ac94');
    // the long blue neck stretched forward, a purple nape and the red wattles swinging
    taper(p, [36, 31, 31, 24, 27.6, 18.6, 25, 13.6], 6.8, 4.6, bl);
    p.ln([33.6, 26.6, 30, 21.4, 27.6, 16, 26.6, 13.4], 1.6, pu);
    p.ln([29.6, 27, 26.8, 21.4, 23.6, 16.4], 1, bll); p.ln([35, 33, 32.4, 29.4], 1, bld);
    p.e(26.4, 23.6, 1.7, 3.6, rd, 0.25); p.e(29.4, 25.4, 1.5, 3.2, rdd, 0.25); p.e(25.8, 25, 0.8, 1.4, '#ff7a6a', 0.25);
    // the head: a tall horn casque swept back like a war helm, the beak parted in a hiss
    p.p([19.4, 10.4, 19.8, 5, 21.6, 1.6, 24.6, 0.2, 28.8, 0.4, 27, 3.4, 26, 7.4, 26.4, 10.6], hn);
    p.p([20.2, 9.8, 20.6, 5.2, 22, 2.4, 24.4, 1, 22.6, 4.4, 21.8, 9.6], hnl);
    p.ln([23.8, 2, 23.6, 9.6], 0.9, hnd); p.ln([26.4, 1.4, 25, 5.4], 0.9, hnd);
    p.b(23, 12.6, 4.6, 3.8, bl); p.ln([19.6, 14.6, 22, 16], 1, bll);
    p.p([19.6, 14.2, 10.6, 14.8, 10.6, 16, 19.6, 15.4], '#8a2030');
    p.p([19.8, 11, 14.4, 11.8, 11, 13.2, 9.4, 14.8, 13.4, 14.4, 19.8, 14.2], bkk); p.ln([18.6, 11.8, 13.6, 12.6], 0.7, '#6e6e78');
    p.p([19.6, 15.4, 13.4, 15.6, 10.8, 16, 13.6, 17, 19.6, 16.8], bkk);
    p.glowEye(22.8, 11.8, 1.5, '#ffb020');
    p.ln([20, 10.6, 25.4, 9.6], 1.3, '#14243e');
    // leaves torn loose by the kick
    for (const [x, y, a, c] of [[6, 28, 0.6, lf], [4, 48, -0.5, ld], [10, 54, 0.3, lf], [36, 13, -0.4, ld]]) p.e(x, y, 2.4, 1, c, a);
  }, q => {
    q.glow(22.8, 11.8, 1.6, '#ffc040');
    q.strands(42, 31, 16, 12, '#4e4e60', -2.9, -0.2, 10, 4);
    q.ln([20.6, 9, 20.8, 5, 22.2, 2.4], 1, '#f8e2b8');
    q.scales(27, 39.4, 4.4, 1.4, 6, '#c4c2a0', '#4a4a38'); q.scales(48, 50, 1.4, 4, 4, '#a4a282', '#3a3a2c');
    q.px(3.6, 36, '#ffffff'); q.px(10.4, 14.6, '#8a8a96');
  }, 0.95, 'The rainforest\'s oldest hunter, unchanged since the age of giants. Its horn casque is a war helm, and one kick of its dagger claw can split a tree in two.');

  /* ---------------- Megalasaur ---------------- */
  redrawStage('megalanox', p => {
    const sc = '#5e604a', sd = '#3c3e30', sdd = '#26261c', sl = '#8a8a6a', be = '#d0c48e', bed = '#a09060', vn = '#b45cf0', vl = '#ecc0ff',
      mo = '#6a1830', tg = '#d05a9a', cl = '#ece2c6', rd = '#8a4a2e', rdl = '#b0623a', bo = '#ece4d0';
    // red earth, an old bleached bone
    p.e(32, 61, 31, 2.8, rd); p.e(30, 60.3, 22, 1.3, rdl);
    p.ln([47, 60.6, 57, 59.4], 1.7, bo); for (const [x, y] of [[47, 60.6], [57, 59.4]]) { p.ci(x, y - 0.7, 1.1, bo); p.ci(x, y + 0.7, 1.1, bo); }
    p.e(6, 60.6, 3, 1.3, '#6a3a24'); p.e(60, 61.6, 2.4, 1, '#6a3a24');
    // the great tail swept round on the ground behind it, banded
    const tail = [42, 50, 50, 55, 57, 57.4, 62, 55, 63, 50];
    taper(p, tail, 10, 2.4, sc); rings(p, tail, 10, 2.4, 5, sd, 0.12, 0.9, 1.8);
    // far hind leg and far arm
    taper(p, [46, 47, 52, 53, 50, 59], 6.4, 4.4, sd);
    p.e(49.6, 60, 4, 1.4, sdd); for (const x of [46.4, 48.6]) p.ln([x, 60.2, x - 1.6, 61.2], 0.9, cl);
    taper(p, [37, 29, 43, 34, 46, 29], 4.8, 3.4, sd);
    for (const [x, y] of [[45.6, 25], [48.2, 25.6], [49.6, 28.4]]) p.ln([46, 29, x, y], 1, cl);
    // the body reared up, a row of bony spikes down its back
    p.b(39, 47, 9, 8, sc);
    p.b(33.4, 35, 9.6, 14.4, sc, -0.42);
    for (const [x, y, a] of [[33, 21, -0.6], [36.6, 25, -0.3], [39.6, 29.4, -0.1], [42, 34, 0.1], [44.4, 39, 0.3], [46.4, 44, 0.5]]) {
      const ex = x + Math.cos(a) * 3.4, ey = y + Math.sin(a) * 3.4 - 0.6; p.p([x - 1.2, y - 1, ex, ey, x - 0.4, y + 1.6], sdd);
    }
    p.e(29.2, 36.6, 4.6, 11.4, be, -0.42);
    for (const y of [29, 33, 37, 41, 45]) p.ln([24 + (y - 29) * 0.4, y, 31.4 + (y - 29) * 0.42, y - 2.4], 0.8, bed);
    // dark bands and glowing violet venom spots along its spine
    for (const [x, y] of [[34.6, 26], [38, 31.6], [40.6, 37.6], [42.6, 44]]) p.ln([x + 2.6, y - 0.8, x - 3.6, y + 2.6], 2.2, sd);
    for (const [x, y, r] of [[36, 23.6, 1.3], [39.4, 29, 1.2], [41.6, 34.6, 1.3], [43.4, 40.6, 1.1], [44.2, 46.4, 1]]) { p.ci(x, y, r + 0.5, '#5a2a7a'); p.ci(x, y, r, vn); p.ci(x - 0.3, y - 0.3, r * 0.45, vl); }
    // near hind leg, braced, long toes clawing the dirt
    p.b(37, 50, 7.4, 6.4, sc);
    taper(p, [35, 53, 29, 56, 27, 59.4], 6.4, 4.6, sc);
    p.e(25.6, 60.4, 5, 1.6, sd);
    for (const [x, y] of [[19.6, 60.6], [21.6, 61.8], [24.4, 62]]) { p.ln([26, 60.2, x, y], 1.6, sd); p.ln([x, y, x - 1.6, y + 0.2], 1, cl); }
    // the neck, a puffed-out throat, and the near arm raised with its claws spread
    taper(p, [30, 26, 26, 19, 23, 14], 10, 8, sc);
    p.e(21.6, 21, 5, 3.6, be); for (const x of [18.4, 21, 23.6]) p.ln([x, 18.4, x - 0.6, 23.6], 0.8, bed);
    taper(p, [28, 29, 22, 34, 16, 30], 5, 3.8, sc); p.ln([27, 31, 22, 35], 1, sl);
    for (const [x, y] of [[11.4, 26.6], [13, 25], [15.4, 24.6], [17.6, 26]]) { p.ln([16, 30, x, y], 1.3, sc); p.ln([x, y, x - 0.6, y - 1.6], 0.9, cl); }
    // the head: a long snout, jaws gaping, serrated teeth, a forked tongue, venom dripping
    p.b(23, 11.4, 6, 4.6, sc);
    for (const [x, y] of [[26, 7.6], [28.4, 9.4], [29.4, 12.4]]) p.p([x - 1, y + 1, x + 2.2, y - 1.4, x + 0.6, y + 1.6], sdd);
    p.p([18, 12.6, 6, 12.6, 7, 18.8, 19.6, 15.4], mo);
    p.ln([14, 15.4, 5, 15.2, 1.4, 13.2], 1.2, tg); p.ln([4, 15, 0.6, 17], 1, tg);
    p.p([19.6, 15.4, 7, 18.8, 6, 20.2, 10, 21, 21.4, 18], sc); p.ln([19.6, 18.6, 8, 20.8], 0.9, be);
    p.p([25, 8.4, 14, 7.8, 6, 9.4, 3.8, 11.4, 6, 13, 18.6, 13], sc); p.ln([22, 8.4, 13, 8.2, 6, 9.8], 1, sl);
    for (const x of [7.4, 10, 12.6, 15.2, 17.6]) fang(p, x, 12.6, 1.8, 1);
    for (const x of [8.8, 11.6, 14.4, 17.2]) fang(p, x, 18.6 - (x - 7) * 0.3, 1.7, -1);
    p.ci(6.4, 10.4, 0.6, sdd);
    // venom stringing off the jaw in two long drips
    p.ln([9, 20, 9, 23.4], 0.8, vn); drop(p, 9, 25.2, 1, vn);
    p.ln([13.6, 19.4, 13.6, 21.4], 0.7, vn); drop(p, 13.6, 23, 0.8, vn);
    p.glowEye(21.4, 10, 1.6, '#ffd040');
    p.ln([17.6, 9, 23.8, 6.8], 1.4, sdd);
  }, q => {
    q.glow(21.4, 10, 1.7, '#ffd040');
    q.scales(33.4, 35, 7, 11, 30, '#9a9a78', '#2e2e24'); q.scales(39, 47, 7, 6, 12, '#9a9a78', '#2e2e24'); q.scales(23, 10.6, 4, 2.6, 6, '#9a9a78', '#2e2e24');
    for (const [x, y] of [[36, 23.6], [39.4, 29], [41.6, 34.6], [43.4, 40.6]]) q.glow(x, y, 1.1, '#c87aff');
    for (const [x, y] of [[9, 25], [13.6, 22.8]]) q.px(x - 0.4, y - 0.6, '#f4dcff');
  }, 0.95, 'A goanna as long as a bus, from the age of giant beasts. When it rears up on its tail and hisses, violet venom drips from its jaws and even crocodiles back away.');

  /* ---------------- Crocodread ----------------
     It used to rear up like Megalasaur, so the two giants looked too alike: now it lies low on all fours at
     the river's edge, a big barramundi crosswise in its jaws, the bony scutes standing up along its back */
  redrawStage('crocodread', p => {
    // seen three-quarter on, so it has room to be long: the huge head right up close at the lower left, the body
    // running away up the bank to the right, the tail curling back across the top. It is thrashing a barramundi
    // in its jaws, spray flying, legs braced wide, glaring at whoever's watching
    const hide = '#4e5e3c', hl = '#62724a', dk = '#2c3824', pl = '#3a4a2e', bone = '#e4dcc0', bl = '#c8c09a', bld = '#a8a07a', th = '#f8f8f0', scar = '#a8a080',
      mud = '#5a4a32', mul = '#7a6446', wa = '#3a7a8a', wl = '#8ad0d8', fs = '#c8d2da', fsd = '#7a8a9a', fsl = '#eef4f8';
    const spike = (x, y, a, l, w, c) => p.p([x + Math.sin(a) * w, y - Math.cos(a) * w, x + Math.cos(a) * l, y + Math.sin(a) * l, x - Math.sin(a) * w, y + Math.cos(a) * w], c);
    // the muddy bank running back into the distance, water at the front
    p.e(36, 50, 32, 7.4, mud, -0.42); p.e(38, 48.6, 24, 4, mul, -0.42);
    p.e(6, 61, 9, 3, wa); p.ln([1, 60.6, 6, 59.8, 12, 60.6], 0.7, wl);
    p.e(38, 47, 18, 3.6, '#3e3222', -0.5);
    // the tail, running back and curling over at the top, banded, a crest of small scutes
    const tail = [48, 28.6, 55, 23, 60, 16, 61, 9, 57, 4.4, 52, 4];
    taper(p, tail, 12, 2, hide); rings(p, tail, 12, 2, 7, pl, 0.12, 0.92, 1.5);
    for (const [x, y, a] of [[58.4, 20, -0.5], [61.6, 12.6, -0.1], [60.2, 5.4, -1.2], [55.6, 2.6, -1.8]]) spike(x, y, a, 3, 1, bone);
    // the far legs, smaller with distance
    taper(p, [54, 30, 58, 35, 57, 39.6], 5.6, 4, pl); p.e(57, 40.2, 2.8, 1, dk);
    taper(p, [38, 43, 41, 48, 40, 52], 6.4, 4.6, pl); p.e(40, 52.6, 3.2, 1.1, dk);
    // the long, heavy body, two rows of bone scutes down the back, scute bands, a pale belly edge, old scars
    const crest = [[29.8, 28.8], [35.3, 26.4], [41, 24.4], [46.6, 22.3]];
    for (const [x, y] of crest) spike(x + 1.6, y - 0.6, -2.1, 4.4, 1.4, bl);
    taper(p, [25, 42.6, 32, 38.8, 40, 33.6, 50, 27.4], 19, 13, hide);
    p.ln([32, 50, 42.6, 42.2], 2, bl); p.ln([32.4, 48.6, 42.4, 41], 0.7, bld);
    for (const [x, y, w] of [[26, 42.3, 10.6], [32, 38.7, 9.6], [38, 34.9, 8.6], [44, 31.1, 7.5], [49, 28, 6.7]]) {
      p.ln([x - 0.527 * w * 0.9, y - 0.85 * w * 0.9, x + 0.527 * w * 0.7, y + 0.85 * w * 0.7], 1.6, pl);
      p.e(x + 1.6, y - 2.6, 1.8, 1.2, pl, -0.5); p.e(x + 3.4, y + 1.6, 1.6, 1.1, pl, -0.5);
    }
    for (const [x, y] of crest) spike(x, y, -2.12, 5.4, 1.7, bone);
    p.ln([33, 33, 37, 38], 1, scar); p.ln([36.4, 31.6, 39.8, 36], 1, scar); p.ln([44, 27, 46.6, 31], 1, scar);
    // long hooked talons
    const talon = (x, y, s = 1) => p.p([x - 0.6 * s, y - 0.4, x + 1 * s, y + 0.2, x + 0.2 * s, y + 1.4 * s, x - 2.4 * s, y + 2.8 * s, x - 0.9 * s, y + 0.8 * s], bone);
    // the near hind leg: a heavy muscled thigh, the shin braced, talons raking the mud
    p.e(47, 35.4, 6.6, 5.4, hide, -0.5); p.ln([43.4, 33, 48, 31.6, 51.6, 34], 1, hl);
    taper(p, [49, 37, 54, 41, 52, 46.6], 8, 5.4, hide); p.ln([50.6, 37.6, 53.4, 40.8], 1, hl);
    for (const [x, y] of [[51.6, 39.6], [53, 42.6]]) p.ln([x - 2, y + 0.6, x + 2, y - 0.6], 0.8, pl);
    p.e(51, 47.2, 4.6, 1.4, dk); for (const x of [47.6, 49.6, 51.6, 53.4]) talon(x, 47.4, 0.9);
    // the neck, thick as a tree trunk
    p.e(31, 40.4, 7, 6.4, hide);
    // the near front leg: a bulging shoulder, the elbow thrust out, a scaled forearm, talons dug into the mud
    p.e(31, 45, 5, 4, hide, -0.6); p.ln([27.6, 43.6, 31, 42, 34.6, 43.4], 1, hl);
    p.ln([29.4, 47, 24.4, 50.6, 25.4, 57.8], 1.2, dk);
    taper(p, [30, 46, 24, 50.4, 24.6, 57.8], 8.4, 5.2, hide); p.ln([28.6, 46.6, 24.6, 50, 24.6, 55], 1.1, hl);
    for (const y of [51.6, 54.4]) p.ln([22.4, y + 0.4, 27, y - 0.4], 0.8, pl);
    p.e(23.6, 58.8, 4.8, 1.6, dk); for (const x of [19.4, 21.6, 23.8, 26]) talon(x, 59, 1.1);
    // the head and its catch are drawn 80% as tall (95% as long) about the neck, so the face isn't too big for the
    // body but the snout stays long and broad, not froggy
    p.g.save(); p.g.translate(34 * 0.05, 40 * 0.2); p.g.scale(0.95, 0.8);
    // the inside of its mouth, jaws parted just enough to bite down on the fish
    p.p([2.8, 43, 33, 42.4, 33, 46.6, 3, 45.6], '#4a1418');
    // the barramundi, held crosswise behind the snout: its tail whipping up, its head hanging below, spray flying
    taper(p, [14.4, 41, 13, 32, 15, 25, 19, 20], 10, 3, fs); p.ln([18.6, 39, 17.6, 31, 19.4, 25.4, 22.4, 21.6], 1.3, fsd); p.ln([10.6, 36, 10.4, 30], 0.9, fsl);
    p.p([19.6, 21, 17, 14.6, 20.4, 17.6, 24.4, 14.6, 22.6, 21.4], fsd); p.p([19.4, 31, 23.6, 28, 20.4, 25.4], fsd);
    taper(p, [14.2, 40, 13.8, 48], 10, 10, fs); p.ln([18.6, 40, 18.4, 48], 1.2, fsd);
    taper(p, [13.8, 47, 13, 52, 10.4, 57], 10, 7, fs); p.ln([17.6, 48, 16.6, 53, 14, 57.4], 1.2, fsd); p.ln([9.4, 48.4, 9, 53], 0.9, fsl);
    p.p([7, 58, 10, 60.4, 12.6, 58.6], '#5a2a2a'); p.ci(11.4, 54.6, 1.1, '#1a1a20'); p.ci(11.2, 54.4, 0.45, '#ffffff');
    p.ln(arc(15, 24, 10, 9, -2.7, -1.3, 8), 0.8, wl); p.ln(arc(25, 20, 6, 5, -2.2, -0.6, 6), 0.7, wl); p.ln(arc(12, 54, 8, 6, 2, 3.1, 7), 0.8, wl);
    for (const [x, y, r] of [[4, 18, 0.9], [9, 12, 0.7], [27, 12, 0.8], [31, 18, 0.6], [22, 8, 0.6], [3, 28, 0.6], [3, 50, 0.7]]) p.ci(x, y, r, wl);
    // the massive head in front of it, the teeth sinking into the fish, a bone horn over a furious glaring eye
    p.p([34, 33, 25, 29.4, 16, 32, 8, 34.4, 3, 36.2, 0.6, 38.4, 0.2, 42, 2.4, 43, 14, 42.6, 34, 42.4], hide);
    p.ln([3, 37.6, 9, 35.4, 16, 33.2], 1, hl);
    p.e(25, 31.4, 4.8, 3.6, hide); p.e(3, 36.2, 2.6, 1.8, hide); p.ci(2.4, 35.8, 0.7, dk);
    p.p([21.4, 30.2, 27, 23.6, 28.6, 30.4], bone); p.ln([23.4, 29, 26, 25.6], 0.6, bl);
    p.p([34, 46.6, 14, 46.2, 3, 45.8, 1.4, 47.6, 5, 49.8, 18, 51, 34, 51.6], hide); p.ln([4, 49.4, 18, 50.8, 30, 51.4], 0.8, dk);
    for (const x of [3.6, 6.2, 8.8, 11.4, 14, 16.6, 19.2, 21.6, 24]) fang(p, x, 42.6, x < 5 || x > 23 ? 1.8 : 2.6, 1, th);
    for (const x of [5, 7.6, 10.2, 12.8, 15.4, 18, 20.4, 22.8]) fang(p, x, 46.2, 2.3, -1, th);    p.ln([8, 37.6, 13, 40.4], 1, scar); p.ln([11, 35.6, 15, 38.4], 0.8, scar);
    p.e(25, 32, 2.8, 1.6, '#ffb020', -0.2); p.r(24.6, 30.6, 0.7, 2.8, '#1a1410');
    p.ln([20.4, 31.6, 25, 29.8, 29.8, 28.8], 1.8, dk);
    p.g.restore();
  }, q => {
    q.glow(25.4, 33.6, 1.9, '#ffc040');
    q.scales(36, 32, 9, 6, 28, '#6a7a50', '#232c1a'); q.scales(26, 41, 6, 5, 14, '#6a7a50', '#232c1a');
    q.scales(16.9, 38.4, 8.6, 1.9, 10, '#6a7a50', '#232c1a'); q.scales(58, 14, 2.4, 6, 8, '#5a6a44', '#232c1a');
    for (const [x, y] of [[11.6, 34.4], [10.4, 48]]) q.px(x, y, '#ffffff');  }, 0.96, 'An ancient giant of the river\'s edge. It drags whole barramundi out of the water in one snap, and glares down anything that comes near while it eats. Rivers are said to change course to make way for it.');

  /* ---------------- Relicub ----------------
     A baby diprotodon, not a wombat: a little shoulder hump, longer legs, the big dark nose and the two forward
     teeth of the giant it grows into, and a crust of fossil stone on its back with the first amber budding through */
  redrawStage('relicub', p => {
    const fu = '#86603e', fd = '#5a3e26', fdd = '#3a2614', fl = '#a87e54', st = '#9a8c78', stl = '#bcae98', std = '#6a5c4a',
      am = '#f0a030', aml = '#ffd870', amd = '#b86a18', tk = '#f4ecd8', cl = '#e8dcc0';
    // a stony patch of ground
    p.e(34, 60.6, 24, 2.4, '#7a6a58'); p.e(34, 60, 16, 1.1, '#9a8a74');
    for (const [x, y, r] of [[12, 60.8, 1.4], [56, 60.4, 1.2], [50, 61.4, 0.8]]) p.e(x, y, r, r * 0.7, st);
    // far legs and a stubby tail tuft
    taper(p, [32, 46, 32.4, 53, 31.4, 58], 6, 4.4, fd); p.e(30.6, 58.8, 3.4, 1.2, fdd);
    taper(p, [47, 45, 50, 52, 48.6, 58], 6.4, 4.4, fd); p.e(48.2, 58.8, 3.4, 1.2, fdd);
    taper(p, [51, 40, 54, 43, 55, 47], 3, 1.4, fd);
    // the body: a little hump over the shoulders, a round belly, fluffy fur underneath
    p.e(39, 43, 13, 9, fu); p.e(34, 38.6, 9, 7, fu);
    fringe(p, [29, 49.6, 33, 51, 37, 51.6, 41, 51.4, 45, 50.6, 49, 49], 2, fd);
    // a crust of fossil stone plates on its back, cracked, with amber crystals budding through
    for (const [x, y, rx, ry, a] of [[31, 32.4, 4.2, 2.6, -0.4], [37, 31.2, 4.6, 2.6, 0], [43, 33, 4.2, 2.6, 0.35], [47.4, 36.6, 3.2, 2.2, 0.7]]) { p.e(x, y + 0.6, rx, ry, std, a); p.e(x, y, rx - 0.4, ry - 0.5, st, a); p.e(x - 0.8, y - 0.6, rx * 0.5, ry * 0.4, stl, a); }
    p.ln([34, 31, 34.6, 33.4], 0.6, std); p.ln([40, 30.4, 40.4, 33], 0.6, std); p.ln([45.4, 33.6, 45, 35.6], 0.6, std);
    for (const [x, y, h] of [[34.2, 31, 3.6], [40.2, 30.2, 4.6], [45.2, 33, 3]]) { p.p([x - 1.2, y + 0.6, x - 0.2, y - h, x + 1.2, y + 0.6], amd); p.p([x - 0.6, y + 0.4, x - 0.1, y - h * 0.85, x + 0.5, y + 0.4], am); }
    // amber veins glowing faintly on its flank
    for (const L of [[38, 38, 39.4, 42, 38.4, 46], [44, 39, 45, 43, 44, 46.4]]) { p.ln(L, 1.2, amd); p.ln(L, 0.5, aml); }
    // near hind leg with a little hock, near front leg, broad pigeon-toed feet
    p.e(46, 44, 5, 5.4, fu); taper(p, [46, 46, 49.4, 51.6, 47, 57.6], 6.4, 4.6, fu); p.e(46.6, 58.6, 4.2, 1.4, fd);
    for (const x of [43.4, 45.2]) p.ln([x + 0.8, 58.8, x - 0.4, 60], 0.9, cl);
    taper(p, [30, 42, 28.6, 50, 26, 57.4], 7.4, 4.8, fu); p.ln([31.4, 44, 29.6, 52], 0.8, fl); p.e(24.6, 58.4, 4.4, 1.5, fd);
    for (const x of [21, 22.8, 24.6]) p.ln([x + 0.8, 58.6, x - 0.6, 60], 0.9, cl);
    // the head carried low and forward like its giant parent: little round ears, a big dark nose, two forward teeth
    p.e(25.6, 39.6, 5.4, 5.6, fu);
    p.p([28, 34, 22, 34.4, 17, 36.4, 13.4, 39.6, 12, 44, 13.4, 48, 17, 49, 22, 47.6, 28, 44], fu);
    p.ln([14, 38.6, 18, 35.8, 24, 34.6], 1, fl); p.ln([15.6, 47.6, 20, 47.8, 25, 45.6], 1, fd);
    p.e(23.6, 33.6, 2.2, 2, fd); p.e(23.2, 33.9, 1.1, 1, '#c09878'); p.e(19.6, 34.6, 1.8, 1.6, fd);
    p.e(13.4, 43.4, 3.4, 3.4, '#2a2224'); p.e(12.6, 41.8, 1.6, 1, '#4e4448'); p.e(11.4, 44.6, 0.7, 1, '#0a0808', 0.3); p.e(14.2, 45.4, 0.7, 0.9, '#0a0808');
    p.e(14.8, 47.6, 2.6, 1.2, '#a88660'); p.ln([12.6, 47, 17, 47.6], 0.6, fdd);
    p.p([15, 48.2, 11, 47.8, 10.8, 48.8, 11.4, 49.4, 15, 49.6], tk);
    // a small bright eye with an amber glint of the first age
    p.e(19.6, 40, 1.6, 1.4, fdd); p.ci(19.6, 40, 1, '#ffb040'); p.ci(19.3, 39.7, 0.4, '#fff4d0');
    p.ln([17.4, 38.4, 19.6, 37.6, 21.8, 38], 0.9, fdd);
  }, q => {
    q.strands(39, 43, 13, 9, '#a87e54', -2.9, -0.3, 8, 2.4);
    q.glow(40.2, 27, 1.2, '#ffe080'); q.glow(34.2, 28.4, 1, '#ffe080'); q.glow(45.2, 30.6, 0.9, '#ffe080');
    q.glow(19.6, 40, 1, '#ffc060');
    q.px(12.4, 41.6, '#8a7e84');
  }, 0.9, 'A young giant of the first age, and no wombat, whatever the rangers say. A crust of fossil stone grows on its back, and the first nubs of amber are already budding through the cracks.');

  /* ---------------- Aeonodon ---------------- */
  redrawStage('aeonox', p => {
    // a real diprotodon, after the classic restoration: head carried low and forward, a big dark bulbous nose, small
    // eyes and little round ears, a high shoulder hump sloping down to the rump and a short tufted tail, shaggy
    // brown fur, long pillar legs and broad pigeon-toed feet. As tall at the shoulder as a grown person. The amber
    // of the first age has grown out along its spine; a wagtail rides on its rump and a saltbush shows the size of it
    const fu = '#7a5434', fd = '#523620', fdd = '#33210f', fl = '#a07448', fs = '#5c4129', am = '#f0a030', aml = '#ffd870', amd = '#b86a18',
      ea = '#9a6a42', ead = '#6a4528', tk = '#f4ecd8', tkd = '#c8bca0', du = '#c8a070', dul = '#e2c898', cl = '#e8dcc0';
    // cracked red earth with amber light in the cracks, a few pebbles, a saltbush
    p.e(33, 60.8, 31, 2.6, ead); p.e(33, 60.1, 23, 1.2, ea);
    for (const L of [[24, 60.6, 16, 62.8], [28, 61, 35, 63.4], [42, 60.8, 47, 62.6]]) { p.ln(L, 1.6, amd); p.ln(L, 0.6, aml); }
    for (const [x, y] of [[11, 61.4], [38, 62], [62, 60.6]]) p.e(x, y, 0.9, 0.6, '#b08a62');
    puffs(p, [[2.4, 58.4, 1.8, '#7a8a6a'], [4.8, 57.8, 2, '#9aaa88']]);
    // dust kicked up behind as it paws the ground
    puffs(p, [[59, 56.6, 2, du], [61.8, 53.6, 1.6, dul], [62.8, 58, 1.4, du], [58.6, 51.6, 1.1, dul]]);
    // the far legs, in shadow
    taper(p, [31, 34, 31.6, 45, 29.6, 52, 29.8, 57.6], 8.4, 5, fd); p.e(29, 58.8, 4.8, 1.5, fdd);
    for (const x of [25.4, 27.4]) p.ln([x + 1, 58.8, x - 0.6, 60], 1, cl);
    taper(p, [54, 30, 59.4, 43, 56.6, 51, 56.6, 57.4], 9, 5, fd); p.e(55.8, 58.6, 4.8, 1.5, fdd);
    // the short tufted tail
    taper(p, [57, 23, 60.6, 27, 62, 34], 3.8, 1.6, fd); p.p([61, 32, 63, 38, 62.6, 33, 63.6, 36], fd);
    // the body: a high hump over the shoulders sloping down to the rump, a heavy belly, shaggy fur all over
    p.e(39, 27, 20, 13, fu); p.e(32, 21, 14, 10.4, fu); p.e(38, 35, 16, 7.6, fu);
    p.e(38, 39.6, 13, 3.2, fs);
    fringe(p, [24, 38.6, 28, 40.6, 32, 41.8, 36, 42.4, 40, 42.4, 44, 41.8, 48, 40.6, 52, 38.4], 3, fd);
    p.ln([19, 24, 26, 17, 34, 13.6, 44, 14.2, 52, 17.4, 58, 22.6], 1.2, fl);
    // the fur along its neck bristling up
    for (const [x, y] of [[19.4, 23.4], [21.8, 21], [24.2, 19], [26.4, 17.4]]) p.p([x - 1.3, y + 1, x - 0.8, y - 2.8, x + 1.3, y + 0.6], fd);
    for (const [x, y] of [[26, 24], [31, 21], [36, 20], [41, 20.4], [46, 22], [51, 24], [29, 30], [34, 28], [39, 27], [44, 28], [49, 30], [54, 29], [33, 35], [38, 34], [43, 35]]) p.ln([x, y, x + 1.2, y + 3.2], 0.7, fd);
    // amber crystals grown out along its spine, glowing, and amber light in cracks in its hide
    for (const [x, y, h, w, l] of [[27, 17.6, 6, 2.2, -1.4], [32.4, 14.8, 9, 3, -0.6], [38.2, 14, 10, 3.2, 0.3], [44, 14.8, 8.4, 3, 1.1], [49.4, 17, 6.4, 2.6, 1.7], [54, 20.2, 4.4, 2, 2]]) {
      p.p([x - w, y + 1, x - w * 0.3 + l * 0.5, y - h * 0.6, x + l, y - h, x + w * 0.8, y - h * 0.3, x + w, y + 1], amd);
      p.p([x - w * 0.5, y + 0.6, x + l * 0.8, y - h * 0.9, x + w * 0.4, y - h * 0.3, x + w * 0.4, y + 0.6], am);
      p.ln([x - w * 0.3, y - 0.4, x + l * 0.7, y - h * 0.8], 0.8, aml);
    }
    for (const L of [[37, 21, 38.4, 25.6, 37, 30], [46, 22, 47, 26.6, 45.8, 31]]) { p.ln(L, 1.4, amd); p.ln(L, 0.7, aml); }
    // a wagtail riding on its rump, tail flicked up
    p.e(55.4, 18.4, 1.9, 1.2, '#1a1a1e', 0.2); p.e(55.8, 19, 1.2, 0.6, '#f4f4f0'); p.ci(53.6, 17.4, 0.95, '#1a1a1e');
    p.ln([57.2, 18, 59.4, 15.4], 0.9, '#1a1a1e'); p.ln([55.4, 19.4, 55.4, 20.4], 0.4, '#1a1a1e'); p.r(53.2, 16.6, 0.6, 0.4, '#f4f4f0');
    // the near hind leg: a big shaggy thigh, the leg bent at the hock, a broad flat foot
    p.e(49, 31, 8, 9, fu);
    taper(p, [49, 35, 55.4, 44.6, 52, 51.6, 51.2, 57.6], 10, 5.8, fu); p.ln([52, 37, 55, 44, 52.4, 50], 1, fl);
    fringe(p, [55.6, 36, 57.6, 40.6, 57.4, 45], 2.2, fd);
    p.e(50.4, 58.8, 6.2, 1.8, fd); for (const x of [45.6, 48, 50.4]) p.ln([x + 1, 59, x - 0.6, 60.6], 1.1, cl);
    // the near front leg, a long shaggy pillar, the broad foot turned in, heavy claws
    taper(p, [25, 29, 23, 41, 18, 50.6, 16.4, 57.4], 12.4, 6.2, fu); p.ln([27.4, 32, 25.4, 41, 20.4, 50.2], 1, fl);
    fringe(p, [29.4, 36, 28.4, 40, 26.4, 43.6, 24, 46.6], 2.4, fd);
    p.e(15.6, 58.8, 6.6, 2, fd); for (const x of [10, 12.4, 14.8]) p.ln([x + 1, 59.2, x - 1, 61], 1.2, cl);
    // a thick shaggy neck carrying the head up and forward, shaggy at the throat
    taper(p, [31, 28, 26, 25.4, 20.6, 23.4], 14, 12, fu); p.ln([22, 18.6, 27, 19.6, 31, 21.6], 1, fl);
    fringe(p, [18, 29.4, 21, 31.6, 24, 33.4, 27, 34.6, 30, 35.4], 2.6, fd);
    // the head held up on it, tipped down just a little to charge: ears pinned back, a furious little eye, bellowing
    p.g.save(); p.g.translate(-4, -5); p.g.translate(23, 28); p.g.rotate(-0.06); p.g.scale(0.88, 0.88); p.g.translate(-23, -28);
    p.e(23, 28, 7, 7.6, fu);
    p.p([27, 21, 19, 21.4, 13, 23.6, 8.4, 27.4, 5, 31, 3.6, 38, 5, 42.6, 9, 44, 15, 43, 22, 38.4, 27.4, 33], fu);
    p.ln([9, 43.6, 15, 42.6, 21.6, 38.4], 1.2, fd); p.ln([10, 34.4, 15, 33.4, 20.6, 34.4], 1, fd);
    p.ln([25.6, 23, 27, 29, 25.4, 35, 21, 40.4], 1.3, fd);
    p.ln([9, 27, 13, 23.8, 19, 21.8, 26, 21], 1.1, fl);
    p.e(19, 21.8, 2.6, 1.3, fd, 0.4); p.e(23.4, 20.8, 3.2, 1.5, fd, 0.45); p.e(23, 21, 1.6, 0.7, '#b08868', 0.45);
    // the big dark bulbous nose, wrinkled above, nostrils wide
    for (const x of [8.4, 10.4]) p.ln([x, 28.6, x - 1.2, 31.6], 0.7, fd);

    // bellowing: thick leathery lips like the museum model, the mouth open between them, the big upper incisors showing
    const lth = '#4a3e3c', lthl = '#6e605c', lthd = '#241c1c';
    p.p([14, 43.6, 22, 38.6, 24.4, 42, 18.6, 48, 13, 49.8], fu);
    p.p([2.4, 39.6, 9, 40, 14, 40.4, 15.8, 42, 12, 43.2, 6, 43.4, 2.6, 42.8, 1.4, 41.2], lth); p.ln([3, 40.6, 8.6, 41], 0.6, lthl);
    p.p([3.4, 43, 12, 43.2, 16, 42.2, 14.8, 46.6, 8, 47.6, 4, 46.4], '#2a0e0e'); p.e(9, 45.8, 2.8, 0.9, '#8a3a3a');
    p.p([4.2, 42.8, 7, 42.8, 6.6, 45.4, 4.6, 45.2], tk); p.ln([5.6, 43, 5.6, 45.2], 0.4, tkd); p.p([7.4, 43, 9.6, 43, 9.2, 44.8, 7.6, 44.6], tk);
    p.p([3.4, 46.2, 8, 47.4, 14.8, 46.4, 15.8, 47.6, 12.4, 49.6, 6.4, 50, 2.8, 49, 2.2, 47.4], '#8a7268'); p.ln([4, 47.4, 9.4, 48], 0.7, '#a89088');
    fringe(p, [6, 50, 9, 50.6, 12, 50.2, 15, 48.8, 18, 47], 2.2, fu);
    // the big leathery nose bulb overhanging the lip, cracked and wrinkled, a wide nostril
    p.e(5.4, 35.8, 5.2, 4.8, lth); p.e(4.2, 33.8, 2.6, 1.4, lthl);
    p.e(6, 37.6, 1.8, 1.1, lthd, -0.5); p.ln([1.2, 35, 3, 37.4, 2.2, 39.4], 0.5, lthd); p.ln([7.4, 32.4, 9, 34.4], 0.5, lthd);
    // a small eye glowing with the first age, under a heavy brow
    p.e(14, 29.6, 2.4, 1.6, fdd); p.e(14, 29.8, 1.5, 0.8, '#ff9030', -0.15); p.r(13.8, 29.1, 0.5, 1.4, '#1a0a04');
    p.ln([9.8, 29.6, 14, 27.6, 18, 26.8], 1.9, fdd);
    p.g.restore();
  }, q => {
    q.glow(11.2, 25.1, 1.1, '#ff9a40');
    for (const [x, y] of [[25.6, 13], [31.8, 7.4], [38.5, 5.6], [45.1, 8], [51.1, 12.2]]) q.glow(x, y, 1.4, '#ffe080');
    q.strands(39, 27, 20, 13, '#a07448', -2.9, -0.3, 14, 3);
    q.strands(32, 22, 13, 9.4, '#a07448', -2.6, -1.2, 6, 2.6);
    q.px(2.8, 29.1, '#8a7e84');  }, 0.97, 'The giant wombat of the inland plains, as tall at the shoulder as a grown person and heavier than a rhino. Amber has grown along its spine over the ages, and birds ride on its back for days without it ever noticing.');

  /* ---------------- Scoriath ---------------- */
  const SCO = {
    lowB: arc(36, 48.4, 21, 6, Math.PI, Math.PI * 2, 16), lowF: arc(36, 48.4, 21, 6, 0, Math.PI, 16),
    upB: arc(38, 39, 16, 5, Math.PI, Math.PI * 2, 14), upF: arc(38, 39, 16, 5, 0, Math.PI, 14),
    neck: [28, 43, 20.4, 36.4, 22.6, 27.4, 19.6, 18.6]
  };
  // basalt plates laid along a body tube, two staggered rows, with lava showing in every crack between them
  const tube = (p, pts, w0, w1, rim, lava, glow) => { taper(p, pts, w0, w1, rim); taper(p, pts, w0 * 0.8, w1 * 0.8, lava); p.ln(pts, 0.9, glow); };
  const plates = (p, pts, w, n, rx, c, hl) => {
    for (const r of [-1, 1]) for (let i = 0; i < n; i++) {
      const k = (i + 0.5 + (r > 0 ? 0.5 : 0)) / (n + 0.5), [x, y, nx, ny] = WK.along(pts, k), s = r * w * 0.235, a = Math.atan2(ny, nx) + Math.PI / 2;
      p.e(x + nx * s, y + ny * s, rx, w * 0.2, c, a); if (hl) p.e(x + nx * s - 0.3, y + ny * s - 0.6, rx * 0.55, w * 0.07, hl, a);
    }
  };
  redrawStage('scoriath', p => {
    const sc = '#3c3538', sd = '#272124', sdd = '#151113', sl = '#5e5458', ob = '#120e14', obl = '#4a4258',
      lv = '#ff6a1a', lvl = '#ffc04a', lvd = '#b8340e', be = '#a4583a', bed = '#6e3420', bel = '#d08a56',
      gr = '#2a2224', grl = '#3e3436', sm = '#b8b0b2', sml = '#d8d2d4', smd = '#958d8f', lvb = '#6a2010', mo = '#4a0c08';
    // black basalt, lava running in the cracks, and a lava pool the tail trails into
    p.e(32, 61, 31, 2.8, gr); p.e(30, 60.2, 22, 1.2, grl);
    p.ln([3, 61.4, 7, 60.6, 10, 61.8, 14, 61], 0.9, lvd); p.ln([4, 61.4, 7, 60.7, 10, 61.7], 0.4, lvl);
    p.ln([40, 62.6, 44, 61.4, 47, 62.4], 0.8, lvd);
    p.e(57, 61, 7, 1.9, lvd); p.e(57, 60.8, 5.6, 1.3, lv); p.e(56, 60.6, 3, 0.6, lvl);
    // smoke and heat curling up off the lava pool and out of the cracks in its coils, each wisp
    // ending in a little puff
    const wisp = (x0, y0, h, amp, ph) => { const o = []; for (let i = 0; i <= 16; i++) { const t = i / 16; o.push(x0 + Math.sin(ph + t * 11) * amp * (0.3 + t) - t * 4, y0 - t * h); } return o; };
    for (const [x0, y0, h, amp, ph, w] of [[59.4, 55, 24, 2.6, 0, 0.9], [48, 30, 20, 2.2, 2, 0.8], [38.4, 30.6, 14, 1.8, 4, 0.7]]) {
      const pts = wisp(x0, y0, h, amp, ph); taper(p, pts, w, w * 1.6, sm); p.ln(pts.slice(pts.length / 2), w * 0.5, sml);
      const n = pts.length, tx = pts[n - 2], ty = pts[n - 1]; p.ci(tx - 0.6, ty - 1.4, w * 1.3, sm);
    }
    // the tail sliding out of the coils into the lava
    taper(p, [54, 51, 58.6, 55, 60, 59.4], 6, 1.6, sc); rings(p, [54, 51, 58.6, 55, 60, 59.4], 6, 1.6, 3, lv, 0.2, 0.8, 0.7);
    // the lower coil: far side, the shadowed hollow, then the near side
    tube(p, SCO.lowB, 9, 9, sdd, lvd, lv); plates(p, SCO.lowB, 9, 9, 2.2, sd); p.e(36, 48.8, 15.6, 3.4, sdd);
    tube(p, SCO.lowF, 10.4, 10.4, sd, lv, lvl);
    plates(p, SCO.lowF, 10.4, 10, 1.95, sc, sl);
    p.ln(arc(36, 49.6, 21, 6, Math.PI * 0.08, Math.PI * 0.92, 14), 0.9, sl);
    // the upper coil stacked on top
    tube(p, SCO.upB, 8, 8, sdd, lvd, lv); plates(p, SCO.upB, 8, 8, 1.95, sd); p.e(38, 39.6, 9, 1.6, sdd);
    for (let i = 0; i < 7; i++) { const a = Math.PI * (1.12 + i * 0.12), x = 38 + Math.cos(a) * 16, y = 39 + Math.sin(a) * 5 - 3.6; p.p([x - 1.3, y + 0.6, x + 1.4, y - 3.6, x + 1.3, y + 0.6], ob); p.ln([x - 0.6, y, x + 1, y - 2.6], 0.5, obl); }
    tube(p, SCO.upF, 9.4, 9.4, sd, lv, lvl);
    plates(p, SCO.upF, 9.4, 8, 1.85, sc, sl);
    p.ln(arc(38, 40.2, 16, 5, Math.PI * 0.1, Math.PI * 0.9, 12), 0.9, sl);
    // the neck rearing up in an S, obsidian spikes down its back, warm belly scutes in front
    for (const [x, y] of [[22.6, 20.4], [25.4, 24.6], [26.6, 29], [25.6, 33.4], [27.4, 38]]) { p.p([x - 0.6, y - 1.4, x + 3.4, y - 2.6, x - 0.4, y + 1.4], ob); p.ln([x, y - 1, x + 2.6, y - 2.2], 0.5, obl); }
    tube(p, SCO.neck, 9.4, 7.4, sd, lv, lvl);
    plates(p, SCO.neck, 8.4, 6, 1.95, sc, sl);
    p.ln([24.6, 44.6, 17, 37.6, 18.8, 28, 16, 20.4], 2.6, be); p.ln([24, 44, 16.4, 37, 18.2, 28, 15.4, 20.4], 0.8, bel);
    for (const [x, y] of [[16.6, 22.6], [17.6, 26], [18, 29.6], [17.2, 33.2], [17.4, 36.8], [19.6, 39.6], [22.2, 42.4]]) p.ln([x - 1.4, y, x + 1.4, y + 0.6], 0.6, bed);
    // the head: broad and flat, horn spikes swept back, jaws gaping on a throat full of fire
    for (const [x0, y0, x1, y1] of [[22, 7.6, 31, 1.6], [24, 9.6, 32.6, 6.4], [23.8, 12.4, 30.6, 12.6]]) { p.p([x0 - 1, y0 - 1.4, x1, y1, x0 + 0.6, y0 + 1.6], ob); p.ln([x0, y0 - 0.6, x1 - 1, y1 + 0.2], 0.5, obl); }
    p.b(20, 12.6, 5.8, 4.8, sc);
    p.p([21, 13, 7, 12.4, 6.4, 20, 21, 16.8], mo);
    p.ci(18.6, 15, 2.8, lvd); p.ci(18.4, 15, 1.9, lv); p.ci(18.2, 15, 1, lvl);
    p.p([22, 16, 7.4, 19.4, 6, 21, 10.6, 22.2, 22.6, 19.6], sc); p.ln([20.6, 19.6, 8.4, 21.6], 0.9, be);
    p.p([25.4, 9.4, 20.6, 6.2, 13, 6.4, 6.6, 8.8, 4.4, 11.4, 7, 13, 16, 12.8, 23.4, 14.2], sc);
    p.ln([22.6, 7.6, 14, 7.2, 7.4, 9.4], 1, sl); p.ln([16, 12.8, 7, 13], 0.7, sdd);
    for (const x of [7.6, 10.2, 13, 15.8]) fang(p, x, 12.8, 2, 1);
    for (const x of [9, 12, 15]) fang(p, x, 19.8 - (x - 7) * 0.24, 1.7, -1);
    // heat pits glowing along the lips
    for (const [x, y] of [[8.6, 11.8], [11.2, 11.6], [13.8, 11.6], [16.4, 11.8], [10.4, 21.4], [13.6, 20.8]]) p.ci(x, y, 0.45, lvl);
    p.ci(5.6, 10, 0.6, sdd);
    p.glowEye(19.4, 9.6, 1.5, '#ffcf30');
    p.ln([15.6, 8.4, 22.6, 6.8], 1.4, ob);
    // flame licking out over the teeth, embers drifting up
    p.p([8, 14.6, 3.4, 13.6, 4.8, 15.6, 0.6, 16.6, 4.4, 17.4, 1.6, 19.8, 7.6, 18.4], lv);
    p.p([8, 15.4, 4.6, 15.4, 3.6, 16.8, 5, 17.4, 7.6, 17.6], lvl);
    for (const [x, y, r] of [[4, 8, 0.6], [9, 3.6, 0.5], [28, 15, 0.5], [34, 24, 0.6], [44, 22, 0.5], [12, 30, 0.6], [6, 38, 0.5], [50, 30, 0.5], [60, 40, 0.6], [32, 6, 0.5]]) { p.ci(x, y, r + 0.3, lvd); p.ci(x, y, r, lvl); }
  }, q => {
    q.scales(16, 9, 5, 1.6, 7, '#6e6468', '#100c0e');
    for (const [pts, n] of [[SCO.lowF, 7], [SCO.upF, 5], [SCO.neck, 4]]) for (let i = 0; i < n; i++) { const [x, y] = WK.along(pts, (i + 0.5) / n); q.glow(x, y, 1, '#ff8a2a'); }
    q.glow(18.4, 15, 2.4, '#ffb040'); q.glow(19.4, 9.6, 1.6, '#ffd040'); q.glow(57, 60.8, 3, '#ff8a2a'); q.glow(4, 16.6, 1.8, '#ffb040');
    for (const [x, y] of [[8.6, 11.8], [11.2, 11.6], [13.8, 11.6], [16.4, 11.8]]) q.glow(x, y, 0.6, '#ffc04a');
  }, 0.95);
})();
