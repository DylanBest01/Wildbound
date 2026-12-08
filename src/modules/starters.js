'use strict';
/* =========================================================
   WILDBOUND — starters.js
   The three starter lines redrawn so each one has a look of its own from the first stage:
     Koalip, Gumbark   a koala with a collar of gum leaves and a sprout on its head that
                       branches into twigs, then into Eucalorn's gum-tree antlers
     Frillit line      a frill-neck whose frill opens round its neck like a ring of flame
     Platypup line     a platypus with a curl of water on its head that grows into a crest along
                       the back, then a mane of river water; glowing sense-spots on its bill and
                       venom spurs that grow with it
   The finals share a level of detail (something underfoot: haze, scorched earth, river water; a marking
   down the back; claws and glowing eyes) but each has its own pose: Eucalorn standing guard with a staff,
   Pyrofrill lunging with claws dug in, Torrentypus upright raising a water orb.
   Loaded after finals.js (uses redrawStage).
   ========================================================= */
(() => {
  // a tapering stroke (tails): pts is a path [x0, y0, x1, y1, ...], w0 and w1 the widths at each end
  const taper = (p, pts, w0, w1, c) => {
    const n = pts.length / 2, L = [], R = [];
    for (let i = 0; i < n; i++) {
      const x = pts[i * 2], y = pts[i * 2 + 1], a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1);
      let dx = pts[b * 2] - pts[a * 2], dy = pts[b * 2 + 1] - pts[a * 2 + 1]; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
      const w = (w0 + (w1 - w0) * i / (n - 1)) / 2;
      L.push(x - dy * w, y + dx * w); R.unshift(x + dy * w, y - dx * w);
    }
    p.p([...L, ...R], c);
  };
  // leaves set round a centre like a collar: one leaf per angle (radians, 0 = right, PI/2 = down)
  const leafRing = (p, cx, cy, rx, ry, angles, len, cols) => angles.forEach((a, i) =>
    p.e(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, len, len * 0.48, cols[i % cols.length], a));
  // the frill: a ring of flame tongues that grows out of the neck. Three flame colours from the edge in,
  // then the lizard's own skin at the root, so it reads as part of the neck; dark ribs fan out from the root.
  // rot tilts the whole ring (positive leans the top back)
  const frill = (p, cx, cy, rx, ry, n, cols, skin, rib, rot = 0, swirl = 0.24) => {
    const c = Math.cos(rot), s = Math.sin(rot);
    const at = (a, k) => { const x = Math.cos(a) * rx * k, y = Math.sin(a) * ry * k; return [cx + x * c - y * s, cy + x * s + y * c]; };
    const pts = [];
    for (let i = 0; i < n * 2; i++) { const tip = !(i & 1); pts.push(...at(i / (n * 2) * Math.PI * 2 + (tip ? swirl : 0), tip ? 1 : 0.72)); }
    p.p(pts, cols[0]);
    p.e(cx, cy, rx * 0.8, ry * 0.8, cols[1], rot);
    p.e(cx, cy, rx * 0.52, ry * 0.52, cols[2], rot);
    p.e(cx, cy, rx * 0.3, ry * 0.3, skin, rot);
    for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * Math.PI * 2; p.ln([...at(a, 0.12), ...at(a, 0.86)], 1, rib); }
  };

  /* ---------------- Koalip ---------------- */
  const KO = { fu: '#97a1ad', fd: '#6c7685', fs: '#7c8694', lt: '#eef0f2', lts: '#cdd2da', ear: '#fbf7f2', earS: '#d6ccce', no: '#3a333d', ck: '#f4a2b2',
    lf: '#6dae58', ld: '#47853b', lv: '#a8d890', bs: '#ea4a62',bk: '#8a6646', bkd: '#5e4430', bl: '#b08a60', cl: '#f2ead8' };
  redrawStage('koalip', p => {
    const { fu, fd, lt, ear, no, ck, lf, ld } = KO;
    // feet, the round sitting body and a pale tummy, the far arm
    p.b(24, 58, 5.5, 3.2, fd); p.b(42, 58, 5.5, 3.2, fd);
    p.b(34, 48, 13, 11.5, fu); p.e(31, 51, 8, 8, lt);
    p.b(45.5, 47, 4, 6, fd);
    // a collar of gum leaves round its neck
    leafRing(p, 31, 33, 14, 10.5, [0.2, 0.33, 0.46, 0.59, 0.72, 0.85].map(k => k * Math.PI), 4, [lf, ld]);
    // the gum leaf it hugs, held in both paws
    p.e(19, 50, 3.6, 8.5, lf, -0.45); p.ln([22.5, 57.5, 15.6, 42.6], 1, ld); p.ln([22.6, 57.8, 24, 61], 1, ld);
    p.b(21.5, 46, 4, 3.4, fu); p.b(25.5, 52, 4, 3.4, fu);
    // a sprout on its head: two gum leaves and a new one unfurling at the top
    p.ln([31, 18, 31.5, 11], 1.4, ld);
    p.e(26.5, 10, 4, 1.8, lf, -0.5); p.e(35.5, 10, 4, 1.8, ld, 0.45);
    p.e(31.6, 8, 1.6, 3, lf, 0.15);
    // big fluffy ears
    p.b(16, 19, 8.5, 8.5, fu); p.e(16, 20, 5.5, 5.5, ear);
    p.b(46, 17, 8.5, 8.5, fu); p.e(46, 18, 5.5, 5.5, ear);
    // the head: rosy cheeks, big eyes, the big koala nose and a small smile
    p.b(31, 29, 15, 12.5, fu);
    p.e(19.5, 34, 3, 2, ck); p.e(41.5, 33, 3, 2, ck);
    p.eye(23.5, 28, 2.4); p.eye(37.5, 27.5, 2.4);
    p.e(30, 32.5, 4.2, 4.6, no); p.e(28.6, 30.4, 1.5, 1.2, '#6a6272');
    p.ln([27.6, 38.6, 30, 39.6, 32.4, 38.6], 1, '#4a3a44');
  }, q => {
    const { fu, fs, lts, earS, ld, lv, cl } = KO;
    q.tufts(16, 19, 8.5, 8.5, fu, 2.3, 4.9, 6, 2.2); q.tufts(46, 17, 8.5, 8.5, fu, -1.7, 0.6, 6, 2.2);
    q.strands(16, 20, 5.5, 5.5, earS, 2.3, 4.6, 5, 2, 0.95); q.strands(46, 18, 5.5, 5.5, earS, -1.7, 0.6, 5, 2, 0.95);
    q.tufts(31, 29, 15, 12.5, fu, 2.75, 3.4, 2, 2); q.tufts(31, 29, 15, 12.5, fu, -0.2, 0.5, 2, 2);
    q.strands(31, 29, 15, 12.5, fs, -0.1, 0.9, 3, 2.4);
    q.tufts(34, 48, 13, 11.5, fu, -0.6, 0.5, 3, 2); q.strands(34, 48, 13, 11.5, fs, 0.1, 1.2, 4, 2.6);
    q.strands(31, 51, 8, 8, lts, 1.5, 2.9, 3, 2);
    q.eye(23.5, 28, 2.6, '#4a3024'); q.eye(37.5, 27.5, 2.6, '#4a3024');
    // leaf veins on the collar
    for (const k of [0.2, 0.46, 0.72]) { const a = k * Math.PI, x = 31 + Math.cos(a) * 14, y = 33 + Math.sin(a) * 10.5; q.ln([x - Math.cos(a) * 2.6, y - Math.sin(a) * 2.6, x + Math.cos(a) * 2.6, y + Math.sin(a) * 2.6], 1, lv); }
    for (const k of [0.33, 0.59, 0.85]) { const a = k * Math.PI, x = 31 + Math.cos(a) * 14, y = 33 + Math.sin(a) * 10.5; q.ln([x - Math.cos(a) * 2.6, y - Math.sin(a) * 2.6, x + Math.cos(a) * 2.6, y + Math.sin(a) * 2.6], 1, ld); }
    q.claws([[18.6, 57.6, 2.6, 1.3], [20.2, 59.4, 2.3, 1.3], [36.6, 57.6, 2.6, 1.3]], cl);
    q.claws([[17.8, 45.4, 2.7, 1.2], [21.8, 51.6, 2.7, 1.2]], cl);
  });

  /* ---------------- Gumbark ---------------- */
  redrawStage('gumbark', p => {
    const { fu, fd, lt, ear, no, lf, ld, bs, bk, bl } = KO;
    // big feet, the far arm in its bark bracer
    p.b(25, 57, 6.5, 4.5, fd); p.b(45, 57, 6.5, 4.5, fd);
    p.b(49.5, 44, 5, 9, fd);
    // stocky body and pale front
    p.b(35, 43, 16, 15, fu); p.e(31, 47, 9, 10.5, lt);
    // the bark plate growing over its back
    p.p([40, 28, 53, 31, 57.5, 46, 50, 54, 44, 41], bk); p.ln([45, 33, 50, 47], 1, bl); p.ln([50.5, 35, 54, 46], 1, bl);
    // a mantle of gum leaves over its shoulders
    leafRing(p, 30, 30, 18, 11, [0.08, 0.2, 0.32, 0.44, 0.56, 0.68, 0.8, 0.92].map(k => k * Math.PI), 4.8, [ld, lf]);
    // twigs budding into antlers, with leaves and blossoms
    p.ln([26, 14, 24, 7, 20, 2.5], 2.2, bk); p.ln([24, 7, 27, 2.5], 1.5, bk);
    p.ln([35, 13, 38, 6, 43, 2.5], 2.2, bk); p.ln([38, 6, 36, 1.5], 1.5, bk);
    for (const [x, y, a, c] of [[17.5, 2.6, -0.3, lf], [28.5, 1.5, 0.6, ld], [45.5, 2.4, 0.3, lf], [34.5, 1, -0.6, ld]]) p.e(x, y, 3, 1.5, c, a);
    p.ci(20.5, 2.5, 1.7, bs); p.ci(42.5, 2.5, 1.7, bs);
    // ears and head, with a firmer brow than Koalip
    p.b(15, 14, 8.5, 8.5, fu); p.e(15, 15, 5.5, 5.5, ear);
    p.b(46, 13, 8.5, 8.5, fu); p.e(46, 14, 5.5, 5.5, ear);
    p.b(30, 23, 14, 12, fu);
    p.eye(22.5, 21.5, 2.3); p.eye(36, 20.5, 2.3);
    p.ln([19, 18, 25.5, 19.4], 1.4, fd); p.ln([33.5, 18.4, 39.5, 17.2], 1.4, fd);
    p.e(28, 27.5, 4.8, 5.4, no); p.e(26.5, 25.2, 1.6, 1.3, '#6a6272');
    p.ln([25.5, 34, 28, 34.8, 30.5, 34], 1, '#4a3a44');
    // the near arm, curved climbing claws ready
    p.b(18, 44, 5, 9, fu);
  }, q => {
    const { fu, fs, lts, earS, lv, ld, bkd, bl, cl } = KO;
    q.tufts(15, 14, 8.5, 8.5, fu, 2.2, 4.9, 6, 2.4); q.tufts(46, 13, 8.5, 8.5, fu, -1.8, 0.7, 6, 2.4);
    q.strands(15, 15, 5.5, 5.5, earS, 2.3, 4.6, 5, 2.2, 0.95); q.strands(46, 14, 5.5, 5.5, earS, -1.7, 0.6, 5, 2.2, 0.95);
    q.tufts(30, 23, 14, 12, fu, 2.7, 3.4, 2, 2.2); q.tufts(30, 23, 14, 12, fu, -0.25, 0.4, 2, 2.2);
    q.strands(35, 43, 16, 15, fs, 0.9, 1.9, 4, 3); q.strands(31, 47, 9, 10.5, lts, 1.5, 2.9, 4, 2.4);
    q.eye(22.5, 21.5, 2.5, '#4a3024'); q.eye(36, 20.5, 2.5, '#4a3024');
    // bark knots and grain, leaf veins
    q.e(51, 41, 1.6, 1.2, bkd); q.e(51, 41, 0.7, 0.5, bl); q.ln([42, 31, 52, 33], 1, bl);
    for (let i = 0; i < 8; i++) { const a = (0.08 + i * 0.12) * Math.PI, x = 30 + Math.cos(a) * 18, y = 30 + Math.sin(a) * 11; q.ln([x - Math.cos(a) * 3.2, y - Math.sin(a) * 3.2, x + Math.cos(a) * 3.2, y + Math.sin(a) * 3.2], 1, i & 1 ? ld : lv); }
    q.claws([[12, 51, 2.3, 1.6], [14.4, 52.4, 2.0, 1.6], [17.2, 53, 1.8, 1.6]], cl);
    q.claws([[19, 60, 2.8, 1.4], [21.6, 61, 2.4, 1.4], [39, 60, 2.8, 1.4]], cl);
  });

  /* Eucalorn: a guardian of the old gum forests standing watch in a pool of blue eucalyptus haze, roots
     spreading from its feet, both paws resting on a gum-branch staff planted in front of it that breathes
     out the blue haze. Gum-tree antlers in leaf and blossom crown it; a mantle of gum leaves and bark
     armour cover its shoulders */
  redrawStage('eucalorn', p => {
    const { fu, fd, lt, ear, no, lf, ld, bs, bk, bl } = KO;
    const hz = '#9ccaf4', hzl = '#d8eeff', eye = '#9affb0', gn = '#b08040';
    // the blue haze pooled round its feet, roots spreading into the ground
    p.e(34, 61, 27, 3.2, hz); p.ln([10, 61.2, 22, 60.2, 34, 60, 46, 60.2, 58, 61.2], 1, hzl);
    for (const L of [[28, 61, 22, 63, 16, 62.6], [48, 60.6, 54, 62.8, 59, 62.4], [38, 61, 39, 63.6]]) p.ln(L, 1.4, bk);
    // the bark plate grown over its back
    p.p([42, 24, 54, 28, 57.5, 44, 51, 52, 46, 39], bk); p.ln([47, 29, 51.4, 45], 1, bl); p.ln([52, 31, 55, 43], 1, bl);
    // legs set apart on big feet
    p.b(43.5, 52, 5.5, 6, fd); p.b(46.5, 59, 6, 2.8, fd);
    p.b(31, 52, 6.5, 6.5, fu); p.b(27.5, 59.2, 6.5, 3, fd);
    // hips, then a broad chest with a pale front
    p.b(37.5, 47, 10.5, 8, fu);
    p.b(36, 34, 12, 13, fu); p.e(32.5, 38, 7, 10, lt);
    // the far arm hanging easy at its side
    p.ln([46, 30, 48.4, 38.5, 46, 45], 4.2, fd); p.b(45, 46, 3, 2.6, fd);
    // a mantle of gum leaves round its shoulders (solid underneath, so no fur shows between the leaves),
    // a bark pauldron on the near one
    p.e(32, 28.5, 15.5, 8.5, ld);
    leafRing(p, 32, 26, 18, 10.5, [0.02, 0.14, 0.26, 0.38, 0.5, 0.62, 0.74, 0.86, 0.98].map(k => k * Math.PI), 5, [ld, lf]);
    p.p([19.6, 26, 28, 22.8, 32.4, 28.4, 25, 33, 19, 31.4], bk); p.ln([21.4, 28, 28, 25.6], 1, bl);
    // the gum-branch staff planted out to the side, crowned with leaves and a blossom, blue haze curling off the top
    p.ln([14, 62, 15, 53, 13.6, 44, 14.6, 34], 3, bk); p.ln([14.6, 58, 14.2, 46], 1, bl);
    p.e(10.6, 51, 3, 1.4, lf, -0.6); p.e(18, 54, 2.6, 1.3, ld, 0.6);
    p.e(11, 33.4, 3, 1.4, lf, -0.5); p.e(18.2, 33, 2.8, 1.3, ld, 0.5); p.e(14.6, 31, 1.6, 2.8, lf); p.ci(14.6, 33.8, 1.5, bs);
    p.wisp(13.4, 30, 8, -2.3, hz); p.ci(5.4, 21, 1.1, hzl); p.ci(3.8, 17, 0.8, hzl);
    // the near paw gripping the staff
    p.ln([26, 31, 21, 37.4, 17, 39.4], 4.6, fu); p.b(15.2, 39.6, 3.4, 3, fu);
    // gum-tree antlers in leaf and blossom, with gumnuts
    p.ln([26, 12, 22.5, 6, 17, 2.2], 2.8, bk); p.ln([22.5, 6, 25.5, 0.8], 1.8, bk); p.ln([17, 2.2, 11.5, 3.2], 1.5, bk);
    p.ln([36, 11, 40.5, 5, 47, 1.6], 2.8, bk); p.ln([40.5, 5, 38.4, 0.6], 1.8, bk); p.ln([47, 1.6, 53, 3.6], 1.5, bk);
    for (const [x, y, a, c] of [[10, 3.6, -0.3, lf], [15, 0.8, 0.4, ld], [27, 0.6, 0.6, lf], [37, 0.4, -0.6, ld], [49.6, 0.6, -0.3, lf], [54.6, 4.6, 0.4, ld]]) p.e(x, y, 2.8, 1.4, c, a);
    for (const [x, y] of [[17.4, 2.4], [46.6, 1.8]]) p.ci(x, y, 1.7, bs);
    for (const [x, y] of [[22, 5], [41, 4.6]]) p.ci(x, y, 1.2, gn);
    // ears and a broad head: glowing green eyes under a heavy brow, the big nose
    p.b(16, 15, 8, 8, fu); p.e(16, 16, 5, 5, ear);
    p.b(47, 14, 8, 8, fu); p.e(47, 15, 5, 5, ear);
    p.b(31, 21, 13.5, 11, fu);
    p.glowEye(23.5, 19.5, 2.3, eye); p.glowEye(37, 18.5, 2.3, eye);
    p.ln([19.4, 16.2, 26.6, 17.6], 1.6, fd); p.ln([34, 16.8, 41, 15.6], 1.6, fd);
    p.e(29, 25.2, 4.2, 5, no); p.e(27.6, 23, 1.5, 1.2, '#6a6272');
    p.ln([26.6, 31.4, 29, 32.2, 31.4, 31.4], 1, '#4a3a44');
  }, q => {
    const { fu, fs, lts, earS, ld, lv, bkd, bl, cl } = KO;
    q.tufts(16, 15, 8, 8, fu, 2.2, 4.9, 6, 2.4); q.tufts(47, 14, 8, 8, fu, -1.8, 0.7, 6, 2.4);
    q.strands(16, 16, 5, 5, earS, 2.3, 4.6, 5, 2.2, 0.95); q.strands(47, 15, 5, 5, earS, -1.7, 0.6, 5, 2.2, 0.95);
    q.tufts(31, 21, 13.5, 11, fu, -0.25, 0.4, 2, 2.2);
    q.strands(36, 34, 12, 13, fs, 0.3, 1.3, 4, 3); q.strands(32.5, 38, 7, 10, lts, 1.5, 2.9, 4, 2.4);
    q.strands(37.5, 47, 10.5, 8, fs, 0.4, 1.4, 3, 2.2);
    // the thighs' front edges, so the legs stand apart from the body
    q.ln([25, 50.4, 27, 47, 30.6, 45.8, 34.4, 46.8], 1, '#565e6c'); q.ln([40.4, 49.6, 42.8, 47.2, 46.4, 47.4], 1, '#565e6c');
    q.glow(23.5, 19.5, 2.4, '#9affb0'); q.glow(37, 18.5, 2.4, '#9affb0');
    // bark knots, leaf veins on the mantle
    q.e(52.4, 40, 1.6, 1.2, bkd); q.e(52.4, 40, 0.7, 0.5, bl); q.e(14.6, 56, 1, 1.4, bkd);
    for (let i = 0; i < 9; i++) { const a = (0.02 + i * 0.12) * Math.PI, x = 32 + Math.cos(a) * 18, y = 26 + Math.sin(a) * 10.5; q.ln([x - Math.cos(a) * 3.2, y - Math.sin(a) * 3.2, x + Math.cos(a) * 3.2, y + Math.sin(a) * 3.2], 1, i & 1 ? ld : lv); }
    // claws curled round the staff, and on the feet
    q.claws([[12.6, 38.6, 2.2, 1.3], [12.6, 40.6, 2.0, 1.3]], cl);
    q.claws([[21.6, 59, 2.8, 1.4], [22.6, 60.8, 2.5, 1.4], [41, 59, 2.8, 1.3]], cl);
  }, 0.94);

  /* ---------------- Frillit, Cindrill, Pyrofrill ---------------- */
  const FR = { sk: '#d47a3c', sd: '#985028', be: '#f6d8a0', bd: '#6e3420', f1: '#ffd040', f2: '#f6802c', f3: '#d63a2e', rib: '#8a1e22', mo: '#ffb46a', cl: '#f6ecd8', em: '#fff2a0' };
  redrawStage('frillit', p => {
    const { sk, sd, be, bd, f1, f2, f3, rib, mo } = FR;
    // long thin tail curling up at the tip
    taper(p, [40, 50, 48, 54.5, 55, 55.5, 60, 52.5, 62, 47], 6, 1, sk);
    // far legs
    p.ln([44, 53, 47, 58], 2.4, sd); p.e(48.5, 59.6, 3, 1.3, sd);
    p.ln([30.5, 47, 31.5, 57], 2.2, sd); p.e(30.5, 58.8, 2.6, 1.2, sd);
    // body with its chest pushed up, and a row of little spines down the back
    p.b(37, 49, 11, 6.5, sk, 0.35); p.e(35, 52.6, 8, 2.6, be, 0.35);
    for (let i = 0; i < 5; i++) { const x = 32 + i * 3.6, y = 42.6 + i * 1.3; p.p([x - 1.3, y + 1, x + 0.6, y - 1.8, x + 1.4, y + 1], bd); }
    // near legs: a long-toed hind foot and a straight front leg
    p.b(43, 52, 5, 4.5, sk); p.ln([42, 55, 40, 59], 2.6, sk); p.p([41.5, 58.4, 34, 60.4, 41.5, 61.2], sk);
    p.ln([28, 46, 25, 58], 3, sk); p.p([26.4, 57, 19.5, 59.6, 26.4, 60.6], sk);
    // the frill opened round its neck, and the neck rising from the chest into it
    frill(p, 28, 32, 10.5, 13.5, 9, [f1, f2, f3], sk, rib, 0.2);
    taper(p, [31, 45, 28.5, 38.5, 26.5, 32], 7.5, 6, sk);
    // head: a rounded crown, a short snout and a gaping mouth, as frill-necks do to look scary
    p.b(23, 28.5, 6.5, 5.5, sk, -0.2); p.e(15.5, 31, 5.5, 3.4, sk, -0.15);
    p.p([10.6, 32, 20, 32.6, 12.4, 34.6], mo);
    p.ln([17, 25.6, 24, 25.4], 1.2, sd);
    p.eye(21, 28.2, 2.4);
  }, q => {
    const { sd, bd, em, cl } = FR;
    q.eye(21, 28.2, 2.6, '#e8a030');
    q.scales(37, 49, 9, 5, 16, '#e8995a', sd); q.scales(23, 28.5, 5, 4, 5, '#e8995a', sd);
    for (const [x, y] of [[46, 54.6], [51, 56], [55.5, 55.5], [59, 53]]) q.ln([x, y - 1.6, x + 0.6, y + 1.4], 1, bd);
    q.px(11.2, 30.4, '#5a3020');
    for (const [x, y] of [[13, 19], [39, 18], [40, 40]]) q.px(x, y, em);
    q.claws([[19.6, 59.6, 2.8, 1.3], [34, 60.4, 2.8, 1.3]], cl);
  });

  redrawStage('cindrill', p => {
    const { sk, sd, be, bd, f1, f2, f3, rib, mo, em } = FR;
    // whip tail held out for balance
    taper(p, [44, 49, 51, 51.5, 57, 50, 61, 45.5, 62.5, 39], 6.5, 1, sk);
    // the far leg pushing off behind
    p.b(45, 49.5, 5, 5, sd); p.ln([46.5, 52.5, 50.5, 57.5], 2.8, sd); p.p([48.6, 57, 56, 59.6, 49.4, 60.6], sd);
    // the frill, flared wide, embers spilling off the tips
    frill(p, 29, 26, 12.5, 15.5, 10, [f1, f2, f3], sk, rib, 0.35);
    // the far arm reaching forward under the frill
    p.ln([34, 39, 28.4, 43, 23.8, 41.4], 2.6, sd); p.e(22.6, 41.2, 1.9, 1.5, sd, -0.3);
    // body leaning into a sprint, back spines
    p.b(37, 41, 8.5, 12.5, sk, -0.6); p.e(34, 43.4, 4.6, 9.5, be, -0.6);
    for (let i = 0; i < 5; i++) { const x = 39.6 + i * 2.1, y = 30.2 + i * 3.1; p.p([x - 1.2, y + 1.4, x + 1.8, y - 1.2, x + 1.6, y + 2.2], bd); }
    // near leg striding forward
    p.b(39, 49.5, 6, 6, sk); p.ln([37, 53, 31, 57.5], 3, sk); p.p([32.4, 56.4, 23.5, 59.6, 32, 61], sk);
    // the near arm pumping forward, claws out
    p.ln([35, 41.5, 30.4, 47.6, 25.6, 47.4], 3, sk); p.e(24.2, 47.2, 2.2, 1.7, sk, -0.2);
    // the neck reaching forward out of the frill
    taper(p, [32, 34, 28, 28.5, 25, 24.5], 8, 6.5, sk);
    // head out front, jaws open
    p.b(21, 23.5, 7.5, 6, sk, -0.15); p.e(12.5, 26, 6.5, 3.8, sk, -0.1);
    p.p([6.6, 26.8, 18, 27.6, 8.8, 30.4], mo);
    p.ln([14.5, 20, 23, 19.6], 1.3, sd);
    p.eye(18.5, 22.6, 2.5);
    for (const [x, y, r] of [[8, 11, 1.8], [44, 9, 1.6], [47.5, 22, 1.4], [5, 18, 1.2]]) p.star(x, y, r, em);
  }, q => {
    const { sd, bd, em, cl } = FR;
    q.eye(18.5, 22.6, 2.7, '#e8a030', true);
    q.scales(37, 41, 6, 10, 18, '#e8995a', sd); q.scales(21, 23.5, 6, 4.5, 6, '#e8995a', sd);
    for (const [x, y] of [[49, 51.5], [54, 51.4], [58.5, 48.4], [61.4, 43.6]]) q.ln([x - 0.8, y - 1.8, x + 0.8, y + 1.8], 1, bd);
    q.px(7.6, 25, '#5a3020');
    q.claws([[23.2, 59.4, 2.8, 1.5], [26.4, 60.4, 2.5, 1.5]], cl);
    // claws on both hands, and an underside line so the near arm stands off the body
    q.claws([[21, 40.6, 2.9, 1.8], [21.2, 42.4, 2.6, 1.6], [22.4, 46.4, 2.9, 2], [22.6, 48.4, 2.6, 1.8]], cl);
    q.ln([33.6, 44, 30.6, 49, 26, 49.2], 1, sd);
  });

  /* Pyrofrill: crouched low in a lunge on scorched earth, roaring with its jaws wide, its frill a blazing
     corona round its head, a charcoal ridge down its back cracked with ember light, its tail raised like a
     whip, and flames licking up off the claws it has dug into the ground */
  redrawStage('pyrofrill', p => {
    const sk = '#b4502a', leg = '#9a4424', sd = '#742c18', be = '#f8d08a', bd = '#4e1c10', ch = '#3a2622', ash = '#4e3430',
      f1 = '#ffdc50', f2 = '#ff8a2a', f3 = '#e0342a', rib = '#7a141e', mo = '#8a2020', iv = '#f4ead8', em = '#ffa030';
    // scorched ground round its feet, cracked and glowing
    p.e(34, 61, 28, 3.2, ash); p.ln([8, 61.4, 15, 60.6, 21, 61.6], 1, em); p.ln([42, 60.6, 50, 61.6, 58, 61], 1, em);
    // the tail raised behind it like a whip, with charcoal spikes red-hot at the tips
    taper(p, [45, 44, 53, 43, 58.5, 38, 61, 30.5, 60, 23], 7.5, 1.4, sk);
    for (const [x, y, a] of [[52, 40.4, -1.4], [57, 36.6, -0.9], [59.4, 30, -0.3]]) {
      const ca = Math.cos(a), sa = Math.sin(a);
      p.p([x - sa * 1.6, y + ca * 1.6, x + ca * 3, y + sa * 3, x + sa * 1.6, y - ca * 1.6], ch); p.ci(x + ca * 2.2, y + sa * 2.2, 0.6, em);
    }
    // the far legs, crouched
    p.b(48, 50, 5, 5, sd); p.ln([49, 53, 52, 58.5], 3.4, sd); p.p([50, 57.4, 57, 60.6, 50.6, 61.6], sd);
    p.ln([31, 46, 29, 53, 27.5, 58.5], 3.4, sd); p.p([28.6, 57.4, 22, 60.4, 28.4, 61.4], sd);
    // the body crouched low, hips higher than the shoulders, with a pale belly
    p.b(37, 45, 13, 8, sk, -0.18); p.e(35.4, 49.8, 10, 3, be, -0.18);
    // a charcoal ridge down its back, cracked with ember light
    taper(p, [27, 38.6, 34, 36.8, 40, 35.6, 46, 35, 51, 37], 3.6, 2.4, ch);
    for (const [x, y] of [[31, 37.6], [37, 36.2], [43, 35.2], [48.6, 35.6]]) p.ci(x, y, 0.9, em);
    // the near hind leg, coiled to spring
    p.b(43, 51, 6.5, 6, leg); p.ln([42, 55, 40, 58.6], 3.8, leg); p.p([41.4, 57.6, 32.6, 60.4, 41, 61.8], leg);
    // a blazing corona of a frill round its head, the neck thrust out of it
    frill(p, 23, 32, 19.5, 21, 12, [f1, f2, f3], sk, rib, 0.25);
    taper(p, [30, 42, 25, 38.6, 20, 35.6], 9, 7, sk);
    // the near front leg planted, claws dug into the ground with flames licking up off them
    p.ln([26, 43, 21, 51, 17.5, 57.5], 4.6, sk);
    p.b(16.5, 58, 3.4, 2.6, sk);
    const claws = [[14.4, 57, 9.4, 56.6, 8.6, 58.4], [14, 59, 8.6, 60.4, 8.8, 61.8], [17.6, 59.6, 14, 62.2, 15.4, 62.6]];
    for (const [, , tx, ty] of claws) { p.wisp(tx + 0.4, ty - 1, 6, -1.75, f2); p.wisp(tx + 0.4, ty - 1.2, 3.6, -1.75, f1); }
    for (const [bx, by, tx, ty, hx, hy] of claws) p.p([bx, by - 1.4, tx, ty, hx, hy, bx, by + 1.4], iv);
    // the head thrust forward, charcoal horns swept back, roaring with its jaws wide
    p.p([21, 29, 28, 24.4, 23.4, 31], ch); p.p([19, 28.4, 24.4, 21.8, 21.8, 29.6], ch);
    p.b(18, 33, 7, 6, sk, -0.25);
    p.e(10.5, 31, 6.5, 2.8, sk, -0.35); p.e(11.2, 37.6, 6, 2.4, sk, 0.32);
    p.p([5, 32.4, 16.6, 34.4, 6, 37.2], mo);
    for (const [x, y] of [[7, 32.6], [10.4, 33.2], [13.6, 33.8]]) p.r(x, y, 1, 1.4, iv);
    for (const [x, y] of [[8, 35.8], [11.6, 35.6]]) p.r(x, y, 1, 1.2, iv);
    p.ln([12.6, 28.4, 20.4, 27.2], 1.6, bd);
    p.glowEye(17, 30.6, 2.4, '#fff0a0');
  }, q => {
    q.scales(37, 45, 10, 5, 16, '#e48650', '#86381c'); q.scales(18, 33, 5, 4, 5, '#e48650', '#86381c');
    for (let x = 28; x <= 44; x += 3.6) q.ln([x, 48.6 - (x - 36) * 0.18, x + 0.6, 51.4 - (x - 36) * 0.18], 1, '#d8b070');
    // the hind thigh's front edge, so the leg stands apart from the body
    q.ln([37.4, 52, 38.6, 48, 42, 45.8, 46, 46], 1, '#5e2414');
    q.px(5.4, 30.6, '#4a1a10');
    q.claws([[33, 60.6, 2.9, 1.4], [35.6, 61.4, 2.6, 1.4], [22.6, 60.4, 2.9, 1.2]], '#f6ecd8');
  }, 0.96);

  /* ---------------- Platypup, Plashbill ---------------- */
  const PL = { fu: '#8c5a38', fd: '#64402a', fs: '#704628', be: '#dcb48a', bes: '#c09a72', bi: '#566a8c', bh: '#90a6c8', nd: '#262a34', ft: '#5a6070', fts: '#444a56',
    wa: '#5ab8ec', wl: '#c4ecff', se: '#8af8ff', sp: '#c890f0', tail: '#523420' };
  redrawStage('platypup', p => {
    const { fu, fd, be, bi, bh, nd, ft, wa, wl, se, sp } = PL;
    // the flat paddle tail on the ground behind it
    p.b(50, 57, 11, 4.6, fd, 0.08);
    // sitting up: round body, pale tummy, the far paw raised
    p.b(36, 46, 11.5, 12, fu); p.e(33, 49.5, 7, 8, be);
    p.b(44.5, 38.5, 3.4, 4, fd); p.e(46, 35.4, 3, 2, ft, 0.3);
    // webbed hind feet out in front, with little venom spurs
    p.e(26, 59.4, 5.5, 2.4, ft); p.e(41, 60, 5.5, 2.4, ft);
    p.p([30, 57.4, 32.4, 54.6, 31.6, 58.4], sp); p.p([45, 58, 47.4, 55.2, 46.6, 59], sp);
    // a curl of water riding on its head
    p.p([26, 18.5, 28.5, 13, 33.5, 9.5, 39, 10.5, 41.5, 15, 38.2, 13.6, 35, 13.8, 32.6, 17.5], wa);
    p.p([28.6, 16.4, 30.8, 13, 34.6, 11.2, 37.8, 11.8, 35, 12.4, 32.2, 15], wl);
    // big round head
    p.b(31, 28, 12.5, 11, fu);
    // the wide soft bill with glowing sense-spots
    p.e(15, 32, 8.5, 4.4, bi, 0.12); p.e(14, 30.5, 7, 2, bh, 0.12);
    p.r(8, 30, 1, 1, nd); p.r(10.6, 29.6, 1, 1, nd);
    for (const [x, y] of [[9, 33.4], [12.6, 34], [16.4, 34.2]]) p.ci(x, y, 0.8, se);
    p.eye(26, 26, 2.4);
    // the near paw up, ready to go
    p.b(23, 42, 3.6, 4.2, fu); p.e(20.6, 39.4, 3.2, 2.2, ft, -0.3);
    // bubbles
    p.ci(6.5, 24, 1.8, wa); p.ci(9.5, 19, 1.2, wa); p.ci(4.5, 17.5, 0.8, wl);
  }, q => {
    const { fu, fs, bes, fts, tail, wl } = PL;
    // cross-hatched tail, fur tufts and strands
    for (let k = -3; k <= 3; k++) q.ln([50 + k * 3 - 1.5, 54.4, 50 + k * 3 + 1.5, 59.6], 1, tail);
    q.tufts(31, 28, 12.5, 11, fu, -2.4, -0.9, 4, 2); q.tufts(31, 28, 12.5, 11, fu, -0.4, 0.4, 2, 2);
    q.tufts(36, 46, 11.5, 12, fu, -0.5, 0.6, 3, 1.8); q.strands(36, 46, 11.5, 12, fs, -0.2, 1.1, 5, 2.6);
    q.strands(33, 49.5, 7, 8, bes, 1.6, 2.9, 3, 2);
    q.eye(26, 26, 2.6, '#3a2418');
    q.ln([7.6, 34.6, 19.4, 35.6], 1, '#262a34');
    for (const x of [22, 24.6, 27.2]) q.ln([x, 58, x - 1, 61], 1, fts);
    for (const x of [37, 39.6, 42.2]) q.ln([x, 58.6, x - 1, 61.6], 1, fts);
    for (const [x, y] of [[33, 12], [7, 23]]) q.px(x, y, '#ffffff');
    q.px(39.6, 12.6, wl);
  });

  redrawStage('plashbill', p => {
    const { fu, fd, be, bi, bh, nd, ft, wa, wl, se, sp } = PL;
    // tail lifted behind, far legs
    p.b(54, 46.5, 10, 5.5, fd, 0.35);
    p.e(47.5, 58.6, 4.6, 2.2, fd); p.e(27.5, 58.6, 4.4, 2.2, fd);
    // the crest of water riding along its back, breaking at the top
    p.p([21, 39, 24, 30, 30, 23.5, 37.5, 20, 45, 20.5, 51, 24.5, 53, 30, 49.4, 27.4, 45.4, 26.4, 42.6, 29.6, 45.4, 34.4, 49, 39], wa);
    p.p([25, 33, 30, 26, 37, 22.4, 44.4, 22.6, 49.6, 25.6, 45.6, 24.8, 40, 25.4, 34, 28.4, 28.4, 34], wl);
    // long body and pale underside, glowing sense-spots down the side
    p.b(36, 46, 17, 10.5, fu, 0.05); p.e(33, 52.5, 13, 3.6, be, 0.05);
    for (const [x, y] of [[29, 45], [34, 46.6], [39, 47.4], [44, 47.2], [31.6, 41.6], [41.4, 43]]) p.ci(x, y, 0.85, se);
    // near legs with webbed feet; a venom spur on the hind ankle
    p.ln([24, 51, 21, 57], 3.4, fu); p.e(18.4, 58.4, 4.6, 2.2, ft, -0.1);
    p.ln([45, 52, 44, 57], 3.6, fu); p.e(41, 59, 5, 2.3, ft);
    p.p([46, 56.4, 50.4, 52.6, 48, 57.6], sp);
    // head and wide bill
    p.b(18, 39, 10, 8.5, fu);
    p.e(5.5, 43, 7.5, 4, bi, 0.25); p.e(4.6, 41.4, 6, 1.8, bh, 0.25);
    p.r(1, 40, 1, 1, nd); p.r(3.4, 40.2, 1, 1, nd);
    for (const [x, y] of [[2.4, 44], [6, 45.2], [9.6, 46]]) p.ci(x, y, 0.8, se);
    p.eye(16, 36, 2.2);
    // droplets thrown off the crest
    for (const [x, y, r] of [[56, 21, 1.5], [59, 27, 1.1], [17, 25, 1.3], [12, 30, 0.9]]) p.ci(x, y, r, wa);
  }, q => {
    const { fu, fs, bes, fts, tail, wl } = PL;
    for (let k = -2; k <= 2; k++) { const x = 54 + k * 3.4, y = 46.5 + k * 1.2; q.ln([x - 1, y - 3.6, x + 1, y + 3.6], 1, tail); }
    q.tufts(36, 46, 17, 10.5, fu, 0.3, 1.2, 4, 1.8); q.strands(36, 46, 17, 10.5, fs, 0.2, 1.2, 6, 2.8);
    q.tufts(18, 39, 10, 8.5, fu, -2.6, -1.2, 3, 1.8);
    q.strands(33, 52.5, 13, 3.6, bes, 1.2, 2.2, 3, 1.6);
    q.eye(16, 36, 2.4, '#3a2418');
    q.ln([12, 34, 19, 33.4], 1, fs);
    q.ln([0.4, 45.4, 11.4, 47.6], 1, '#262a34');
    for (const x of [15, 17.4]) q.ln([x, 58, x - 1, 60.6], 1, fts);
    for (const x of [38, 40.4, 42.8]) q.ln([x, 58.6, x - 1, 61.2], 1, fts);
    for (const [x, y] of [[38, 21.4], [47, 23], [27, 30]]) q.px(x, y, '#ffffff');
  });

  /* Torrentypus: a river knight standing tall on its paddle tail in a pool of its own river, a mane of
     water streaming from its crown down its back, sense-spots glowing along its broad bill, venom spurs
     on both heels, and a ball of river water spinning above one webbed hand */
  redrawStage('torrentypus', p => {
    const { fd, be, bi, bh, nd, ft, wa, wl, se, sp } = PL;
    const fur = '#7c4c30', leg = '#6a3e26', tl = '#2e8a86', wd = '#2c7cc4', spl = '#f0c8ff';
    // a pool of river water round its feet
    p.e(34, 61, 27, 3.2, wa); p.ln([10, 61.2, 22, 60.2, 34, 60, 46, 60.2, 58, 61.2], 1, wl);
    // the broad paddle tail laid flat behind it
    p.b(53, 55.5, 10, 5, fd, -0.25);
    // the mane of river water, streaming from its crown down its back, breaking in a curl at the top
    p.p([27, 14, 31, 7, 38, 3.5, 46, 3.5, 53, 8, 57, 16, 59, 26, 61, 37, 59, 46, 54.5, 50, 55, 42, 52.5, 33, 47.5, 26, 41.5, 21, 35, 18], wa);
    p.p([31, 12.4, 36, 7.4, 43.6, 6.4, 50, 10, 54, 17, 56, 27, 57.6, 37, 54.8, 31, 51.6, 22.6, 46.6, 15.6, 40.6, 11.8, 35, 12.4], wl);
    p.p([44, 4.4, 50, 1.4, 56, 2.6, 58.4, 7, 55.6, 6.4, 52.6, 5, 49, 5.4], wd);
    // the far leg set back, the far arm
    p.b(44, 52, 5, 5, leg); p.ln([45, 54, 47, 58], 3.4, leg); p.e(49, 59.8, 5.5, 2.2, ft);
    p.ln([40, 29, 45, 36, 44, 43], 3.8, fd); p.e(43.4, 44.6, 2.6, 1.9, ft);
    // hips, then a broad chest with a pale front
    p.b(38, 48, 9.5, 8, fur);
    p.b(35, 35, 11.5, 12.5, fur); p.e(31, 39, 6.5, 10, be);
    // a teal stripe down its back, studded with glowing sense-spots
    taper(p, [33, 15, 41, 22, 45.5, 32, 46.5, 42, 45, 50], 3.6, 2.4, tl);
    for (const [x, y] of [[38.6, 19.6], [43, 26], [45.6, 33], [46.4, 40], [45.6, 47]]) p.ci(x, y, 0.95, se);
    // the near leg striding forward on a big webbed foot
    p.b(30, 51.5, 6, 6, leg); p.ln([28.5, 54, 26, 58], 3.8, leg); p.e(22.5, 59.8, 7, 2.6, ft);
    // venom spurs jutting back from both heels, glowing and dripping
    p.p([27, 56.2, 38.6, 51.8, 36.8, 55.4, 28.6, 59.2], sp); p.p([28.6, 56.8, 37, 53, 30, 58.2], spl);
    p.p([46.6, 56, 57.6, 51.6, 55.8, 55.2, 47.8, 58.8], sp); p.p([48, 56.6, 56, 52.8, 49.4, 57.8], spl);
    p.ci(37.4, 57.6, 0.9, sp); p.ci(37.8, 60, 0.7, sp); p.ci(56.4, 57.4, 0.8, sp);
    // a big head and the broad bill, sense-spots glowing in two rows along it
    p.b(27, 19, 9.5, 8.5, fur);
    p.e(12.5, 22.5, 10, 4.8, bi, 0.12); p.e(11.5, 20.8, 8.5, 2.1, bh, 0.12);
    p.r(4, 19.6, 1, 1, nd); p.r(6.6, 19.4, 1, 1, nd);
    for (const [x, y] of [[4.8, 23.4], [8.6, 24.2], [12.4, 24.8], [16.2, 25.2], [10.4, 22.2], [14.4, 22.8], [18.2, 23.2]]) p.ci(x, y, 0.75, se);
    p.ln([21, 13.6, 28.5, 14.2], 1.4, fd);
    p.glowEye(25, 16.8, 2.3, se);
    // the near arm held out, a ball of river water spinning above its webbed claws
    p.ln([30, 29, 25, 36, 19, 37], 4.4, fur); p.e(16.5, 36.6, 3.8, 2.4, ft, -0.15);
    p.ci(10.5, 32.6, 4.8, wa); p.ln([7.4, 31.2, 10, 29.2, 13.6, 30.2, 14.2, 34, 11.6, 36, 9, 34.6], 1.2, wl); p.ci(8.2, 30, 1, '#ffffff');
    for (const [x, y, r] of [[5, 38, 1], [17, 30, 0.8], [4.4, 31.4, 0.8]]) p.ci(x, y, r, wa);
  }, q => {
    const { fs, bes, fts, tail, wl } = PL;
    const fur = '#7c4c30';
    for (let k = -2; k <= 2; k++) { const x = 53 + k * 3.4, y = 55.5 - k * 0.85; q.ln([x - 1.2, y - 3, x + 1.2, y + 3], 1, tail); }
    q.tufts(35, 35, 11.5, 12.5, fur, 2.6, 3.4, 2, 1.8); q.strands(35, 35, 11.5, 12.5, fs, 0.2, 1.3, 4, 2.6);
    q.strands(31, 39, 6.5, 10, bes, 1.6, 2.9, 4, 2.2);
    q.strands(38, 48, 9.5, 8, fs, 0.4, 1.4, 3, 2.2);
    // the thighs' front edges, so the legs stand apart from the body
    q.ln([24.6, 50, 26.6, 46.8, 30, 45.6, 33.6, 46.6], 1, '#4a2a18'); q.ln([39.4, 49.6, 42, 47.2, 45.6, 47.4], 1, '#4a2a18');
    q.tufts(27, 19, 9.5, 8.5, fur, -2.6, -1.4, 3, 1.8);
    q.glow(25, 16.8, 2.4, '#8af8ff');
    q.ln([3, 26, 21.6, 27.8], 1, '#262a34');
    for (const x of [18, 20.6, 23.2]) q.ln([x, 58.6, x - 1, 61.6], 1, fts);
    for (const x of [46.6, 49.2, 51.8]) q.ln([x, 58.8, x - 1, 61.4], 1, fts);
    q.claws([[16, 59, 2.8, 1.4], [18.6, 60.6, 2.6, 1.4], [13.4, 35.6, 3.3, 1.3], [13.4, 37.8, 2.8, 1.3]], '#f2ead8');
    // foam on the mane
    for (const [x, y] of [[33, 9], [40, 5.6], [52, 9], [57.4, 20], [59.6, 32], [58.4, 42]]) q.px(x, y, '#ffffff');
    q.px(47, 4, wl);
  });
})();

