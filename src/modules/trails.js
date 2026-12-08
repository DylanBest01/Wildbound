'use strict';
/* =========================================================
   TRAILS: side trails, simple puzzles and ranger tools (batch 3)
   Five hand-built trails branch off the generated routes, each with its own
   story beat and a small puzzle:
     Wattle Gully       Creekside Track <> Galah Foothills (a boulder bridge; lantana at both ends)
     Redgum Downs       a loop off Willy-Willy Flats (stockyard gates worked by plates)
     Stormwater Gorge   Stormfront Ridge <> Canopy Gully (a boulder bridge, then a rope climb)
     Croc Crossing      a loop off Tidal Creek (linked croc gates, a boulder in the channel)
     Basalt Steps       a loop off Obsidian Pass (boulders into lava, then a rope climb)
   Two ranger tools open old ground again, so earlier places are worth a second visit:
     the Lantana Hook (Ranger Wren, Willy-Willy Flats) clears lantana thickets, and
     the Ranger's Rope (Jarrah, Tidal Creek) climbs cliffs at a ranger's stake.
   Tiles:  $ lantana   ! gate plate   | stock gate (shut)   / stock gate (open)
           - rail fence   ? ranger's stake (rope point)
   ========================================================= */

/* --- tiles ------------------------------------------------------------------- */
Object.assign(TILE, { '$': {}, '!': { walk: 1 }, '|': {}, '/': { walk: 1 }, '6': {}, '?': {} });   // 6 is the fence rail ('-' is the checkered Lodge floor)
const TRAIL_DRAW = {
  // lantana: a prickly green thicket dotted with pink, orange and yellow flower heads
  '$'(R) {
    R(1, 13, 14, 2, 'rgba(0,0,0,0.22)');
    R(1, 5, 14, 9, '#2f5a2a'); R(2, 3, 12, 3, '#2f5a2a');
    R(2, 4, 5, 4, '#4a8a3e'); R(8, 3, 6, 4, '#3f7a36'); R(1, 8, 6, 5, '#3f7a36'); R(9, 8, 6, 5, '#4a8a3e'); R(5, 6, 6, 5, '#356e30');
    R(3, 4, 2, 1, '#6aa858'); R(10, 4, 2, 1, '#6aa858'); R(2, 9, 2, 1, '#6aa858'); R(11, 9, 2, 1, '#6aa858');
    for (const [x, y, c] of [[3, 6, '#f070a0'], [10, 5, '#f8a040'], [6, 10, '#f8e060'], [12, 10, '#f070a0'], [2, 11, '#f8a040'], [8, 7, '#f8e060']]) { R(x, y, 2, 2, c); R(x, y, 1, 1, '#fff0f0'); }
    for (const [x, y] of [[1, 7], [14, 6], [7, 13], [13, 12]]) R(x, y, 1, 1, '#1e3a1a');
  },
  // a worn stone plate set into the track
  '!'(R) { R(3, 4, 10, 9, '#6a6458'); R(3, 3, 10, 9, '#a8a090'); R(4, 4, 8, 7, '#bcb4a2'); R(6, 6, 4, 3, '#7a7466'); R(7, 6, 2, 1, '#d8d0bc'); },
  // a timber stock gate, shut
  '|'(R) {
    R(0, 13, 16, 2, 'rgba(0,0,0,0.2)');
    R(0, 2, 3, 12, '#5a3e22'); R(13, 2, 3, 12, '#5a3e22'); R(0, 1, 3, 1, '#7a5a34'); R(13, 1, 3, 1, '#7a5a34');
    for (const y of [4, 8, 11]) { R(3, y, 10, 2, '#b8884e'); R(3, y, 10, 1, '#d8a868'); }
    for (let i = 0; i < 7; i++) R(3 + Math.round(i * 1.4), 11 - i, 2, 1, '#9a6a3a');
    R(11, 6, 2, 3, '#c8c0b0');
  },
  // the same gate swung back against its post
  '/'(R) {
    R(0, 2, 3, 12, '#5a3e22'); R(13, 2, 3, 12, '#5a3e22'); R(0, 1, 3, 1, '#7a5a34'); R(13, 1, 3, 1, '#7a5a34');
    R(12, 3, 1, 10, '#b8884e'); R(11, 4, 1, 8, '#d8a868');
  },
  // a post-and-rail fence (tile 6: '-' is already the checkered floor of the Storm Lodge, the Reach Museum and the Champion's Chamber)
  '6'(R) {
    R(0, 12, 16, 2, 'rgba(0,0,0,0.18)'); R(2, 3, 2, 11, '#5a3e22'); R(10, 3, 2, 11, '#5a3e22');
    R(0, 5, 16, 2, '#9a7044'); R(0, 5, 16, 1, '#c89a5e'); R(0, 9, 16, 2, '#9a7044'); R(0, 9, 16, 1, '#c89a5e');
  },
  // a ranger's stake with a coil of rope
  '?'(R) {
    R(4, 13, 9, 2, 'rgba(0,0,0,0.2)'); R(7, 2, 3, 12, '#6a4a2a'); R(7, 2, 3, 1, '#9a7448'); R(6, 1, 5, 2, '#8a6a40');
    R(3, 9, 10, 2, '#d8c080'); R(4, 11, 8, 2, '#c8b070'); R(3, 13, 10, 1, '#a88a50'); R(4, 9, 1, 1, '#f0e0a8'); R(9, 3, 1, 6, '#d8c080');
  }
};
const _trailBaseTileImg = tileImg;
tileImg = function (ch, theme, frame = 0, variant = 0) {
  const draw = TRAIL_DRAW[ch];
  if (!draw) return _trailBaseTileImg(ch, theme, frame, variant);
  const key = 'trail' + ch + theme + (variant & 3);
  if (TILE_CACHE[key]) return TILE_CACHE[key];
  const c = mkCanvas(16, 16), g = c.getContext('2d');
  g.drawImage(_trailBaseTileImg(ch === '!' || ch === '/' ? '=' : '.', theme, 0, variant & 3), 0, 0);
  draw((x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); });
  return TILE_CACHE[key] = c;
};

/* --- tools, plates, gates and ropes ------------------------------------------- */
const trailFlags = () => (typeof G !== 'undefined' && G.flags) || {};
function applyGates(d, st) { (d.gates || []).forEach(([x, y], i) => { World.grid[y][x] = (st >> i) & 1 ? '/' : '|'; }); }
// clear a whole connected thicket at once
async function cutLantana(x, y) {
  if (!G.flags.toolHook) { await say('A thick wall of prickly lantana. It\'s far too tangled to push through.'); return; }
  if (await ask('A lantana thicket. Clear it with the Lantana Hook?') !== 0) return;
  const key = 'cut:' + World.id, cuts = G.flags[key] = G.flags[key] || [], todo = [[x, y]];
  for (let n = 0; todo.length && n < 16; n++) {
    const [cx, cy] = todo.pop();
    if (World.tile(cx, cy) !== '$') continue;
    World.grid[cy][cx] = '.'; cuts.push(cx + ',' + cy);
    todo.push([cx + 1, cy], [cx - 1, cy], [cx, cy + 1], [cx, cy - 1]);
  }
  sfx('throw'); Game.shake = 4;
  await say('{P} hooked the lantana out by the roots. The way is clear!');
}
async function climbRope(x, y) {
  const r = (World.def.ropes || {})[x + ',' + y];
  if (!r) return;
  if (!G.flags.toolRope) { await say('A ranger\'s stake is hammered in at the cliff edge. With a good rope you could climb here.'); return; }
  if (await ask('Climb the cliff with the Ranger\'s Rope?') !== 0) return;
  sfx('ledge'); await fadeOut(10);
  const p = World.player;
  p.x = r[0]; p.y = r[1]; p.px = p.x * 16; p.py = p.y * 16; p.dir = r[2] || 'down'; p.moving = false;
  G.x = p.x; G.y = p.y; G.dir = p.dir;
  await fadeIn(10);
}
function pressPlate(d, list) {
  const key = 'gates:' + World.id;
  let st = G.flags[key] ?? d.gateInit ?? 0;
  for (const i of list) st ^= 1 << i;
  G.flags[key] = st;
  applyGates(d, st);
  sfx('bump'); Game.shake = 3;
  if (!G.flags.plateSeen) { G.flags.plateSeen = true; runScript(() => say('Clunk! Somewhere nearby, a gate swung on its hinges.')); }
}
const _trailLoad = World.load;
World.load = function (id, x, y, dir) {
  _trailLoad.call(this, id, x, y, dir);
  const d = this.def, F = trailFlags();
  for (const k of F['cut:' + id] || []) { const [cx, cy] = k.split(',').map(Number); if (this.grid[cy]) this.grid[cy][cx] = '.'; }
  if (d.gates) applyGates(d, F['gates:' + id] ?? d.gateInit ?? 0);
  if (d.bridge && F[d.bridge.flag]) {
    for (const [bx, by] of d.bridge.tiles) this.grid[by][bx] = '=';
    this.ents = this.ents.filter(e => e.kind !== 'boulder');
  }
};
const _trailInteract = World.interact;
World.interact = function () {
  const p = this.player, [dx, dy] = DIRS[p.dir], fx = p.x + dx, fy = p.y + dy, t = this.tile(fx, fy);
  if (!this.entAt(fx, fy, p)) {
    if (t === '$') { runScript(() => cutLantana(fx, fy)); return; }
    if (t === '?') { runScript(() => climbRope(fx, fy)); return; }
    if (t === '|') { runScript(() => say('A stock gate, swung shut. There must be a way to open it somewhere nearby.')); return; }
  }
  return _trailInteract.call(this);
};
const _trailAfterStep = World.afterStep;
World.afterStep = function () {
  const p = this.player, d = this.def, k = p.x + ',' + p.y;
  if (d.plates && d.plates[k] && this.tile(p.x, p.y) === '!') pressPlate(d, d.plates[k]);
  const lock = Game.lock;
  _trailAfterStep.call(this);
  // once a boulder bridge is finished it stays put for good
  if (d.bridge && !G.flags[d.bridge.flag] && d.bridge.tiles.every(([x, y]) => this.grid[y][x] !== '~' && this.grid[y][x] !== '%')) {
    G.flags[d.bridge.flag] = true;
    if (Game.lock === lock) runScript(() => say(d.bridge.msg));
  }
};

/* --- joining a trail onto a generated route ------------------------------------ */
// carve a two-wide track from the route's main path out to its side edge, with
// optional lantana, and add the warps into the trail
function openSide(routeId, side, gy, toMap, arrive, lantana) {
  const M = MAPS[routeId]; if (!M) return null;
  const g = M.rows.map(r => r.split('')), W = g[0].length, H = g.length;
  if (gy < 1 || gy + 1 > H - 2) return null;
  const L = side === 'left', ex = L ? 0 : W - 1, ix = L ? 1 : W - 2, step = L ? 1 : -1;
  for (const y of [gy, gy + 1]) for (let x = ex; x >= 0 && x < W && g[y][x] !== '='; x += step) g[y][x] = '=';
  if (lantana) {
    g[gy][ix + step] = '$'; g[gy + 1][ix + step] = '$';
    // an item the route already had where the thicket now grows moves one step back onto the track
    for (const it of M.items || []) if (it.x === ix + step && (it.y === gy || it.y === gy + 1)) it.x += step;
  }
  M.rows = g.map(r => r.join(''));
  arrive.forEach(([tx, ty], i) => M.warps.push({ x: ex, y: gy + i, to: toMap, tx, ty, dir: L ? 'left' : 'right' }));
  return [[ix, gy], [ix, gy + 1]];
}
function linkTrail(trailId, edge, inward, routeId, side, gy, lantana) {
  const back = openSide(routeId, side, gy, trailId, edge.map(([x, y]) => [x + inward, y]), lantana);
  if (back) edge.forEach(([x, y], i) => MAPS[trailId].warps.push({ x, y, to: routeId, tx: back[i][0], ty: back[i][1], dir: side === 'left' ? 'right' : 'left' }));
}
// a story beat across a band of rows on a generated (north-south) route
function addRouteBeat(routeId, rows, flag, run) {
  const M = MAPS[routeId]; if (!M) return;
  (M.triggers = M.triggers || []).push({ x: 2, y: rows[0], w: M.rows[0].length - 4, h: rows.length, cond: () => !G.flags[flag], run });
}
// map building: a grid filled with one tile, then boxes and single tiles on top
const trGrid = (w, h, ch) => Array.from({ length: h }, () => Array(w).fill(ch));
const trBox = (g, x0, y0, x1, y1, ch) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) g[y][x] = ch; };
const trPut = (g, pts, ch) => { for (const [x, y] of pts) g[y][x] = ch; };
const trailMap = (g, o) => Object.assign({ rows: g.map(r => r.join('')), warps: [], signs: {}, items: [], npcs: [], triggers: [] }, o);
// trainers as in the caves, keeping only Wildlings that exist so a missing one can't stop the game loading
const trailTrainers = (prefix, list) => caveTrainers(prefix, list.map(t => { const c = t.slice(); c[7] = t[7].filter(([sp]) => SPECIES[sp]); return c; }).filter(t => t[7].length));
const trEvo = (sp, l, alt) => [SPECIES[sp] ? evolvedFor(sp, l) : alt, l];

/* --- the ranger tools ------------------------------------------------------------ */
// Wren is already out hacking at the lantana beside the track when you come up from the south
{
const hookBeat = async () => {
  const w = spawnNear('wrenH', { look: 'ranger' }, [[2, -2], [-2, -2], [0, -3], [3, 0], [-3, 0]]);
  await say('Thwack! Thwack! Someone is hacking away at a tangle of scrub beside the track.');
  await emote(w); await approach(w);
  await say('Ranger Wren: Strewth, this lantana! It came from overseas, and it chokes out everything that\'s meant to grow here.');
  await say('Ranger Wren: You\'re Banksia\'s new ranger, aren\'t you? Here, take my spare. Every ranger in the Reach should carry one.');
  G.flags.toolHook = true; await Sound.jingle('j_item');
  await say('{P} received the Lantana Hook!');
  await say('Ranger Wren: Face a lantana thicket and press A to hook it out by the roots.');
  await say('Ranger Wren: The old Redgum Downs stockyards just east of here are full of the stuff. So is an old track near Wattle Creek that Banksia used to patrol.');
  await vanish('wrenH');
};
addRouteBeat('willyflats', [25, 26], 'toolHook', hookBeat);
standFor('willyflats', { id: 'wrenH', x: 13, y: 25, dir: 'right', look: 'ranger', cond: () => !G.flags.toolHook, talk: () => hookBeat() });
}
addRouteBeat('tidalcreek', [25, 26], 'toolRope', async () => {
  const j = spawnNear('jarrahR', { look: 'rival' }, [[2, -2], [-2, -2], [0, -3], [3, 0], [-3, 0]]);
  await emote(j); await approach(j);
  await say('Jarrah: {P}! Check this out: a real Ranger\'s Rope! Ranger Fen gave me two, so this one\'s yours.');
  G.flags.toolRope = true; await Sound.jingle('j_item');
  await say('{P} received the Ranger\'s Rope!');
  await say('Jarrah: Find a ranger\'s stake at the top or the bottom of a cliff, hook the rope on, and up or down you go.');
  await say('Jarrah: There\'s one in Stormwater Gorge, off Stormfront Ridge, and heaps in the basalt country near Cinder Plains. And I bet there are more back home!');
  await vanish('jarrahR');
});

/* =========================================================
   WATTLE GULLY: Creekside Track <> Galah Foothills
   ========================================================= */
{
  const g = trGrid(24, 20, 'T');
  trBox(g, 6, 1, 13, 4, '.');                                    // the clearing round the old hut
  trBox(g, 2, 1, 4, 4, ','); trBox(g, 5, 1, 5, 5, 'R'); trBox(g, 1, 5, 4, 5, 'R');   // a grassy bluff
  trBox(g, 12, 2, 23, 3, '='); trBox(g, 14, 4, 19, 4, '.'); trPut(g, [[16, 4], [17, 4]], 'T');
  trBox(g, 1, 6, 21, 8, '.'); trBox(g, 6, 5, 20, 5, '.'); trPut(g, [[8, 4], [9, 4], [8, 5], [9, 5]], 'T');
  trBox(g, 12, 2, 13, 7, '='); trBox(g, 16, 6, 18, 7, ',');
  trBox(g, 1, 9, 22, 10, '~');                                   // Wattle Creek, too deep to wade
  trBox(g, 1, 11, 22, 18, '.');
  trBox(g, 1, 13, 3, 16, ','); trBox(g, 17, 13, 19, 15, ','); trBox(g, 7, 14, 8, 15, 'T');
  trBox(g, 12, 14, 13, 17, '='); trBox(g, 12, 16, 23, 17, '=');
  trPut(g, [[1, 18], [2, 18], [7, 18], [8, 18], [16, 18], [17, 18], [21, 18], [22, 18]], 'T');
  trPut(g, [[4, 1], [6, 7], [4, 17], [20, 7]], '*');
  trPut(g, [[7, 1], [10, 1], [11, 4]], 'o');
  trPut(g, [[8, 2]], 'S'); trPut(g, [[4, 4], [3, 6]], '?');
  MAPS.wattlegully = trailMap(g, {
    id: 'wattlegully', name: 'Wattle Gully', music: 'route', theme: 'lush', bg: 'grass', border: 'T',
    signs: { '8,2': 'A carved beam among the stones:\n"RANGER HUT. WATTLE GULLY PATROL."' },
    boulders: [[12, 13], [9, 12], [5, 12]],
    bridge: { tiles: [[12, 9], [12, 10]], flag: 'bridgeGully', msg: 'The boulders settle firmly into the creek bed. That crossing will hold for good.' },
    ropes: { '3,6': [3, 4, 'down'], '4,4': [3, 7, 'down'] },
    items: [{ id: 'a', x: 2, y: 1, item: 'swift', n: 3 }, { id: 'b', x: 21, y: 12, item: 'charm', n: 3 }, { id: 'c', x: 1, y: 8, item: 'tea', n: 1 }],
    npcs: [
      { id: 'wgguide', x: 15, y: 12, dir: 'down', look: 'hiker', text: ['Hiker: The creek\'s too deep to wade. The old rangers used to roll boulders in to make a crossing.', 'Hiker: Got one stuck? Walk out of the gully and back in, and the boulders roll back to where they started.'] },
      ...trailTrainers('wg', [
        [20, 12, 'left', 4, 'Bushwalker', 'Jo', 'hiker2', [['spearling', 18], ['kookit', 18]], 'Jo: Nobody comes down the gully any more! Fancy a battle?', 'Jo: Fair enough, you earned that.', 'Jo: The grass trees here were burnt black two summers ago. Look at them sprouting now!'],
        [19, 6, 'left', 4, 'Young Ranger', 'Ash', 'kid', [['joeling', 18], ['skinklet', 19]], 'Ash: I\'m camping out like a real ranger! Battle me!', 'Ash: I need more practice.', 'Ash: There\'s a grove up on the bluff. You\'d need a rope to get up there, though.']
      ])
    ],
    triggers: [{ x: 10, y: 2, w: 4, h: 2, cond: () => !G.flags.beatGully, run: async () => {
      await say('Tumbled stones and a rusty chimney are all that\'s left of an old ranger hut.');
      await say('Wedged behind a loose stone is a tin box. Inside is a battered field notebook...');
      await say('"Wattle Gully patrol. Saw a striped Wildling drinking at the creek tonight. A Thylakit, I\'m sure of it."');
      await say('"Everyone says they vanished from the south long ago. I won\'t write down where it went. Some people would do anything to catch one. -B."');
      await say('"-B." Banksia? This notebook must be older than you are.');
      await gift('super', 2, '{P} also found 2 Super Tonics in the tin.');
      G.flags.beatGully = true;
    } }]
  });
  linkTrail('wattlegully', [[23, 16], [23, 17]], -1, 'creek', 'left', 22, true);
  linkTrail('wattlegully', [[23, 2], [23, 3]], -1, 'foothills', 'left', 3, true);
}

/* =========================================================
   REDGUM DOWNS: old stockyards east of Willy-Willy Flats
   Plates: one opens gate A, one swings A and B, one in the middle yard swings B and C,
   and a latch beyond the last fence swings C.
   ========================================================= */
TRAINERS.beatYardGrunt = { cls: 'Snare Gang', name: 'Grunt', look: 'grunt', money: 60,
  team: [trEvo('dinglet', 25, 'canebrute'), trEvo('hisslet', 26, 'redfang')], win: 'Grunt: Ugh! The boss is gonna have my hide for this!' };
{
  const g = trGrid(24, 22, 'R');
  trBox(g, 1, 1, 22, 20, '.');
  for (const y of [5, 9, 14]) trBox(g, 1, y, 22, y, '6');
  trBox(g, 0, 2, 12, 3, '='); trBox(g, 11, 3, 11, 4, '=');
  trBox(g, 11, 6, 11, 8, '='); trBox(g, 11, 10, 11, 13, '=');
  trBox(g, 0, 18, 12, 19, '='); trBox(g, 11, 15, 11, 17, '=');
  trPut(g, [[11, 14], [11, 9], [11, 5]], '|');
  trPut(g, [[5, 16], [18, 16], [5, 11], [16, 3]], '!');
  trBox(g, 15, 18, 21, 20, ','); trBox(g, 15, 11, 21, 13, ','); trBox(g, 17, 1, 21, 2, ',');
  trPut(g, [[2, 15], [1, 16], [2, 16]], '$');
  trPut(g, [[3, 7], [5, 7], [17, 7], [19, 7], [7, 6], [15, 6]], 'o');
  trPut(g, [[8, 11], [9, 11]], '~');
  trPut(g, [[8, 20]], 'S');
  MAPS.stockyard = trailMap(g, {
    id: 'stockyard', name: 'Redgum Downs', music: 'desert', theme: 'dry', bg: 'dry', border: 'R',
    signs: { '8,20': 'REDGUM DOWNS STOCKYARDS\nStep on a gate plate to swing the gates. Some plates swing more than one!' },
    gates: [[11, 14], [11, 9], [11, 5]], gateInit: 0,
    plates: { '5,16': [0], '18,16': [0, 1], '5,11': [1, 2], '16,3': [2] },
    items: [{ id: 'a', x: 1, y: 15, item: 'swift', n: 2 }, { id: 'b', x: 21, y: 4, item: 'super', n: 2 }, { id: 'c', x: 2, y: 12, item: 'charm', n: 3 }, { id: 'd', x: 13, y: 7, item: 'tea', n: 1 }],
    npcs: trailTrainers('sy', [
      [17, 17, 'left', 4, 'Station Hand', 'Dusty', 'prospector', [['emulet', 23], ['antick', 24]], 'Dusty: These yards haven\'t held cattle in years. Just Wildlings now!', 'Dusty: Rounded up and beaten.', 'Dusty: One of the plates in this yard swings two gates at once. Watch which ones move!'],
      [14, 12, 'left', 3, 'Jillaroo', 'Kel', 'girl', [['bilbit', 24], ['ochrelet', 24], ['soaklet', 25]], 'Kel: Stuck between gates? Battle me while you think it over!', 'Kel: Out-mustered.', 'Kel: The plate in this yard swings the next two gates. Make sure the one behind you is still open first.']
    ]),
    triggers: [{ x: 1, y: 6, w: 22, h: 3, cond: () => !G.flags.beatYard, run: async () => {
      const gr = spawnNear('yardGrunt', { look: 'grunt' }, [[2, 0], [-2, 0], [0, -2], [3, 0], [-3, 0]]);
      await say('The last yard is stacked with Snare Gang cages. Thirsty Soaklets and Emulets peer out between the bars.');
      await emote(gr); await approach(gr);
      await say('Grunt: Oi! Who let you through the gates?! This lot is going to the boss\'s buyers down south!');
      if (!await beatBattle('beatYardGrunt', ['yardGrunt'])) return;
      await say('Grunt: Fine! Have your stupid Wildlings back!');
      sfx('run'); await vanish('yardGrunt');
      await fadeOut(12); for (const [cx] of YARD_CAGES) World.removeEnt('yardCage' + cx); sfx('door'); await fadeIn(12);
      await say('You open every cage. The Soaklets waddle off towards the old bore, and the Emulets bolt for the horizon.');
      await gift('tea', 2, 'The grunt left a swag behind. {P} found 2 Billy Teas inside.');
      G.flags.beatYard = true;
    } }]
  });
  linkTrail('stockyard', [[0, 18], [0, 19]], 1, 'willyflats', 'right', 22, false);
  linkTrail('stockyard', [[0, 2], [0, 3]], 1, 'willyflats', 'right', 3, false);
}
/* the Snare Gang's cages in the yard between the middle fences: Soaklets and Emulets behind bars until you
   beat the grunt guarding them (the event used to talk about cages that weren't on the map) */
const YARD_CAGES = [[2, 8, 'soaklet'], [4, 8, 'emulet'], [6, 8, 'soaklet'], [16, 8, 'emulet'], [18, 8, 'soaklet'], [20, 8, 'emulet']];
{
  const _yardLoad = World.load;
  World.load = function (id, x, y, dir) {
    _yardLoad.call(this, id, x, y, dir);
    if (id === 'stockyard' && !G.flags.beatYard) for (const [cx, cy, sp] of YARD_CAGES)
      this.addEnt({ id: 'yardCage' + cx, x: cx, y: cy, mon: sp, still: true, caged: true,
        text: ['A Snare Gang cage, padlocked shut. A thirsty ' + SPECIES[sp].name + ' peers out between the bars.'] });
  };
  // a cage a little wider and taller than a tile, so the whole Wildling fits inside: dark inside and straw on
  // the floor behind it, then the bars, frame and padlock in front of it
  const cageImg = front => {
    const key = 'yardcage2' + (front ? 'F' : 'B');
    if (TILE_CACHE[key]) return TILE_CACHE[key];
    const c = mkCanvas(24, 28), g = c.getContext('2d'), R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    if (!front) {
      R(0, 25, 24, 3, 'rgba(40,20,10,0.25)'); R(1, 2, 22, 24, 'rgba(60,44,30,0.3)');
      for (const [x, y] of [[3, 24], [7, 25], [12, 24], [17, 25], [5, 23], [19, 23]]) R(x, y, 2, 1, '#c8a050');
    } else {
      R(0, 0, 24, 2, '#5a5a62'); R(0, 0, 24, 1, '#9a9aa4'); R(0, 24, 24, 2, '#4a4a52'); R(0, 24, 24, 1, '#7a7a84');
      R(0, 0, 2, 26, '#4a4a52'); R(0, 0, 1, 26, '#7a7a84'); R(22, 0, 2, 26, '#3a3a42');
      for (const x of [6, 11, 16]) { R(x, 2, 1, 22, '#a8a8b4'); R(x + 1, 2, 1, 22, '#4a4a52'); }
      R(19, 12, 4, 4, '#c8a040'); R(19, 12, 4, 1, '#f0d070'); R(20, 11, 2, 1, '#8a8a94'); R(20, 14, 1, 1, '#5a4020');
    }
    return TILE_CACHE[key] = c;
  };
  const _yardDrawEnt = World.drawEnt;
  World.drawEnt = function (e, camX, camY, th) {
    if (!e.caged) return _yardDrawEnt.call(this, e, camX, camY, th);
    const sx = Math.round(e.px - camX), sy = Math.round(e.py - camY);
    if (sx < -24 || sy < -32 || sx > W + 8 || sy > H + 24) return;
    ctx.drawImage(cageImg(false), sx - 4, sy - 10);
    drawMonNoStage(monArt(e.mon, 'icon'), e.mon, sx - 3, sy - 9 + ((Game.frame >> 5) & 1), 22, 22);
    ctx.drawImage(cageImg(true), sx - 4, sy - 10);
  };
}

/* =========================================================
   STORMWATER GORGE: Stormfront Ridge <> Canopy Gully
   ========================================================= */
async function storyIda() {
  if (G.flags.beatElder) { await say('Ida: Hector never comes this far south. But the storms here are still something, aren\'t they?'); return; }
  await say('Storm-watcher Ida: Shh. Watch the sky to the north.');
  Game.shake = 10; sfx('status');
  await say('A fork of lightning splits the sky, and the whole gorge booms.');
  spawnNear('idaStorm', { mon: 'stormbank', still: true }, [[0, -3], [2, -2], [-2, -2], [3, 0], [-3, 0]]);
  cry('stormbank'); await wait(20);
  await say('A grumbling Stormbank drifts low over the gorge, crackling, then rolls away on the wind.');
  await vanish('idaStorm');
  await say('Ida: Every afternoon in the build-up, a storm rises over the islands up north, as tall as a mountain. The old storm-watchers call it Hector.');
  await say('Ida: They say a Wildling rides at its heart and grows with every storm. Look after any Cumulets you meet. One might become Hector itself one day.');
  await gift('swift', 2, 'Ida: Here, for the road. {P} received 2 Swift Charms!');
  await say('Ida: There\'s a ranger\'s stake at the foot of the cliff. With a rope you could climb to the top of the gorge and on to Canopy Gully.');
  G.flags.beatElder = true;
}
{
  const g = trGrid(24, 24, 'R');
  trBox(g, 1, 1, 22, 9, '.');                                    // the top of the gorge
  trBox(g, 12, 2, 23, 3, '='); trBox(g, 12, 2, 13, 8, '=');
  trBox(g, 2, 2, 7, 6, ','); trBox(g, 16, 5, 21, 8, ',');
  trBox(g, 1, 12, 22, 15, '.');                                  // the lookout ledge
  trBox(g, 1, 16, 22, 17, '~');                                  // Stormwater Creek
  trBox(g, 1, 18, 22, 22, '.');                                  // the gorge floor
  trBox(g, 0, 20, 9, 21, '='); trBox(g, 8, 18, 9, 21, '=');
  trBox(g, 14, 19, 21, 22, ','); trBox(g, 16, 12, 21, 13, ',');
  trPut(g, [[12, 9], [12, 12]], '?');
  trPut(g, [[1, 1], [2, 1], [22, 8], [22, 9], [1, 15], [22, 15], [1, 22], [2, 22]], 'T');
  trPut(g, [[3, 19]], 'S');
  MAPS.stormgorge = trailMap(g, {
    id: 'stormgorge', name: 'Stormwater Gorge', music: 'route', theme: 'tropic', bg: 'grass', border: 'R',
    signs: { '3,19': 'STORMWATER GORGE\nFlash floods! Never camp beside the creek in the wet season.' },
    boulders: [[8, 19], [5, 19], [15, 18]],
    bridge: { tiles: [[8, 16], [8, 17]], flag: 'bridgeGorge', msg: 'The boulders wedge tight in the creek. That crossing will hold for good.' },
    ropes: { '12,9': [12, 13, 'down'], '12,12': [12, 8, 'up'] },
    items: [{ id: 'a', x: 21, y: 12, item: 'super', n: 2 }, { id: 'b', x: 21, y: 1, item: 'swift', n: 2 }, { id: 'c', x: 21, y: 22, item: 'tea', n: 1 }],
    npcs: [
      { id: 'ida', x: 5, y: 13, dir: 'down', look: 'oldlady', talk: () => storyIda() },
      ...trailTrainers('sg', [
        [16, 18, 'left', 4, 'Storm Chaser', 'Stormy', 'chaser', [['cumulet', 29], ['pteroo', 29]], 'Stormy: The creek floods in minutes when a storm breaks. Let\'s battle before it does!', 'Stormy: Washed out.', 'Stormy: Two boulders in a line make a crossing. Push the second one along the same way.'],
        [9, 4, 'right', 3, 'Birdwatcher', 'Lark', 'birder', [['chirrup', 29], ['glintle', 30]], 'Lark: You climbed all the way up here? Then you can battle!', 'Lark: Blown away.', 'Lark: From the top of the gorge you can see all the way to Thunderhead.']
      ])
    ]
  });
  linkTrail('stormgorge', [[0, 20], [0, 21]], 1, 'stormridge', 'right', 3, false);
  linkTrail('stormgorge', [[23, 2], [23, 3]], -1, 'canopygully', 'left', 22, false);
}

/* =========================================================
   CROC CROSSING: the rangers' croc hatchery off Tidal Creek
   Gate 0 is the outer gate, gate 1 the inner one. The outer plate swings both,
   so opening the outer gate shuts the inner one; a plate between them reopens it.
   ========================================================= */
async function storyMo() {
  if (G.flags.beatHatch) { await say('Ranger Mo: Thanks for shutting the gates behind you. The little ones are safe as houses in here.'); return; }
  await say('Ranger Mo: G\'day! Welcome to the croc hatchery. Mind the nests, they\'re due any minute...');
  spawnNear('hatchA', { mon: 'snapling', still: true }, [[-2, -1], [-3, 0], [-1, -2], [2, -1]]);
  spawnNear('hatchB', { mon: 'snapling', still: true }, [[-3, -1], [-2, 0], [1, -2], [3, 0]]);
  sfx('bump'); await wait(10); cry('snapling');
  await say('Crack... crack... Tiny Snaplings wriggle out of the mound, squeaking for their mum!');
  await say('Ranger Mo: Right on time! Their mum is a big Saltjaw out in the channel. She\'ll carry them down to the water in her jaws.');
  await say('Ranger Mo: Some of these little ones will grow into Crocodreads one day, rearing up out of the water taller than a house.');
  await vanish('hatchA', 'hatchB');
  await gift('super', 2, 'Ranger Mo: Here, for your help. {P} received 2 Super Tonics!');
  G.flags.beatHatch = true;
}
{
  const g = trGrid(24, 22, 'T');
  trBox(g, 1, 1, 22, 5, '.');                                    // the hatchery
  trBox(g, 1, 6, 22, 6, '6'); trBox(g, 1, 7, 22, 8, '.'); trBox(g, 1, 9, 22, 9, '6');   // the croc fences
  trBox(g, 1, 10, 22, 11, '.');
  trBox(g, 1, 12, 22, 12, '~');                                  // a tidal channel
  trBox(g, 1, 13, 22, 20, '.');                                  // the mudflats
  trBox(g, 12, 3, 23, 4, '='); trBox(g, 12, 3, 12, 5, '=');
  trBox(g, 12, 7, 12, 8, '='); trBox(g, 12, 10, 12, 11, '=');
  trBox(g, 12, 13, 12, 18, '='); trBox(g, 12, 17, 23, 18, '=');
  trPut(g, [[12, 9], [12, 6]], '|');
  trPut(g, [[5, 10], [17, 7], [8, 4]], '!');
  trBox(g, 2, 15, 6, 19, ','); trBox(g, 16, 1, 21, 2, ','); trBox(g, 17, 13, 21, 15, ',');
  trPut(g, [[3, 2], [5, 2], [3, 4]], 'o');
  trPut(g, [[1, 13], [1, 14], [22, 13], [9, 20], [10, 20], [20, 20], [21, 20]], 'T');
  trPut(g, [[14, 10]], 'S');
  MAPS.croccrossing = trailMap(g, {
    id: 'croccrossing', name: 'Croc Crossing', music: 'forest', theme: 'swamp', bg: 'swamp', border: 'T',
    signs: { '14,10': 'CROC GATES\nThe gates are linked for safety. Opening the outer gate shuts the inner one.' },
    gates: [[12, 9], [12, 6]], gateInit: 2,
    plates: { '5,10': [0, 1], '17,7': [1], '8,4': [1] },
    boulders: [[8, 14], [16, 16]],
    bridge: { tiles: [[12, 12]], flag: 'bridgeCroc', msg: 'The boulder sinks into the mud of the channel. That crossing will hold for good.' },
    items: [{ id: 'a', x: 1, y: 1, item: 'tea', n: 2 }, { id: 'b', x: 22, y: 11, item: 'super', n: 2 }, { id: 'c', x: 1, y: 20, item: 'swift', n: 2 }],
    npcs: [
      { id: 'mo', x: 6, y: 3, dir: 'down', look: 'ranger', talk: () => storyMo() },
      ...trailTrainers('cc', [
        [18, 16, 'left', 4, 'Angler', 'Merv', 'angler', [['mudnip', 35], ['flipup', 35], ['raylet', 36]], 'Merv: Don\'t mind the crocs, they mostly mind their own business. Battle?', 'Merv: Snapped!', 'Merv: Roll that boulder into the channel and you\'ll keep your boots dry.'],
        [20, 1, 'down', 2, 'Swamp Ranger', 'Tully', 'ranger', [['snapling', 36], ['neckling', 36], ['mudnip', 37]], 'Tully: Did you shut the croc gates behind you? Prove you\'re a real ranger!', 'Tully: Fair enough. You\'re the real deal.', 'Tully: Rangers keep the croc gates linked so they can never both stand open.']
      ])
    ]
  });
  linkTrail('croccrossing', [[23, 17], [23, 18]], -1, 'tidalcreek', 'left', 22, false);
  linkTrail('croccrossing', [[23, 3], [23, 4]], -1, 'tidalcreek', 'left', 3, false);
}

/* =========================================================
   BASALT STEPS: basalt cliffs and a lava flow off Obsidian Pass
   ========================================================= */
async function storyFerris() {
  if (G.flags.beatFerris) { await say('Dr Ferris: Mind the lava on your way down. It may look slow, but it never stops.'); return; }
  await say('Dr Ferris: Ah, the ranger from the Lava Tubes! Welcome to my field camp.');
  await say('Dr Ferris: See those columns? When a thick lava flow cools very slowly, it cracks into pillars, like mud drying in the sun.');
  await say('Dr Ferris: Kindlets love it up here. They nest along the flow and pinch burning sticks from it to play with. Cheeky things.');
  await gift('swift', 3, 'Dr Ferris: Take these. I found them in an old prospector\'s swag. {P} received 3 Swift Charms!');
  await say('Dr Ferris: There\'s a ranger\'s stake at the foot of the cliff if you want the quick way back up to the pass.');
  G.flags.beatFerris = true;
}
{
  const g = trGrid(24, 22, 'R');
  trBox(g, 1, 1, 22, 4, '.');                                    // the upper terrace
  trBox(g, 0, 3, 14, 3, '='); trBox(g, 0, 4, 13, 4, '=');
  trBox(g, 1, 6, 22, 11, '.');                                   // the middle terrace
  trBox(g, 1, 12, 22, 13, '%');                                  // a lava flow
  trBox(g, 1, 14, 22, 20, '.');                                  // the lower slope
  trBox(g, 0, 17, 11, 18, '='); trBox(g, 10, 14, 11, 18, '=');
  trPut(g, [[14, 4], [14, 6]], '?');
  trBox(g, 15, 15, 21, 19, ','); trBox(g, 2, 7, 7, 10, ','); trBox(g, 17, 1, 21, 2, ',');
  trPut(g, [[18, 9], [20, 9], [19, 7], [4, 1], [22, 6]], 'o');
  trPut(g, [[3, 16]], 'S');
  MAPS.basaltsteps = trailMap(g, {
    id: 'basaltsteps', name: 'Basalt Steps', music: 'desert', theme: 'ash', bg: 'lava', border: 'R',
    signs: { '3,16': 'BASALT STEPS\nCaution: lava still flows across the lower slope.' },
    boulders: [[10, 15], [6, 15], [16, 14]],
    bridge: { tiles: [[10, 12], [10, 13]], flag: 'bridgeBasalt', msg: 'The boulders cool into solid rock. That crossing will hold for good.' },
    ropes: { '14,6': [14, 3, 'up'], '14,4': [14, 7, 'down'] },
    items: [{ id: 'a', x: 22, y: 1, item: 'super', n: 3 }, { id: 'b', x: 2, y: 11, item: 'swift', n: 3 }, { id: 'c', x: 21, y: 20, item: 'tea', n: 2 }],
    npcs: [
      { id: 'ferris', x: 17, y: 8, dir: 'down', look: 'prospector', talk: () => storyFerris() },
      ...trailTrainers('bs', [
        [14, 16, 'left', 3, 'Geologist', 'Rhonda', 'prospector', [['crackerjaw', 41], ['goldig', 41], ['billet', 42]], 'Rhonda: Careful! This slope is younger than you are. Let\'s battle on it!', 'Rhonda: Eroded.', 'Rhonda: Boulders cool lava into solid rock. Two in a row will bridge the flow.'],
        [8, 1, 'down', 2, 'Fire Spotter', 'Cinda', 'chaser', [['kindlet', 42], ['auralet', 42], ['termound', 43]], 'Cinda: Spotted you! Up here you can see every fire for miles.', 'Cinda: Smoked out.', 'Cinda: The rope climb down to the middle terrace is the quickest way to Dr Ferris\'s camp.']
      ])
    ]
  });
  linkTrail('basaltsteps', [[0, 17], [0, 18]], 1, 'obsidianpass', 'right', 22, false);
  linkTrail('basaltsteps', [[0, 3], [0, 4]], 1, 'obsidianpass', 'right', 3, false);
}

/* --- wild Wildlings on the trails ---------------------------------------------- */
// the trails' tables live in encounters.js; apply them now the trail maps exist
applyEncTables();

/* --- the region map: each trail is a dot on a little side road ------------------- */
for (const [after, pl, roads] of [
  ['Bushwalk Track', { at: [20, 112], name: 'Wattle Gully', maps: ['wattlegully'], blurb: 'An old ranger track, choked with lantana, up to the Galah Foothills.' }, [[[34, 124], [20, 112]], [[20, 112], [42, 96]]]],
  ['Red Sand Track', { at: [122, 100], name: 'Redgum Downs', maps: ['stockyard'], blurb: 'Old stockyards, with gates worked by plates.' }, [[[100, 99], [122, 100]]]],
  ['Monsoon Track', { at: [114, 56], name: 'Stormwater Gorge', maps: ['stormgorge'], blurb: 'A storm-carved gorge, with a cliff climb out to Canopy Gully.' }, [[[100, 65], [114, 56]], [[114, 56], [118, 42]]]],
  ['Mangrove Boardwalk', { at: [168, 52], name: 'Croc Crossing', maps: ['croccrossing'], blurb: 'The rangers\' croc hatchery, behind linked gates.' }, [[[165, 37], [168, 52]]]],
  ['Ashfall Road', { at: [226, 46], name: 'Basalt Steps', maps: ['basaltsteps'], blurb: 'Basalt cliffs above a slow lava flow.' }, [[[203, 52], [226, 46]]]]
]) {
  const i = REACH_PLACES.findIndex(p => p.name === after);
  REACH_PLACES.splice(i < 0 ? REACH_PLACES.length : i + 1, 0, pl);
  REACH_ROADS.push(...roads);
}

