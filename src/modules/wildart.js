'use strict';
/* =========================================================
   WILDBOUND — wildart.js
   The Wildling art revamp, batch 1: the first-route lines brought up to the level of the starters
   and Thylarion. Each redrawn stage gets something to stand on (grass, a branch, a lily pad, a rock,
   the beach), a signature detail that tells you what it is and what it grows into, and a pose with
   some life in it.
     Quokkit    grinning on a tuft of grass with a quandong held in both paws
     Swooplet   a fluffy fledgling on a branch, one wing up as it practises a swoop
     Kookit     laughing on a branch with its tail cocked
     Larvel     inching along a citrus leaf, orange horns out, a cream saddle and blue spots
     Chrysalim  hanging from its twig, the blue wings showing through, humming in its sleep
     Toxoad     sat in a puddle, poison oozing from its glands, a fly buzzing past
     Fronglet   on a lily pad, throat puffed for a croak, a fern sprout on its back
     Nymphlet   climbing a reed out of the water, its hinged jaw snapping out
     Squirmlet  rearing out of its burrow, the rest of it looping out of the mound behind
     Skinklet   basking on a warm rock with its fat blue tongue out
     Turtleaf   scrambling down the beach towards the first wave
     Redbit     in its messy web under a twig
   WK is the shared kit (also used by the later batches): ground props and path helpers.
   Loaded after apexart.js (uses redrawStage from finals.js).
   ========================================================= */
const WK = (() => {
  // a tapering stroke along a path, w0 and w1 the widths at each end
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
  // a point part-way along a path (k from 0 to 1 by length), with the unit normal there
  const along = (pts, k) => {
    const seg = []; let tot = 0;
    for (let i = 0; i < pts.length / 2 - 1; i++) { const d = Math.hypot(pts[i * 2 + 2] - pts[i * 2], pts[i * 2 + 3] - pts[i * 2 + 1]); seg.push(d); tot += d; }
    let t = k * tot, i = 0; while (i < seg.length - 1 && t > seg[i]) { t -= seg[i]; i++; }
    const d = seg[i] || 1, f = t / d, dx = (pts[i * 2 + 2] - pts[i * 2]) / d, dy = (pts[i * 2 + 3] - pts[i * 2 + 1]) / d;
    return [pts[i * 2] + dx * d * f, pts[i * 2 + 1] + dy * d * f, -dy, dx];
  };
  // short lines across a tapering body (worm segments, tail bands)
  const rings = (p, pts, w0, w1, n, c, k0 = 0.1, k1 = 0.9, lw = 1, inset = 0.84) => {
    for (let i = 0; i < n; i++) {
      const k = k0 + (k1 - k0) * i / Math.max(1, n - 1), [x, y, nx, ny] = along(pts, k), w = (w0 + (w1 - w0) * k) / 2 * inset;
      p.ln([x - nx * w, y - ny * w, x + nx * w, y + ny * w], lw, c);
    }
  };
  /* ---- something underfoot: cx is the middle, y the ground line, w the half-width ---- */
  const grass = (p, cx, y, w, g = ['#6aa84e', '#447a36', '#9ad070']) => {
    p.e(cx, y + 1.6, w, 2.3, g[1]); p.e(cx - w * 0.15, y + 1.1, w * 0.7, 1.1, g[0]);
    const n = Math.max(3, Math.round(w / 2.6));
    for (let i = 0; i < n; i++) {
      const x = cx - w * 0.9 + (i + 0.5) * w * 1.8 / n, h = 2.4 + ((i * 7 + 3) % 5) * 0.6, lean = (i & 1 ? 1 : -1) * 1.2;
      p.p([x - 1, y + 2.4, x + lean, y + 2.4 - h, x + 1, y + 2.4], i % 3 === 1 ? g[2] : g[0]);
    }
  };
  const puddle = (p, cx, y, w, c = ['#5ab8ec', '#c4ecff']) => {
    p.e(cx, y + 1.4, w, 2.4, c[0]);
    p.ln([cx - w * 0.8, y + 1.2, cx - w * 0.4, y + 0.7], 1, c[1]); p.ln([cx + w * 0.35, y + 2.3, cx + w * 0.75, y + 1.9], 1, c[1]);
  };
  const sand = (p, cx, y, w, c = ['#e6c890', '#c8a468', '#f6e2b4']) => {
    p.e(cx, y + 1.6, w, 2.4, c[0]);
    p.ln([cx - w * 0.7, y + 1.4, cx - w * 0.2, y + 0.9, cx + w * 0.2, y + 1.4], 1, c[2]);
    for (const [k, r] of [[-0.55, 1], [0.45, 1.2], [0.78, 0.8]]) p.e(cx + w * k, y + 2.2, r * 1.3, r * 0.8, c[1]);
  };
  const stones = (p, cx, y, w, c = ['#a8a294', '#767064', '#d2ccbc']) => {
    p.e(cx, y + 2, w, 2.2, c[1]);
    p.e(cx - w * 0.38, y + 0.8, w * 0.55, 2.6, c[0]); p.e(cx + w * 0.42, y + 1.2, w * 0.5, 2.2, c[0]);
    p.e(cx - w * 0.5, y - 0.6, w * 0.26, 0.7, c[2]); p.e(cx + w * 0.32, y - 0.1, w * 0.22, 0.6, c[2]);
  };
  // bare earth with a couple of fallen gum leaves and a twig
  const litter = (p, cx, y, w) => {
    p.e(cx, y + 1.6, w, 2.3, '#8a6a48');
    p.ln([cx - w * 0.92, y + 2.2, cx - w * 0.3, y + 1.3], 1.1, '#5e4430');
    for (const [k, a, c] of [[-0.62, 0.3, '#c89a48'], [0.12, -0.25, '#8aa850'], [0.66, 0.4, '#b06a3a']]) p.e(cx + w * k, y + 1.5, 3.2, 1.1, c, a);
  };
  // a branch to perch on, with a leafy twig turning up at the far end
  const branch = (p, x0, y0, x1, y1, c = ['#7a5434', '#a8805a'], lf = ['#6aa04a', '#47803a']) => {
    p.ln([x1 - 6, y1 - 0.4, x1 - 2, y1 - 7, x1 - 1, y1 - 11], 1.4, c[0]);
    p.e(x1 - 4.4, y1 - 9.6, 1.3, 3.4, lf[0], -0.5); p.e(x1 + 0.6, y1 - 12, 1.3, 3.2, lf[1], 0.35); p.e(x1 + 1.2, y1 - 6.6, 1.2, 3, lf[0], 0.9);
    p.ln([x0, y0, x1, y1], 3.4, c[0]); p.ln([x0, y0 - 1.1, x1, y1 - 1.1], 1, c[1]);
  };
  // a teardrop (rain, poison, water)
  const drop = (p, x, y, r, c) => { p.ci(x, y, r, c); p.p([x - r * 0.92, y - r * 0.3, x, y - r * 2.6, x + r * 0.92, y - r * 0.3], c); };
  // dress a stage that keeps its drawing: under is painted first (something to stand on), over last,
  // hd adds 80px detail; both in the design's 64 units. Works on top of redrawn stages too.
  const dress = (sp, under, over, hd, fit) => {
    const S = SPECIES[sp]; if (!S) return;
    const [fam, st] = S.art, oldA = ART[fam], oldH = ART_HD[fam];
    let inner = false;
    ART[fam] = (p, s) => { if (s !== st || inner) return oldA(p, s); if (under) under(p); oldA(p, s); if (over) over(p); };
    if (oldH) ART_HD[fam] = (p, s) => {
      if (s !== st) return oldH(p, s);
      if (under) hdBase(p, () => under(p));
      inner = true; try { oldH(p, s); } finally { inner = false; }
      if (over) hdBase(p, () => over(p));
      if (hd) hd(at64(p));
    };
    if (fit) ART_FIT[sp] = fit;
  };
  return { taper, along, rings, grass, puddle, sand, stones, litter, branch, drop, dress };
})();

(() => {
  const { taper, rings, grass, puddle, sand, stones, litter, branch, drop, dress } = WK;

  /* ---------------- Quokkit ---------------- */
  redrawStage('quokkit', p => {
    const fu = '#a98260', fd = '#7a5a40', lt = '#dcc0a0', no = '#2a2020', inn = '#c8957a', sm = '#5a3424', ck = '#e8a090';
    grass(p, 34, 59, 21);
    // the short tail tucked round behind, the feet
    taper(p, [42, 54, 49, 57, 55, 56.6], 5, 2.4, fd);
    p.e(27, 59, 4.5, 2, fd); p.e(39, 59, 4.5, 2, fd);
    // round body and pale tummy
    p.b(34, 48, 11, 11, fu); p.e(32, 50, 6, 8, lt);
    // little round ears, pink inside
    p.b(23, 21, 4, 5, fu); p.e(23, 22, 2, 3, inn); p.b(37, 20, 4, 5, fu); p.e(37, 21, 2, 3, inn);
    // the head: pale muzzle, rosy cheek, button nose and that famous grin
    p.b(30, 32, 11, 10, fu); p.e(23, 36, 6, 4.5, lt);
    p.e(33.5, 36.4, 2.6, 1.6, ck);
    p.e(18, 34, 2, 1.6, no);
    p.p([18.4, 37.2, 26.6, 37.4, 23.4, 41], sm); p.r(19.6, 37.4, 5.4, 1, '#ffffff'); p.e(22.6, 39.8, 1.8, 0.8, '#d86a6a');
    p.eye(25, 30, 1.9); p.eye(34, 30, 1.9);
    // a ripe quandong held up in both paws
    p.ln([28.6, 41.4, 30.4, 39.4], 0.9, '#4a7a2a'); p.e(32.2, 39.2, 2, 0.9, '#6aa040', -0.4);
    p.ci(28, 44.5, 3.1, '#d8384a'); p.ci(27, 43.4, 1, '#ff9a9a');
    p.e(24.2, 46.2, 2.7, 2.1, fu); p.e(31.8, 46.6, 2.7, 2.1, fu);
  }, q => {
    const fu = '#a98260', fd = '#7a5a40', bl = '#c4a888', cl = '#ecdcc4', ir = '#4a2e1e';
    q.tufts(30, 32, 11, 10, fu, -2.5, -0.6, 5, 2.2); q.strands(30, 32, 11, 10, fd, -1.0, 0.6, 4, 2.4);
    q.tufts(34, 48, 11, 11, fu, -0.6, 0.5, 3, 2.2); q.strands(34, 48, 11, 11, fd, -0.4, 1.1, 4, 3);
    q.strands(32, 50, 6, 8, bl, 2.4, 3.9, 3, 2);
    q.ln([23.2, 20, 23.4, 24], 1, '#a8705c'); q.ln([37.2, 19, 37.4, 23], 1, '#a8705c');
    q.eye(25, 30, 1.9, ir); q.eye(34, 30, 1.9, ir);
    q.px(17.2, 33, '#6a5a58');
    q.claws([[21.8, 46.4, 2.7, 1.2], [29.4, 47.2, 2.7, 1.2]], cl);
    for (const x of [24, 26.5, 36, 38.5]) q.ln([x, 58.6, x, 60.4], 1, '#5e4430');
  });

  /* ---------------- Swooplet ---------------- */
  redrawStage('swooplet', p => {
    const bk = '#24242c', b2 = '#3a3a48', gy = '#686876', wh = '#f2f2f2', bkk = '#c6ccd4', tip = '#3a3a44', lg = '#4a4a54', fl = '#9a9aa8';
    branch(p, 4, 60.4, 60, 58.6);
    // the far wing flung up high as it practises a swoop, white bar on the shoulder
    p.p([40, 41, 44, 26, 51, 15, 58, 12, 57, 18, 60, 21, 53, 28, 55, 31, 47, 38, 45, 45], bk);
    p.p([44, 33, 48, 23, 53, 17, 51, 26], wh);
    // tail, tipped white underneath
    p.p([41, 46, 58, 51, 56, 56.5, 39, 52], bk); p.p([50, 51.4, 57.6, 52.2, 56.6, 55.6, 49.6, 53.6], wh);
    // legs gripping the branch
    p.ln([30, 52, 29.4, 58.6], 1.6, lg); p.ln([36, 52, 36.6, 58], 1.6, lg);
    // the body: a fluffy grey fledgling chest, black back
    p.b(34, 46, 12, 10, bk); p.e(29, 49.4, 7, 6, gy); p.e(46, 47, 3.5, 3, wh);
    // the near wing with its white shoulder bar
    p.e(39, 44, 9, 5.5, b2, -0.25); p.e(41, 41.6, 6, 2, wh, -0.25);
    // head, white nape and a tuft of baby down on top
    p.b(25, 33, 9, 8.5, bk); p.e(31, 29, 4, 6, wh, 0.3);
    p.e(23.6, 24.6, 1.3, 3, fl, -0.4); p.e(27.4, 24.2, 1.2, 2.8, fl, 0.35); p.e(20.8, 26.2, 1.1, 2.4, fl, -0.9);
    // the beak open in a warble
    p.p([17, 30.4, 6, 32.4, 17, 33.4], bkk); p.p([17, 34.2, 8, 35.4, 17, 37], bkk);
    p.p([9, 31.6, 6, 32.4, 9, 33.2], tip); p.e(14.6, 34, 2.4, 0.8, '#e07a8a');
    p.ci(21, 31, 1.7, '#c84a2a');
  }, q => {
    const b2 = '#3a3a48', fe = '#50506a', bm = '#8a90a0', gy = '#545462';
    q.eye(21, 31, 1.75, '#c84a2a');
    q.ln([36, 46.5, 44, 45], 1, fe); q.ln([38, 48, 46, 46.4], 1, fe);
    q.feathers(29, 49, 5, 4, gy); q.ln([45, 48.5, 56, 53], 1, b2);
    q.ln([46, 37, 54, 20], 1, fe); q.ln([49, 37, 57, 22], 1, fe);
    q.ln([30, 27, 32, 28.6], 1, '#cfd2da');
    q.ln([7.6, 33.6, 16, 33.4], 1, bm); q.px(15, 31.6, '#5a5e6a');
    q.claws([[27, 58.8, 2.8, 1.3], [34.4, 58.4, 2.8, 1.3]], '#2a2a30');
    q.ln([8, 59.4, 20, 59], 1, '#5e3e24'); q.ln([40, 58.8, 52, 58.4], 1, '#5e3e24');
  });

  /* ---------------- Kookit ---------------- */
  redrawStage('kookit', p => {
    const cr = '#f0e4c8', cd = '#d6c4a0', br = '#8a5a34', bd = '#5c3a22', bl = '#4c88d0', bll = '#8ac4f0', bu = '#3a302e', b2 = '#e8d8b4', ru = '#c8783a', lg = '#8a7a6a', ha = '#ffd860';
    branch(p, 6, 61, 60, 59.4);
    // the barred rufous tail cocked up behind
    p.p([42, 47, 56, 37, 61, 41, 47, 53], ru);
    for (const [x, y] of [[47, 44], [51, 41], [55, 38.6]]) p.ln([x, y, x + 3, y + 4], 1, bd);
    // legs on the branch
    p.ln([31, 54, 30.4, 59.4], 1.6, lg); p.ln([37, 54, 37.6, 59], 1.6, lg);
    // the body, the brown wing with its patch of blue
    p.b(35, 46, 12, 11, cr);
    p.b(40, 44, 9, 8, br, -0.2); p.e(37, 41, 4.4, 2.6, bl); p.e(36, 40.4, 2, 0.9, bll);
    p.r(40, 46, 1, 1, cr); p.r(43, 44, 1, 1, cr); p.r(42, 48, 1, 1, cr);
    // head thrown back mid-laugh, a fluffy crest, the dark eye stripe
    p.b(27, 30, 11, 10, cr); p.e(30, 23.5, 8, 4, cd, 0.2);
    p.p([25, 22, 27.6, 16, 30, 21.6], cd); p.p([29.6, 21.4, 34, 17, 34.6, 22.4], cd);
    p.p([21, 29, 37, 26, 38, 30, 21, 32], bd);
    // the big beak wide open
    p.p([19, 28.6, 4, 25.6, 5.4, 28.6, 19, 32.6], bu);
    p.p([19, 33.6, 6, 36.4, 8, 38.4, 19, 37], b2);
    p.p([18, 32.2, 7, 31.6, 7.6, 34.6, 18, 34.6], '#e08a6a');
    p.eye(24, 29.6, 1.7);
    // the laugh bursting out
    p.ln([9, 22, 6.4, 18.4], 1.1, ha); p.ln([13.4, 21, 13, 16.4], 1.1, ha); p.ln([4.6, 25, 1.2, 23], 1.1, ha);
  }, q => {
    const cd = '#d6c4a0', bd = '#5c3a22', st = '#b8a47e', hl = '#5c504c', cw = '#4a4038';
    q.eye(24, 29.6, 1.7, '#3a2418');
    q.tufts(30, 23.5, 8, 4, cd, -2.8, -0.4, 4, 2, 1.3);
    for (const x of [25, 29, 33]) q.ln([x, 22.4, x + 1, 24.6], 1, st);
    q.feathers(41, 46, 6, 4.5, bd); q.ln([34.5, 40.2, 38, 39.6], 1, '#a8d4f8');
    q.feathers(30, 49, 4, 4, cd);
    q.ln([5.4, 26.6, 16, 28.4], 1, hl); q.px(16, 29.6, '#1e1816');
    q.claws([[28, 59.6, 2.8, 1.3], [35.4, 59.2, 2.8, 1.3]], cw);
    q.ln([10, 60.4, 22, 60], 1, '#5e3e24'); q.ln([42, 59.6, 54, 59.2], 1, '#5e3e24');
  });

  /* ---------------- Larvel ---------------- */
  redrawStage('larvel', p => {
    const gr = '#8ad860', gd = '#5aa040', gl = '#b0ee80', sa = '#f4ecc8', bl = '#3a8af0', lf = '#3a7a3a', lv = '#6aa858', or = '#ff9a30';
    // the glossy citrus leaf it is munching its way along
    p.e(34, 59.4, 30, 4.2, lf, -0.03); p.ln([5, 60, 62, 58.4], 1, lv);
    for (const x of [16, 28, 40, 52]) p.ln([x, 59.6, x + 4, 56.6], 1, lv);
    // the segments, humped in the middle as it inches along, tail tip at the back
    p.b(57, 55, 3.4, 3, gr);
    for (const [x, y] of [[50, 53], [43, 50], [36, 48.4], [29, 49.4], [22, 51.4]]) p.b(x, y, 5.6, 5.4, gr);
    // a cream saddle over the hump, blue eye-spots on the rest
    p.e(36, 45.4, 4.4, 2.6, sa); p.e(29, 46.6, 4, 2.4, sa);
    for (const [x, y] of [[50, 50.4], [43, 47.4], [22, 48.6]]) { p.ci(x, y, 1.4, bl); p.r(x - 0.6, y - 0.8, 1, 1, '#c8e4ff'); }
    // stubby prolegs gripping the leaf
    for (const x of [22, 29, 36, 43, 50]) p.e(x, 56.6, 1.7, 1.5, gd);
    // the two orange horns forked out over its head
    p.ln([15, 45, 12.6, 38, 9.6, 35.4], 1.5, or); p.ln([16.4, 45, 17.6, 38, 20.6, 35.6], 1.5, or);
    // the head: a rosy cheek, a big eye and a mouth full of leaf
    p.b(15, 50, 6.6, 6.6, gl);
    p.e(14.4, 53.6, 2, 1.3, '#f2a0a0');
    p.eye(12, 48.6, 1.7);
    p.e(8.6, 54, 2.4, 1.4, '#5aa040', 0.4); p.ln([9.6, 52.6, 11.6, 54.4], 1, '#3a5a2a');
  }, q => {
    const gd = '#5aa040', or = '#ffc070';
    q.eye(12, 48.6, 1.7, '#2a3a20');
    for (const [x, y] of [[53.4, 53], [46.4, 50], [39.4, 48.4], [32.4, 49.4], [25.4, 51.4]]) q.ln([x, y - 4.2, x, y + 3.8], 1, gd);
    for (const [x, y] of [[50, 48], [43, 45], [36, 43.4], [29, 44.4], [22, 46.4]]) q.px(x + 2, y - 0.6, '#d8f8b0');
    q.px(9.2, 35, or); q.px(20.4, 35.2, or);
    q.ln([7.2, 53.4, 9.8, 54.8], 1, '#3a7a2a');
  });

  /* ---------------- Chrysalim ---------------- */
  redrawStage('chrysalim', p => {
    const gr = '#8ac860', gd = '#5a9a40', gl = '#b4e88a', wc = '#7cc4b0', wd = '#4a8c8c', au = '#f0d040', tw = '#6a4a2a', twl = '#9a7450', sk = '#e8e8d8', lf = '#5f9a48', hm = '#e8f8c8';
    // the twig it hangs from, a gum leaf at the end
    p.ln([6, 8.4, 58, 6], 3.4, tw); p.ln([6, 7.2, 58, 4.8], 1, twl);
    p.e(52, 12, 6, 2, lf, 0.55); p.ln([48, 8.6, 56, 15.4], 1, '#3f7434');
    // the silk pad and stalk
    p.ln([34, 8, 34, 15], 1.3, sk);
    // the chrysalis: pointed shoulders, a hooked top, tapering to a tail point
    p.p([34, 13, 42, 19, 45, 30, 43, 44, 38, 54, 34, 61, 30, 54, 25, 44, 23, 30, 26, 19], gr);
    p.p([26, 20, 21.6, 17, 24.4, 24], gr); p.p([42, 20, 46.4, 17, 43.6, 24], gr);
    p.e(28.4, 32, 1.8, 7, gl);
    // the folded wing case, a hint of its blue already showing through
    p.p([29, 22, 39, 21, 41, 30, 35.4, 35, 29.6, 31], wc);
    p.ln([31, 23.6, 33.6, 33], 1, wd); p.ln([36, 22.6, 38, 31.4], 1, wd);
    // golden dots along the ridges, the silk girdle round its middle
    for (const [x, y] of [[29, 16.6], [39, 16.6], [24.4, 29], [43.6, 29], [34, 52]]) p.ci(x, y, 1.1, au);
    p.ln([24, 37, 44, 38.6], 0.9, sk);
    // a sleepy face, eyes shut
    p.ln([28.6, 42, 30.2, 43.2, 31.8, 42], 1, '#2a3a20'); p.ln([35.6, 42, 37.2, 43.2, 38.8, 42], 1, '#2a3a20');
    p.e(28, 45.2, 1.6, 1, '#f2a8a0'); p.e(39.6, 45.2, 1.6, 1, '#f2a8a0');
    p.ln([32.6, 46.4, 33.8, 47.2, 35, 46.4], 1, '#3a5a2a');
    // the hum coming from inside
    p.ln([19.4, 37.4, 17.6, 40, 19.4, 42.6], 1, hm); p.ln([16, 35.6, 13.4, 40, 16, 44.4], 1, hm);
    p.ln([48.6, 37.4, 50.4, 40, 48.6, 42.6], 1, hm); p.ln([52, 35.6, 54.6, 40, 52, 44.4], 1, hm);
  }, q => {
    const gd = '#5a9a40', au = '#fff4a0';
    for (const [y, w] of [[48, 7], [51.6, 5.6], [55, 4]]) q.ln([34 - w * 0.7, y, 34 + w * 0.7, y + 0.4], 1, gd);
    for (const [x, y] of [[29, 16.6], [39, 16.6], [24.4, 29], [43.6, 29], [34, 52]]) q.px(x - 0.4, y - 0.4, au);
    q.ln([12, 7.6, 20, 7.2], 1, '#4a3420'); q.ln([40, 6.4, 46, 6], 1, '#4a3420');
    q.ln([38.4, 29, 41, 30.4], 1, '#a8e0ff');
  });

  /* ---------------- Toxoad ---------------- */
  redrawStage('toxoad', p => {
    const sk = '#8c7c48', sd = '#665830', wt = '#6a5a30', wl = '#b0a060', gl = '#c8b040', be = '#e4d4a4', ey = '#d8a830', tx = '#a6d23e', tl = '#e2ff8a';
    puddle(p, 32, 59.4, 27);
    // back leg, the warty body puffed up big, pale belly
    p.b(45, 54, 8, 6, sd); p.e(43, 60, 7, 2, sd);
    p.b(34, 48.6, 16.6, 11.6, sk); p.e(30, 55, 11, 4.5, be);
    for (const [x, y, r] of [[34, 40.4, 1.6], [40, 43.6, 1.5], [45.4, 47, 1.4], [29, 42.6, 1.3], [38, 50, 1.4], [47, 52, 1.2], [42, 38.6, 1.2]]) { p.ci(x, y, r, wt); p.ci(x - r * 0.3, y - r * 0.3, r * 0.4, wl); }
    // the head, a big poison gland behind the eye oozing a drip
    p.b(20, 47, 10, 8, sk); p.ln([10, 51, 24, 53], 1, sd);
    p.e(28, 41, 5.4, 3.2, gl); p.e(27, 40.2, 2.4, 1, tl);
    drop(p, 30.4, 46.6, 1.2, tx); drop(p, 25.6, 47.8, 0.9, tx);
    p.b(19, 41, 4, 3.5, sk); p.ci(19, 41, 2.2, ey); p.r(17, 41, 4, 1, '#1a1410');
    p.p([15, 38.4, 22, 37.6, 22, 39, 15, 39.4], sd);
    // front foot in the water
    p.b(20, 56, 3, 4, sk); p.e(18, 60, 4, 1.6, sd);
  }, q => {
    q.px(17.6, 40.2, '#ffffff');
    q.scales(34, 48, 14, 9, 30, '#a89858', '#4a3e20');
    q.ln([11, 50.6, 18, 52], 1, '#4a3e20');
    q.ln([14.6, 59, 15.6, 61], 1, '#4a3e20'); q.ln([18.6, 59.4, 19, 61.4], 1, '#4a3e20');
    q.px(29.8, 45.4, '#f0ffb0');
  });

  /* ---------------- Fronglet ---------------- */
  redrawStage('fronglet', p => {
    const gr = '#5ac850', gd = '#3a9a3a', gl = '#8ae878', be = '#f0f0d0', ey = '#e8c040', pad = '#f0a080', lp = '#3a8a4a', lpl = '#5aa868', wa = '#5ab8ec', wl = '#c4ecff', fn = '#4aa040', fl = '#7ad060', rn = '#9ad8ff';
    // water and the lily pad it sits on, a notch cut into the pad
    p.e(34, 61.6, 30, 2.4, wa); p.ln([4, 61.4, 12, 60.6], 1, wl); p.ln([54, 62.2, 61, 61.6], 1, wl);
    p.e(33, 59.6, 20, 3.4, lp); p.p([44, 59.4, 53.6, 57, 53.6, 61], wa); p.e(29, 58.6, 13, 1.2, lpl);
    // raindrops still falling
    drop(p, 6, 22, 1.4, rn); drop(p, 56, 14, 1.2, rn); drop(p, 50, 30, 1, rn);
    // a fern sprout curling up off its back
    p.ln([38, 45, 40, 37, 44, 32.6], 1.3, fn);
    p.e(37, 39, 2.8, 1.1, fl, -0.6); p.e(42.6, 38, 2.8, 1.1, fl, 0.5); p.e(39.4, 34, 2.4, 1, fn, -0.4); p.ci(44.6, 31.6, 1.4, fn);
    // back leg, body and belly
    p.b(42, 54, 7, 5, gd);
    p.b(32, 50, 13, 9, gr); p.e(30, 55, 9, 4, be);
    p.ln([22, 44.6, 38, 46], 1, gd);
    // the throat puffed up for a croak
    p.e(17.4, 52.6, 5, 3.6, '#f4f0b0');
    // the head and wide mouth
    p.b(20, 46, 8, 7, gr); p.ln([12, 48.4, 22, 50], 1, gd);
    // big eyes on top, the far one and the near one
    p.b(26, 39.4, 3.6, 3.6, gd); p.ci(26, 39.4, 2.4, ey); p.e(25.6, 39.6, 1.3, 1, '#1a1410');
    p.b(19, 38.6, 4.6, 4.6, gr); p.ci(19, 38.6, 3.1, ey); p.e(18.4, 38.8, 1.8, 1.4, '#1a1410');
    // front foot with its sticky toe pads
    p.e(18, 56, 3, 3.6, gr); p.ci(14.4, 59.4, 1.7, pad); p.ci(18.6, 60, 1.7, pad); p.ci(22, 59.4, 1.5, pad);
  }, q => {
    q.px(17.4, 37, '#ffffff'); q.px(25, 38.2, '#ffffff');
    q.ln([13, 52.6, 20, 55], 1, '#d8d088');
    for (const [x, y] of [[28, 47], [34, 45.6], [38, 49]]) q.px(x, y, '#2a8a3a');
    q.px(5.4, 21, '#ffffff'); q.px(55.4, 13, '#ffffff');
    q.ln([36.4, 39.6, 38, 38.4], 1, '#3a8a30'); q.ln([41, 38.4, 44, 37.4], 1, '#3a8a30');
  });

  /* ---------------- Nymphlet ---------------- */
  redrawStage('nymphlet', p => {
    const bd = '#5a7a4a', bdd = '#3f5a34', bl = '#8aa060', ey = '#a8c060', mk = '#8a7a4a', mkd = '#5a4a2a', lg = '#3a4a2a', rd = '#a89a5a', rdl = '#c8b878', wa = '#5ab8ec', wl = '#c4ecff';
    // the creek and the dry reed it is climbing out on
    p.e(32, 61, 31, 2.6, wa); p.ln([30, 60.6, 36, 59.8, 42, 60.6], 1, wl); p.ln([6, 61.4, 14, 61], 1, wl);
    p.ln([40, 62, 38.6, 34, 37.4, 8], 2.2, rd); p.ln([39.4, 52, 38.2, 30], 0.9, rdl);
    p.e(37.6, 16, 2.3, 5.6, '#7a4a28'); p.e(37, 14.4, 0.9, 3, '#a8703c');
    // bubbles rising
    for (const [x, y, r] of [[12, 40, 1.4], [8, 32, 1.1], [14, 25, 0.9]]) p.ring(x, y, r, 0.8, wl);
    // the far legs gripping the reed
    p.ln([34, 44, 38, 47, 40, 45], 1.1, lg); p.ln([40, 48, 42, 52, 40.4, 54], 1.1, lg);
    // the abdomen, segmented, gills fanned at the tip
    for (const [x, y, a] of [[57, 57, 0.5], [58, 54, 0], [56, 59, 1]]) p.e(x, y, 3, 1, bl, a);
    taper(p, [54, 56, 48, 50, 42, 44.6], 6, 9.6, bd);
    // the thorax with its wing buds, already growing
    p.b(36, 40, 6, 5.4, bd, -0.6); p.e(41, 37.6, 4.6, 1.8, bl, -0.75); p.e(43, 40.6, 4, 1.6, bdd, -0.75);
    // the head, two great eyes, and the hinged jaw shooting out to snap
    p.b(28, 33, 5.8, 5, bd);
    p.ln([29, 37.6, 22, 41, 15, 37.6], 1.8, mk); p.ln([15, 37.6, 12.6, 35.4], 1.1, mkd); p.ln([15, 37.6, 12.8, 39.4], 1.1, mkd);
    p.ci(26, 30, 2.8, ey); p.ci(31, 28.6, 2.2, '#8aa048');
    p.ci(25.2, 30.2, 1.2, '#1a1a14');
    // near legs on the reed
    p.ln([33, 43, 35, 48, 38.6, 49], 1.3, lg); p.ln([36, 44, 37, 51.6, 39.4, 55], 1.3, lg);
  }, q => {
    const bdd = '#3f5a34';
    WK.rings(q, [54, 56, 48, 50, 42, 44.6], 6, 9.6, 4, bdd, 0.2, 0.85);
    q.px(24.6, 28.8, '#ffffff'); q.px(30.4, 27.6, '#e0f0a0');
    q.px(12.2, 35, '#c8b888'); q.px(12.4, 39.6, '#c8b888');
  });

  /* ---------------- Squirmlet ---------------- */
  redrawStage('squirmlet', p => {
    const pk = '#d8907e', pd = '#b06a5c', pl = '#f0b8a6', so = '#6a4a30', sd = '#4a3220', sl = '#8a6a48', gr = '#6aa84e';
    // the soil mound and the burrow it pokes out of
    p.e(36, 59.6, 26, 3.6, so); p.e(38, 57, 15, 4, sl); p.e(39, 56.2, 5.6, 2, sd);
    // a sprig of grass and a few crumbs of soil
    p.p([20, 58, 18, 51, 21.4, 57.6], gr); p.p([21.4, 58, 23.4, 52.6, 23, 58.2], '#447a36');
    for (const [x, y] of [[12, 60.6], [16, 61.6], [58, 60.4], [54, 62]]) p.ci(x, y, 0.9, sl);
    // the rest of it looping out of the mound behind
    p.ln([47, 57.4, 50, 51.4, 54, 50.6, 57, 56.6], 4.6, pd);
    // rearing up out of the burrow in an S-curve
    const B = [39.4, 57, 40.6, 49, 36.6, 41, 29.6, 36.4, 22.6, 33.6];
    taper(p, B, 6.6, 5.4, pk);
    p.e(38.8, 46.6, 3.8, 2.4, pl, 1.2);
    // the round head, a rosy cheek and a happy face
    p.b(19.6, 32.6, 5.4, 5, pk);
    p.e(20.6, 35.6, 1.6, 1, '#f08a8a');
    p.eye(17.6, 31, 1.5);
    p.ln([14.4, 34.4, 15.8, 35.4, 17.2, 34.8], 1, '#7a3a30');
    // a splash of wet mud flicked up
    drop(p, 8, 44, 1.1, '#8a6a48'); drop(p, 50, 40, 1, '#8a6a48');
  }, q => {
    const pd = '#b06a5c';
    WK.rings(q, [39.4, 57, 40.6, 49, 36.6, 41, 29.6, 36.4, 22.6, 33.6], 6.6, 5.4, 6, pd, 0.12, 0.88);
    q.ln([49, 53, 51, 51.6], 1, '#e0a090'); q.px(16.8, 30, '#ffffff');
    q.px(18, 30.6, '#ffffff');
    q.ln([30, 54.6, 34, 53.4], 1, '#a8885e'); q.ln([42, 53.6, 46, 54.6], 1, '#a8885e');
  });

  /* ---------------- Skinklet ---------------- */
  redrawStage('skinklet', p => {
    const sc = '#b09878', sd = '#6e5c46', sl = '#d8c4a0', hd = '#c0a884', tg = '#3a6ae8', tgl = '#7aa0ff';
    stones(p, 34, 57.6, 27);
    // the far legs
    p.ln([25, 51, 23, 56, 19.6, 57], 2.6, sd); p.ln([45, 51, 48.4, 55.6, 51.6, 56.4], 2.6, sd);
    // a short thick tail
    taper(p, [46, 50, 54, 53, 62, 56], 8.4, 2, sc);
    // the long sausage body with its dark bands
    p.b(35, 49, 15, 6.4, sc); p.e(33, 53.4, 12, 2, sl);
    for (const x of [27, 32.6, 38.2, 43.8, 49.4]) { const t = (x - 35) / 15, hh = 6.4 * Math.sqrt(Math.max(0, 1 - t * t)); p.ln([x + 0.6, 49 - hh + 0.6, x - 0.6, 49 + hh - 2.6], 2.2, sd); }
    for (const [x, y] of [[54.4, 51.8], [58.4, 54]]) p.ln([x, y - 2.6, x - 0.4, y + 1.6], 1.6, sd);
    // near legs, splayed out on the rock
    p.ln([23, 52, 20, 57, 15.6, 58], 3, sc); p.ln([44, 52.6, 46, 57.6, 42, 58.6], 3, sc);
    // the broad head lifted, mouth open, the fat blue tongue out
    p.b(17.4, 46, 8.4, 5.8, hd, -0.12);
    p.e(6.4, 49.2, 4.4, 1.7, tg, 0.1); p.e(5.4, 48.6, 2.2, 0.7, tgl, 0.1);
    p.ln([9.4, 48.6, 17, 49.4], 1, sd);
    p.ln([19, 41, 24, 41.4], 1.6, sd);
    p.eye(15, 44.4, 1.6);
  }, q => {
    q.eye(15, 44.4, 1.6, '#4a2a18');
    q.scales(35, 48, 13, 5, 34, '#d0bc98', '#5a4a38');
    q.scales(17, 46, 6, 3.6, 10, '#d8c4a0', '#5a4a38');
    q.px(10.4, 45.8, '#3a3028');
    q.claws([[14.8, 57.6, 2.9, 1.3], [16.4, 58.6, 2.6, 1.3], [41.2, 58.4, 2.9, 1.3]], '#4a3a2a');
  });

  /* ---------------- Turtleaf ---------------- */
  redrawStage('turtleaf', p => {
    const sk = '#7ab08a', sd = '#4e8060', sh = '#5a8a5a', shd = '#3e6640', shl = '#8ac08a', rim = '#c8bc80', wa = '#5ab8ec', fo = '#f2faff';
    // the beach, and the first wave's foam reaching up the sand
    sand(p, 38, 58.6, 25);
    p.e(5, 61.2, 10, 2.6, wa); p.ln([0, 59.4, 4, 58.4, 8, 59.4, 12, 58.6, 15, 60.2], 1.4, fo);
    // its tracks behind it
    for (const x of [52, 56.6, 61]) { p.ln([x, 60.4, x + 2, 59.6], 1, '#c8a468'); p.ln([x + 0.6, 62.2, x + 2.6, 61.6], 1, '#c8a468'); }
    // far flippers
    p.e(19, 49, 7, 2.4, sd, -0.7); p.e(48, 55.4, 5, 2, sd, 0.4);
    // the shell: a pale rim, leaf-green scutes with a leaf vein down the middle
    p.b(35, 49, 15, 9.6, sh); p.ln([21, 52.6, 35, 56.4, 49.6, 52.4], 1.6, rim);
    p.e(28.6, 45.6, 4.6, 3.2, shl, -0.2); p.e(37, 44, 4.6, 3.2, shl); p.e(44.6, 46.4, 3.8, 2.8, shl, 0.25);
    p.ln([23, 49, 30, 44, 40, 43, 48, 47.6], 1, shd);
    for (const [x, y, dx, dy] of [[27, 46.6, -1.6, 3], [33, 43.6, 0, 4], [41, 44, 1, 4], [46, 47, 1.8, 2.6]]) p.ln([x, y, x + dx, y + dy], 1, shd);
    // neck stretched out, head up, looking for the sea
    p.ln([22, 50, 16, 44.6], 4.2, sk);
    p.b(13, 42, 5.4, 4.4, sk);
    p.e(11, 39.8, 1.4, 0.8, sd); p.e(15.4, 40.2, 1.2, 0.8, sd);
    p.eye(11.4, 41.4, 1.6);
    p.ln([7.6, 43.6, 11, 44.6], 1, sd);
    // near flippers mid-scramble
    p.p([23, 52, 13, 55.6, 6.6, 59.6, 15, 58.6, 26, 55.6], sk); p.ln([12, 57, 18, 56], 1, sd);
    p.e(46, 57.2, 5, 2, sk, -0.3);
  }, q => {
    q.eye(11.4, 41.4, 1.6, '#1e3a2a');
    q.scales(35, 46, 12, 5, 16, '#a8d4a8', '#2e5634');
    q.ln([24, 53.4, 34, 56.6], 1, '#e8dca0');
    q.px(9.6, 46, '#3a6a4a'); q.px(5, 59.4, '#ffffff'); q.px(10, 59.2, '#ffffff');
  });

  /* ---------------- Redbit ---------------- */
  redrawStage('redbit', p => {
    const bk = '#22202a', gl = '#6a6880', rd = '#e0303e', rl = '#ff6a6a', wb = '#d8d4e8', tw = '#6a4a2a';
    litter(p, 32, 60, 25);
    // the twig overhead, the dragline it let itself down on and a messy tangle of web off to the side
    p.ln([2, 7, 62, 4.4], 2.8, tw); p.ln([2, 6, 62, 3.4], 1, '#9a7450');
    for (const L of [[41, 5, 41, 33], [50, 5, 62, 24], [61, 5, 52, 22], [49, 14, 63, 13.4], [6, 6.6, 12, 26], [14, 6.4, 4, 22]]) p.ln(L, 0.9, wb);
    // eight legs
    const legs = [[28, 47, 18, 38, 10, 44], [28, 48, 14, 45, 8, 53], [29, 49, 16, 53, 12, 60.6], [30, 50, 22, 56, 20, 61.4], [33, 47, 40, 36, 50, 34], [34, 48, 46, 43, 56, 48], [34, 49, 44, 54, 52, 60], [33, 50, 38, 56, 40, 61.4]];
    for (const l of legs) { p.ln(l, 1.7, bk); p.ci(l[2], l[3], 1, bk); }
    // the glossy round abdomen and its red stripe
    p.b(40, 43, 11, 10, bk); p.e(36.6, 38, 4, 2, gl, -0.3);
    p.p([35, 36, 44, 33, 49, 35, 46, 38, 49, 41, 44, 40, 36, 38], rd); p.e(42, 35.4, 2.4, 0.8, rl, -0.1);
    // the head, fangs, a cluster of shiny red eyes
    p.b(27, 48, 7, 6, bk);
    p.p([21.4, 51, 20.4, 55, 22.6, 52], '#d8d0c0'); p.p([24, 52, 23.6, 55.6, 25.4, 52.4], '#d8d0c0');
    p.ci(22, 46, 1.4, rl); p.ci(25.4, 45, 1.4, rl); p.ci(23.6, 43.2, 0.9, rd); p.ci(26.6, 43, 0.9, rd);
  }, q => {
    q.px(21.4, 45.4, '#ffffff'); q.px(24.8, 44.4, '#ffffff');
    q.ln([33, 41, 36, 44.6], 1, '#3c3a4a'); q.px(35.8, 37.4, '#c8c8e0');
    for (const l of [[18, 38], [14, 45], [16, 53], [22, 56], [40, 36], [46, 43], [44, 54], [38, 56]]) q.px(l[0], l[1], '#5a5870');
  });

  /* ---------------- Azurascale ---------------- */
  // the grown-up Skinklet in full threat display: reared up on its rock, body flattened wide, jaws open on the fat blue tongue
  redrawStage('azurascale', p => {
    const sc = '#b09878', sd = '#5e4c38', sl = '#d8c4a0', hd = '#c0a884', lp = '#e8909a', lpd = '#b85a6a', tg = '#3a6ae8', tgl = '#8ab8ff';
    stones(p, 36, 58, 28);
    // far legs braced wide
    p.ln([27, 50, 23, 56, 18.6, 57.4], 3.2, sd); p.ln([47, 50, 51, 55.6, 55, 56.6], 3.2, sd);
    // the thick tail curled round behind, banded
    const tail = [47, 48, 55, 50, 60.6, 46.6, 62, 40];
    taper(p, tail, 9, 2.6, sc); rings(p, tail, 9, 2.6, 3, sd, 0.3, 0.85, 1.8);
    // the body flattened out wide, with bold dark bands
    p.b(36, 46, 17, 8, sc); p.e(35, 52.2, 14, 2.2, sl);
    for (const x of [25, 31, 37, 43, 49]) { const t = (x - 36) / 17, hh = 8 * Math.sqrt(Math.max(0, 1 - t * t)); p.ln([x + 0.8, 46 - hh + 0.9, x - 0.8, 46 + hh - 2.8], 2.8, sd); }
    // near legs, claws dug into the rock
    p.ln([25, 51, 21, 57, 16, 58.4], 3.6, sc); p.ln([45, 52, 47, 57.6, 43, 58.6], 3.6, sc);
    // the head reared up, jaws wide: pink mouth and the fat blue tongue
    p.b(18, 41, 9, 6.6, hd, -0.2);
    p.p([2, 36.4, 14, 34.6, 19, 40, 6, 41.4], hd);
    p.p([4, 47, 15, 45, 18, 49, 6, 49.8], hd);
    p.p([5, 41, 17, 40, 17, 45.4, 5, 46.8], lp); p.ln([12, 41.4, 16, 43], 1, lpd);
    p.e(6.6, 44, 5.6, 2.4, tg, -0.1); p.e(5.4, 43.2, 2.4, 0.9, tgl, -0.1);
    // the dark stripe through the eye and down the neck
    p.ln([13, 36.6, 20, 37.4, 27, 40], 1.8, sd);
    p.eye(15.6, 38.4, 1.7);
  }, q => {
    q.eye(15.6, 38.4, 1.7, '#6a3a18');
    q.scales(36, 45, 15, 6, 36, '#d8ccb0', '#3a3428');
    q.scales(19, 42, 6, 4, 10, '#d8c4a0', '#5a4a38');
    for (const x of [6, 9, 12]) q.px(x, 41.4, '#fff4f0');
    q.px(3.4, 37.6, '#3a3028');
    q.claws([[15.2, 58, 2.9, 1.4], [16.8, 59, 2.6, 1.4], [42.2, 58.4, 2.9, 1.4]], '#4a3a2a');
  });

  /* ---------------- the rest of the first-route lines: something to stand on ---------------- */
  dress('grinokka', p => grass(p, 36, 60, 23));
  dress('cackaburra', p => branch(p, 6, 61, 60, 59.6));
  dress('canebrute', p => puddle(p, 32, 60, 29));
  dress('frondfrog', p => {
    p.e(34, 61.8, 31, 2.2, '#5ab8ec'); p.ln([2, 61.6, 10, 60.8], 1, '#c4ecff'); p.ln([56, 62.4, 63, 61.8], 1, '#c4ecff');
    p.e(34, 60, 24, 3.4, '#3a8a4a'); p.p([47, 59.8, 58, 57.4, 58, 61.6], '#5ab8ec'); p.e(30, 59, 16, 1.2, '#5aa868');
  });
  dress('gurgulon', p => {
    p.e(52, 60.4, 11, 2.6, '#4a7a9a'); p.ln([44, 60.6, 50, 59.8], 1, '#9ac8e0');
    p.p([6, 61, 4, 54, 8, 60.6], '#6aa84e'); p.p([8, 61, 10, 55.4, 10.4, 61], '#447a36'); p.p([28, 61.4, 27, 56, 30, 61], '#6aa84e');
  });
  dress('coralback', p => {
    sand(p, 34, 56, 28);
    p.e(4, 58, 8, 2.4, '#5ab8ec'); p.ln([0, 56.6, 4, 55.6, 8, 56.6, 12, 56], 1.4, '#f2faff');
  });
})();

