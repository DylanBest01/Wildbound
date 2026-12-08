'use strict';
/* =========================================================
   WILDBOUND — movefx.js   (Modern graphics only)
   Move effects: every move gets an animation picked from words in its name (its family: a bite, a falling log,
   a wave...) and its type (the material: fire, water, leaf...), drawn as shaded shapes at the canvas's full
   resolution. Each plays in four beats: a wind-up, the travel, the hit (with the target flinching) and an aftermath
   that lingers while the battle carries on.
   ========================================================= */

/* --- which effect a move gets ---------------------------------------------------------
   The first family whose words appear in the name wins, so the order matters (Coil Strike is a strike, not a
   coil; Dive Bomb is a dive, not a lobbed bomb). A move with none falls back on its type. */
const FX_WORDS = [
  [/\b(rang|boomerang)/i, 'rang'], [/(drain|\bsip\b|gulp|leech)/i, 'drain'], [/\b(hop|leap|pounce)\b/i, 'impact'],
  [/(bite|fang|chomp|jaw|snap|gnash|crunch|\bnip\b)/i, 'bite'], [/(claw|swipe|scratch|slash|rake|talon|cleaver|\bcut\b)/i, 'slash'],
  [/\b(lash|whip)/i, 'whip'], [/(squeeze|snare|web|thread|grip|pincer|wrap|\bcoil\b(?!\s+(strike|slam)))/i, 'bind'],
  [/(howl|wail|roar|screech|cackle|shriek|bellow)/i, 'roar'], [/(song|sing|\bhum\b|lullaby|chant|chirp|whistle)/i, 'song'],
  [/(drone|echo|rumble)/i, 'drone'], [/(\bdrop\b|\bfell\b|monolith|starfall|ambush)/i, 'drop'], [/(\begg\b|trinket)/i, 'lob'],
  [/(quake|stomp|slam|tremor|burrow|\bswim\b|landslip|giants)/i, 'quake'], [/(thunder|supercell|\bclap\b)/i, 'thunder'],
  [/(storm|swarm|flurry|hail|blizzard|whiteout|deluge|monsoon|pelt|blast)/i, 'storm'], [/(tide|surge|wave|\bwet\b)/i, 'wave'],
  [/(artesian|geyser|erupt|burst|\bboil\b)/i, 'geyser'], [/(inferno|wildfire|seedfire|spot fire|kiln)/i, 'blaze'],
  [/(spin|roll|whirl|willy|turbine)/i, 'spin'], [/(dive|swoop|spur|snatch)/i, 'dive'], [/(spear|spike|sting|lance|peck|thorn|horn)/i, 'stab'],
  [/(needle|quill|spine|barb|dart)/i, 'needles'], [/(\bjet\b|spray|spit|splash|scald)/i, 'spray'], [/(pulse|deep time)/i, 'pulse'],
  [/(beam|\bray\b|laser|light|glow|flash|shine|gleam|glint)/i, 'beam'], [/(wind|gust|gale|breeze|southerly|flap|\bfan\b|fluff)/i, 'wind'],
  [/(heal|rest\b|soothe|mend|recover|bloom)/i, 'heal'], [/(haze|dust|veil|smoke|fog)/i, 'haze'], [/(stare|grin|glare|leer|nose|mind)/i, 'glare'],
  [/(kick|punch|jab|hit|strike|smash|bash|butt|tackle|bump|\bram\b|charge|rush|crush|haymaker|send|bowl|thrash|rampage|hammer|club|two|slap|tail)/i, 'impact']
];
const FX_TYPE = { Blaze: 'fire', Reef: 'water', Bush: 'leaf', Volt: 'bolt', Earth: 'rock', Sky: 'wind', Venom: 'venom', Frost: 'ice', Spirit: 'spirit', Brawl: 'impact', Plain: 'plain', Apex: 'apex' };
function fxKind(mv) {
  for (const [re, k] of FX_WORDS) if (re.test(mv.name)) return k;
  return FX_TYPE[mv.type] || 'impact';
}
// each material's colours: [main, light, dark]
const FX_COL = { fire: ['#ff9a2a', '#ffe070', '#d8401a'], water: ['#4aa8f0', '#c8f0ff', '#2a6ad0'], leaf: ['#5ac04a', '#c8f080', '#2e8a3a'],
  bolt: ['#ffe040', '#ffffff', '#c8a010'], rock: ['#a88a62', '#d8c4a0', '#6a5438'], wind: ['#d8f0ff', '#ffffff', '#88b8d8'], venom: ['#a058d0', '#e0a8ff', '#6a2a90'],
  ice: ['#a8e8ff', '#ffffff', '#5aa8d8'], spirit: ['#b8a8ff', '#f0e8ff', '#7a68c8'], impact: ['#ffffff', '#fff0b0', '#f0a040'], apex: ['#f0a048', '#ffe6a0', '#7a4ad0'],
  plain: ['#e6e0ff', '#ffffff', '#9c92d0'] };
// the shape each material's particles take
const TYPE_PART = { fire: 'flame', water: 'drop', leaf: 'leaf', bolt: 'spark', rock: 'rock', wind: 'streak', venom: 'bubble', ice: 'shard', spirit: 'wisp', impact: 'star', apex: 'ember', plain: 'star' };
// words that change a move's colours, particles or projectile, so moves of one family and type still look their own
const FX_MOTIF = [
  [/moon/i, { col: ['#d8e0ff', '#ffffff', '#8890d0'], proj: 'moon' }], [/pearl/i, { col: ['#f6e8f0', '#ffffff', '#c09cc8'], proj: 'pearl', part: 'mote' }],
  [/star/i, { col: ['#ffd860', '#fff6c0', '#e8902a'], part: 'star', proj: 'star' }], [/(opal|aurora)/i, { rainbow: true }],
  [/\begg\b/i, { proj: 'egg' }], [/trinket/i, { proj: 'gem' }], [/seed/i, { proj: 'seed' }],
  [/mud/i, { col: ['#8a6440', '#c8a070', '#4e3620'], part: 'drop', proj: 'mud' }], [/(sand|ochre|drought)/i, { col: ['#e0a860', '#f8dca0', '#a8683a'], part: 'grit' }],
  [/soot/i, { col: ['#6a5c58', '#c8b8a8', '#2e2626'], part: 'ash' }], [/(boil|scald)/i, { steam: true }], [/moth/i, { part: 'moth', col: ['#c8b090', '#f0e4c8', '#8a7050'] }],
  [/(feather|flock|fluff|wing|peck|swoop|snatch)/i, { feather: true }], [/bone/i, { teeth: '#f4ecd8' }], [/crystal/i, { teeth: '#c8f4ff', part: 'shard' }],
  [/kelp/i, { kelp: true }], [/ghost/i, { col: ['#8ac8ff', '#e8f4ff', '#4a68d0'], part: 'flame', proj: 'fire' }],
  [/(dusk|night)/i, { col: ['#f09a9a', '#ffe0c0', '#6a4a9a'] }], [/(flower|petal|nectar|bloom|fan dance)/i, { petal: true }],
  [/web/i, { col: ['#f0f0f4', '#ffffff', '#a8a8b8'] }], [/magma/i, { col: ['#ff7a2a', '#ffd070', '#a82a10'] }]
];
const FX_RAINBOW = ['#ff8a9a', '#ffd070', '#8af0a0', '#7ac8ff', '#c8a0ff'];
function fxMotif(mv) { const o = {}; for (const [re, m] of FX_MOTIF) if (re.test(mv.name)) Object.assign(o, m); return o; }
function fxHash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; }

/* --- the move's context ---------------------------------------------------------------
   M carries everything a family needs: who hits whom, the colours, a random stream seeded by the move's name
   (so one move always looks the same, but two moves of a family differ a little), and the tweens still running. */
function fxCtx(b, side, mv) {
  const ts = side === 'me' ? 'foe' : 'me', cat = moveCat(mv), mo = fxMotif(mv);
  let typeK = FX_TYPE[mv.type] || 'impact'; if (typeK === 'plain' && cat === 'phys') typeK = 'impact';
  const col = mo.col || FX_COL[typeK] || FX_COL.impact, a = b.center(side), t = b.center(ts), d = Math.hypot(t.x - a.x, t.y - a.y);
  const v = b.vis[side], tv = b.vis[ts];
  const M = { b, side, ts, mv, cat, typeK, mo, col, a, t, dist: d, u: { x: (t.x - a.x) / d, y: (t.y - a.y) / d }, dir: side === 'me' ? 1 : -1, v, tv,
    part: mo.part || TYPE_PART[typeK] || 'star', pow: mv.pow || 0, big: (mv.pow || 0) >= 90, allin: !!mv.allin, r: rng(fxHash(mv.name)), pend: [], rt: 0,
    save: [v, tv].map(o => ({ o, ox: o.ox, oy: o.oy, sc: o.sc, white: o.white, clip: o.clip })) };
  M.ag = { x: a.x, y: a.y + 32 }; M.tg = { x: t.x, y: t.y + 32 };
  M.front = { x: a.x + M.u.x * 12, y: a.y + M.u.y * 12 - 4 };            // where a shot leaves the user (its mouth, roughly)
  let f = fxKind(mv); if (!FX_PLAY[f] || (cat !== 'status' && (f === 'haze' || f === 'glare'))) f = cat === 'phys' ? 'impact' : typeK === 'bolt' ? 'arc' : typeK === 'wind' ? 'wind' : 'shot';
  M.fam = f;
  M.P = o => fxPart(b, M.pc ? Object.assign({}, o, { col: M.pc() }) : o, col);
  if (mo.rainbow) M.pc = () => FX_RAINBOW[Math.floor(Math.random() * 5)];
  return M;
}
// the effect itself, played on the battle b from side (the user) at the other side
async function playMoveFx(b, side, mv) {
  const M = fxCtx(b, side, mv);
  try {
    if (M.cat === 'status') await fxStatus(M);
    else {
      if (M.allin) await fxAllIn(M);
      await FX_PLAY[M.fam](M);
      if (mv.drain && M.fam !== 'drain') await fxDrainBack(M);
      fxAfter(M);
    }
    await Promise.all(M.pend);
  } finally { fxDone(M); }
}
// put both Wildlings back as they were, and let any dimming fade out on its own
function fxDone(M) {
  for (const s of M.save) Object.assign(s.o, { ox: s.ox, oy: s.oy, sc: s.sc, white: s.white, clip: s.clip });
  if (M.dim) { M.dim.out = Game.frame; M.dim.life = M.dim.age + 12; }
}
// add a particle to battle b (col is the move's colours; max remembers the starting life for the fade)
function fxPart(b, o, col) {
  if (Array.isArray(o)) { const c = o; o = col; col = c; }   // the old (b, col, o) order still works
  const f = Object.assign({ vx: 0, vy: 0, life: 20, s: 2, col: col[0], cols: col, spin: Math.random() * 6.28 }, o); f.max = f.life; b.fx.push(f); return f;
}
// add a shape; it lives for life frames (counted by the game clock, not by how often the screen redraws),
// or until something sets dead. delay holds it back a few frames.
function fxAdd(b, o) { o.t0 = Game.frame + (o.delay || 0); o.age = 0; (b.mfx || (b.mfx = [])).push(o); return o; }
// move a shape, remembering where it has been for its trail
function fxMove(e, x, y) { (e.hist || (e.hist = [])).push(x, y); if (e.hist.length > (e.trail || 16)) e.hist.splice(0, 2); e.x = x; e.y = y; }
const fxEaseIn = k => k * k;
function fxTween(M, n, fn) { const p = tween(n, fn); M.pend.push(p); return p; }

/* --- the beats every attack shares --------------------------------------------------- */
// the hit: a flash, a burst star, speed spokes, a shock ring, the type's own splash and the target flinching
function fxHit(M, o = {}) {
  const b = M.b, x = o.x === undefined ? M.t.x : o.x, y = o.y === undefined ? M.t.y : o.y, pw = o.pw || (M.allin ? 1.5 : M.big ? 1.3 : M.pow >= 70 ? 1.12 : 1);
  fxAdd(b, { k: 'flash', x, y, r: 20 * pw, col: M.col[0], a: M.typeK === 'impact' || M.typeK === 'plain' ? 0.45 : 0.7, life: 9 });
  if (!o.noStar) fxAdd(b, { k: 'star', x, y, r: 14 * pw, col: M.typeK === 'impact' ? '#f0a040' : M.col[2], col2: M.col[1], life: 11, rot: M.r() * 6 });
  fxAdd(b, { k: 'spokes', x, y, r: 9 * pw, n: 10, col: M.col[1], life: 10, rot: M.r() * 6 });
  fxAdd(b, { k: 'ring', x, y, r: 5, grow: 2.2 * pw, col: '#ffffff', col2: M.col[0], life: 13 });
  if (M.allin && !o.noStar) { fxAdd(b, { k: 'tint', col: '#ffffff', a: 0.3, life: 6 }); fxAdd(b, { k: 'ring', x, y, r: 10, grow: 3.4, col: M.col[0], col2: M.col[1], life: 16, lw: 3.4 }); }
  if (!o.noBurst) fxBurst(M, x, y, pw);
  fxReact(M, o.react || pw, o.push);
  Game.shake = Math.max(Game.shake, Math.round(3 + (pw - 1) * 14));
}
// the target flinches: a white flash on its sprite, knocked back along the line of the hit and wobbling to rest
function fxReact(M, pw = 1, push = 1) {
  const tv = M.tv, d = M.dir, tok = ++M.rt; if (!tv.show) return;
  tv.white = 0.55 * Math.min(1, pw);
  fxTween(M, 14, k => {
    if (M.rt !== tok) return;
    const e = 1 - k; tv.ox = d * (2 + 4 * pw) * push * e * e * Math.cos(k * Math.PI * 3.2); tv.oy = -1.5 * pw * Math.sin(Math.min(1, k * 3) * Math.PI);
    tv.white = Math.max(0, 0.55 * Math.min(1, pw) - k * 4);
  });
}
// a short shiver for effects that sting rather than strike (sound, status)
function fxShiver(M, side, n = 16, amp = 1.2) { const v = M.b.vis[side]; fxTween(M, n, k => v.ox = Math.sin(k * n * 2.2) * amp * (1 - k)); }
// physical moves wind up (a crouch back), then dash in; quick moves blur in with after-images
async function fxLunge(M, dist = 22) {
  const { v, dir, b, a } = M;
  if (M.mv.prio) {
    await tween(6, k => {
      v.ox = dir * dist * easeOut(k); v.oy = -2 * Math.sin(k * Math.PI);
      if (Game.frame % 2 === 0) fxAdd(b, { k: 'ghost', side: M.side, ox: v.ox, oy: v.oy, col: M.col[0], a: 0.55, life: 10 });
    });
    return;
  }
  await tween(6, k => { v.ox = -dir * 5 * easeOut(k); v.oy = 2 * easeOut(k); });
  await tween(5, k => { v.ox = dir * (-5 + (dist + 5) * fxEaseIn(k)); v.oy = 2 * (1 - k); });
  for (let i = 0; i < 5; i++) M.P({ x: a.x - dir * 6 + dist * dir * 0.4, y: a.y - 14 + i * 7, vx: -dir * 2.6, vy: dir * 0.6, life: 8, col: '#ffffff', s: 1.8, streak: true });
}
async function fxBack(M, n = 9) { const { v } = M, x0 = v.ox, y0 = v.oy; await tween(n, k => { v.ox = x0 * (1 - easeOut(k)); v.oy = y0 * (1 - easeOut(k)); }); }
// magic moves gather themselves first: motes stream into a glowing orb in front of the user
async function fxCharge(M, n = 10, r = 6, keep = false) {
  const { b, front: c, col } = M, orb = fxAdd(b, { k: 'orb', x: c.x, y: c.y, r: 0, col, rb: M.mo.rainbow });
  await tween(n, k => {
    orb.r = r * easeOut(k);
    if (Game.frame % 2 === 0) for (let i = 0; i < 2; i++) { const an = Math.random() * 6.28, d = 18 + Math.random() * 8; M.P({ x: c.x + Math.cos(an) * d, y: c.y + Math.sin(an) * d, vx: -Math.cos(an) * d / 9, vy: -Math.sin(an) * d / 9, life: 9, s: 1.4, col: col[1], spark: true }); }
  });
  // unless the caller keeps it (a beam pours out of it), the orb is spent as the move leaves
  if (!keep) { orb.out = Game.frame; orb.life = Game.frame - orb.t0 + 6; }
  return orb;
}
// an all-in move: the screen darkens at the edges, the user swells with an aura of its type, then lets go
async function fxAllIn(M) {
  const { b, v } = M;
  M.dim = fxAdd(b, { k: 'dim', life: 999, a: 0.85 });
  fxAdd(b, { k: 'aura', side: M.side, col: M.col, life: 26 });
  fxAdd(b, { k: 'ring', x: M.ag.x, y: M.ag.y - 2, r: 6, grow: 2.4, flat: 0.32, col: M.col[0], col2: '#ffffff', life: 18 });
  Game.shake = Math.max(Game.shake, 6);
  await tween(20, k => {
    v.sc = 1 + 0.07 * Math.sin(Math.min(1, k * 1.4) * Math.PI); v.ox = Math.sin(k * 40) * 0.8;
    if (Game.frame % 2 === 0) { const an = Math.random() * 6.28; M.P({ x: M.a.x + Math.cos(an) * 24, y: M.ag.y - 4 + Math.sin(an) * 6, vy: -1.2 - Math.random(), life: 18, s: 2.2, [M.part === 'drop' || M.part === 'rock' || M.part === 'streak' ? 'mote' : M.part]: true, seed: Math.random() * 1e6 }); }
  });
  v.sc = 1; v.ox = 0;
}
// draining moves: motes of life are pulled out of the target and stream back into the user, who glows green
async function fxDrainBack(M) {
  const { b, a, t } = M;
  for (let i = 0; i < 9; i++) fxAdd(b, { k: 'mote', x0: t.x - 10 + Math.random() * 20, y0: t.y - 8 + Math.random() * 16, x1: a.x, y1: a.y, bend: (Math.random() - 0.5) * 60, dur: 18, col: i % 3 ? '#8af07a' : '#f0ffb0', life: 18, delay: i * 2 });
  await wait(24);
  fxAdd(b, { k: 'flash', x: a.x, y: a.y, r: 26, col: '#8af07a', life: 12 });
  for (let i = 0; i < 8; i++) M.P({ x: a.x - 18 + Math.random() * 36, y: a.y + 12 - Math.random() * 16, vy: -0.8 - Math.random() * 0.5, life: 22, col: i % 3 ? '#7ae88a' : '#ffffff', s: 2.2, [i % 3 ? 'plus' : 'star']: true });
  fxAdd(b, { k: 'ring', x: a.x, y: M.ag.y - 2, r: 8, grow: 1.4, flat: 0.32, col: '#a8ffb0', life: 18 });
  await wait(6);
}

/* --- the families --------------------------------------------------------------------- */
const FX_PLAY = {
  // a lunge and a solid hit; One-Two lands twice, Thrash About and friends three times
  async impact(M) {
    const nm = M.mv.name, n = /one-two/i.test(nm) ? 2 : /(thrash|rampage|flock)/i.test(nm) ? 3 : 1;
    await fxLunge(M);
    for (let i = 0; i < n; i++) {
      const o = n > 1 ? { x: M.t.x + (i - (n - 1) / 2) * 13 + (M.r() - 0.5) * 6, y: M.t.y - 8 + (i % 2) * 12, pw: i === n - 1 ? 1.15 : 0.85 } : {};
      fxHit(M, o);
      if (M.mo.feather) for (let j = 0; j < 4; j++) M.P({ x: M.t.x, y: M.t.y, vx: (Math.random() - 0.5) * 3, vy: -1 - Math.random(), g: 0.04, life: 26, col: '#f4f0e8', s: 2.4, feather: true });
      if (i < n - 1) { const v = M.v, x0 = v.ox; await tween(5, k => v.ox = x0 - M.dir * 8 * Math.sin(k * Math.PI)); }
    }
    await wait(7); await fxBack(M);
  },
  // claw marks rip across in quick succession; Cleaver Claw is one huge cut, Saw Slash four jagged ones
  async slash(M) {
    const nm = M.mv.name, big = /cleaver/i.test(nm), saw = /saw/i.test(nm), n = big ? 1 : saw ? 4 : 3, { b, t, dir } = M;
    await fxLunge(M, 18);
    for (let i = 0; i < n; i++) {
      const off = (i - (n - 1) / 2) * (saw ? 7 : 9);
      fxAdd(b, { k: 'slash', x: t.x + off, y: t.y - (big ? 22 : 18), dir, col: M.col[0], col2: M.col[2], len: big ? 50 : 38, w: big ? 1.7 : 1, saw, life: 16 });
      for (let j = 0; j < 3; j++) M.P({ x: t.x + off - 4 + j * 4, y: t.y - 6 + j * 7, vx: dir * (1 + Math.random() * 1.6), vy: (Math.random() - 0.5) * 2, life: 10, col: j % 2 ? '#ffffff' : M.col[1], s: 1.5, spark: true });
      if (i === n >> 1) fxHit(M, { noStar: true, pw: big ? 1.4 : undefined });
      await wait(saw ? 2 : 3);
    }
    await wait(8); await fxBack(M);
  },
  // jaws open wide and snap shut; the teeth take the move's material (ice, sparks, venom, crystal)
  async bite(M) {
    const { b, t, typeK } = M, n = M.allin || M.pow >= 85 ? 2 : 1;
    const teeth = M.mo.teeth || { ice: '#e4f8ff', bolt: '#fffbe0', venom: '#f8f0ff', spirit: '#f0ecff' }[typeK] || '#f6f2ea';
    if (M.cat === 'phys') await fxLunge(M, 14); else await fxCharge(M, 6, 4);
    for (let i = 0; i < n; i++) {
      const j = fxAdd(b, { k: 'jaws', x: t.x, y: t.y - 2, kk: 0, teeth, col: M.col, typeK, sc: (M.allin ? 1.3 : 1) * (i ? 1.12 : 1) });
      await tween(10, k => j.kk = k);
      fxHit(M, { noStar: i < n - 1, y: t.y - 2 });
      if (typeK === 'venom') for (let q = 0; q < 5; q++) M.P({ x: t.x - 12 + q * 6, y: t.y + 2, vy: 0.3, g: 0.1, life: 18, col: M.col[2], s: 1.8, drop: true });
      if (typeK === 'bolt') for (let q = 0; q < 3; q++) fxAdd(b, { k: 'bolt', x0: t.x - 16 + q * 16, y0: t.y - 10, x1: t.x - 10 + q * 10, y1: t.y + 10, seed: q * 7 + i, w: 0.6, life: 6, delay: q * 2 });
      if (typeK === 'ice' || M.mo.part === 'shard') for (let q = 0; q < 6; q++) { const an = q / 6 * 6.28; M.P({ x: t.x, y: t.y, vx: Math.cos(an) * 1.8, vy: Math.sin(an) * 1.8, life: 14, col: M.col[q % 2], s: 2.2, shard: true }); }
      await wait(5); j.dead = true;
    }
    if (M.cat === 'phys') await fxBack(M);
  },
  // a whip cracks out from the user; vines carry leaves, Aurora Lash is a ribbon of coloured light
  async whip(M) {
    const { b, v, dir, t } = M, style = M.mo.rainbow ? 'aurora' : M.typeK === 'leaf' ? 'vine' : 'plain';
    await tween(5, k => v.ox = -dir * 4 * easeOut(k));
    const w = fxAdd(b, { k: 'whip', ax: M.front.x, ay: M.front.y, tx: t.x + dir * 4, ty: t.y - 6, kk: 0, col: M.col, style, sw: M.r() < 0.5 ? 1 : -1 });
    await tween(8, k => { w.kk = easeOut(k); v.ox = dir * (-4 + 10 * k); });
    fxHit(M, { x: t.x + dir * 4, y: t.y - 6 });
    fxAdd(b, { k: 'star', x: t.x + dir * 4, y: t.y - 6, r: 9, col: '#ffffff', col2: M.col[1], life: 7 });
    if (style === 'vine') for (let i = 0; i < 6; i++) M.P({ x: t.x, y: t.y - 6, vx: (Math.random() - 0.5) * 3, vy: -Math.random() * 2, g: 0.05, life: 24, col: M.col[i % 3], s: 2.2, leaf: true });
    await wait(6);
    await tween(7, k => { w.al = 1 - k; w.kk = 1 + k * 0.3; });
    w.dead = true; await fxBack(M, 7);
  },
  // coils wind round the target and pull tight; webs and threads are shot across first
  async bind(M) {
    const { b, t, tv, typeK } = M, nm = M.mv.name, style = /web/i.test(nm) ? 'web' : /thread/i.test(nm) ? 'thread' : /magma/i.test(nm) ? 'magma' : typeK === 'spirit' ? 'spirit' : /pincer/i.test(nm) ? 'pincer' : 'rope';
    if (style === 'web' || style === 'thread') {
      const s = fxAdd(b, { k: 'strand', ax: M.front.x, ay: M.front.y, tx: t.x, ty: t.y, kk: 0, col: M.col, life: 22 });
      await tween(6, k => s.kk = k);
    } else if (M.cat === 'phys') { const v = M.v; await tween(6, k => v.ox = M.dir * 6 * easeOut(k)); }
    const c = fxAdd(b, { k: 'coil', x: t.x, y: t.y + 2, rx: 30, n: style === 'web' ? 4 : 3, col: M.typeK === 'impact' ? ['#c89a60', '#f0d8a8', '#7a5a38'] : M.col, style, kk: 0, life: 34 });
    if (style === 'magma' || style === 'spirit') fxAdd(b, { k: 'flash', x: t.x, y: t.y, r: 30, col: M.col[0], life: 26 });
    await tween(12, k => c.kk = easeOut(k));
    const sc0 = tv.sc; fxTween(M, 12, k => tv.sc = sc0 * (1 - 0.06 * Math.sin(k * Math.PI)));
    if (M.cat !== 'status') fxHit(M, { noStar: true, pw: 0.9, push: 0.4 });
    if (style === 'magma') for (let i = 0; i < 8; i++) M.P({ x: t.x - 16 + Math.random() * 32, y: t.y + 10 - Math.random() * 20, vy: -0.8 - Math.random(), life: 18, s: 2.2, flame: true });
    await wait(12);
    if (M.cat === 'phys') await fxBack(M, 6);
  },
  // sound you can see: crescents of sound roll out from the user and buffet the target
  async roar(M) {
    const { b, v, a, u, dist } = M, nm = M.mv.name, n = /(pack|elder)/i.test(nm) ? 5 : 4, big = M.big || /elder/i.test(nm);
    await tween(6, k => { v.oy = -3 * easeOut(k); v.sc = 1 + 0.05 * easeOut(k); });
    for (let i = 0; i < n; i++) {
      fxAdd(b, { k: 'sonic', x: a.x + u.x * 10, y: a.y + u.y * 10 - 6, ux: u.x, uy: u.y, sp: 6.5, r: 6 + i, dist: dist - 6, col: M.col, wavy: M.typeK === 'spirit', w: big ? 1.4 : 1, life: 26 });
      if (i === 0) Game.shake = Math.max(Game.shake, big ? 8 : 4);
      await wait(3);
    }
    fxTween(M, 8, k => { v.oy = -3 * (1 - k); v.sc = 1 + 0.05 * (1 - k); });
    await wait(Math.max(4, Math.round(dist / 6.5) - n * 3));
    if (M.cat === 'status') { fxShiver(M, M.ts); fxAdd(b, { k: 'ring', x: M.t.x, y: M.t.y, r: 8, grow: 1.6, col: M.col[1], life: 12 }); }
    else { fxHit(M, { noStar: true, pw: big ? 1.3 : 1 }); if (/elder|pack/i.test(nm)) for (let i = 0; i < 6; i++) M.P({ x: M.tg.x - 24 + i * 10, y: M.tg.y - 2, vx: (i - 2.5) * 0.3, vy: -0.4, life: 22, col: '#c8b898', s: 3.5, smoke: true }); }
    await wait(8);
  },
  // notes drift over on a lilting path and burst into sparkles
  async song(M) {
    const { b, a, t, col } = M;
    for (let i = 0; i < 2; i++) fxAdd(b, { k: 'ring', x: a.x, y: a.y - 4, r: 6, grow: 1.6, col: col[1], col2: col[0], life: 18, delay: i * 5 });
    for (let i = 0; i < 7; i++) fxAdd(b, { k: 'mote', note: true, x0: M.front.x, y0: M.front.y, x1: t.x - 10 + (i % 3) * 10, y1: t.y - 8 + (i % 2) * 10, bend: (i % 2 ? 1 : -1) * 20, wave: 6, dur: 24, col: i % 2 ? col[0] : col[2], life: 24, delay: i * 2 });
    await wait(26);
    if (M.cat === 'status') fxShiver(M, M.ts, 12, 0.8); else fxHit(M, { noStar: true, pw: M.big ? 1.2 : 0.9 });
    for (let i = 0; i < 6; i++) { const an = i / 6 * 6.28; M.P({ x: t.x, y: t.y, vx: Math.cos(an) * 1.4, vy: Math.sin(an) * 1.4 - 0.4, life: 16, col: col[i % 2], s: 2.4, note: true }); }
    await wait(8);
  },
  // a deep pulsing drone: rings throb out of the user and the target shudders with every one
  async drone(M) {
    const { b, a, t, col } = M;
    for (let i = 0; i < 4; i++) {
      fxAdd(b, { k: 'ring', x: a.x, y: a.y, r: 8, grow: 2.2, col: col[0], col2: col[1], life: 20, lw: 3 });
      fxAdd(b, { k: 'ring', x: t.x, y: t.y, r: 34, grow: -1.4, col: col[0], col2: col[1], life: 14, delay: 8 });
      await wait(4);
    }
    if (M.cat === 'status') fxShiver(M, M.ts, 18, 1); else fxHit(M, { noStar: true, pw: M.big ? 1.3 : 1 });
    for (let i = 0; i < 6; i++) M.P({ x: M.tg.x - 22 + i * 9, y: M.tg.y - 2, vx: (i - 2.5) * 0.2, vy: -0.3, life: 20, col: '#c8b898', s: 3, smoke: true });
    await wait(12);
  },
  // something heavy falls on the target out of the sky: its shadow grows first, then it lands
  async drop(M) {
    const { b, t, v, typeK } = M, nm = M.mv.name;
    const kind = /(tree|canopy)/i.test(nm) ? 'log' : /monolith/i.test(nm) ? 'slab' : /icicle/i.test(nm) ? 'icicle' : /firebrand/i.test(nm) ? 'brand' : /star/i.test(nm) ? 'star' : /ambush/i.test(nm) ? 'ghostmon' : typeK === 'ice' ? 'icicle' : 'boulder';
    const n = kind === 'icicle' ? 3 : kind === 'star' ? 5 : 1;
    if (M.cat === 'phys') fxTween(M, 10, k => v.oy = -8 * Math.sin(k * Math.PI));
    else await fxCharge(M, 8, 5);
    const sh = fxAdd(b, { k: 'shadow', x: t.x, y: M.tg.y - 1, r: 0, life: 40 });
    if (/canopy/i.test(nm)) for (let i = 0; i < 10; i++) M.P({ x: t.x - 30 + Math.random() * 60, y: t.y - 60 + Math.random() * 10, vx: (Math.random() - 0.5) * 0.6, vy: 1.4 + Math.random(), life: 40, col: M.col[i % 3], s: 2.4, leaf: true });
    await tween(9, k => sh.r = (kind === 'log' || kind === 'slab' ? 26 : 18) * k);
    for (let i = 0; i < n; i++) {
      const x = n > 1 ? t.x + (i - (n - 1) / 2) * (kind === 'star' ? 12 : 14) + (M.r() - 0.5) * 6 : t.x, y1 = t.y - 4 + (n > 1 ? (i % 2) * 8 : 0);
      const p = fxAdd(b, { k: 'proj', kind, x, y: -30, col: M.col, sc: kind === 'star' ? 1.1 : 1.15, side: M.side, spin: kind === 'star' ? 0.3 : 0, trail: 10, glow: kind !== 'boulder' && kind !== 'log' && kind !== 'slab' });
      const x0 = kind === 'star' ? x - M.dir * 40 : x, last = i === n - 1;
      const fall = tween(11, k => fxMove(p, lerp(x0, x, k), lerp(-30, y1, fxEaseIn(k)))).then(() => {
        p.dead = true; fxHit(M, { x, y: y1 + 4, pw: n > 1 ? (last ? 1.2 : 0.7) : M.big ? 1.5 : 1.25, noStar: n > 1 && !last });
        if (kind === 'log' || kind === 'slab' || kind === 'boulder') for (let j = 0; j < 7; j++) M.P({ x: x - 18 + j * 6, y: M.tg.y - 2, vx: (j - 3) * 0.4, vy: -0.4, life: 22, col: '#c8b898', s: 3.4, smoke: true });
        if (kind === 'log') for (let j = 0; j < 6; j++) M.P({ x, y: y1, vx: (Math.random() - 0.5) * 3, vy: -1.5 - Math.random(), g: 0.08, life: 26, col: ['#5ac04a', '#8ab05a', '#3e8a3a'][j % 3], s: 2.4, leaf: true });
      });
      M.pend.push(fall);
      if (kind === 'icicle' || kind === 'star') await wait(3);
    }
    await Promise.all(M.pend); sh.dead = true;
    await wait(8);
  },
  // a lobbed charge: it arcs high, lands, flashes once and goes off
  async lob(M) {
    const { b, t, front: a } = M, p = fxAdd(b, { k: 'proj', kind: M.mo.proj || 'egg', x: a.x, y: a.y, col: M.col, trail: 12 });
    await tween(18, k => { fxMove(p, lerp(a.x, t.x, k), lerp(a.y, t.y + 14, k) - Math.sin(k * Math.PI) * 44); p.rot = k * 9; });
    await tween(8, k => { fxMove(p, t.x + k * 4 * M.dir, t.y + 14 - Math.sin(k * Math.PI) * 6); p.blink = Math.floor(k * 6) % 2; });
    p.dead = true;
    fxAdd(b, { k: 'tint', col: '#ffffff', a: 0.3, life: 5 });
    fxHit(M, { y: t.y + 8, pw: 1.4 });
    for (let i = 0; i < 4; i++) { const an = i / 4 * 6.28 + 0.4; fxAdd(b, { k: 'bolt', x0: t.x, y0: t.y + 8, x1: t.x + Math.cos(an) * 26, y1: t.y + 8 + Math.sin(an) * 20, seed: i * 13, w: 0.7, life: 8 }); }
    await wait(10);
  },
  // the user leaps and stamps; a crack races along the ground and the earth heaves up under the target.
  // Burrowers sink into the ground instead and come up beneath the target.
  async quake(M) {
    const { b, v, t, tv, typeK, dir } = M, nm = M.mv.name, burrow = /(burrow|swim)/i.test(nm), giant = /giants/i.test(nm);
    const glow = typeK === 'bolt' || /thunder/i.test(nm) ? '#ffe040' : typeK === 'fire' ? '#ff8a3a' : M.mo.part === 'grit' ? '#f0b060' : typeK === 'apex' ? '#ffb050' : null;
    if (burrow) {
      v.clip = true; await tween(8, k => v.oy = 46 * fxEaseIn(k));
      for (let i = 0; i < 5; i++) M.P({ x: M.a.x - 16 + i * 8, y: M.ag.y - 2, vx: (i - 2) * 0.5, vy: -1.2, g: 0.08, life: 16, col: M.col[i % 3], s: 2.2, rock: true, seed: i * 99 });
    } else {
      await tween(7, k => v.oy = -12 * easeOut(k));
      await tween(4, k => v.oy = -12 * (1 - k * k));
      for (let i = 0; i < 6; i++) M.P({ x: M.a.x - 22 + i * 9, y: M.ag.y - 2, vx: (i - 2.5) * 0.5, vy: -0.4, life: 18, col: '#c8b898', s: 3, smoke: true });
    }
    Game.shake = Math.max(Game.shake, giant || M.allin ? 18 : M.big ? 14 : 10);
    if (giant) fxAdd(b, { k: 'shadow', x: t.x, y: M.tg.y - 1, r: 40, life: 20, foot: true });
    fxAdd(b, { k: 'crack', x0: M.ag.x + dir * 16, y0: M.ag.y - 3, x1: M.tg.x, y1: M.tg.y - 2, seed: fxHash(nm), grow: burrow ? 12 : 8, glow, w: M.big ? 1.4 : 1, life: 40 });
    if (burrow) for (let i = 0; i < 6; i++) { const k = i / 6; M.P({ x: lerp(M.ag.x, M.tg.x, k), y: lerp(M.ag.y, M.tg.y, k) - 2, vy: -0.6, life: 14 + i * 2, col: '#c8b898', s: 3, smoke: true }); }
    await wait(burrow ? 12 : 8);
    for (let i = 0; i < 9; i++) M.P({ x: t.x - 24 + Math.random() * 48, y: M.tg.y - 2, vx: (Math.random() - 0.5) * 1.6, vy: -2.2 - Math.random() * 1.6, g: 0.16, life: 22, s: 2.4 + (i % 3) * 0.8, col: M.col[i % 3], rock: true, seed: Math.random() * 1e6 });
    if (glow) for (let i = 0; i < 6; i++) M.P({ x: t.x - 18 + Math.random() * 36, y: M.tg.y - 2, vx: (Math.random() - 0.5) * 2, vy: -1.5 - Math.random() * 2, life: 12, col: glow, s: 1.6, spark: true });
    const ty0 = tv.oy; fxTween(M, 12, k => tv.oy = ty0 - 7 * Math.sin(k * Math.PI));
    fxHit(M, { y: t.y + 10, noStar: true, react: 0.6 });
    for (let i = 0; i < 8; i++) M.P({ x: M.tg.x - 28 + i * 8, y: M.tg.y - 2, vx: (i - 3.5) * 0.3, vy: -0.4, life: 24, col: '#b8a888', s: 3.4, smoke: true });
    if (burrow) await tween(8, k => v.oy = 46 * (1 - easeOut(k)));
    await wait(10); v.clip = false;
  },
  // storm clouds bank up over the target, then lightning splits the sky
  async thunder(M) {
    const { b, t } = M, n = M.allin ? 4 : M.big ? 3 : 2, cy = Math.max(10, t.y - 46);
    const cl = fxAdd(b, { k: 'cloud', x: t.x, y: cy, w: M.allin ? 60 : 46, a: 0, seed: fxHash(M.mv.name), life: 70 });
    await tween(12, k => { cl.a = k; cl.flick = Math.random() < 0.15; });
    cl.flick = false;
    for (let i = 0; i < n; i++) {
      const x0 = t.x + (M.r() - 0.5) * 30, x1 = t.x + (M.r() - 0.5) * 10;
      fxAdd(b, { k: 'bolt', x0, y0: cy + 4, x1, y1: t.y + 14, seed: i * 31 + 5, w: 1.3, branch: 3, life: 6 });
      fxAdd(b, { k: 'tint', col: '#fff8d0', a: 0.35, life: 5 });
      cl.flash = Game.frame;
      fxHit(M, { x: x1, y: t.y + 4, noStar: i < n - 1 });
      await wait(6);
    }
    fxAdd(b, { k: 'ring', x: t.x, y: M.tg.y - 2, r: 10, grow: 3, flat: 0.35, col: '#ffe040', col2: '#ffffff', life: 14 });
    await tween(8, k => cl.a = 1 - k); cl.dead = true;
  },
  // a gale of small things: sand, soot, moths and blizzards blow in sideways; hail and rain come down
  async storm(M) {
    const { b, t, dir, typeK } = M, nm = M.mv.name, sky = /(hail|deluge|monsoon|flurry)/i.test(nm), white = /(whiteout|blizzard)/i.test(nm);
    const part = /(deluge|monsoon)/i.test(nm) ? 'rain' : /hail/i.test(nm) ? 'shard' : typeK === 'ice' ? 'flake' : M.part;
    const tc = white ? '#ffffff' : M.mo.part === 'grit' ? '#e0a860' : M.mo.part === 'ash' ? '#2e2626' : part === 'rain' ? '#3a4a6a' : null;
    let cl = null;
    if (sky) { cl = fxAdd(b, { k: 'cloud', x: t.x, y: Math.max(10, t.y - 46), w: 54, a: 0, pale: typeK === 'ice', seed: 7, life: 80 }); await tween(8, k => cl.a = k); }
    else await fxCharge(M, 6, 4);
    const tn = tc ? fxAdd(b, { k: 'tint', col: tc, a: 0, life: 80 }) : null, N = M.allin ? 30 : 24;
    for (let f = 0; f < N; f++) {
      if (tn) tn.a = (white ? (M.allin ? 0.6 : 0.3) : 0.2) * Math.sin(Math.min(1, f / N * 1.3) * Math.PI);
      for (let i = 0; i < 3; i++) {
        const o = { s: part === 'moth' ? 2.4 : part === 'grit' ? 1.6 : 2, [part]: true, col: M.col[i % 3], seed: Math.random() * 1e6 };
        if (sky) Object.assign(o, { x: t.x - 46 + Math.random() * 92 - dir * 12, y: t.y - 44 + Math.random() * 6, vx: dir * 0.8, vy: part === 'rain' ? 6 : 3.4, life: 16 });
        else Object.assign(o, { x: t.x - dir * (80 + Math.random() * 30), y: t.y - 34 + Math.random() * 64, vx: dir * (5 + Math.random() * 2), vy: (Math.random() - 0.5) * 1.2, life: 26 });
        if (part === 'rain') o.col = '#c8e8ff';
        M.P(o);
      }
      if (f === 10 || f === 18) fxReact(M, 0.6, 0.5);
      if (sky && f % 3 === 0) M.P({ x: t.x - 28 + Math.random() * 56, y: M.tg.y - 4 - Math.random() * 30, life: 8, col: part === 'rain' ? '#e0f4ff' : M.col[1], s: 2, spark: true });
      await wait(1);
    }
    fxHit(M, { noStar: true });
    if (tn) tn.dead = true;
    if (cl) await tween(6, k => cl.a = 1 - k), cl.dead = true;
    await wait(6);
  },
  // a wave rears up beside the target and crashes over it
  async wave(M) {
    const { b, t, dir, v } = M, spirit = M.typeK === 'spirit', h = (M.allin ? 58 : M.big ? 50 : 40);
    if (M.cat === 'phys') fxTween(M, 16, k => v.ox = dir * 16 * Math.sin(k * Math.PI));
    const w = fxAdd(b, { k: 'wave', x: t.x - dir * 70, y: M.tg.y, dir, h: 0, col: M.col, kelp: M.mo.kelp, spirit, al: 1 });
    await tween(16, k => {
      w.x = lerp(t.x - dir * 74, t.x - dir * 4, k); w.h = h * easeOut(Math.min(1, k * 1.4)); w.curl = k;
      if (Game.frame % 2 === 0) M.P({ x: w.x + dir * 2, y: w.y - w.h * 0.9, vx: dir * (0.6 + Math.random()), vy: -0.6 - Math.random(), g: 0.12, life: 14, col: '#ffffff', s: 1.6, drop: !spirit, wisp: spirit });
    });
    fxHit(M, { noStar: true, y: t.y + 2, push: 1.4 });
    for (let i = 0; i < 18; i++) { const an = -Math.PI * (0.1 + 0.8 * Math.random()); M.P({ x: t.x + (Math.random() - 0.5) * 20, y: t.y - 4, vx: Math.cos(an) * 2.4 + dir, vy: Math.sin(an) * 3, g: 0.16, life: 22, col: M.col[i % 3 === 2 ? 2 : 0], s: 1.6 + Math.random(), drop: !spirit, wisp: spirit }); }
    if (M.mo.kelp) for (let i = 0; i < 5; i++) M.P({ x: t.x, y: t.y, vx: (Math.random() - 0.5) * 3, vy: -1 - Math.random(), g: 0.06, life: 26, col: '#3e8a4a', s: 2.6, leaf: true });
    fxAdd(b, { k: 'ring', x: t.x, y: M.tg.y - 2, r: 10, grow: 1.6, flat: 0.32, col: M.col[1], life: 18 });
    await tween(10, k => { w.al = 1 - k; w.h = h * (1 - 0.6 * k); w.x = t.x - dir * 4 + dir * 10 * k; });
    w.dead = true; await wait(4);
  },
  // the ground under the target bubbles, then a column of water (or steam) blasts up through it
  async geyser(M) {
    const { b, t, tv } = M, steam = M.mo.steam || M.typeK === 'fire';
    fxAdd(b, { k: 'ring', x: t.x, y: M.tg.y - 2, r: 6, grow: 1, flat: 0.32, col: M.col[1], life: 14 });
    for (let f = 0; f < 10; f++) { if (f % 2 === 0) M.P({ x: t.x - 14 + Math.random() * 28, y: M.tg.y - 2, vy: -0.4, life: 12, col: steam ? '#ffffff' : M.col[1], s: 1.8, bubble: true }); if (f === 0) Game.shake = 8; await wait(1); }
    const p = fxAdd(b, { k: 'pillar', x: t.x, y: M.tg.y, w: M.big ? 26 : 20, h: 0, col: steam ? ['#f4f4f4', '#ffffff', '#b8c0c8'] : M.col, style: steam ? 'steam' : 'water', al: 1 });
    const ty0 = tv.oy;
    await tween(7, k => { p.h = (M.allin ? 140 : 110) * easeOut(k); tv.oy = ty0 - 6 * k; });
    fxHit(M, { noStar: true, y: t.y - 4, react: 0.7 });
    for (let i = 0; i < 16; i++) M.P({ x: t.x + (Math.random() - 0.5) * 16, y: t.y - 40 - Math.random() * 20, vx: (Math.random() - 0.5) * 3, vy: -1 - Math.random() * 2, g: 0.15, life: 30, col: steam ? '#e8f0f8' : M.col[i % 2], s: 1.8, [steam ? 'smoke' : 'drop']: true });
    await wait(8);
    await tween(9, k => { p.al = 1 - k; p.w *= 0.96; tv.oy = ty0 - 6 * (1 - k); });
    p.dead = true;
  },
  // big fires: Wildfire races along the ground, Seedfire's seeds burst alight, Spot Fire rains embers,
  // Kiln Heat bakes the air shimmering, and Inferno throws up a pillar of flame
  async blaze(M) {
    const { b, t, a, dir } = M, nm = M.mv.name;
    if (/wildfire/i.test(nm)) {
      for (let f = 0; f < 16; f++) { const k = f / 15, x = lerp(M.ag.x + dir * 12, M.tg.x, k), y = lerp(M.ag.y, M.tg.y, k) - 2; for (let i = 0; i < 2; i++) M.P({ x: x + (Math.random() - 0.5) * 10, y, vx: (Math.random() - 0.5) * 0.5, vy: -0.8 - Math.random() * 1.4, life: 18 + rnd(8), s: 2.4 + Math.random(), flame: true }); await wait(1); }
    } else if (/seedfire/i.test(nm)) {
      for (let i = 0; i < 3; i++) {
        const p = fxAdd(b, { k: 'proj', kind: 'seed', x: M.front.x, y: M.front.y, col: M.col, trail: 8 }), tx = t.x + (i - 1) * 16, ty = t.y + 8 - (i % 2) * 10;
        M.pend.push(tween(12, k => { fxMove(p, lerp(M.front.x, tx, k), lerp(M.front.y, ty, k) - Math.sin(k * Math.PI) * 30); p.rot = k * 8; }).then(() => {
          p.dead = true; fxAdd(b, { k: 'flash', x: tx, y: ty, r: 20, col: M.col[0], life: 8 });
          for (let j = 0; j < 8; j++) M.P({ x: tx + (Math.random() - 0.5) * 10, y: ty + 4, vx: (Math.random() - 0.5) * 1.2, vy: -1 - Math.random() * 1.6, life: 16 + rnd(8), s: 2.4, flame: true });
        }));
        await wait(4);
      }
      await Promise.all(M.pend);
    } else if (/spot fire/i.test(nm)) {
      for (let i = 0; i < 5; i++) {
        const tx = t.x + (i - 2) * 11 + (M.r() - 0.5) * 6, ty = M.tg.y - 4 - (i % 2) * 8;
        fxAdd(b, { k: 'mote', ember: true, x0: M.front.x, y0: M.front.y, x1: tx, y1: ty, bend: -40 - i * 4, dur: 14, col: M.col[1], life: 14 });
        M.pend.push(wait(14).then(() => { for (let j = 0; j < 5; j++) M.P({ x: tx + (Math.random() - 0.5) * 6, y: ty, vx: (Math.random() - 0.5) * 0.6, vy: -0.8 - Math.random() * 1.2, life: 18 + rnd(10), s: 2.4, flame: true }); }));
        await wait(2);
      }
      await Promise.all(M.pend);
    } else if (/kiln/i.test(nm)) {
      await fxCharge(M, 6, 4);
      fxAdd(b, { k: 'heat', x: t.x, y: t.y, r: 34, col: M.col, life: 28 });
      for (let i = 0; i < 3; i++) fxAdd(b, { k: 'ring', x: t.x, y: t.y, r: 34, grow: -1.2, col: M.col[0], col2: M.col[1], life: 16, delay: i * 5, wavy: true, lw: 1 });
      await wait(14);
    } else {
      await fxCharge(M, 8, 6);
      for (let f = 0; f < 12; f++) { const an = f * 0.9; M.P({ x: t.x + Math.cos(an) * 26, y: t.y + 12 + Math.sin(an) * 8, vx: -Math.cos(an) * 0.8, vy: -1.2, life: 18, s: 2.6, flame: true }); await wait(1); }
    }
    // Inferno and Wildfire end in a pillar of flame; the others just catch
    if (!/(inferno|wildfire)/i.test(nm)) { fxHit(M, { y: t.y + 2 }); for (let i = 0; i < 8; i++) M.P({ x: t.x - 14 + Math.random() * 28, y: t.y + 14, vx: (Math.random() - 0.5) * 0.6, vy: -1 - Math.random(), life: 22, s: 2.6, flame: true }); await wait(12); return; }
    const p = fxAdd(b, { k: 'pillar', x: t.x, y: M.tg.y, w: M.allin ? 30 : 22, h: 0, col: M.col, style: 'fire', al: 1 });
    await tween(6, k => p.h = (M.allin ? 110 : 80) * easeOut(k));
    fxHit(M, { y: t.y + 2, pw: M.allin ? 1.6 : 1.3 });
    await wait(10);
    await tween(8, k => { p.al = 1 - k; }); p.dead = true;
  },
  // spinners: a willy-willy (dust devil) whirls across and swallows the target; rollers spin in and hit three times
  async spin(M) {
    const { b, t, a, v, dir } = M, nm = M.mv.name;
    if (/willy/i.test(nm)) {
      const w = fxAdd(b, { k: 'vortex', x: lerp(a.x, t.x, 0.3), y: lerp(M.ag.y, M.tg.y, 0.3), h: 0, col: M.col, life: 60, al: 1 });
      await tween(16, k => { w.x = lerp(lerp(a.x, t.x, 0.3), t.x, k); w.y = lerp(lerp(M.ag.y, M.tg.y, 0.3), M.tg.y, k); w.h = 56 * Math.min(1, k * 2); if (Game.frame % 2 === 0) M.P({ x: w.x + (Math.random() - 0.5) * 20, y: w.y - Math.random() * 40, vx: (Math.random() - 0.5) * 2, vy: -1, life: 14, col: '#c8a878', s: 1.6, grit: true }); });
      for (let i = 0; i < 3; i++) { fxReact(M, 0.6, 0.5); if (i === 2) fxHit(M, { noStar: true }); await wait(5); }
      await tween(8, k => w.al = 1 - k); w.dead = true;
      return;
    }
    const wh = fxAdd(b, { k: 'wheel', side: M.side, col: M.col, spikes: /spike/i.test(nm), al: 0, life: 80 });
    await tween(8, k => { wh.al = k; v.ox = -dir * 4 * k; });
    await tween(6, k => v.ox = dir * (-4 + 30 * fxEaseIn(k)));
    for (let i = 0; i < 3; i++) { fxHit(M, { x: M.t.x + (i - 1) * 6 * dir, y: M.t.y - 4 + (i % 2) * 6, pw: i === 2 ? 1.1 : 0.7, noStar: i < 2 }); await wait(4); }
    await tween(8, k => { v.ox = dir * 26 * (1 - easeOut(k)); wh.al = 1 - k; }); wh.dead = true;
  },
  // the user rises, then plunges in from above like a hawk, trailing its element
  async dive(M) {
    const { b, v, t, dir, typeK } = M, fire = typeK === 'fire', nm = M.mv.name;
    await tween(9, k => { v.oy = -24 * easeOut(k); v.ox = -dir * 6 * k; if (M.mo.feather && Game.frame % 3 === 0) M.P({ x: M.a.x, y: M.a.y + v.oy, vx: (Math.random() - 0.5), vy: 0.6, g: 0.02, life: 26, col: '#f4f0e8', s: 2.2, feather: true }); });
    const c = fxAdd(b, { k: 'comet', x0: t.x - dir * 44, y0: t.y - 52, x1: t.x, y1: t.y, kk: 0, col: M.col, life: 18, fire });
    await tween(5, k => { v.ox = lerp(-dir * 6, dir * 30, fxEaseIn(k)); v.oy = lerp(-24, -2, fxEaseIn(k)); c.kk = k; });
    fxHit(M, { pw: M.big ? 1.35 : 1.15, push: 1.2 });
    if (/snatch/i.test(nm)) for (let i = 0; i < 3; i++) fxAdd(b, { k: 'slash', x: t.x + (i - 1) * 8, y: t.y - 16, dir: -dir, col: M.col[0], col2: M.col[2], len: 32, w: 0.8, life: 14, delay: i * 2 });
    if (fire) for (let i = 0; i < 10; i++) M.P({ x: t.x + (Math.random() - 0.5) * 24, y: t.y + 6, vx: (Math.random() - 0.5) * 1.4, vy: -1 - Math.random() * 1.6, life: 18, s: 2.4, flame: true });
    await wait(6); await fxBack(M, 10);
  },
  // a jab with a point: beaks peck twice, Crown Spike thrusts three spines, Flower Spike's spikes burst up from the ground
  async stab(M) {
    const { b, t } = M, nm = M.mv.name, style = /(peck|bill)/i.test(nm) ? 'beak' : /tendril/i.test(nm) ? 'tendril' : 'spike';
    if (M.cat === 'mag') {
      await fxCharge(M, 8, 5);
      for (let i = 0; i < 5; i++) {
        const x = t.x + (i - 2) * 9, y = M.tg.y - 2 - (i % 2) * 5;
        fxAdd(b, { k: 'spike', x0: x, y0: y, x1: x + (i - 2) * 3, y1: y - 30 - (i === 2 ? 10 : 0), kk: 0, col: M.col, style: 'thorn', w: 4, life: 24, grow: 5, delay: i * 2 });
        if (M.mo.petal) for (let j = 0; j < 2; j++) M.P({ x, y: y - 20, vx: (Math.random() - 0.5) * 2, vy: -1 - Math.random(), g: 0.04, life: 26, col: j ? '#f8a8c8' : '#ffe0f0', s: 2.4, leaf: true, delay: i });
      }
      await wait(8); fxHit(M, { noStar: true, y: t.y + 6 }); await wait(14); return;
    }
    const n = style === 'beak' ? 2 : /crown/i.test(nm) ? 3 : 1;
    await fxLunge(M, 12);
    for (let i = 0; i < n; i++) {
      // the point drives in along the line of attack and out the far side of where it lands
      const sp = n === 3 ? (i - 1) * 0.4 : 0, an = Math.atan2(M.u.y, M.u.x) + sp, L = style === 'beak' ? 30 : 40, hx = t.x + (n === 3 ? (i - 1) * 8 : 0), hy = t.y - 2 + (style === 'beak' ? i * 6 - 3 : 0);
      fxAdd(b, { k: 'spike', x0: hx - Math.cos(an) * L, y0: hy - Math.sin(an) * L, x1: hx + Math.cos(an) * 8, y1: hy + Math.sin(an) * 8, kk: 0, col: M.col, style, w: style === 'beak' ? 4.5 : 3.4, life: 14, grow: 4 });
      await wait(4);
      fxHit(M, { noStar: n > 1 && i < n - 1, pw: n > 1 ? 0.8 : undefined });
      fxAdd(b, { k: 'star', x: t.x, y: t.y, r: 8, col: '#ffffff', col2: M.col[1], life: 7, rot: i });
      if (i < n - 1) await wait(3);
    }
    await wait(6); await fxBack(M);
  },
  // a fanned volley of quills, each with a thin trail
  async needles(M) {
    const { b, t, front: a } = M, n = M.big ? 9 : 7;
    await fxCharge(M, 6, 3);
    for (let i = 0; i < n; i++) {
      const tx = t.x - 14 + (i * 37 % 29), ty = t.y - 16 + (i * 23 % 30), p = fxAdd(b, { k: 'proj', kind: 'quill', x: a.x, y: a.y, col: M.col, trail: 6 });
      M.pend.push(tween(10, k => fxMove(p, lerp(a.x, tx, k), lerp(a.y, ty, k) - Math.sin(k * Math.PI) * (i % 3 - 1) * 6)).then(() => { p.dead = true; fxAdd(b, { k: 'star', x: tx, y: ty, r: 5, col: '#ffffff', col2: M.col[1], life: 6 }); }));
      if (i === n >> 1) M.pend.push(wait(10).then(() => fxHit(M, { noStar: true, pw: 0.9 })));
      await wait(2);
    }
    await Promise.all(M.pend); await wait(6);
  },
  // a jet: a stream of drops (or bubbles, embers, mud) pours from the user's mouth onto the target
  async spray(M) {
    const { b, t, front: a, typeK } = M, nm = M.mv.name, bub = /bubble/i.test(nm), mud = !!M.mo.proj && M.mo.proj === 'mud';
    const part = bub ? 'bubble' : typeK === 'fire' ? 'flame' : mud ? 'drop' : typeK === 'venom' ? 'drop' : 'drop', N = /(spit|splash)/i.test(nm) ? 12 : 16;
    if (M.cat === 'phys') { const v = M.v; fxTween(M, 18, k => v.ox = M.dir * 6 * Math.sin(k * Math.PI)); } else await fxCharge(M, 6, 4);
    const st = !bub && typeK === 'water' ? fxAdd(b, { k: 'stream', ax: a.x, ay: a.y, tx: t.x, ty: t.y, kk: 0, col: M.col, al: 1 }) : null;
    for (let f = 0; f < N; f++) {
      if (st) st.kk = Math.min(1, f / 6);
      for (let i = 0; i < 2; i++) { const sp = 10 + Math.random() * 2, dx = (t.x - a.x) / sp, dy = (t.y - a.y) / sp; M.P({ x: a.x, y: a.y, vx: dx + (Math.random() - 0.5) * 0.8, vy: dy + (Math.random() - 0.5) * 0.8 - 0.6, g: 0.06, life: Math.round(sp), col: M.col[(f + i) % 3 === 2 ? 2 : 0], s: bub ? 2.4 : 2, [part]: true }); }
      if (f === 8) fxReact(M, 0.6, 0.5);
      await wait(1);
    }
    await wait(8);
    fxHit(M, { noStar: true, pw: M.big ? 1.2 : 0.95 });
    if (M.mo.steam) for (let i = 0; i < 6; i++) M.P({ x: t.x - 16 + i * 6, y: t.y - 4, vx: (Math.random() - 0.5) * 0.4, vy: -0.6, life: 28, col: '#f0f4f8', s: 4, smoke: true });
    if (st) await tween(6, k => st.al = 1 - k), st.dead = true;
    await wait(4);
  },
  // rings of force roll across one after another; Deep Time's are clock faces, ticking
  async pulse(M) {
    const { b, a, t, u } = M, clock = /time/i.test(M.mv.name);
    await fxCharge(M, 8, 5);
    for (let i = 0; i < 3; i++) fxAdd(b, { k: 'pring', x0: M.front.x, y0: M.front.y, x1: t.x, y1: t.y, dur: 14, col: M.col, clock, life: 16, delay: i * 4, ux: u.x, uy: u.y });
    await wait(14);
    for (let i = 0; i < 3; i++) { fxReact(M, i === 2 ? 1.1 : 0.5, 0.6); fxAdd(b, { k: 'ring', x: t.x, y: t.y, r: 6, grow: 2.4, col: M.col[0], col2: M.col[1], life: 12 }); if (i === 2) fxHit(M, { noStar: !clock }); await wait(4); }
    if (clock) fxAdd(b, { k: 'clock', x: t.x, y: t.y, r: 22, col: M.col, life: 20 });
    await wait(8);
  },
  // a charged beam; the moon's carries a crescent, pearls bead along Pearl Beam, opals split into colours
  async beam(M) {
    const { b, t, front: a, mo } = M, style = mo.rainbow ? 'rainbow' : mo.proj === 'pearl' ? 'pearl' : mo.proj === 'moon' ? 'moon' : M.typeK === 'spirit' ? 'spirit' : 'plain';
    const orb = await fxCharge(M, 10, 6, true);
    const bm = fxAdd(b, { k: 'beam', a, t, col: M.col, w: 0, style });
    await tween(5, k => bm.w = k);
    fxHit(M, { noStar: true });
    for (let f = 0; f < 12; f++) { if (f % 3 === 0) { const an = Math.random() * 6.28; M.P({ x: t.x, y: t.y, vx: Math.cos(an) * 2.2, vy: Math.sin(an) * 2.2, life: 12, col: M.col[1], s: 2, spark: true }); } if (f === 6) fxReact(M, 0.7, 0.6); await wait(1); }
    await tween(7, k => { bm.w = 1 - k; orb.r = 6 * (1 - k); });
    bm.dead = true; orb.dead = true;
  },
  // gusts: curved strokes of wind sweep across, carrying leaves or feathers, and shove the target back
  async wind(M) {
    const { b, a, t, dir } = M, n = M.allin ? 8 : M.big ? 6 : 5, fe = M.mo.feather;
    if (M.cat === 'phys') { const v = M.v; fxTween(M, 14, k => v.ox = dir * 6 * Math.sin(k * Math.PI)); }
    for (let i = 0; i < n; i++) {
      const y0 = lerp(a.y, t.y, 0.12) - 12 + (i % 4) * 7;
      fxAdd(b, { k: 'arc', x: lerp(a.x, t.x, 0.12), y: y0, vx: (t.x - a.x) / 16, vy: (t.y - a.y) / 16, r: 9 + (i % 3) * 3, col: i % 2 ? '#ffffff' : M.col[2], spin: i * 0.6, life: 18, flip: dir, w: M.allin ? 1.5 : 1 });
      M.P({ x: lerp(a.x, t.x, 0.15), y: y0 - 4 + (i % 3) * 4, vx: (t.x - a.x) / 12, vy: (t.y - a.y) / 12, life: 12, col: M.col[2], s: 1, streak: true });
      M.P({ x: lerp(a.x, t.x, 0.2), y: y0 + 4, vx: (t.x - a.x) / 15, vy: (t.y - a.y) / 15 - 0.3, life: 18, col: fe ? '#f4f0e8' : M.typeK === 'spirit' ? M.col[1] : '#8ab05a', s: 2.2, [fe ? 'feather' : M.typeK === 'spirit' ? 'wisp' : 'leaf']: true });
      await wait(3);
    }
    await wait(10);
    fxHit(M, { noStar: true, push: 1.8, pw: M.allin ? 1.5 : 1 });
    for (let i = 0; i < 8; i++) M.P({ x: t.x - dir * 26, y: t.y - 16 + i * 4, vx: 3.4 * dir, life: 12, col: i % 2 ? '#ffffff' : M.col[2], s: 1, streak: true });
    await wait(6);
  },
  // a type-shaped projectile charges up, arcs across leaving a trail, and bursts
  async shot(M) {
    const { b, t, front: a, typeK } = M, kind = M.mo.proj || typeK, big = M.big ? 1.3 : M.pow >= 70 ? 1.12 : 1;
    await fxCharge(M, 8, 4 * big);
    const p = fxAdd(b, { k: 'proj', kind, x: a.x, y: a.y, col: M.col, sc: big, trail: 14, glow: true }), arc = 8 + M.r() * 12;
    await tween(15, k => {
      fxMove(p, lerp(a.x, t.x, k), lerp(a.y, t.y, k) - Math.sin(k * Math.PI) * arc);
      if (Game.frame % 2 === 0) M.P({ x: p.x, y: p.y, vx: (Math.random() - 0.5) * 0.6, vy: (Math.random() - 0.5) * 0.6 - (M.part === 'flame' ? 0.6 : 0), life: 12, col: M.col[1], s: 1.6, [M.part === 'star' ? 'mote' : M.part]: true, seed: Math.random() * 1e6 });
    });
    p.dead = true;
    fxHit(M);
    await wait(10);
  },
  // lightning that jumps straight from the user to the target, flickering three times; Glide Spark rides a ball of sparks
  async arc(M) {
    const { b, t, front: a } = M;
    if (/glide/i.test(M.mv.name)) return FX_PLAY.shot(M);
    await fxCharge(M, 8, 4);
    for (let i = 0; i < 3; i++) {
      fxAdd(b, { k: 'bolt', x0: a.x, y0: a.y, x1: t.x, y1: t.y, seed: i * 17 + 3, w: M.big ? 1.3 : 1, branch: 2, life: 4 });
      if (i === 0) fxHit(M, { noStar: true }); else fxReact(M, 0.6, 0.4);
      fxAdd(b, { k: 'tint', col: '#fff8c0', a: 0.18, life: 3 });
      await wait(5);
    }
    fxHit(M, { noStar: false, noBurst: true, react: 0.8 });
    await wait(8);
  },
  // a boomerang spins out to the target and back
  async rang(M) {
    const { b, a, t } = M, p = fxAdd(b, { k: 'proj', kind: 'rang', x: a.x, y: a.y, col: M.col, trail: 10, glow: false });
    await tween(14, k => fxMove(p, lerp(a.x, t.x, k), lerp(a.y, t.y, k) - Math.sin(k * Math.PI) * 18));
    fxHit(M, { pw: 0.9 });
    await tween(13, k => fxMove(p, lerp(t.x, a.x, k), lerp(t.y, a.y, k) + Math.sin(k * Math.PI) * 16));
    p.dead = true;
  },
  // a draining hit: a little shot of its type, then the life motes come home
  async drain(M) {
    const { b, t, front: a } = M, p = fxAdd(b, { k: 'proj', kind: M.mo.proj || M.typeK, x: a.x, y: a.y, col: M.col, sc: 0.8, trail: 10, glow: true });
    await tween(12, k => fxMove(p, lerp(a.x, t.x, k), lerp(a.y, t.y, k) - Math.sin(k * Math.PI) * 10));
    p.dead = true; fxHit(M, { pw: 0.9 });
    if (M.mo.petal) for (let i = 0; i < 6; i++) M.P({ x: t.x, y: t.y, vx: (Math.random() - 0.5) * 2.4, vy: -1 - Math.random(), g: 0.04, life: 24, col: i % 2 ? '#f8a8c8' : '#ffe070', s: 2.2, leaf: true });
    await fxDrainBack(M);
  },
  // healing (nothing uses it yet): green light and rising crosses around the user
  async heal(M) {
    const { a } = M;
    for (let i = 0; i < 12; i++) M.P({ x: a.x - 20 + Math.random() * 40, y: a.y + 14 - Math.random() * 10, vy: -1 - Math.random() * 0.5, life: 26, col: i % 3 ? '#7ae88a' : '#ffffff', s: 2.4, [i % 3 ? 'plus' : 'star']: true });
    fxAdd(M.b, { k: 'ring', x: a.x, y: M.ag.y - 2, r: 6, grow: 1.2, flat: 0.32, col: '#a8ffb0', life: 24 });
    await wait(24);
  }
};
// haze and glare only make sense as status moves; anything else that lands on them uses its type
FX_PLAY.haze = FX_PLAY.glare = null;

/* --- status moves ---------------------------------------------------------------------
   First the delivery (a song, a dazzling flash, a cloud of haze, a menacing look, a web), then a mark that says
   what it did: chevrons up or down, a shield for Defence, a rune for Magic, speed lines, dizzy stars for lost
   accuracy, and for ailments sparks, Zs, bubbles or flames. */
const FX_STAT = { atk: '#ff7a4a', def: '#5aa8f0', spd: '#7af0c0', mag: '#d08aff', wrd: '#c8b0ff', acc: '#f0e070' };
async function fxStatus(M) {
  const e = M.mv.eff || {}, b = M.b, f = fxKind(M.mv), self = !!e.self, on = self ? M.side : M.ts, c = b.center(on);
  if (self) {
    // the user gathers itself: its type's particles rise from a ring of light at its feet
    fxAdd(b, { k: 'ring', x: c.x, y: c.y + 30, r: 6, grow: 1.3, flat: 0.32, col: M.col[0], col2: M.col[1], life: 26 });
    const ak = ['drop', 'rock', 'streak'].includes(M.part) ? 'mote' : M.part;
    for (let k = 0; k < 3; k++) {
      for (let i = 0; i < 7; i++) { const an = i / 7 * 6.28 + k; M.P({ x: c.x + Math.cos(an) * 22, y: c.y + 26 + Math.sin(an) * 6, vx: -Math.cos(an) * 0.3, vy: -1 - Math.random() * 0.9, life: 26, col: M.col[i % 2], s: 2.2, [i % 3 ? ak : 'mote']: true, seed: Math.random() * 1e6 }); }
      await wait(5);
    }
    if (f === 'song') for (let i = 0; i < 6; i++) M.P({ x: c.x + Math.cos(i) * 18, y: c.y + 10, vx: Math.cos(i) * 0.4, vy: -1.1, life: 28, col: M.col[i % 2 ? 0 : 2], s: 2.6, note: true });
  } else if (f === 'roar' || f === 'drone' || f === 'song') await FX_PLAY[f](M);
  else if (f === 'bind') await FX_PLAY.bind(M);
  else if (f === 'bite') { const j = fxAdd(b, { k: 'jaws', x: c.x, y: c.y - 2, kk: 0, teeth: '#fffbe0', col: M.col, typeK: M.typeK, sc: 0.8 }); await tween(10, k => j.kk = k); fxShiver(M, on, 10, 1.4); await wait(4); j.dead = true; }
  else if (f === 'beam') {
    // a dazzling flash from the user: rays fan out at the target, which reels
    fxAdd(b, { k: 'flash', x: M.front.x, y: M.front.y, r: 40, col: M.col[0], life: 14 });
    fxAdd(b, { k: 'rays', x: M.front.x, y: M.front.y, ang: Math.atan2(M.u.y, M.u.x), len: M.dist + 10, col: M.col, life: 18 });
    fxAdd(b, { k: 'tint', col: '#ffffff', a: 0.25, life: 6 });
    await wait(8);
    if (/hypno/i.test(M.mv.name)) fxAdd(b, { k: 'spiral', x: c.x, y: c.y - 6, r: 16, col: M.col, life: 30 });
    fxShiver(M, on, 14, 1.2); await wait(12);
  } else if (f === 'haze') {
    // a cloud drifts over and hangs about the target's head; Shimmer Dust sprinkles glitter instead
    const glit = /shimmer/i.test(M.mv.name);
    for (let i = 0; i < 9; i++) {
      if (glit) M.P({ x: c.x - 24 + Math.random() * 48, y: c.y - 40 - Math.random() * 8, vx: (Math.random() - 0.5) * 0.3, vy: 1.4 + Math.random() * 0.6, life: 30, col: FX_RAINBOW[i % 5], s: 2, star: true });
      else M.P({ x: M.front.x, y: M.front.y, vx: (c.x - M.front.x) / 18 + (Math.random() - 0.5), vy: (c.y - 10 - M.front.y) / 18 + (Math.random() - 0.5), life: 34, col: i % 2 ? M.col[1] : M.col[0], s: 5, smoke: true, sk: 1.8, sa: 0.75 });
      await wait(2);
    }
    if (M.typeK === 'fire') fxAdd(b, { k: 'heat', x: c.x, y: c.y, r: 30, col: M.col, life: 26 });
    await wait(12);
  } else if (f === 'glare') {
    // a menacing look: speed lines close in on the target, which trembles
    fxAdd(b, { k: 'aura', side: M.side, col: ['#d84a3a', '#ff9a7a', '#801a1a'], life: 18, small: true });
    fxAdd(b, { k: 'focus', x: c.x, y: c.y - 4, r: 44, life: 22 });
    await wait(10); fxShiver(M, on, 16, 1.4);
    M.P({ x: c.x + 12, y: c.y - 18, vy: 0.3, g: 0.04, life: 22, col: '#a8d8ff', s: 2.4, drop: true });
    await wait(10);
  } else {
    // anything else sends a twinkling stream of its type at the target
    for (let i = 0; i < 8; i++) { M.P({ x: M.front.x, y: M.front.y, vx: (c.x - M.front.x) / 14, vy: (c.y - M.front.y) / 14 - 0.4, life: 14, col: M.col[i % 2], s: 2, [M.part === 'drop' || M.part === 'rock' ? 'mote' : M.part]: true, seed: Math.random() * 1e6 }); await wait(2); }
    await wait(6); fxShiver(M, on, 10, 1);
  }
  // the mark
  for (const x of [e, e.and]) if (x && x.stat) { fxStatMark(M, on, x); if (e.and) await wait(10); }
  if (e.status) await fxAilment(M, on, e.status);
  await wait(e.status ? 8 : 22);
}
// raised or lowered stats, each with its own sign
function fxStatMark(M, on, x) {
  const b = M.b, c = b.center(on), v = b.vis[on], up = x.n > 0, col = up ? FX_STAT[x.stat] || '#ff8a5a' : '#5a8ae8', nm = M.mv.name;
  fxAdd(b, { k: 'chev', x: c.x, y: c.y, up, col, n: Math.abs(x.n) > 1 ? 2 : 1, life: 30 });
  if (up && x.stat === 'atk') { const s0 = v.sc; fxTween(M, 18, k => v.sc = s0 * (1 + 0.07 * Math.sin(k * Math.PI))); fxAdd(b, { k: 'aura', side: on, col: ['#ff6a3a', '#ffd070', '#a82a10'], life: 22, small: true }); }
  if (up && x.stat === 'def') {
    const style = /mound|wall/i.test(nm) ? 'rock' : /shell/i.test(nm) ? 'bubble' : /hibernate/i.test(nm) ? 'ice' : /(branch|veil)/i.test(nm) ? 'leaf' : /fluff/i.test(nm) ? 'feather' : 'hex';
    fxAdd(b, { k: 'shield', x: c.x, y: c.y + 4, r: 30, col: style === 'rock' ? '#c8a070' : style === 'ice' ? '#a8e8ff' : style === 'leaf' ? '#8ad070' : '#7ab8ff', style, side: on, life: 34 });
    if (/hunker/i.test(nm)) fxTween(M, 20, k => v.oy = 3 * Math.sin(k * Math.PI));
    if (style === 'feather') for (let i = 0; i < 8; i++) M.P({ x: c.x - 20 + Math.random() * 40, y: c.y - 10 + Math.random() * 30, vx: (Math.random() - 0.5) * 0.6, vy: -0.3, g: 0.02, life: 34, col: '#f4f0e8', s: 2.4, feather: true });
    if (style === 'leaf') for (let i = 0; i < 6; i++) M.P({ x: c.x + Math.cos(i) * 26, y: c.y + Math.sin(i) * 20, vx: -Math.sin(i) * 0.8, vy: Math.cos(i) * 0.6, life: 30, col: ['#5ac04a', '#c8f080', '#2e8a3a'][i % 3], s: 2.2, leaf: true });
  }
  if (up && x.stat === 'wrd') fxAdd(b, { k: 'shield', x: c.x, y: c.y + 4, r: 32, col: '#c8a8ff', style: 'ward', side: on, life: 34 });
  if (up && x.stat === 'mag') fxAdd(b, { k: 'rune', x: c.x, y: c.y + 30, r: 26, col: FX_STAT.mag, life: 34 });
  if (up && x.stat === 'spd') for (let i = 0; i < 4; i++) fxAdd(b, { k: 'ghost', side: on, ox: -M.dir * (6 + i * 5) * (on === M.side ? 1 : -1), oy: 0, col: '#a8fff0', a: 0.4 - i * 0.08, life: 18, delay: i * 2 });
  if (!up) {
    if (x.stat === 'acc') fxAdd(b, { k: 'dizzy', x: c.x, y: c.y - 22, r: 14, life: 34 });
    else if (x.stat === 'def') fxAdd(b, { k: 'shield', x: c.x, y: c.y + 4, r: 30, col: '#7ab8ff', style: 'crack', side: on, life: 26 });
    else if (x.stat === 'spd') for (let i = 0; i < 6; i++) M.P({ x: c.x - 18 + i * 7, y: c.y - 8 + (i % 2) * 10, vy: 0.4, g: 0.05, life: 26, col: M.col[i % 2], s: 2, drop: true });
    else if (x.stat === 'atk') { const s0 = v.sc; fxTween(M, 18, k => v.sc = s0 * (1 - 0.05 * Math.sin(k * Math.PI))); }
    fxTween(M, 18, k => v.oy = 2 * Math.sin(k * Math.PI));
  }
}
async function fxAilment(M, on, st) {
  const b = M.b, c = b.center(on);
  if (st === 'par') {
    for (let i = 0; i < 5; i++) { const an = i * 2.3; fxAdd(b, { k: 'bolt', x0: c.x + Math.cos(an) * 20, y0: c.y + Math.sin(an) * 22, x1: c.x - Math.cos(an) * 10, y1: c.y - Math.sin(an) * 12, seed: i * 11, w: 0.6, life: 5, delay: i * 3 }); }
    fxShiver(M, on, 16, 1.6);
    for (let i = 0; i < 8; i++) M.P({ x: c.x - 18 + Math.random() * 36, y: c.y - 18 + Math.random() * 36, vx: (Math.random() - 0.5) * 2, vy: (Math.random() - 0.5) * 2, life: 10, col: '#ffe040', s: 1.6, spark: true });
  } else if (st === 'slp') {
    for (let i = 0; i < 3; i++) M.P({ x: c.x + 6 + i * 6, y: c.y - 12 - i * 9, vx: 0.3, vy: -0.45, life: 36 - i * 6, col: '#c8d0ff', s: 1.6 + i * 0.6, zee: true });
    const v = b.vis[on]; fxTween(M, 30, k => v.ox = Math.sin(k * Math.PI * 2) * 2 * (1 - k));
    fxAdd(b, { k: 'ring', x: c.x, y: c.y, r: 30, grow: -0.6, col: '#8a9ae8', col2: '#e0e8ff', life: 24 });
  } else if (st === 'psn') {
    for (let i = 0; i < 10; i++) M.P({ x: c.x - 16 + Math.random() * 32, y: c.y + 10 - Math.random() * 20, vy: -0.5 - Math.random() * 0.5, life: 26, col: ['#a058d0', '#e0a8ff', '#6a2a90'][i % 3], s: 2 + Math.random() * 1.4, bubble: true });
  } else if (st === 'brn') {
    for (let i = 0; i < 12; i++) M.P({ x: c.x - 16 + Math.random() * 32, y: c.y + 20, vx: (Math.random() - 0.5) * 0.8, vy: -0.9 - Math.random() * 1.2, life: 18, s: 2.4, flame: true, cols: FX_COL.fire, col: FX_COL.fire[0] });
  }
  await wait(14);
}

/* --- what each material leaves behind --------------------------------------------------- */
// the splash where a move lands
function fxBurst(M, x, y, pw = 1) {
  const P = M.P, col = M.col, n = q => Math.round(q * pw), t = { x, y }, dir = M.dir;
  ({
    fire() { const fc = M.mo.part === 'ash' ? { cols: FX_COL.fire, col: FX_COL.fire[0] } : {};
      for (let i = 0; i < n(18); i++) P({ ...fc, x: t.x - 16 + Math.random() * 32, y: t.y + 10 - Math.random() * 6, vx: (Math.random() - 0.5) * 1.2, vy: -0.8 - Math.random() * 1.8, g: 0.02, life: 18 + (i % 8), s: 2.4 + (i % 3) * 0.6, flame: true });
      for (let i = 0; i < 6; i++) P({ x: t.x - 12 + Math.random() * 24, y: t.y - 4, vx: (Math.random() - 0.5) * 2, vy: -1.6 - Math.random(), g: 0.04, life: 20, col: '#ffe070', s: 1.4, spark: true }); },
    water() { for (let i = 0; i < n(18); i++) { const a = -Math.PI * (0.1 + 0.8 * Math.random()); P({ x: t.x, y: t.y + 4, vx: Math.cos(a) * 2.4, vy: Math.sin(a) * 2.8, g: 0.16, life: 22, col: col[i % 3 === 2 ? 2 : 0], s: 1.5 + Math.random() * 1.1, drop: true }); }
      for (let i = 0; i < 5; i++) P({ x: t.x - 16 + Math.random() * 32, y: t.y + 2 + Math.random() * 12, vx: (Math.random() - 0.5) * 0.4, vy: -0.3 - Math.random() * 0.4, life: 16 + (i * 3) % 10, col: col[1], s: 1.6 + Math.random() * 1.4, bubble: true }); },
    leaf() { for (let i = 0; i < n(14); i++) { const a = Math.random() * 6.28; P({ x: t.x, y: t.y, vx: Math.cos(a) * 1.8, vy: Math.sin(a) * 1.4 - 0.4, g: 0.03, life: 28, col: M.mo.petal && i % 2 ? '#f8a8c8' : col[i % 3], s: 2.4 + Math.random() * 0.8, leaf: true }); } },
    bolt() { for (let i = 0; i < n(12); i++) { const a = Math.random() * 6.28; P({ x: t.x, y: t.y, vx: Math.cos(a) * 3, vy: Math.sin(a) * 3, life: 8, col: col[i % 2], s: 1.6, spark: true }); }
      for (let i = 0; i < 3; i++) { const a = i * 2.1 + Math.random(); fxAdd(M.b, { k: 'bolt', x0: t.x, y0: t.y, x1: t.x + Math.cos(a) * 22, y1: t.y + Math.sin(a) * 18, seed: i * 5 + Game.frame, w: 0.6, life: 5, delay: i }); } },
    venom() { for (let i = 0; i < n(12); i++) P({ x: t.x - 14 + Math.random() * 28, y: t.y + 6 - Math.random() * 8, vy: -0.4 - Math.random() * 0.6, life: 26, col: col[i % 3], s: 1.8 + Math.random() * 1.6, bubble: true });
      for (let i = 0; i < 5; i++) P({ x: t.x - 10 + i * 5, y: t.y, vy: 0.4, g: 0.08, life: 18, col: col[2], s: 1.8, drop: true });
      for (let i = 0; i < 3; i++) P({ x: t.x - 8 + i * 8, y: t.y - 4, vy: -0.2, life: 24, col: '#8a4aa8', s: 4, smoke: true }); },
    ice() { for (let i = 0; i < n(10); i++) { const a = i / 10 * 6.28; P({ x: t.x, y: t.y, vx: Math.cos(a) * 1.9, vy: Math.sin(a) * 1.9, life: 16, col: col[i % 2], s: 2.4, shard: true }); }
      for (let i = 0; i < 5; i++) P({ x: t.x - 16 + Math.random() * 32, y: t.y - 16 + Math.random() * 24, vy: 0.3, life: 24, col: '#ffffff', s: 2.2, flake: true });
      fxAdd(M.b, { k: 'frost', x: t.x, y: t.y, r: 22 * pw, seed: Game.frame, life: 26 }); },
    spirit() { for (let i = 0; i < n(9); i++) P({ x: t.x - 16 + Math.random() * 32, y: t.y + 8, vx: Math.sin(i * 2) * 0.5, vy: -0.9, life: 28, col: col[i % 2], s: 2.6, wisp: true });
      fxAdd(M.b, { k: 'ring', x: t.x, y: t.y, r: 4, grow: 2.4, col: col[0], life: 16 }); },
    rock() { for (let i = 0; i < n(9); i++) { const a = -Math.PI * (0.15 + 0.7 * Math.random()); P({ x: t.x, y: t.y + 8, vx: Math.cos(a) * 1.9, vy: Math.sin(a) * 2.1, g: 0.18, life: 18, col: col[i % 3], s: 2.4 + (i % 3) * 0.8, [M.part === 'grit' ? 'grit' : 'rock']: true, seed: Math.random() * 1e6 }); }
      for (let i = 0; i < 4; i++) P({ x: t.x - 12 + i * 8, y: t.y + 14, vx: (i - 1.5) * 0.3, vy: -0.3, life: 20, col: '#c8b898', s: 3, smoke: true }); },
    wind() { for (let i = 0; i < n(8); i++) P({ x: t.x - dir * 26, y: t.y - 14 + i * 4, vx: 3.2 * dir, life: 12, col: i % 2 ? '#ffffff' : col[2], s: 1, streak: true });
      for (let i = 0; i < 4; i++) P({ x: t.x - 10 + i * 6, y: t.y - 8 + i * 4, vx: 1.2 * dir, vy: -0.6, life: 22, col: M.mo.feather ? '#f4f0e8' : '#9ab868', s: 2, [M.mo.feather ? 'feather' : 'leaf']: true }); },
    apex() { fxAdd(M.b, { k: 'ring', x: t.x, y: t.y, r: 6, grow: 2.6, col: col[0], col2: col[1], life: 18 });
      for (let i = 0; i < n(8); i++) { const a = -Math.PI * Math.random(); P({ x: t.x, y: t.y + 6, vx: Math.cos(a) * 2.2, vy: Math.sin(a) * 2.4, g: 0.16, life: 18, col: ['#a88a62', '#6a5438', '#d8c4a0'][i % 3], s: 2.2, rock: true, seed: Math.random() * 1e6 }); }
      for (let i = 0; i < 8; i++) { const a = Math.random() * 6.28; P({ x: t.x, y: t.y, vx: Math.cos(a) * 1.6, vy: Math.sin(a) * 1.6 - 0.5, life: 20, col: i % 2 ? col[0] : col[2], s: 1.8, ember: true }); } },
    plain() { for (let i = 0; i < n(8); i++) { const a = i / 8 * 6.28; P({ x: t.x, y: t.y, vx: Math.cos(a) * 2, vy: Math.sin(a) * 2, life: 14, col: col[i % 2 ? 0 : 2], s: 2.2, star: true }); } },
    impact() { for (let i = 0; i < n(8); i++) { const a = i / 8 * 6.28 + 0.2; P({ x: t.x, y: t.y, vx: Math.cos(a) * 2.6, vy: Math.sin(a) * 2.6, life: 10, col: col[1], s: 2, spark: true }); }
      if (M.mo.part === 'star') for (let i = 0; i < 5; i++) { const a = i / 5 * 6.28; P({ x: t.x, y: t.y, vx: Math.cos(a) * 1.6, vy: Math.sin(a) * 1.6, life: 18, col: col[0], s: 2.6, star: true }); } }
  })[M.typeK]();
}
// what lingers after the hit while the battle moves on (not waited for)
function fxAfter(M) {
  const P = M.P, t = M.t, col = M.col;
  ({
    fire() { for (let i = 0; i < 6; i++) P({ x: t.x - 16 + Math.random() * 32, y: t.y + 6 - Math.random() * 20, vx: (Math.random() - 0.5) * 0.4, vy: -0.5 - Math.random() * 0.5, life: 34, col: '#ffb040', s: 1.4, ember: true });
      for (let i = 0; i < 3; i++) P({ x: t.x - 10 + i * 10, y: t.y - 6, vy: -0.4, life: 36, col: '#6a6060', s: 4, smoke: true }); },
    water() { for (let i = 0; i < 6; i++) P({ x: t.x - 16 + Math.random() * 32, y: t.y - 4 + Math.random() * 20, vy: 0.2, g: 0.06, life: 26, col: col[0], s: 1.6, drop: true }); },
    leaf() { for (let i = 0; i < 4; i++) P({ x: t.x - 20 + Math.random() * 40, y: t.y - 30, vx: (Math.random() - 0.5) * 0.6, vy: 0.5, life: 44, col: col[i % 3], s: 2.2, leaf: true }); },
    bolt() { for (let i = 0; i < 3; i++) fxAdd(M.b, { k: 'bolt', x0: t.x - 14 + i * 12, y0: t.y - 14, x1: t.x - 8 + i * 9, y1: t.y + 12, seed: i * 3 + 1, w: 0.5, life: 4, delay: 6 + i * 7 }); },
    venom() { for (let i = 0; i < 5; i++) P({ x: t.x - 14 + Math.random() * 28, y: t.y + 8, vy: -0.4 - Math.random() * 0.3, life: 34, col: col[i % 3], s: 1.6 + Math.random(), bubble: true }); },
    ice() { for (let i = 0; i < 6; i++) P({ x: t.x - 18 + Math.random() * 36, y: t.y - 18 + Math.random() * 36, life: 26 + rnd(10), col: '#ffffff', s: 1.8, star: true }); },
    spirit() { for (let i = 0; i < 4; i++) P({ x: t.x - 16 + Math.random() * 32, y: t.y + 10, vx: (Math.random() - 0.5) * 0.4, vy: -0.6, life: 34, col: col[i % 2], s: 2, wisp: true }); },
    rock() { for (let i = 0; i < 4; i++) P({ x: t.x - 16 + i * 10, y: t.y + 22, vx: (i - 1.5) * 0.15, vy: -0.15, life: 36, col: '#c8b898', s: 3.4, smoke: true }); },
    wind() { for (let i = 0; i < 5; i++) P({ x: t.x - M.dir * 20, y: t.y - 16 + i * 8, vx: 2.4 * M.dir, vy: -0.2, life: 14, col: i % 2 ? '#ffffff' : col[2], s: 0.9, streak: true }); },
    apex() { for (let i = 0; i < 6; i++) P({ x: t.x - 18 + Math.random() * 36, y: t.y + 10 - Math.random() * 20, vy: -0.4 - Math.random() * 0.4, life: 34, col: i % 2 ? col[0] : col[1], s: 1.4, ember: true }); },
    plain() { for (let i = 0; i < 4; i++) P({ x: t.x - 16 + Math.random() * 32, y: t.y - 12 + Math.random() * 24, vy: -0.3, life: 24, col: col[i % 2 ? 0 : 2], s: 1.8, star: true }); },
    impact() { for (let i = 0; i < 3; i++) P({ x: t.x - 14 + i * 14, y: t.y + 20, vy: -0.3, life: 22, col: '#d8d0c0', s: 3, smoke: true }); }
  })[M.typeK]();
}

/* --- drawing the effects ---------------------------------------------------------------
   Everything is drawn as shaded shapes at the canvas's full resolution (finer than the game's pixels),
   with soft glows from one cached gradient per colour. */
const FX_GLOWS = {};
function fxA(hex, a) { const [r, g, b] = hex2rgb(hex); return 'rgba(' + r + ',' + g + ',' + b + ',' + a + ')'; }
function fxGlow(x, y, r, col, a = 1) {
  let cv = FX_GLOWS[col];
  if (!cv) { cv = FX_GLOWS[col] = mkCanvas(32, 32); const g = cv.getContext('2d'), gr = g.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, fxA(col, 1)); gr.addColorStop(0.35, fxA(col, 0.5)); gr.addColorStop(1, fxA(col, 0)); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); }
  const ga = ctx.globalAlpha; ctx.globalAlpha = ga * a; ctx.drawImage(cv, x - r, y - r, r * 2, r * 2); ctx.globalAlpha = ga;
}
function fxAdd2(x, y, r, col, a) { const g = ctx.globalCompositeOperation; ctx.globalCompositeOperation = 'lighter'; fxGlow(x, y, r, col, a); ctx.globalCompositeOperation = g; }
// the dark edges an all-in move pulls in (one cached canvas)
let FX_VIG = null;
function fxVignette() {
  if (FX_VIG) return FX_VIG;
  FX_VIG = mkCanvas(128, 96); const g = FX_VIG.getContext('2d'), gr = g.createRadialGradient(64, 46, 18, 64, 48, 84);
  gr.addColorStop(0, 'rgba(10,6,20,0)'); gr.addColorStop(0.55, 'rgba(10,6,20,0.25)'); gr.addColorStop(1, 'rgba(10,6,20,0.8)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 96);
  return FX_VIG;
}
// a Wildling's silhouette in one colour, for after-images (cached per species, side and colour)
const FX_GHOSTS = {};
function fxGhostImg(sp, side, col) {
  const k = sp + '|' + side + '|' + col;
  if (!FX_GHOSTS[k]) { const s = monArt(sp, side === 'me' ? 'back' : ''), c = tint(s, col); c._hd = s._hd || 1; FX_GHOSTS[k] = c; }
  return FX_GHOSTS[k];
}
// a teardrop with its round end at (x, y) and its point len away along ang
function fxTear(x, y, r, len, ang, fill) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.fillStyle = fill; ctx.beginPath();
  ctx.moveTo(len, 0); ctx.bezierCurveTo(len * 0.35, r * 1.05, -r * 1.3, r * 1.05, -r * 1.3, 0); ctx.bezierCurveTo(-r * 1.3, -r * 1.05, len * 0.35, -r * 1.05, len, 0); ctx.fill(); ctx.restore();
}
function fxStar(x, y, r, pts, inner, fill, rot = 0) {
  ctx.fillStyle = fill; ctx.beginPath();
  for (let i = 0; i < pts * 2; i++) { const a = rot + i / (pts * 2) * Math.PI * 2, rr = i % 2 ? r * inner : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  ctx.closePath(); ctx.fill();
}
function fxRock(x, y, r, seed, rot, col) {
  const rr = rng(Math.floor(seed) || 1), n = 6, pts = [];
  for (let i = 0; i < n; i++) { const a = rot + i / n * 6.28, d = r * (0.75 + rr() * 0.4); pts.push([x + Math.cos(a) * d, y + Math.sin(a) * d]); }
  const gr = ctx.createLinearGradient(x - r, y - r, x + r, y + r); gr.addColorStop(0, shade(col, 0.3)); gr.addColorStop(0.5, col); gr.addColorStop(1, shade(col, -0.4));
  ctx.fillStyle = gr; ctx.beginPath(); pts.forEach(p => ctx.lineTo(p[0], p[1])); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = shade(col, -0.55); ctx.lineWidth = 0.5; ctx.stroke();
  ctx.fillStyle = shade(col, 0.45); ctx.beginPath(); ctx.moveTo(pts[3][0], pts[3][1]); ctx.lineTo(pts[4][0], pts[4][1]); ctx.lineTo(x, y); ctx.closePath(); ctx.fill();
}
function fxLeaf(x, y, sz, rot, tumble, col) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(Math.max(0.15, Math.abs(tumble)), 1);
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-sz * 1.6, 0); ctx.quadraticCurveTo(0, -sz, sz * 1.6, 0); ctx.quadraticCurveTo(0, sz, -sz * 1.6, 0); ctx.fill();
  ctx.fillStyle = shade(col, -0.22); ctx.beginPath(); ctx.moveTo(-sz * 1.6, 0); ctx.quadraticCurveTo(0, sz, sz * 1.6, 0); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = shade(col, 0.35); ctx.lineWidth = 0.35; ctx.beginPath(); ctx.moveTo(-sz * 2.1, 0); ctx.lineTo(sz * 1.3, 0); ctx.stroke();
  ctx.restore();
}
function fxFlake(x, y, r, rot, col) {
  ctx.strokeStyle = col; ctx.lineWidth = 0.5; ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = rot + i / 6 * 6.28, ca = Math.cos(a), sa = Math.sin(a);
    ctx.moveTo(x, y); ctx.lineTo(x + ca * r, y + sa * r);
    const bx = x + ca * r * 0.6, by = y + sa * r * 0.6, b1 = a + 0.7, b2 = a - 0.7;
    ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(b1) * r * 0.35, by + Math.sin(b1) * r * 0.35); ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(b2) * r * 0.35, by + Math.sin(b2) * r * 0.35);
  }
  ctx.stroke();
}
// a crescent moon opening to the right
function fxMoon(x, y, r, fill) { ctx.fillStyle = fill; ctx.beginPath(); ctx.arc(x, y, r, Math.PI * 0.5, Math.PI * 1.5); ctx.arc(x + r * 0.45, y, r * 0.82, Math.PI * 1.5, Math.PI * 0.5, true); ctx.fill(); }
// a quadratic bezier point
function fxQ(a, c, b, t) { const u = 1 - t; return u * u * a + 2 * u * t * c + t * t * b; }

// one particle; returns true once drawn
function drawFxParticle(f) {
  const k = f.max ? 1 - f.life / f.max : 0.5, fade = Math.min(1, f.life / 8), x = f.x, y = f.y, s = f.s || 2;
  const cols = f.cols || [f.col, shade(f.col, 0.4), shade(f.col, -0.3)], mov = Math.atan2(f.vy, f.vx), sp = Math.hypot(f.vx, f.vy);
  ctx.save(); ctx.imageSmoothingEnabled = true; ctx.globalAlpha = fade;
  if (f.flame) {
    // a lick of flame: white-hot core, then orange, going red and then to smoke as it dies
    const r = s * (k < 0.25 ? 0.5 + k * 2 : 1 - (k - 0.25) * 0.7), up = Math.atan2(Math.min(f.vy, -0.2) - 0.8, f.vx * 0.6) + Math.sin(f.life * 0.9 + f.spin) * 0.25;
    if (k > 0.8) { ctx.globalAlpha = fade * 0.45; ctx.fillStyle = '#5a5050'; ctx.beginPath(); ctx.arc(x, y - 2, r * 1.6, 0, 7); ctx.fill(); }
    else {
      fxAdd2(x, y, r * 3.4, cols[0], 0.3);
      fxTear(x, y, r, r * 3, up, k > 0.55 ? cols[2] : cols[0]); fxTear(x, y + r * 0.2, r * 0.62, r * 2, up, cols[1]);
      if (k < 0.45) { ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x, y + r * 0.2, r * 0.3, 0, 7); ctx.fill(); }
    }
  } else if (f.drop) {
    const r = s * 0.65; fxTear(x, y, r, r * 1.2 + sp * 1.6, mov + Math.PI, f.col);
    ctx.fillStyle = shade(f.col, -0.3); ctx.beginPath(); ctx.arc(x + r * 0.25, y + r * 0.3, r * 0.55, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.beginPath(); ctx.arc(x - r * 0.35, y - r * 0.35, r * 0.32, 0, 7); ctx.fill();
  } else if (f.leaf) {
    fxLeaf(x, y, s * 0.9, f.spin + f.life * 0.2, Math.cos(f.life * 0.35 + f.spin), f.col);
  } else if (f.spark) {
    const l = 1.5 + sp * 2.2; ctx.globalCompositeOperation = 'lighter'; fxGlow(x, y, s * 2.6, f.col, 0.5);
    ctx.lineCap = 'round'; ctx.strokeStyle = f.col; ctx.lineWidth = s * 0.7; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - Math.cos(mov) * l, y - Math.sin(mov) * l); ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = s * 0.3; ctx.stroke();
  } else if (f.rock) {
    fxRock(x, y, s, f.seed || 7, f.spin + f.life * 0.25, f.col);
  } else if (f.shard) {
    const l = s * 1.9, w = s * 0.6, ca = Math.cos(mov), sa = Math.sin(mov);
    const P0 = [x + ca * l, y + sa * l], P1 = [x - sa * w, y + ca * w], P2 = [x - ca * l * 0.7, y - sa * l * 0.7], P3 = [x + sa * w, y - ca * w];
    ctx.fillStyle = cols[0]; ctx.beginPath(); [P0, P1, P2, P3].forEach(p => ctx.lineTo(p[0], p[1])); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.globalAlpha = fade * 0.8; ctx.beginPath(); [P0, P3, P2].forEach(p => ctx.lineTo(p[0], p[1])); ctx.closePath(); ctx.fill();
    if (f.life % 6 < 2) { ctx.globalAlpha = fade; fxStar(x, y, s * 1.2, 4, 0.2, '#ffffff', 0.4); }
  } else if (f.bubble) {
    const r = s * (0.7 + k * 0.5);
    if (k > 0.88) { ctx.strokeStyle = f.col; ctx.lineWidth = 0.5; for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); ctx.lineTo(x + Math.cos(a) * r * 1.6, y + Math.sin(a) * r * 1.6); ctx.stroke(); } }
    else {
      ctx.fillStyle = fxA(f.col, 0.28); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
      ctx.strokeStyle = f.col; ctx.lineWidth = 0.6; ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 0.5; ctx.beginPath(); ctx.arc(x, y, r * 0.65, 3.6, 4.6); ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x - r * 0.35, y - r * 0.4, r * 0.16, 0, 7); ctx.fill();
    }
  } else if (f.wisp) {
    fxAdd2(x, y, s * 3.2, f.col, 0.55);
    ctx.globalAlpha = fade * 0.75; fxTear(x, y, s * 0.8, s * 3.4 + Math.sin(f.life * 0.5) * 1.2, Math.PI / 2 + Math.sin(f.life * 0.3 + f.spin) * 0.4, f.col);
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x, y, s * 0.45, 0, 7); ctx.fill();
  } else if (f.note) {
    fxNote(x + Math.sin(f.life * 0.3 + f.spin) * 1.5, y, s / 3, f.col);
  } else if (f.streak) {
    const l = 4 + sp * 2.2, gr = ctx.createLinearGradient(x, y, x - Math.cos(mov) * l, y - Math.sin(mov) * l);
    gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.3, fxA(f.col, 0.9)); gr.addColorStop(1, fxA(f.col, 0));
    ctx.strokeStyle = gr; ctx.lineCap = 'round'; ctx.lineWidth = Math.max(0.6, s * 0.8); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - Math.cos(mov) * l, y - Math.sin(mov) * l); ctx.stroke();
  } else if (f.needle) {
    const l = 6, ca = Math.cos(mov), sa = Math.sin(mov);
    ctx.strokeStyle = f.col; ctx.lineCap = 'round'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - ca * l, y - sa * l); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x + ca * 0.6, y + sa * 0.6, 0.6, 0, 7); ctx.fill();
  } else if (f.rain) {
    ctx.strokeStyle = f.col; ctx.lineWidth = 0.6; ctx.globalAlpha = fade * 0.8; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - f.vx * 1.4, y - f.vy * 1.4); ctx.stroke();
  } else if (f.smoke) {
    const r = s * (0.8 + k * (f.sk || 1.6)); ctx.globalAlpha = (f.sa || 0.4) * (1 - k); fxGlow(x, y, r * 1.6, f.col, 1);
  } else if (f.flake) {
    fxAdd2(x, y, s * 1.8, '#a8e8ff', 0.4);
    fxFlake(x, y, s * 1.2, f.spin + f.life * 0.06, f.col === '#ffffff' || !f.col ? '#ffffff' : f.col);
  } else if (f.plus) {
    const r = s * (1 + 0.25 * Math.sin(f.life * 0.6)); fxAdd2(x, y, r * 2.4, f.col, 0.5);
    ctx.fillStyle = f.col; ctx.fillRect(x - r, y - r * 0.32, r * 2, r * 0.64); ctx.fillRect(x - r * 0.32, y - r, r * 0.64, r * 2);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(x - r * 0.6, y - r * 0.12, r * 1.2, r * 0.24); ctx.fillRect(x - r * 0.12, y - r * 0.6, r * 0.24, r * 1.2);
  } else if (f.star) {
    const r = s * (0.6 + 0.6 * Math.abs(Math.sin(f.life * 0.4 + f.spin))); ctx.globalCompositeOperation = 'lighter'; fxGlow(x, y, r * 2.6, f.col, 0.45);
    fxStar(x, y, r * 1.5, 4, 0.22, f.col, 0); fxStar(x, y, r * 0.8, 4, 0.3, '#ffffff', Math.PI / 4);
  } else if (f.ember) {
    // a tiny coal: a hot dot with a short glowing tail
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = fade * (0.7 + 0.3 * Math.sin(f.life * 1.3 + f.spin)); fxGlow(x, y, s * 2.6, f.col, 0.6);
    ctx.strokeStyle = f.col; ctx.lineWidth = s * 0.6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - f.vx * 2.4, y - f.vy * 2.4); ctx.stroke();
    ctx.fillStyle = '#fff6d0'; ctx.beginPath(); ctx.arc(x, y, s * 0.35, 0, 7); ctx.fill();
  } else if (f.grit) {
    ctx.fillStyle = f.col; ctx.save(); ctx.translate(x, y); ctx.rotate(f.spin + f.life * 0.3); ctx.fillRect(-s * 0.5, -s * 0.35, s, s * 0.7); ctx.restore();
    ctx.fillStyle = shade(f.col, 0.3); ctx.fillRect(x + 1.2, y - 1, s * 0.45, s * 0.45);
  } else if (f.ash) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(f.spin + f.life * 0.2); ctx.scale(1, Math.max(0.2, Math.abs(Math.cos(f.life * 0.3 + f.spin))));
    ctx.fillStyle = f.col; ctx.beginPath(); ctx.moveTo(-s, 0); ctx.lineTo(0, -s * 0.6); ctx.lineTo(s, 0.2); ctx.lineTo(0, s * 0.6); ctx.closePath(); ctx.fill();
    if (f.life % 9 < 3) { ctx.fillStyle = '#ff8a3a'; ctx.fillRect(-0.4, -0.4, 0.8, 0.8); }
    ctx.restore();
  } else if (f.moth) {
    // a little moth, wings beating
    const flap = Math.abs(Math.sin(f.life * 0.9 + f.spin)), ang = mov;
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    for (const sd of [-1, 1]) { ctx.save(); ctx.scale(1, sd * (0.3 + flap * 0.7)); ctx.fillStyle = f.col; ctx.beginPath(); ctx.moveTo(0.4, 0); ctx.quadraticCurveTo(-1, s * 2, -s * 1.2, s * 1.4); ctx.quadraticCurveTo(-s * 0.8, s * 0.4, -0.6, 0); ctx.fill();
      ctx.fillStyle = shade(f.col, 0.35); ctx.beginPath(); ctx.arc(-s * 0.5, s * 0.9, s * 0.22, 0, 7); ctx.fill(); ctx.restore(); }
    ctx.fillStyle = shade(f.col, -0.4); ctx.fillRect(-s * 0.7, -0.4, s * 1.2, 0.8);
    ctx.restore();
  } else if (f.feather) {
    // a feather rocking as it falls
    const ang = Math.sin(f.life * 0.18 + f.spin) * 0.8 + 0.4;
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    ctx.fillStyle = f.col; ctx.beginPath(); ctx.moveTo(-s * 1.8, 0); ctx.quadraticCurveTo(-s * 0.4, -s * 0.9, s * 1.6, -s * 0.1); ctx.quadraticCurveTo(-s * 0.2, s * 0.8, -s * 1.8, 0); ctx.fill();
    ctx.strokeStyle = shade(f.col, -0.35); ctx.lineWidth = 0.35; ctx.beginPath(); ctx.moveTo(-s * 2.3, 0.2); ctx.lineTo(s * 1.4, -0.1); ctx.stroke();
    ctx.restore();
  } else if (f.zee) {
    // a sleepy Z, swaying as it rises and growing
    const z = s * (0.9 + k * 0.9), zx = x + Math.sin(f.life * 0.12) * 2;
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    for (const [c, lw] of [['#2a2a5a', 2], ['#ffffff', 1]]) { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(zx - z, y - z); ctx.lineTo(zx + z, y - z); ctx.lineTo(zx - z, y + z); ctx.lineTo(zx + z, y + z); ctx.stroke(); }
  } else {
    // anything else (stat changes, auras, sparkles) is a small glowing mote
    fxAdd2(x + s / 2, y + s / 2, s * 1.8, f.col, 0.5);
    fxStar(x + s / 2, y + s / 2, s * 0.7, 4, 0.45, f.col, f.spin); ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.beginPath(); ctx.arc(x + s / 2, y + s / 2, s * 0.22, 0, 7); ctx.fill();
  }
  ctx.restore();
  return true;
}
// a quaver: a filled head, a stem and a flag
function fxNote(x, y, sc, col) {
  ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineWidth = 0.7 * sc;
  ctx.beginPath(); ctx.ellipse(x, y, 1.8 * sc, 1.25 * sc, -0.45, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x + 1.5 * sc, y - 0.4 * sc); ctx.lineTo(x + 1.5 * sc, y - 7 * sc); ctx.quadraticCurveTo(x + 4.4 * sc, y - 5.6 * sc, x + 3.6 * sc, y - 3 * sc); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.arc(x - 0.6 * sc, y - 0.4 * sc, 0.45 * sc, 0, 7); ctx.fill();
}
// the larger shapes, drawn after the particles; ground marks and after-images go first
function drawMoveFx(b) {
  if (!ATMOS.on) return;
  const L = b.mfx; if (!L || !L.length) return;
  ctx.save(); ctx.imageSmoothingEnabled = true;
  for (let pass = 0; pass < 2; pass++) for (let i = 0; i < L.length; i++) {
    const e = L[i], age = Game.frame - e.t0;
    if (pass === 0 && (e.dead || (e.life && age >= e.life))) { L.splice(i--, 1); continue; }
    if (age < 0 || (FX_LOW[e.k] ? 0 : 1) !== pass) continue;
    e.age = age; ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    FX_DRAW[e.k](e, e.life ? age / e.life : 0, age, b);
  }
  ctx.restore();
}
const FX_LOW = { dim: 1, shadow: 1, crack: 1, ghost: 1, tint: 1 };
const FX_DRAW = {
  ring(e, k, age) {
    const r = Math.max(0.5, e.r + (e.grow === undefined ? 1.8 : e.grow) * age), fl = e.flat || 0.7, al = Math.min(1, (e.life - age) / 8, age / 2 + 0.5);
    const path = () => { ctx.beginPath(); if (e.wavy) { for (let i = 0; i <= 32; i++) { const a = i / 32 * 6.283, rr = r * (1 + 0.07 * Math.sin(a * 7 + age * 0.5)); ctx.lineTo(e.x + Math.cos(a) * rr, e.y + Math.sin(a) * rr * fl); } } else ctx.ellipse(e.x, e.y, r, r * fl, 0, 0, 7); };
    ctx.globalAlpha = al; ctx.strokeStyle = e.col; ctx.lineWidth = (e.lw || 2.4) * (1 - k * 0.6); path(); ctx.stroke();
    ctx.globalAlpha = al * 0.9; ctx.strokeStyle = e.col2 || '#ffffff'; ctx.lineWidth = 0.7; path(); ctx.stroke();
  },
  star(e, k) {
    // a hit star: it snaps out to size, then fades
    const r = e.r * Math.min(1, k * 4) * (1 + k * 0.2), rot = e.rot || 0.2;
    ctx.globalAlpha = 1 - k; fxStar(e.x, e.y, r, 9, 0.45, e.col, rot); fxStar(e.x, e.y, r * 0.74, 9, 0.45, e.col2 || '#ffffff', rot); fxStar(e.x, e.y, r * 0.42, 9, 0.5, '#ffffff', rot);
  },
  spokes(e, k) {
    // speed lines bursting outward from a hit
    const r0 = e.r * (0.7 + k * 1.8), r1 = r0 + e.r * (1.3 - k);
    ctx.globalAlpha = 1 - k; ctx.strokeStyle = e.col;
    for (let i = 0; i < e.n; i++) { const a = e.rot + i / e.n * 6.283, l = i % 2 ? 0.6 : 1; ctx.lineWidth = (i % 2 ? 0.7 : 1.3) * (1 - k * 0.6); ctx.beginPath(); ctx.moveTo(e.x + Math.cos(a) * r0, e.y + Math.sin(a) * r0); ctx.lineTo(e.x + Math.cos(a) * (r0 + (r1 - r0) * l), e.y + Math.sin(a) * (r0 + (r1 - r0) * l)); ctx.stroke(); }
  },
  flash(e, k) { fxAdd2(e.x, e.y, e.r * (1 + k * 0.3), e.col, (e.a || 1) * (1 - k)); },
  tint(e, k) { ctx.globalAlpha = Math.max(0, e.a * (1 - k)); ctx.fillStyle = e.col; ctx.fillRect(-4, -4, W + 8, H + 8); },
  dim(e, k, age) { let a = Math.min(1, age / 8); if (e.out) a *= Math.max(0, 1 - (Game.frame - e.out) / 12); ctx.globalAlpha = a * e.a; ctx.drawImage(fxVignette(), -4, -4, W + 8, H + 8); },
  orb(e, k, age) {
    // a charging orb: soft halo, a shaded core and a turning glint
    const { x, y, col } = e, r = e.out ? e.r * Math.max(0, 1 - (Game.frame - e.out) / 6) : e.r; if (r <= 0.3) return;
    fxAdd2(x, y, r * 3.4, col[0], 0.7);
    const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, 0, x, y, r); g.addColorStop(0, '#ffffff'); g.addColorStop(0.4, col[1]); g.addColorStop(0.8, col[0]); g.addColorStop(1, fxA(col[2], 0.6));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    if (e.rb) for (let i = 0; i < 5; i++) { const a = age * 0.2 + i * 1.256; ctx.fillStyle = FX_RAINBOW[i]; ctx.beginPath(); ctx.arc(x + Math.cos(a) * r * 1.5, y + Math.sin(a) * r * 1.5, 1, 0, 7); ctx.fill(); }
    ctx.globalCompositeOperation = 'lighter'; fxStar(x, y, r * 2.1, 4, 0.12, '#ffffff', age * 0.12);
  },
  aura(e, k, age, b) {
    // a power-up aura: a glow and tongues of the type's colour licking up around the Wildling
    const v = b.vis[e.side], c = b.center(e.side), x = c.x, y = c.y + v.oy, s = e.small ? 0.8 : 1, al = Math.min(1, age / 5, (e.life - age) / 8);
    ctx.globalCompositeOperation = 'lighter'; fxGlow(x, y + 4, 44 * s, e.col[0], 0.4 * al);
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * 6.283 + age * 0.05, px = x + Math.cos(a) * 24 * s, py = y + 8 + Math.sin(a) * 24 * s, fl = 0.7 + 0.3 * Math.sin(age * 0.9 + i * 2);
      ctx.globalAlpha = 0.5 * al * (Math.sin(a) > 0 ? 1 : 0.6); fxTear(px, py, 2.2 * s, (7 + (i % 3) * 3) * fl * s, -Math.PI / 2 + Math.sin(age * 0.3 + i) * 0.25, i % 2 ? e.col[0] : e.col[1]);
    }
  },
  ghost(e, k, age, b) {
    // an after-image: the Wildling's silhouette in light, fading
    const m = e.side === 'me' ? b.me : b.foe; if (!m) return;
    const img = fxGhostImg(m.sp, e.side, e.col), hk = img._hd || 1, w = img.width / hk, h = img.height / hk, ax = e.side === 'me' ? 70 : 184, ay = e.side === 'me' ? 144 : 80;
    ctx.imageSmoothingEnabled = false; ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = (e.a || 0.4) * (1 - k);
    ctx.drawImage(img, Math.round(ax - w / 2 + e.ox), Math.round(ay - h + e.oy), w, h); ctx.imageSmoothingEnabled = true;
  },
  mote(e, k, age) {
    // something travelling a curved path: life being drained, a note, an ember
    const p = Math.min(1, age / e.dur), pos = q => {
      const dx = e.x1 - e.x0, dy = e.y1 - e.y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, cx = (e.x0 + e.x1) / 2 + nx * e.bend, cy = (e.y0 + e.y1) / 2 + ny * e.bend, w = e.wave ? Math.sin(q * Math.PI * 3) * e.wave : 0;
      return [fxQ(e.x0, cx, e.x1, q) + nx * w, fxQ(e.y0, cy, e.y1, q) + ny * w];
    };
    const [x, y] = pos(p), al = Math.min(1, age / 3, (e.life - age) / 3);
    ctx.globalAlpha = al;
    if (e.note) { fxAdd2(x, y, 6, e.col, 0.4); fxNote(x, y, 1.1, e.col); return; }
    const [px, py] = pos(Math.max(0, p - 0.12));
    ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = e.col; ctx.lineWidth = e.ember ? 1.4 : 1.8; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(x, y); ctx.stroke();
    fxGlow(x, y, e.ember ? 6 : 7, e.col, 0.8); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x, y, e.ember ? 0.9 : 1.2, 0, 7); ctx.fill();
  },
  slash(e, k) {
    // a crescent claw mark that cuts in fast, then fades, with a coloured edge and a white-hot core
    const d = e.dir, L = (e.len || 38) / 40, W2 = e.w || 1, p = Math.min(1, k * 3), x0 = e.x - 11 * d * W2, y0 = e.y - 6 * L, x1 = e.x + 11 * d * W2, y1 = e.y + 34 * L;
    const ex = lerp(x0, x1, p), ey = lerp(y0, y1, p), cxo = e.x + 17 * d * W2, cyo = e.y + 4 * L, cxi = e.x + 7 * d * W2, cyi = e.y + 11 * L;
    ctx.globalAlpha = 1 - k * 0.9;
    fxAdd2(lerp(x0, ex, 0.5) + 4 * d, lerp(y0, ey, 0.5), 12 * W2, e.col || '#ffffff', 0.4 * (1 - k));
    for (const [c, o] of [[e.col2 || shade(e.col || '#ffffff', -0.2), 3 * W2], [e.col || '#ffffff', 1.2 * W2], ['#ffffff', 0]]) {
      ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(cxo + o * d, cyo - o, ex, ey); ctx.quadraticCurveTo(cxi, cyi, x0, y0); ctx.fill();
    }
  },
  jaws(e) {
    // jaws gape, then snap shut on the target: dark gums, teeth shaded on their far side
    const kk = e.kk, gap = kk < 0.55 ? 13 * easeOut(kk / 0.55) : Math.max(0, 13 * (1 - (kk - 0.55) / 0.13)), s = e.sc || 1, T = e.teeth || '#f6f2ea';
    ctx.save(); ctx.translate(e.x, e.y); ctx.scale(s, s);
    if (e.typeK !== 'impact' && e.typeK !== 'plain') fxAdd2(0, 0, 30, e.col[0], 0.35 + (gap === 0 ? 0.3 : 0));
    for (const sd of [-1, 1]) {
      const yy = sd * (1.5 + gap);
      ctx.globalAlpha = 0.95; ctx.fillStyle = '#5a1e2a'; ctx.beginPath(); ctx.ellipse(0, yy + sd * 2.4, 17, 3.6, 0, sd < 0 ? Math.PI : 0, sd < 0 ? Math.PI * 2 : Math.PI); ctx.fill();
      ctx.fillStyle = '#8a3a44'; ctx.beginPath(); ctx.ellipse(0, yy + sd * 1.2, 15, 1.4, 0, sd < 0 ? Math.PI : 0, sd < 0 ? Math.PI * 2 : Math.PI); ctx.fill();
      for (let i = 0; i < 6; i++) {
        const tx = -13.5 + i * 5.4, big = i === 0 || i === 5 ? 1.4 : 1, th = 6.6 * big * (1 - Math.abs(i - 2.5) * 0.06);
        ctx.fillStyle = T; ctx.beginPath(); ctx.moveTo(tx - 2.5, yy); ctx.lineTo(tx, yy - sd * th); ctx.lineTo(tx + 2.5, yy); ctx.closePath(); ctx.fill();
        ctx.fillStyle = shade(T, -0.22); ctx.beginPath(); ctx.moveTo(tx, yy - sd * th); ctx.lineTo(tx + 2.5, yy); ctx.lineTo(tx + 0.6, yy); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#3a2a2a'; ctx.lineWidth = 0.4; ctx.beginPath(); ctx.moveTo(tx - 2.5, yy); ctx.lineTo(tx, yy - sd * th); ctx.lineTo(tx + 2.5, yy); ctx.stroke();
      }
    }
    if (gap === 0 && kk < 0.9) { ctx.globalAlpha = 1 - (kk - 0.68) / 0.22; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-22, 0); ctx.lineTo(22, 0); ctx.stroke(); }
    ctx.restore();
  },
  bolt(e, k, age) {
    // lightning between two points, re-forking every other frame; branches split off it
    const r = rng((e.seed || 1) * 977 + Math.floor(age / 2) * 131 + 7), dx = e.x1 - e.x0, dy = e.y1 - e.y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, n = Math.max(4, Math.round(L / 7)), w = e.w || 1;
    const main = []; for (let i = 0; i <= n; i++) { const t = i / n, o = i === 0 || i === n ? 0 : (r() - 0.5) * Math.min(16, L * 0.2); main.push([e.x0 + dx * t + nx * o, e.y0 + dy * t + ny * o]); }
    const paths = [main];
    for (let q = 0; q < (e.branch === undefined ? 1 : e.branch); q++) { const st = main[1 + Math.floor(r() * (n - 1))], br = [st]; let bx = st[0], by = st[1]; const a = Math.atan2(dy, dx) + (r() < 0.5 ? -0.8 : 0.8); for (let i = 0; i < 3; i++) { bx += Math.cos(a + (r() - 0.5)) * 5; by += Math.sin(a + (r() - 0.5)) * 5; br.push([bx, by]); } paths.push(br); }
    ctx.globalCompositeOperation = 'lighter';
    for (const [lw, c, al] of [[6, '#ffd040', 0.3], [2.4, '#ffe880', 0.9], [1, '#ffffff', 1]]) {
      ctx.globalAlpha = al * (1 - k * 0.4); ctx.strokeStyle = c;
      paths.forEach((p, i) => { ctx.lineWidth = lw * w * (i ? 0.55 : 1); ctx.beginPath(); p.forEach(q => ctx.lineTo(q[0], q[1])); ctx.stroke(); });
    }
    ctx.globalAlpha = 1; fxGlow(e.x1, e.y1, 14 * w, '#ffe040', 0.7);
  },
  whip(e) {
    // a lash cracking out along a curve that straightens as it reaches the target; thick at the root, fine at the tip
    const kk = Math.min(1, e.kk), dx = e.tx - e.ax, dy = e.ty - e.ay, L = Math.hypot(dx, dy) || 1, nx = -dy / L * e.sw, ny = dx / L * e.sw, slack = 1 - Math.min(1, kk);
    const c1 = [e.ax + dx * 0.3 * kk + nx * 34 * slack, e.ay + dy * 0.3 * kk + ny * 34 * slack - 8 * slack], c2 = [e.ax + dx * 0.7 * kk - nx * 18 * slack, e.ay + dy * 0.7 * kk - ny * 18 * slack], tp = [e.ax + dx * kk, e.ay + dy * kk];
    const N = 22, pts = []; for (let i = 0; i <= N; i++) { const t = i / N, u = 1 - t; pts.push([u * u * u * e.ax + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * tp[0], u * u * u * e.ay + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * tp[1]]); }
    const al = e.al === undefined ? 1 : e.al, col = e.col;
    const stroke = (c, w0, w1, oy = 0) => { ctx.strokeStyle = c; for (let i = 1; i <= N; i++) { ctx.lineWidth = lerp(w0, w1, i / N); ctx.beginPath(); ctx.moveTo(pts[i - 1][0], pts[i - 1][1] + oy); ctx.lineTo(pts[i][0], pts[i][1] + oy); ctx.stroke(); } };
    ctx.globalAlpha = al;
    if (e.style === 'aurora') { ctx.globalCompositeOperation = 'lighter'; fxGlow(tp[0], tp[1], 10, '#8af0c0', 0.6 * al); ctx.globalCompositeOperation = 'source-over'; FX_RAINBOW.forEach((c, i) => { ctx.globalAlpha = al * 0.8; stroke(c, 2, 0.6, (i - 2) * 1.5); }); ctx.globalAlpha = al * 0.7; stroke('#ffffff', 0.6, 0.2); return; }
    stroke(e.style === 'vine' ? '#2a5a24' : shade(col[2], -0.2), 3.6, 1.2); stroke(e.style === 'vine' ? '#5aa040' : col[0], 2.4, 0.7); stroke(e.style === 'vine' ? '#a8e070' : col[1], 0.7, 0.2, -0.5);
    if (e.style === 'vine') for (let i = 4; i < N; i += 4) fxLeaf(pts[i][0], pts[i][1] - 1.5, 1.6, (i % 8 ? -0.8 : 0.8) - 1.57, 1, i % 8 ? '#5ac04a' : '#3e8a3a');
  },
  strand(e, k) {
    // a strand of silk or glowing thread shot across
    const tx = lerp(e.ax, e.tx, Math.min(1, e.kk)), ty = lerp(e.ay, e.ty, Math.min(1, e.kk));
    ctx.globalAlpha = 1 - k; fxAdd2(tx, ty, 6, e.col[0], 0.6);
    ctx.strokeStyle = e.col[0]; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(e.ax, e.ay); ctx.quadraticCurveTo((e.ax + tx) / 2, (e.ay + ty) / 2 + 6, tx, ty); ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 0.4; ctx.stroke();
  },
  coil(e, k, age) {
    // coils pulled tight round the target: the far half faint (behind it), the near half solid with a sheen
    const kk = e.kk || 0, al = Math.min(1, (e.life - age) / 8), rx = lerp(e.rx, e.rx * 0.6, kk), n = e.n, col = e.col, st = e.style;
    if (st === 'pincer') {
      // two claws close in from either side
      ctx.globalAlpha = al;
      for (const sd of [-1, 1]) { const px = e.x + sd * (rx + 2); ctx.fillStyle = col[2]; ctx.beginPath(); ctx.moveTo(px, e.y + 12); ctx.quadraticCurveTo(px + sd * 14, e.y - 6, px - sd * 6, e.y - 18); ctx.quadraticCurveTo(px + sd * 4, e.y - 4, px - sd * 2, e.y + 12); ctx.fill(); ctx.fillStyle = col[0]; ctx.beginPath(); ctx.moveTo(px, e.y + 10); ctx.quadraticCurveTo(px + sd * 10, e.y - 4, px - sd * 5, e.y - 15); ctx.quadraticCurveTo(px + sd * 3, e.y - 4, px, e.y + 10); ctx.fill(); }
      return;
    }
    if (st === 'magma' || st === 'thread' || st === 'spirit') fxAdd2(e.x, e.y, rx * 1.4, col[0], 0.35 * al);
    for (let i = 0; i < n; i++) {
      const yy = e.y - 16 + i * (32 / Math.max(1, n - 1)), tilt = (i - (n - 1) / 2) * 0.12 + Math.sin(age * 0.2 + i) * 0.03, ry = rx * 0.28, lw = st === 'web' ? 0.8 : st === 'magma' ? 3 : 2.4;
      ctx.globalAlpha = 0.35 * al; ctx.strokeStyle = col[2]; ctx.lineWidth = lw * 0.7; ctx.beginPath(); ctx.ellipse(e.x, yy, rx, ry, tilt, Math.PI, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = al * (st === 'spirit' ? 0.6 + 0.3 * Math.sin(age * 0.4 + i) : 1); ctx.strokeStyle = st === 'web' ? '#f4f4f8' : col[0]; ctx.lineWidth = lw; ctx.beginPath(); ctx.ellipse(e.x, yy, rx, ry, tilt, 0, Math.PI); ctx.stroke();
      ctx.strokeStyle = st === 'web' ? '#ffffff' : col[1]; ctx.lineWidth = lw * 0.3; ctx.beginPath(); ctx.ellipse(e.x, yy - 0.5, rx, ry, tilt, 0.3, Math.PI - 0.3); ctx.stroke();
    }
    if (st === 'web') { ctx.globalAlpha = 0.5 * al; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 0.4; for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; ctx.beginPath(); ctx.moveTo(e.x, e.y); ctx.lineTo(e.x + Math.cos(a) * rx * 1.2, e.y + Math.sin(a) * rx * 1.05); ctx.stroke(); } }
  },
  sonic(e, k, age) {
    // a crescent of sound rolling outward, growing as it goes
    const d = Math.min(age * e.sp, e.dist), x = e.x + e.ux * d, y = e.y + e.uy * d, r = e.r + d * 0.14, a = Math.atan2(e.uy, e.ux), cx = x - e.ux * r, cy = y - e.uy * r;
    const al = (1 - k) * Math.min(1, age / 2) * (d >= e.dist ? 0.5 : 1), w = e.w || 1;
    const path = () => { ctx.beginPath(); if (e.wavy) { for (let i = 0; i <= 12; i++) { const t = a - 0.9 + i / 12 * 1.8, rr = r + Math.sin(i * 1.4 + age * 0.6) * 1.2; ctx.lineTo(cx + Math.cos(t) * rr, cy + Math.sin(t) * rr); } } else ctx.arc(cx, cy, r, a - 0.9, a + 0.9); };
    ctx.globalAlpha = al * 0.5; ctx.strokeStyle = e.col[2]; ctx.lineWidth = 4 * w; path(); ctx.stroke();
    ctx.globalAlpha = al; ctx.strokeStyle = e.col[0]; ctx.lineWidth = 2 * w; path(); ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 0.7 * w; path(); ctx.stroke();
  },
  shadow(e, k) {
    // the shadow of something about to land, or a giant's footprint
    ctx.globalAlpha = 0.35 * Math.min(1, (e.life - e.age) / 6); ctx.fillStyle = '#141420';
    ctx.beginPath(); ctx.ellipse(e.x, e.y, e.r, e.r * 0.3, 0, 0, 7); ctx.fill();
    if (e.foot) for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(e.x - e.r * 0.6 + i * e.r * 0.4, e.y - e.r * 0.36, e.r * 0.13, e.r * 0.07, 0, 0, 7); ctx.fill(); }
  },
  crack(e, k, age) {
    // a crack running across the ground from the user to the target, glowing for lightning and fire
    if (!e.pts) {
      const r = rng(e.seed || 3), dx = e.x1 - e.x0, dy = e.y1 - e.y0, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L, n = Math.round(L / 6);
      e.pts = []; for (let i = 0; i <= n; i++) { const o = i === 0 ? 0 : (r() - 0.5) * 6; e.pts.push([e.x0 + dx * i / n + nx * o, e.y0 + dy * i / n + ny * o * 0.5]); }
      e.br = []; for (let q = 0; q < 4; q++) { const si = 2 + Math.floor(r() * (n - 3)), s = e.pts[si], bp = [s]; let bx = s[0], by = s[1]; const sd = r() < 0.5 ? -1 : 1; for (let i = 0; i < 3; i++) { bx += dx / n * 0.6 + nx * sd * (2 + r() * 3); by += dy / n * 0.6 + ny * sd * (1 + r() * 1.5); bp.push([bx, by]); } e.br.push([si, bp]); }
    }
    const n = e.pts.length - 1, m = Math.min(1, age / e.grow) * n, al = k > 0.6 ? (1 - k) / 0.4 : 1, w = e.w || 1;
    const draw = (c, lw, oy, comp) => {
      ctx.globalCompositeOperation = comp || 'source-over'; ctx.strokeStyle = c; ctx.lineWidth = lw * w;
      ctx.beginPath(); for (let i = 0; i <= Math.floor(m); i++) ctx.lineTo(e.pts[i][0], e.pts[i][1] + oy);
      const i0 = Math.floor(m); if (i0 < n) ctx.lineTo(lerp(e.pts[i0][0], e.pts[i0 + 1][0], m - i0), lerp(e.pts[i0][1], e.pts[i0 + 1][1], m - i0) + oy); ctx.stroke();
      for (const [si, bp] of e.br) if (m > si + 2) { ctx.lineWidth = lw * w * 0.55; ctx.beginPath(); bp.forEach(p => ctx.lineTo(p[0], p[1] + oy)); ctx.stroke(); }
    };
    ctx.globalAlpha = al * 0.8; draw('#f0dcb8', 0.8, 0.9);
    ctx.globalAlpha = al; draw('#2a1e14', 1.8, 0);
    if (e.glow) { ctx.globalAlpha = al * (0.7 + 0.3 * Math.sin(age * 0.8)); draw(e.glow, 0.9, 0, 'lighter'); }
  },
  cloud(e, k, age) {
    // a bank of cloud: dark puffs with lit tops; lit from inside when lightning strikes
    if (!e.puffs) { const r = rng(e.seed || 5); e.puffs = []; for (let i = 0; i < 9; i++) e.puffs.push([(i / 8 - 0.5) * e.w + (r() - 0.5) * 6, (r() - 0.5) * 8 - (Math.abs(i - 4) < 2 ? 4 : 0), 7 + r() * 5]); e.puffs.sort((p, q) => p[1] - q[1]); }
    const a = Math.min(1, e.a || 0), dk = e.pale ? '#b8c4d4' : '#3c3c4c', lt = e.pale ? '#f0f4fa' : '#62627a', drift = Math.sin(age * 0.05) * 2;
    ctx.globalAlpha = a * 0.92;
    ctx.fillStyle = dk; for (const [dx, dy, r] of e.puffs) { ctx.beginPath(); ctx.arc(e.x + dx + drift, e.y + dy, r, 0, 7); ctx.fill(); }
    ctx.fillStyle = lt; for (const [dx, dy, r] of e.puffs) { ctx.beginPath(); ctx.arc(e.x + dx + drift - r * 0.2, e.y + dy - r * 0.3, r * 0.6, 0, 7); ctx.fill(); }
    if ((e.flash && Game.frame - e.flash < 3) || e.flick) fxAdd2(e.x + drift, e.y, e.w * 0.8, '#fff8c0', e.flick ? 0.4 : 0.9);
  },
  wave(e, k, age) {
    // a wave rearing up, its crest curling over toward the target, foam along the lip
    const { x, y, h, dir: d, col } = e; if (h < 1) return; const al = e.al === undefined ? 1 : e.al, c = e.curl || 0, back = x - d * (30 + h * 0.4), lip = x + d * (6 + 8 * c);
    const body = () => { ctx.beginPath(); ctx.moveTo(back, y); ctx.bezierCurveTo(back + d * h * 0.35, y - h * 0.2, x - d * 16, y - h * 1.02, x, y - h); ctx.bezierCurveTo(x + d * 10, y - h * 0.98, lip + d * 4, y - h * 0.78, lip, y - h * 0.6); ctx.quadraticCurveTo(lip - d * 6, y - h * 0.66, x + d * 1, y - h * 0.5); ctx.quadraticCurveTo(x + d * 4, y - h * 0.2, x + d * 14, y); ctx.closePath(); };
    const g = ctx.createLinearGradient(0, y - h, 0, y); g.addColorStop(0, col[1]); g.addColorStop(0.35, col[0]); g.addColorStop(1, col[2]);
    if (e.spirit) { ctx.globalCompositeOperation = 'lighter'; fxGlow(x, y - h * 0.5, h, col[0], 0.4 * al); ctx.globalCompositeOperation = 'source-over'; }
    ctx.globalAlpha = al * (e.spirit ? 0.65 : 0.92); ctx.fillStyle = g; body(); ctx.fill();
    ctx.globalAlpha = al * 0.45; ctx.strokeStyle = col[1]; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(back + d * 12, y - 2); ctx.quadraticCurveTo(x - d * 12, y - h * 0.5, x - d * 5, y - h * 0.84); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(back + d * 22, y - 1); ctx.quadraticCurveTo(x - d * 4, y - h * 0.3, x - d * 1, y - h * 0.6); ctx.stroke();
    if (e.kelp) { ctx.globalAlpha = al * 0.8; ctx.strokeStyle = '#2e7a3a'; ctx.lineWidth = 1.4; for (let i = 0; i < 3; i++) { const kx = back + d * (12 + i * 9); ctx.beginPath(); ctx.moveTo(kx, y); ctx.quadraticCurveTo(kx + d * 6 + Math.sin(age * 0.3 + i) * 3, y - h * 0.3, kx + d * 4, y - h * (0.5 + i * 0.1)); ctx.stroke(); } }
    ctx.globalAlpha = al; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(x - d * 14, y - h * 0.95); ctx.bezierCurveTo(x - d * 4, y - h * 1.05, x + d * 10, y - h * 0.98, lip, y - h * 0.62); ctx.stroke();
    ctx.fillStyle = '#ffffff'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(x - d * (4 + i * 4), y - h * (0.97 - i * 0.03) + Math.sin(age * 0.5 + i) * 0.8, 1.3 - i * 0.12, 0, 7); ctx.fill(); }
    ctx.globalAlpha = al * 0.6; ctx.beginPath(); ctx.ellipse(x + d * 4, y - 1, 16, 2.6, 0, 0, 7); ctx.fill();
  },
  pillar(e, k, age) {
    // a column of water, steam or flame with rippling sides, a bright core and a crown of spray
    const { x, y, h, col } = e, w = e.w, al = e.al === undefined ? 1 : e.al, fire = e.style === 'fire'; if (h < 1) return;
    const side = (sc, ph) => { const pts = []; for (let i = 0; i <= 10; i++) { const f = i / 10, ww = w * sc * (fire ? 1 - f * 0.55 : 0.6 + f * 0.5) * (1 + 0.14 * Math.sin(age * 0.7 + i * 1.3 + ph)); pts.push([ww / 2, y - h * f]); } return pts; };
    const shape = sc => { const L = side(sc, 0), R = side(sc, 2); ctx.beginPath(); L.forEach(p => ctx.lineTo(x - p[0], p[1])); for (let i = R.length - 1; i >= 0; i--) ctx.lineTo(x + R[i][0], R[i][1]); ctx.closePath(); };
    if (fire) ctx.globalCompositeOperation = 'lighter';
    fxGlow(x, y - h * 0.5, w * 2.2, col[0], 0.4 * al);
    const g = ctx.createLinearGradient(0, y, 0, y - h);
    if (fire) { g.addColorStop(0, col[2]); g.addColorStop(0.3, col[0]); g.addColorStop(0.75, col[1]); g.addColorStop(1, fxA(col[1], 0)); }
    else if (e.style === 'steam') { g.addColorStop(0, 'rgba(220,228,236,0.9)'); g.addColorStop(0.7, 'rgba(255,255,255,0.6)'); g.addColorStop(1, 'rgba(255,255,255,0)'); }
    else { g.addColorStop(0, col[2]); g.addColorStop(0.45, col[0]); g.addColorStop(0.85, col[1]); g.addColorStop(1, 'rgba(255,255,255,0)'); }
    ctx.globalAlpha = al * 0.9; ctx.fillStyle = g; shape(1); ctx.fill();
    ctx.globalAlpha = al * 0.6; ctx.fillStyle = fire ? '#fff6c0' : '#ffffff'; shape(0.35); ctx.fill();
    if (fire) for (let i = 0; i < 5; i++) { ctx.globalAlpha = al * 0.7; fxTear(x + (i - 2) * w * 0.18, y - h * (0.85 + (i % 2) * 0.1), 2.6, 8 + 3 * Math.sin(age + i), -Math.PI / 2 + (i - 2) * 0.15, col[i % 2]); }
    else { ctx.globalAlpha = al * 0.9; ctx.fillStyle = '#ffffff'; for (let i = 0; i < 6; i++) { const a = -Math.PI * (i + 0.5) / 6; ctx.beginPath(); ctx.arc(x + Math.cos(a) * w * 0.55, y - h + Math.sin(a) * 4 + 3, 2.2 + Math.sin(age * 0.6 + i) * 0.5, 0, 7); ctx.fill(); } }
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = al * 0.6; ctx.fillStyle = fire ? col[1] : '#ffffff'; ctx.beginPath(); ctx.ellipse(x, y - 1, w * 0.9, 3, 0, 0, 7); ctx.fill();
  },
  heat(e, k, age) {
    // heat haze: the air shimmers in wavering rings over a red glow
    const al = Math.sin(k * Math.PI); fxAdd2(e.x, e.y, e.r * 1.4, e.col[2], 0.5 * al);
    ctx.globalAlpha = 0.5 * al; ctx.strokeStyle = e.col[0]; ctx.lineWidth = 0.8;
    for (let j = 0; j < 3; j++) { const rr = e.r * (0.45 + j * 0.25) + (age * 0.4) % 6; ctx.beginPath(); for (let i = 0; i <= 28; i++) { const a = i / 28 * 6.283, q = rr * (1 + 0.08 * Math.sin(a * 6 + age * 0.6 + j)); ctx.lineTo(e.x + Math.cos(a) * q, e.y + Math.sin(a) * q * 0.9); } ctx.stroke(); }
  },
  vortex(e, k, age) {
    // a willy-willy: a dusty funnel of turning rings, widest at the top
    const { x, y, h } = e, al = e.al === undefined ? 1 : e.al; if (h < 1) return;
    for (let i = 0; i < 11; i++) {
      const f = i / 10, yy = y - h * f, rx = 4 + f * 22, ry = rx * 0.3, ph = age * 0.55 + i * 0.7, sx = x + Math.sin(age * 0.2 + f * 3) * 3 * f;
      ctx.globalAlpha = al * (0.55 + 0.4 * f); ctx.strokeStyle = i % 2 ? '#f0e6d4' : '#a88660'; ctx.lineWidth = 2.4 - f * 0.8;
      ctx.beginPath(); ctx.ellipse(sx, yy, rx, ry, 0, ph, ph + Math.PI * 1.3); ctx.stroke();
    }
    ctx.globalAlpha = al * 0.35; fxGlow(x, y - 2, 18, '#b89a70', 0.8);
  },
  wheel(e, k, age, b) {
    // a spinning wheel of blades (or spines) wrapped round a rolling Wildling
    const v = b.vis[e.side], c = b.center(e.side), x = c.x, y = c.y + 6 + v.oy, r = 24, al = e.al || 0, col = e.col;
    ctx.globalCompositeOperation = 'lighter'; fxGlow(x, y, r * 1.4, col[0], 0.35 * al); ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = al * 0.5; ctx.strokeStyle = col[1]; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = age * 0.55 + i * Math.PI / 4;
      ctx.globalAlpha = al * 0.85; ctx.strokeStyle = i % 2 ? col[0] : col[2]; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(x, y, r - 2, a, a + 0.5); ctx.stroke();
      if (e.spikes) { const sx = x + Math.cos(a) * r, sy = y + Math.sin(a) * r; ctx.fillStyle = '#e8dcc8'; ctx.beginPath(); ctx.moveTo(sx + Math.cos(a) * 6, sy + Math.sin(a) * 6); ctx.lineTo(sx + Math.cos(a + 1.57) * 1.6, sy + Math.sin(a + 1.57) * 1.6); ctx.lineTo(sx - Math.cos(a + 1.57) * 1.6, sy - Math.sin(a + 1.57) * 1.6); ctx.fill(); }
    }
  },
  comet(e, k) {
    // the streak of a dive from on high
    const kk = Math.min(1, e.kk || 0), hx = lerp(e.x0, e.x1, kk), hy = lerp(e.y0, e.y1, kk), tk = Math.max(0, kk - 0.7), tx = lerp(e.x0, e.x1, tk), ty = lerp(e.y0, e.y1, tk);
    ctx.globalAlpha = kk >= 1 ? 1 - k : 1; if (e.fire) ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createLinearGradient(tx, ty, hx, hy); g.addColorStop(0, fxA(e.col[0], 0)); g.addColorStop(1, e.col[0]);
    for (const [c, lw] of [[g, 7], [e.col[1], 3], ['#ffffff', 1.2]]) { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(lerp(tx, hx, lw === 7 ? 0 : 0.35), lerp(ty, hy, lw === 7 ? 0 : 0.35)); ctx.lineTo(hx, hy); ctx.stroke(); }
    ctx.globalCompositeOperation = 'lighter'; fxGlow(hx, hy, 10, e.col[0], 0.8);
  },
  spike(e, k, age) {
    // something sharp thrust out and drawn back: a spine, a thorn, a beak or a tendril
    const g = e.grow || 4, p = age < g ? easeOut(age / g) : age > e.life - 5 ? Math.max(0, (e.life - age) / 5) : 1; if (p <= 0) return;
    const tx = lerp(e.x0, e.x1, p), ty = lerp(e.y0, e.y1, p), a = Math.atan2(e.y1 - e.y0, e.x1 - e.x0), nx = -Math.sin(a), ny = Math.cos(a), w = e.w || 3, col = e.col;
    if (e.style === 'tendril') {
      ctx.strokeStyle = '#3e8a3a'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(e.x0, e.y0); ctx.quadraticCurveTo((e.x0 + tx) / 2 + nx * 10, (e.y0 + ty) / 2 + ny * 10, tx, ty); ctx.stroke();
      ctx.strokeStyle = '#8ad070'; ctx.lineWidth = 0.7; ctx.stroke(); fxStar(tx, ty, 3, 4, 0.3, '#c060e0', age * 0.2); return;
    }
    const base = e.style === 'beak' ? 0.55 : 0;
    const bx = lerp(e.x0, tx, base), by = lerp(e.y0, ty, base);
    const fill = e.style === 'beak' ? '#e8a040' : col[2], light = e.style === 'beak' ? '#ffd880' : col[1];
    ctx.fillStyle = fill; ctx.beginPath(); ctx.moveTo(bx + nx * w, by + ny * w); ctx.lineTo(tx, ty); ctx.lineTo(bx - nx * w, by - ny * w); ctx.closePath(); ctx.fill();
    ctx.fillStyle = light; ctx.beginPath(); ctx.moveTo(bx + nx * w * 0.8, by + ny * w * 0.8); ctx.lineTo(tx, ty); ctx.lineTo(bx, by); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = shade(fill, -0.45); ctx.lineWidth = 0.4; ctx.beginPath(); ctx.moveTo(bx + nx * w, by + ny * w); ctx.lineTo(tx, ty); ctx.lineTo(bx - nx * w, by - ny * w); ctx.stroke();
    if (p >= 1 && age < g + 3) fxAdd2(tx, ty, 8, '#ffffff', 0.8);
  },
  stream(e, k, age) {
    // a jet of water, wavering along its length
    const kk = Math.min(1, e.kk), dx = (e.tx - e.ax) * kk, dy = (e.ty - e.ay) * kk, L = Math.hypot(e.tx - e.ax, e.ty - e.ay), nx = -(e.ty - e.ay) / L, ny = (e.tx - e.ax) / L, al = e.al === undefined ? 1 : e.al;
    const path = () => { ctx.beginPath(); for (let i = 0; i <= 18; i++) { const t = i / 18, o = Math.sin(i * 0.9 - age * 0.8) * 1.3 * t; ctx.lineTo(e.ax + dx * t + nx * o, e.ay + dy * t + ny * o); } };
    for (const [c, lw, a] of [[e.col[2], 4, 0.5], [e.col[0], 2.6, 0.85], [e.col[1], 1.1, 0.9], ['#ffffff', 0.4, 1]]) { ctx.globalAlpha = a * al; ctx.strokeStyle = c; ctx.lineWidth = lw; path(); ctx.stroke(); }
  },
  pring(e, k, age) {
    // a ring of force rolling from the user to the target; Deep Time's has the ticks of a clock face
    const p = Math.min(1, age / e.dur); if (p >= 1) return; const x = lerp(e.x0, e.x1, p), y = lerp(e.y0, e.y1, p), r = 5 + p * 11, a = Math.atan2(e.uy, e.ux), al = Math.min(1, age / 3);
    ctx.globalCompositeOperation = 'lighter'; fxGlow(x, y, r * 1.6, e.col[0], 0.4 * al);
    ctx.globalAlpha = al; ctx.strokeStyle = e.col[0]; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.ellipse(x, y, r * 0.42, r, a, 0, 7); ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 0.7; ctx.stroke();
    if (e.clock) { ctx.strokeStyle = e.col[1]; ctx.lineWidth = 0.6; for (let i = 0; i < 12; i++) { const t = i / 12 * 6.283, ca = Math.cos(t), sa = Math.sin(t), px = r * 0.42 * ca, py = r * sa, rx = x + px * Math.cos(a) - py * Math.sin(a), ry = y + px * Math.sin(a) + py * Math.cos(a); ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(lerp(rx, x, 0.2), lerp(ry, y, 0.2)); ctx.stroke(); } }
  },
  clock(e, k, age) {
    // a clock face whose hands spin backwards: time itself turned on the target
    const { x, y, r, col } = e, al = Math.min(1, age / 4) * (1 - k);
    ctx.globalCompositeOperation = 'lighter'; fxGlow(x, y, r * 1.5, col[0], 0.5 * al);
    ctx.globalAlpha = al; ctx.strokeStyle = col[0]; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke();
    ctx.strokeStyle = col[1]; ctx.lineWidth = 0.8; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r * 0.82, y + Math.sin(a) * r * 0.82); ctx.lineTo(x + Math.cos(a) * r * (i % 3 ? 0.92 : 0.7), y + Math.sin(a) * r * (i % 3 ? 0.92 : 0.7)); ctx.stroke(); }
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.4; const h1 = -age * 0.5, h2 = -age * 0.09;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(h1) * r * 0.78, y + Math.sin(h1) * r * 0.78); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(h2) * r * 0.5, y + Math.sin(h2) * r * 0.5); ctx.stroke();
  },
  beam(e, k, age) {
    // a beam in layers of glow, with threads of light winding round it and pulses running down it
    const { a, t, col, w } = e, ang = Math.atan2(t.y - a.y, t.x - a.x), len = Math.hypot(t.x - a.x, t.y - a.y), wob = 1 + 0.15 * Math.sin(age * 0.8), ca = Math.cos(ang), sa = Math.sin(ang);
    if (w <= 0.01) return;
    ctx.globalCompositeOperation = 'lighter';
    const line = (lw, c, al, off = 0, wav = 0) => { ctx.globalAlpha = al; ctx.strokeStyle = c; ctx.lineWidth = lw * w; ctx.beginPath(); if (!wav) { ctx.moveTo(a.x - sa * off, a.y + ca * off); ctx.lineTo(t.x - sa * off, t.y + ca * off); } else for (let d = 0; d <= len; d += 3) { const o = off + Math.sin(d * 0.18 - age * 0.6) * wav; ctx.lineTo(a.x + ca * d - sa * o, a.y + sa * d + ca * o); } ctx.stroke(); };
    const wav = e.style === 'spirit' ? 2.5 : 0;
    if (e.style === 'rainbow') FX_RAINBOW.forEach((c, i) => line(2.6 * wob, c, 0.75, (i - 2) * 1.8 * w));
    else { line(14, col[0], 0.22, 0, wav); line(7 * wob, col[0], 0.75, 0, wav); line(3.6 * wob, col[1], 0.95, 0, wav); }
    line(1.4, '#ffffff', 1, 0, wav);
    ctx.globalAlpha = 0.9 * w; ctx.lineWidth = 0.6; ctx.strokeStyle = col[1];
    for (const ph of [0, Math.PI]) { ctx.beginPath(); for (let d = 0; d <= len; d += 2) { const o = Math.sin(d * 0.25 - age * 0.5 + ph) * 4.5 * w; ctx.lineTo(a.x + ca * d - sa * o, a.y + sa * d + ca * o); } ctx.stroke(); }
    // pulses (or pearls) running down the beam
    for (let i = 0; i < 4; i++) {
      const f = ((age * 0.06 + i / 4) % 1), px = a.x + ca * len * f, py = a.y + sa * len * f;
      if (e.style === 'pearl') { ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = w; const g = ctx.createRadialGradient(px - 1, py - 1, 0.2, px, py, 3.2); g.addColorStop(0, '#ffffff'); g.addColorStop(0.6, '#f4e4f0'); g.addColorStop(1, '#b890c0'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py, 3.2, 0, 7); ctx.fill(); ctx.globalCompositeOperation = 'lighter'; }
      else { ctx.globalAlpha = 0.8 * w; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.ellipse(px, py, 2, 6 * w, ang, 0, 7); ctx.stroke(); }
    }
    ctx.globalAlpha = 1; fxGlow(a.x, a.y, 10 * w, col[0], 0.8); fxGlow(t.x, t.y, 15 * w, col[0], 0.7);
    fxStar(t.x, t.y, 13 * w, 4, 0.16, '#ffffff', age * 0.1); fxStar(t.x, t.y, 8 * w, 4, 0.2, col[1], age * 0.1 + 0.78);
    if (e.style === 'moon') { ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = w; fxGlow(a.x, a.y - 14, 12, '#c8d0ff', 0.6); fxMoon(a.x, a.y - 14, 6, '#f4f6ff'); }
  },
  arc(e, k, age) {
    // a gust: a curved stroke that swells in the middle and tapers at both ends
    const x = e.x + e.vx * age, y = e.y + e.vy * age, a0 = -0.7 + (e.spin || 0) * 0.2, a1 = 1.3 + (e.spin || 0) * 0.2, al = Math.min(1, (e.life - age) / 8);
    ctx.save(); ctx.translate(x, y); ctx.scale(e.flip || 1, 1); ctx.strokeStyle = e.col;
    for (let i = 0; i < 10; i++) {
      const t0 = i / 10, t1 = (i + 1) / 10, aa = lerp(a0, a1, t0), ab = lerp(a0, a1, t1);
      ctx.globalAlpha = al * (0.5 + 0.5 * Math.sin(t0 * Math.PI)); ctx.lineWidth = (0.5 + 2.8 * Math.sin((t0 + t1) / 2 * Math.PI)) * (e.w || 1);
      ctx.beginPath(); ctx.arc(0, 0, e.r, aa, ab); ctx.stroke();
    }
    ctx.restore();
  },
  chev(e, k, age) {
    // chevrons climbing (a stat up) or sinking (a stat down); two columns when it rose or fell sharply
    const s = e.up ? -1 : 1;
    for (let j = 0; j < e.n; j++) for (let i = 0; i < 3; i++) {
      const x = e.x + (e.n > 1 ? (j ? 9 : -9) : 0), yy = e.up ? e.y + 18 - age * 1 - i * 9 + j * 4 : e.y - 26 + age * 0.8 + i * 9 + j * 4, al = Math.min(1, (age - i * 2) / 4) * (1 - k);
      if (al <= 0) continue;
      const shape = () => { ctx.beginPath(); ctx.moveTo(x - 6, yy - s * 3); ctx.lineTo(x, yy + s * 3); ctx.lineTo(x + 6, yy - s * 3); ctx.lineTo(x + 6, yy - s * 6.4); ctx.lineTo(x, yy - s * 0.4); ctx.lineTo(x - 6, yy - s * 6.4); ctx.closePath(); };
      ctx.globalAlpha = al; ctx.globalCompositeOperation = 'lighter'; fxGlow(x, yy - s * 2, 10, e.col, 0.35); ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = e.col; shape(); ctx.fill(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 0.6; ctx.stroke();
    }
  },
  shield(e, k, age) {
    // a barrier: hexagon tiles, a bubble, a crust of ice, a ward of runes, or a wall of rocks rising in front.
    // A lowered Defence shows the barrier cracking and falling apart.
    const sIn = Math.min(1, age / 6), al = k > 0.7 ? (1 - k) / 0.3 : 1, { x, y, r, col } = e, rx = r * (0.8 + 0.2 * sIn), ry = rx * 1.12;
    if (e.style === 'rock') {
      for (let i = 0; i < 6; i++) { const rise = Math.min(1, Math.max(0, (age - i) / 6)), px = x - 26 + i * 10.5, py = y + 30 - rise * (10 + (i % 2) * 4); ctx.globalAlpha = al; fxRock(px, py, 5.5 + (i % 3), 50 + i * 7, i, ['#a88a62', '#8a7050', '#c8a878'][i % 3]); }
      return;
    }
    const cracking = e.style === 'crack', cr = cracking ? Math.max(0, (k - 0.35) / 0.65) : 0;
    ctx.save(); ctx.globalAlpha = al * (1 - cr);
    ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 7);
    const g = ctx.createRadialGradient(x - rx * 0.3, y - ry * 0.4, 0, x, y, rx * 1.1);
    if (e.style === 'bubble') { g.addColorStop(0, 'rgba(255,255,255,0.05)'); g.addColorStop(0.8, fxA(col, 0.15)); g.addColorStop(1, fxA(col, 0.45)); }
    else { g.addColorStop(0, fxA(col, 0.08)); g.addColorStop(0.85, fxA(col, 0.22)); g.addColorStop(1, fxA(col, 0.5)); }
    ctx.fillStyle = g; ctx.fill(); ctx.clip();
    if (e.style === 'hex' || cracking || e.style === 'ward') {
      ctx.strokeStyle = fxA(col, 0.55); ctx.lineWidth = 0.5; const hs = 5;
      for (let row = -6; row <= 6; row++) for (let colm = -5; colm <= 5; colm++) { const hx = x + colm * hs * 1.73 + (row % 2 ? hs * 0.866 : 0), hy = y + row * hs * 1.5; ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + 0.5236; ctx.lineTo(hx + Math.cos(a) * hs, hy + Math.sin(a) * hs); } ctx.closePath(); ctx.stroke(); }
    }
    if (e.style === 'ice') { ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 0.5; const rr = rng(9); for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(x + (rr() - 0.5) * rx * 2, y + (rr() - 0.5) * ry * 2); ctx.lineTo(x + (rr() - 0.5) * rx * 2, y + (rr() - 0.5) * ry * 2); ctx.stroke(); } }
    ctx.restore(); ctx.globalAlpha = al * (1 - cr);
    ctx.strokeStyle = e.style === 'bubble' ? '#e0f4ff' : col; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 7); ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(x, y, rx * 0.86, ry * 0.88, 0, 3.6, 4.5); ctx.stroke();
    if (e.style === 'bubble') FX_RAINBOW.forEach((c, i) => { ctx.strokeStyle = c; ctx.globalAlpha = al * 0.35; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.ellipse(x, y, rx - 1, ry - 1, 0, 0.3 + i * 0.25, 0.55 + i * 0.25); ctx.stroke(); });
    if (e.style === 'ward') for (let i = 0; i < 6; i++) { const a = age * 0.08 + i * 1.047; ctx.globalAlpha = al; fxStar(x + Math.cos(a) * rx, y + Math.sin(a) * ry * 0.3 + ry * 0.55, 2.2, 4, 0.4, '#f0e8ff', a); }
    if (age < 6) { ctx.globalAlpha = (1 - sIn) * 0.5; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 7); ctx.fill(); }
    if (cracking && k > 0.25) {
      // cracks spread across it, then the pieces drop away
      const rr = rng(21), c2 = Math.min(1, (k - 0.25) * 4); ctx.globalAlpha = al * (1 - cr * 0.6); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 0.8;
      for (let i = 0; i < 6; i++) { let px = x + (rr() - 0.5) * 6, py = y + (rr() - 0.5) * 6; const a = rr() * 6.283; ctx.beginPath(); ctx.moveTo(px, py); for (let j = 0; j < 4; j++) { px += Math.cos(a + (rr() - 0.5)) * rx * 0.28 * c2; py += Math.sin(a + (rr() - 0.5)) * ry * 0.28 * c2; ctx.lineTo(px, py); } ctx.stroke(); }
      for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, px = x + Math.cos(a) * rx * 0.8, py = y + Math.sin(a) * ry * 0.8 + cr * cr * 30; ctx.globalAlpha = al * cr * (1 - cr); ctx.fillStyle = fxA(col, 0.7); ctx.beginPath(); ctx.moveTo(px, py - 3); ctx.lineTo(px + 3, py + 1); ctx.lineTo(px - 2, py + 3); ctx.fill(); }
    }
  },
  rune(e, k, age) {
    // a ring of runes turning on the ground under a Wildling, with light rising from it
    const { x, y, r, col } = e, al = Math.min(1, age / 5) * (k > 0.7 ? (1 - k) / 0.3 : 1), ry = r * 0.34;
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = al;
    fxGlow(x, y, r * 1.2, col, 0.4);
    ctx.strokeStyle = col; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(x, y, r, ry, 0, 0, 7); ctx.stroke();
    ctx.lineWidth = 0.6; ctx.beginPath(); ctx.ellipse(x, y, r * 0.72, ry * 0.72, 0, 0, 7); ctx.stroke();
    for (let i = 0; i < 8; i++) { const a = age * 0.06 + i * 0.785, px = x + Math.cos(a) * r * 0.86, py = y + Math.sin(a) * ry * 0.86; fxStar(px, py, 1.8, 4, 0.35, '#ffffff', a); }
    ctx.beginPath(); for (let i = 0; i <= 6; i++) { const a = -age * 0.04 + i * 2.513; ctx.lineTo(x + Math.cos(a) * r * 0.66, y + Math.sin(a) * ry * 0.66); } ctx.stroke();
    const g = ctx.createLinearGradient(0, y, 0, y - 50); g.addColorStop(0, fxA(col, 0.35 * al)); g.addColorStop(1, fxA(col, 0)); ctx.fillStyle = g; ctx.fillRect(x - r * 0.7, y - 50, r * 1.4, 50);
  },
  dizzy(e, k, age) {
    // stars wheeling round a dazed head
    const al = Math.min(1, age / 4) * (k > 0.7 ? (1 - k) / 0.3 : 1);
    ctx.globalAlpha = al * 0.5; ctx.strokeStyle = '#ffe070'; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.ellipse(e.x, e.y, e.r, e.r * 0.32, 0, 0, 7); ctx.stroke();
    for (let i = 0; i < 3; i++) { const a = age * 0.16 + i * 2.094, px = e.x + Math.cos(a) * e.r, py = e.y + Math.sin(a) * e.r * 0.32, f = Math.sin(a) > 0; ctx.globalAlpha = al * (f ? 1 : 0.5); fxStar(px, py, f ? 3 : 2.2, 5, 0.45, '#ffe070', a); fxStar(px, py, f ? 1.4 : 1, 5, 0.45, '#ffffff', a); }
  },
  focus(e, k, age) {
    // a menacing glare: dark speed lines close in on the target from all round
    const al = Math.sin(k * Math.PI), r = rng(Math.floor(age / 2) * 7 + 3);
    ctx.globalAlpha = al * 0.4; ctx.fillStyle = '#3a1a30';
    for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283 + r() * 0.3, r0 = e.r * (0.62 + r() * 0.18), r1 = e.r * 1.05, w = 0.04; ctx.beginPath(); ctx.moveTo(e.x + Math.cos(a) * r0, e.y + Math.sin(a) * r0 * 0.9); ctx.lineTo(e.x + Math.cos(a - w) * r1, e.y + Math.sin(a - w) * r1 * 0.9); ctx.lineTo(e.x + Math.cos(a + w) * r1, e.y + Math.sin(a + w) * r1 * 0.9); ctx.fill(); }
  },
  rays(e, k, age) {
    // a dazzling fan of rays thrown from the user at the target
    const al = (1 - k) * Math.min(1, age / 2); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 9; i++) { const a = e.ang + (i - 4) * 0.1 + Math.sin(age * 0.3 + i) * 0.02, l = e.len * (0.6 + 0.4 * ((i * 37) % 10) / 10), w = 0.035; ctx.globalAlpha = al * (i % 2 ? 0.3 : 0.55); ctx.fillStyle = i % 2 ? e.col[1] : e.col[0]; ctx.beginPath(); ctx.moveTo(e.x, e.y); ctx.lineTo(e.x + Math.cos(a - w) * l, e.y + Math.sin(a - w) * l); ctx.lineTo(e.x + Math.cos(a + w) * l, e.y + Math.sin(a + w) * l); ctx.fill(); }
  },
  spiral(e, k, age) {
    // a hypnotic spiral turning over the target's face
    const al = Math.min(1, age / 4) * (1 - k); ctx.globalAlpha = al;
    for (const [c, lw] of [[e.col[2], 2], [e.col[1], 0.8]]) { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.beginPath(); for (let i = 0; i <= 60; i++) { const t = i / 60, a = t * 6.283 * 2.5 + age * 0.3, rr = t * e.r; ctx.lineTo(e.x + Math.cos(a) * rr, e.y + Math.sin(a) * rr * 0.8); } ctx.stroke(); }
  },
  frost(e, k) {
    // frost crystals spreading over the target, then melting away
    if (!e.arms) { const r = rng(e.seed || 1); e.arms = []; for (let i = 0; i < 7; i++) e.arms.push([i / 7 * 6.283 + r() * 0.5, 0.6 + r() * 0.4]); }
    const g = Math.min(1, k * 4), al = 1 - k;
    ctx.globalCompositeOperation = 'lighter'; fxGlow(e.x, e.y, e.r * 1.2, '#a8e8ff', 0.35 * al); ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = al; ctx.strokeStyle = '#e8faff'; ctx.lineWidth = 0.8;
    for (const [a, l] of e.arms) { const L = e.r * l * g, ex = e.x + Math.cos(a) * L, ey = e.y + Math.sin(a) * L; ctx.beginPath(); ctx.moveTo(e.x, e.y); ctx.lineTo(ex, ey); for (const f of [0.5, 0.75]) { const bx = e.x + Math.cos(a) * L * f, by = e.y + Math.sin(a) * L * f; ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(a + 0.7) * L * 0.2, by + Math.sin(a + 0.7) * L * 0.2); ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(a - 0.7) * L * 0.2, by + Math.sin(a - 0.7) * L * 0.2); } ctx.stroke(); }
  },
  proj(e, k, age, b) { drawProjectile(e, age, b); }
};
// projectiles, one look per kind, each dragging a tapered trail of its colour
function drawProjectile(p, F, b) {
  const col = p.col || FX_COL[p.kind] || FX_COL.impact, h = p.hist, sc = p.sc || 1, x = p.x, y = p.y;
  let ang = 0; if (h && h.length >= 4) ang = Math.atan2(y - h[h.length - 3], x - h[h.length - 4]);
  const back = ang + Math.PI, glow = (r, c, a) => fxAdd2(0, 0, r, c, a);
  if (h && h.length >= 4 && !['log', 'slab', 'boulder', 'ghostmon'].includes(p.kind)) {
    const n = h.length / 2; ctx.globalCompositeOperation = p.glow === false ? 'source-over' : 'lighter';
    for (const [c, w, al] of [[col[0], 5 * sc, 0.55], [col[1], 2 * sc, 0.8]]) for (let i = 1; i < n; i++) { const f = i / n; ctx.globalAlpha = f * al; ctx.strokeStyle = c; ctx.lineWidth = f * w; ctx.beginPath(); ctx.moveTo(h[i * 2 - 2], h[i * 2 - 1]); ctx.lineTo(h[i * 2], h[i * 2 + 1]); ctx.stroke(); }
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  }
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.globalAlpha = 1;
  const K = p.kind, rot = p.rot !== undefined ? p.rot : F * (p.spin || 0);
  if (K === 'fire' || K === 'apex') {
    glow(14, col[0], 0.7);
    fxTear(0, 0, 5.2, 16 + Math.sin(F) * 2, back + Math.sin(F * 0.7) * 0.12, col[2]); fxTear(0, 0, 4, 11, back, col[0]); fxTear(0, 0, 2.6, 6, back, col[1]);
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, 0, 1.6, 0, 7); ctx.fill();
    if (K === 'apex') fxRock(0, 0, 3, 99, F * 0.3, '#6a3a2a');
  } else if (K === 'water' || K === 'mud') {
    glow(10, col[0], K === 'mud' ? 0.15 : 0.4); const ry = 5.4 * (1 + 0.1 * Math.sin(F * 0.6)), rx = 5.4 * (1 - 0.1 * Math.sin(F * 0.6));
    fxTear(0, 0, 4.6, 10, back, col[2]);
    const gr = ctx.createRadialGradient(-1.6, -1.8, 0.4, 0, 0, 6); gr.addColorStop(0, K === 'mud' ? col[1] : '#ffffff'); gr.addColorStop(0.3, col[1]); gr.addColorStop(0.75, col[0]); gr.addColorStop(1, col[2]);
    ctx.fillStyle = gr; ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.arc(0, 0, 4, 2.2, 3.4); ctx.stroke();
  } else if (K === 'leaf') {
    glow(9, '#c8f080', 0.35);
    for (let i = 0; i < 6; i++) { const a = F * 0.35 + i * 1.047; fxLeaf(Math.cos(a) * 5, Math.sin(a) * 3.4, 1.9, a + 1.57, 1, col[i % 3]); }
  } else if (K === 'rock' || K === 'boulder') {
    fxRock(0, 0, K === 'boulder' ? 10 : 6, 4242, F * 0.25, col[0]);
  } else if (K === 'ice') {
    glow(11, '#c8f4ff', 0.6); const r = 7, a0 = F * 0.15;
    ctx.fillStyle = col[0]; ctx.beginPath(); for (let i = 0; i < 4; i++) { const a = a0 + i * Math.PI / 2, d = i % 2 ? 3 : r; ctx.lineTo(Math.cos(a) * d, Math.sin(a) * d); } ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(0, 0); for (let i = 0; i < 2; i++) { const a = a0 + i * Math.PI / 2, d = i % 2 ? 3 : r; ctx.lineTo(Math.cos(a) * d, Math.sin(a) * d); } ctx.closePath(); ctx.fill();
    ctx.strokeStyle = col[2]; ctx.lineWidth = 0.5; ctx.beginPath(); for (let i = 0; i <= 4; i++) { const a = a0 + i * Math.PI / 2, d = i % 2 ? 3 : r; ctx.lineTo(Math.cos(a) * d, Math.sin(a) * d); } ctx.stroke();
  } else if (K === 'icicle') {
    // an icicle falling point first
    glow(10, '#c8f4ff', 0.5);
    const g = ctx.createLinearGradient(-4, 0, 4, 0); g.addColorStop(0, '#ffffff'); g.addColorStop(0.5, col[0]); g.addColorStop(1, col[2]);
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-4.5, -12); ctx.lineTo(4.5, -12); ctx.lineTo(0, 10); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(-2, -11); ctx.lineTo(0, 6); ctx.stroke();
  } else if (K === 'venom') {
    glow(9, col[0], 0.4); fxTear(0, 0, 5, 10, back, col[2]);
    ctx.fillStyle = col[0]; ctx.beginPath(); ctx.ellipse(0, 0, 5 + Math.sin(F * 0.5) * 0.6, 5 - Math.sin(F * 0.5) * 0.6, 0, 0, 7); ctx.fill();
    ctx.fillStyle = col[1]; ctx.beginPath(); ctx.arc(-1.8, -1.6, 1.6, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(1.8, 1.2, 0.9, 0, 7); ctx.fill();
  } else if (K === 'spirit') {
    glow(14, col[0], 0.7); ctx.globalAlpha = 0.85; fxTear(0, 0, 5, 15, back + Math.sin(F * 0.4) * 0.3, col[0]);
    ctx.fillStyle = col[1]; ctx.beginPath(); ctx.arc(0, 0, 4, 0, 7); ctx.fill();
    ctx.fillStyle = '#3a2a5a'; ctx.fillRect(-2, -1.2, 1.2, 1.8); ctx.fillRect(0.8, -1.2, 1.2, 1.8);
  } else if (K === 'bolt') {
    glow(14, col[0], 0.8); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, 0, 3.2, 0, 7); ctx.fill();
    const r = rng(F * 7 + 1); ctx.strokeStyle = '#fff6a0'; ctx.lineWidth = 0.7;
    for (let n = 0; n < 5; n++) { ctx.beginPath(); let a = r() * 6.28, d = 3; ctx.moveTo(Math.cos(a) * d, Math.sin(a) * d); for (let i = 0; i < 3; i++) { d += 2.4; a += (r() - 0.5) * 0.9; ctx.lineTo(Math.cos(a) * d, Math.sin(a) * d); } ctx.stroke(); }
  } else if (K === 'wind') {
    ctx.strokeStyle = col[2]; ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) { ctx.globalAlpha = 0.9 - i * 0.2; ctx.lineWidth = 1.6 - i * 0.4; ctx.beginPath(); ctx.arc(0, 0, 3 + i * 2.4, F * 0.4 + i, F * 0.4 + i + 3.6); ctx.stroke(); }
  } else if (K === 'rang') {
    // a boomerang, turning end over end
    ctx.rotate(F * 0.6);
    ctx.fillStyle = '#a8703a'; ctx.beginPath(); ctx.moveTo(-8, 3); ctx.quadraticCurveTo(-2, -5, 0, -4); ctx.quadraticCurveTo(2, -5, 8, 3); ctx.quadraticCurveTo(2, -1.4, 0, -1.6); ctx.quadraticCurveTo(-2, -1.4, -8, 3); ctx.fill();
    ctx.strokeStyle = '#f0d8a0'; ctx.lineWidth = 0.5; ctx.beginPath(); ctx.moveTo(-6, 1.4); ctx.quadraticCurveTo(-2, -3.4, 0, -3); ctx.quadraticCurveTo(2, -3.4, 6, 1.4); ctx.stroke();
    ctx.fillStyle = '#d84a3a'; ctx.fillRect(-0.8, -3.6, 1.6, 1.6);
  } else if (K === 'moon') {
    glow(14, '#c8d0ff', 0.8); ctx.rotate(ang); fxMoon(0, 0, 6, '#f4f6ff'); ctx.fillStyle = '#c0c8f0'; ctx.beginPath(); ctx.arc(-3, 2, 1, 0, 7); ctx.fill();
  } else if (K === 'pearl') {
    glow(10, '#f8e0f0', 0.6); const g = ctx.createRadialGradient(-1.6, -1.6, 0.3, 0, 0, 5); g.addColorStop(0, '#ffffff'); g.addColorStop(0.55, '#f4e4f0'); g.addColorStop(1, '#a888b8');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 5, 0, 7); ctx.fill();
  } else if (K === 'star') {
    glow(14, col[0], 0.8); fxStar(0, 0, 7, 5, 0.45, col[2], F * 0.2); fxStar(0, 0, 5.4, 5, 0.45, col[0], F * 0.2); fxStar(0, 0, 2.6, 5, 0.45, '#ffffff', F * 0.2);
  } else if (K === 'egg') {
    // a speckled egg with a lightning crack, flashing as it is about to go off
    glow(12, '#ffe040', 0.5); ctx.rotate(rot * 0.6);
    const g = ctx.createRadialGradient(-1.6, -2.4, 0.4, 0, 0, 7); g.addColorStop(0, '#ffffff'); g.addColorStop(0.6, '#f0e4c8'); g.addColorStop(1, '#b8a070'); ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(0, 0, 4.6, 6, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#8a7050'; [[-2, -2], [1.6, 1], [-1, 2.6], [2, -3]].forEach(([a, c]) => { ctx.beginPath(); ctx.arc(a, c, 0.5, 0, 7); ctx.fill(); });
    ctx.strokeStyle = '#ffd020'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(-4.4, 0); ctx.lineTo(-2, -1.4); ctx.lineTo(0, 0.8); ctx.lineTo(2, -1); ctx.lineTo(4.4, 0.4); ctx.stroke();
    if (p.blink) { ctx.globalAlpha = 0.8; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(0, 0, 4.8, 6.2, 0, 0, 7); ctx.fill(); }
  } else if (K === 'gem') {
    glow(12, col[0], 0.7); ctx.rotate(rot);
    ctx.fillStyle = col[2]; ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(5, -1); ctx.lineTo(0, 6); ctx.lineTo(-5, -1); ctx.closePath(); ctx.fill();
    ctx.fillStyle = col[0]; ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(5, -1); ctx.lineTo(0, 1); ctx.lineTo(-5, -1); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(-2.4, -1); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill();
    if (p.blink) fxStar(0, 0, 8, 4, 0.15, '#ffffff', 0.4);
  } else if (K === 'seed') {
    glow(8, col[0], 0.6); ctx.rotate(rot);
    ctx.fillStyle = '#6a4424'; ctx.beginPath(); ctx.ellipse(0, 0, 3.6, 2.2, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#a8784a'; ctx.beginPath(); ctx.ellipse(-0.8, -0.6, 2, 0.9, 0, 0, 7); ctx.fill();
    ctx.rotate(-rot); fxTear(0, 0, 2, 7, back, col[0]);
  } else if (K === 'quill') {
    // a quill: dark banded shaft, pale point
    ctx.rotate(ang); ctx.lineCap = 'round';
    ctx.strokeStyle = '#3a2a1e'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(-7, 0); ctx.lineTo(3, 0); ctx.stroke();
    ctx.strokeStyle = '#e8dcc0'; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(-3, 0); ctx.lineTo(-1, 0); ctx.moveTo(1, 0); ctx.lineTo(5, 0); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(5, -0.7); ctx.lineTo(7.4, 0); ctx.lineTo(5, 0.7); ctx.fill();
  } else if (K === 'log' || K === 'brand') {
    // a falling log (on fire, for Firebrand Drop): bark, a cut end with rings
    if (K === 'brand') glow(24, '#ff9a2a', 0.8);
    ctx.rotate(0.25 + F * 0.02);
    const g = ctx.createLinearGradient(0, -5, 0, 5); g.addColorStop(0, '#8a5a34'); g.addColorStop(0.5, '#6a4224'); g.addColorStop(1, '#3e2414');
    ctx.fillStyle = g; ctx.fillRect(-16, -5, 32, 10);
    ctx.strokeStyle = '#2e1a0e'; ctx.lineWidth = 0.5; for (let i = -12; i < 16; i += 5) { ctx.beginPath(); ctx.moveTo(i, -5); ctx.lineTo(i + 2, 5); ctx.stroke(); }
    ctx.fillStyle = '#d8b07a'; ctx.beginPath(); ctx.ellipse(16, 0, 2.6, 5, 0, 0, 7); ctx.fill(); ctx.strokeStyle = '#8a6438'; ctx.beginPath(); ctx.ellipse(16, 0, 1.4, 2.8, 0, 0, 7); ctx.stroke();
    if (K === 'brand') { ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) fxTear(-12 + i * 5, -4, 2.6, 9 + Math.sin(F * 0.9 + i) * 2, -Math.PI / 2 - 0.25 + Math.sin(F * 0.3 + i) * 0.2, i % 2 ? col[0] : col[1]); }
    else for (let i = 0; i < 4; i++) fxLeaf(-10 + i * 7, -6, 1.8, -0.6 + i * 0.4, 1, ['#5ac04a', '#3e8a3a'][i % 2]);
  } else if (K === 'slab') {
    // a standing stone, cracked and lichened
    const g = ctx.createLinearGradient(-10, 0, 10, 0); g.addColorStop(0, '#b8a888'); g.addColorStop(0.6, '#8a7a62'); g.addColorStop(1, '#5a4c3a');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-10, 14); ctx.lineTo(-11, -10); ctx.lineTo(-4, -16); ctx.lineTo(8, -14); ctx.lineTo(11, 14); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#3a3026'; ctx.lineWidth = 0.6; ctx.stroke(); ctx.beginPath(); ctx.moveTo(-2, -15); ctx.lineTo(0, -4); ctx.lineTo(-3, 4); ctx.stroke();
    ctx.fillStyle = '#9ab868'; ctx.beginPath(); ctx.arc(5, 8, 1.6, 0, 7); ctx.arc(7, 10, 1.1, 0, 7); ctx.fill();
  } else if (K === 'ghostmon') {
    // the user itself, dropping out of nowhere as a pale ghost
    ctx.restore(); const m = p.side === 'me' ? b.me : b.foe; if (!m) return;
    const img = fxGhostImg(m.sp, 'foe', col[0]), hk = img._hd || 1, w = img.width / hk * 0.8, hh = img.height / hk * 0.8;
    ctx.globalAlpha = 0.75; ctx.imageSmoothingEnabled = false; ctx.drawImage(img, Math.round(x - w / 2), Math.round(y - hh * 0.7), w, hh); ctx.imageSmoothingEnabled = true;
    fxAdd2(x, y - hh * 0.3, 20, col[0], 0.5); return;
  } else {
    glow(12, col[0], 0.7); const gr = ctx.createRadialGradient(0, 0, 0, 0, 0, 6); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.45, col[1]); gr.addColorStop(1, fxA(col[2], 0));
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, 0, 6, 0, 7); ctx.fill(); fxStar(0, 0, 8, 4, 0.15, '#ffffff', F * 0.15);
  }
  ctx.restore();
}
