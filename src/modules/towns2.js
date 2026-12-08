'use strict';
/* =========================================================
   TOWNS 2: the Platinum-style expansion, phase B (v81)
   New tiles and buildings for the early Reach, helpers that splice new maps into
   an existing link, and Wildflower Flat: a honey-farm town on the coast road
   between Saltbush Trail and Windmill Rise (our Floaroma).
   Story: the Snare Gang have taken over the bore pump station on Windmill Rise
   and locked Hollis the honey farmer inside. Two grunts are pinching honey in
   the farm's meadow; beat them for the Pump Station Key (routes2.js has the
   pump station and Admin Raven).
   Tiles:  i bee box   { banksia shrub   } burnt ground (walkable)
           ; dingo fence   @ bore pump engine (indoors)
   ========================================================= */

/* --- looks ------------------------------------------------------------------- */
Object.assign(LOOKS, {
  // Admin Raven: long black hair, a black coat and a blue-black scarf with a sheen like a raven's wing
  raven: { skin: '#e8c0a0', hair: '#14141c', shirt: '#1c1c26', pants: '#121218', shoes: '#2a3a6a', scarf: '#3a4a8a', long: true },
  // a beekeeper in white overalls and a veiled hat
  beekeeper: { skin: '#e0a880', hair: '#8a6a4a', shirt: '#f2efe4', pants: '#e4dfcc', shoes: '#5a4a3a', hat: '#ece6d0', band: '#7a7a6a' }
});

/* --- tiles ------------------------------------------------------------------- */
Object.assign(TILE, { i: {}, '{': {}, '}': { walk: 1 }, ';': {}, '@': {} });
const TOWN2_DRAW = {
  // a bee box: two stacked boxes on a stand, a tin lid, and bees about
  i: ['.', R => {
    R(2, 14, 12, 2, 'rgba(0,0,0,0.22)');
    R(3, 12, 2, 3, '#6a4a2a'); R(11, 12, 2, 3, '#6a4a2a');
    R(2, 9, 12, 4, '#e8e2d0'); R(2, 9, 12, 1, '#fbf8ee'); R(2, 12, 12, 1, '#b8b098');
    R(2, 5, 12, 4, '#f2d890'); R(2, 5, 12, 1, '#fff2c0'); R(2, 8, 12, 1, '#c8a860');
    R(1, 3, 14, 2, '#c8c2b0'); R(1, 3, 14, 1, '#e8e4d8'); R(6, 11, 4, 1, '#3a2a1a');
    for (const [x, y] of [[13, 1], [4, 0], [0, 6], [15, 9]]) { R(x, y, 1, 1, '#2a2a1a'); R(x + (x > 8 ? -1 : 1), y, 1, 1, '#f0c030'); }
  }],
  // a banksia: a stiff, saw-leaved shrub with upright golden flower spikes and old grey cones
  '{': ['.', R => {
    R(1, 13, 14, 2, 'rgba(0,0,0,0.22)');
    R(1, 5, 14, 9, '#466838'); R(2, 3, 12, 3, '#466838');
    R(3, 4, 4, 3, '#6a8c4a'); R(9, 6, 5, 3, '#6a8c4a'); R(2, 9, 5, 3, '#587a40'); R(9, 10, 4, 3, '#587a40');
    for (const [x, y] of [[1, 7], [14, 8], [6, 13], [1, 11], [14, 4], [9, 13]]) R(x, y, 1, 1, '#2e4a24');
    R(4, 1, 2, 6, '#e09a2a'); R(4, 1, 1, 6, '#f8d060'); R(4, 0, 2, 1, '#c88020');
    R(10, 3, 2, 6, '#d88a28'); R(10, 3, 1, 6, '#f0c050');
    R(7, 7, 2, 4, '#8a8274'); R(7, 7, 1, 4, '#aaa294'); R(8, 8, 1, 1, '#5a5448'); R(8, 10, 1, 1, '#5a5448');
  }],
  // ground after a cool burn: charcoal and ash, with green shoots already coming up
  '}': [null, R => {
    R(0, 0, 16, 16, '#4c4238'); R(2, 3, 3, 2, '#3a322c'); R(10, 9, 4, 2, '#3a322c'); R(6, 12, 3, 1, '#5c5248'); R(12, 4, 2, 1, '#5c5248');
    for (const [x, y] of [[12, 2], [4, 8], [9, 14], [1, 13], [14, 12]]) R(x, y, 1, 1, '#9a948a');
    R(8, 6, 4, 1, '#1e1a16'); R(2, 10, 3, 1, '#1e1a16');
    for (const [x, y] of [[5, 5], [11, 12], [2, 1], [13, 7]]) { R(x, y, 1, 2, '#5aa042'); R(x, y - 1, 1, 1, '#9ad070'); }
  }],
  // the dingo fence: tall wire netting between timber posts, a barbed top wire
  ';': ['.', R => {
    R(0, 13, 16, 2, 'rgba(0,0,0,0.18)');
    for (let y = 3; y < 13; y += 2) for (let x = (y >> 1) & 1; x < 16; x += 2) R(x, y, 1, 1, '#c0c0b8');
    R(0, 2, 16, 1, '#d4d4cc'); R(0, 13, 16, 1, '#a8a8a0'); R(4, 1, 1, 3, '#8a8a84'); R(10, 1, 1, 3, '#8a8a84');
    R(6, 1, 2, 13, '#6a4a2a'); R(6, 1, 2, 1, '#8e6a40'); R(7, 2, 1, 11, '#7e5a34');
  }],
  // the bore pump: a green engine with a flywheel and a pressure gauge
  '@': [':', R => {
    R(1, 13, 14, 2, 'rgba(0,0,0,0.3)');
    R(2, 6, 9, 8, '#3a6a4a'); R(2, 6, 9, 1, '#5a8a6a'); R(2, 13, 9, 1, '#24442e');
    R(4, 3, 5, 3, '#4a7a5a'); R(4, 3, 5, 1, '#6a9a7a'); R(6, 0, 2, 3, '#8a8a92'); R(6, 0, 1, 3, '#b0b0b8');
    R(11, 4, 4, 10, '#2a2a30'); R(12, 5, 2, 8, '#5a5a66'); R(12, 8, 2, 2, '#c8c8d0');
    R(4, 8, 3, 3, '#e8e8e0'); R(5, 9, 1, 1, '#c83a3a'); R(8, 9, 2, 1, '#d8c040');
  }]
};
const _town2TileImg = tileImg;
tileImg = function (ch, theme, frame = 0, variant = 0) {
  const d = TOWN2_DRAW[ch];
  if (!d) return _town2TileImg(ch, theme, frame, variant);
  const key = 'town2' + ch + theme + (variant & 3);
  if (TILE_CACHE[key]) return TILE_CACHE[key];
  const c = mkCanvas(16, 16), g = c.getContext('2d');
  if (d[0]) g.drawImage(_town2TileImg(d[0], theme, 0, variant & 3), 0, 0);
  d[1]((x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); });
  return TILE_CACHE[key] = c;
};

/* --- buildings: windpumps and the bore pump station ------------------------- */
Object.assign(BUILDINGS, {
  windmill: { w: 3, h: 4, doors: [] },
  pump: { w: 5, h: 4, doors: [2] }
});
const TOWN2_BUILD = {
  // a windpump: a steel lattice tower, a wheel of curved blades, a red tail vane and a tank at its foot
  windmill(R, g) {
    g.strokeStyle = '#7a7e86'; g.lineWidth = 2;
    for (const [x0, x1] of [[7, 14], [25, 18]]) { g.beginPath(); g.moveTo(x0, 63); g.lineTo(x1, 20); g.stroke(); }
    g.strokeStyle = '#9a9ea6'; g.lineWidth = 1;
    const xl = t => 7 + 7 * t, xr = t => 25 - 7 * t;
    for (let y = 58; y > 28; y -= 9) {
      const t0 = (63 - y) / 43, t1 = (63 - (y - 9)) / 43;
      g.beginPath(); g.moveTo(xl(t0), y); g.lineTo(xr(t1), y - 9); g.moveTo(xr(t0), y); g.lineTo(xl(t1), y - 9); g.stroke();
      R(Math.round(xl(t0)), y, Math.round(xr(t0) - xl(t0)), 1, '#8a8e96');
    }
    R(11, 19, 12, 2, '#5a5e66'); R(16, 21, 1, 42, '#c8ccd2');
    const cx = 16, cy = 11;
    g.strokeStyle = '#e4e6ea'; g.lineWidth = 2;
    for (let i = 0; i < 16; i++) {
      const a = i * Math.PI / 8;
      g.beginPath(); g.moveTo(cx + Math.cos(a) * 4, cy + Math.sin(a) * 4); g.lineTo(cx + Math.cos(a + 0.2) * 11, cy + Math.sin(a + 0.2) * 11); g.stroke();
    }
    g.strokeStyle = '#8a8e96'; g.lineWidth = 1;
    g.beginPath(); g.arc(cx, cy, 11, 0, 7); g.stroke(); g.beginPath(); g.arc(cx, cy, 6, 0, 7); g.stroke();
    R(14, 9, 4, 4, '#4a4e56'); R(15, 10, 1, 1, '#c8ccd2');
    R(18, 10, 18, 2, '#6a6e76'); R(35, 4, 10, 12, '#c83a32'); R(35, 4, 10, 2, '#e05a4a'); R(36, 9, 8, 2, '#f2f0ea');
    R(30, 42, 16, 21, '#aeb4ba'); for (let x = 31; x < 46; x += 3) R(x, 43, 1, 20, '#949aa2');
    R(29, 40, 18, 3, '#cfd4d8'); R(30, 62, 16, 1, '#7a8088');
  },
  // the bore pump station: a corrugated-iron shed under a red-oxide roof, a tank on a stand beside it
  pump(R) {
    R(67, 38, 2, 24, '#6a4a2a'); R(77, 38, 2, 24, '#6a4a2a'); R(66, 36, 14, 3, '#7a5a34');
    R(66, 12, 14, 24, '#b4bac0'); for (let x = 67; x < 80; x += 3) R(x, 13, 1, 23, '#969ca4');
    R(65, 10, 16, 3, '#d4d8dc'); R(66, 35, 14, 1, '#7a8088');
    R(2, 24, 62, 38, '#a8aeb4'); for (let x = 3; x < 64; x += 3) R(x, 24, 1, 38, '#8e949c'); R(2, 24, 1, 38, '#c6ccd2');
    R(0, 14, 66, 11, '#8a4232'); for (let x = 1; x < 66; x += 3) R(x, 14, 1, 11, '#6e3428');
    R(0, 14, 66, 2, '#aa5a46'); R(0, 24, 66, 2, '#5a2a20');
    R(50, 2, 4, 12, '#4a4e56'); R(49, 1, 6, 2, '#5a5e66');
    R(60, 30, 7, 3, '#7a7e86'); R(60, 30, 7, 1, '#a8acb4');
    R(8, 34, 14, 10, '#3a4450'); R(9, 35, 12, 8, '#8ab4d0'); R(10, 36, 4, 2, '#d0e8f4');
    R(8, 27, 22, 5, '#f2ecd8'); R(10, 28, 14, 1, '#3a3a3a'); R(10, 30, 9, 1, '#c83a32');
    R(34, 40, 12, 22, '#4a3a2a'); R(35, 41, 10, 21, '#6e5a40'); R(35, 50, 10, 1, '#4a3a2a'); R(43, 51, 2, 2, '#d8c040');
    R(2, 61, 62, 1, '#6a7078');
  }
};
const _town2BuildingImg = buildingImg;
buildingImg = function (type, roof, emblem) {
  if (!TOWN2_BUILD[type]) return _town2BuildingImg(type, roof, emblem);
  const key = type + (roof || '') + (emblem || '');
  if (BUILD_CACHE[key]) return BUILD_CACHE[key];
  const bd = BUILDINGS[type], c = mkCanvas(bd.w * 16, bd.h * 16), g = c.getContext('2d');
  TOWN2_BUILD[type]((x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); }, g);
  return BUILD_CACHE[key] = pixelize(c, null, true);
};

/* --- linking new maps in ------------------------------------------------------ */
// An end of a map: the edge tiles you step on to leave (warp), where you stand when you
// arrive from that side (arrive) and which way you face then (dir).
// joinEdges makes a two-way link between two such ends.
function joinEdges(A, B) {
  A.warp.forEach(([x, y], i) => { const [tx, ty] = B.arrive[Math.min(i, B.arrive.length - 1)]; MAPS[A.id].warps.push({ x, y, to: B.id, tx, ty, dir: B.dir }); });
  B.warp.forEach(([x, y], i) => { const [tx, ty] = A.arrive[Math.min(i, A.arrive.length - 1)]; MAPS[B.id].warps.push({ x, y, to: A.id, tx, ty, dir: A.dir }); });
}
// splice a chain of new maps into the link between A and B; each map gives its end a (towards A) and b (towards B)
function spliceChain(A, B, chain) {
  const WA = MAPS[A].warps.filter(w => w.to === B), WB = MAPS[B].warps.filter(w => w.to === A);
  if (!WA.length || !WB.length) throw new Error('spliceChain: no link ' + A + ' -> ' + B);
  const intoA = WB.map(w => [w.tx, w.ty, w.dir]), intoB = WA.map(w => [w.tx, w.ty, w.dir]);
  const first = chain[0], last = chain[chain.length - 1];
  first.a.warp.forEach(([x, y], i) => { const [tx, ty, dir] = intoA[Math.min(i, intoA.length - 1)]; MAPS[first.id].warps.push({ x, y, to: A, tx, ty, dir }); });
  last.b.warp.forEach(([x, y], i) => { const [tx, ty, dir] = intoB[Math.min(i, intoB.length - 1)]; MAPS[last.id].warps.push({ x, y, to: B, tx, ty, dir }); });
  WA.forEach((w, i) => { const [tx, ty] = first.a.arrive[Math.min(i, first.a.arrive.length - 1)]; Object.assign(w, { to: first.id, tx, ty, dir: first.a.dir }); });
  WB.forEach((w, i) => { const [tx, ty] = last.b.arrive[Math.min(i, last.b.arrive.length - 1)]; Object.assign(w, { to: last.id, tx, ty, dir: last.b.dir }); });
  for (let k = 0; k + 1 < chain.length; k++) joinEdges(Object.assign({ id: chain[k].id }, chain[k].b), Object.assign({ id: chain[k + 1].id }, chain[k + 1].a));
}

/* --- Wildflower Flat: trainers and story ---------------------------------------- */
TRAINERS.wfGrunt1 = { cls: 'Snare Gang', name: 'Grunt', look: 'grunt', money: 40, team: [['stickle', 13], ['toxoad', 13]], win: 'Grunt: Stung!' };
TRAINERS.wfGrunt2 = { cls: 'Snare Gang', name: 'Grunt', look: 'grunt', money: 44, team: [['hisslet', 14], ['vanelet', 14]], win: 'Grunt: Ow, ow, OW! Stung again!' };
async function wfMeadow() {
  const a = World.ent('wfgA'), b = World.ent('wfgB');
  if (!a) return;
  if (!G.flags.wfG1) {
    await emote(a); await approach(a);
    await say('Grunt: Oi! This meadow is closed. Snare Gang business. We\'re, uh... collecting honey.');
    if (!await beatBattle('wfGrunt1', [])) return;
    G.flags.wfG1 = true;
    await say('Grunt: Argh! Mate, a little help over here!');
  }
  if (b) { await emote(b); await approach(b); }
  await say('Grunt: Can\'t you handle one kid? Fine. Watch how it\'s done.');
  if (!await beatBattle('wfGrunt2', [])) return;
  await say('Grunt: The honey was for Admin Raven! Raven\'s going to skin us both...');
  await say('Grunt: Here, take the stupid key! We\'re out of here!');
  G.flags.pumpKey = true; await Sound.jingle('j_item');
  await say('{P} got the Pump Station Key!');
  sfx('run'); await vanish('wfgA', 'wfgB');
  await say('The grunts ran off east, towards the windmills on Windmill Rise.');
}
async function hollisTalk() {
  if (!G.flags.giftHollis) {
    await say('Hollis: There\'s the ranger who sorted out the Snare Gang! June, put the kettle on!');
    await say('Hollis: The bore is ticking over nicely again. The lagoon back at Billabong Bend should fill up with the next rain.');
    await gift('damper', 3, 'Hollis: Take some damper for the road. Best with our honey on it. {P} received 3 Dampers!');
    await gift('tea', 2, 'Hollis: And a couple of Billy Teas. {P} received 2 Billy Teas!');
    G.flags.giftHollis = true;
  } else await say('Hollis: Bees fly up to five kilometres for a good patch of flowers. That\'s some commute, eh?');
}

/* --- Wildflower Flat ------------------------------------------------------------- */
{
  const g = trGrid(30, 22, 'T');
  trBox(g, 2, 1, 27, 20, '.');
  trBox(g, 0, 10, 29, 11, '=');                                  // the coast road through town
  trPut(g, [[4, 9], [5, 9], [12, 9], [20, 9]], '=');              // paths up to the doors
  trPut(g, [[3, 2], [4, 1], [8, 2], [9, 3], [16, 1], [17, 3], [22, 2], [23, 4], [13, 2], [6, 1]], '*');
  trPut(g, [[2, 1], [15, 2], [27, 1], [8, 6], [16, 7]], 'T');
  trBox(g, 24, 2, 27, 8, '*'); trPut(g, [[24, 3], [26, 3], [24, 6], [26, 6]], 'i');   // the bee yard
  // Hollis Honey Farm's meadow, fenced, with a gate in the north side
  trBox(g, 14, 13, 27, 20, 'f'); trBox(g, 15, 14, 26, 19, '*'); trBox(g, 20, 13, 21, 19, '.');
  trPut(g, [[16, 15], [16, 18], [25, 15], [25, 18], [18, 19], [23, 14]], 'i');
  // a pond in the south-west, ringed with flowers
  trBox(g, 4, 14, 9, 17, '~'); trPut(g, [[4, 14], [9, 14], [4, 17], [9, 17]], '.');
  trPut(g, [[3, 13], [6, 13], [10, 15], [3, 18], [7, 18], [11, 18], [11, 13]], '*');
  trPut(g, [[2, 20], [12, 20], [2, 13], [12, 16]], 'T');
  trPut(g, [[8, 12], [19, 12]], 'S');
  const hives = [[24, 3], [26, 3], [24, 6], [26, 6], [16, 15], [16, 18], [25, 15], [25, 18], [18, 19], [23, 14]];
  MAPS.wildflower = trailMap(g, {
    id: 'wildflower', name: 'Wildflower Flat', music: 'town', theme: 'lush', bg: 'grass', border: 'T',
    buildings: [
      { type: 'station', x: 2, y: 4, to: ['stationWF', 5, 7] },
      { type: 'house', x: 10, y: 5, roof: '#c86a8a', to: ['wfhouse', 4, 5] },
      { type: 'house', x: 18, y: 5, roof: '#e0b030', to: ['wffarm', 4, 5] }
    ],
    signs: {
      '8,12': 'WILDFLOWER FLAT\nThe sweetest honey in the Reach.',
      '19,12': 'HOLLIS HONEY FARM\nMeadow and hives. Please shut the gate!'
    },
    interact: Object.fromEntries(hives.map(([x, y]) => [x + ',' + y, () => say('A bee box, humming away. "HOLLIS HONEY" is stencilled on the side.')])),
    npcs: [
      { id: 'clover', x: 23, y: 12, dir: 'left', look: 'girl', text: () => G.flags.pumpFree
        ? ['Clover: Pa\'s home! He says you beat a real Snare Gang Admin. You\'re the best ranger ever!']
        : G.flags.pumpKey
          ? ['Clover: You got the key to the pump station? Please find Pa! It\'s just east of town, up on Windmill Rise.']
          : ['Clover: Pa went up to the pump station on Windmill Rise yesterday. The bore keeps running dry, and he wanted to know why.', 'Clover: He hasn\'t come home. And now there are Snare Gang creeps in our meadow, pinching honey!'] },
      { id: 'wfman', x: 11, y: 2, dir: 'down', look: 'man', wander: true, text: ['Every season the honey tastes a bit different. It all depends on which wildflowers are out.'] },
      { id: 'wfkid', x: 6, y: 19, dir: 'up', look: 'kid', wander: true, text: ['My teacher says the bore water under the flat fell as rain before there were any people in the Reach. That\'s old!'] },
      { id: 'wfgA', x: 18, y: 16, dir: 'right', look: 'grunt', cond: () => !G.flags.pumpKey, text: ['Grunt: Buzz off, kid. We\'re busy.'] },
      { id: 'wfgB', x: 23, y: 17, dir: 'left', look: 'grunt', cond: () => !G.flags.pumpKey, text: ['Grunt: These bees keep stinging me!'] }
    ],
    triggers: [{ x: 20, y: 14, w: 2, h: 1, cond: () => !G.flags.pumpKey, run: () => wfMeadow() }]
  });
  MAPS.stationWF = stationMap('wildflower', 4, 9, LATE_STOCK, { look: 'botanist', text: ['Bond Charms work best on a Wildling that\'s worn out. Weaken it first, then throw!'] });
  MAPS.wfhouse = houseMap('wildflower', 12, 9, { id: 'wfgran', look: 'oldlady', talk: giftTalk('giftWF',
    'Gran Ivy: A ranger! Here, take some of my Swift Charms. My knees are too old to chase Wildlings these days.', 'swift', 2,
    'Gran Ivy: Bees always find their way home. So will you, love.') });
  MAPS.wffarm = houseMap('wildflower', 20, 9, { id: 'june', look: 'jillaroo', text: () => G.flags.pumpFree
    ? ['June: You brought Hollis home safe. You\'re welcome at our table any time, ranger.']
    : ['June: Hollis went up to check the bore pump and never came back.', 'June: I\'d go myself, but someone has to look after the hives. Please, if you\'re heading east...'] });
  MAPS.wffarm.npcs.push({ id: 'hollis', x: 2, y: 3, dir: 'right', look: 'beekeeper', cond: () => G.flags.pumpFree, talk: () => hollisTalk() });
}

