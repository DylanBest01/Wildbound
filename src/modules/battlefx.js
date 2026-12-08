'use strict';
/* =========================================================
   WILDBOUND — battlefx.js   (Modern graphics only; Classic keeps the original art)
   1. People in battle: taller, properly proportioned figures with soft light from the sun's side,
      a relaxed stance (a hand on the hip, a charm in the other) and clothes built from the same
      LOOKS colours as the classic sprites. Bosses and admins wear long coats, kids are smaller,
      older folk stoop a little. Your ranger is seen from behind, closer and larger, with the pack.
   2. Move effects: every move gets an animation picked from its type, its kind (physical, magic,
      status) and words in its name (a bite, a claw, a song, a beam...), so moves look different
      from one another instead of all lunging or firing the same square.
   ========================================================= */

/* --- people ------------------------------------------------------------------------ */
const PEOPLE_CACHE = {};
const COAT_LOOKS = ['boss', 'admin', 'suit', 'shrike', 'raven', 'vesper', 'kestrel'];
const KID_LOOKS = ['kid', 'kid2'];
const OLD_LOOKS = ['old', 'oldlady'];
// people and Wildlings are drawn at twice the pixel density, then shown at their usual size
const HDQ = 2;
// changes to a look for the new art only (Classic keeps LOOKS as it is)
const MODERN_LOOKS = {
  // Jarrah: shoulder-length hair swept to one side, an open dark jacket over the red tee, white sneakers, a hand in his pocket
  rival: { spiky: false, swept: true, jacket: '#2a2e3c', lining: '#d8483a', pants: '#2c3448', shoes: '#eeebe4', stripe: '#d8483a', pocket: true, smirk: true, cool: true },
  // Kestrel: the Ace Ranger, bare-headed, loose hair a little past her shoulders and a kestrel feather tucked behind one ear
  kestrel: { hat: null }
};
const COOL_LOOKS = ['grunt', 'admin', 'boss', 'shrike', 'raven', 'vesper'];
// each person keeps the same eye colour every time
const EYE_COLS = ['#5a3a24', '#3a5a8a', '#4a6a3a', '#6a4a2a', '#3a3036', '#4a6a7a'];
function lookEye(look) { let h = 7; for (const ch of look) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return EYE_COLS[h % EYE_COLS.length]; }
// how each person dresses, stands and wears their hair in the modern art (the colours still come from LOOKS).
// top: what they wear on the body; pose: how they stand (leaders command, kids bounce, old folk stay calm);
// hair: the cut, always long for looks flagged long; the rest are face details for bosses and old folk
const PEOPLE_STYLE = {
  player: { top: 'shirt', badge: 1, boots: 1 },
  rival: { top: 'tee', pose: 'pocket' },
  mum: { top: 'cardigan', hair: 'wavy' },
  banksia: { top: 'shirt', badge: 1, hair: 'plait', pose: 'present', boots: 1 },
  aide: { top: 'lab', hair: 'crop', glasses: '#2a2a34' },
  ranger: { top: 'shirt', badge: 1, hair: 'pony', boots: 1 },
  clerk: { top: 'polo' },
  hiker: { top: 'shirt', sleeve: 'rolled', straps: 1, pose: 'stride', boots: 1, stubble: 1 },
  hiker2: { top: 'tee', straps: 1, pose: 'stride', hair: 'curly', boots: 1 },
  birder: { top: 'shirt', binocs: 1, hair: 'pony', boots: 1 },
  kid: { top: 'tee', print: '#d84a3a', legs: 'shorts', pose: 'cheer', grin: 1 },
  kid2: { top: 'tee', print: '#f0d060', legs: 'shorts', pose: 'cheer', hair: 'curly', grin: 1 },
  girl: { top: 'blouse', legs: 'skirt', hair: 'long' },
  old: { top: 'cardigan', hair: 'bald', beard: 'stache', wrinkles: 2, pose: 'cane' },
  oldlady: { top: 'cardigan', hair: 'bun', glasses: '#b8945a', wrinkles: 2, legs: 'skirt', pose: 'clasp' },
  man: { top: 'shirt', sleeve: 'rolled', stubble: 1 },
  grunt: { top: 'hoodie', pose: 'point' },
  gymA: { top: 'track', stripe: '#f4f4f4', pose: 'stride' },
  gymB: { top: 'track', stripe: '#f4f4f4', hair: 'pony', pose: 'present' },
  corella: { top: 'blouse', hair: 'long', pose: 'present' },
  guide: { top: 'polo' },
  surfer: { top: 'singlet', legs: 'shorts', hair: 'shaggy', pose: 'stride', thongs: 1 },
  angler: { top: 'vest', vest: '#8a8a5a', boots: 1, stubble: 1 },
  admin: { top: 'coat', pose: 'point' },
  boss: { top: 'coat', pose: 'cross', hatStyle: 'fedora', beard: 'goatee', wrinkles: 1, stern: 1 },
  marlin: { top: 'polo', beard: 'short', pose: 'present' },
  jasper: { top: 'tee', print: '#f0c030', pose: 'stride' },
  swimA: { top: 'tee', legs: 'shorts', pose: 'stride', thongs: 1 },
  swimB: { top: 'singlet', legs: 'shorts', hair: 'pony', thongs: 1 },
  miner: { top: 'hivis', hatStyle: 'hardhat', lamp: 1, pose: 'stride', boots: 1, stubble: 1 },
  gemhunter: { top: 'overalls', hair: 'plait', boots: 1 },
  jackaroo: { top: 'shirt', pose: 'stride', boots: 1 },
  jillaroo: { top: 'shirt', hair: 'plait', pose: 'stride', boots: 1 },
  prospector: { top: 'vest', vest: '#4a3a2c', sleeve: 'rolled', beard: 'full', wrinkles: 2, boots: 1 },
  volta: { top: 'track', stripe: '#f8e040', pose: 'point' },
  chaser: { top: 'rain', hatStyle: 'souwester', pose: 'stride', boots: 1 },
  botanist: { top: 'apron', sleeve: 'rolled', hair: 'plait', pose: 'present' },
  myrtle: { top: 'cardigan', hair: 'long', pose: 'present', boots: 1 },
  adder: { top: 'suit', pose: 'point' },
  flint: { top: 'tee', pose: 'point', boots: 1 },
  rocco: { top: 'singlet', pose: 'stride' },
  boxer: { top: 'singlet', legs: 'shorts', pose: 'guard' },
  skier: { top: 'puffer', hatStyle: 'beanie', pom: 1, goggles: 1, pose: 'stride' },
  kestrel: { top: 'coat', hair: 'long', midLen: 1, feather: 1, pose: 'present', boots: 1, epaulettes: 1 },
  drover: { top: 'duster', hair: 'long', wrinkles: 2, boots: 1 },
  foreman: { top: 'hivis', hatStyle: 'hardhat', beard: 'stache', boots: 1 },
  quarter: { top: 'suit', pose: 'cross', stern: 1 },
  sleet: { top: 'puffer', hair: 'long', pose: 'present' },
  vesper: { top: 'coat', hatStyle: 'fedora', pose: 'cross', trim: '#9ae8ff' },
  pearl: { top: 'blouse', hair: 'wavy', earring: 1, pose: 'present' },
  ridge: { top: 'vest', vest: '#6a4a2a', sleeve: 'rolled', beard: 'short', wrinkles: 1, pose: 'point', boots: 1 },
  shrike: { top: 'coat', hair: 'long' },
  suit: { top: 'suit', tie: '#a83232', pose: 'pocket' },
  busker: { top: 'vest', vest: '#5a3a2a', closed: 1, sleeve: 'rolled', hair: 'shaggy' },
  raven: { top: 'coat', hair: 'long', pose: 'cross' },
  beekeeper: { top: 'overalls', sleeve: 'long', hatStyle: 'veil' },
  wren: { top: 'cardigan', hair: 'bun', glasses: '#8a6a4a', wrinkles: 1, pose: 'clasp' }
};
// arm poses, as [elbow x, elbow y, wrist x, wrist y] from the middle of the shoulders (screen left, then right)
const PPL_POSES = {
  hip: { l: [-12.4, 10, -11.6, 17.4], lh: 'charm', r: [14.4, 9, 8.6, 16.2], rh: 'hip', legs: 'stand' },
  pocket: { l: [-13.8, 10.4, -12.4, 3.8], lh: 'charmUp', r: [12, 9, 8.8, 16.4], rh: 'pocket', legs: 'cool' },
  point: { l: [-15.4, 5.4, -21, 8.4], lh: 'point', r: [14.4, 9, 8.6, 16.2], rh: 'hip', legs: 'wide', wind: 1 },
  present: { l: [-15.6, 4.6, -19.6, -1.4], lh: 'charmUp', r: [14.4, 9, 8.6, 16.2], rh: 'hip', legs: 'wide', wind: 1 },
  stride: { l: [-13.6, 8.4, -18, 12.6], lh: 'charm', r: [12.8, 9, 14.8, 15.8], rh: 'fist', legs: 'stride', wind: 1 },
  cheer: { l: [-14, -2.6, -15.4, -10.4], lh: 'charm', r: [12.8, 9, 15.2, 15.4], rh: 'fist', legs: 'stride', wind: 1 },
  cross: { l: [-10.8, 10.6, 7.2, 8.8], lh: 'grip', r: [10.8, 10.4, -6.4, 8.4], rh: 'none', legs: 'wide', wind: 1, cross: 1 },
  cane: { l: [-12, 9.6, -13.2, 16.2], lh: 'cane', r: [11.6, 10, 11.4, 17.4], rh: 'charm', legs: 'together' },
  clasp: { l: [-11.2, 10.2, -2.8, 16.4], lh: 'none', r: [11.2, 10.2, 2.4, 16.6], rh: 'clasp', legs: 'together' },
  guard: { l: [-11.4, 11, -5.8, 3.6], lh: 'glove', r: [11.6, 11.8, 4.6, 6], rh: 'glove', legs: 'stride' }
};
// leg stances: [hip x, knee x, knee y, ankle x, ankle y, heel up]
const PPL_LEGS = {
  stand: { l: [-4, -4.2, 58, -4, 72], r: [4, 5.2, 58, 6.2, 72] },
  cool: { l: [-4, -4.4, 58, -4.6, 72], r: [4, 6.6, 57.6, 7.6, 71.6] },
  wide: { l: [-4.2, -6.6, 58, -7.8, 72], r: [4.2, 6.8, 58, 8.2, 72] },
  stride: { l: [-4, -6.6, 57, -6.2, 72.6], r: [4.2, 5.4, 57.4, 6.6, 69.6, 1] },
  hop: { l: [-4.2, -7.8, 57.4, -6.8, 72], r: [4.2, 7.8, 57.4, 6.8, 72] },
  together: { l: [-3.6, -3.6, 58, -3.4, 72], r: [3.6, 3.8, 58, 3.8, 72] }
};
// a little more colour than the classic sprites, for the clean cel-shaded look
function pplVivid(hex, k = 1.16) { const [r, g, b] = hex2rgb(hex), m = (r + g + b) / 3; return rgb2hex(...[r, g, b].map(v => clamp(Math.round(m + (v - m) * k), 0, 255))); }
// the drawing kit for people: shapes as paths, and cel shading (flat base, a crisp shadow on the side away from
// the sun, a hard highlight on the lit edge and a darker line of the same material round each piece)
function pplKit(c, M) {
  const g = c.getContext('2d'); g.scale(M, M);
  const pal = new Set(), use = (...a) => { for (const x of a) if (x) pal.add(x); };
  const P = pts => { const p = new Path2D(); p.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) p.lineTo(pts[i], pts[i + 1]); p.closePath(); return p; };
  const E = (x, y, rx, ry, rot = 0) => { const p = new Path2D(); p.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); return p; };
  // a smooth closed outline pulled towards the points (coat hems, beards, hair masses)
  const S = pts => {
    const p = new Path2D(), n = pts.length / 2, q = i => { const j = ((i % n) + n) % n; return [pts[j * 2], pts[j * 2 + 1]]; };
    const a0 = q(0), a1 = q(1); p.moveTo((a0[0] + a1[0]) / 2, (a0[1] + a1[1]) / 2);
    for (let i = 1; i <= n; i++) { const a = q(i), b = q(i + 1); p.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); }
    p.closePath(); return p;
  };
  // a tapered tube along a polyline with rounded ends (arms, legs, straps, plaits)
  const tube = (pts, ws) => {
    const n = pts.length / 2, Lf = [], Rt = [], an = [];
    for (let i = 0; i < n; i++) {
      const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1), t = Math.atan2(pts[b * 2 + 1] - pts[a * 2 + 1], pts[b * 2] - pts[a * 2]), w = ws[i] / 2;
      an.push(t); Lf.push(pts[i * 2] + Math.cos(t + Math.PI / 2) * w, pts[i * 2 + 1] + Math.sin(t + Math.PI / 2) * w);
      Rt.push(pts[i * 2] + Math.cos(t - Math.PI / 2) * w, pts[i * 2 + 1] + Math.sin(t - Math.PI / 2) * w);
    }
    const p = new Path2D(); p.moveTo(Lf[0], Lf[1]);
    for (let i = 1; i < n; i++) p.lineTo(Lf[i * 2], Lf[i * 2 + 1]);
    p.arc(pts[n * 2 - 2], pts[n * 2 - 1], ws[n - 1] / 2, an[n - 1] + Math.PI / 2, an[n - 1] - Math.PI / 2, true);
    for (let i = n - 1; i >= 0; i--) p.lineTo(Rt[i * 2], Rt[i * 2 + 1]);
    p.arc(pts[0], pts[1], ws[0] / 2, an[0] - Math.PI / 2, an[0] + Math.PI / 2, true);
    p.closePath(); return p;
  };
  const LD = [1, 0.42];     // the sun is up to the left, so shadows sit on the right and underneath
  const tones = col => { const [r, gg, b] = hex2rgb(col), dk = r + gg + b < 200; return [shade(col, dk ? -0.32 : -0.24), shade(col, dk ? 0.26 : 0.17), shade(col, dk ? -0.5 : -0.48)]; };
  const cel = (path, col, o = {}) => {
    const t = tones(col), sh = o.sh || t[0], hi = o.hi === undefined ? t[1] : o.hi, d = o.d === undefined ? 1.5 : o.d, h = o.h === undefined ? 0.6 : o.h;
    g.save(); g.clip(path);
    g.fillStyle = hi || col; g.fill(path);
    g.translate(h * LD[0], h * LD[1]); g.fillStyle = sh; g.fill(path); g.clip(path);
    g.translate(-(h + d) * LD[0], -(h + d) * LD[1]); g.fillStyle = col; g.fill(path);
    g.restore(); use(col, sh, hi);
    if (o.line !== false) { const lc = o.line || t[2]; g.save(); g.clip(path); g.strokeStyle = lc; g.lineWidth = o.lw || 1; g.stroke(path); g.restore(); use(lc); }
  };
  const fill = (path, col) => { g.fillStyle = col; g.fill(path); use(col); };
  const ln = (pts, col, w = 0.5, cap = 'round') => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = cap; g.lineJoin = 'round'; g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.stroke(); use(col); };
  const inside = (path, fn) => { g.save(); g.clip(path); fn(); g.restore(); };
  // a hard highlight band broken into clumps, along an arc of the given ellipse (angles in radians)
  const band = (x, y, rx, ry, a0, a1, n, w, col) => {
    g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'butt'; use(col);
    const step = (a1 - a0) / n;
    for (let i = 0; i < n; i++) { g.beginPath(); g.ellipse(x, y, rx, ry, 0, a0 + step * i + step * 0.14, a0 + step * (i + 1) - step * 0.14); g.stroke(); }
  };
  const charm = (x, y) => {    // the trainer's charm: a gold ring set with a green stone
    cel(E(x, y, 2.4, 2.4), '#d0a02e', { d: 0.8 }); fill(E(x, y, 1.4, 1.4), '#23a294'); fill(E(x - 0.5, y - 0.5, 0.6, 0.6), '#d8fff4');
  };
  return { g, pal, use, P, E, S, tube, cel, fill, ln, inside, band, charm };
}
// snaps every pixel to the colours the figure was painted with, so soft edges become clean pixel clusters,
// then turns the outermost ring of pixels into a near-black outline tinted by the material under it
function pplFinish(c, pal) {
  const g = c.getContext('2d'), w = c.width, h = c.height, id = g.getImageData(0, 0, w, h), d = id.data;
  const P = [...pal].map(hex2rgb), memo = new Map();
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] < 110) { d[i + 3] = 0; continue; }
    const k = (d[i] << 16) | (d[i + 1] << 8) | d[i + 2];
    let best = memo.get(k);
    if (best === undefined) {
      let bd = 1e12; best = 0;
      for (let j = 0; j < P.length; j++) { const p = P[j], dr = d[i] - p[0], dg = d[i + 1] - p[1], db = d[i + 2] - p[2], dd = dr * dr * 0.3 + dg * dg * 0.59 + db * db * 0.11; if (dd < bd) { bd = dd; best = j; } }
      memo.set(k, best);
    }
    d[i] = P[best][0]; d[i + 1] = P[best][1]; d[i + 2] = P[best][2]; d[i + 3] = 255;
  }
  // stray specks left by soft line ends outside the figure go
  const al = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (al(x, y) && al(x - 1, y) + al(x + 1, y) + al(x, y - 1) + al(x, y + 1) <= 1) d[(y * w + x) * 4 + 3] = 0;
  const src = new Uint8ClampedArray(d), op = (x, y) => x >= 0 && y >= 0 && x < w && y < h && src[(y * w + x) * 4 + 3] > 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4; if (!src[i + 3]) continue;
    if (op(x - 1, y) && op(x + 1, y) && op(x, y - 1) && op(x, y + 1)) continue;
    d[i] = src[i] * 0.2 + 12; d[i + 1] = src[i + 1] * 0.16 + 8; d[i + 2] = src[i + 2] * 0.22 + 14;
  }
  g.putImageData(id, 0, 0);
  return c;
}
// where a battle draws a person: centred over a spot, standing on a line
function drawBattlePerson(look, back, cx, feetY) {
  if (!ATMOS.on) {
    const s = trainerSprite(look, back), k = s._hd || 1, w = s.width / k, h = s.height / k;
    ctx.drawImage(s, Math.round(cx - w / 2), Math.round(feetY - h), w, h);
    return;
  }
  if (back && look === 'player') return drawRangerBack(cx, feetY);   // the rigged back view and throw, below
  // your ranger stands a little left of the spot and a touch smaller than before, so the hat stays clear of the
  // foe's party box during the intro
  let f = 0, x = back ? cx - 11 : cx;
  // your ranger's send-out: battle.js slides the figure off to the left (ox 0 to -110); play the throw from that
  // progress and hold the spot until the charm has left the hand, then hurry off
  if (back && cx < 70) {
    const p = clamp((70 - cx) / 110, 0, 1);
    f = p < 0.1 ? 1 : p < 0.25 ? 2 : p < 0.37 ? 3 : p < 0.56 ? 4 : 5;
    const q = clamp((p - 0.56) / 0.44, 0, 1); x = 59 - 106 * q * q;
  }
  const s = back ? personBack2(look, f) : personSprite2(look, false);
  const k = s._hd || 1, w = s.width / k, h = s.height / k;
  // the modern foe stands a little nearer the front of their spot so their head stays on screen
  const fy = back ? feetY : feetY + 6;
  ctx.drawImage(s, Math.round(x - w / 2), Math.round(fy - h), w, h);
}
function personSprite2(look, back) {
  if (back) return personBack2(look, look === 'player' ? 6 : 0);
  if (PEOPLE_CACHE[look]) return PEOPLE_CACHE[look];
  const L = Object.assign({}, LOOKS[look] || LOOKS.player, MODERN_LOOKS[look]), St = PEOPLE_STYLE[look] || {};
  const kid = KID_LOOKS.includes(look), old = OLD_LOOKS.includes(look), coatLook = COAT_LOOKS.includes(look);
  const top = St.top || (coatLook ? 'coat' : 'shirt'), fem = !!L.long, cool = L.cool || COOL_LOOKS.includes(look);
  const pose = PPL_POSES[St.pose || (L.pocket ? 'pocket' : 'hip')], legs = PPL_LEGS[pose.legs], wind = pose.wind || 0;
  const hairSt = St.hair || (L.swept ? 'swept' : L.spiky ? 'spiky' : L.long ? 'long' : 'short');
  const hatC = L.hat || L.cap || L.beanie, hatSt = L.hat ? (St.hatStyle || 'akubra') : L.cap ? (St.hatStyle || 'cap') : L.beanie ? 'beanie' : null;
  const sc = kid ? 0.82 : 1, M = sc * HDQ;
  const c = mkCanvas(Math.ceil(62 * M), Math.ceil(80 * M)), K = pplKit(c, M), { g, P, E, S, tube, cel, fill, ln, inside, band } = K;
  const cx = 31, hY = 13 + (old ? 1.4 : 0), shY = 24 + (old ? 0.6 : 0), HS = 1.08;
  const V = pplVivid, sk = L.skin, skS = fxMix(shade(sk, -0.2), '#a8403a', 0.12), skH = shade(sk, 0.12), skD = shade(skS, -0.22);
  const hr = L.hair, hrS = shade(hr, -0.3), hrH = shade(hr, 0.34), hrL = shade(hr, -0.55);
  const sh = V(L.shirt), pa = V(L.pants), so = V(L.shoes);
  const light = col => { const [r, gg, b] = hex2rgb(col); return r + gg + b > 560; };
  const skinCel = (p, o) => cel(p, sk, Object.assign({ sh: skS, hi: skH, line: skD, d: 1.2 }, o));
  const hairCel = (p, o) => cel(p, hr, Object.assign({ sh: hrS, hi: null, line: hrL, d: 1.3 }, o));
  const head = fn => { g.save(); g.translate(cx, hY); g.scale(HS, HS); g.translate(-cx, -hY); fn(); g.restore(); };
  const sleeve = L.jacket ? 'long' : St.sleeve || ({ tee: 'short', polo: 'short', singlet: 'none', apron: 'rolled', overalls: 'rolled' })[top] || 'long';
  const DUSTER = '#6a4a30', slC = L.jacket ? V(L.jacket) : top === 'duster' ? DUSTER : top === 'lab' ? '#f4f4f0' : sh;
  const tucked = ['shirt', 'tee', 'polo', 'singlet', 'hivis', 'vest', 'duster'].includes(top) && !L.jacket;
  const torsoP = (wS, wW, wH, bot, fl = 0) => P([cx - 2.8, shY - 1.4, cx - wS + 2.2, shY - 0.8, cx - wS, shY + 1.8, cx - wS + 0.4, shY + 7, cx - wW, 40.6, cx - wH - fl, bot, cx + wH + fl + wind * fl, bot, cx + wW, 40.6, cx + wS - 0.4, shY + 7, cx + wS, shY + 1.8, cx + wS - 2.2, shY - 0.8, cx + 2.8, shY - 1.4]);

  /* behind the body: long hair, a ponytail, a bun, the flick at the back of Jarrah's hair */
  head(() => {
    const w2 = wind * 2;
    if (hairSt === 'long' && St.midLen) {
      hairCel(P([cx - 5.8, hY - 4, cx + 5.8, hY - 4, cx + 7, hY + 4, cx + 7.8 + w2 * 0.5, shY + 1, cx + 7.6 + w2, shY + 5.4, cx + 5.8 + w2, shY + 4.2, cx + 4.2 + w2 * 0.6, shY + 5.6,
        cx - 4.2, shY + 5.6, cx - 5.8, shY + 4.4, cx - 7.6, shY + 5.2, cx - 7.8, shY + 1, cx - 7, hY + 4]), { sh: shade(hr, -0.42), d: 2.2 });
    } else if (hairSt === 'long' || hairSt === 'wavy') {
      const wv = hairSt === 'wavy' ? 1 : 0;
      hairCel(P([cx - 5.8, hY - 4, cx + 5.8, hY - 4, cx + 7.2, hY + 5, cx + 8.2 + w2 * 0.6, shY + 4, cx + 8.4 + w2, shY + 9 + wv, cx + 7.6 + w2 * 1.6, shY + 13.4, cx + 5.4 + w2, shY + 11, cx + 3.4 + w2, shY + 12.6 + wv,
        cx - 3, shY + 12.6, cx - 5.2, shY + 11.2 - wv, cx - 7.6, shY + 13, cx - 8.2, shY + 8, cx - 7.6 + wv, shY + 3, cx - 7, hY + 5]), { sh: shade(hr, -0.42), d: 2.4 });
      // flowing hair carries on down past the waist, streaming out to one side
      if (St.flow) hairCel(P([cx - 7.8, shY + 6, cx + 8.4 + w2, shY + 6, cx + 10.2 + w2 * 2, shY + 17, cx + 11.6 + w2 * 2.6, shY + 27, cx + 9 + w2 * 2.4, shY + 33, cx + 7 + w2 * 2, shY + 28.6,
        cx + 4.6 + w2 * 1.6, shY + 31.6, cx + 1.4, shY + 25.6, cx - 3.6, shY + 26.8, cx - 6.4, shY + 30.6, cx - 8.8, shY + 23.6, cx - 9.2, shY + 14]), { sh: shade(hr, -0.42), d: 2.6 });
    }
    if (St.feather && !St.longPony) {
      // a kestrel's tail feather tucked behind the ear: rust with dark bars and a pale tip, angled up and back
      g.save(); g.translate(cx - 5.4, hY + 0.6); g.rotate(-0.55);
      fill(E(0, -3.8, 1.15, 3.9), '#c8743a'); fill(E(-0.3, -3.8, 0.45, 3.7), '#e09a5a');
      for (const y of [-5.8, -4, -2.2]) fill(P([-1.1, y, 1.1, y - 0.3, 1.1, y + 0.3, -1.1, y + 0.6]), '#5a2e1a');
      fill(E(0, -7.4, 0.9, 0.6), '#f4e6c8'); ln([0, 0.2, 0, -7.2], '#4a2a18', 0.3);
      g.restore();
    }
    if (hairSt === 'pony' && St.longPony) {
      // a long high ponytail tied at the crown, swinging out and down to the middle of the back
      hairCel(tube([cx + 1.6, hY - 7.4, cx + 6.4, hY - 7.2, cx + 10 + w2 * 0.5, hY - 2, cx + 11.4 + w2, hY + 6, cx + 11 + w2 * 1.4, shY + 6, cx + 9.4 + w2 * 1.8, shY + 15, cx + 7.2 + w2 * 2, shY + 21],
        [3.4, 4.2, 4.4, 4, 3.4, 2.2, 0.6]), { d: 1.2 });
      fill(E(cx + 2.6, hY - 7.4, 1.6, 1.3, 0.3), '#d8a838'); fill(E(cx + 2.4, hY - 7.8, 0.7, 0.4, 0.3), '#fff0a0');
      if (St.feather && false) {
        // a kestrel's tail feather tucked into the tie: rust with dark bars and a pale tip
        g.save(); g.translate(cx + 1.4, hY - 8); g.rotate(-0.9);
        fill(E(0, -3.6, 1.15, 3.8), '#c8743a'); fill(E(-0.3, -3.6, 0.45, 3.6), '#e09a5a');
        for (const y of [-5.6, -3.8, -2]) fill(P([-1.1, y, 1.1, y - 0.3, 1.1, y + 0.3, -1.1, y + 0.6]), '#5a2e1a');
        fill(E(0, -7.1, 0.9, 0.6), '#f4e6c8'); ln([0, 0.2, 0, -7], '#4a2a18', 0.3);
        g.restore();
      }
    } else if (hairSt === 'pony') {
      hairCel(tube([cx + 3.4, hY - 5.4, cx + 7.4, hY - 3.4, cx + 9 + w2 * 0.5, hY + 2, cx + 9.4 + w2, hY + 8, cx + 8.4 + w2 * 1.4, hY + 12.4], [3, 3.8, 3.6, 2.6, 0.8]), { d: 1 });
      fill(E(cx + 4.6, hY - 5.2, 1.2, 1.6, 0.6), shade(sh, -0.1));
    } else if (hairSt === 'bun') {
      hairCel(E(cx + 0.4, hY - 6.8, 3.4, 2.8)); ln([cx - 2.2, hY - 6.4, cx + 0.4, hY - 5.4, cx + 2.8, hY - 6.6], hrS, 0.5);
    } else if (hairSt === 'swept') {
      hairCel(P([cx - 5.6, hY - 3, cx + 6, hY - 3, cx + 5.8, hY + 3.6, cx + 7.6, hY + 6.6, cx + 4.8, hY + 5.6, cx + 2.6, hY + 6.4, cx - 2.4, hY + 6.4, cx - 4.4, hY + 5.6, cx - 7, hY + 6.8, cx - 5.4, hY + 3.6]), { sh: shade(hr, -0.42), d: 2 });
    } else if (hairSt === 'shaggy') {
      hairCel(P([cx - 6, hY - 3, cx + 6, hY - 3, cx + 6.8, hY + 4.6, cx + 5.6, hY + 3.8, cx + 4.4, hY + 6, cx - 4.4, hY + 6, cx - 5.6, hY + 3.8, cx - 6.8, hY + 4.6]), { sh: shade(hr, -0.42) });
    }
  });
  // a hood bunched behind the neck
  const hood = top === 'hoodie' || top === 'rain';

  /* legs: shoes first so the trouser hems sit over them, then boots over the trousers */
  const lg = side => { const a = side < 0 ? legs.l : legs.r; return [cx + a[0], 45, cx + a[1], a[2], cx + a[3], a[4]]; };
  const shoeT = St.thongs ? 'thong' : St.boots ? 'boot' : (top === 'coat' || top === 'suit') ? 'dress' : light(so) ? 'sneaker' : 'shoe';
  const foot = (side) => {
    const a = side < 0 ? legs.l : legs.r, ax = cx + a[3], ay = a[4], tip = a[5], fx = ax + side * 0.7 + 0.5, fy = ay + 2.5 - (tip ? 0.8 : 0);
    const soleC = light(so) ? '#b8b0a4' : shade(so, -0.45);
    if (shoeT === 'thong') {
      fill(P([fx - 3, fy + 0.6, fx + 3.4, fy + 0.6, fx + 3, fy + 1.8, fx - 2.8, fy + 1.8]), so);
      skinCel(E(fx, fy, 2.7, 1.6)); ln([fx - 1.6, fy - 0.6, fx + 0.4, fy + 0.2, fx + 2, fy - 0.6], shade(so, -0.3), 0.6); return;
    }
    if (tip) { cel(E(fx, fy, 2.9, 2.1), so, { d: 0.8 }); fill(P([fx - 2.6, fy + 1.4, fx + 3, fy + 1.4, fx + 2.6, fy + 2.4, fx - 2.4, fy + 2.4]), soleC); return; }
    const toe = shoeT === 'dress' ? 4.2 : 3.8;
    cel(S([fx - 3.4, fy + 1.4, fx - 3.2, fy - 1.4, fx, fy - 2.2, fx + toe - 0.6, fy - 1, fx + toe, fy + 1.2]), so, { d: 0.9 });
    fill(P([fx - 3.6, fy + 1.2, fx + toe + 0.2, fy + 1.2, fx + toe, fy + (shoeT === 'sneaker' ? 2.6 : 2.1), fx - 3.4, fy + (shoeT === 'sneaker' ? 2.6 : 2.1)]), soleC);
    if (shoeT === 'sneaker') { ln([fx - 2.4, fy + 0.4, fx + 0.4, fy - 0.4, fx + 2.8, fy + 0.6], L.stripe || shade(so, -0.35), 0.7); ln([fx - 0.6, fy - 1.4, fx + 1.2, fy - 1.4], '#9a948a', 0.45); }
    if (shoeT === 'dress' || shoeT === 'boot') fill(E(fx + 1.6, fy - 0.9, 1.2, 0.45), shade(so, 0.45));
  };
  const back2front = legs === PPL_LEGS.stride ? [1, -1] : [-1, 1];
  const bareLegs = St.legs === 'shorts' || St.legs === 'skirt';
  if (shoeT !== 'boot') back2front.forEach(foot);
  for (const side of back2front) {
    const pts = lg(side);
    if (bareLegs) {
      skinCel(tube(pts, [5.4, 4.2, 3.4]));
      ln([pts[2] - 1, pts[3] - 0.2, pts[2] + 0.4, pts[3] + 0.6], skS, 0.5);
      if (St.legs === 'shorts') cel(tube([pts[0], pts[1], lerp(pts[0], pts[2], 0.72), lerp(pts[1], pts[3], 0.72)], [7.6, 6.8]), pa, { d: 1.6 });
    } else {
      cel(tube(pts, [7.2, 5.8, 4.9]), side < 0 ? pa : shade(pa, -0.04), { d: 2.2 });
      // a fold behind the knee and the crease down the front
      ln([pts[2] - 1.6, pts[3] - 0.4, pts[2], pts[3] + 0.4, pts[2] + 1.4, pts[3] - 0.2], shade(pa, -0.3), 0.55);
      ln([lerp(pts[0], pts[2], 0.3) - 0.6, lerp(pts[1], pts[3], 0.3), pts[2] - 0.6, pts[3] - 2], shade(pa, 0.16), 0.45);
      ln([pts[4] - 1.4, pts[5] - 0.6, pts[4], pts[5] - 0.2, pts[4] + 1.6, pts[5] - 0.8], shade(pa, -0.3), 0.5);
    }
    if (shoeT === 'boot') {
      const a = side < 0 ? legs.l : legs.r, ax = cx + a[3], ay = a[4];
      foot(side); cel(tube([ax, ay - 5, ax + 0.2, ay + 0.8], [5.4, 5]), so, { d: 1 }); ln([ax - 2.6, ay - 4.4, ax + 2.6, ay - 4.4], shade(so, 0.25), 0.7);
    }
  }
  // the seat joins the legs at the top
  if (St.legs !== 'skirt') {
    cel(P([cx - 7.6, 43.6, cx + 7.8, 43.6, cx + 6.4, 47.8, cx + 2.6, 50, cx, 50.6, cx - 2.6, 50, cx - 6.2, 47.8]), pa, { line: false, d: 1.6 });
    if (!bareLegs || St.legs === 'shorts') { ln([cx + 0.2, 45, cx + 0.2, 49.6], shade(pa, -0.32), 0.5); ln([cx - 7, 45.2, cx - 4.6, 47.6], shade(pa, -0.3), 0.5); ln([cx + 7, 45.2, cx + 4.8, 47.6], shade(pa, -0.36), 0.5); }
    if (St.legs === 'shorts') for (const s of [-1, 1]) { const p = lg(s); ln([lerp(p[0], p[2], 0.72) - 3.2, lerp(p[1], p[3], 0.72) - 0.2, lerp(p[0], p[2], 0.72) + 3.2, lerp(p[1], p[3], 0.72) - 0.2], shade(pa, -0.35), 0.6); }
  } else {
    const fl = wind * 1.6;
    cel(P([cx - 7.4, 41.6, cx + 7.4, 41.6, cx + 10.4 + fl, 55.4, cx + 6, 56.4, cx + 2, 55.8, cx - 2, 56.4, cx - 6, 55.8, cx - 10, 55.6]), pa, { d: 2 });
    for (const x of [-4.4, -0.6, 3.4]) ln([cx + x * 0.7, 44, cx + x * 1.3, 55.4], shade(pa, -0.28), 0.5);
  }

  /* the body */
  const belt = () => {
    fill(P([cx - 7.5, 41, cx + 7.5, 41, cx + 7.6, 43.2, cx - 7.6, 43.2]), shade(pa, -0.5));
    fill(P([cx - 1.4, 40.9, cx + 1.4, 40.9, cx + 1.4, 43.3, cx - 1.4, 43.3]), '#d8b048'); fill(P([cx - 1.4, 40.9, cx, 40.9, cx, 41.8, cx - 1.4, 41.8]), '#fff0a0');
  };
  const vNeck = (depth, w = 2.8) => fill(P([cx - w, shY - 1.6, cx + w, shY - 1.6, cx, shY + depth]), skS);
  const collar = col => {
    cel(P([cx - 3.2, shY - 1.8, cx - 0.2, shY + 2.6, cx - 1.6, shY + 3.8, cx - 5.2, shY + 0.8]), col, { d: 0.8, hi: shade(col, 0.24) });
    cel(P([cx + 3.2, shY - 1.8, cx + 0.2, shY + 2.6, cx + 1.6, shY + 3.8, cx + 5.2, shY + 0.8]), shade(col, -0.06), { d: 0.8 });
  };
  const folds = col => {   // where the shirt bunches above the belt and pulls towards the hand on the hip
    const f = shade(col, -0.24);
    fill(P([cx - 6.2, 38.8, cx - 4.6, 41, cx - 6.8, 41]), f); fill(P([cx - 2.6, 38.4, cx - 1.6, 41, cx - 3.6, 41]), f); fill(P([cx + 3, 38.6, cx + 4.4, 41, cx + 2.2, 41]), f);
    ln([cx + 1.8, 35.6, cx + 4.4, 33.6, cx + 7.4, 33], f, 0.5); ln([cx - 7.4, 31.6, cx - 5.4, 33.2], shade(col, 0.2), 0.5);
  };
  const shirtBody = (col, pockets) => {
    cel(torsoP(9.6, 7.2, 7.6, 44), col, { d: 2.8 }); vNeck(3); collar(col);
    ln([cx, shY + 3.4, cx, 41], shade(col, -0.34), 0.5);
    for (const y of [shY + 6, shY + 10.4, shY + 14.6]) fill(P([cx - 0.5, y, cx + 0.5, y, cx + 0.5, y + 0.8, cx - 0.5, y + 0.8]), shade(col, 0.4));
    if (pockets) for (const s of [-1, 1]) {
      const x0 = cx + s * 5.2 - 2, y0 = shY + 5.4, pc = s < 0 ? col : shade(col, -0.1);
      ln([x0, y0, x0, y0 + 3.8, x0 + 4, y0 + 3.8, x0 + 4, y0], shade(pc, -0.32), 0.45);
      fill(P([x0 - 0.2, y0 - 0.2, x0 + 4.2, y0 - 0.2, x0 + 4.2, y0 + 1.3, x0 + 2, y0 + 1.8, x0 - 0.2, y0 + 1.3]), shade(pc, -0.18));
    }
    folds(col);
  };
  if (top === 'shirt' || top === 'hivis' || top === 'vest' || top === 'apron' || top === 'overalls' || top === 'duster' || top === 'lab') {
    const inner = top === 'lab' ? '#9cc0e4' : sh;
    shirtBody(inner, top === 'shirt' || top === 'hivis');
    if (top !== 'lab' && top !== 'overalls' && top !== 'apron') belt();
    if (St.badge) { cel(P([cx - 6, shY + 3.8, cx - 4.2, shY + 3.8, cx - 4.2, shY + 5.4, cx - 5.1, shY + 6.2, cx - 6, shY + 5.4]), '#e0b440', { d: 0.5 }); }
    if (top === 'hivis') {
      const T = '#e4eaee';
      for (const s of [-1, 1]) cel(P([cx + s * 4.4, shY - 1, cx + s * 6.2, shY - 0.8, cx + s * 5.6, 41, cx + s * 3.8, 41]), T, { d: 0.6, sh: '#a8b4bc' });
      cel(P([cx - 8.6, 35.2, cx + 8.6, 35.2, cx + 8.4, 37, cx - 8.4, 37]), T, { d: 0.6, sh: '#a8b4bc' });
    }
    if (top === 'vest') {
      const vc = V(St.vest || shade(sh, -0.3));
      for (const s of [-1, 1]) {
        const inX = St.closed ? 0 : 1.4;
        cel(P([cx + s * 3.2, shY - 1.2, cx + s * 7.6, shY - 0.8, cx + s * 8.4, shY + 4.6, cx + s * 8.6, shY + 7.6, cx + s * 7.4, 40.6, cx + s * 7.8, 45.6, cx + s * inX, St.closed ? 44.6 : 45.6, cx + s * (inX + 0.2), shY + (St.closed ? 9 : 8)]), s < 0 ? vc : shade(vc, -0.06), { d: 1.4 });
        if (!St.closed) for (const y of [shY + 7, 38.6]) { const x0 = cx + s * 5 - 1.8; fill(P([x0, y, x0 + 3.6, y, x0 + 3.6, y + 3, x0, y + 3]), shade(vc, -0.16)); fill(P([x0, y, x0 + 3.6, y, x0 + 3.6, y + 1, x0, y + 1]), shade(vc, 0.12)); }
      }
      if (St.closed) for (const y of [shY + 11, shY + 14, shY + 17]) fill(E(cx + 0.4, y, 0.55, 0.55), '#d8b048');
    }
    if (top === 'apron') {
      const ac = '#cbb48a';
      cel(P([cx - 4, shY + 4.6, cx + 4, shY + 4.6, cx + 4.6, 40.8, cx + 7.4, 41.6, cx + 7.8, 58, cx - 7.8, 58, cx - 7.4, 41.6, cx - 4.6, 40.8]), ac, { d: 2 });
      ln([cx - 4, shY + 4.8, cx - 2.8, shY - 1.2], shade(ac, -0.3), 0.7); ln([cx + 4, shY + 4.8, cx + 2.8, shY - 1.2], shade(ac, -0.3), 0.7);
      cel(P([cx - 4.8, 45.6, cx + 4.8, 45.6, cx + 4.6, 51, cx - 4.6, 51]), shade(ac, -0.06), { d: 0.8 });
      cel(tube([cx + 2.4, 46.8, cx + 3, 42.6], [1.2, 1]), '#7a5232', { d: 0.4 }); ln([cx, 45.8, cx, 50.8], shade(ac, -0.3), 0.45);
    }
    if (top === 'overalls') {
      cel(P([cx - 4.6, shY + 6, cx + 4.6, shY + 6, cx + 5, 40.6, cx + 7.4, 40.6, cx + 7.6, 45, cx - 7.6, 45, cx - 7.4, 40.6, cx - 5, 40.6]), pa, { d: 1.6 });
      for (const s of [-1, 1]) { ln([cx + s * 4, shY + 6.4, cx + s * 6.4, shY - 0.6], shade(pa, -0.12), 1.4); fill(E(cx + s * 3.8, shY + 6.8, 0.8, 0.8), '#d8b048'); }
      cel(P([cx - 2.6, shY + 9, cx + 2.6, shY + 9, cx + 2.4, shY + 13, cx - 2.4, shY + 13]), shade(pa, -0.05), { d: 0.6 });
    }
    if (top === 'lab' || top === 'duster') {
      const cc = top === 'lab' ? '#f4f4f0' : DUSTER, hem = top === 'lab' ? 60 : 64;
      if (top === 'lab') { fill(P([cx - 0.8, shY + 1.4, cx + 0.8, shY + 1.4, cx + 1.2, shY + 11, cx, shY + 12.6, cx - 1.2, shY + 11]), '#3a4a6a'); fill(E(cx, shY + 1.2, 1.1, 0.9), '#2a3a5a'); }
      for (const s of [-1, 1]) {
        const w = s > 0 ? wind * 2 : 0;
        cel(P([cx + s * 3, shY - 1.6, cx + s * 7.6, shY - 0.8, cx + s * 9.8, shY + 1.8, cx + s * 9.4, shY + 7, cx + s * 8, 40.6, cx + s * 9.8 + w, hem - (s > 0 ? wind : 0), cx + s * 4 + w * 0.6, hem + 0.4, cx + s * 2.8, 41, cx + s * 2.6, shY + 8]), s < 0 ? cc : shade(cc, -0.07), { d: 1.6 });
        fill(P([cx + s * 3, shY - 1.6, cx + s * 5.6, shY - 0.4, cx + s * 4.8, shY + 3.4, cx + s * 5.6, shY + 4.4, cx + s * 2.6, shY + 9]), s < 0 ? shade(cc, 0.1) : shade(cc, -0.16));
        ln([cx + s * 5.2, 46, cx + s * 6.6, hem - 2], shade(cc, -0.26), 0.5);
      }
      if (top === 'lab') { ln([cx - 7.2, shY + 5, cx - 3.8, shY + 5], shade(cc, -0.3), 0.5); fill(P([cx - 6.6, shY + 3.2, cx - 6, shY + 3.2, cx - 6, shY + 5, cx - 6.6, shY + 5]), '#3a6ac0'); fill(P([cx - 5.4, shY + 3.6, cx - 4.8, shY + 3.6, cx - 4.8, shY + 5, cx - 5.4, shY + 5]), '#c83a3a'); }
    }
  } else if (top === 'tee' || top === 'polo' || top === 'track') {
    const bot = top === 'track' ? 46 : 44;
    cel(torsoP(9.6, 7.2, 7.6, bot), sh, { d: 2.8 });
    if (top === 'track') {
      fill(P([cx - 7.8, 44.4, cx + 7.8, 44.4, cx + 7.8, 46, cx - 7.8, 46]), shade(sh, -0.2));
      for (let x = -6.6; x < 7; x += 1.6) ln([cx + x, 44.6, cx + x, 45.8], shade(sh, -0.36), 0.35);
      cel(tube([cx - 3.4, shY - 1.6, cx, shY - 0.8, cx + 3.4, shY - 1.6], [2.2, 2, 2.2]), shade(sh, 0.06), { d: 0.6 });
      ln([cx, shY, cx, 45.8], shade(sh, -0.45), 0.5); fill(P([cx - 0.5, shY + 3, cx + 0.7, shY + 3, cx + 0.7, shY + 5, cx - 0.5, shY + 5]), '#d8d8d8');
      for (const s of [-1, 1]) ln([cx + s * 3.6, shY - 1, cx + s * 8.2, shY + 0.4], St.stripe, 0.9);
      ln([cx - 6.4, 35, cx - 4.4, 36.4], shade(sh, -0.24), 0.5); ln([cx + 6.2, 34, cx + 4, 36], shade(sh, -0.3), 0.5);
    } else {
      if (!L.jacket) belt();
      fill(E(cx, shY - 1.6, 2.9, 2.6), skS);
      inside(torsoP(9.6, 7.2, 7.6, bot), () => { g.strokeStyle = shade(sh, -0.3); g.lineWidth = 0.9; g.beginPath(); g.ellipse(cx, shY - 1.6, 3.3, 3, 0, 0, Math.PI); g.stroke(); K.use(shade(sh, -0.3)); });
      if (top === 'polo') { collar(sh); ln([cx, shY + 1.8, cx, shY + 5.4], shade(sh, -0.34), 0.5); fill(E(cx + 0.5, shY + 3.4, 0.4, 0.4), '#f4f4f4'); }
      if (St.print) { cel(E(cx - 0.6, shY + 8.4, 2.6, 2.6), St.print, { d: 0.8 }); fill(E(cx - 0.6, shY + 8.4, 1.2, 1.2), sh); }
      if (!L.jacket) folds(sh);
    }
  } else if (top === 'singlet') {
    skinCel(torsoP(9.2, 7.2, 7.6, 44), { d: 2 });
    ln([cx - 6, shY + 1, cx - 2.4, shY + 2], skS, 0.5); ln([cx + 6, shY + 1, cx + 2.4, shY + 2], skS, 0.5);
    cel(P([cx - 5.6, shY - 1.2, cx - 3.8, shY - 1.2, cx - 2.6, shY + 3.4, cx + 2.6, shY + 3.4, cx + 3.8, shY - 1.2, cx + 5.6, shY - 1.2, cx + 7.4, shY + 6.6, cx + 7.2, 40.6, cx + 7.6, 44, cx - 7.6, 44, cx - 7.2, 40.6, cx - 7.4, shY + 6.6]), sh, { d: 2 });
    belt(); folds(sh);
  } else if (top === 'blouse' || top === 'cardigan') {
    const card = top === 'cardigan', inner = card ? fxMix(sh, '#f4ecdc', 0.62) : sh;
    cel(torsoP(9.4, 7, 7.4, 46.6, 1.4), inner, { d: 2.2 });
    if (top === 'blouse') {
      vNeck(4.4, 2.6); inside(torsoP(9.4, 7, 7.4, 46.6, 1.4), () => ln([cx - 2.8, shY - 1.6, cx, shY + 4.6, cx + 2.8, shY - 1.6], shade(sh, 0.22), 0.8));
      fill(P([cx - 7.2, 40.4, cx + 7.2, 40.4, cx + 7.3, 41.8, cx - 7.3, 41.8]), shade(sh, -0.22));
      ln([cx - 6, shY + 1, cx - 4, shY + 4.6], shade(sh, -0.2), 0.5); ln([cx + 6, shY + 1, cx + 4, shY + 4.6], shade(sh, -0.3), 0.5);
      for (const x of [-5, -1.6, 2, 5]) ln([cx + x, 42.4, cx + x * 1.15, 46.2], shade(sh, -0.24), 0.45);
    } else {
      vNeck(2.4, 2.4);
      for (const s of [-1, 1]) {
        cel(P([cx + s * 2.8, shY - 1.4, cx + s * 7.2, shY - 0.8, cx + s * 9.4, shY + 1.8, cx + s * 9, shY + 7, cx + s * 7, 40.6, cx + s * 7.6, 46.8, cx + s * 1.2, 46.8, cx + s * 1.4, shY + 11, cx + s * 2.2, shY + 3]), s < 0 ? sh : shade(sh, -0.06), { d: 1.4 });
        fill(P([cx + s * 7.6, 45, cx + s * 1.2, 45, cx + s * 1.2, 46.8, cx + s * 7.6, 46.8]), shade(sh, -0.14));
        const x0 = cx + s * 4.8 - 1.8; ln([x0, 39.4, x0 + 3.6, 39.4], shade(sh, -0.34), 0.5);
      }
      for (let x = -7; x < 7.4; x += 1.2) if (Math.abs(x) > 1.2) ln([cx + x, 45.2, cx + x, 46.6], shade(sh, -0.3), 0.3);
      for (const y of [shY + 12, shY + 15.4, 40.4]) fill(E(cx - 1.9, y, 0.5, 0.5), shade(sh, 0.4));
    }
  } else if (top === 'hoodie') {
    cel(torsoP(9.8, 7.6, 8, 47), sh, { d: 2.2 });
    fill(P([cx - 7.9, 45, cx + 7.9, 45, cx + 8, 47, cx - 8, 47]), shade(sh, -0.2));
    cel(P([cx - 5, 37.6, cx + 5, 37.6, cx + 6.6, 44.4, cx - 6.6, 44.4]), shade(sh, 0.04), { d: 0.8 });
    ln([cx - 5, 37.8, cx - 6.6, 44.2], shade(sh, -0.5), 0.5); ln([cx + 5, 37.8, cx + 6.6, 44.2], shade(sh, -0.5), 0.5);
  } else if (top === 'puffer') {
    for (let k = 5; k >= 0; k--) { const y = shY + 1.2 + k * 3.9, w = lerp(9.6, 8.4, k / 5); cel(tube([cx - w + 2, y, cx + w - 2, y], [4.6, 4.6]), sh, { d: 1.1, h: 0.7 }); }
    ln([cx, shY - 1, cx, 45.4], shade(sh, -0.4), 0.5);
    cel(tube([cx - 3.4, shY - 1.6, cx, shY - 1, cx + 3.4, shY - 1.6], [2.8, 2.6, 2.8]), shade(sh, 0.08), { d: 0.6 });
  } else if (top === 'suit') {
    cel(torsoP(9.8, 7.4, 7.8, 47.2), sh, { d: 2.2 });
    fill(P([cx - 2.6, shY - 1.4, cx + 2.6, shY - 1.4, cx, shY + 11.6]), '#f2efe8');
    if (!L.scarf) { cel(P([cx - 0.7, shY - 0.4, cx + 0.7, shY - 0.4, cx + 1.3, shY + 9.6, cx, shY + 11.2, cx - 1.3, shY + 9.6]), St.tie || '#a83232', { d: 0.6 }); fill(E(cx, shY - 0.4, 1.1, 0.9), shade(St.tie || '#a83232', -0.2)); }
    fill(P([cx, 41.6, cx + 3.2, 47.4, cx - 3.2, 47.4]), pa);
    for (const s of [-1, 1]) {
      cel(P([cx + s * 2.6, shY - 1.4, cx + s * 5.8, shY + 0.2, cx + s * 4.6, shY + 3.8, cx + s * 5.6, shY + 4.8, cx, shY + 12]), s < 0 ? shade(sh, 0.12) : shade(sh, -0.1), { d: 0.8 });
      ln([cx + s * 7.2, 44.2, cx + s * 4, 44.2], shade(sh, -0.4), 0.5);
    }
    fill(P([cx - 7.2, shY + 5, cx - 5, shY + 5, cx - 5, shY + 5.8, cx - 7.2, shY + 5.8]), St.tie || L.scarf || '#f2efe8');
    for (const y of [shY + 14, 43]) fill(E(cx + 0.6, y, 0.55, 0.55), shade(sh, -0.5));
  } else if (top === 'coat' || top === 'rain') {
    const hem = top === 'rain' ? 55 : 62.6, wr = wind * 2.6, open = top === 'coat';
    const cp = P([cx - 2.8, shY - 1.4, cx - 7.6, shY - 0.8, cx - 9.8, shY + 1.8, cx - 9.4, shY + 7, cx - 7.6, 40.6, cx - 8.6, 46, cx - 11.4 + wr * 0.2, hem - 0.4, cx - 6, hem + 0.4, cx - 2.4, hem,
      ...(open ? [cx - 0.2 + wr * 0.2, 47.4, cx + 2.4 + wr * 0.5, hem - 0.3 - wind] : []), cx + 7 + wr * 0.6, hem - 0.6 - wind * 1.4, cx + 11.8 + wr, hem - 1.6 - wind * 2.6, cx + 8.6, 46, cx + 7.6, 40.6, cx + 9.4, shY + 7, cx + 9.8, shY + 1.8, cx + 7.6, shY - 0.8, cx + 2.8, shY - 1.4]);
    cel(cp, sh, { d: 2.4 });
    inside(cp, () => {
      const f = shade(sh, -0.3);
      fill(P([cx - 5.6, 46.6, cx - 7.2, hem + 1, cx - 4.6, hem + 1]), f); fill(P([cx + 5, 46.4, cx + 6.4 + wr * 0.5, hem, cx + 8.4 + wr * 0.7, hem]), f);
      fill(P([cx - 9, 47, cx - 9.8, hem - 2, cx - 8.4, hem]), shade(sh, 0.16));
      if (open && (St.trim || L.scarf)) { ln([cx - 0.2 + wr * 0.2, 47.6, cx - 2.2, hem - 0.2], St.trim || L.scarf, 0.8); ln([cx - 0.2 + wr * 0.2, 47.6, cx + 2.2 + wr * 0.5, hem - 0.6 - wind], St.trim || L.scarf, 0.8); }
      if (top === 'rain') { ln([cx - 7.4, shY + 3, cx - 6.6, 52], shade(sh, 0.5), 0.6); ln([cx - 5.6, shY + 9, cx - 5.2, shY + 14], shade(sh, 0.5), 0.5); }
    });
    if (open) {
      fill(P([cx - 2.6, shY - 1.4, cx + 2.6, shY - 1.4, cx, shY + 9.4]), shade(sh, -0.4));
      for (const s of [-1, 1]) cel(P([cx + s * 2.6, shY - 1.6, cx + s * 6.6, shY - 0.2, cx + s * 5.2, shY + 4, cx + s * 6, shY + 5, cx, shY + 10]), s < 0 ? shade(sh, 0.14) : shade(sh, -0.1), { d: 0.8 });
      if (St.trim) for (const s of [-1, 1]) ln([cx + s * 2.6, shY - 1.4, cx + s * 6.6, shY - 0.2, cx + s * 5.2, shY + 4], St.trim, 0.5);
      fill(P([cx - 7.8, 40.2, cx + 7.8, 40.2, cx + 7.9, 42.2, cx - 7.9, 42.2]), shade(sh, -0.42));
      fill(P([cx - 1.2, 40, cx + 1.2, 40, cx + 1.2, 42.4, cx - 1.2, 42.4]), St.trim || '#b8a060');
      const bc = St.epaulettes ? '#d8b048' : shade(sh, -0.5);
      for (const y of [shY + 12, shY + 15.4]) for (const s of St.epaulettes ? [-1, 1] : [-1]) fill(E(cx + s * 2.2, y, 0.6, 0.6), bc);
      if (St.epaulettes) for (const s of [-1, 1]) { cel(P([cx + s * 4.6, shY - 1, cx + s * 9.4, shY + 0.2, cx + s * 9.8, shY + 2, cx + s * 5, shY + 0.8]), '#d8b048', { d: 0.5 }); }
    } else {
      ln([cx, shY + 1, cx, hem - 0.4], shade(sh, -0.45), 0.5);
      for (const y of [shY + 5, shY + 10, shY + 15, shY + 20]) fill(P([cx - 1.4, y, cx + 1.4, y, cx + 1.4, y + 0.9, cx - 1.4, y + 0.9]), shade(sh, -0.5));
    }
  } else if (top === 'jacket') { /* handled below as an open jacket over the tee */ }
  // an open jacket over the tee: two panels, a turned-up collar, a zip down each edge and a band at the hem
  if (L.jacket) {
    const J = V(L.jacket);
    cel(P([cx - 10, shY - 0.2, cx - 3.4, shY - 0.4, cx - 2.6, shY + 7, cx - 3.6, 43.8, cx - 9.4, 44.2, cx - 9.4, 34]), J, { d: 1.4 });
    cel(P([cx + 10.6, shY - 0.4, cx + 3.4, shY - 0.4, cx + 2.6, shY + 7, cx + 3.6, 43.8, cx + 9.6, 44.2, cx + 9.8, 34]), shade(J, -0.08), { d: 1.4 });
    cel(P([cx - 3.8, shY - 2.4, cx - 6.4, shY - 0.6, cx - 4.4, shY + 4.6, cx - 2.8, shY + 1]), shade(J, 0.2), { d: 0.6 });
    cel(P([cx + 3.8, shY - 2.4, cx + 6.4, shY - 0.6, cx + 4.4, shY + 4.6, cx + 2.8, shY + 1]), shade(J, 0.05), { d: 0.6 });
    ln([cx - 2.8, shY + 5, cx - 3.3, 34, cx - 3.6, 43.4], shade(J, 0.38), 0.5); ln([cx + 2.8, shY + 5, cx + 3.3, 34, cx + 3.6, 43.4], shade(J, 0.28), 0.5);
    fill(P([cx - 9.6, 42.4, cx - 3.6, 42.4, cx - 3.6, 44.2, cx - 9.6, 44.2]), shade(J, -0.3)); fill(P([cx + 3.6, 42.4, cx + 9.6, 42.4, cx + 9.6, 44.2, cx + 3.6, 44.2]), shade(J, -0.3));
    if (L.lining) { fill(P([cx - 9.4, 42.2, cx - 3.8, 42.2, cx - 3.8, 42.7, cx - 9.4, 42.7]), L.lining); fill(P([cx + 3.8, 42.2, cx + 9.4, 42.2, cx + 9.4, 42.7, cx + 3.8, 42.7]), L.lining); }
    ln([cx - 8.6, 36, cx - 7, 37.4, cx - 5.2, 36.8], shade(J, -0.4), 0.5); ln([cx + 8.4, 31, cx + 6.6, 33.2], shade(J, -0.4), 0.5);
  }
  // hood bunched behind the neck, then the neck itself
  if (hood) cel(tube([cx - 6, shY + 1, cx - 4.6, shY - 2, cx, shY - 2.8, cx + 4.6, shY - 2, cx + 6, shY + 1], [2.4, 3, 3.2, 3, 2.4]), shade(sh, 0.06), { d: 1 });
  skinCel(tube([cx, hY + 4, cx, shY - 0.4], [5, 5.2]), { d: 1.4 });
  fill(P([cx - 2.5, hY + 5.4, cx + 2.5, hY + 5.4, cx + 2.5, hY + 7.4, cx, hY + 8.4, cx - 2.5, hY + 7.4]), skS);
  if (top === 'hoodie') for (const s of [-1, 1]) { ln([cx + s * 1.8, shY - 0.4, cx + s * 2, shY + 7], '#e8e4dc', 0.5); fill(E(cx + s * 2, shY + 7.4, 0.4, 0.6), '#c8c0b0'); }
  if (top === 'rain') for (const y of [shY + 7, shY + 11.6, shY + 16.2]) fill(P([cx - 1.6, y, cx + 1.6, y, cx + 1.6, y + 1, cx - 1.6, y + 1]), '#6a4a2a');
  if (top === 'puffer' || top === 'coat' && look === 'boss') for (const s of [-1, 1]) cel(P([cx + s * 2.6, shY - 0.6, cx + s * 6, shY - 4, cx + s * 6.8, shY + 0.6, cx + s * 4, shY + 1.6]), s < 0 ? shade(sh, 0.1) : shade(sh, -0.1), { d: 0.6 });
  if (L.scarf) {
    const sc2 = V(L.scarf), fl = wind * 1.6;
    cel(tube([cx - 4.4, shY - 1.6, cx, shY - 0.4, cx + 4.4, shY - 1.6], [2.8, 2.8, 2.8]), sc2, { d: 0.8 });
    cel(P([cx + 0.4, shY - 0.4, cx + 2.8, shY - 0.6, cx + 3.6 + fl, shY + 6.6 - fl * 0.6, cx + 2 + fl, shY + 6, cx + 1.2 + fl * 0.6, shY + 7.4]), shade(sc2, -0.08), { d: 0.8 });
    if (look === 'boss' || look === 'sleet') cel(P([cx + 1.6, shY - 0.2, cx + 3.2, shY, cx + 7 + fl * 2, shY + 10 - fl, cx + 5 + fl * 2, shY + 10.4 - fl]), shade(sc2, -0.14), { d: 0.6 });
  }
  if (St.straps) {
    for (const s of [-1, 1]) cel(tube([cx + s * 5.2, shY - 1, cx + s * 6, shY + 6, cx + s * 6.4, 40], [2, 1.9, 1.8]), '#5a4232', { d: 0.6 });
    fill(P([cx - 6, shY + 8, cx + 6, shY + 8, cx + 6, shY + 9.1, cx - 6, shY + 9.1]), '#3a2a20'); fill(P([cx - 0.8, shY + 7.6, cx + 0.8, shY + 7.6, cx + 0.8, shY + 9.5, cx - 0.8, shY + 9.5]), '#b0b0a8');
  }
  if (St.binocs) {
    ln([cx - 2.6, shY - 1, cx - 1.6, shY + 7], '#3a2a20', 0.5); ln([cx + 2.6, shY - 1, cx + 1.6, shY + 7], '#3a2a20', 0.5);
    for (const s of [-1, 1]) { cel(tube([cx + s * 1.2, shY + 7, cx + s * 1.3, shY + 11], [2.2, 2.4]), '#2e3236', { d: 0.5 }); fill(E(cx + s * 1.3, shY + 11.2, 0.9, 0.5), '#8ab0c8'); }
  }
  // a plait over the front of one shoulder
  if (hairSt === 'plait') {
    const x0 = cx - 5.4 * HS, y0 = hY + 4, x1 = cx - 7.2, y1 = shY + 10;
    const br = tube([x0, y0, lerp(x0, x1, 0.5) - 0.6, lerp(y0, y1, 0.5), x1, y1], [3.2, 2.8, 2.2]);
    hairCel(br, { d: 1 }); inside(br, () => { for (let k = 1; k < 7; k++) { const t = k / 7, x = lerp(x0, x1, t) - (t < 0.5 ? t : 1 - t) * 1.2, y = lerp(y0, y1, t); ln([x - 1.6, y - (k % 2 ? 1 : -1) * 0.2 - 1, x + 1.6, y + (k % 2 ? 1 : -1) * 0.2 + 0.4], hrS, 0.5); ln([x - 0.8, y - 1.6, x + 0.2, y - 1], hrH, 0.6); } });
    fill(E(x1, y1 + 1.2, 1.1, 0.7), L.band || shade(sh, -0.1)); hairCel(P([x1 - 0.9, y1 + 1.6, x1 + 0.9, y1 + 1.6, x1 + 0.2, y1 + 3.6]), { d: 0.4 });
  }

  /* arms and hands */
  const glove = so;
  const drawArm = (side, a, hand) => {
    const s = side < 0 ? [cx - 9.2, shY + 1.8] : [cx + 9.2, shY + 1.8], pts = [s[0], s[1], cx + a[0], shY + a[1], cx + a[2], shY + a[3]];
    const big = top === 'puffer', ws = big ? [6.4, 5.6, 4.8] : [5, 4.3, 3.7];
    const sub = t => t <= 1 ? [pts[0], pts[1], lerp(pts[0], pts[2], t), lerp(pts[1], pts[3], t)] : [pts[0], pts[1], pts[2], pts[3], lerp(pts[2], pts[4], t - 1), lerp(pts[3], pts[5], t - 1)];
    const t = sleeve === 'long' ? 2 : sleeve === 'rolled' ? 1.08 : sleeve === 'short' ? 0.55 : 0;
    if (t < 2) skinCel(tube(pts, t === 0 ? [5, 4.2, 3.6] : [4.4, 3.8, 3.3]), { d: 1 });
    const scol = side > 0 ? shade(slC, -0.05) : slC;
    if (t > 0) {
      const sp = sub(t), n = sp.length / 2;
      cel(tube(sp, n === 2 ? [ws[0], lerp(ws[0], ws[1], t) + 0.5] : [ws[0], ws[1], lerp(ws[1], ws[2], t - 1)]), scol, { d: 1.2 });
      const ex = sp[sp.length - 2], ey2 = sp[sp.length - 1], an = Math.atan2(ey2 - sp[sp.length - 3], ex - sp[sp.length - 4]), px = -Math.sin(an), py = Math.cos(an), hw = (n === 2 ? ws[1] : ws[2]) / 2 + 0.2;
      if (sleeve === 'rolled') cel(tube([ex - px * hw, ey2 - py * hw, ex + px * hw, ey2 + py * hw], [1.8, 1.8]), shade(scol, 0.1), { d: 0.5 });
      else if (sleeve === 'short') ln([ex - px * hw, ey2 - py * hw, ex + px * hw, ey2 + py * hw], shade(scol, -0.3), 0.6, 'butt');
      else { const cc = L.lining || (top === 'suit' ? '#f2efe8' : shade(scol, -0.22)); ln([ex - Math.cos(an) * 0.8 - px * hw, ey2 - Math.sin(an) * 0.8 - py * hw, ex - Math.cos(an) * 0.8 + px * hw, ey2 - Math.sin(an) * 0.8 + py * hw], cc, 0.8, 'butt'); }
      if (n === 3) ln([pts[2] - 1.2, pts[3] - 0.6, pts[2] + 0.4, pts[3] + 0.2], shade(scol, -0.32), 0.5);
      if (St.stripe) inside(tube(sp, [ws[0], ws[1], ws[2]]), () => ln(sp.map((v, i) => i % 2 ? v : v - side * 1.4), St.stripe, 0.9));
      if (big) for (const tt of [0.5, 1.4]) { const q = sub(tt), qx = q[q.length - 2], qy = q[q.length - 1]; inside(tube(sp, ws), () => ln([qx - 3, qy - 0.4, qx + 3, qy + 0.4], shade(scol, -0.3), 0.5)); }
    }
    const an = Math.atan2(pts[5] - pts[3], pts[4] - pts[2]), cs = Math.cos(an), sn = Math.sin(an), hx = pts[4] + cs * 1.5, hy = pts[5] + sn * 1.5;
    if (hand === 'pocket' || hand === 'none') return;
    if (hand === 'glove') { cel(E(hx, hy, 3.2, 3.5, an), glove, { d: 1 }); fill(E(hx - 1, hy - 1.4, 1.2, 0.7), shade(glove, 0.4)); return; }
    if (hand === 'cane') {
      ln([hx - 0.4, hy, cx - 15, 75.4], '#3a2416', 1.6); ln([hx - 0.4, hy, cx - 15, 75.4], '#8a5e36', 0.8);
      ln([hx + 1.8, hy - 1.2, hx, hy - 2.2, hx - 1, hy - 0.6], '#3a2416', 1.4); ln([hx + 1.8, hy - 1.2, hx, hy - 2.2, hx - 1, hy - 0.6], '#9a6e44', 0.6);
    }
    if (hand === 'charmUp') K.charm(hx + cs * 1.6 - side * 0.4, hy + sn * 1.6 - 1.8);
    if (hand === 'point') {
      skinCel(tube([hx, hy, hx + cs * 4.2, hy + sn * 4.2], [1.6, 1.3]), { d: 0.4 });
      skinCel(E(hx, hy, 2.1, 2.3, an)); ln([hx - sn * 1.2 + cs * 0.4, hy + cs * 1.2 + sn * 0.4, hx + sn * 0.6 + cs * 0.8, hy - cs * 0.6 + sn * 0.8], skD, 0.45);
      skinCel(E(hx + cs * 1 + sn * 1.6, hy + sn * 1 - cs * 1.6, 0.8, 1.3, an), { d: 0.3 });
      return;
    }
    if (hand === 'grip') {   // fingers wrapped round the other arm
      skinCel(E(hx, hy, 2, 2.4, an)); for (const k of [-0.8, 0.6]) ln([hx + k, hy - 1.6, hx + k + 0.2, hy + 1.2], skD, 0.4); return;
    }
    // a relaxed fist: palm, thumb and a line between the fingers
    skinCel(E(hx, hy, 2.2, 2.5, an), { d: 0.8 });
    skinCel(E(hx - side * 1.6 * Math.abs(sn) + cs * 0.4, hy - 1 * Math.abs(cs), 0.9, 1.5, side * 0.5), { d: 0.3, line: skD });
    ln([hx - sn * 1.3 + cs * 0.6, hy + cs * 1.3 + sn * 0.6, hx + sn * 1.3 + cs * 0.6, hy - cs * 1.3 + sn * 0.6], skD, 0.45);
    if (hand === 'charm') K.charm(hx + cs * 1.4 - side * 0.2, hy + sn * 1.4 + 2.4);
    if (hand === 'clasp') { K.charm(hx - 2.2, hy + 1.6); skinCel(E(hx - 3.4, hy - 0.2, 2, 2.2, 0.4), { d: 0.6 }); }
  };
  if (pose.cross) { drawArm(1, pose.r, pose.rh); drawArm(-1, pose.l, pose.lh); }
  else { drawArm(1, pose.r, pose.rh); drawArm(-1, pose.l, pose.lh); }
  if (pose.rh === 'pocket') ln([cx + 6, 45, cx + 7.6, 44.6, cx + 8.8, 45.4], shade(pa, -0.55), 0.7);
  if (top === 'duster') cel(P([cx - 3, shY - 1.8, cx - 10.6, shY + 0.2, cx - 12.6, shY + 7.6, cx - 6, shY + 8.8, cx, shY + 8, cx + 6, shY + 8.8, cx + 12.6 + wind, shY + 7.4, cx + 10.6, shY + 0.2, cx + 3, shY - 1.8]), DUSTER, { d: 1.8 });

  /* the head: skin, ears, hair and whatever they wear on it */
  head(() => {
    const soft = fem || kid;
    const hp = soft ? S([cx - 5.2, hY - 1, cx - 5.2, hY - 5.6, cx - 2.6, hY - 7, cx + 2.6, hY - 7, cx + 5.2, hY - 5.6, cx + 5.2, hY - 1, cx + 4.6, hY + 3.4, cx + 2.6, hY + 5.8, cx, hY + 6.8, cx - 2.6, hY + 5.8, cx - 4.6, hY + 3.4])
      : S([cx - 5.2, hY - 1, cx - 5.2, hY - 5.6, cx - 2.6, hY - 7, cx + 2.6, hY - 7, cx + 5.2, hY - 5.6, cx + 5.2, hY - 1, cx + 5, hY + 3.6, cx + 3.4, hY + 6, cx + 1.4, hY + 6.8, cx - 1.4, hY + 6.8, cx - 3.4, hY + 6, cx - 5, hY + 3.6]);
    for (const s of [-1, 1]) { skinCel(E(cx + s * 5.2, hY + 0.8, 1.1, 1.7), { d: 0.5 }); fill(E(cx + s * 5.2, hY + 0.8, 0.4, 0.9), skS); }
    skinCel(hp, { d: 1.3, h: 0.5 });
    // the shadow under the cheekbone on the far side, and a warm touch on the near cheek
    fill(P([cx + 3.6, hY + 1.2, cx + 4.8, hY + 0.6, cx + 4.4, hY + 3.8, cx + 2.6, hY + 5.6, cx + 3.2, hY + 3]), skS);
    if (L.mask) {
      const mp = P([cx - 5.2, hY + 1.6, cx + 5.2, hY + 1.6, cx + 5, hY + 3.8, cx + 3.2, hY + 6, cx + 1.4, hY + 6.8, cx - 1.4, hY + 6.8, cx - 3.2, hY + 6, cx - 5, hY + 3.8]);
      cel(mp, V(L.mask), { d: 1.2 }); inside(mp, () => { ln([cx - 4.2, hY + 3.4, cx, hY + 4.4, cx + 4.2, hY + 3.4], shade(L.mask, -0.3), 0.5); ln([cx - 3.6, hY + 2.2, cx - 1, hY + 2.6], shade(L.mask, 0.3), 0.6); });
    }
    // hair
    const hc = hairSt;
    const shine = (y, a0, a1, n) => band(cx - 0.6, y, 5.2, 3.2, a0, a1, n, 1.1, hrH);
    if (hc === 'swept') {
      const p = P([cx - 5.6, hY + 1, cx - 5.9, hY - 3.4, cx - 5.4, hY - 5.4, cx - 4.6, hY - 9.4, cx - 2.6, hY - 7.6, cx - 1.2, hY - 10.6, cx + 1, hY - 8, cx + 3, hY - 10.4, cx + 4, hY - 7.6, cx + 7.4, hY - 8, cx + 6.4, hY - 5, cx + 7.2, hY - 1.6, cx + 5.6, hY - 2.4, cx + 5.6, hY + 1, cx + 4.8, hY + 1.2, cx + 4.6, hY - 1.4, cx + 3.4, hY - 2.6, cx + 2.6, hY - 2.8, cx + 1.4, hY - 1.8, cx - 0.8, hY - 3.4, cx - 3, hY - 3, cx - 4.6, hY - 2.4, cx - 4.8, hY + 1.2]);
      hairCel(p);
      inside(p, () => { shine(hY - 4.4, Math.PI * 1.08, Math.PI * 1.7, 3); ln([cx - 3.6, hY - 7, cx + 0.4, hY - 7.6, cx + 5.4, hY - 3.4], hrS, 0.6); ln([cx - 2.4, hY - 5.4, cx + 1.4, hY - 5.4, cx + 4, hY - 2.8], hrS, 0.5); ln([cx - 4.4, hY - 4, cx - 1.4, hY - 4, cx + 0.6, hY - 2.8], hrL, 0.5); });
    } else if (hc === 'bald') {
      fill(E(cx - 1.6, hY - 5, 1.8, 0.9, -0.3), shade(sk, 0.24));
      for (const s of [-1, 1]) hairCel(S([cx + s * 4.4, hY - 3.6, cx + s * 6, hY - 2.6, cx + s * 6.4, hY - 0.4, cx + s * 6.2, hY + 1.6, cx + s * 5.4, hY + 1, cx + s * 4.8, hY - 1.6]), { d: 0.6 });
    } else {
      let p;
      if (hc === 'crop') p = P([cx - 5.6, hY - 0.6, cx - 5.6, hY - 4, cx - 3.6, hY - 6.8, cx, hY - 7.6, cx + 3.6, hY - 6.8, cx + 5.6, hY - 4, cx + 5.6, hY - 0.6, cx + 4.8, hY - 0.8, cx + 4.6, hY - 3.4, cx, hY - 3.8, cx - 4.6, hY - 3.4, cx - 4.8, hY - 0.8]);
      else if (hc === 'long' || hc === 'wavy') {
        const wv = hc === 'wavy' ? 0.8 : 0;
        p = P([cx - 6.4, hY + 6.4, cx - 6.6 - wv, hY + 3, cx - 6.2, hY - 1, cx - 6.2, hY - 3.4, cx - 4.8, hY - 6.8, cx - 1.6, hY - 8, cx + 2.4, hY - 7.8, cx + 5.2, hY - 6.2, cx + 6.4, hY - 3, cx + 6.6, hY + 2, cx + 6.8 + wv, hY + 4.6, cx + 6.8, hY + 7.2, cx + 5.4, hY + 4, cx + 4.6, hY + 0.6, cx + 4.4, hY - 1.6, cx + 3, hY - 2.6, cx + 1.4, hY - 2, cx + 0.2, hY - 3.4, cx - 1.4, hY - 4.6, cx - 2.4, hY - 3.2, cx - 3.8, hY - 2.2, cx - 4.6, hY - 1.2, cx - 4.8, hY + 2.6, cx - 5.2, hY + 5]);
      } else if (hc === 'pony' || hc === 'plait' || hc === 'bun') {
        p = P([cx - 5.8, hY + 0.8, cx - 6, hY - 3, cx - 4.8, hY - 6.6, cx - 1.4, hY - 7.8, cx + 2.4, hY - 7.6, cx + 5.2, hY - 6, cx + 6, hY - 2.8, cx + 5.8, hY + 0.8, cx + 4.9, hY + 0.4, cx + 4.8, hY - 2.2, cx + 3.2, hY - 3.2, cx + 1.4, hY - 3.8, ...(hc === 'pony' ? [cx - 0.4, hY - 3.2, cx - 2, hY - 2.2, cx - 3.4, hY - 2.6, cx - 4.4, hY - 1.4] : [cx - 0.6, hY - 4.8, cx - 2.4, hY - 3.8, cx - 4.4, hY - 2.6]), cx - 4.9, hY + 0.4]);
      } else if (hc === 'shaggy') {
        p = P([cx - 6.4, hY + 4.4, cx - 6.6, hY - 1, cx - 6, hY - 5, cx - 3.6, hY - 7.8, cx + 0.4, hY - 8.4, cx + 4.2, hY - 7.4, cx + 6.4, hY - 4.4, cx + 6.8, hY + 0.6, cx + 6.2, hY + 4.6, cx + 5.4, hY + 2.4, cx + 4.8, hY - 1.2, cx + 3.8, hY - 2, cx + 2.8, hY - 1.4, cx + 2, hY - 3, cx + 0.4, hY - 1.8, cx - 0.8, hY - 3.2, cx - 2.4, hY - 1.6, cx - 3.4, hY - 3, cx - 4.6, hY - 1.4, cx - 5, hY + 2.6]);
      } else if (hc === 'curly') {
        p = new Path2D();
        for (const [x, y, r] of [[-4.8, -2.2, 1.8], [-5, -4.8, 2], [-3.2, -6.8, 2], [-0.6, -7.6, 2.1], [2, -7.4, 2], [4.2, -6, 2], [5.2, -3.4, 1.9], [5, -1.2, 1.6], [-2.6, -3.6, 1.6], [0, -3.8, 1.6], [2.6, -3.6, 1.6]]) p.addPath(E(cx + x, hY + y, r, r * 0.9));
      } else p = P([cx - 5.8, hY + 1.2, cx - 6.1, hY - 3, cx - 4.8, hY - 6.6, cx - 1.8, hY - 8, cx + 2.2, hY - 7.8, cx + 5.2, hY - 6, cx + 6.2, hY - 2.8, cx + 5.8, hY + 1.2, cx + 5, hY + 0.6, cx + 4.8, hY - 2, cx + 3.4, hY - 2.2, cx + 2.4, hY - 3.6, cx + 1.2, hY - 2.4, cx - 0.6, hY - 3.8, cx - 2, hY - 2.4, cx - 3.4, hY - 3.4, cx - 4.6, hY - 2.2, cx - 5, hY + 0.6]);
      hairCel(p);
      inside(p, () => {
        if (hc === 'curly') { for (const [x, y] of [[-3.4, -7.4], [-0.8, -8.2], [1.8, -8], [-5.4, -5.4]]) fill(E(cx + x, hY + y, 0.9, 0.5), hrH); return; }
        shine(hY - 4.6, Math.PI * 1.1, Math.PI * 1.72, 3);
        ln([cx - 1.6, hY - 7.6, cx - 3, hY - 4.4, cx - 3.6, hY - 2.6], hrS, 0.5); ln([cx + 2, hY - 7.4, cx + 2.4, hY - 4.6, cx + 3, hY - 2.6], hrS, 0.5);
        if (hc === 'long' || hc === 'wavy') { ln([cx - 5.4, hY - 1, cx - 5.6, hY + 4.6], hrS, 0.5); ln([cx + 5.6, hY - 1, cx + 6, hY + 5], hrL, 0.5); }
      });
      if (hc === 'spiky' || L.spiky) for (const [x, y, a] of [[-4.6, -5.4, -0.7], [-2.2, -7.6, -0.3], [0.8, -8, 0.1], [3.4, -7, 0.5], [5.2, -4.4, 0.9]]) {
        const bx = cx + x, by = hY + y, tx = bx + Math.sin(a) * 4.4, ty = by - Math.cos(a) * 4.4, px = Math.cos(a) * 1.8, py = Math.sin(a) * 1.8;
        const sp = P([bx - px, by - py, tx, ty, bx + px, by + py]); hairCel(sp, { d: 0.7 }); inside(sp, () => ln([bx - px * 0.3, by - py * 0.3, lerp(bx, tx, 0.7), lerp(by, ty, 0.7)], hrH, 0.6));
      }
      // a few strands that break the outline
      if (hc === 'long' || hc === 'wavy' || hc === 'shaggy') { hairCel(P([cx + 1.4, hY - 7.8, cx + 3.6, hY - 10, cx + 2.8, hY - 7.4]), { d: 0.3 }); hairCel(P([cx - 6.2, hY - 1, cx - 7.8, hY + 1.6, cx - 6.2, hY + 1.2]), { d: 0.3 }); }
      if (hc === 'short' || hc === 'pony') hairCel(P([cx - 0.6, hY - 7.6, cx + 1.4, hY - 9.8, cx + 2.4, hY - 7.4]), { d: 0.3 });
    }
    // beards and moustaches (in the hair colour)
    if (St.beard === 'full') {
      const bp = S([cx - 5.4, hY - 0.4, cx - 5.8, hY + 4, cx - 4.4, hY + 8.4, cx - 1.8, hY + 10.8, cx, hY + 11.8, cx + 1.8, hY + 10.8, cx + 4.4, hY + 8.4, cx + 5.8, hY + 4, cx + 5.4, hY - 0.4, cx + 4.4, hY + 2.6, cx + 2.4, hY + 2.6, cx, hY + 2.2, cx - 2.4, hY + 2.6, cx - 4.4, hY + 2.6]);
      hairCel(bp, { d: 1.6 }); inside(bp, () => { for (const x of [-3, -1, 1, 3]) ln([cx + x, hY + 5.4, cx + x * 0.8, hY + 9.6], hrS, 0.5); ln([cx - 3.6, hY + 4, cx - 2.4, hY + 6.4], hrH, 0.7); });
    } else if (St.beard === 'short') {
      const bp = S([cx - 5.1, hY + 0.6, cx - 5, hY + 4, cx - 3.4, hY + 6.6, cx, hY + 7.6, cx + 3.4, hY + 6.6, cx + 5, hY + 4, cx + 5.1, hY + 0.6, cx + 4.2, hY + 3.6, cx + 2.6, hY + 5, cx, hY + 5.4, cx - 2.6, hY + 5, cx - 4.2, hY + 3.6]);
      hairCel(bp, { d: 1 });
    } else if (St.beard === 'goatee') {
      hairCel(P([cx - 1.6, hY + 5, cx + 1.6, hY + 5, cx + 1.2, hY + 7.4, cx, hY + 8.4, cx - 1.2, hY + 7.4]), { d: 0.6 });
    }
    if (St.beard === 'full' || St.beard === 'short' || St.beard === 'stache' || St.beard === 'goatee') {
      const thin = St.beard === 'goatee';
      hairCel(P([cx - (thin ? 2.6 : 3.2), hY + 3.9, cx - 1.2, hY + 2.7, cx, hY + 3, cx + 1.2, hY + 2.7, cx + (thin ? 2.6 : 3.2), hY + 3.9, cx + 2.4, hY + (thin ? 3.7 : 4.3), cx, hY + 3.8, cx - 2.4, hY + (thin ? 3.7 : 4.3)]), { d: 0.4 });
    }
    // headwear
    if (hatSt) {
      const H = V(hatC), bd = L.band ? V(L.band) : shade(H, -0.4);
      const browShade = (y0, y1) => fill(P([cx - 5, y0, cx + 5, y0, cx + 4.6, y1, cx, y1 + 0.5, cx - 4.6, y1]), skS);
      if (hatSt === 'akubra' || hatSt === 'veil') {
        browShade(hY - 3, hY - 1.4);
        cel(P([cx - 5.4, hY - 3.8, cx - 4.8, hY - 9.2, cx - 2.2, hY - 10, cx, hY - 9, cx + 2.2, hY - 10, cx + 4.8, hY - 9.2, cx + 5.4, hY - 3.8]), H, { d: 1.6 });
        fill(P([cx - 5.3, hY - 6, cx + 5.3, hY - 6, cx + 5.4, hY - 4.4, cx - 5.4, hY - 4.4]), bd);
        ln([cx - 0.2, hY - 9, cx + 0.2, hY - 6.4], shade(H, -0.3), 0.5);
        cel(P([cx - 11.2, hY - 5.6, cx - 9.6, hY - 4.4, cx - 6, hY - 3.6, cx, hY - 3, cx + 6, hY - 3.6, cx + 9.6, hY - 4.4, cx + 11.2, hY - 5.6, cx + 10.6, hY - 3.2, cx + 6.6, hY - 1.8, cx, hY - 1.2, cx - 6.6, hY - 1.8, cx - 10.6, hY - 3.2]), H, { d: 1.2, hi: shade(H, 0.24) });
        ln([cx - 9.6, hY - 3.4, cx - 5, hY - 2.4, cx, hY - 2.1, cx + 5, hY - 2.4, cx + 9.6, hY - 3.4], shade(H, -0.32), 0.5);
      } else if (hatSt === 'fedora') {
        browShade(hY - 2.6, hY - 1.2);
        cel(P([cx - 4.8, hY - 3.4, cx - 4.4, hY - 9.8, cx - 1.4, hY - 10.6, cx, hY - 9.6, cx + 1.4, hY - 10.6, cx + 4.4, hY - 9.8, cx + 4.8, hY - 3.4]), H, { d: 1.6 });
        fill(P([cx - 4.7, hY - 5.8, cx + 4.7, hY - 5.8, cx + 4.8, hY - 3.8, cx - 4.8, hY - 3.8]), bd);
        cel(P([cx - 9, hY - 4.4, cx - 6, hY - 3.8, cx, hY - 3.4, cx + 6, hY - 3.8, cx + 9, hY - 5, cx + 8.2, hY - 3, cx + 4, hY - 1.6, cx, hY - 1.2, cx - 4, hY - 1.6, cx - 8.2, hY - 2.8]), H, { d: 1, hi: shade(H, 0.3) });
      } else if (hatSt === 'peaked') {
        cel(P([cx - 6.8, hY - 7.4, cx + 6.8, hY - 7.4, cx + 5.4, hY - 3.4, cx - 5.4, hY - 3.4]), H, { d: 1.4 });
        cel(E(cx, hY - 7.6, 7, 2.2), shade(H, 0.1), { d: 0.8 });
        fill(P([cx - 5.6, hY - 5.2, cx + 5.6, hY - 5.2, cx + 5.4, hY - 3.6, cx - 5.4, hY - 3.6]), bd);
        cel(E(cx, hY - 6.6, 1.2, 1.3), '#e0b848', { d: 0.4 });
        browShade(hY - 3, hY - 1.4);
        cel(P([cx - 5.4, hY - 3.8, cx + 5.4, hY - 3.8, cx + 4.4, hY - 1.8, cx, hY - 1.2, cx - 4.4, hY - 1.8]), '#1e1c22', { d: 0.6, hi: '#5a5a66' });
      } else if (hatSt === 'souwester') {
        cel(S([cx - 5.8, hY - 3, cx - 5.4, hY - 8, cx, hY - 10.2, cx + 5.4, hY - 8, cx + 5.8, hY - 3]), H, { d: 1.6, hi: shade(H, 0.45) });
        cel(P([cx - 9.4, hY - 1.4, cx - 6.4, hY - 3.8, cx, hY - 4.2, cx + 6.4, hY - 3.8, cx + 9.8, hY - 0.8, cx + 8.6, hY + 1, cx + 5, hY - 2, cx, hY - 2.4, cx - 5, hY - 2, cx - 8.4, hY + 0.6]), H, { d: 1, hi: shade(H, 0.45) });
        ln([cx - 2, hY - 9.2, cx - 3.6, hY - 6], shade(H, 0.6), 0.7);
      } else if (hatSt === 'hardhat') {
        cel(E(cx, hY - 3.2, 7.6, 1.5), shade(H, -0.06), { d: 0.6 });
        const dome = S([cx - 5.8, hY - 3.2, cx - 5.6, hY - 7.6, cx, hY - 10.2, cx + 5.6, hY - 7.6, cx + 5.8, hY - 3.2]);
        cel(dome, H, { d: 1.6, hi: shade(H, 0.4) }); inside(dome, () => { ln([cx, hY - 10, cx, hY - 3.4], shade(H, 0.3), 1.2); ln([cx + 0.7, hY - 10, cx + 0.7, hY - 3.4], shade(H, -0.2), 0.4); });
        if (St.lamp) { cel(tube([cx, hY - 6.6, cx, hY - 4.6], [2.6, 2.6]), '#4a4a50', { d: 0.4 }); fill(E(cx, hY - 5.6, 0.9, 0.9), '#fff6c0'); }
      } else if (hatSt === 'cap') {
        g.save(); if (kid) { g.translate(cx, hY); g.rotate(-0.12); g.translate(-cx, -hY); }
        browShade(hY - 2.8, hY - 1.4);
        const cr = S([cx - 6, hY - 2.6, cx - 5.8, hY - 6.6, cx - 2.6, hY - 8.8, cx + 2.6, hY - 8.8, cx + 5.8, hY - 6.6, cx + 6, hY - 2.6]);
        cel(cr, H, { d: 1.6 }); inside(cr, () => { ln([cx, hY - 8.6, cx, hY - 3], shade(H, -0.28), 0.45); ln([cx - 3.4, hY - 8, cx - 4.6, hY - 3], shade(H, -0.2), 0.4); ln([cx + 3.4, hY - 8, cx + 4.6, hY - 3], shade(H, -0.32), 0.4); });
        fill(E(cx, hY - 8.7, 0.8, 0.5), shade(H, 0.2));
        cel(P([cx - 5.8, hY - 3.6, cx + 5.8, hY - 3.6, cx + 7.6, hY - 2.4, cx + 4.2, hY - 1.2, cx, hY - 0.9, cx - 4.2, hY - 1.2, cx - 6.8, hY - 2.4]), shade(H, -0.04), { d: 0.8, hi: shade(H, 0.24) });
        g.restore();
      } else if (hatSt === 'beanie') {
        const low = look === 'grunt' || look === 'admin' ? 0.8 : 0;
        const bn = S([cx - 6, hY - 2 + low, cx - 6, hY - 6.4, cx - 3.4, hY - 9.2, cx + 3.4, hY - 9.2, cx + 6, hY - 6.4, cx + 6, hY - 2 + low]);
        cel(bn, H, { d: 1.6 }); inside(bn, () => { for (let x = -4.5; x <= 4.5; x += 1.5) ln([cx + x * 0.7, hY - 8.6, cx + x, hY - 3], shade(H, -0.16), 0.4); });
        cel(P([cx - 6.3, hY - 3.8 + low, cx + 6.3, hY - 3.8 + low, cx + 6.3, hY - 1.4 + low, cx - 6.3, hY - 1.4 + low]), shade(H, 0.12), { d: 0.8 });
        for (let x = -5.4; x <= 5.6; x += 1.2) ln([cx + x, hY - 3.4 + low, cx + x, hY - 1.8 + low], shade(H, -0.12), 0.35);
        if (St.pom) cel(E(cx, hY - 9.8, 2.4, 2.2), '#f4f4f4', { d: 0.8 });
        if (St.goggles) { ln([cx - 6.2, hY - 5.6, cx + 6.2, hY - 5.6], '#2a2a30', 1.2); for (const s of [-1, 1]) { cel(E(cx + s * 2.6, hY - 5.6, 2.3, 1.6), '#ff9a3a', { d: 0.6, hi: '#ffe0a0', line: '#2a2a30' }); } }
      }
      if (hatSt === 'veil') cel(E(cx, hY - 4, 9.6, 1.8), H, { d: 0.6 });
    }
  });

  const out = pplFinish(c, K.pal);
  // the face goes on last, pixel by pixel at the finer density: eyes with a bold upper lash, whites, a coloured iris
  // with a catchlight, brows, a shaded nose and the mouth; then glasses, stubble and the lines of age
  const o = out.getContext('2d'); o.setTransform(1, 0, 0, 1, 0, 0);
  const X = v => Math.round(v * M), R = (x, y, w, h, col) => { o.fillStyle = col; o.fillRect(x, y, w, h); };
  const hx = u => X(cx + u * HS), hy = v => X(hY + v * HS);
  const ey = hy(0.3), lash = '#1e1418', iris = V(lookEye(look), 1.3), irisD = shade(iris, -0.45), irisL = shade(iris, 0.3);
  const browC = old ? shade(hr, -0.12) : shade(hr, -0.3), heavy = !fem && !kid, mask = !!L.mask, narrow = mask || old || St.stern;
  const wr = St.wrinkles || 0, wrC = shade(sk, -0.2);
  for (const s of [0, 1]) {
    const x0 = hx(s ? 2.5 : -2.5) - 2, outer = s ? x0 + 4 : x0, inner = s ? x0 : x0 + 4, toP = s ? -1 : 1;   // eyes glance towards the player
    if (narrow) {
      R(x0, ey, 5, 1, '#f2ece4'); R(x0 + 1, ey, 3, 1, iris); R(x0 + 2 - toP * 0, ey, 1, 1, '#120c10');
      R(x0, ey - 1, 5, 1, lash); R(outer, ey, 1, 1, lash);
      R(x0 + 1, ey + 1, 3, 1, shade(sk, -0.12));
    } else {
      R(x0, ey, 5, 2, '#f8f4ee'); R(x0 + 1, ey, 3, 2, iris); R(x0 + 1, ey, 3, 1, irisD); R(x0 + 2, ey + 1, 1, 1, irisL);
      R(x0 + 2 - (s ? 0 : 0), ey, 1, 1, '#120c10'); R(x0 + (s ? 3 : 1), ey, 1, 1, '#ffffff');
      R(x0 - (s ? 0 : 0), ey - 1, 5, 1, lash); R(outer, ey, 1, 1, lash);
      if (fem && !old) R(s ? outer + 1 : outer - 1, ey - 2, 1, 1, lash);
      R(x0 + 1, ey + 2, 3, 1, shade(sk, -0.13));
    }
    // brows: level for most, drawn down at the middle for the hard cases, heavier on men
    const by = ey - 3, bw = heavy ? 2 : 1;
    if (cool || St.stern) { R(x0, by - bw + 1, 5, bw, browC); R(inner, by + 1, 1, 1, browC); R(outer, by - bw, 1, 1, browC); }
    else { R(x0, by - bw + 1, 5, bw, browC); R(outer + (s ? 1 : -1), by + 1, 1, 1, browC); }
    if (wr) { R(outer + (s ? 1 : -1), ey - 1, 1, 1, wrC); R(outer + (s ? 1 : -1), ey + 1, 1, 1, wrC); }
    if (wr > 1) R(x0 + 1, ey + 3, 3, 1, shade(sk, -0.1));
    if (St.glasses) {
      const gc = St.glasses; R(x0 - 1, ey - 2, 7, 1, gc); R(x0 - 1, ey + 3, 7, 1, gc); R(x0 - 1, ey - 1, 1, 4, gc); R(x0 + 5, ey - 1, 1, 4, gc);
      o.globalAlpha = 0.5; R(x0 + 3, ey + 2, 2, 1, '#ffffff'); o.globalAlpha = 1;
      if (s) R(hx(0) - 1, ey - 1, 3, 1, gc);
    }
  }
  const nx = hx(0), bearded = St.beard === 'full' || St.beard === 'short';
  if (!mask) {
    R(nx, ey + 2, 1, 2, shade(sk, -0.08)); R(nx + 1, ey + 2, 1, 3, skS); R(nx - 1, ey + 4, 3, 1, skS); R(nx - 1, ey + 3, 1, 1, skH);
    const my = St.beard && St.beard !== 'goatee' ? hy(4.7) : hy(3.9), lip = fxMix(shade(sk, -0.42), '#9a3030', 0.35), lipLo = fem || kid ? fxMix(shade(sk, -0.06), '#d87070', 0.3) : shade(sk, -0.1);
    if (bearded) { R(nx - 2, my, 5, 1, '#2a1a1a'); R(nx - 1, my + 1, 3, 1, fxMix(lip, '#c86060', 0.3)); }
    else if (St.grin) { R(nx - 3, my - 1, 1, 1, lip); R(nx + 3, my - 1, 1, 1, lip); R(nx - 2, my, 5, 1, '#5a1a20'); R(nx - 1, my, 3, 1, '#ffffff'); R(nx - 1, my + 1, 3, 1, '#c84a50'); }
    else if (L.smirk) { R(nx - 2, my, 4, 1, lip); R(nx + 2, my - 1, 2, 1, lip); R(nx - 1, my + 1, 2, 1, lipLo); }
    else if (St.stern) { R(nx - 2, my, 5, 1, lip); R(nx - 3, my + 1, 1, 1, lip); R(nx + 3, my + 1, 1, 1, lip); }
    else if (cool) { R(nx - 2, my, 5, 1, lip); R(nx - 1, my + 1, 3, 1, lipLo); }
    else { R(nx - 2, my, 5, 1, lip); R(nx - 3, my - 1, 1, 1, lip); R(nx + 3, my - 1, 1, 1, lip); R(nx - 1, my + 1, 3, 1, lipLo); }
    if (wr) { R(nx - 4, ey + 4, 1, 1, wrC); R(nx - 4, my - 1, 1, 1, wrC); R(nx + 4, ey + 4, 1, 1, wrC); R(nx + 4, my - 1, 1, 1, wrC); }
    if (wr > 1 && (!hatSt || hatSt === 'cap')) { R(hx(-2.4), hy(-3.2), hx(2.4) - hx(-2.4), 1, wrC); }
    if (fem || kid) { o.globalAlpha = 0.4; R(hx(-3.6) - 1, ey + 4, 3, 1, '#e8687a'); R(hx(3.6) - 1, ey + 4, 3, 1, '#e8687a'); o.globalAlpha = 1; }
    if (St.stubble) {
      const x0 = hx(-4.6), y0 = my - 1, id = o.getImageData(x0, y0, hx(4.6) - x0, hy(6.8) - y0 + 1), d = id.data, [r0, g0, b0] = hex2rgb(sk), [r1, g1, b1] = hex2rgb(skS), [sr, sg, sb] = hex2rgb(shade(sk, -0.17));
      for (let i = 0; i < d.length; i += 4) {
        const px = (i / 4) % id.width, py = Math.floor(i / 4 / id.width); if ((px + py * 3) % 4) continue;
        const near = (a, b, cc) => Math.abs(d[i] - a) + Math.abs(d[i + 1] - b) + Math.abs(d[i + 2] - cc) < 24;
        if (near(r0, g0, b0) || near(r1, g1, b1)) { d[i] = sr; d[i + 1] = sg; d[i + 2] = sb; }
      }
      o.putImageData(id, x0, y0);
    }
  }
  if (St.earring) { R(hx(5.3), hy(2.4), 2, 2, '#f4f0e8'); R(hx(5.3), hy(2.4), 1, 1, '#ffffff'); }
  if (hatSt === 'veil') {   // the beekeeper's veil hangs in front of the face
    const vid = o.getImageData(0, 0, out.width, out.height).data, y0 = hy(-1.6), y1 = X(shY - 0.6);
    for (let y = y0; y < y1; y++) {
      const t = (y - y0) / (y1 - y0), xl = Math.round(lerp(hx(-8.4), hx(-6.4), t)), xr = Math.round(lerp(hx(8.4), hx(6.4), t));
      o.globalAlpha = 0.34; for (let x = xl + 1; x < xr; x++) if ((x + y) % 2 === 0 && vid[(y * out.width + x) * 4 + 3]) R(x, y, 1, 1, '#3a3a32');
      o.globalAlpha = 0.8; R(xl, y, 1, 1, '#d8d4c4'); R(xr, y, 1, 1, '#a8a494');
    }
    o.globalAlpha = 1;
  }
  out._hd = HDQ;
  return PEOPLE_CACHE[look] = out;
}
// your ranger from behind, turned three-quarters away towards the field, and the send-out throw:
// 0 idle, 1 wind-up, 2 arm back, 3 swing, 4 release, 5 follow-through (arms as [elbow x, y, wrist x, y])
const PPL_THROW = [
  { r: [11.2, 10, 11.8, 17.4], rh: 'ball', l: [-11.6, 10, -11.8, 17.4], lean: 0, step: 0 },
  { r: [13.2, 8.6, 16.8, 13], rh: 'ball', l: [-11.8, 9.6, -12.8, 16.6], lean: -0.04, step: 0 },
  { r: [15.2, 3.2, 15.8, -4.8], rh: 'ball', l: [-13.6, 7, -17, 10.6], lean: -0.08, step: 0 },
  { r: [13, -3.8, 17.4, -9.6], rh: 'ball', l: [-13.6, 7.4, -16.6, 11.6], lean: 0.02, step: 1 },
  { r: [15.4, -0.8, 21.8, -4.6], rh: 'open', l: [-12.8, 9, -13, 16.2], lean: 0.08, step: 1, fly: 1 },
  { r: [13.8, 5.6, 18.8, 9.6], rh: 'open', l: [-12, 9.8, -11, 17], lean: 0.11, step: 1 },
  // 6: the battle stance: weight on the back leg, the charm held down at his side, the other hand up gripping the
  // brim of his hat (that arm is drawn after the head so the hand sits in front of the hat)
  { r: [11.6, 10.2, 12.4, 17.8], rh: 'ball', l: [-14.8, -1.8, -10.4, -12.4], lh: 'fist', hatHand: 1, lean: 0.04, step: 1, cool: 1 }
];
function personBack2(look, f = 0) {
  const key = look + '@b' + f;
  if (PEOPLE_CACHE[key]) return PEOPLE_CACHE[key];
  const L = Object.assign({}, LOOKS[look] || LOOKS.player, MODERN_LOOKS[look]), St = PEOPLE_STYLE[look] || {};
  const kid = KID_LOOKS.includes(look), coatLook = COAT_LOOKS.includes(look), top = St.top || (coatLook ? 'coat' : 'shirt');
  const hairSt = St.hair || (L.swept ? 'swept' : L.spiky ? 'spiky' : L.long ? 'long' : 'short');
  const hatC = L.hat || L.cap || L.beanie, hatSt = L.hat ? (St.hatStyle || 'akubra') : L.cap ? (St.hatStyle || 'cap') : L.beanie ? 'beanie' : null;
  const T = PPL_THROW[f] || PPL_THROW[0], M = 1.15 * (kid ? 0.82 : 1) * HDQ;
  const c = mkCanvas(Math.ceil(62 * M), Math.ceil(80 * M)), K = pplKit(c, M), { g, P, E, S, tube, cel, fill, ln, inside, band } = K;
  const cx = 31, hY = 13, shY = 24, HS = 1.08, V = pplVivid;
  const sk = L.skin, skS = fxMix(shade(sk, -0.2), '#a8403a', 0.12), skH = shade(sk, 0.12), skD = shade(skS, -0.22);
  const hr = L.hair, hrS = shade(hr, -0.3), hrH = shade(hr, 0.34), hrL = shade(hr, -0.55);
  const sh = V(L.shirt), pa = V(L.pants), so = V(L.shoes), light = col => { const [r, gg, b] = hex2rgb(col); return r + gg + b > 560; };
  const skinCel = (p, o) => cel(p, sk, Object.assign({ sh: skS, hi: skH, line: skD, d: 1.2 }, o));
  const hairCel = (p, o) => cel(p, hr, Object.assign({ sh: hrS, hi: null, line: hrL, d: 1.3 }, o));
  const slC = L.jacket ? V(L.jacket) : top === 'duster' ? '#6a4a30' : top === 'lab' ? '#f4f4f0' : sh;
  const sleeve = L.jacket ? 'long' : St.sleeve || ({ tee: 'short', polo: 'short', singlet: 'none', apron: 'rolled', overalls: 'rolled' })[top] || 'long';
  const longCoat = ['coat', 'lab', 'duster', 'rain'].includes(top), coatC = top === 'duster' ? '#6a4a30' : top === 'lab' ? '#f4f4f0' : sh;

  /* legs from behind: the right foot steps towards the field as the throw comes through, the left heel lifts */
  const st = T.step, legL = [cx - 4, 45, cx - 4.6, 58, cx - 4.8, 72 - st * 0.4], legR = st ? [cx + 4, 45, cx + 6, 56.6, cx + 7.4, 69.6] : [cx + 4, 45, cx + 4.8, 58, cx + 5.4, 72];
  const boot = St.boots, bare = St.legs === 'shorts' || St.legs === 'skirt';
  const heel = (ax, ay, up) => {
    const fy = ay + 2.3 - (up ? 0.6 : 0);
    if (boot) cel(tube([ax, ay - 5, ax, ay + 0.6], [5.4, 5]), so, { d: 1 });
    cel(S([ax - 2.9, fy + 1.4, ax - 2.9, fy - 1.2, ax, fy - 2, ax + 2.9, fy - 1.2, ax + 2.9, fy + 1.4]), so, { d: 1 });
    fill(P([ax - 2.6, fy + 0.6, ax + 2.6, fy + 0.6, ax + 2.4, fy + 2.2, ax - 2.4, fy + 2.2]), light(so) ? '#b8b0a4' : shade(so, -0.45));
    if (up) fill(P([ax - 2.4, fy + 2.2, ax + 2.4, fy + 2.2, ax + 2, fy + 3, ax - 2, fy + 3]), shade(so, -0.3));
  };
  for (const [pts, up] of [[legR, 0], [legL, st]]) {
    if (!boot) heel(pts[4], pts[5], up);
    if (bare) skinCel(tube(pts, [5.4, 4.2, 3.4]));
    if (!bare || St.legs === 'shorts') {
      const lp = St.legs === 'shorts' ? [pts[0], pts[1], lerp(pts[0], pts[2], 0.72), lerp(pts[1], pts[3], 0.72)] : pts;
      cel(tube(lp, St.legs === 'shorts' ? [7.6, 6.8] : [7.2, 5.8, 4.9]), pa, { d: 1.7 });
      if (!bare) { ln([pts[2] - 2, pts[3] + 0.2, pts[2], pts[3] - 0.4, pts[2] + 2, pts[3] + 0.2], shade(pa, -0.32), 0.55); ln([pts[2] - 1.6, pts[3] + 1.4, pts[2] + 1.4, pts[3] + 1.2], shade(pa, -0.26), 0.45); }
    }
    if (boot) heel(pts[4], pts[5], up);
  }
  if (St.legs === 'skirt') cel(P([cx - 7.4, 41.6, cx + 7.4, 41.6, cx + 10.4, 55.4, cx - 10, 55.6]), pa, { d: 2 });
  else {
    cel(P([cx - 7.6, 43.6, cx + 7.8, 43.6, cx + 6.4, 48, cx + 2.6, 50.4, cx, 51, cx - 2.6, 50.4, cx - 6.2, 48]), pa, { line: false, d: 1.6 });
    ln([cx + 0.2, 43.6, cx + 0.2, 50.6], shade(pa, -0.35), 0.5);
    for (const s of [-1, 1]) { const x0 = cx + s * 3.8 - 1.8; ln([x0, 45.6, x0, 48.4, x0 + 3.6, 48.4, x0 + 3.6, 45.6], shade(pa, -0.32), 0.45); fill(P([x0, 45.4, x0 + 3.6, 45.4, x0 + 3.6, 46.4, x0, 46.4]), shade(pa, -0.16)); }
  }

  /* the upper body leans with the throw */
  g.save(); g.transform(1, 0, -T.lean, 1, T.lean * 45, 0);
  const sL = [cx - 9.8, shY + 2], sR = [cx + 8, shY + 2.6];
  // long hair and coats hang behind everything else on the back
  const torso = P([cx - 2.6, shY - 1.4, cx - 7.8, shY - 0.6, cx - 10, shY + 2, cx - 9.4, shY + 7, cx - 7.4, 40.6, cx - 7.6, 44.2, cx + 7, 44.2, cx + 6.6, 40.6, cx + 8, shY + 7, cx + 8.4, shY + 2.4, cx + 6.8, shY - 0.4, cx + 3, shY - 1.4]);
  if (longCoat) {
    const hem = top === 'rain' ? 55 : top === 'lab' ? 60 : 63;
    const cp = P([cx - 2.6, shY - 1.4, cx - 7.8, shY - 0.6, cx - 10, shY + 2, cx - 9.4, shY + 7, cx - 7.6, 40.6, cx - 9, 46, cx - 11.4, hem, cx + 11, hem - 0.6, cx + 8.4, 46, cx + 6.6, 40.6, cx + 8, shY + 7, cx + 8.4, shY + 2.4, cx + 6.8, shY - 0.4, cx + 3, shY - 1.4]);
    cel(cp, coatC, { d: 2.4 });
    inside(cp, () => { ln([cx, 46, cx, hem], shade(coatC, -0.45), 0.6); fill(P([cx - 4.6, 46.4, cx - 6.4, hem + 1, cx - 3.8, hem + 1]), shade(coatC, -0.28)); fill(P([cx + 4, 46.4, cx + 5.4, hem + 1, cx + 7.2, hem + 1]), shade(coatC, -0.28)); });
    fill(P([cx - 7.6, 40.2, cx + 7, 40.2, cx + 7.1, 42.2, cx - 7.7, 42.2]), shade(coatC, -0.38));
  } else {
    const bot = ['hoodie', 'track', 'blouse', 'cardigan', 'puffer'].includes(top) ? 46.4 : 44.2;
    const tp = P([cx - 2.6, shY - 1.4, cx - 7.8, shY - 0.6, cx - 10, shY + 2, cx - 9.4, shY + 7, cx - 7.4, 40.6, cx - 7.8, bot, cx + 7.2, bot, cx + 6.6, 40.6, cx + 8, shY + 7, cx + 8.4, shY + 2.4, cx + 6.8, shY - 0.4, cx + 3, shY - 1.4]);
    if (top === 'singlet') { skinCel(torso, { d: 2 }); cel(P([cx - 5.6, shY - 1, cx + 5.4, shY - 1, cx + 7, shY + 6, cx + 6.8, 44.2, cx - 7.6, 44.2, cx - 7.6, shY + 6]), sh, { d: 2 }); }
    else cel(tp, L.jacket ? V(L.jacket) : sh, { d: 2.4 });
    const bc = L.jacket ? V(L.jacket) : sh;
    inside(tp, () => {
      // the yoke seam across the shoulders, a box pleat and the folds where the shirt tucks in
      ln([cx - 9, shY + 3.4, cx - 3, shY + 4.4, cx + 3, shY + 4.4, cx + 8.4, shY + 3.6], shade(bc, -0.3), 0.5);
      ln([cx - 0.4, shY + 4.4, cx - 0.4, 40.6], shade(bc, -0.24), 0.5);
      fill(P([cx - 6, 38.6, cx - 4.6, 41, cx - 6.8, 41]), shade(bc, -0.24)); fill(P([cx + 2.6, 38.4, cx + 3.8, 41, cx + 1.8, 41]), shade(bc, -0.24));
      ln([cx - 8.6, shY + 8, cx - 6, shY + 11], shade(bc, 0.18), 0.5);
    });
    if (top === 'hoodie') cel(S([cx - 5.4, shY - 1, cx + 5.4, shY - 1, cx + 5, shY + 6, cx, shY + 8.6, cx - 5, shY + 6]), shade(sh, 0.05), { d: 1 });
    if (!['hoodie', 'track', 'blouse', 'cardigan', 'puffer'].includes(top)) {
      fill(P([cx - 7.5, 41, cx + 6.9, 41, cx + 7, 43.2, cx - 7.6, 43.2]), shade(pa, -0.5));
      for (const x of [-5.4, -0.4, 4.6]) fill(P([cx + x - 0.4, 40.8, cx + x + 0.4, 40.8, cx + x + 0.4, 43.4, cx + x - 0.4, 43.4]), shade(pa, -0.2));
    }
  }
  // long hair falls down the back, a ponytail or plait down the middle
  const hairBack = hairSt === 'long' || hairSt === 'wavy';
  if (hairBack) hairCel(P([cx - 6.6, hY, cx + 7.2, hY, cx + 8, shY + 6, cx + 7.4, shY + 12, cx + 4.4, shY + 10.6, cx + 2, shY + 12.6, cx - 1, shY + 11, cx - 3.6, shY + 12.8, cx - 6.4, shY + 11, cx - 8, shY + 12.4, cx - 7.8, shY + 5]), { d: 2.2 });
  if (hairSt === 'pony') hairCel(tube([cx + 0.6, hY + 2, cx + 1.2, hY + 7, cx + 0.4, shY + 4, cx + 1.4, shY + 8], [3.6, 3.4, 2.6, 0.8]), { d: 1 });
  if (hairSt === 'plait') for (let k = 0; k <= 6; k++) hairCel(E(cx + 0.6 + (k % 2 ? 0.5 : -0.5), hY + 5 + k * 2.4, 1.6, 1.3, k % 2 ? -0.5 : 0.5), { d: 0.8 });

  /* the pack on your ranger's back: a leather pack with a flap and buckles, a bedroll on top, a side pocket and a tin mug */
  if (look === 'player') {
    for (const s of [-1, 1]) cel(tube([cx + s * 5, shY + 3, cx + s * 5.8, shY - 1], [2, 2]), '#5a3a22', { d: 0.5 });
    cel(S([cx - 9.2, shY + 9, cx - 9.4, shY + 15.6, cx - 7, shY + 16.6, cx - 6.4, shY + 9.6]), '#7a5030', { d: 0.8 });
    const pk = S([cx - 7.4, shY + 2.6, cx + 6.6, shY + 2.6, cx + 7.4, shY + 10, cx + 7, shY + 17.8, cx - 7.6, shY + 17.8, cx - 8.2, shY + 10]);
    cel(P([cx + 5.6, shY + 3, cx + 8.2, shY + 4.2, cx + 8.6, shY + 16.6, cx + 6.4, shY + 17.8]), '#5e3a20', { d: 0.6 });
    cel(pk, '#8a5a34', { d: 2, hi: '#a8784a' });
    const flap = S([cx - 7.2, shY + 2.8, cx + 6.6, shY + 2.8, cx + 6.8, shY + 8.6, cx + 4, shY + 10.4, cx - 4.6, shY + 10.4, cx - 7.4, shY + 8.6]);
    cel(flap, '#7a4c2a', { d: 1.4, hi: '#9a6a40' });
    for (const x of [-3.6, 3]) { fill(P([cx + x - 0.7, shY + 8, cx + x + 0.7, shY + 8, cx + x + 0.7, shY + 14.6, cx + x - 0.7, shY + 14.6]), '#4a2c18'); cel(P([cx + x - 1.1, shY + 10.6, cx + x + 1.1, shY + 10.6, cx + x + 1.1, shY + 12.2, cx + x - 1.1, shY + 12.2]), '#d8b048', { d: 0.4 }); }
    ln([cx - 7, shY + 15.4, cx, shY + 15.8, cx + 6.8, shY + 15.4], '#5a3820', 0.5);
    cel(tube([cx - 7.6, shY + 1.2, cx + 7, shY + 1.2], [3.4, 3.4]), '#2e6a4a', { d: 1 });
    for (const x of [-4.4, 3.8]) ln([cx + x, shY - 0.4, cx + x, shY + 2.8], '#4a2c18', 0.7);
    ln([cx + 6.8, shY + 13, cx + 8, shY + 14.6], '#5a5a5a', 0.4); cel(P([cx + 7, shY + 14.4, cx + 9.6, shY + 14.4, cx + 9.4, shY + 17.4, cx + 7.2, shY + 17.4]), '#a8b0b4', { d: 0.6 });
  }

  /* arms; hands seen from the back */
  const drawArm = (side, a, hand) => {
    const s = side < 0 ? sL : sR, pts = [s[0], s[1], cx + a[0], shY + a[1], cx + a[2], shY + a[3]];
    const ws = top === 'puffer' ? [6.4, 5.6, 4.8] : [5.2, 4.4, 3.8];
    const sub = t => t <= 1 ? [pts[0], pts[1], lerp(pts[0], pts[2], t), lerp(pts[1], pts[3], t)] : [pts[0], pts[1], pts[2], pts[3], lerp(pts[2], pts[4], t - 1), lerp(pts[3], pts[5], t - 1)];
    const t = sleeve === 'long' ? 2 : sleeve === 'rolled' ? 1.08 : sleeve === 'short' ? 0.55 : 0;
    if (t < 2) skinCel(tube(pts, [4.4, 3.8, 3.3]), { d: 1 });
    const scol = side > 0 ? shade(slC, -0.06) : slC;
    if (t > 0) {
      const sp = sub(t), n = sp.length / 2;
      cel(tube(sp, n === 2 ? [ws[0], lerp(ws[0], ws[1], t) + 0.5] : [ws[0], ws[1], lerp(ws[1], ws[2], t - 1)]), scol, { d: 1.3 });
      const ex = sp[sp.length - 2], ey = sp[sp.length - 1], an = Math.atan2(ey - sp[sp.length - 3], ex - sp[sp.length - 4]), px = -Math.sin(an), py = Math.cos(an), hw = (n === 2 ? ws[1] : ws[2]) / 2 + 0.2;
      const cc = L.lining || shade(scol, -0.24);
      ln([ex - Math.cos(an) * 0.8 - px * hw, ey - Math.sin(an) * 0.8 - py * hw, ex - Math.cos(an) * 0.8 + px * hw, ey - Math.sin(an) * 0.8 + py * hw], cc, 0.8, 'butt');
      if (n === 3) { ln([pts[2] - 1.2, pts[3] + 0.4, pts[2] + 0.6, pts[3] - 0.4], shade(scol, -0.32), 0.5); ln([lerp(pts[0], pts[2], 0.5) - 1, lerp(pts[1], pts[3], 0.5), lerp(pts[0], pts[2], 0.5) + 1.2, lerp(pts[1], pts[3], 0.5) + 0.8], shade(scol, -0.26), 0.45); }
    }
    const an = Math.atan2(pts[5] - pts[3], pts[4] - pts[2]), cs = Math.cos(an), sn = Math.sin(an), hx = pts[4] + cs * 1.6, hy = pts[5] + sn * 1.6;
    if (hand === 'pocket') { ln([hx - 2.2, hy - 0.6, hx, hy - 1.2, hx + 2, hy - 0.4], shade(pa, -0.55), 0.7); return; }   // the hand is in the back pocket
    if (hand === 'open') {   // fingers spread after the release
      for (const k of [-0.5, -0.15, 0.2, 0.5]) skinCel(tube([hx, hy, hx + Math.cos(an + k) * 3.6, hy + Math.sin(an + k) * 3.6], [1.2, 1]), { d: 0.3 });
      skinCel(E(hx, hy, 2.3, 2.1, an), { d: 0.6 });
      skinCel(tube([hx, hy, hx + Math.cos(an - 1.2) * 2.8, hy + Math.sin(an - 1.2) * 2.8], [1.3, 1.1]), { d: 0.3 });
      return;
    }
    if (hand === 'ball') K.charm(hx + cs * 1.2, hy + sn * 1.2 + (f === 0 ? 1.6 : 0));
    skinCel(E(hx, hy, 2.3, 2.6, an), { d: 0.8 });
    for (const k of [-0.7, 0.7]) ln([hx - sn * k + cs * 0.6, hy + cs * k + sn * 0.6, hx - sn * k + cs * 2, hy + cs * k + sn * 2], skD, 0.45);
  };
  if (!T.hatHand) drawArm(-1, T.l, T.lh || 'relax');
  // neck and scarf, then the head turned away so only a sliver of cheek and the near ear show
  skinCel(tube([cx + 0.4, hY + 4, cx, shY - 2.8], [5, 5.2]), { d: 1.6 });   // the neck stops under the collar and scarf
  if (L.scarf) { const sc2 = V(L.scarf); cel(tube([cx - 4.6, shY - 1.6, cx, shY - 1.2, cx + 4.6, shY - 1.8], [2.8, 2.8, 2.8]), sc2, { d: 0.8 }); cel(P([cx + 3.6, shY - 2.2, cx + 5.4, shY - 1.4, cx + 6.6, shY + 2.4, cx + 5, shY + 1.8]), shade(sc2, -0.1), { d: 0.6 }); }
  g.save(); g.translate(cx, hY); g.scale(HS, HS); g.translate(-cx, -hY);
  const hc = cx + 1.2;
  skinCel(S([hc - 5.2, hY - 1, hc - 5.2, hY - 5.6, hc - 2.6, hY - 7, hc + 2.6, hY - 7, hc + 5.2, hY - 5.6, hc + 5.4, hY - 1, hc + 5.2, hY + 3.6, hc + 3.6, hY + 6, hc, hY + 6.4, hc - 3.4, hY + 5.6, hc - 5, hY + 3.6]), { d: 1.6 });
  skinCel(E(hc - 5.2, hY + 1, 0.9, 1.5), { d: 0.4 });
  const bald = hairSt === 'bald', hp = P(bald ? [hc - 5.6, hY - 2, hc + 5, hY - 2, hc + 4.4, hY + 3.6, hc, hY + 5, hc - 4.6, hY + 3.6] : [hc - 5.6, hY + 0.4, hc - 6, hY - 3.4, hc - 4.6, hY - 6.8, hc - 1, hY - 7.8, hc + 2.6, hY - 7.4, hc + 4.6, hY - 5.2, hc + 3.6, hY - 1.6, hc + 2.6, hY + 0.6, hc + 2.6, hY + 4, hc + 2, hY + 5.8, hc + 1.2, hY + 4.8, hc, hY + 6.2, hc - 1.4, hY + 5, hc - 2.8, hY + 6, hc - 4, hY + 4.4, hc - 5.2, hY + 3.6]);
  hairCel(hp, { d: 1.6 });
  inside(hp, () => { band(hc - 1, hY - 4.4, 4.6, 3, Math.PI * 1.1, Math.PI * 1.7, 3, 1.1, hrH); for (const x of [-3, -0.6, 1.8]) ln([hc + x * 0.6, hY - 6, hc + x, hY - 1, hc + x * 1.1, hY + 4.4], hrS, 0.5); });
  if (hairSt === 'bun') hairCel(E(hc, hY - 3, 3.2, 2.8));
  if (hairSt === 'swept') hairCel(P([hc - 6, hY - 2, hc + 5.6, hY - 2, hc + 6.6, hY + 4, hc + 7.6, hY + 7.6, hc + 4.6, hY + 6.4, hc + 2.4, hY + 7.6, hc - 2.6, hY + 7.4, hc - 5, hY + 6.6, hc - 7.4, hY + 7.6, hc - 6.4, hY + 3.6]), { d: 1.6 });
  if (hairSt === 'spiky' || L.spiky || hairSt === 'swept') for (const [x, y, a] of [[-4, -5.6, -0.6], [-1.2, -7.4, -0.15], [1.8, -7.2, 0.35], [4.2, -5, 0.9]]) hairCel(P([hc + x - 1.6, hY + y + 1, hc + x + Math.sin(a) * 4, hY + y - Math.cos(a) * 4, hc + x + 1.6, hY + y + 1]), { d: 0.6 });
  // the cheek and near ear, past the hair
  skinCel(S([hc + 2.8, hY - 2, hc + 5.4, hY - 1.4, hc + 6, hY + 2.4, hc + 5, hY + 5.6, hc + 3, hY + 6, hc + 2.4, hY + 3]), { d: 0.5, hi: null });
  fill(P([hc + 5.6, hY + 0.6, hc + 6.1, hY + 2.4, hc + 5.4, hY + 4.2]), skS);
  skinCel(E(hc + 3.2, hY + 1.4, 1.1, 1.8), { d: 0.5 }); fill(E(hc + 3.1, hY + 1.5, 0.4, 0.9), skS);
  if (hatSt) {
    const H = V(hatC), bd = L.band ? V(L.band) : shade(H, -0.4), x = hc - 0.2;
    if (hatSt === 'akubra' || hatSt === 'veil' || hatSt === 'fedora' || hatSt === 'souwester') {
      cel(P([x - 5.4, hY - 3.8, x - 4.8, hY - 9.2, x - 2.2, hY - 10, x, hY - 9.4, x + 2.2, hY - 10, x + 4.8, hY - 9.2, x + 5.4, hY - 3.8]), H, { d: 1.8 });
      fill(P([x - 5.3, hY - 6, x + 5.3, hY - 6, x + 5.4, hY - 4.4, x - 5.4, hY - 4.4]), bd);
      cel(P([x - 11, hY - 5, x - 6, hY - 4.2, x, hY - 4, x + 6, hY - 4.2, x + 11.2, hY - 5.4, x + 10.2, hY - 3, x + 6, hY - 1.8, x, hY - 1.4, x - 6, hY - 1.8, x - 10.4, hY - 2.8]), H, { d: 1.2, hi: shade(H, 0.24) });
      ln([x - 9, hY - 2.8, x, hY - 2, x + 9, hY - 2.8], shade(H, -0.3), 0.5);
    } else if (hatSt === 'cap' || hatSt === 'peaked' || hatSt === 'hardhat') {
      cel(S([x - 6, hY - 2, x - 5.8, hY - 6.6, x - 2.6, hY - 8.8, x + 2.6, hY - 8.8, x + 5.8, hY - 6.6, x + 6, hY - 2]), H, { d: 1.6 });
      if (hatSt === 'cap') { fill(P([x - 1.6, hY - 3.4, x + 1.6, hY - 3.4, x + 1.6, hY - 2, x - 1.6, hY - 2]), sk); ln([x - 1.8, hY - 3.4, x + 1.8, hY - 3.4], shade(H, -0.3), 0.6); }
    } else if (hatSt === 'beanie') {
      cel(S([x - 6, hY - 1.8, x - 6, hY - 6.4, x - 3.4, hY - 9.2, x + 3.4, hY - 9.2, x + 6, hY - 6.4, x + 6, hY - 1.8]), H, { d: 1.6 });
      cel(P([x - 6.3, hY - 3.6, x + 6.3, hY - 3.6, x + 6.3, hY - 1.2, x - 6.3, hY - 1.2]), shade(H, 0.12), { d: 0.8 });
      if (St.pom) cel(E(x, hY - 9.8, 2.4, 2.2), '#f4f4f4', { d: 0.8 });
    }
  }
  g.restore();
  if (T.hatHand) drawArm(-1, T.l, T.lh || 'relax');
  drawArm(1, T.r, T.rh);
  // the charm leaving the hand
  if (T.fly) { ln([cx + 20, shY - 5.6, cx + 23.4, shY - 7.6], '#fff4c0', 0.8); K.charm(cx + 25.6, shY - 9); }
  g.restore();
  const out = pplFinish(c, K.pal);
  out._hd = HDQ;
  return PEOPLE_CACHE[key] = out;
}
// your ranger from behind (Modern only). Three takes on the back view, picked here:
//  'A' a classic three-quarter back: upright, a strong hat silhouette and a slim day pack
//  'B' a low ready stance: weight on the back leg, the charm held ready at the hip, a satchel across the back
//  'C' over the shoulder: side-on to the field, face and throwing side showing, a rucksack on one shoulder
const RANGER_BACK = 'A';
// The figure is posed as a small 3D rig (capsules, ellipsoids and a proper akubra) and ray-cast straight into
// pixels at twice the density, so it can really turn through the throw. Each pose is drawn once and cached.
const RANGER_RIG = (() => {
  const R2 = Math.PI / 180, SC = 1.25, M = SC * HDQ, CW = 92, CH = 88, RX = 46, RY = 85;   // canvas in figure units; the feet's spot in it
  const TILT = 14 * R2, CT = Math.cos(TILT), ST = Math.sin(TILT), DIR = [0, ST, CT];
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const len = a => Math.hypot(a[0], a[1], a[2]), nrm = a => mul(a, 1 / (len(a) || 1));
  // the sun is up to the left and a little behind us, so the back is lit and shadows sit on the right and underneath
  const LIGHT = nrm([-0.5, -0.72, -0.48]);
  // a body frame turned by yaw (0 = straight away from us, + = round to the right towards the field),
  // leaning forward by pitch and tipped towards its own right by roll (degrees)
  const frame = (yaw, pitch = 0, roll = 0) => {
    const y = yaw * R2, p = pitch * R2, q = roll * R2;
    const r = [Math.cos(y), 0, -Math.sin(y)], d = [0, 1, 0], f = [Math.sin(y), 0, Math.cos(y)];
    const d1 = sub(mul(d, Math.cos(p)), mul(f, Math.sin(p))), f1 = add(mul(f, Math.cos(p)), mul(d, Math.sin(p)));
    return { r: add(mul(r, Math.cos(q)), mul(d1, Math.sin(q))), d: sub(mul(d1, Math.cos(q)), mul(r, Math.sin(q))), f: f1 };
  };
  const at = (o, F, x, y, z) => [o[0] + F.r[0] * x + F.d[0] * y + F.f[0] * z, o[1] + F.r[1] * x + F.d[1] * y + F.f[1] * z, o[2] + F.r[2] * x + F.d[2] * y + F.f[2] * z];
  const loc = (p, o, F) => { const v = sub(p, o); return [dot(v, F.r), dot(v, F.d), dot(v, F.f)]; };
  const proj = p => [RX + p[0], RY + p[1] * CT - p[2] * ST];
  // two-bone reach: the joint bends towards the pole; the far end is pulled in if it is out of reach
  const ik = (S, W, L1, L2, pole) => {
    const v = sub(W, S), dl = Math.max(0.01, len(v)), dir = mul(v, 1 / dl), dd = Math.min(dl, L1 + L2 - 0.05);
    const a = (L1 * L1 - L2 * L2 + dd * dd) / (2 * dd), h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
    const pp = nrm(sub(pole, mul(dir, dot(pole, dir))));
    return [add(add(S, mul(dir, a)), mul(pp, h)), add(S, mul(dir, dd))];
  };
  const quad = (A, B, C) => {   // both roots of At^2 + Bt + C, smallest first
    if (Math.abs(A) < 1e-9) return Math.abs(B) < 1e-9 ? [] : [-C / B];
    const h = B * B - 4 * A * C; if (h < 0) return [];
    const s = Math.sqrt(h), t0 = (-B - s) / (2 * A), t1 = (-B + s) / (2 * A);
    return t0 < t1 ? [t0, t1] : [t1, t0];
  };

  /* --- shapes: each returns the nearest hit along a ray as { t, n (normal), l (local point) } ------------- */
  const hitE = (p, O, D, pos) => {   // ellipsoid
    const oc = sub(O, p.c), F = p.F, R = p.R;
    const o = [dot(oc, F.r) / R[0], dot(oc, F.d) / R[1], dot(oc, F.f) / R[2]], d = [dot(D, F.r) / R[0], dot(D, F.d) / R[1], dot(D, F.f) / R[2]];
    const ts = quad(dot(d, d), 2 * dot(o, d), dot(o, o) - 1); if (!ts.length) return null;
    const t = pos ? ts.find(x => x > 0.05) : ts[0]; if (t === undefined) return null;
    const u = [o[0] + d[0] * t, o[1] + d[1] * t, o[2] + d[2] * t];
    return { t, u, l: [u[0] * R[0], u[1] * R[1], u[2] * R[2]], n: nrm(add(add(mul(F.r, u[0] / R[0]), mul(F.d, u[1] / R[1])), mul(F.f, u[2] / R[2]))) };
  };
  const hitC = (p, O, D, pos) => {   // capsule (after Inigo Quilez's capsule intersection)
    const ba = sub(p.B, p.A), oa = sub(O, p.A), baba = dot(ba, ba), bard = dot(ba, D), baoa = dot(ba, oa), rdoa = dot(D, oa), oaoa = dot(oa, oa), r = p.r;
    const a = baba - bard * bard, b = baba * rdoa - baoa * bard, c = baba * oaoa - baoa * baoa - r * r * baba;
    let t = null;
    if (a > 1e-9) { const h = b * b - a * c; if (h >= 0) { const tt = (-b - Math.sqrt(h)) / a, y = baoa + tt * bard; if (y > 0 && y < baba && (!pos || tt > 0.05)) t = tt; } }
    if (t === null) {
      for (const E of [p.A, p.B]) {
        const oc = sub(O, E), bb = dot(D, oc), cc = dot(oc, oc) - r * r, h = bb * bb - cc;
        if (h >= 0) { const tt = -bb - Math.sqrt(h); if ((!pos || tt > 0.05) && (t === null || tt < t)) t = tt; }
      }
      if (t === null) return null;
    }
    const P = add(O, mul(D, t)), s = clamp(dot(sub(P, p.A), ba) / baba, 0, 1);
    return { t, s, n: nrm(sub(P, add(p.A, mul(ba, s)))) };
  };
  // the akubra: a creased crown (a gently tapered oval with a dent along the top) and a brim that curls up at
  // the sides and dips at the back, as a thin slab, all in the hat's own frame (u right, h up, w forward)
  const hitHat = (p, O, D, pos) => {
    const F = p.F, oc = sub(O, p.c), ou = dot(oc, F.r), oh = -dot(oc, F.d), ow = dot(oc, F.f), du = dot(D, F.r), dh = -dot(D, F.d), dw = dot(D, F.f);
    let best = null;
    const take = (t, n, part, l) => { if ((!pos || t > 0.05) && (!best || t < best.t)) best = { t, n, part, l }; };
    const { Ru, Rw, H, k, dent, Rt, Bu, Bw, bu, bw, th } = p.hat;
    const topH = u => H - dent + dent * u * u / (Rt * Rt), sc = h => 1 - k * h;
    // crown sides
    for (const t of quad(du * du / (Ru * Ru) + dw * dw / (Rw * Rw) - k * k * dh * dh, 2 * (ou * du / (Ru * Ru) + ow * dw / (Rw * Rw)) + 2 * k * dh * (1 - k * oh), ou * ou / (Ru * Ru) + ow * ow / (Rw * Rw) - (1 - k * oh) * (1 - k * oh))) {
      const u = ou + du * t, h = oh + dh * t, w = ow + dw * t;
      if (h >= 0 && h <= topH(u) && sc(h) > 0) { take(t, [2 * u / (Ru * Ru), 2 * k * sc(h), 2 * w / (Rw * Rw)], 'crown', [u, h, w]); break; }
    }
    // crown top
    const a2 = dent / (Rt * Rt), a0 = H - dent;
    for (const t of quad(a2 * du * du, 2 * a2 * ou * du - dh, a2 * ou * ou + a0 - oh)) {
      const u = ou + du * t, h = oh + dh * t, w = ow + dw * t, s = sc(h);
      if (u * u / (Ru * Ru) + w * w / (Rw * Rw) <= s * s) { take(t, [-2 * a2 * u, 1, 0], 'top', [u, h, w]); break; }
    }
    // brim: top and underside, then the rim
    const inB = (u, w) => u * u / (Bu * Bu) + w * w / (Bw * Bw) <= 1, hb = (u, w) => bu * u * u - bw * w * w;
    for (const c0 of [th / 2, -th / 2]) for (const t of quad(bu * du * du - bw * dw * dw, 2 * bu * ou * du - 2 * bw * ow * dw - dh, bu * ou * ou - bw * ow * ow + c0 - oh)) {
      const u = ou + du * t, w = ow + dw * t;
      if (inB(u, w)) { take(t, [-2 * bu * u * Math.sign(c0), Math.sign(c0), 2 * bw * w * Math.sign(c0)], c0 > 0 ? 'brim' : 'under', [u, oh + dh * t, w]); break; }
    }
    for (const t of quad(du * du / (Bu * Bu) + dw * dw / (Bw * Bw), 2 * (ou * du / (Bu * Bu) + ow * dw / (Bw * Bw)), ou * ou / (Bu * Bu) + ow * ow / (Bw * Bw) - 1)) {
      const u = ou + du * t, h = oh + dh * t, w = ow + dw * t;
      if (Math.abs(h - hb(u, w)) <= th / 2) { take(t, [u / (Bu * Bu), 0, w / (Bw * Bw)], 'rim', [u, h, w]); break; }
    }
    if (!best) return null;
    const [nu, nh, nw] = best.n; let n = nrm(add(add(mul(F.r, nu), mul(F.d, -nh)), mul(F.f, nw)));
    if (dot(n, D) > 0) n = mul(n, -1);
    best.n = n; return best;
  };
  // a rounded box: a box cut by an ellipsoid a little bigger than it, so the edges and corners come out soft
  const hitRB = (p, O, D, pos) => {
    const oc = sub(O, p.c), F = p.F, H = p.R, kf = p.kf;
    const o = [dot(oc, F.r), dot(oc, F.d), dot(oc, F.f)], d = [dot(D, F.r), dot(D, F.d), dot(D, F.f)];
    let tn = -1e9, tf = 1e9, ax = -1;
    for (let i = 0; i < 3; i++) {
      if (Math.abs(d[i]) < 1e-9) { if (Math.abs(o[i]) > H[i]) return null; continue; }
      const t1 = (-H[i] - o[i]) / d[i], t2 = (H[i] - o[i]) / d[i], a = Math.min(t1, t2), b = Math.max(t1, t2);
      if (a > tn) { tn = a; ax = i; } if (b < tf) tf = b;
    }
    const q = [o[0] / (H[0] * kf), o[1] / (H[1] * kf), o[2] / (H[2] * kf)], e = [d[0] / (H[0] * kf), d[1] / (H[1] * kf), d[2] / (H[2] * kf)];
    const ts = quad(dot(e, e), 2 * dot(q, e), dot(q, q) - 1); if (ts.length < 2) return null;
    const t = Math.max(tn, ts[0]), tx = Math.min(tf, ts[1]); if (t > tx || (pos && t < 0.05)) return null;
    const l = [o[0] + d[0] * t, o[1] + d[1] * t, o[2] + d[2] * t];
    let nl;
    if (ts[0] > tn) nl = [l[0] / (H[0] * H[0] * kf * kf), l[1] / (H[1] * H[1] * kf * kf), l[2] / (H[2] * H[2] * kf * kf)];
    else { nl = [0, 0, 0]; nl[ax] = -Math.sign(d[ax]); }
    return { t, l, u: [l[0] / H[0], l[1] / H[1], l[2] / H[2]], n: nrm(add(add(mul(F.r, nl[0]), mul(F.d, nl[1])), mul(F.f, nl[2]))) };
  };
  const HIT = { e: hitE, c: hitC, hat: hitHat, rb: hitRB };

  /* --- colours ------------------------------------------------------------------------------------------ */
  const Lk = LOOKS.player, V = pplVivid;
  const tonesOf = col => { const [r, gg, b] = hex2rgb(col), dk = r + gg + b < 200; return [col, shade(col, dk ? -0.32 : -0.24), shade(col, dk ? 0.16 : 0.15), shade(col, dk ? -0.5 : -0.48)]; };
  const sk = Lk.skin, skS = fxMix(shade(sk, -0.2), '#a8403a', 0.12);
  const COL = {
    skin: [sk, skS, shade(sk, 0.12), shade(skS, -0.22)],
    hair: tonesOf(Lk.hair), shirt: tonesOf(V(Lk.shirt)), pants: tonesOf(V(Lk.pants)), boot: tonesOf(V(Lk.shoes)),
    sole: tonesOf('#2a1c16'), hat: (() => { const t = tonesOf(V(Lk.hat)); t[2] = shade(V(Lk.hat), 0.24); return t; })(), band: tonesOf(V(Lk.band)),
    scarf: tonesOf(V(Lk.scarf)), belt: tonesOf('#5a3820'), buckle: tonesOf('#c8a040'),
    leather: (() => { const t = tonesOf('#8a5a34'); t[2] = '#a8784a'; return t; })(), flap: (() => { const t = tonesOf('#7a4c2a'); t[2] = '#9a6a40'; return t; })(),
    strap: tonesOf('#4a2c18'), metal: tonesOf('#a8b0b4'), gold: tonesOf('#d0a02e'), gem: ['#23a294', '#1a7a70', '#5ad0c0', '#10504a'],
    roll: tonesOf('#2e6a4a'), eye: ['#2a1c18', '#2a1c18', '#2a1c18', '#2a1c18'], white: ['#f4f0e8', '#d8d4c8', '#ffffff', '#a8a49a']
  };
  // the eye keeps one colour; everything else is shaded
  const FLAT = { eye: 1 };
  // how much light a surface needs to catch a highlight: dark cloth only on its lit edge, hair readily
  const HI_AT = { hair: 0.5, pants: 0.6, boot: 0.6 }, RIM = { pants: 1, boot: 1 };
  // tone index: 0 base, 1 shadow, 2 light, 3 line
  const SEAM = 0.46 / 2;   // half a line's width in figure units (one HD pixel)

  /* --- poses ----------------------------------------------------------------------------------------------
     pel: pelvis centre [x, y, z] (x right, y down, z away from us; the feet's spot on the ground is 0)
     hip / ch / hd: [yaw, pitch, roll] of hips, chest and head
     wR / wL: wrist from its shoulder [x, y, z]; eR / eL: which way the elbow points
     fR / fL: foot [x, z, yaw, heel raised (deg), lift off the ground]; kR / kL: which way the knee points
     hR / hL: 'charm', 'fist', 'open' or 'relax'; sc: the scarf tails' sway */
  const POSES = {
    // A: upright and easy, weight a little on the far leg, charm low at the thigh, looking at the foe
    A: { pel: [0.4, -29.4, 0], hip: [26, 0, -2], ch: [32, 0, 1], hd: [50, -3, 0],
      wR: [2.2, 18.2, -1.6], eR: [0.3, 0, -1], hR: 'charm', wL: [-1.4, 18.4, 0.6], eL: [-0.2, 0, -1], hL: 'relax',
      fR: [4.8, -1.2, 40, 0, 0], kR: [0.4, 0, 1], fL: [-4.2, 1.2, 18, 0, 0], kL: [0, 0, 1], sc: [0, 0, 0] },
    // B: crouched a little, the far foot forward towards the field, weight back, the charm ready at the hip
    B: { pel: [1.4, -27.4, -0.4], hip: [40, 6, -3], ch: [46, 9, 2], hd: [58, -6, 0],
      wR: [3.2, 12.2, -3.4], eR: [1, 0.2, -0.5], hR: 'charm', wL: [-1.2, 13.4, 6.4], eL: [-1, 0.6, -0.4], hL: 'fist',
      fR: [6.8, -3.2, 58, 0, 0], kR: [0.6, 0, 1], fL: [-2.6, 6.2, 34, 0, 0], kL: [0, 0, 1], sc: [0.6, 0, -0.4] },
    // C: side-on to the field, head turned to it in profile, the charm raised by the chest
    C: { pel: [0, -29.2, 0], hip: [60, 0, 0], ch: [66, 2, 0], hd: [94, -4, 0],
      wR: [2.6, -0.6, 4.4], eR: [0.4, 1, -0.6], hR: 'charm', wL: [0.6, 18, 1], eL: [0, 0, -1], hL: 'relax',
      fR: [3.4, -2.6, 74, 0, 0], kR: [0.5, 0, 1], fL: [-3, 3, 66, 0, 0], kL: [0, 0, 1], sc: [0, 0, 0] },
    // cool: the battle stance: feet planted wide, the charm held out at the foe, the free hand on the hip with the
    // elbow out, head turned to the fight and the scarf catching the wind
    cool: { pel: [1.2, -28.2, 0.2], hip: [36, 2, -4], ch: [50, 4, 3], hd: [70, -6, 0],
      wR: [11.5, -1.5, 9.5], eR: [0, 1, -0.2], hR: 'charm', wL: [-3, 12.2, 2.6], eL: [-1, 0.3, -0.6], hL: 'fist',
      fR: [7.6, -3.8, 54, 0, 0], kR: [0.6, 0, 1], fL: [-5.2, 4.6, 18, 0, 0], kL: [0, 0, 1], sc: [1.2, 0, -0.9] },
    /* the send-out throw (no longer used: the ranger holds a still pose and slides off instead) */
    // gather: weight sinks back onto the near leg, both hands bring the charm in to the chest
    gather: { pel: [2, -28.4, -1], hip: [20, 0, -4], ch: [6, -4, -4], hd: [46, -4, 0],
      wR: [9, 10, -4], eR: [0.4, 0.6, -0.6], hR: 'charm', wL: [-6, 4, 7], eL: [-1, 0.6, -0.4], hL: 'fist',
      fR: [5.6, -1.8, 50, 0, 0], kR: [0.4, 0, 1], fL: [-3.2, 2.6, 22, 18, 1.5], kL: [0, 0, 1], sc: [0, 0, 0] },
    // coil: the body winds away from the field, the far knee comes up, the throwing arm swings down and back
    coil: { pel: [2.8, -28, -1.6], hip: [4, 0, -6], ch: [-18, -8, -8], hd: [40, -6, 0],
      wR: [14.5, 5.5, -7], eR: [0, 1, -0.3], hR: 'charm', wL: [-12, -3, 9], eL: [-0.4, 1, -0.4], hL: 'open',
      fR: [5.8, -1.8, 50, 0, 0], kR: [0.4, 0, 1], fL: [-2.2, 3.4, 20, 30, 5.5], kL: [0.2, -0.3, 1], sc: [-0.6, 0, -0.6] },
    // cock: the far foot strides out towards the field, hips lead, the hand and charm come up behind the head
    cock: { pel: [1.8, -27.2, 3.6], hip: [44, -2, -2], ch: [6, -8, -6], hd: [56, -6, 0],
      wR: [6.5, -8.5, -4.5], eR: [1, 0.3, -0.1], hR: 'charm', wL: [-3, 9.5, 8], eL: [-1, 0.4, 0], hL: 'fist',
      fR: [5.6, -1.6, 58, 34, 0], kR: [0.6, 0, 1], fL: [-4.6, 10.4, 40, 0, 0], kL: [0, 0, 1], sc: [-1.4, 0.4, -1.2] },
    // release: shoulders whip round, the arm snaps out towards the field and the hand opens
    release: { pel: [1.4, -27.2, 6], hip: [76, 6, 0], ch: [88, 22, 6], hd: [78, -8, 0],
      wR: [13, -9, 11], eR: [0.2, 1, -0.4], hR: 'open', wL: [0.6, 12, -4.6], eL: [0, 0.2, -1], hL: 'fist',
      fR: [5.4, -0.6, 70, 46, 0], kR: [0.4, 0.2, 1], fL: [-4.6, 10.4, 44, 0, 0], kL: [0, 0, 1], sc: [-2, 0.6, -2] },
    // follow-through: the body carries on over the front leg, the arm sweeps down across, the back foot comes up
    follow: { pel: [0.4, -26.4, 8.4], hip: [92, 12, 2], ch: [104, 30, 6], hd: [84, -14, 0],
      wR: [10, 10, 6], eR: [0.6, 0.4, -1], hR: 'open', wL: [-1.4, 12.4, -4.6], eL: [0, 0, -1], hL: 'fist',
      fR: [6.6, 1, 86, 74, 5.2], kR: [0.4, 0.4, 1], fL: [-4.6, 10.4, 50, 0, 0], kL: [0, 0, 1], sc: [-2.4, 0.4, -1.8] },
    // turn: off the front foot and round to the left to make room for your Wildling
    turn: { pel: [-1.6, -28.6, 4.6], hip: [-26, 4, 0], ch: [-18, 6, 0], hd: [10, -4, 0],
      wR: [1.4, 15, 3.4], eR: [0, 0, -1], hR: 'open', wL: [-3.4, 14.4, -2.4], eL: [0, 0, -1], hL: 'fist',
      fR: [3.2, 3, 0, 0, 0], kR: [0, 0, 1], fL: [-4.6, 7.6, -40, 20, 0], kL: [0, 0, 1], sc: [1, 0, -0.6] },
    // a jog off to the left, two steps
    run1: { pel: [-0.6, -28.4, 0], hip: [-64, 12, 0], ch: [-60, 16, 0], hd: [-42, 0, 0],
      wR: [3.4, 10.4, 9], eR: [0, 0.4, -1], hR: 'fist', wL: [0.6, 10.6, -8.4], eL: [0, -0.4, 1], hL: 'fist',
      fR: [5.6, 0.8, -70, 30, 0.6], kR: [0, 0, 1], fL: [-6.4, -1.8, -70, 0, 4], kL: [-1, 0, 0.6], sc: [3, -0.6, 0] },
    run2: { pel: [-0.6, -28.4, 0], hip: [-64, 12, 0], ch: [-60, 16, 0], hd: [-42, 0, 0],
      wR: [-0.4, 10.6, -7.4], eR: [0, -0.4, 1], hR: 'fist', wL: [-2.6, 10.6, 8.6], eL: [0, 0.4, -1], hL: 'fist',
      fR: [-5.2, -1.4, -70, 0, 4], kR: [-1, 0, 0.6], fL: [3.6, 1.6, -70, 34, 0.6], kL: [0, 0, 1], sc: [3.4, -0.2, 0.4] }
  };
  // what each take wears and carries (the throw poses are shared, so every take can throw)
  const OUTFIT = { A: { pack: 'day', roll: 0 }, B: { pack: 'satchel', roll: 1 }, C: { pack: 'sling', roll: 1 } };

  /* --- build the rig for a pose --------------------------------------------------------------------------- */
  function build(opt, P) {
    const fit = OUTFIT[opt] || OUTFIT.A, roll = fit.roll, prims = [];
    const E = (c, F, a, b, cc, mat, grp) => prims.push({ k: 'e', c, F, R: [a, b, cc], rad: Math.max(a, b, cc), mat, grp });
    const C = (A, B, r, mat, grp) => prims.push({ k: 'c', A, B, r, mat, grp });
    const RB = (c, F, a, b, cc, kf, mat, grp) => prims.push({ k: 'rb', c, F, R: [a, b, cc], kf, rad: Math.hypot(a, b, cc), mat, grp });
    const pel = P.pel, Fh = frame(...P.hip), Fc = frame(...P.ch), Fd = frame(...P.hd);
    const waist = at(pel, Fh, 0, -4.6, 0), chestC = at(waist, Fc, 0, -7.2, 0);
    const Fw = frame((P.hip[0] + P.ch[0]) / 2, (P.hip[1] + P.ch[1]) / 2, (P.hip[2] + P.ch[2]) / 2);
    const neck = at(chestC, Fc, 0, -8.6, -0.3), head = add(neck, add(mul(Fd.d, -6.9), mul(Fd.f, 0.5)));
    const shR = at(chestC, Fc, 8.1, -6.2, -0.4), shL = at(chestC, Fc, -8.1, -6.2, -0.4);
    const hipR = at(pel, Fh, 3.9, 1.1, 0), hipL = at(pel, Fh, -3.9, 1.1, 0);
    const rig = { Fh, Fc, Fd, pel, chestC, head, neck };

    // torso: the shirt tucks into a belt; the material looks at where a point sits on the body
    const trunk = (h, p) => {
      const [x, y, z] = loc(p, pel, Fh);
      if (y > -4.5) {
        if (y < -3.0) return z > 3.4 && Math.abs(x) < 1.3 ? 'buckle' : Math.abs(Math.abs(x) - 3.4) < 0.4 && z < 0 ? 'belt3' : 'belt';
        const ax = Math.abs(x);
        if (z < 0 && y < 3 && ax > 1.4 && ax < 5.8 && (Math.abs(ax - 1.4) < SEAM * 2 || Math.abs(ax - 5.8) < SEAM * 2 || Math.abs(y + 1.9) < SEAM * 2)) return 'pants3';
        if (z < 0 && ax < SEAM * 1.5) return 'pants3';
        return 'pants';
      }
      const [cx, cy, cz] = loc(p, chestC, Fc);
      if (cz < 0 && Math.abs(cy + 3.4) < SEAM * 1.6 && Math.abs(cx) < 8) return 'shirt3';     // yoke seam across the shoulders
      if (cz < 0 && cy > -3.4 && Math.abs(cx) < SEAM * 1.4) return 'shirt3';                    // the pleat down the back
      if (y < -4.5 && y > -6.2 && z < 1 && (((x + 20) * 0.62) % 1) < 0.16) return 'shirt1';      // folds where it tucks in
      if (cz > 2.2 && cy > -4.4 && cy < -0.4 && Math.abs(Math.abs(cx) - 3.6) < 2 && (Math.abs(cy + 4.4) < SEAM * 2 || Math.abs(Math.abs(cx) - 3.6) > 1.6)) return 'shirt3';   // chest pocket flaps
      if (cz > 3 && Math.abs(cx) < SEAM * 1.6) return 'shirt3';                                    // the button placket
      return 'shirt';
    };
    E(at(pel, Fh, 0, 0.6, 0), Fh, 7.2, 4.8, 4.6, trunk, 'body');
    E(waist, Fw, 7.0, 5.2, 4.4, trunk, 'body');
    E(chestC, Fc, 8.2, 7.6, 4.9, trunk, 'body');
    // shoulders, with an epaulette across the top of each
    for (const s of [shR, shL]) E(add(s, mul(Fc.d, 0.3)), Fc, 2.7, 2.7, 2.7, (h, p) => { const [, cy] = loc(p, chestC, Fc); return cy < -8.2 ? 'shirt1' : 'shirt'; }, 'body');

    // legs and boots
    const leg = (hipJ, f, pole, side) => {
      const [fx, fz, fyaw, heel, lift] = f, Ff = frame(fyaw, heel), ankY = -2.7 - lift - Math.sin(heel * R2) * 3.4;
      const [knee, ank2] = ik(hipJ, [fx, ankY, fz], 13.4, 13.2, pole);
      C(hipJ, knee, 3.3, 'pants', 'thigh' + side);
      C(knee, ank2, 2.6, (h) => h.s > 0.8 ? (h.s < 0.84 ? 'boot3' : 'boot') : (h.s > 0.05 && h.s < 0.2 && Math.abs(h.s - 0.12) < 0.025 ? 'pants1' : 'pants'), 'shin' + side);
      E(at(ank2, Ff, 0, 0.6, 0), Ff, 2.6, 1.8, 2.6, 'boot', 'shin' + side);
      E(at(ank2, Ff, 0, 1.4, 1.6), Ff, 2.25, 1.45, 3.8, (h) => h.u[1] > 0.38 ? 'sole' : 'boot', 'foot' + side);
    };
    leg(hipR, P.fR, P.kR, 'R'); leg(hipL, P.fL, P.kL, 'L');

    // arms; hands as small fists or an open hand after the throw
    const arm = (sh, w, pole, hand, side) => {
      const W = add(sh, w), [el, wr] = ik(sh, W, 10.2, 9.2, pole), fd = nrm(sub(wr, el));
      C(sh, el, 2.35, 'shirt', 'arm' + side);
      C(el, wr, 1.95, h => roll ? (h.s < 0.3 ? (h.s < 0.06 || h.s > 0.24 ? 'shirt3' : 'shirt2') : 'skin') : (h.s > 0.86 ? (h.s < 0.9 ? 'shirt3' : 'shirt') : 'shirt'), 'fore' + side);
      // a hand frame: f along the forearm, r across the knuckles
      const up = Math.abs(fd[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], rr = nrm(cross3(up, fd)), dd = cross3(fd, rr), Fhd = { r: rr, d: dd, f: fd };
      if (hand === 'open') {
        E(add(wr, mul(fd, 1.9)), Fhd, 1.9, 0.95, 2.4, 'skin', 'hand' + side);
        C(add(wr, mul(fd, 0.8)), add(add(wr, mul(fd, 2.2)), mul(rr, side === 'R' ? -2 : 2)), 0.6, 'skin', 'hand' + side);
      } else E(add(wr, mul(fd, 1.6)), Fhd, 1.85, 1.6, 2.1, (h) => h.u[2] > 0.4 && Math.abs(h.u[1]) < 0.9 && ((h.u[0] * 4 + 8) % 1) < 0.18 ? 'skin3' : 'skin', 'hand' + side);
      if (hand === 'charm') {
        // the charm held in the fingers, turned to face us so the gem shows
        const cp = add(add(wr, mul(fd, 2.4)), [0, 0, -1.6]);
        E(cp, { r: [1, 0, 0], d: [0, 1, 0], f: [0, 0, 1] }, 1.95, 1.95, 0.6, (h) => { const q = Math.hypot(h.u[0], h.u[1]); return q < 0.24 && h.u[0] < 0 && h.u[1] < 0 ? 'white' : q < 0.56 ? 'gem' : 'gold'; }, 'charm');
        rig.charmAt = cp;
      }
      if (hand === 'open') rig.handAt = add(wr, mul(fd, 3.2));
      return wr;
    };
    rig.wR = arm(shR, P.wR, P.eR, P.hR, 'R'); arm(shL, P.wL, P.eL, P.hL, 'L');

    // neck, head (hair and face), ears, nose and jaw
    C(neck, add(head, mul(Fd.d, 2.6)), 2.15, 'skin', 'neck');
    const headMat = h => {
      const [x, y, z] = h.u, ang = Math.atan2(x, -z);
      if (z > 0.5 && y > -0.36 && y < 0.3) {   // the face: an eye and brow on each side
        for (const s of [-1, 1]) {
          const ex = x - s * 0.42, ey = y - 0.06;
          if (ex * ex / 0.012 + ey * ey / 0.02 < 1) return 'eye';
          if (Math.abs(ey + 0.2) < 0.05 && Math.abs(ex) < 0.2) return 'hair3';
        }
      }
      const nape = 0.5 + 0.09 * Math.sin(ang * 9);
      if (z < 0.3 && y < nape) return y < nape - 0.12 && ((ang * 3.2 + 20) % 1) < 0.14 ? 'hair1' : 'hair';
      if (y < -0.52) return 'hair';
      if (z < 0.48 && y < 0.24 && Math.abs(x) > 0.66) return 'hair';   // sideburns in front of the ears
      return 'skin';
    };
    E(head, Fd, 4.6, 5.5, 5.2, headMat, 'head');
    E(at(head, Fd, 0, 2.7, 1.7), Fd, 3.9, 3.2, 3.6, 'skin', 'head');
    E(at(head, Fd, 0, 0.9, 5.1), Fd, 0.95, 1.5, 1.2, 'skin', 'head');
    for (const s of [1, -1]) E(at(head, Fd, s * 4.6, 0.6, -0.3), Fd, 0.9, 1.75, 1.3, h => h.u[0] * s > 0.3 && Math.hypot(h.u[1], h.u[2]) < 0.5 ? 'skin1' : 'skin', 'ear');
    // a few locks of hair below the hat at the back of the neck
    for (const [x, y, z, r] of [[-2.2, 2.6, -3.9, 1.6], [0.4, 3.0, -4.2, 1.7], [2.8, 2.5, -3.6, 1.5]]) E(at(head, Fd, x, y, z), Fd, r, r * 0.9, r * 0.8, 'hair', 'head');

    // the akubra, sitting level on the head
    const Fhat = frame(P.hd[0], P.hd[1] * 0.5, P.hd[2]);
    prims.push({ k: 'hat', c: at(head, Fhat, 0, -2.8, -0.3), F: Fhat, rad: 12, grp: 'hat', hat: { Ru: 5.2, Rw: 6.1, H: 5.1, k: 0.036, dent: 1.2, Rt: 4.2, Bu: 10.6, Bw: 9.8, bu: 0.011, bw: 0.012, th: 0.8 },
      mat: h => h.part === 'crown' ? (h.l[1] < 1.7 ? (h.l[1] < 0.3 ? 'hat3' : 'band') : 'hat') : h.part === 'top' ? (Math.abs(h.l[0]) < 0.32 ? 'hat3' : 'hat') : h.part === 'rim' || h.part === 'under' ? 'hat1' : (Math.abs(Math.hypot(h.l[0] / 10.6, h.l[2] / 9.8) - 0.84) < 0.022 ? 'hat1' : 'hat') });
    rig.hatTop = at(head, Fhat, 0, -2.8 - 5.1, -0.3);

    // the scarf: knotted at the back of the neck with two short tails that sway with the throw
    E(at(chestC, Fc, 0, -8.3, 0.2), Fc, 3.7, 1.55, 3.4, 'scarf', 'scarf');
    const knot = at(chestC, Fc, 0.9, -8.0, -3.4), sw = P.sc || [0, 0, 0];
    E(knot, Fc, 1.3, 1.1, 1, 'scarf', 'scarf');
    C(knot, add(at(chestC, Fc, 0.2, -4.6, -4.8), sw), 0.85, 'scarf', 'scarf');
    C(knot, add(at(chestC, Fc, 2.4, -5.0, -4.6), mul(sw, 1.3)), 0.75, h => h.s > 0.5 && h.s < 0.58 ? 'scarf1' : 'scarf', 'scarf');

    // what your ranger carries
    if (fit.pack === 'day') {
      // a slim leather day pack worn high, with a flap, two buckled straps and a tin mug on the side
      const pc = at(chestC, Fc, -0.2, 0.6, -6.6);
      RB(pc, Fc, 4.9, 6.0, 2.0, 1.32, h => {
        const [x, y, z] = h.u;
        if (z > 0.2) return 'leather';
        if (Math.abs(Math.abs(x) - 0.42) < 0.075 && y > -0.2) return y > 0.12 && y < 0.3 ? 'buckle' : 'strap';
        if (y < -0.1) return Math.abs(y + 0.1) < 0.05 ? 'flap3' : 'flap';
        if (Math.abs(y - 0.72) < 0.045) return 'leather3';
        return 'leather';
      }, 'pack');
      C(at(chestC, Fc, -3.2, -5.6, -6.2), at(chestC, Fc, 3.2, -5.6, -6.2), 1.5, 'roll', 'pack');
      for (const s of [-1, 1]) { C(at(chestC, Fc, s * 3.4, -4.8, -5.4), at(chestC, Fc, s * 4.4, -7.4, -1.6), 0.8, 'strap', 'strapsh'); C(at(chestC, Fc, s * 4.4, -7.4, -1.6), at(chestC, Fc, s * 4.8, -4, 4.6), 0.8, 'strap', 'strapsh'); }
      C(at(chestC, Fc, 5.6, 3.4, -6.1), at(chestC, Fc, 5.8, 6.2, -6.0), 1.25, h => h.s < 0.14 ? 'metal3' : 'metal', 'mug');
    } else if (fit.pack === 'satchel') {
      // a leather satchel slung across the back from the right shoulder to the left hip
      const a = at(chestC, Fc, 4.4, -7.8, -0.4), b = at(chestC, Fc, 2.6, -4.2, -5.3), c = at(chestC, Fc, -3.4, 2.6, -5.1), d = at(pel, Fh, -6.4, -1.6, -2.6);
      C(a, b, 0.85, 'strap', 'strap'); C(b, c, 0.85, h => Math.abs(h.s - 0.5) < 0.06 ? 'buckle' : 'strap', 'strap'); C(c, d, 0.85, 'strap', 'strap');
      RB(at(pel, Fh, -7.6, 0.6, -1.2), Fh, 1.7, 3.4, 4.0, 1.3, h => {
        const [x, y, z] = h.u;
        if (y < -0.05 && x < 0.7) return Math.abs(y + 0.05) < 0.07 ? 'flap3' : 'flap';
        if (Math.abs(z) < 0.12 && y > -0.05 && y < 0.35) return 'buckle';
        return 'leather';
      }, 'pack');
    } else if (fit.pack === 'sling') {
      // a small rucksack hanging off the right shoulder by one strap
      const pc = at(chestC, Fc, 2.6, 1.8, -6.6), Fp = frame(P.ch[0] - 8, P.ch[1], P.ch[2] + 10);
      RB(pc, Fp, 4.2, 5.2, 2.0, 1.3, h => {
        const [x, y, z] = h.u;
        if (z > 0.2) return 'leather';
        if (y < -0.2) return Math.abs(y + 0.2) < 0.06 ? 'flap3' : 'flap';
        if (Math.abs(x) < 0.08 && y < 0.3) return y > 0.1 ? 'buckle' : 'strap';
        return 'leather';
      }, 'pack');
      C(at(chestC, Fc, 4.6, -3.6, -6.2), at(chestC, Fc, 5.4, -7.8, -1.2), 0.85, 'strap', 'strapsh');
      C(at(chestC, Fc, 5.4, -7.8, -1.2), at(chestC, Fc, 5.2, -2, 4.8), 0.85, 'strap', 'strapsh');
      E(at(chestC, Fc, -1.6, -3.8, -6.4), Fp, 2.8, 1.5, 1.4, 'roll', 'pack');
    }
    return { prims, rig };
  }
  function cross3(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }

  /* --- paint: cast a ray per pixel, shade in three tones, then line the edges where one part covers another ---- */
  function paint(opt, P) {
    const { prims, rig } = build(opt, P), w = Math.ceil(CW * M), h = Math.ceil(CH * M);
    const c = mkCanvas(w, h), g = c.getContext('2d'), id = g.createImageData(w, h), d = id.data;
    // screen boxes, so each pixel only tests the shapes that could cover it
    for (const p of prims) {
      let x0, x1, y0, y1;
      if (p.k === 'c') { const a = proj(p.A), b = proj(p.B); x0 = Math.min(a[0], b[0]) - p.r; x1 = Math.max(a[0], b[0]) + p.r; y0 = Math.min(a[1], b[1]) - p.r; y1 = Math.max(a[1], b[1]) + p.r; }
      else { const a = proj(p.c); x0 = a[0] - p.rad; x1 = a[0] + p.rad; y0 = a[1] - p.rad; y1 = a[1] + p.rad; }
      p.bx = [Math.max(0, Math.floor(x0 * M) - 1), Math.min(w - 1, Math.ceil(x1 * M) + 1), Math.max(0, Math.floor(y0 * M) - 1), Math.min(h - 1, Math.ceil(y1 * M) + 1)];
    }
    const hat = prims.find(p => p.k === 'hat');
    const N = w * h, owner = new Int16Array(N).fill(-1), depth = new Float32Array(N), key = new Array(N);
    let bx0 = w, bx1 = 0, by0 = h, by1 = 0;
    for (const p of prims) { bx0 = Math.min(bx0, p.bx[0]); bx1 = Math.max(bx1, p.bx[1]); by0 = Math.min(by0, p.bx[2]); by1 = Math.max(by1, p.bx[3]); }
    for (let py = by0; py <= by1; py++) for (let px = bx0; px <= bx1; px++) {
      const X = (px + 0.5) / M - RX, Y = (py + 0.5) / M - RY, O = [X, Y * CT, -Y * ST];
      let best = null, bi = -1;
      for (let i = 0; i < prims.length; i++) {
        const p = prims[i], b = p.bx; if (px < b[0] || px > b[1] || py < b[2] || py > b[3]) continue;
        const r = HIT[p.k](p, O, DIR); if (r && (!best || r.t < best.t)) { best = r; bi = i; }
      }
      if (!best) continue;
      const i = py * w + px, p = prims[bi], Pw = add(O, mul(DIR, best.t));
      let m = typeof p.mat === 'function' ? p.mat(best, Pw) : p.mat, tone = -1;
      // a material name may end in a digit to force a tone (1 shadow, 2 light, 3 line)
      const last = m.charCodeAt(m.length - 1); if (last >= 48 && last <= 57) { tone = last - 48; m = m.slice(0, -1); }
      if (tone < 0) {
        if (FLAT[m]) tone = 0;
        else {
          const v = dot(best.n, LIGHT);
          tone = v < 0.1 ? 1 : v > (HI_AT[m] || 0.74) && (!RIM[m] || best.n[0] < -0.5) ? 2 : 0;
          // the hat brim shades the face and neck under it
          if (tone !== 1 && (m === 'skin' || m === 'scarf') && hitHat(hat, Pw, LIGHT, true)) tone = 1;
        }
      }
      owner[i] = bi; depth[i] = best.t; key[i] = COL[m][tone];
    }
    // a dark line round the nearer part wherever one part passes in front of another
    const lineK = new Array(N);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x, o = owner[i]; if (o < 0) continue;
      const gp = prims[o].grp;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
        const j = yy * w + xx, oj = owner[j];
        if (oj >= 0 && prims[oj].grp !== gp && depth[j] - depth[i] > 1.3) { lineK[i] = 1; break; }
      }
    }
    const pal = new Set();
    for (let i = 0; i < N; i++) {
      if (owner[i] < 0) continue;
      let col = key[i];
      if (lineK[i]) { const k = COL_LINE.get(col); col = k || col; }
      const [r, gg, b] = hex2rgb(col); d[i * 4] = r; d[i * 4 + 1] = gg; d[i * 4 + 2] = b; d[i * 4 + 3] = 255; pal.add(col);
    }
    g.putImageData(id, 0, 0);
    const out = pplFinish(c, pal);
    out._hd = HDQ;
    // where the open hand and the hat sit, in canvas units, for the charm's flight and for layout checks
    if (rig.handAt) out._hand = proj(rig.handAt);
    if (rig.charmAt) out._charm = proj(rig.charmAt);
    out._top = proj(rig.hatTop);
    return out;
  }
  // any tone of a material maps to that material's line colour
  const COL_LINE = new Map();
  for (const k in COL) for (const t of COL[k]) if (!COL_LINE.has(t)) COL_LINE.set(t, COL[k][3]);

  const CACHE = {};
  const sprite = (opt, f) => { const k = opt + ':' + f; return CACHE[k] || (CACHE[k] = paint(opt, POSES[f === 'idle' ? opt : f])); };
  return { sprite, CACHE, POSES, RX, RY, CW, CH, M, SC, paint };
})();
function rangerOpt() { return RANGER_BACK === 'A' || RANGER_BACK === 'C' ? RANGER_BACK : 'B'; }
// the send-out, timed against battle.js's 18-frame slide (meTr.ox 0 to -110), as [until frame, pose]: a quick gather,
// a held wind-up, the arm coming over, the release held so it reads, the follow-through, a turn, then a jog off left
const RANGER_THROW = [[0.5, 'idle'], [1.5, 'gather'], [4.5, 'coil'], [5.5, 'cock'], [8.5, 'release'], [11.5, 'follow'], [12.5, 'turn']];
const RANGER_FRAMES = ['gather', 'coil', 'cock', 'release', 'follow', 'turn', 'run1', 'run2'];
const RANGER_SPOT = 58;   // a little left of the spot, so the hat clears the foe's party box during the intro
let RANGER_CHARM = null;
// the ranger holds one still battle stance through the intro (in the same style as Jarrah and everyone else),
// and slides off with it when the Wildling goes out
function drawRangerBack(cx, feetY) {
  const s = personBack2('player', 6), w = s.width / s._hd, h = s.height / s._hd;
  ctx.drawImage(s, Math.round(cx - 11 - w / 2), Math.round(feetY - h), w, h);
}
function fxMix(a, b, t) { const A = hex2rgb(a), B = hex2rgb(b); return rgb2hex(...A.map((v, i) => Math.round(v + (B[i] - v) * t))); }
