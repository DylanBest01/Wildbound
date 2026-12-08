'use strict';
/* =========================================================
   SHORTCUTS: six tracks that link towns across the Reach
     Southern Coast Track   Wattle Creek <> Coral Cove
     Paddock Track          Billabong Bend <> Wildflower Flat
     Stony Creek Track      Gibber Springs <> Thunderhead
     Treefern Track         Jacaranda City <> Fernvale
     Outback Highway        Opal Ridge <> Cinder Plains      (west of the Reach to the east)
     Inland Track           Cinder Plains <> Harbour Heights (one side of the east to the other)
   Each has a stock gate near the end that belongs to the later town. The gate is
   latched on that side, so it can only be opened once you've reached that town the
   long way round; after that it stays open both ways (G.flags[gate.flag]).
   ========================================================= */

/* --- the gates ---------------------------------------------------------------------- */
// scGate: { flag, tiles: [[x, y], [x, y]], far: the side the latch is on, farName, nearName }
function scApplyGate(d) {
  const S = d.scGate;
  if (S && G.flags[S.flag]) for (const [x, y] of S.tiles) World.grid[y][x] = '/';
}
function scOnFarSide(S, gx, gy) {
  const p = World.player;
  return S.far === 'right' ? p.x > gx : S.far === 'left' ? p.x < gx : S.far === 'up' ? p.y < gy : p.y > gy;
}
async function scGateTalk(S, gx, gy) {
  if (!scOnFarSide(S, gx, gy)) {
    await say('A heavy stock gate, latched shut from the other side. You can\'t reach the latch from here.');
    await say(`It must open from the ${S.farName} end.`);
    return;
  }
  if (await ask('A stock gate, latched on this side. Lift the latch and open it?') !== 0) return;
  G.flags[S.flag] = true; scApplyGate(World.def);
  sfx('bump'); Game.shake = 3;
  await say(`{P} swung the gate open. Now there's a shortcut between ${S.farName} and ${S.nearName}!`);
}
const _scLoad = World.load;
World.load = function (id, x, y, dir) {
  _scLoad.call(this, id, x, y, dir);
  scApplyGate(this.def);
};
const _scInteract = World.interact;
World.interact = function () {
  const p = this.player, [dx, dy] = DIRS[p.dir], fx = p.x + dx, fy = p.y + dy, S = this.def.scGate;
  if (S && this.tile(fx, fy) === '|' && S.tiles.some(([x, y]) => x === fx && y === fy) && !this.entAt(fx, fy, p)) {
    runScript(() => scGateTalk(S, fx, fy)); return;
  }
  return _scInteract.call(this);
};

/* --- opening up the towns ------------------------------------------------------------- */
function scCarve(id, boxes, ch = '=') {
  const M = MAPS[id], g = M.rows.map(r => r.split(''));
  for (const [x0, y0, x1, y1] of boxes) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) g[y][x] = ch;
  M.rows = g.map(r => r.join(''));
}
function scSign(id, x, y, text) {
  const M = MAPS[id];
  M.rows[y] = M.rows[y].slice(0, x) + 'S' + M.rows[y].slice(x + 1);
  (M.signs = M.signs || {})[x + ',' + y] = text;
}
function scWarps(id, list) { MAPS[id].warps = (MAPS[id].warps || []).concat(list); }
// a pair of edge warps from map `id` into a track, and the pair back
function scLink(id, edge, trackId, arrive, dir) {
  scWarps(id, edge.map(([x, y], i) => ({ x, y, to: trackId, tx: arrive[i][0], ty: arrive[i][1], dir })));
}

/* --- the tracks ------------------------------------------------------------------------- */
const scMap = (g, o) => trailMap(g, Object.assign({ music: 'route', bg: 'grass' }, o));

// Southern Coast Track: west end at Wattle Creek, east end (and the latch) at Coral Cove
{
  const g = trGrid(34, 14, 'T');
  trBox(g, 1, 2, 8, 10, '.');
  trBox(g, 12, 3, 20, 7, '.');
  trBox(g, 11, 10, 22, 10, '.'); trBox(g, 11, 11, 22, 11, 'n'); trBox(g, 10, 12, 23, 13, '~');   // a little beach
  trBox(g, 30, 3, 32, 5, '.');                                                                  // a lookout past the gate
  trBox(g, 0, 6, 10, 7, '='); trBox(g, 9, 6, 10, 9, '='); trBox(g, 9, 8, 24, 9, '='); trBox(g, 23, 6, 24, 9, '='); trBox(g, 23, 6, 33, 7, '=');
  trPut(g, [[3, 3], [6, 9], [14, 4], [18, 6], [31, 4]], '*');
  trPut(g, [[5, 4], [17, 10], [20, 4]], 'o');
  trPut(g, [[29, 6], [29, 7]], '|');
  MAPS.sc_coast = scMap(g, {
    id: 'sc_coast', name: 'Southern Coast Track', theme: 'coast', border: 'T',
    warps: [
      { x: 0, y: 6, to: 'wattle', tx: 20, ty: 13, dir: 'left' }, { x: 0, y: 7, to: 'wattle', tx: 20, ty: 14, dir: 'left' },
      { x: 33, y: 6, to: 'coral', tx: 1, ty: 14, dir: 'right' }, { x: 33, y: 7, to: 'coral', tx: 1, ty: 15, dir: 'right' }
    ],
    items: [{ id: 'a', x: 13, y: 4, item: 'charm', n: 2 }],
    scGate: { flag: 'scCoast', tiles: [[29, 6], [29, 7]], far: 'right', farName: 'Coral Cove', nearName: 'Wattle Creek' }
  });
  scSign('sc_coast', 2, 5, 'SOUTHERN COAST TRACK\nEast: Coral Cove\nWest: Wattle Creek');
  scSign('sc_coast', 31, 5, 'SOUTHERN COAST TRACK\nEast: Coral Cove\nWest: Wattle Creek');
  scCarve('wattle', [[16, 13, 21, 13], [15, 14, 21, 14]]);
  scLink('wattle', [[21, 13], [21, 14]], 'sc_coast', [[1, 6], [1, 7]], 'right');
  scSign('wattle', 19, 15, 'EAST: Southern Coast Track\nto Coral Cove');
  scCarve('coral', [[0, 14, 4, 15]]);
  scLink('coral', [[0, 14], [0, 15]], 'sc_coast', [[32, 6], [32, 7]], 'left');
  scSign('coral', 2, 13, 'WEST: Southern Coast Track\nto Wattle Creek');
}

// Paddock Track: west end at Billabong Bend, north end (and the latch) at Wildflower Flat
{
  const g = trGrid(24, 18, 'T');
  trBox(g, 2, 8, 13, 15, '.');                       // an old paddock
  trBox(g, 19, 6, 22, 10, '.'); trBox(g, 18, 8, 18, 9, '.');   // a shady corner east of the track
  trBox(g, 0, 12, 17, 13, '='); trBox(g, 16, 0, 17, 13, '=');
  trBox(g, 3, 9, 12, 9, '6');                        // the paddock's tumbledown fence
  trPut(g, [[4, 14], [8, 11], [12, 15], [20, 9]], '*');
  trPut(g, [[22, 10]], 'o');
  trPut(g, [[16, 3], [17, 3]], '|');
  MAPS.sc_paddock = scMap(g, {
    id: 'sc_paddock', name: 'Paddock Track', theme: 'lush', border: 'T',
    warps: [
      { x: 0, y: 12, to: 'billabong', tx: 22, ty: 8, dir: 'left' }, { x: 0, y: 13, to: 'billabong', tx: 22, ty: 9, dir: 'left' },
      { x: 16, y: 0, to: 'wildflower', tx: 10, ty: 20, dir: 'up' }, { x: 17, y: 0, to: 'wildflower', tx: 11, ty: 20, dir: 'up' }
    ],
    items: [{ id: 'a', x: 21, y: 7, item: 'tea', n: 2 }],
    scGate: { flag: 'scPaddock', tiles: [[16, 3], [17, 3]], far: 'up', farName: 'Wildflower Flat', nearName: 'Billabong Bend' }
  });
  scSign('sc_paddock', 2, 11, 'PADDOCK TRACK\nNorth: Wildflower Flat\nWest: Billabong Bend');
  scSign('sc_paddock', 15, 1, 'PADDOCK TRACK\nNorth: Wildflower Flat\nWest: Billabong Bend');
  scCarve('billabong', [[16, 8, 23, 9]]);
  scLink('billabong', [[23, 8], [23, 9]], 'sc_paddock', [[1, 12], [1, 13]], 'right');
  scSign('billabong', 20, 7, 'EAST: Paddock Track\nto Wildflower Flat');
  scCarve('wildflower', [[10, 12, 11, 21]]);
  scLink('wildflower', [[10, 21], [11, 21]], 'sc_paddock', [[16, 1], [17, 1]], 'down');
  scSign('wildflower', 12, 13, 'SOUTH: Paddock Track\nto Billabong Bend');
}

// Stony Creek Track: east end at Gibber Springs, west end (and the latch) at Thunderhead
{
  const g = trGrid(30, 16, 'R');
  trBox(g, 16, 2, 27, 9, '.');                       // the creek flats
  trBox(g, 2, 7, 13, 13, '.');                       // a stony hollow
  trBox(g, 20, 1, 21, 8, '~');                       // Stony Creek
  trBox(g, 14, 10, 29, 11, '='); trBox(g, 14, 4, 15, 11, '='); trBox(g, 0, 4, 15, 5, '=');
  trPut(g, [[5, 9], [10, 12], [18, 4], [24, 6], [26, 3]], 'o');
  trPut(g, [[7, 10], [17, 7]], '*');
  trPut(g, [[4, 4], [4, 5]], '|');
  MAPS.sc_stony = scMap(g, {
    id: 'sc_stony', name: 'Stony Creek Track', theme: 'dry', border: 'R', bg: 'dry',
    warps: [
      { x: 29, y: 10, to: 'gibbersprings', tx: 1, ty: 10, dir: 'right' }, { x: 29, y: 11, to: 'gibbersprings', tx: 1, ty: 11, dir: 'right' },
      { x: 0, y: 4, to: 'thunder', tx: 22, ty: 8, dir: 'left' }, { x: 0, y: 5, to: 'thunder', tx: 22, ty: 9, dir: 'left' }
    ],
    items: [{ id: 'a', x: 25, y: 3, item: 'damper', n: 2 }],
    scGate: { flag: 'scStony', tiles: [[4, 4], [4, 5]], far: 'left', farName: 'Thunderhead', nearName: 'Gibber Springs' }
  });
  scSign('sc_stony', 27, 9, 'STONY CREEK TRACK\nWest: Thunderhead\nEast: Gibber Springs');
  scSign('sc_stony', 2, 3, 'STONY CREEK TRACK\nWest: Thunderhead\nEast: Gibber Springs');
  scCarve('gibbersprings', [[0, 10, 1, 11]]);
  scLink('gibbersprings', [[0, 10], [0, 11]], 'sc_stony', [[28, 10], [28, 11]], 'left');
  scSign('gibbersprings', 2, 9, 'WEST: Stony Creek Track\nto Thunderhead');
  scCarve('thunder', [[19, 8, 23, 9]]);
  scLink('thunder', [[23, 8], [23, 9]], 'sc_stony', [[1, 4], [1, 5]], 'right');
  scSign('thunder', 21, 7, 'EAST: Stony Creek Track\nto Gibber Springs');
}

// Treefern Track: west end at Jacaranda City, east end (and the latch) at Fernvale
{
  const g = trGrid(30, 18, 'T');
  trBox(g, 2, 7, 11, 15, '.');                       // a fern glade
  trBox(g, 14, 7, 26, 14, '.'); trBox(g, 19, 9, 23, 12, '~');   // a clearing round a pond
  trBox(g, 0, 12, 13, 13, '='); trBox(g, 12, 4, 13, 13, '='); trBox(g, 12, 4, 29, 5, '=');
  trPut(g, [[4, 9], [8, 14], [17, 8], [25, 13]], '*');
  trPut(g, [[24, 8], [6, 8]], 'o');
  trPut(g, [[25, 4], [25, 5]], '|');
  MAPS.sc_treefern = scMap(g, {
    id: 'sc_treefern', name: 'Treefern Track', theme: 'forest', border: 'T', bg: 'forest',
    warps: [
      { x: 0, y: 12, to: 'jacaranda', tx: 42, ty: 17, dir: 'left' }, { x: 0, y: 13, to: 'jacaranda', tx: 42, ty: 18, dir: 'left' },
      { x: 29, y: 4, to: 'fernvale', tx: 1, ty: 8, dir: 'right' }, { x: 29, y: 5, to: 'fernvale', tx: 1, ty: 9, dir: 'right' }
    ],
    items: [{ id: 'a', x: 16, y: 13, item: 'super', n: 1 }],
    scGate: { flag: 'scTreefern', tiles: [[25, 4], [25, 5]], far: 'right', farName: 'Fernvale', nearName: 'Jacaranda City' }
  });
  scSign('sc_treefern', 2, 11, 'TREEFERN TRACK\nEast: Fernvale\nWest: Jacaranda City');
  scSign('sc_treefern', 27, 3, 'TREEFERN TRACK\nEast: Fernvale\nWest: Jacaranda City');
  scCarve('jacaranda', [[42, 17, 43, 18]], 'h');
  scLink('jacaranda', [[43, 17], [43, 18]], 'sc_treefern', [[1, 12], [1, 13]], 'right');
  scSign('jacaranda', 41, 16, 'EAST: Treefern Track\nto Fernvale');
  scCarve('fernvale', [[0, 8, 4, 9]]);
  scLink('fernvale', [[0, 8], [0, 9]], 'sc_treefern', [[28, 4], [28, 5]], 'left');
  scSign('fernvale', 2, 7, 'WEST: Treefern Track\nto Jacaranda City');
}

// Outback Highway: west end at Opal Ridge, east end (and the latch) at Cinder Plains
{
  const g = trGrid(44, 14, 'R');
  trBox(g, 1, 1, 37, 12, '.');                       // open desert
  trBox(g, 0, 6, 43, 7, '=');                        // the highway, dead straight
  trBox(g, 8, 2, 10, 3, 'R'); trBox(g, 25, 10, 28, 11, 'R'); trBox(g, 32, 2, 34, 3, 'R');   // rocky outcrops
  trPut(g, [[5, 3], [14, 10], [22, 2], [30, 11], [36, 9]], 'o');
  trPut(g, [[40, 6], [40, 7]], '|');
  MAPS.sc_highway = scMap(g, {
    id: 'sc_highway', name: 'Outback Highway', theme: 'dry', border: 'R', bg: 'dry', music: 'desert',
    warps: [
      { x: 0, y: 6, to: 'opal', tx: 24, ty: 8, dir: 'left' }, { x: 0, y: 7, to: 'opal', tx: 24, ty: 9, dir: 'left' },
      { x: 43, y: 6, to: 'cinder', tx: 1, ty: 8, dir: 'right' }, { x: 43, y: 7, to: 'cinder', tx: 1, ty: 9, dir: 'right' }
    ],
    items: [{ id: 'a', x: 35, y: 11, item: 'super', n: 2 }],
    scGate: { flag: 'scHighway', tiles: [[40, 6], [40, 7]], far: 'right', farName: 'Cinder Plains', nearName: 'Opal Ridge' }
  });
  scSign('sc_highway', 2, 5, 'OUTBACK HIGHWAY\nEast: Cinder Plains\nWest: Opal Ridge');
  scSign('sc_highway', 41, 5, 'OUTBACK HIGHWAY\nEast: Cinder Plains\nWest: Opal Ridge');
  addCamp('sc_highway', 18, 3, [[17, 3], [19, 3]], [17, 2, 19, 4]);   // a roadside rest stop
  scCarve('opal', [[20, 8, 25, 9]], 'd');
  scLink('opal', [[25, 8], [25, 9]], 'sc_highway', [[1, 6], [1, 7]], 'right');
  scSign('opal', 23, 7, 'EAST: Outback Highway\nto Cinder Plains');
  scCarve('cinder', [[0, 8, 4, 9]]);
  scLink('cinder', [[0, 8], [0, 9]], 'sc_highway', [[42, 6], [42, 7]], 'left');
  scSign('cinder', 2, 7, 'WEST: Outback Highway\nto Opal Ridge');
}

// Inland Track: a horseshoe from Cinder Plains' east edge round to Harbour Heights' east edge,
// with the latch at the Harbour Heights end
{
  const g = trGrid(24, 26, 'T');
  trBox(g, 2, 7, 15, 17, '.'); trBox(g, 16, 11, 17, 12, '.');   // a clearing inside the bend
  trBox(g, 20, 6, 22, 18, '.');                                  // a strip along the east side
  trBox(g, 0, 3, 19, 4, '='); trBox(g, 18, 3, 19, 22, '='); trBox(g, 0, 21, 19, 22, '=');
  trPut(g, [[10, 10], [6, 14], [12, 8]], 'T');
  trPut(g, [[5, 9], [12, 15], [21, 10]], 'o');
  trPut(g, [[8, 12], [21, 16], [4, 16]], '*');
  trPut(g, [[4, 21], [4, 22]], '|');
  MAPS.sc_inland = scMap(g, {
    id: 'sc_inland', name: 'Inland Track', theme: 'coast', border: 'T',
    warps: [
      { x: 0, y: 3, to: 'cinder', tx: 22, ty: 15, dir: 'left' }, { x: 0, y: 4, to: 'cinder', tx: 22, ty: 16, dir: 'left' },
      { x: 0, y: 21, to: 'harbour', tx: 22, ty: 8, dir: 'left' }, { x: 0, y: 22, to: 'harbour', tx: 22, ty: 9, dir: 'left' }
    ],
    items: [{ id: 'a', x: 21, y: 17, item: 'charm', n: 3 }],
    scGate: { flag: 'scInland', tiles: [[4, 21], [4, 22]], far: 'left', farName: 'Harbour Heights', nearName: 'Cinder Plains' }
  });
  scSign('sc_inland', 2, 2, 'INLAND TRACK\nNorth arm: Cinder Plains\nSouth arm: Harbour Heights');
  scSign('sc_inland', 2, 20, 'INLAND TRACK\nNorth arm: Cinder Plains\nSouth arm: Harbour Heights');
  scCarve('cinder', [[19, 15, 23, 16]]);
  scLink('cinder', [[23, 15], [23, 16]], 'sc_inland', [[1, 3], [1, 4]], 'right');
  scSign('cinder', 21, 14, 'EAST: Inland Track\nto Harbour Heights');
  scCarve('harbour', [[19, 8, 23, 9]]);
  scLink('harbour', [[23, 8], [23, 9]], 'sc_inland', [[1, 21], [1, 22]], 'right');
  scSign('harbour', 21, 7, 'EAST: Inland Track\nto Cinder Plains');
}

/* --- the region map ------------------------------------------------------------------------ */
for (const [after, place, roads] of [
  ['Coral Cove', { at: [66, 134], name: 'Southern Coast Track', maps: ['sc_coast'], blurb: 'A coast walk from Coral Cove back to Wattle Creek. Its gate opens from the Coral Cove end.' },
    [['wattle', [66, 134]], [[66, 134], 'coral']]],
  ['Wildflower Flat', { at: [52, 108], name: 'Paddock Track', maps: ['sc_paddock'], blurb: 'Old paddocks between Billabong Bend and Wildflower Flat. Its gate opens from the Wildflower Flat end.' },
    [['billabong', [52, 108]], [[52, 108], 'wildflower']]],
  ['Thunderhead', { at: [104, 60], name: 'Stony Creek Track', maps: ['sc_stony'], blurb: 'A creek track from Gibber Springs up to Thunderhead. Its gate opens from the Thunderhead end.' },
    [['gibbersprings', [104, 60]], [[104, 60], 'thunder']]],
  ['Fernvale', { at: [136, 50], name: 'Treefern Track', maps: ['sc_treefern'], blurb: 'Tree ferns between Jacaranda City and Fernvale. Its gate opens from the Fernvale end.' },
    [['jacaranda', [136, 50]], [[136, 50], 'fernvale']]],
  ['Cinder Plains', { at: [130, 92], name: 'Outback Highway', maps: ['sc_highway'], blurb: 'Dead straight across the desert, from Opal Ridge to Cinder Plains. Its gate opens from the Cinder Plains end.' },
    [['opal', [118, 92]], [[118, 92], [150, 92]], [[150, 92], [196, 72]], [[196, 72], 'cinder']]],
  ['Harbour Heights', { at: [206, 86], name: 'Inland Track', maps: ['sc_inland'], blurb: 'The back road from Cinder Plains down to Harbour Heights. Its gate opens from the Harbour Heights end.' },
    [['cinder', [206, 86]], [[206, 86], 'harbour']]]
]) {
  const i = REACH_PLACES.findIndex(p => p.name === after);
  REACH_PLACES.splice(i < 0 ? REACH_PLACES.length : i + 1, 0, place);
  REACH_ROADS.push(...roads);
}

