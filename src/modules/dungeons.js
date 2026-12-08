'use strict';
/* =========================================================
   WILDBOUND — dungeons.js
   Caves and longer routes.
     Glowworm Grotto  Rainforest Walk > Canopy Gully (dark: you only see by your own light)
     Lava Tubes       Ashfall Road > Obsidian Pass (push boulders into lava to cool it)
     Ranger's Ascent  Summit Track > Ranger's Summit (a three-floor climb before the Council)
   Cave engine: rock tiles in three palettes, ladders, wild Wildlings on every
   cave floor tile, pushable boulders (they fill water and lava), darkness.
   Eight routes are also made longer by splicing in a generated stretch.
   ========================================================= */

/* --- music and battle backdrops ---------------------------------------------- */
// caves: a hushed E minor tune; the middle wanders through C and A minor, then the tune echoes back an octave up
TRACKS.cave = buildTrack({ bpm: 92, mv: 0.05, av: 0.02,
  mel: 'e4.2 g4.2 b4.4 | a4.2 g4.2 f#4.4 | e4.2 b4.2 e5.4 | d#5.6 r.2 | c5.2 b4.2 a4.4 | b4.2 a4.2 g4.4 | f#4.2 g4.2 a4.2 f#4.2 | e4.6 r.2 |' +
    'g4.2 c5.2 e5.4 | e5.2 c5.2 a4.4 | f#4.2 b4.2 d#5.4 | e5.6 r.2 | c5.2 e5.2 g5.4 | a5.2 e5.2 c5.4 | b4.2 d#5.2 f#5.4 | a5.4 f#5.2 d#5.2 |' +
    seqOctave('e4.2 g4.2 b4.4 | a4.2 g4.2 f#4.4 | e4.2 b4.2 e5.4 | d#5.6 r.2 | c5.2 b4.2 a4.4 | b4.2 a4.2 g4.4 | f#4.2 g4.2 a4.2 f#4.2 | e4.6 r.2', 1),
  chords: 'Em Em Em B Am Em B Em' + ' C Am B Em C Am B B' + ' Em Em Em B Am Em B Em' });
Object.assign(BG_EXTRA, {
  grotto: { sky: ['#0a1018', '#18303a'], far: '#10202a', ground: '#2a3440', stripe: '#26303a', plat: '#34424e', rim: '#1e2830', hi: '#4a5a68',
    deco(R) { for (let i = 0; i < 70; i++) R((i * 73) % W, (i * 29) % 60, 1, 1 + (i % 3 === 0), i % 4 ? '#7af0d8' : '#c8fff0'); } },
  icecave: { sky: ['#4a6a8a', '#a8c8e0'], far: '#6a8aa8', ground: '#c8dcea', stripe: '#bcd2e2', plat: '#dceaf4', rim: '#9ab8d0', hi: '#ffffff',
    deco(R) { for (let x = 6; x < W; x += 22) { const h = 10 + (x * 7) % 22; for (let y = 0; y < h; y++) R(x + (y >> 2), y, Math.max(1, 6 - (y >> 2)), 1, y < 3 ? '#ffffff' : '#c8e8f8'); } } }
});

/* --- cave tiles -------------------------------------------------------------- */
const CAVE_PAL = {
  glow: { floor: '#2a3440', speck: '#36424e', wall: '#141a22', face: '#202a34', hi: '#34424e', glow: '#9affe8', light: '#4a6a70' },
  lava: { floor: '#64503f', speck: '#74604c', wall: '#2a1e1c', face: '#3a2a26', hi: '#5a4238', glow: '#ff9a40', light: '#8a5a40' },
  ice: { floor: '#c8dcea', speck: '#b4ccdc', wall: '#5a7a98', face: '#7a9ab8', hi: '#b8d8f0', glow: '#9ae8ff', light: '#eef8ff' },
  out: { floor: '#a89c88', speck: '#988c78', wall: '#5a5448', face: '#9a9282', hi: '#d0c8b4', glow: '#ffffff', light: '#e8e0d0' }
};
// ':' floor  '^' rock  'I' stalagmite  '%' lava  'Y' glowing rock  'U' ladder up  'N' ladder down  'e' cave mouth
Object.assign(TILE, { ':': { walk: 1 }, '^': {}, 'I': {}, '%': {}, 'Y': {}, 'U': { walk: 1 }, 'N': { walk: 1 }, 'e': { walk: 1 } });
const CAVE_FLOOR = { ':': 1 };
const CAVE_DRAW = {
  ':'(R, P, v) { R(0, 0, 16, 16, P.floor); const s = [[3, 4], [11, 2], [7, 11], [13, 12], [2, 13]]; for (let i = 0; i < 3; i++) { const [x, y] = s[(i + v) % 5]; R(x, y, 2, 1, P.speck); } },
  '^'(R, P, v) {
    R(0, 0, 16, 16, P.wall); R(1, 1, 6, 5, P.face); R(9, 3, 6, 6, P.face); R(3, 9, 7, 6, P.face);
    R(1, 1, 3, 1, P.hi); R(9, 3, 2, 1, P.hi); R(3, 9, 3, 1, P.hi); if (v & 1) R(12, 12, 2, 2, P.face);
  },
  'Y'(R, P, v) { CAVE_DRAW['^'](R, P, v); R(4, 4, 1, 1, P.glow); R(11, 6, 1, 1, P.glow); R(7, 12, 1, 1, P.glow); R(13, 11, 1, 1, P.glow); R(2, 9, 1, 1, P.light); },
  'I'(R, P, v) { CAVE_DRAW[':'](R, P, v); R(6, 3, 4, 12, P.face); R(5, 9, 6, 6, P.face); R(7, 1, 2, 3, P.hi); R(6, 3, 1, 9, P.hi); R(4, 14, 8, 2, P.wall); },
  '%'(R, P, v, f) {
    R(0, 0, 16, 16, '#c8401a'); R(0, 0, 16, 2, '#7a2a14'); R(1, 2, 14, 13, '#e8582a');
    const b = [[3, 5], [10, 8], [6, 12], [12, 3]]; for (let i = 0; i < 2; i++) { const [x, y] = b[(i + f + v) % 4]; R(x, y, 2, 2, '#f8c040'); R(x, y, 1, 1, '#fff0a0'); }
  },
  'U'(R, P, v) { CAVE_DRAW[':'](R, P, v); R(3, 0, 2, 16, '#8a6a44'); R(11, 0, 2, 16, '#8a6a44'); for (let y = 2; y < 16; y += 4) R(3, y, 10, 2, '#a8844e'); R(3, 0, 10, 1, P.wall); },
  'N'(R, P, v) { CAVE_DRAW[':'](R, P, v); R(2, 3, 12, 11, '#0a0a10'); R(3, 2, 10, 1, '#0a0a10'); R(4, 3, 2, 10, '#8a6a44'); R(10, 3, 2, 10, '#8a6a44'); R(4, 4, 8, 1, '#a8844e'); R(4, 8, 8, 1, '#a8844e'); },
  'e'(R, P, v) { CAVE_DRAW[':'](R, P, v); R(0, 0, 16, 16, P.light); R(0, 0, 16, 3, '#ffffff'); R(2, 6, 3, 1, P.floor); R(10, 11, 3, 1, P.floor); }
};
const _caveBaseTileImg = tileImg;
tileImg = function (ch, theme, frame = 0, variant = 0) {
  const draw = CAVE_DRAW[ch];
  if (!draw) return _caveBaseTileImg(ch, theme, frame, variant);
  const pal = CAVE_PAL[theme] ? theme : 'glow', f = ch === '%' ? (Game.frame >> 4) & 3 : 0, key = 'cave' + ch + pal + variant + f;
  if (TILE_CACHE[key]) return TILE_CACHE[key];
  const c = mkCanvas(16, 16), g = c.getContext('2d');
  draw((x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); }, CAVE_PAL[pal], variant, f);
  return TILE_CACHE[key] = c;
};

/* --- boulders ---------------------------------------------------------------- */
const BOULDER_IMG = {};
function boulderImg(theme) {
  // outdoors (the trails) boulders are a sun-bleached grey-brown
  const k = CAVE_PAL[theme] ? theme : World.def && !World.def.cave ? 'out' : 'glow';
  if (BOULDER_IMG[k]) return BOULDER_IMG[k];
  const P = CAVE_PAL[k], p = new Painter(16);
  p.e(8, 13, 7, 2.5, 'rgba(0,0,0,0.3)'); p.b(8, 8, 7, 6.5, shade(P.face, 0.25)); p.e(6, 6, 3, 2, shade(P.hi, 0.3)); p.ln([4, 11, 9, 9, 12, 11], 1, shade(P.wall, 0.1));
  return BOULDER_IMG[k] = p.done(true);
}
const _worldLoad = World.load;
World.load = function (id, x, y, dir) {
  _worldLoad.call(this, id, x, y, dir);
  for (const [bx, by] of this.def.boulders || []) this.ents.push(makeEnt({ id: 'boulder' + bx + '_' + by, x: bx, y: by, kind: 'boulder', text: ['A big round boulder. Walk into it to give it a shove.'] }));
};
const _worldTryMove = World.tryMove;
World.tryMove = function (e, d, spd) {
  if (e.isPlayer) {
    const [dx, dy] = DIRS[d], b = this.entAt(e.x + dx, e.y + dy, e);
    if (b && b.kind === 'boulder' && !b.moving) {
      const bx = b.x + dx, by = b.y + dy, t = this.tile(bx, by), fill = t === '%' || t === '~';
      const free = (fill || (this.walkTile(bx, by) && t !== 'U' && t !== 'N' && t !== 'e')) && !this.entAt(bx, by, b) && !this.warps.some(w => w.x === bx && w.y === by);
      if (free) {
        e.dir = d; sfx('bump'); startMove(b, d, 1, false, true);
        if (fill) b.onArrive = () => { this.grid[by][bx] = this.def.cave ? ':' : '='; this.removeEnt(b.id); sfx(t === '%' ? 'status' : 'throw'); Game.shake = 6; };
        startMove(e, d, 1); e.walking = true;
        return true;
      }
    }
  }
  return _worldTryMove.call(this, e, d, spd);
};
const _worldDrawEnt = World.drawEnt;
World.drawEnt = function (e, camX, camY, th) {
  if (e.kind === 'boulder') { ctx.drawImage(boulderImg(th), Math.round(e.px - camX), Math.round(e.py - camY)); return; }
  return _worldDrawEnt.call(this, e, camX, camY, th);
};

/* --- wild Wildlings on cave floors ------------------------------------------- */
const _worldAfterStep = World.afterStep;
World.afterStep = function () {
  const lock = Game.lock;
  _worldAfterStep.call(this);
  if (Game.lock !== lock || !this.def.cave || !this.def.encounters) return;
  const p = this.player;
  if (CAVE_FLOOR[this.tile(p.x, p.y)] && hasHealthy() && chance(this.def.caveRate || 0.06)) runScript(wildEncounter);
};

/* --- darkness: a ring of light around you, and glow-worms in the dark -------- */
let _darkCv = null;
const _worldDraw = World.draw;
World.draw = function () {
  const R0 = this.def.dark;
  if (!R0) return _worldDraw.call(this);
  const banner = this.bannerT; this.bannerT = 0;
  _worldDraw.call(this);
  this.bannerT = banner;
  if (!_darkCv) _darkCv = mkCanvas(W, H);
  const g = _darkCv.getContext('2d'), p = this.player, cx = Math.round(p.px + 8 - this.camX), cy = Math.round(p.py + 6 - this.camY);
  g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H);
  g.fillStyle = 'rgba(2,6,12,0.94)'; g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'destination-out';
  const flick = Math.sin(Game.frame / 9) > 0.6 ? 1 : 0;
  [[R0 + 18 + flick, 0.35], [R0 + 8, 0.6], [R0, 1]].forEach(([r, a]) => { g.fillStyle = `rgba(0,0,0,${a})`; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); });
  g.globalCompositeOperation = 'source-over';
  ctx.drawImage(_darkCv, 0, 0);
  // glow-worms: tiny lights on the rock that shine through the dark
  const x0 = Math.floor(this.camX / 16), y0 = Math.floor(this.camY / 16);
  for (let ty = y0; ty <= y0 + 12; ty++) for (let tx = x0; tx <= x0 + 16; tx++) {
    const t = this.tile(tx, ty); if (t !== '^' && t !== 'Y') continue;
    const h = (tx * 73 + ty * 151) % 17; if (t === '^' && h > 4) continue;
    if (((Game.frame >> 4) + h) % 9 === 0) continue;
    ctx.fillStyle = h % 3 ? '#7af0d8' : '#d8fff4';
    ctx.fillRect(tx * 16 - this.camX + 3 + (h % 9), ty * 16 - this.camY + 2 + (h * 3) % 11, 1, 1);
    if (t === 'Y') ctx.fillRect(tx * 16 - this.camX + 11 - (h % 5), ty * 16 - this.camY + 9, 1, 1);
  }
  if (this.bannerT > 0) {
    const name = this.def.name, off = this.bannerT > 130 ? (this.bannerT - 130) * 2 : this.bannerT < 20 ? (20 - this.bannerT) * 2 : 0;
    drawBox(4, 4 - off, textW(name) + 24, 24, { fill: '#f4e4c4' });
    drawText(name, 16, 12 - off, C.ink, C.shadow);
  }
};

/* --- building blocks ------------------------------------------------------- */
const encFor = list => list.map(([sp, min, max, p]) => ({ sp: evolvedFor(sp, min), min, max, p }));
function caveTrainers(prefix, list) {
  return list.map(([x, y, dir, sight, cls, name, look, team, before, win, post], k) => {
    const id = prefix + k;
    regTrainer({ id, cls, name, look, money: 20 + team[team.length - 1][1] * 2, team: team.map(([sp, l]) => [evolvedFor(sp, l), l]), before, win, post });
    return { id: prefix + 'n' + k, x, y, dir, sight, look, trainer: id };
  });
}
// stitch a dungeon into the link between two maps, like insertRoute does for routes
function spliceDungeon(fromId, toId, inMap, inPts, outMap, outPts) {
  const W1 = MAPS[fromId].warps.filter(w => w.to === toId), W2 = MAPS[toId].warps.filter(w => w.to === fromId);
  if (!W1.length || !W2.length) throw new Error('spliceDungeon: no link ' + fromId + ' -> ' + toId);
  const A = W2.map(w => ({ tx: w.tx, ty: w.ty })), B = W1.map(w => ({ tx: w.tx, ty: w.ty }));
  inPts.forEach(([x, y], i) => MAPS[inMap].warps.push({ x, y, to: fromId, tx: A[Math.min(i, A.length - 1)].tx, ty: A[Math.min(i, A.length - 1)].ty, dir: 'down' }));
  outPts.forEach(([x, y], i) => MAPS[outMap].warps.push({ x, y, to: toId, tx: B[Math.min(i, B.length - 1)].tx, ty: B[Math.min(i, B.length - 1)].ty, dir: 'up' }));
  W1.forEach((w, i) => { const [x, y] = inPts[Math.min(i, inPts.length - 1)]; Object.assign(w, { to: inMap, tx: x, ty: y - 1, dir: 'up' }); });
  W2.forEach((w, i) => { const [x, y] = outPts[Math.min(i, outPts.length - 1)]; Object.assign(w, { to: outMap, tx: x, ty: y + 1, dir: 'down' }); });
}
const ladder = (x, y, to, tx, ty) => ({ x, y, to, tx, ty, dir: 'down' });
const caveMap = (o) => Object.assign({ music: 'cave', cave: true, border: '^', caveRate: 0.06, warps: [], items: [], npcs: [] }, o);

/* =========================================================
   GLOWWORM GROTTO (Thunderhead > Fernvale)
   ========================================================= */
{
  const enc = encFor([['dangleglow', 28, 31, 33], ['flitlet', 28, 31, 15], ['fluttle', 28, 31, 15], ['redbit', 28, 29, 3], ['numbling', 28, 30, 10], ['spikidna', 29, 31, 10], ['geckopal', 28, 30, 7]]);
  MAPS.grotto1 = caveMap({
    name: 'Glowworm Grotto', theme: 'glow', bg: 'grotto', dark: 60, encounters: enc,
    rows: [
      '^^^^^^^^^^^ee^^^^^^^^^^^', '^^^^YY^^^^^::^^^^^YY^^^^', '^^^::::^^^^::^^^^::::^^^', '^^::::::::::::::::::::^^',
      '^^::I:::::::::::::I:::^^', '^^::::^^^^::::^^^:::::^^', '^Y:::::^^::::::^^::N::Y^', '^^:::::::::::I::::::::^^',
      '^^~~~:::::::::::::~~~~^^', '^~~~~~~~~~~~~~~~~~~~~~~^', '^~~~~~~~~~~~~~~~~~~~~~~^', '^^~~~::::~~~~~~~::::~~^^',
      '^^::::::::::::::::::::^^', '^^:N:::I::::::::I:::::^^', '^Y::::^^^::::::^^^::::Y^', '^^::::^^^::::::^^^::::^^',
      '^^:::::::::::::::::::I^^', '^^^::I::::::::::::::^^^^', '^^^^::::^^::::^^::::^^^^', '^^^^^^:::^::::^:::^^^^^^',
      '^^^^^^^^^^::::^^^^^^^^^^', '^^^^^^^^^^^ee^^^^^^^^^^^'
    ],
    warps: [ladder(3, 13, 'grotto2', 3, 2), ladder(19, 6, 'grotto2', 19, 15)],
    items: [{ id: 'a', x: 3, y: 2, item: 'swift', n: 2 }, { id: 'b', x: 20, y: 16, item: 'tea', n: 2 }],
    npcs: [
      { id: 'gguide', x: 13, y: 19, dir: 'left', look: 'hiker', text: ['Caver: Pitch black in here, eh? Stay close to your own light.', 'Caver: The underground creek cuts the cave in two. There\'s a ladder down on the west side that gets you under it.'] },
      ...caveTrainers('gr', [
        [20, 12, 'left', 4, 'Caver', 'Rocky', 'miner', [['geckopal', 30], ['numbling', 31]], 'Rocky: You found me in the dark! That means we battle!', 'Rocky: Lights out for me.', 'Rocky: Glimmets light up when they\'re happy. Battling makes them very happy.'],
        [8, 4, 'right', 4, 'Glow Guide', 'Ellie', 'birder', [['dangleglow', 31], ['fluttle', 31], ['flitlet', 32]], 'Ellie: Shh! You\'ll startle the glow-worms. Let\'s battle quietly.', 'Ellie: Beautifully done.', 'Ellie: Fernvale is right above us. Follow the cool air to the exit.']
      ])
    ]
  });
  MAPS.grotto2 = caveMap({
    name: 'Glowworm Grotto B1', theme: 'glow', bg: 'grotto', dark: 48, encounters: enc, caveRate: 0.07,
    rows: [
      '^^^^^^^^^^^^^^^^^^^^^^^^', '^^^YY^^^^^YYYYYY^^^^^^^^', '^^:U::^^^::::::::^^^^^^^', '^^:::::^:::::::::::^^^^^',
      '^^^^::::::~~~::I::::^^^^', '^^^^^:::::~~~:::::::^^^^', '^Y^^^^:I::::::::^^:::^^^', '^YY^^::::::::::^^^:::YY^',
      '^^^^:::^^^^:::::^^::::^^', '^^::::^^^^^^^:::::::I:^^', '^^::I:::^^^^^^^::::::^^^', '^Y::::::::^^^^^^::::^^^^',
      '^Y:::~~~::::::::::::^^^^', '^^:::~~~:::I:::::::::^^^', '^^^:::::::::^^^^::::::^^', '^^^^YY:::::^^^^^^::U::^^',
      '^^^^^^^^YYY^^^^^^^^^^^^^', '^^^^^^^^^^^^^^^^^^^^^^^^'
    ],
    warps: [ladder(3, 2, 'grotto1', 3, 13), ladder(19, 15, 'grotto1', 19, 6)],
    items: [{ id: 'a', x: 21, y: 9, item: 'tea', n: 1 }, { id: 'b', x: 2, y: 10, item: 'super', n: 2 }],
    npcs: caveTrainers('gr2', [
      [12, 13, 'right', 4, 'Spelunker', 'Billie', 'hiker2', [['redbit', 31], ['spikidna', 31], ['dangleglow', 32]], 'Billie: Down here the glow-worms are the only stars. Let\'s battle under them!', 'Billie: Starstruck.', 'Billie: Glow-worms aren\'t really worms, you know. They\'re baby gnats. Don\'t tell them.']
    ])
  });
  spliceDungeon('route6', 'canopygully', 'grotto1', [[11, 21], [12, 21]], 'grotto1', [[11, 0], [12, 0]]);
}

/* =========================================================
   LAVA TUBES (Mangrove Hollow > Cinder Plains)
   ========================================================= */
{
  const enc = encFor([['beardlet', 37, 40, 30], ['thornit', 37, 40, 12], ['goanlet', 37, 40, 12], ['spikidna', 37, 40, 10], ['kindlet', 38, 40, 8], ['geckopal', 37, 39, 10], ['dangleglow', 37, 39, 10], ['relicub', 37, 39, 8]]);
  MAPS.lava1 = caveMap({
    name: 'Lava Tubes', theme: 'lava', bg: 'lava', encounters: enc,
    rows: [
      '^^^^^^^^^^ee^^^^^^^^^^', '^^^^^^^^^^::^^^^^^^^^^', '^^^Y:::^^^::^^^:::Y^^^', '^^:::::::::::::::I::^^',
      '^^::I::::::::::::::N^^', '^^^::::^^%%%%%^^^:::^^', '^^%%%%%%%%%%%%%%%%%%^^', '^%%%%%%%%%%%%%%%%%%%%^',
      '^^^%%%%%%%%%%%%%%%^^^^', '^^:::^^%%%%%%%^^:::::^', '^^:I:::::^^^:::::I:::^', '^^:::::::::::::::::::^',
      '^^^^^^^:^^^^^^^^^:::^^', '^^^^^^^:^^^^^^^^^:::^^', '^^^^^^^:^^^^^^^^^:I:^^', '^^:N:::::^^^^^^^^:::^^',
      '^^:::I:::^^^^^^^^:::^^', '^^^^^^^^^^^^^^^^^^ee^^'
    ],
    boulders: [[7, 12]],
    warps: [ladder(3, 15, 'lava2', 3, 2), ladder(19, 4, 'lava2', 19, 13)],
    items: [{ id: 'a', x: 2, y: 16, item: 'super', n: 2 }, { id: 'b', x: 20, y: 9, item: 'tea', n: 2 }, { id: 'c', x: 16, y: 2, item: 'swift', n: 2 }],
    npcs: [
      { id: 'lguide', x: 19, y: 11, dir: 'left', look: 'chaser', text: ['Fire Ranger: Careful! These tubes were carved by flowing lava, and some of it\'s still flowing.', 'Fire Ranger: See that boulder in the narrow gap? Give it a shove. If you get a boulder stuck, just leave the cave and come back. They always roll back into place.'] },
      ...caveTrainers('lv', [
        [16, 10, 'left', 5, 'Geologist', 'Dr Ferris', 'prospector', [['thornit', 38], ['geckopal', 38], ['relicub', 39]], 'Dr Ferris: Fascinating basalt! Oh, and a fascinating challenger!', 'Dr Ferris: Igneous... ignominious.', 'Dr Ferris: Push a boulder into the lava and it cools into solid rock. Very handy.'],
        [5, 3, 'right', 6, 'Miner', 'Coaly', 'miner', [['pyromander', 39], ['spikidna', 39], ['goanlet', 40]], 'Coaly: Made it across the lava? Then you can handle me!', 'Coaly: Mined out.', 'Coaly: Cinder Plains is straight up the tube. Mind the heat.']
      ])
    ]
  });
  MAPS.lava2 = caveMap({
    name: 'Lava Tubes B1', theme: 'lava', bg: 'lava', encounters: enc, caveRate: 0.07,
    rows: [
      '^^^^^^^^^^^^^^^^^^^^^^', '^^^Y^^^^^^^^^^^^^Y^^^^', '^^:U::::^^^^^^::::::^^', '^^:::::I::::::::::::^^',
      '^^^^:::::^^^^^^^^:::^^', '^^^^::%%::^^^^^^^^:^^^', '^^^^:%%%%:^^^^^^^^:^^^', '^^^::%%%:::^^^^^^^%^^^',
      '^^^^::::I:^^^^^^^^:^^^', '^^^^^^^^^^^^^^^^^^:^^^', '^^^^^^^^^^^^^^^::::::^', '^^^^^^^^^^^^^:::I::::^',
      '^^^^^^^^^^^^^::::::::^', '^^^^^^^^^^^Y^:::::U::^', '^^^^^^^^^^^^^^^^^^^^^^', '^^^^^^^^^^^^^^^^^^^^^^'
    ],
    boulders: [[18, 5]],
    warps: [ladder(3, 2, 'lava1', 3, 15), ladder(19, 13, 'lava1', 19, 4)],
    items: [{ id: 'a', x: 5, y: 8, item: 'super', n: 2 }, { id: 'b', x: 20, y: 10, item: 'tea', n: 1 }],
    npcs: caveTrainers('lv2', [
      [15, 2, 'down', 1, 'Caver', 'Duncan', 'hiker', [['beardlet', 39], ['kindlet', 39]], 'Duncan: Hot enough for ya? Let\'s turn it up!', 'Duncan: I\'m cooked.', 'Duncan: That narrow tube to the east has lava running across it. A boulder would plug it nicely.'],
      [13, 12, 'right', 5, 'Fire Spotter', 'Jess', 'chaser', [['dangleglow', 39], ['beardlet', 40], ['thornit', 40]], 'Jess: Nobody gets through my tube without a battle!', 'Jess: Fire\'s out.', 'Jess: The ladder up comes out on the far side of the big lava lake.']
    ])
  });
  spliceDungeon('route8', 'obsidianpass', 'lava1', [[18, 17], [19, 17]], 'lava1', [[10, 0], [11, 0]]);
}

/* =========================================================
   RANGER'S ASCENT (Summit Track > Ranger's Summit)
   ========================================================= */
{
  const enc = encFor([['snoozum', 50, 53, 18], ['snowsprig', 50, 53, 18], ['wombit', 50, 53, 12], ['dinglet', 50, 53, 12], ['wedgling', 50, 53, 10], ['fluttle', 50, 52, 10], ['relicub', 50, 52, 10], ['spikidna', 50, 52, 10]]);
  const say3 = (a, b, c) => [a, b, c];
  MAPS.ascent1 = caveMap({
    name: 'Ranger\'s Ascent', theme: 'ice', bg: 'icecave', encounters: enc, caveRate: 0.05,
    rows: [
      '^^^^^^^^^^^^^^^^^^^^^^^^', '^^^YY^^^^^^^^^^^^^YY^^^^', '^^::::::^^^^^^^^:::U::^^', '^^::I:::::::::::::::::^^',
      '^^:::::::::^^^:::::I::^^', '^^^^:::::::^^^::::::::^^', '^^:::I:::::::::::::^^^^^', '^^:::::::::::::::::::^^^',
      '^^^^::::^^^^^^^^::::^^^^', '^~~~~~~~~~~~~~~~~~~~~~~^', '^^::::::::::::::::::::^^', '^^:::I::::::::::I:::::^^',
      '^^::::::::::::::::::::^^', '^^^^::::::^^^^::::::^^^^', '^^Y::::I:::^^:::::::^^Y^', '^^:::::::::::::::I:::^^^',
      '^^::I:::::::::::::::::^^', '^^^^^^^:::::::::^^^^^^^^', '^^^^^^^^^^::::^^^^^^^^^^', '^^^^^^^^^^^ee^^^^^^^^^^^'
    ],
    boulders: [[17, 11]],
    warps: [ladder(19, 2, 'ascent2', 19, 15)],
    items: [{ id: 'a', x: 2, y: 2, item: 'tea', n: 2 }, { id: 'b', x: 20, y: 7, item: 'super', n: 3 }, { id: 'c', x: 2, y: 16, item: 'swift', n: 2 }],
    npcs: [
      { id: 'aguide', x: 9, y: 16, dir: 'up', look: 'ranger', text: ['Ranger: Welcome to Ranger\'s Ascent, the last test before the Council. Three floors of ice and rock.', 'Ranger: The meltwater channel can be bridged with a boulder. Get one stuck? Step outside and come back, and they\'ll be reset.'] },
      ...caveTrainers('as', [
        [5, 3, 'right', 6, 'Ace Ranger', 'Matilda', 'skier', [['snowsprig', 52], ['wedgling', 53]], ...say3('Matilda: Only the best make it this far. Let\'s see if you\'re one of them!', 'Matilda: You\'re one of them.', 'Matilda: The ladder up is in the north-east corner.')],
        [20, 5, 'left', 4, 'Ace Ranger', 'Bruce', 'boxer', [['wombastion', 52], ['dinglet', 53], ['relicub', 53]], ...say3('Bruce: My team climbed this mountain twice before breakfast. Ready?', 'Bruce: Back to bed for me.', 'Bruce: Brawl and Earth moves crack ice. Blaze melts it. Plan ahead.')],
        [4, 15, 'right', 5, 'Ace Ranger', 'Kylie', 'surfer', [['fluttle', 52], ['snoozum', 52]], ...say3('Kylie: Cold hands, warm heart, strong team! Battle me!', 'Kylie: Brr. Frozen out.', 'Kylie: The Council won\'t let you rest between battles. Save your Grit for the big moments.')]
      ])
    ]
  });
  MAPS.ascent2 = caveMap({
    name: 'Ranger\'s Ascent 2F', theme: 'ice', bg: 'icecave', encounters: enc, caveRate: 0.05,
    rows: [
      '^^^^^^^^^^^^^^^^^^^^^^^^', '^^^YY^^^^^^^^^^^^^^YY^^^', '^^:U::^^^^^^^^^^^^::::^^', '^^:::::::^^^^^^^^:::::^^',
      '^^::I::::::::^^^:::I::^^', '^^^^:::::::::^^^::::::^^', '^^^^^^^^^:^^^^^^^^^^:^^^', '^^^^^^^^^:^^^^^^^^^^:^^^',
      '^^^^^^^^^:^^^^^^^^^^:^^^', '^^:::::::::::::^^^^^:^^^', '^^::I:::::::I::::::::^^^', '^^:::::^^^::::::::I::^^^',
      '^^^^:::^^^:::::::::::^^^', '^^Y^:::::::::^^^:::::^^^', '^^^^^^::::::^^^^::::::^^', '^^^^^^^^Y^^^^^^^^::N::^^',
      '^^^^^^^^^^^^^^^^^^^^^^^^', '^^^^^^^^^^^^^^^^^^^^^^^^'
    ],
    boulders: [[9, 8]],
    warps: [ladder(19, 15, 'ascent1', 19, 2), ladder(3, 2, 'ascent3', 3, 13)],
    items: [{ id: 'a', x: 20, y: 5, item: 'tea', n: 2 }, { id: 'b', x: 4, y: 13, item: 'super', n: 2 }],
    npcs: caveTrainers('as2', [
      [6, 10, 'right', 5, 'Ace Ranger', 'Tamsin', 'birder', [['wedgling', 53], ['fluttle', 53], ['snowsprig', 54]], ...say3('Tamsin: Halfway up! Are your legs as tired as mine?', 'Tamsin: Out of puff.', 'Tamsin: That narrow gap to the north has a boulder in it. Push it all the way through.')],
      [21, 3, 'left', 3, 'Ace Ranger', 'Callum', 'hiker2', [['dinglet', 53], ['snoozum', 54]], ...say3('Callum: You found my secret lookout! You\'ll have to beat me to keep it a secret.', 'Callum: Secret\'s safe.', 'Callum: From up here you can see all the way to Harbour Heights.')]
    ])
  });
  MAPS.ascent3 = caveMap({
    name: 'Ranger\'s Ascent 3F', theme: 'ice', bg: 'icecave', encounters: enc, caveRate: 0.05,
    rows: [
      '^^^^^^^^^^^ee^^^^^^^^^^^', '^^^^^YY^^^^::^^^^YY^^^^^', '^^^^^^^^^^^::^^^^^^^^^^^', '^^:::::I:::::::::I::::^^',
      '^^::::::::::::::::::::^^', '^^:::^^^^^^::^^^^^^:::^^', '^^:::^^~~~^::^~~~^^:::^^', '^^:I:^^~~~^::^~~~^^:I:^^',
      '^^:::^^^^^^::^^^^^^:::^^', '^^::::::::::::::::::::^^', '^^::::^^^^::::^^^^:::^^^', '^Y::::^^^^::::^^^^:::Y^^',
      '^^::::::::::::::::::::^^', '^^:N::::::::I:::::::::^^', '^^^^^^^^^^^^^^^^^^^^^^^^', '^^^^^^^^^^^^^^^^^^^^^^^^'
    ],
    warps: [ladder(3, 13, 'ascent2', 3, 2)],
    items: [{ id: 'a', x: 21, y: 13, item: 'tea', n: 2 }, { id: 'b', x: 21, y: 7, item: 'super', n: 3 }],
    npcs: caveTrainers('as3', [
      [5, 4, 'right', 5, 'Ace Ranger', 'Pippa', 'girl', [['relicub', 54], ['wedgling', 54], ['snowsprig', 55]], ...say3('Pippa: The summit\'s right above us. You\'ll have to go through me first!', 'Pippa: Go on, then. You\'ve earned the view.', 'Pippa: The Council Hall is just outside. Rest at the station before you go in.')],
      [18, 9, 'left', 6, 'Ace Ranger', 'Lockie', 'boxer', [['wombolith', 54], ['dinglet', 55], ['snoozum', 55]], ...say3('Lockie: Last floor, last chance to turn back. No? Then let\'s go!', 'Lockie: No turning back for you, then.', 'Lockie: I\'ve tried the Council four times. Ridge beats me every time.')],
      [12, 5, 'down', 4, 'Ace Ranger', 'Harriet', 'oldlady', [['fluttle', 55], ['snoozum', 55], ['wedgling', 56]], ...say3('Harriet: I\'ve been climbing this mountain since before you were born, dear. Show me what you\'ve got!', 'Harriet: Ohh, you\'ll do nicely.', 'Harriet: I battled Kestrel once, years ago. Lovely young ranger. Terrifying eagle.')]
    ])
  });
  spliceDungeon('summittrack', 'summit', 'ascent1', [[11, 19], [12, 19]], 'ascent3', [[11, 0], [12, 0]]);
}

/* =========================================================
   LONGER ROUTES: splice a generated stretch into the middle of a route
   ========================================================= */
const EXTENDED = {};
function extendRoute(id, seed, trainers, at = 2) {
  const m = MAPS[id], B = m.border || 'T', gen = genRouteRows(seed, B), n = 28;
  const block = gen.rows.slice(1, 29).map(r => r.replace('S', '.'));
  const sh = y => y >= at ? y + n : y;
  m.rows = m.rows.slice(0, at).concat(block, m.rows.slice(at));
  for (const e of m.npcs || []) e.y = sh(e.y);
  for (const it of m.items || []) it.y = sh(it.y);
  for (const t of m.triggers || []) t.y = sh(t.y);
  for (const w of m.warps || []) w.y = sh(w.y);
  if (m.signs) { const s = {}; for (const [k, v] of Object.entries(m.signs)) { const [x, y] = k.split(',').map(Number); s[x + ',' + sh(y)] = v; } m.signs = s; }
  for (const o of Object.values(MAPS)) {
    for (const w of o.warps || []) if (w.to === id) w.ty = sh(w.ty);
    for (const b of o.buildings || []) if (b.to[0] === id) b.to[2] = sh(b.to[2]);
  }
  // new trainers and items for the new stretch, matched to the route's own Wildlings
  const E = m.encounters || [], hi = Math.max(...E.map(e => e.max)), pool = [...new Set(E.slice().sort((a, b) => b.p - a.p).map(e => e.sp))];
  trainers.forEach((t, k) => {
    const tid = id + 'X' + k, size = hi >= 30 ? 3 : 2, team = [];
    for (let i = 0, j = k * 2 + 1; team.length < size && i < 30; i++, j += 3) { const sp = pool[j % pool.length]; if (team.some(([s]) => s === evolvedFor(sp, hi))) continue; const l = hi + team.length - 1; team.push([evolvedFor(sp, l), l]); }
    regTrainer({ id: tid, cls: t[0], name: t[1], look: t[2], money: 20 + hi * 2, team, before: t[3], win: t[4], post: t[5] });
    const s = gen.trainers[k];
    m.npcs.push({ id: tid + 'n', x: s.x, y: s.y - 1 + at, dir: s.dir, sight: 3, look: t[2], trainer: tid });
  });
  const loot = hi < 12 ? [['tonic', 2], ['charm', 3], ['tea', 1]] : hi < 30 ? [['super', 1], ['tea', 2], ['swift', 2]] : [['kakadu', 1], ['salts', 1], ['tea', 2], ['swift', 3]];
  gen.items.forEach((it, k) => { m.items = m.items || []; m.items.push({ id: 'x' + k, x: it.x, y: it.y - 1 + at, item: loot[k % 3][0], n: loot[k % 3][1] }); });
  EXTENDED[id] = { at, n };
}
extendRoute('creek', 2101, [
  ['Young Ranger', 'Tilly', 'kid', 'Tilly: I\'ve been practising all week! Battle me!', 'Tilly: Practice makes... more practice.', 'Tilly: Billy Tea gets your Wildlings\' Grit back. My nan makes the best.'],
  ['Fisher', 'Ned', 'angler', 'Ned: Nothing biting in the creek, so I\'ll fish for a battle!', 'Ned: The one that got away.', 'Ned: Billabong Bend is just up the track.']]);
extendRoute('foothills', 2202, [
  ['Hiker', 'Merv', 'hiker', 'Merv: These foothills go on forever! Fancy a breather and a battle?', 'Merv: Puffed out.', 'Merv: Big moves eat Grit fast. Use small ones on small fry.'],
  ['Birdwatcher', 'Lori', 'birder', 'Lori: I\'m counting galahs. You can be number forty-two!', 'Lori: Lost count.', 'Lori: Galah Heights is over the next rise.']]);
extendRoute('route5', 2505, [
  ['Storm Chaser', 'Sunny', 'chaser', 'Sunny: Funny name for a storm chaser, I know. Let\'s battle!', 'Sunny: Clouded over.', 'Sunny: The track gets longer in the wet. Or it feels like it.'],
  ['Farmer', 'Clancy', 'jackaroo', 'Clancy: Rain\'s good for the crops and good for battling!', 'Clancy: Washed out.', 'Clancy: Thunderhead\'s still a fair way north.']]);
extendRoute('route6', 2606, [
  ['Botanist', 'Lily', 'botanist', 'Lily: Have you seen a strangler fig up close? Battle first, botany later!', 'Lily: Wilted.', 'Lily: There\'s a cave further up the track. The glow-worms in there are magic.'],
  ['Bushwalker', 'Dale', 'hiker2', 'Dale: Mind the leeches! And mind my Wildlings!', 'Dale: Sucked dry.', 'Dale: Bring a light for the Glowworm Grotto. Actually, you can\'t. Bring courage.']]);
extendRoute('route7', 2707, [
  ['Angler', 'Rusty', 'angler', 'Rusty: The boardwalk\'s long and the fish are slow. Battle?', 'Rusty: Snagged.', 'Rusty: Keep your hands inside the boardwalk. Saltjaws.'],
  ['Croc Spotter', 'Shaz', 'jillaroo', 'Shaz: Spotted one! Oh, it\'s just you. Battle anyway!', 'Shaz: Not a croc in sight.', 'Shaz: Old Mossback suns himself on this boardwalk sometimes.']]);
extendRoute('route8', 2808, [
  ['Prospector', 'Nugget', 'prospector', 'Nugget: Gold in them thar ash fields! And a challenger!', 'Nugget: Fool\'s gold.', 'Nugget: The old lava tubes cut right through to Cinder Plains.'],
  ['Fire Spotter', 'Sparky', 'chaser', 'Sparky: Every spark counts out here. Let\'s make some!', 'Sparky: Snuffed.', 'Sparky: Lava cools quick if you drop a boulder in it.']]);
extendRoute('route9', 2909, [
  ['Surfer', 'Mitch', 'surfer', 'Mitch: Long drive up the coast, eh? Let\'s battle at the next lookout!', 'Mitch: Wiped out.', 'Mitch: Harbour Heights is still a fair way up the highway.'],
  ['Boxer', 'Rhonda', 'boxer', 'Rhonda: Rocco trains me sometimes. Want to see what I learned?', 'Rhonda: TKO.', 'Rhonda: Rocco says never waste a big punch. Grit\'s precious.']]);
extendRoute('route12', 3012, [
  ['Skier', 'Hamish', 'skier', 'Hamish: Fresh tracks! First one to the bottom wins. Or we could battle.', 'Hamish: Wiped out on the moguls.', 'Hamish: The summit track starts at the very top of these slopes.'],
  ['Alpine Ranger', 'Freya', 'ranger', 'Freya: The mountains test everyone. Let me test you first.', 'Freya: You\'re ready for the high country.', 'Freya: Ranger\'s Ascent is the last climb before the Council. It\'s brutal.']]);

// saves made before the routes grew: shift the player down to where they were standing
const _loadSaveDungeons = loadSave;
loadSave = function () {
  const s = _loadSaveDungeons();
  try {
    const raw = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
    if (s && raw && !raw.ext) { const E = EXTENDED[s.map]; if (E && s.y >= E.at) s.y += E.n; }
  } catch (e) { /* storage blocked: nothing to migrate */ }
  if (s) s.ext = 1;
  return s;
};
const _newGameStateDungeons = newGameState;
newGameState = function () { return Object.assign(_newGameStateDungeons(), { ext: 1 }); };

