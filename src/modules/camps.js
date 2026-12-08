'use strict';
/* =========================================================
   CAMPFIRES: little rest stops out on the routes
   - A campfire sits in a small dirt clearing, with a log or two to sit on.
   - Resting there gives every Wildling that's still standing half its HP and half
     its Grit back. It doesn't wake a fainted Wildling, cure a status or refill PP:
     that's still a Ranger Station's job.
   - After one rest the fire burns down to embers. It's lit again the next time you
     come back to that route (leaving the map relights it).
   - Old Nell's fire on the Red Sand Track is a campfire too: she tells her story
     there the first time you pass, and stays by the fire afterwards.
   Also here: walkPlayerTo / walkUpTo, which walk the player along a real path in a
   script (used to put the player beside whoever they're talking to).
   ========================================================= */

/* --- walking the player in scripts --------------------------------------------- */
// the shortest walkable way from the player to (tx, ty), as a list of directions (null if there isn't one)
function pathTo(tx, ty, who) {
  const p = who || World.player, key = (x, y) => x + ',' + y, prev = { [key(p.x, p.y)]: null }, q = [[p.x, p.y]];
  for (let n = 0; q.length && n < 4000; n++) {
    const [x, y] = q.shift();
    if (x === tx && y === ty) {
      const dirs = []; let k = key(x, y);
      while (prev[k]) { dirs.unshift(prev[k][2]); k = key(prev[k][0], prev[k][1]); }
      return dirs;
    }
    for (const d of ['up', 'down', 'left', 'right']) {
      const [dx, dy] = DIRS[d], nx = x + dx, ny = y + dy, k = key(nx, ny);
      if (k in prev || !World.passable(nx, ny, p) || World.warps.some(w => w.x === nx && w.y === ny)) continue;
      prev[k] = [x, y, d]; q.push([nx, ny]);
    }
  }
  return null;
}
async function walkPlayerTo(tx, ty, face) {
  const p = World.player, dirs = p.x === tx && p.y === ty ? [] : pathTo(tx, ty);
  if (dirs) await walkPath(p, dirs);
  if (face) p.dir = face;
  return !!dirs;
}
// walk the player up beside an entity (whichever free side is nearest), then face it
async function walkUpTo(e) {
  const p = World.player;
  if (!e) return false;
  if (Math.abs(e.x - p.x) + Math.abs(e.y - p.y) !== 1) {
    let best = null;
    for (const [dx, dy] of [[0, 1], [-1, 0], [1, 0], [0, -1]]) {
      const d = World.passable(e.x + dx, e.y + dy, p) ? pathTo(e.x + dx, e.y + dy) : null;
      if (d && (!best || d.length < best.length)) best = d;
    }
    if (!best) return false;
    await walkPath(p, best);
  }
  faceTo(p, e); faceTo(e, p);
  return true;
}
// approach() walks straight at the player and can stall behind a crate or a wall. When it does, finish
// the walk along a real path so whoever is talking ends up right beside the player.
{
  const _approach = approach;
  approach = async function (e) {
    await _approach(e);
    const p = World.player;
    if (!e || Math.abs(e.x - p.x) + Math.abs(e.y - p.y) <= 1) return;
    let best = null;
    for (const [dx, dy] of [[0, -1], [-1, 0], [1, 0], [0, 1]]) {
      const d = World.passable(p.x + dx, p.y + dy, e) ? pathTo(p.x + dx, p.y + dy, e) : null;
      if (d && (!best || d.length < best.length)) best = d;
    }
    if (best) await walkPath(e, best);
    faceTo(e, p); faceTo(p, e);
  };
}

/* --- the log seat tile ------------------------------------------------------------ */
Object.assign(TILE, { '≡': {} });
const _campBaseTileImg = tileImg;
tileImg = function (ch, theme, frame = 0, variant = 0) {
  if (ch !== '≡') return _campBaseTileImg(ch, theme, frame, variant);
  const key = 'camplog' + theme;
  if (TILE_CACHE[key]) return TILE_CACHE[key];
  const c = mkCanvas(16, 16), g = c.getContext('2d'), R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  g.drawImage(_campBaseTileImg('=', theme, 0, 0), 0, 0);
  // a split log lying on its side: bark, a sat-smooth top and a pale cut end
  R(1, 13, 14, 2, 'rgba(0,0,0,0.22)');
  R(1, 7, 14, 6, '#6e4a2a'); R(1, 7, 14, 2, '#9a6c42'); R(2, 7, 12, 1, '#b8885a');
  R(4, 10, 3, 1, '#553820'); R(9, 11, 4, 1, '#553820'); R(7, 12, 2, 1, '#553820');
  R(0, 7, 2, 6, '#d8b07a'); R(0, 8, 1, 4, '#b88a58'); R(1, 9, 1, 2, '#c89a64');
  R(14, 7, 2, 6, '#d8b07a'); R(15, 8, 1, 4, '#b88a58'); R(14, 9, 1, 2, '#c89a64');
  return TILE_CACHE[key] = c;
};

/* --- the fire itself ------------------------------------------------------------- */
// fires whose wood has burned down on this visit, by map id (not saved: a reload relights them)
const CAMP_OUT = {};
const CAMP_IMG = {};
// 16x24: the tile is the bottom 16 rows, the flames lick up into the 8 above
function campImg(f, out) {
  const key = (out ? 'out' : 'lit') + f;
  if (CAMP_IMG[key]) return CAMP_IMG[key];
  const c = mkCanvas(16, 24), g = c.getContext('2d'), R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  const o = 8;
  R(2, o + 13, 12, 2, 'rgba(0,0,0,0.25)');
  R(3, o + 9, 10, 4, out ? '#4a4440' : '#2e221c');                          // the ash bed
  // crossed logs
  R(3, o + 10, 10, 2, out ? '#2a201a' : '#6a4424'); R(3, o + 10, 1, 2, out ? '#4a3a2e' : '#c8a070'); R(12, o + 10, 1, 2, out ? '#4a3a2e' : '#c8a070');
  R(7, o + 8, 2, 5, out ? '#241a14' : '#5a3a1e');
  if (out) {
    // embers: a few coals glowing on and off, and a thin curl of smoke
    for (const [x, y, k] of [[5, 11, 0], [9, 10, 1], [7, 12, 1], [11, 11, 0]]) R(x, o + y, 1, 1, k === f ? '#f08030' : '#a03818');
    const s = f ? 1 : 0;
    R(8 + s, o + 5, 1, 2, 'rgba(210,210,210,0.55)'); R(7 + s, o + 2, 1, 3, 'rgba(210,210,210,0.4)'); R(8 - s, o - 1, 1, 3, 'rgba(210,210,210,0.25)');
  } else {
    // flames in three shades, flickering between three frames
    const base = [3, 6, 9, 10, 7, 4], wob = [[0, 1, 0, -1, 1, 0], [1, 0, -1, 1, 0, 1], [-1, 0, 1, 0, -1, 0]][f % 3];
    base.forEach((h0, i) => {
      const x = 5 + i, h = h0 + wob[i];
      R(x, o + 10 - h, 1, h, '#f07828');
      const m = Math.round(h * 0.65); if (i > 0 && i < 5) R(x, o + 10 - m, 1, m, '#f8b030');
      const k = Math.round(h * 0.35); if (i > 1 && i < 4) R(x, o + 10 - k, 1, k, '#fff0a0');
    });
    for (const [x, y] of [[[4, -1], [11, 1]], [[10, -2], [6, 0]], [[7, -3], [12, -1]]][f % 3]) R(x, o + y, 1, 1, '#f8d060');
  }
  // a ring of stones round the edge
  for (const [x, y] of [[0, 10], [2, 12], [5, 13], [9, 13], [12, 12], [13, 9], [1, 8], [12, 7]]) {
    R(x, o + y, 3, 2, '#8a8478'); R(x, o + y, 2, 1, '#bcb6a8'); R(x, o + y + 2, 3, 1, 'rgba(0,0,0,0.2)');
  }
  return CAMP_IMG[key] = c;
}
const _campDrawEnt = World.drawEnt;
World.drawEnt = function (e, camX, camY, th) {
  if (!e.camp) return _campDrawEnt.call(this, e, camX, camY, th);
  const sx = Math.round(e.px - camX), sy = Math.round(e.py - camY);
  if (sx < -24 || sy < -32 || sx > W + 8 || sy > H + 24) return;
  const out = !!CAMP_OUT[this.id];
  if (!out) {
    // a soft warm glow on the ground round a lit fire
    ctx.fillStyle = 'rgba(255,170,70,0.13)'; ctx.beginPath(); ctx.ellipse(sx + 8, sy + 11, 15, 8, 0, 0, 7); ctx.fill();
  }
  ctx.drawImage(campImg(out ? (Game.frame >> 5) & 1 : (Game.frame >> 3) % 3, out), sx, sy - 8);
};
// leaving a map relights every fire except the one on the map you're now on
const _campLoad = World.load;
World.load = function (id, x, y, dir) {
  _campLoad.call(this, id, x, y, dir);
  for (const k in CAMP_OUT) if (k !== id) delete CAMP_OUT[k];
};

async function campfireRest() {
  if (CAMP_OUT[World.id]) { await say('The campfire has burned down to glowing embers. It\'ll be going again the next time you pass this way.'); return; }
  const fainted = G.party.some(m => m.hp <= 0);
  const tired = G.party.some(m => m.hp > 0 && (m.hp < maxHP(m) || gritOf(m) < gritMax(m)));
  if (!tired) {
    await say(fainted
      ? 'A campfire crackles beside the track. Your other Wildlings are fighting fit, but a fainted one needs a Ranger Station.'
      : 'A campfire crackles beside the track. Your Wildlings are already fighting fit.');
    return;
  }
  if (await ask('A campfire crackles beside the track. Sit down and rest a while?') !== 0) return;
  await fadeOut(16);
  for (const m of G.party) if (m.hp > 0) { const mx = maxHP(m); m.hp = Math.min(mx, m.hp + Math.ceil(mx / 2)); gainGrit(m, 50); }
  CAMP_OUT[World.id] = true;
  await wait(24);
  await fadeIn(16);
  await Sound.jingle('j_heal');
  await say('{P} rested by the fire for a while. Your Wildlings got back half their HP and Grit.');
  if (fainted) await say('A campfire can\'t wake a fainted Wildling, though. That needs a Ranger Station.');
  await say('The fire slowly burns down to embers.');
  if (!G.flags.campTip) {
    G.flags.campTip = true;
    await say('Campfires only last for one rest. Come back to this route later and somebody will have it going again.');
  }
}

/* --- the campsites ----------------------------------------------------------------- */
// a fire at (fx, fy), log seats, and the ground in the clearing worn to bare dirt
// (only grass, tall grass and flowers are cleared, so nothing important gets paved over)
function addCamp(mapId, fx, fy, logs, clear, talk) {
  const M = MAPS[mapId]; if (!M) return;
  const g = M.rows.map(r => r.split(''));
  const [x0, y0, x1, y1] = clear;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if ('.,*'.includes(g[y][x])) g[y][x] = '=';
  for (const [x, y] of logs) g[y][x] = '≡';
  g[fy][fx] = '=';
  M.rows = g.map(r => r.join(''));
  M.npcs = (M.npcs || []).concat([{ id: 'camp', x: fx, y: fy, dir: 'down', camp: true, still: true, talk: talk || (() => campfireRest()) }]);
}
// the first campfire is Old Nell's on the Red Sand Track (below): there are none on the routes before it
// (Ironbark Woods, the Saltbush Trail and Banksia Heath had one; Wren's hut on Banksia Heath replaces them)
for (const [id, fx, fy, logs, clear] of [
  ['gibbertrack', 21, 18, [[21, 17], [21, 19]], [20, 17, 22, 19]],
  ['route5', 16, 27, [[15, 27], [17, 27]], [15, 26, 17, 28]],
  ['route6', 5, 28, [[4, 28], [6, 28]], [4, 27, 6, 29]],
  ['route7', 5, 24, [[4, 24], [6, 24]], [4, 23, 6, 25]],
  ['route8', 16, 26, [[15, 26], [17, 26]], [15, 25, 17, 27]],
  ['route9', 5, 27, [[4, 27], [6, 27]], [4, 26, 6, 28]],
  ['alpineway', 11, 27, [[10, 27], [12, 27]], [10, 26, 12, 28]],
  ['route12', 16, 27, [[15, 27], [17, 27]], [15, 26, 17, 28]]
]) addCamp(id, fx, fy, logs, clear);

/* --- Wren's hut on Banksia Heath -----------------------------------------------------
   Wildflower Flat to Coral Cove (Windmill Rise, Banksia Heath, the Saltpan Flats) is the longest walk between
   healing spots before the Red Sand Track: 117 steps. Half way along, just off the road where it turns south,
   stands a little hut. Wren used to nurse at the Coral Cove Ranger Station and patches up any ranger who calls in.
   Resting there also makes it the place you wake up after a blackout, like Mum's. */
MAPS.banksiaheath.buildings = (MAPS.banksiaheath.buildings || []).concat([{ type: 'house', x: 12, y: 10, roof: '#7a8a4a', to: ['bhhouse', 4, 5] }]);
MAPS.bhhouse = houseMap('banksiaheath', 14, 14, { id: 'wren', look: 'oldlady', talk: () => wrenTalk() });
MAPS.bhhouse.name = 'Wren\'s Hut';
{ const pl = REACH_PLACES.find(p => p.name === 'Banksia Heath'); if (pl) pl.maps.push('bhhouse'); }
async function wrenTalk() {
  if (!G.party.length) { await say('Wren: Off for a walk across the heath? Mind the snakes, love.'); return; }
  if (!G.flags.metWren) { G.flags.metWren = true; await say('Wren: Long walk across the heath, isn\'t it? Come in and sit down. I used to nurse at the Coral Cove station.'); }
  await say('Wren: Let\'s get your Wildlings sorted out...');
  await fadeOut(16); healParty(); await Sound.jingle('j_heal'); await fadeIn(16);
  G.lastHeal = { map: 'bhhouse', x: 5, y: 3, dir: 'right' };
  await say('Wren: There you go, good as new. Coral Cove\'s just past the salt pan. Pop in any time.');
}

// Old Nell's fire on the Red Sand Track: she sits on the west side of it, with the rocks
// behind and a log on the far side; you sit down on the east side to hear her story
addCamp('route4', 12, 9, [[12, 8]], [10, 8, 15, 9], () => G.flags.evDrover ? campfireRest() : droverYarn());
MAPS.route4.npcs.push({ id: 'drover', x: 11, y: 9, dir: 'right', look: 'drover', talk: () => G.flags.evDrover
  ? say('Old Nell: Sit by the fire as long as you like, love. I\'ll keep it going for anyone passing through.')
  : droverYarn() });

