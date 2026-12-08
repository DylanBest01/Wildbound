'use strict';
/* =========================================================
   WILDBOUND — wildart2.js
   The Wildling art revamp, batch 2 (see wildart.js for the kit and the idea):
     Stickle    clinging to a gum twig, tail curled up over its back like a scorpion's
     Flitlet    wings spread, huge ears, the echo of its call rippling out
     Numbling   licking termites off the red earth, bottlebrush tail up
     Fluttle    asleep on a lichen-spotted granite boulder, feathery antennae swept back
     Stumplet   a fluffy frogmouth chick on a broken branch, beak to the sky to pass for a twig
     Pipguin    waddling up the wet sand, chattering, shaking off seawater
     Scoopling  on a jetty post, the pouch bulging with a fish it was given
     Seadrift   among the kelp, leafy fronds all over, tail curled
     Emulet     a stripy chick sprinting across the grass
     Emurge     a shaggy emu at full speed, the wind streaming behind it
   and something to stand on for Sugaspark, Glimmet, Spikidna, Echidrill, Faerguin, Peglet, Vanelet and Cuttlet.
   Loaded after wildart.js (uses WK).
   ========================================================= */
(() => {
  const { taper, rings, grass, puddle, sand, stones, litter, branch, drop, dress } = WK;

  /* ---------------- Stickle ---------------- */
  redrawStage('stickle', p => {
    const gr = '#8aa050', gd = '#6a8040', gl = '#b0c870', br = '#7a5434', brl = '#a8805a', lf = '#6aa04a';
    // the gum twig it clings to
    p.ln([2, 58, 62, 52], 3, br); p.ln([2, 57, 62, 51], 1, brl);
    p.ln([52, 53, 56, 47, 58, 44], 1.4, br); p.e(59.4, 42, 1.4, 3.4, lf, 0.4); p.e(55, 45.6, 1.2, 2.8, '#47803a', -0.6);
    // the far legs
    p.ln([30, 46, 27, 52, 24.6, 56], 1.2, gd); p.ln([38, 46, 40, 51.4, 42.6, 54.4], 1.2, gd);
    // the tail curled up over its back like a scorpion's, leafy flaps along it
    const tail = [44, 46, 51, 44.6, 55.6, 38, 53, 30.6, 46.6, 30];
    taper(p, tail, 6, 2.4, gr);
    p.e(58, 41, 2.6, 1.2, gl, 1.3); p.e(57.4, 33, 2.4, 1.1, gl, -1.2); p.e(50, 27.6, 2.2, 1, gl, -0.3);
    // the long leaf-shaped body, ragged edges and a midrib like a dead leaf
    p.e(35, 45, 12, 4.2, gr, 0.06); p.p([29, 42, 33, 36.4, 37, 42], gd); p.p([37, 42, 41, 37, 43.6, 43], gd);
    p.ln([24, 44.6, 46, 46], 1, gd);
    // the near legs, each with a leafy flap
    p.ln([26, 47, 21, 52, 18.6, 56.4], 1.4, gr); p.e(22.4, 50.4, 2.4, 1.2, gl, -0.8);
    p.ln([34, 48, 33, 52, 30, 55], 1.4, gr); p.e(33.6, 51, 2.2, 1.1, gl, 1.4);
    p.ln([42, 47, 46, 51, 49, 53.6], 1.4, gr); p.e(45, 50, 2.2, 1.1, gl, 0.8);
    // the head and long antennae
    p.ln([19, 42, 13, 34, 8, 32], 1, gd); p.ln([20, 42, 17, 33, 14, 30], 1, gd);
    p.b(20, 44.4, 4.6, 3.6, gr);
    p.eye(18, 43.4, 1.3);
  }, q => {
    const gd = '#5a7034';
    q.eye(18, 43.4, 1.3, '#4a3a18');
    for (const x of [28, 33, 38, 43]) q.ln([x, 43, x + 1.6, 45.4], 1, gd);
    rings(q, [44, 46, 51, 44.6, 55.6, 38, 53, 30.6, 46.6, 30], 6, 2.4, 4, gd, 0.2, 0.8);
    q.ln([10, 57.6, 22, 56.4], 1, '#5e3e24'); q.ln([40, 54.6, 54, 53.2], 1, '#5e3e24');
  });

  /* ---------------- Flitlet ---------------- */
  redrawStage('flitlet', p => {
    const fu = '#e4e4ec', fd = '#b4b4c4', mb = '#c4c4d8', md = '#8e8ea6', ear = '#f0c4cc', nose = '#e8a0b0', ec = '#b8d8ff';
    // the echo of its call rippling out
    p.ln([14, 14, 11.4, 18, 14, 22], 1, ec); p.ln([10, 10, 6.4, 18, 10, 26], 1, ec);
    p.ln([52, 14, 54.6, 18, 52, 22], 1, ec); p.ln([56, 10, 59.6, 18, 56, 26], 1, ec);
    // the wings: membranes stretched between long finger bones
    const wing = sx => {
      const X = x => 33 + sx * (x - 33);
      p.p([X(30), 40, X(18), 29, X(7), 27, X(3), 34, X(8), 38.6, X(5), 44.4, X(12), 45.6, X(14), 50, X(22), 48.6, X(30), 48], mb);
      p.ln([X(30), 41, X(18), 29.4, X(7.6), 27.6], 1.4, md);
      p.ln([X(18), 29.4, X(6), 38.6], 1, md); p.ln([X(18), 29.4, X(12), 45.4], 1, md); p.ln([X(18), 29.4, X(21), 48.2], 1, md);
      p.ci(X(18), 29.4, 1.1, fd);
    };
    wing(-1); wing(1);
    // the fluffy body and feet tucked under
    p.b(33, 44, 6.4, 7.4, fu); p.e(33, 46.6, 3.6, 4.4, '#f2f2f6');
    p.e(31, 51.6, 1.2, 1.4, fd); p.e(35, 51.6, 1.2, 1.4, fd);
    // huge ears, pink inside
    p.e(27.4, 29.6, 3.6, 7.8, fu, -0.35); p.e(27.8, 30.4, 2, 5.4, ear, -0.35);
    p.e(38.6, 29.6, 3.6, 7.8, fu, 0.35); p.e(38.2, 30.4, 2, 5.4, ear, 0.35);
    // the head and its pink nose leaf
    p.b(33, 38, 5.8, 5.2, fu);
    p.p([32, 39.8, 33, 37.2, 34, 39.8], nose); p.e(33, 40.8, 1.6, 1, nose);
    p.eye(30.6, 37, 1.35); p.eye(35.6, 37, 1.35);
  }, q => {
    q.eye(30.6, 37, 1.35, '#3a2a3a'); q.eye(35.6, 37, 1.35, '#3a2a3a');
    q.tufts(33, 44, 6.4, 7.4, '#e4e4ec', 0.2, 2.9, 4, 1.6);
    q.strands(27.4, 29.6, 3.6, 7.8, '#d8a8b4', 3.5, 5.2, 2, 2);
    q.claws([[30.4, 52.6, 1.8, 1.1], [35.6, 52.6, 1.3, 1.1]], '#8a8a9a');
  });

  /* ---------------- Numbling ---------------- */
  redrawStage('numbling', p => {
    const rb = '#b8683a', hd = '#c87a48', dk = '#7a4a2a', st = '#f2ead8', ln = '#3a2418', tl = '#8a5a3a', tlg = '#c8a888', tg = '#e88aa0', ea = '#a85a30', te = '#f0d8a0';
    // red earth, a trail of termites
    p.e(34, 61.2, 29, 2.3, '#b8784a'); p.ln([14, 61, 26, 60.4], 1, '#d89a68');
    for (const [x, y] of [[4, 59.6], [7, 60.6], [10, 59.4], [2, 61.4]]) p.e(x, y, 1, 0.7, te);
    // the bushy bottlebrush tail held up behind, grizzled pale
    p.e(52, 40, 4.6, 10.4, tl, -0.45); p.e(51, 39, 2.4, 7.4, tlg, -0.45);
    // far legs
    p.ln([30, 52, 30, 59], 2.6, dk); p.ln([44, 52, 46, 59], 2.6, dk);
    // the body, white stripes across the rump
    p.b(36, 48, 13, 8, rb);
    for (const x of [38, 42.4, 46.8]) { const t = (x - 36) / 13, hh = 8 * Math.sqrt(Math.max(0, 1 - t * t)); p.ln([x + 0.4, 48 - hh + 0.8, x - 0.4, 48 + hh - 2], 1.6, st); }
    // near legs
    p.ln([26, 52, 25, 59.6], 2.8, hd); p.ln([42, 53, 41, 59.6], 2.8, hd);
    // the head and long snout bent down to the termites, the dark eye stripe
    p.e(25, 38.6, 2, 3, ea);
    p.b(22, 45, 7, 6, hd); p.p([16, 43.4, 6.6, 49.6, 8, 51, 16, 49.4], hd); p.ci(7, 50, 1.2, '#2a1a14');
    p.ln([11, 45.6, 26, 41.4], 1.3, ln);
    p.ln([7.4, 51, 6, 55, 5.4, 59.4], 1, tg);
    p.eye(20, 43, 1.6);
  }, q => {
    q.eye(20, 43, 1.6, '#2a1810');
    q.strands(36, 48, 13, 8, '#8a4a28', -0.4, 1.2, 5, 2.4);
    q.tufts(52, 40, 4.6, 10.4, '#8a5a3a', -2.4, 0.9, 6, 2, 1.2);
    q.strands(52, 40, 4.6, 10.4, '#e0ccb0', -2.0, 0.6, 5, 2.4);
    q.claws([[23.6, 59.8, 2.9, 1.3], [39.6, 59.8, 2.9, 1.3]], '#4a2e1e');
  });

  /* ---------------- Fluttle ---------------- */
  redrawStage('fluttle', p => {
    const w1 = '#7a5a3a', w2 = '#6a4c30', wd = '#4a3220', wl = '#a8885a', fz = '#9a7a5a', fzl = '#c0a078', an = '#5a3a24', rk = '#9a968c', rkd = '#6e6a62', rkl = '#c4c0b4', li = '#c8c870';
    // the cool granite boulder it sleeps on, spotted with lichen
    p.e(32, 53, 31, 11, rkd); p.e(30, 51, 29, 9.4, rk); p.e(16, 46, 9, 2.2, rkl); p.e(48, 47, 6, 1.6, rkl);
    for (const [x, y] of [[7, 53], [56, 52], [47, 59], [15, 59], [26, 60.6]]) p.e(x, y, 2.2, 1.2, li);
    // wings folded into a brown arrowhead, a kidney mark and a dot on each
    p.p([32, 20, 57, 50, 32, 45, 7, 50], w1);
    p.p([32, 28, 50, 48, 32, 44, 14, 48], w2);
    p.ln([32, 23, 32, 45], 1, wd);
    for (const sx of [-1, 1]) {
      p.e(32 + sx * 10, 38, 3, 1.8, wd, sx * 0.5); p.e(32 + sx * 9.6, 37.6, 1.2, 0.8, wl, sx * 0.5);
      p.ci(32 + sx * 15, 44, 1.6, wd); p.ln([32 + sx * 4, 31, 32 + sx * 19, 46], 1, wl);
    }
    // a furry thorax and head
    p.e(32, 26, 6.4, 6, fz); p.e(32, 24, 4.6, 2.6, fzl);
    p.ci(32, 19.6, 4.4, fz);
    // feathery antennae swept back
    for (const sx of [-1, 1]) {
      const A = [32 + sx * 2, 16, 32 + sx * 8, 9.6, 32 + sx * 12.6, 7.4];
      p.ln(A, 1, an);
      for (const k of [0.3, 0.5, 0.7, 0.9]) { const [x, y] = WK.along(A, k); p.ln([x, y, x + sx * 1.6, y + 1.8], 1, an); }
    }
    p.eye(29.8, 19.2, 1.3); p.eye(34.2, 19.2, 1.3);
  }, q => {
    q.eye(29.8, 19.2, 1.3, '#3a2010'); q.eye(34.2, 19.2, 1.3, '#3a2010');
    q.tufts(32, 26, 6.4, 6, '#9a7a5a', -3, 0, 5, 1.6);
    for (const [x, y] of [[20, 44], [44, 44], [26, 34], [38, 34]]) q.px(x, y, '#8a6a46');
    q.scales(30, 54, 22, 4, 16, '#b4b0a6', '#5e5a52');
  });

  /* ---------------- Stumplet ---------------- */
  redrawStage('stumplet', p => {
    const gr = '#9a9088', gl = '#b8b0a8', gd = '#6e6660', st = '#6a6058', bk = '#7a6a58', bkd = '#4e4438', br = '#6a4a2a', brl = '#9a7450', fl = '#d8d0c8', ey = '#f0c040';
    // the thick branch it sits on, snapped off at the end
    p.ln([2, 59.6, 62, 57.4], 5, br); p.ln([2, 57.4, 62, 55.2], 1.2, brl);
    p.p([50, 57, 53, 46, 57.6, 47.6, 57, 57], br); p.e(55.2, 46.8, 2.4, 1, '#c8a070');
    // the fluffy round body, streaked like bark
    p.e(32, 44, 11, 14, gr); p.e(29, 47, 6, 9, gl);
    for (const [x, y0, y1] of [[27.6, 37, 52], [33, 36, 55], [38, 40, 54]]) p.ln([x, y0, x + 0.6, y1], 1, st);
    p.e(42.6, 46, 2.2, 1.1, fl, 0.7); p.e(21.6, 48, 2, 1, fl, -0.7);
    // feet on the branch
    p.e(28, 57, 2.6, 1.2, '#8a7a68'); p.e(36, 57, 2.6, 1.2, '#8a7a68');
    // head tilted back, the wide beak pointed at the sky like a snapped-off twig
    p.b(30, 29, 10, 7.4, gl, -0.3);
    p.p([21, 29, 14.6, 21.6, 18, 19, 28, 25.4], bk); p.ln([17, 22.6, 24.6, 28], 1, bkd); p.ci(16, 20.6, 1, bkd);
    // whisker tufts over the beak
    p.ln([23, 24, 19.6, 18.6], 1, st); p.ln([25.4, 23.4, 23.4, 17.6], 1, st);
    // eyes narrowed to slits as it keeps watch
    p.e(31, 27.6, 2.3, 1.5, ey); p.e(31.2, 28, 0.9, 0.7, '#1a1010');
    p.p([28.4, 27.6, 33.8, 26.8, 33.8, 25.4, 28.4, 25.8], gd);
  }, q => {
    q.feathers(32, 44, 9, 12, '#7e766e', 4, 3.4);
    q.tufts(30, 29, 10, 7.4, '#b8b0a8', -2.6, -0.6, 5, 1.8);
    q.px(30.2, 27.6, '#fff4c0');
    q.claws([[26, 57.6, 2.9, 1.2], [34, 57.6, 2.9, 1.2]], '#5a5048');
    q.ln([6, 59, 18, 58.4], 1, '#4a3420'); q.ln([40, 58, 52, 57.4], 1, '#4a3420');
  });

  /* ---------------- Pipguin ---------------- */
  redrawStage('pipguin', p => {
    const bk = '#4a6a9a', bd = '#33507a', wh = '#f4f4f0', whs = '#d8dce4', bb = '#2a2a34', ft = '#f0a0b0', wa = '#5ab8ec', wl = '#c4ecff';
    sand(p, 30, 59.6, 22);
    p.e(58, 61.6, 8, 2.2, wa); p.ln([50, 60, 54, 59.2, 58, 60, 63, 59.4], 1.4, '#f2faff');
    // seawater shaken off
    drop(p, 10, 24, 1.1, wl); drop(p, 48, 20, 1, wl); drop(p, 53, 30, 0.9, wl);
    // feet mid-waddle
    p.e(27, 61, 4.2, 1.8, ft); p.e(38, 60, 4, 1.8, ft);
    // far flipper held out for balance
    p.b(44.6, 43, 3.2, 8.4, bd, -0.8);
    // body: blue back, white front
    p.b(33, 46, 11, 14, bk); p.e(30, 49, 7.5, 11, wh); p.e(28.6, 53, 4, 5, whs);
    // the head, beak open mid-chatter
    p.b(30, 31, 9.5, 8.5, bk); p.e(26, 35, 5, 4, wh);
    p.p([22, 29.4, 12, 29.8, 22, 32.4], bb); p.p([22, 33.6, 13.4, 35, 22, 35.6], bb); p.e(19.6, 33.4, 2, 0.8, '#e07a8a');
    p.eye(26, 29, 1.7, '#3a2420');
    // near flipper out to the side
    p.b(20, 45, 2.8, 7.6, bd, 0.6);
  }, q => {
    q.eye(26, 29, 1.7, '#3a2420');
    q.feathers(36, 40, 6, 6, '#3a5a88');
    q.ln([12.6, 30, 21, 30.4], 1, '#5a5a66');
    q.px(9.6, 23, '#ffffff'); q.px(47.6, 19, '#ffffff');
    q.ln([23, 61.4, 25, 62], 1, '#c87a8a'); q.ln([35, 60.6, 37, 61.2], 1, '#c87a8a');
  });

  /* ---------------- Scoopling ---------------- */
  redrawStage('scoopling', p => {
    const wh = '#ececf0', whs = '#d0d0da', gr = '#b8b8c0', bk = '#3a3a44', bl = '#f0b860', po = '#f8d090', pod = '#d8a860', lg = '#e8a050', wd = '#8a6a48', wdd = '#5e4630', wdl = '#b08a60', fi = '#8ab8d8';
    // the jetty post it waits on, rope wound round it
    p.p([27, 56, 47, 56, 46, 64, 28, 64], wd); p.e(37, 56, 10, 2.2, wdl); p.ln([33, 58.4, 33, 64], 1, wdd); p.ln([40, 58.4, 40.6, 64], 1, wdd);
    p.ln([27, 60.6, 47, 59.4], 1.8, '#d8c8a0'); p.ln([27, 62.6, 47, 61.4], 1.8, '#c8b890');
    // legs and big webbed feet
    p.ln([34, 52, 33, 56], 2, lg); p.ln([40, 52, 41, 56], 2, lg); p.e(31.6, 56.2, 3.2, 1.2, lg); p.e(42.4, 56.2, 3.2, 1.2, lg);
    // the body, a dark wing tip, chick down
    p.b(37, 45, 11, 10, wh); p.e(42, 45, 8, 6.6, gr, 0.3); p.e(47.6, 48, 4, 4, bk);
    // neck and head with a tuft of down
    p.e(30, 38, 4, 6, wh); p.b(28, 30, 7, 6, '#f6f6f8');
    p.e(29.4, 23.6, 1.2, 2.6, whs, 0.3); p.e(32, 24.4, 1.1, 2.2, whs, 0.8);
    // the big bill, its pouch bulging with a fish
    p.p([22, 29, 4, 35, 22, 33], bl);
    p.p([22, 33, 5, 35, 7, 41, 15, 44.6, 22, 38.6], po); p.ln([8, 38.4, 19, 40.6], 1, pod);
    p.p([5, 35.4, 0.4, 31.6, 1.4, 38.6], fi); p.ln([1.4, 33, 3.6, 35.4], 1, '#5a88a8');
    p.eye(28, 28, 1.4);
  }, q => {
    q.eye(28, 28, 1.4, '#3a2a20');
    q.feathers(37, 45, 8, 7, '#c4c4ce');
    q.ln([5, 34.6, 21, 30.4], 1, '#c89040');
    q.tufts(28, 30, 7, 6, '#f6f6f8', -2.4, -0.6, 4, 1.4);
    q.ln([30, 58.6, 44, 57.6], 1, '#6e5438');
  });

  /* ---------------- Seadrift ---------------- */
  redrawStage('seadrift', p => {
    const bd = '#c8b050', bdd = '#9a8434', bdl = '#e8d080', lf = '#a8c858', ld = '#7a9a3a', kp = '#6a8a3a', kpl = '#8aac50', bu = '#c4ecff';
    const leaf = (x, y, a, c, len) => p.e(x + Math.cos(a) * len, y + Math.sin(a) * len, len, len * 0.42, c, a);
    // the sandy seabed, kelp swaying behind
    sand(p, 32, 59.6, 24, ['#d8c088', '#b8a068', '#ece0b0']);
    p.ln([52, 61, 54, 48, 51, 36, 54, 22, 52, 10], 2.4, kp); p.e(56, 42, 3, 1.3, kpl, 0.6); p.e(49, 30, 3, 1.3, kpl, -0.6); p.e(55.6, 17, 3, 1.3, kpl, 0.5);
    p.ln([10, 61, 8, 50, 11, 40, 9, 30], 2, kp); p.e(6, 46, 2.6, 1.2, kpl, -0.5); p.e(13, 36, 2.6, 1.2, kpl, 0.5);
    for (const [x, y, r] of [[20, 20, 1.4], [23, 13, 1], [18.6, 8, 0.8]]) p.ring(x, y, r, 0.8, bu);
    // the tail curling down to grip the kelp
    taper(p, [35, 47, 38, 53, 41, 56, 43.4, 53, 41, 50.4], 4.6, 1.6, bdd);
    // leafy fronds from its back, chest and tail
    for (const [x, y, a, c] of [[28, 22, -1.5, lf], [32, 30, -0.5, ld], [37, 38, 0.1, lf], [30, 44, 2.6, ld], [38.6, 50, 0.7, lf], [24, 29, 2.3, lf]]) leaf(x, y, a, c, 4.2);
    // the long neck curving into the body
    taper(p, [27, 27, 31, 32, 33.6, 39, 34, 46], 5, 8, bd);
    p.e(31.6, 40, 2, 4, bdl, 0.2);
    // the head and its long tube snout
    p.b(26, 25, 4.8, 4.2, bd);
    p.p([22, 23.6, 9.6, 25.6, 9.6, 27.8, 22, 27.6], bd); p.e(10, 26.6, 1.2, 1.6, bdd);
    p.eye(25, 24.4, 1.5, '#3a2a20');
  }, q => {
    const bdd = '#9a8434';
    q.eye(25, 24.4, 1.5, '#3a2a20');
    rings(q, [27, 27, 31, 32, 33.6, 39, 34, 46], 5, 8, 5, bdd, 0.15, 0.95);
    for (const [x, y] of [[29, 34], [32, 42], [36, 44]]) q.px(x, y, '#fff0b0');
    q.px(19.4, 19.2, '#ffffff');
  });

  /* ---------------- Emulet ---------------- */
  redrawStage('emulet', p => {
    const cr = '#ecdcb4', bs = '#8a6a4a', lg = '#8a7a6a', lgd = '#5e5246', bk = '#4a3a30', du = '#d8c8a8';
    grass(p, 30, 60, 20);
    // dust kicked up behind as it sprints
    p.e(54, 56, 4, 2.6, du); p.e(59, 52, 2.6, 1.8, du); p.e(50, 59, 3, 1.6, du);
    // legs mid-stride: the far one kicked back, the near one reaching forward
    p.ln([37, 49, 43, 54, 47, 57.4], 2, lgd); p.ln([47, 57.4, 50.4, 56.4], 1.4, lgd);
    p.ln([30, 50, 26, 55, 24, 60.4], 2.2, lg); p.ln([24, 60.4, 19.6, 60.6], 1.4, lg); p.ln([24, 60.4, 22.4, 61.8], 1.2, lg);
    // the round fluffy body, cream with dark stripes running along it, a tuft of tail
    p.e(48, 40, 3.6, 2.8, cr, 0.5);
    p.b(35, 43, 12.6, 9.6, cr);
    p.ln([24, 39.6, 32, 36.6, 42, 36.6, 47.6, 39.6], 2.4, bs); p.ln([23.4, 45, 34, 43.4, 46.6, 44.4], 2.4, bs);
    // the neck and head, striped too
    p.e(25, 32, 3.8, 7, cr, 0.2); p.ln([23.4, 26, 26, 38], 1.6, bs);
    p.b(23, 24, 6.4, 5.6, cr); p.ln([17.6, 22.6, 28, 20.6], 1.6, bs);
    p.p([17, 24.4, 11, 26.6, 17, 27.6], bk);
    p.eye(21, 23, 1.7);
  }, q => {
    q.eye(21, 23, 1.7, '#3a2418');
    q.tufts(35, 43, 12.6, 9.6, '#e8d8b0', -2.8, 0.2, 7, 2, 1.3);
    q.tufts(23, 24, 6.4, 5.6, '#e8d8b0', -2.6, -0.8, 3, 1.6, 1.2);
    q.claws([[19.4, 60.4, 3, 1.2], [21.6, 61.6, 2.4, 1.2]], '#5e5246');
  });

  /* ---------------- Emurge ---------------- */
  redrawStage('emurge', p => {
    const br = '#7a5a40', brd = '#5a4030', brl = '#9a7a58', nk = '#6a7a9a', nkd = '#4a5a7a', lg = '#8a7a6a', lgd = '#5e5246', wn = '#e8f4ff', du = '#d8c8a8', bk = '#3a3a40';
    // the wind streaming behind it, dust from its last stride
    p.ln([48, 20, 62, 20], 1.2, wn); p.ln([52, 26, 63, 26], 1.2, wn); p.ln([54, 44, 63, 44], 1.2, wn);
    p.e(57, 58, 6, 3, du); p.e(61.6, 53.6, 2.8, 2.2, du);
    // the far leg kicked back
    p.ln([40, 42, 48, 50, 55, 55], 3, lgd); p.ln([55, 55, 60, 57.4], 1.6, lgd);
    // the shaggy body, feathers hanging and streaming back
    p.p([48, 28, 62, 24, 61, 34, 52, 40], br);
    p.b(38, 34, 15, 11, br, -0.1);
    for (let x = 26; x <= 50; x += 4.8) p.p([x, 41, x + 2.6, 49 - (x - 26) * 0.12, x + 5, 42], brd);
    for (const [x0, y0, x1, y1] of [[28, 30, 42, 27], [30, 35, 48, 31], [34, 40, 52, 35]]) p.ln([x0, y0, x1, y1], 1, brl);
    // the near leg reaching far forward, big three-toed foot
    p.ln([32, 42, 25, 51, 19, 59.6], 3.4, lg);
    p.ln([19, 59.6, 13, 60.4], 1.6, lg); p.ln([19, 59.6, 15.4, 62], 1.4, lg); p.ln([19, 59.6, 20.6, 62.4], 1.3, lg);
    // the long neck stretched forward, blue-grey skin, a collar of dark feathers at its base
    taper(p, [30, 31, 23, 21, 18, 13], 6.4, 4, nk);
    p.e(29, 30, 4.4, 3.2, brd, -0.8);
    p.b(16, 11, 5.6, 4.8, nk); p.e(19.6, 7.6, 3, 1.6, brd, 0.3);
    p.p([12, 10, 3.6, 12.4, 12, 13.8], bk);
    p.eye(15, 9.6, 1.6);
  }, q => {
    q.eye(15, 9.6, 1.6, '#c88a2a');
    q.feathers(38, 34, 11, 7, '#5a4030', 4, 3);
    q.ln([20.6, 16.4, 25, 24], 1, '#4a5a7a');
    q.claws([[13, 60.2, 3, 1.4], [15.2, 61.8, 2.5, 1.4]], '#4e4438');
  }, 0.95);

  /* ---------------- something to stand on ---------------- */
  dress('sugaspark', p => branch(p, 6, 61, 58, 59.4));
  dress('glimmet', p => { p.e(34, 59.4, 24, 3, '#4f8a3e', -0.02); p.ln([10, 59.8, 58, 58.8], 1, '#7ab060'); for (const x of [18, 30, 42]) p.ln([x, 59.6, x + 4, 57.2], 1, '#7ab060'); });
  dress('spikidna', p => litter(p, 34, 60, 25));
  dress('echidrill', p => stones(p, 32, 60.4, 28));
  dress('faerguin', p => { p.e(33, 62, 24, 2.6, '#a8d8f0'); p.e(31, 61.2, 18, 1.4, '#e6f6ff'); p.ln([10, 63, 20, 62.6], 1, '#6aaad0'); });
  dress('peglet', p => grass(p, 30, 60, 20));
  dress('vanelet', p => grass(p, 18, 59.4, 15));
  dress('cuttlet', p => {
    sand(p, 32, 60, 26, ['#d8c088', '#b8a068', '#ece0b0']);
    for (const [x, h, a] of [[50, 12, 0.2], [54, 9, -0.2], [12, 10, -0.15], [58, 7, 0.3]]) p.p([x - 1, 61, x + Math.sin(a) * h, 61 - h, x + 1, 61], '#6a9a4a');
  });
})();

