'use strict';
/* =========================================================
   WILDBOUND — townlife.js
   Makes the towns more than a square with a Lodge, a Station and two houses. Each town gets a
   shape and a district of its own, with new houses (and people in them), landmarks and props:
     Wattle Creek      the creek itself: a footbridge, a park with a barbecue, a community garden
     Billabong Bend    a camping ground with a windpump, picnic tables by the billabong
     Galah Heights     a windpump and tank, a market garden, a drover's house
     Coral Cove        grows east: a surf club, palms, a second jetty with boats
     Opal Ridge        grows south: the noodling field, mullock heaps, mine shafts, a dugout
     Thunderhead       grows south: the Monsoon Markets, palms, rain tanks
     Fernvale          grows south: Canopy Creek and its boardwalk, a herbalist
     Mangrove Hollow   grows east and south: a tidal inlet, a jetty, channels, a fisher's hut
     Cinder Plains     grows south: the fire brigade, a forge, burnt gums sprouting again
     Harbour Heights   grows south: the docks, a fish market, a dockmaster
     Jacaranda City    much bigger: East Jacaranda over the river (university, night market,
                       terraces) and the southern suburbs (school, pool, oval, houses)
   Loaded after every file that changes a town, so it works on each town's finished map. Towns
   only ever grow at an edge (tlInsert), and everything at or past that edge moves with it: the
   town's own warps, people, signs and triggers, and every warp, door and interior exit in other
   maps that leads there. So nothing that points into a town by its coordinates goes stale.
   ========================================================= */

/* --- new props ---------------------------------------------------------------------------- */
// 'α' market stall  'β' rainwater tank  'γ' veggie bed  'δ' picnic table  'ε' moored boat
// 'η' palm  'κ' brick barbecue  'μ' mullock heap  'ν' mine shaft windlass
Object.assign(TILE, { 'α': {}, 'β': {}, 'γ': {}, 'δ': {}, 'ε': {}, 'η': {}, 'κ': {}, 'μ': {}, 'ν': {} });
Object.assign(TOWN2_DRAW, {
  // a striped market awning on two posts over a timber counter of fruit
  'α': ['.', R => {
    R(1, 6, 1, 10, '#6a4a2a'); R(14, 6, 1, 10, '#6a4a2a');
    for (let i = 0; i < 4; i++) R(i * 4, 1, 4, 5, i % 2 ? '#f4f0e4' : '#d84a3a');
    R(0, 6, 16, 1, '#a83a2a'); R(1, 11, 14, 4, '#a8784a'); R(1, 11, 14, 1, '#c8986a'); R(1, 15, 14, 1, '#6a4a2a');
    R(3, 9, 2, 2, '#f0a020'); R(6, 9, 2, 2, '#5ab040'); R(9, 9, 2, 2, '#e84a3a'); R(12, 9, 2, 2, '#f8d040');
  }],
  // a corrugated rainwater tank with a brass tap
  'β': ['.', R => {
    R(2, 15, 12, 1, 'rgba(0,0,0,0.25)'); R(2, 3, 12, 12, '#9aa8a0');
    for (let y = 4; y < 15; y += 2) R(2, y, 12, 1, '#84928a');
    R(2, 2, 12, 2, '#b8c4bc'); R(4, 1, 8, 1, '#c8d4cc'); R(3, 3, 1, 11, '#c0ccc4'); R(12, 12, 3, 1, '#c89a3a'); R(14, 13, 1, 1, '#c89a3a');
  }],
  // a raised veggie bed: a timber frame, dark soil and rows of greens with a ripe tomato or two
  'γ': ['.', R => {
    R(1, 3, 14, 12, '#8a5a2a'); R(2, 4, 12, 10, '#4e3420');
    for (const y of [5, 8, 11]) for (const x of [3, 6, 9, 12]) { R(x, y, 2, 2, '#4aa040'); R(x, y, 1, 1, '#7ad060'); }
    R(7, 9, 1, 1, '#e84a3a'); R(10, 6, 1, 1, '#e84a3a'); R(1, 14, 14, 1, '#6a4420');
  }],
  // a timber picnic table with bench seats
  'δ': ['.', R => {
    R(1, 2, 14, 2, '#8a5a34'); R(1, 5, 14, 5, '#a8784a'); R(1, 5, 14, 1, '#c8986a');
    R(2, 10, 1, 4, '#6a4a2a'); R(13, 10, 1, 4, '#6a4a2a'); R(1, 12, 14, 2, '#8a5a34'); R(1, 14, 14, 1, 'rgba(0,0,0,0.2)');
  }],
  // a little white boat on its mooring
  'ε': ['~', R => {
    R(2, 12, 12, 1, 'rgba(0,30,60,0.3)'); R(2, 7, 11, 5, '#f4f0e4'); R(13, 8, 2, 3, '#f4f0e4'); R(3, 11, 10, 1, '#c8c0b0');
    R(2, 9, 12, 1, '#3a7ac8'); R(5, 4, 5, 3, '#e8e0d0'); R(6, 5, 3, 1, '#6ab0d8'); R(7, 1, 1, 3, '#8a6a44');
  }],
  // a coconut palm
  'η': ['.', R => {
    R(5, 15, 6, 1, 'rgba(0,0,0,0.2)'); R(7, 7, 2, 9, '#8a6a44'); for (let y = 8; y < 16; y += 2) R(7, y, 2, 1, '#6a4e30');
    R(1, 6, 3, 2, '#2a7a2a'); R(12, 6, 3, 2, '#2a7a2a'); R(2, 4, 6, 2, '#3a9a3a'); R(8, 4, 6, 2, '#3a9a3a');
    R(4, 2, 8, 2, '#4ab04a'); R(6, 1, 4, 1, '#6ad06a'); R(7, 6, 2, 2, '#6a4a2a'); R(9, 6, 1, 1, '#8a6a3a');
  }],
  // a brick barbecue with a hotplate, two snags sizzling and a wisp of smoke
  'κ': ['.', R => {
    R(2, 15, 12, 1, 'rgba(0,0,0,0.25)'); R(2, 6, 12, 9, '#a8483a'); R(2, 9, 12, 1, '#7a3028'); R(2, 12, 12, 1, '#7a3028');
    R(6, 6, 1, 3, '#7a3028'); R(10, 9, 1, 3, '#7a3028'); R(5, 12, 1, 3, '#7a3028'); R(2, 4, 12, 2, '#3a3a3a'); R(3, 3, 10, 1, '#5a5a5a');
    R(4, 3, 3, 1, '#c86a3a'); R(9, 3, 3, 1, '#c86a3a'); R(11, 0, 2, 2, '#d8d8d8'); R(10, 1, 1, 1, '#e8e8e8');
  }],
  // a pale heap of mine spoil, opal country's mullock
  'μ': ['.', R => {
    R(1, 14, 14, 1, 'rgba(0,0,0,0.2)'); R(2, 11, 12, 3, '#d8ccb4'); R(4, 8, 8, 3, '#e4dac4'); R(6, 5, 4, 3, '#eee6d4');
    R(7, 4, 2, 1, '#f4eee0'); R(3, 12, 2, 1, '#b8a888'); R(10, 9, 2, 1, '#c4b498'); R(8, 12, 1, 1, '#5ac8d8');
  }],
  // a timber windlass over an open mine shaft
  'ν': ['.', R => {
    R(3, 9, 10, 6, '#3a2a20'); R(4, 10, 8, 4, '#1a120c'); R(2, 3, 2, 12, '#8a6a44'); R(12, 3, 2, 12, '#8a6a44');
    R(2, 4, 12, 2, '#a8845a'); R(6, 5, 4, 2, '#6a4a2a'); R(7, 7, 1, 5, '#c8b890');
  }]
});

/* --- tools ------------------------------------------------------------------------------- */
// insert n rows (axis 'y') or columns ('x') at index `at`; the new strip copies the row/column it
// pushes along. Everything at or past `at` moves, in this map and in every map that leads into it.
// A warp that lands just inside a gate on that edge (at - 1) moves with the gate too.
function tlInsert(id, axis, at, n) {
  const M = MAPS[id], isY = axis === 'y';
  if (isY) { const rows = M.rows.slice(); rows.splice(at, 0, ...Array(n).fill(M.rows[at])); M.rows = rows; }
  else M.rows = M.rows.map(r => r.slice(0, at) + r[at].repeat(n) + r.slice(at));
  const k = isY ? 'y' : 'x', o = isY ? 'x' : 'y';
  const gates = (M.warps || []).filter(w => w[k] >= at).map(w => w[o]);
  for (const L of ['warps', 'npcs', 'items', 'buildings', 'triggers']) for (const e of M[L] || []) if (e[k] >= at) e[k] += n;
  for (const L of ['signs', 'interact']) if (M[L]) {
    const out = {};
    for (const [key, v] of Object.entries(M[L])) { const c = key.split(',').map(Number); if (c[isY ? 1 : 0] >= at) c[isY ? 1 : 0] += n; out[c.join(',')] = v; }
    M[L] = out;
  }
  const tk = 't' + k, to = 't' + o, bi = isY ? 2 : 1, bo = isY ? 1 : 2;
  for (const D of Object.values(MAPS)) {
    if (D === M) continue;
    for (const w of D.warps || []) if (w.to === id && (w[tk] >= at || (w[tk] === at - 1 && gates.includes(w[to])))) w[tk] += n;
    for (const b of D.buildings || []) if (b.to && b.to[0] === id && (b.to[bi] >= at || (b.to[bi] === at - 1 && gates.includes(b.to[bo])))) b.to[bi] += n;
  }
}
// paint a map: fill(x, y, w, h, ch), put(ch, [[x, y], ...]), row(x, y, 'string', spaces skipped)
function tlEdit(id, fn) {
  const M = MAPS[id], g = M.rows.map(r => [...r]);
  const fill = (x, y, w, h, c) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) g[j][i] = c; };
  const put = (c, pts) => { for (const [x, y] of pts) g[y][x] = c; };
  const row = (x, y, s) => [...s].forEach((c, i) => { if (c !== ' ') g[y][x + i] = c; });
  fn({ fill, put, row, g });
  M.rows = g.map(r => r.join(''));
}
function tlSign(id, x, y, text) {
  const M = MAPS[id]; M.rows[y] = [...M.rows[y]].map((c, i) => i === x ? 'S' : c).join('');
  (M.signs = M.signs || {})[x + ',' + y] = text;
}
function tlNpc(id, ...list) { const M = MAPS[id]; M.npcs = (M.npcs || []).concat(list); }
// a house (or other building with a door) whose inside is a little house with one person in it
function tlHouse(town, mapId, x, y, roof, npc, opts = {}) {
  const type = opts.type || 'house', bd = BUILDINGS[type];
  MAPS[town].buildings.push({ type, x, y, roof, to: [mapId, 4, 5] });
  MAPS[mapId] = Object.assign(houseMap(town, x + bd.doors[0], y + bd.h, Object.assign({ id: mapId + 'n' }, npc)), opts.name ? { name: opts.name } : {});
}
function tlProp(town, type, x, y, roof) { MAPS[town].buildings.push({ type, x, y, roof }); }

/* =========================================================
   THE FIRST TOWNS
   ========================================================= */
// Wattle Creek: the creek the town is named for, a footbridge, and a park on the far bank
tlInsert('wattle', 'y', 17, 8);
tlEdit('wattle', ({ fill, put }) => {
  fill(2, 17, 18, 8, '.');
  fill(2, 17, 10, 2, '~'); fill(14, 17, 6, 2, '~'); fill(12, 17, 2, 2, 'y');
  fill(12, 19, 2, 1, '=');
  put('γ', [[3, 20], [5, 20], [3, 22], [5, 22]]);
  put('δ', [[15, 21], [18, 21]]); put('κ', [[16, 23]]);
  put('T', [[2, 24], [19, 24], [14, 24], [2, 19], [19, 19]]); put('*', [[8, 19], [11, 24], [17, 19], [6, 24]]);
});
tlSign('wattle', 14, 19, 'WATTLE CREEK PARK\nFree barbecue. Please clean the hotplate.');
tlHouse('wattle', 'wcH3', 7, 20, '#c86a4a', { look: 'man', talk: giftTalk('giftWC3', 'Neighbour: Off on your big ranger trip? Take a few of these. Mum\'s orders. Well, my mum\'s.', 'tonic', 3, 'Neighbour: Come home safe, eh? The whole street\'s rooting for you.') });
tlNpc('wattle',
  { id: 'wcFish', x: 10, y: 19, dir: 'up', look: 'angler', text: ['They named the town after this creek, and the creek after the wattle. Nobody knows who named the wattle.'] },
  { id: 'wcGarden', x: 4, y: 21, dir: 'down', look: 'oldlady', text: ['Community garden! Grab a tomato if you like. The Quokkits already have.'] });

// Billabong Bend: picnic tables by the water, and a camping ground on the south side of town
tlEdit('billabong', ({ put }) => { put('δ', [[14, 16], [18, 16]]); put('κ', [[16, 17]]); });
tlInsert('billabong', 'y', 19, 7);
tlEdit('billabong', ({ fill, put }) => {
  fill(2, 19, 20, 7, '.'); fill(11, 19, 2, 7, '=');
  put('β', [[7, 21]]); put('δ', [[4, 24], [7, 24]]); put('T', [[2, 25], [21, 25], [9, 19], [21, 19]]); put('*', [[14, 24], [19, 24], [3, 23]]);
  fill(13, 23, 5, 1, '=');
});
tlProp('billabong', 'windmill', 3, 19);
tlHouse('billabong', 'bbH3', 15, 19, '#b85a3a', { look: 'jillaroo', talk: giftTalk('giftBB3', 'Camp host: Heading through the long grass? A squirt of this and the little Wildlings leave you be.', 'spray', 2, 'Camp host: Citronella only keeps off Wildlings weaker than your lead one. The big ones aren\'t fussed.') });
tlSign('billabong', 10, 21, 'BEND CAMPING GROUND\nCold showers. Warm welcome.');
tlNpc('billabong', { id: 'bbCamper', x: 5, y: 24, dir: 'right', look: 'hiker', text: ['The frogs here sing all night. Some sort of frog, anyway. I hope it\'s a frog.'] });

// Galah Heights: a windpump and tank, a market garden, and a drover's house below the cliff
tlEdit('galah', ({ put }) => {
  put('β', [[18, 12], [10, 3]]); put('δ', [[11, 5]]); put('κ', [[12, 3]]);
  put('γ', [[5, 17], [7, 17], [5, 19], [7, 19]]); put('T', [[20, 17], [21, 19], [19, 20]]);
});
tlProp('galah', 'windmill', 19, 9);
tlHouse('galah', 'glH2', 13, 16, '#c8803a', { look: 'drover', talk: giftTalk('giftGL2', 'Drover: It\'s a long way between towns out here. Take some Billy Tea for the track.', 'tea', 2, 'Drover: Galahs pair up for life, you know. So does my dog. With me, I mean.') });
tlNpc('galah', { id: 'glGarden', x: 6, y: 18, dir: 'down', look: 'oldlady', text: ['The galahs eat everything in this garden except the chillies. Smart birds.'] });

// Coral Cove: grows east along the beach to a surf club, palms and a second jetty
tlInsert('coral', 'x', 26, 10);
tlEdit('coral', ({ fill, put }) => {
  fill(26, 1, 10, 15, '.'); fill(26, 16, 10, 2, 'n'); fill(25, 8, 9, 2, '=');
  fill(30, 18, 2, 4, 'y');
  put('η', [[26, 2], [30, 3], [34, 2], [27, 6], [35, 11], [27, 14], [35, 15]]);
  put('ε', [[28, 19], [33, 20], [28, 22]]); put('δ', [[34, 5]]);
});
tlHouse('coral', 'ccClub', 29, 10, '#e8b820', { look: 'surfer', talk: giftTalk('giftCC3', 'Club captain: Every surf club keeps smelling salts for rescues. We\'ve got heaps. Take some for your team.', 'salts', 1, 'Club captain: Rousing Salts wake a fainted Wildling, in a battle or out of one.') }, { name: 'Surf Club' });
tlSign('coral', 32, 7, 'CORAL COVE SURF CLUB\nPatrolled on weekends.');
tlNpc('coral',
  { id: 'ccLife', x: 33, y: 16, dir: 'down', look: 'surfer', text: ['Lifeguard: Swim between the flags! ...We ran out of flags. Swim near me, then.'] },
  { id: 'ccFish', x: 31, y: 21, dir: 'down', look: 'angler', text: ['Caught a Pipguin once. Well, it caught my bait, then I caught it. Fair trade.'] });

// Opal Ridge: grows south into the noodling field, all mullock heaps and old shafts
tlEdit('opal', ({ put }) => { put('β', [[10, 2]]); put('μ', [[14, 4]]); });
tlInsert('opal', 'y', 19, 7);
tlEdit('opal', ({ fill, put }) => {
  fill(2, 19, 22, 7, '.'); fill(12, 19, 2, 7, 'd');
  put('μ', [[3, 20], [6, 19], [8, 22], [4, 24], [21, 24], [20, 21], [22, 19], [9, 19]]);
  put('ν', [[5, 22], [9, 24], [22, 22]]);
  fill(14, 25, 4, 1, 'd');
});
tlHouse('opal', 'opH3', 15, 21, '#b8683a', { look: 'miner', talk: giftTalk('giftOP3', 'Miner: My house is a dugout. Cool in summer, warm in winter, dark all year. Here, these are for the road.', 'super', 2, 'Miner: Half of Opal Ridge lives underground. The other half thinks we\'re mad.') }, { name: 'Dugout' });
tlSign('opal', 11, 20, 'NOODLING FIELD\nMind the open shafts!');
tlNpc('opal', { id: 'opNoodle', x: 7, y: 21, dir: 'down', look: 'gemhunter', text: ['Noodling is picking through the old mine heaps for opal chips. Found a green one yesterday. Or a bit of bottle.'] });

/* =========================================================
   THE REACH TOWNS (built from one template in chapter2.js, so each gets its own south side)
   ========================================================= */
// Thunderhead: palms, and the Monsoon Markets on a sandy square south of town
tlEdit('thunder', ({ put }) => put('η', [[9, 3], [9, 6], [14, 4], [2, 12], [21, 12], [9, 12], [14, 12]]));
tlInsert('thunder', 'y', 19, 9);
tlEdit('thunder', ({ row }) => {
  const R = [
    '.η.......==.......η.', '.........==.........', '..α.α.α..==..α.α.α..', '.nnnnnnnn==nnnnnnnn.', '.nnnnnnnn==nnnnnnnn.',
    '.η.β.....==.....β.η.', '.........==.........', '.........==.........', '.......β.==.β.......', '.........==.........',
    '.........==.........', '...==============...'];
  R.forEach((s, i) => row(2, 16 + i, s));
});
tlSign('thunder', 10, 18, 'MONSOON MARKETS\nOpen every day the rain allows.');
tlHouse('thunder', 'thunderH3', 3, 23, '#4ab0a0', { look: 'chaser', talk: giftTalk('giftTH3', 'Storm chaser: I chase storms, not Wildlings. This keeps the little ones off while I set up my cameras. Have some.', 'spray', 3, 'Storm chaser: Count the seconds between the flash and the bang. Three seconds is a kilometre. One second is RUN.') });
tlHouse('thunder', 'thunderH4', 16, 23, '#e0a040', { look: 'oldlady', text: ['My rain gauge says nine hundred millimetres this month. My knees say a thousand.'] });
tlNpc('thunder',
  { id: 'thM1', x: 7, y: 19, dir: 'down', look: 'man', text: ['Mangoes! Get your mangoes! Storm season makes them sweeter, I reckon.'] },
  { id: 'thM2', x: 16, y: 20, dir: 'down', look: 'girl', wander: true, text: ['When the monsoon hits, the whole market packs up in two minutes flat. Then we sit under the awnings and watch the lightning.'] });

// Fernvale: Canopy Creek, crossed by a boardwalk, with a herbalist and a red cedar house beyond
tlEdit('fernvale', ({ put }) => put('T', [[9, 3], [14, 3], [2, 12], [21, 13], [9, 11]]));
tlInsert('fernvale', 'y', 19, 9);
tlEdit('fernvale', ({ row }) => {
  const R = [
    '..TT.....==.....TT..', '.TTT.....==....*TTT.', '..T..*.*.==.*.*..T..', '.........==.........', '~~~~~~~~yyyy~~~~~~~~',
    '~~~~~~~~yyyy~~~~~~~~', '.T.......==.......T.', '.........==.........', '......T..==..T......', '......T..==..T......',
    '.........==.........', '...==============...'];
  R.forEach((s, i) => row(2, 16 + i, s));
});
tlSign('fernvale', 10, 19, 'CANOPY CREEK\nThe boardwalk gets slippery when it rains. It always rains.');
tlHouse('fernvale', 'fernvaleH3', 3, 23, '#5a9a4a', { look: 'botanist', talk: giftTalk('giftFV3', 'Herbalist: I make Kakadu Tonic from plums that grow up north. Strongest tonic in the Reach! Try some.', 'kakadu', 2, 'Herbalist: Kakadu plums are sour enough to make a Croc blink. Wildlings love them.') });
tlHouse('fernvale', 'fernvaleH4', 16, 23, '#a8583a', { look: 'old', text: ['My grandad built this house from a single fallen red cedar. They don\'t make trees like that any more.'] });
tlNpc('fernvale',
  { id: 'fvBird', x: 6, y: 19, dir: 'down', look: 'birder', text: ['Listen! That\'s a lyrebird doing a chainsaw. They copy everything they hear.'] },
  { id: 'fvKid', x: 15, y: 22, dir: 'down', look: 'kid', wander: true, text: ['I dared my brother to swim in the creek. He says there\'s a Crocodread in there. There isn\'t. Probably.'] });

// Mangrove Hollow: a tidal inlet to the east with a jetty and boats, and channels to the south
tlEdit('mangrove', ({ put }) => put('T', [[2, 4], [9, 4], [14, 13], [9, 12]]));
tlInsert('mangrove', 'x', 22, 8);
tlInsert('mangrove', 'y', 19, 9);
tlEdit('mangrove', ({ fill, put }) => {
  fill(22, 1, 8, 18, '.'); fill(22, 4, 8, 11, '~'); fill(19, 8, 3, 1, '='); fill(22, 8, 6, 1, 'y');
  put('T', [[22, 4], [22, 14], [29, 4], [29, 14], [23, 1], [26, 2], [29, 1], [23, 16], [28, 17], [25, 15]]);
  put('ε', [[24, 7], [27, 9], [25, 10]]);
  fill(2, 16, 28, 12, '.'); fill(11, 16, 2, 12, '=');
  fill(2, 19, 28, 2, '~'); fill(10, 19, 4, 2, 'y');
  put('T', [[2, 18], [7, 18], [16, 18], [21, 18], [28, 18], [4, 21], [20, 21], [28, 21], [2, 27], [29, 27]]);
  put('ε', [[6, 19], [24, 20]]);
  fill(5, 26, 22, 1, '=');
});
tlSign('mangrove', 10, 18, 'MANGROVE HOLLOW BOARDWALKS\nHigh tide at six. Mind your boots.');
tlHouse('mangrove', 'mangroveH3', 3, 22, '#7a8a5a', { look: 'oldlady', talk: giftTalk('giftMG3', 'Old Nell: You look like you\'ve had a few close calls. Keep these salts handy. One sniff and a fainted Wildling is back up.', 'salts', 1, 'Old Nell: My husband used Rousing Salts on me once. I was only napping. I\'ve never forgiven him.') });
tlHouse('mangrove', 'mangroveH4', 16, 22, '#5a6a8a', { look: 'man', text: ['I build boats. Flat ones, for the channels. Round ones just go in circles.'] });
tlHouse('mangrove', 'mangroveH5', 24, 22, '#8a6a4a', { look: 'angler', text: ['Mud crabs, mud crabs, mud crabs. That\'s the whole menu at my place.'] }, { name: 'Fisher\'s Hut' });
tlNpc('mangrove',
  { id: 'mgFisher', x: 27, y: 8, dir: 'right', look: 'angler', text: ['The tide brings in the fish, and the fish bring in the Saltjaws. I just bring sandwiches.'] },
  { id: 'mgKid', x: 16, y: 21, dir: 'up', look: 'kid2', wander: true, text: ['Mum says the mud here is a hundred years deep. I\'ve only checked about a metre.'] });

// Cinder Plains: the fire brigade, a forge, and burnt gums already sprouting again
tlInsert('cinder', 'y', 19, 9);
tlEdit('cinder', ({ fill, put }) => {
  fill(2, 17, 20, 11, '.'); fill(11, 17, 2, 11, '=');
  fill(2, 17, 4, 1, '}'); fill(17, 18, 5, 1, '}');
  put('5', [[3, 18], [8, 17], [15, 18], [20, 17]]);
  put('β', [[8, 21], [14, 21]]); put('κ', [[9, 25]]); put('δ', [[14, 25]]);
  fill(5, 24, 14, 1, '=');
  fill(2, 25, 6, 3, '}'); fill(16, 25, 6, 3, '}'); put('5', [[3, 26], [6, 27], [18, 26], [21, 27]]);
});
tlSign('cinder', 10, 19, 'CINDER PLAINS FIRE BRIGADE\nTotal fire ban in force. Every day. Forever.');
tlHouse('cinder', 'cinderH3', 3, 20, '#d83a2a', { look: 'foreman', talk: giftTalk('giftCN3', 'Fire Captain: Out here, a Wildling that faints in the heat needs waking up fast. Take these salts.', 'salts', 1, 'Fire Captain: After a fire the bush comes back greener than ever. So do we.') }, { name: 'Fire Station' });
tlHouse('cinder', 'cinderH4', 16, 20, '#4a4a52', { look: 'miner', text: ['I forge ranger tools from old railway iron. That Lantana Hook of yours? Could\'ve been one of mine.'] }, { name: 'Forge' });
tlNpc('cinder', { id: 'cnKid', x: 10, y: 26, dir: 'down', look: 'kid', wander: true, text: ['See the green shoots on the burnt gums? Dad says they were waiting for the fire.'] });

// Harbour Heights: the docks, a fish market and the dockmaster's office south of town
tlInsert('harbour', 'y', 19, 9);
tlEdit('harbour', ({ fill, put }) => {
  fill(2, 16, 20, 12, '.'); fill(11, 16, 2, 12, '=');
  fill(2, 19, 20, 1, '='); fill(2, 20, 7, 8, '~'); fill(4, 20, 2, 6, 'y');
  put('ε', [[2, 22], [7, 23], [7, 26], [3, 27]]);
  put('α', [[13, 17], [15, 17], [17, 17]]); put('l', [[10, 18], [13, 19], [20, 19]]);
  put('j', [[14, 22], [14, 23], [13, 26], [20, 26]]);
  fill(13, 25, 8, 1, '=');
});
tlSign('harbour', 10, 17, 'HARBOUR DOCKS\nNo swimming between the boats.');
tlHouse('harbour', 'harbourH3', 16, 21, '#6a7a8a', { look: 'man', talk: giftTalk('giftHB3', 'Dockmaster: A trader from Opal Ridge paid his berth fees in charms. I\'ve no use for them. You have them.', 'opalc', 2, 'Dockmaster: An Opal Charm bonds with nearly anything. Save them for the tough ones.') }, { name: 'Dockmaster\'s Office' });
tlNpc('harbour',
  { id: 'hbFish', x: 14, y: 18, dir: 'down', look: 'angler', text: ['Fresh snapper! Flathead! Something with too many eyes! Get it while it\'s cold!'] },
  { id: 'hbSailor', x: 5, y: 25, dir: 'down', look: 'surfer', text: ['Ferries used to run to Coral Cove twice a day. Then the Snare Gang started hiring the boats.'] });

/* =========================================================
   JACARANDA CITY: East Jacaranda over the river, and the southern suburbs
   ========================================================= */
tlInsert('jacaranda', 'x', 42, 22);
tlInsert('jacaranda', 'y', 34, 12);
tlEdit('jacaranda', ({ fill, put }) => {
  // the new ground: east of the old wall, and the whole south strip; the old east wall comes down
  fill(42, 2, 22, 32, '='); fill(2, 34, 62, 12, '=');
  fill(42, 0, 24, 2, 'T'); fill(64, 0, 2, 48, 'T'); fill(0, 46, 66, 2, 'T'); fill(0, 34, 2, 12, 'T');
  // the boulevard runs on east over the river to the Treefern gate, and the main road south
  fill(42, 17, 24, 2, 'h'); fill(21, 34, 2, 14, 'h');
  // the Jacaranda River, with a road bridge on the boulevard and on the south street, and a footbridge
  fill(44, 2, 3, 44, '~'); fill(44, 17, 3, 2, 'h'); fill(44, 9, 3, 1, 'y');
  put('ε', [[45, 5], [45, 25], [45, 31], [45, 42]]);
  // East Jacaranda's avenue, and a street across the south of the city
  fill(56, 2, 2, 44, 'h'); fill(2, 36, 62, 2, 'h'); fill(44, 36, 3, 2, 'h');
  put('z', [[21, 39], [22, 39], [56, 15], [57, 15], [56, 20], [57, 20]]);
  // the night market
  put('α', [[48, 12], [50, 12], [52, 12], [54, 12], [48, 14], [50, 14], [52, 14], [54, 14]]);
  // trees and lamps along the river and the streets
  put('T', [[42, 3], [42, 7], [42, 12], [42, 22], [42, 27], [42, 32], [47, 19], [47, 33], [62, 11], [62, 15], [62, 20], [55, 34], [63, 34],
    [3, 34], [9, 34], [15, 34], [27, 34], [33, 34], [39, 34], [3, 44], [11, 44], [25, 45], [52, 45], [62, 45]]);
  put('l', [[43, 16], [43, 19], [47, 16], [55, 16], [58, 16], [63, 16], [55, 19], [58, 19], [55, 25], [58, 25], [55, 31], [58, 31],
    [6, 38], [14, 38], [28, 38], [38, 38], [50, 38], [60, 38], [6, 35], [28, 35], [50, 35]]);
  put('v', [[43, 10], [43, 24], [43, 30]]);
  // the pool, with a sandy deck
  fill(12, 39, 8, 5, 'n'); fill(13, 40, 6, 3, '~');
  // the oval
  fill(30, 39, 14, 6, '.'); put('T', [[30, 39], [43, 39], [30, 44], [43, 44]]); put('v', [[32, 39], [35, 39], [38, 39], [41, 39]]);
  // gardens round the houses
  put('*', [[48, 26], [62, 26], [48, 32], [62, 32], [52, 20], [24, 44], [48, 44], [60, 44]]);
});
const JC = MAPS.jacaranda;
JC.buildings.push(
  { type: 'museum', x: 47, y: 3, roof: '#8a3a3a', to: ['jcUni', 4, 5] },
  { type: 'tower', x: 58, y: 2, roof: '#b8c8d8', to: ['', 0, 0] },
  { type: 'lab', x: 4, y: 39, roof: '#3a6ab8', to: ['jcSchool', 4, 5] });
MAPS.jcUni = Object.assign(houseMap('jacaranda', 51, 9, { id: 'jcUniN', look: 'botanist', text: ['Professor: Welcome to the University of the Reach! Wildling studies is our biggest course.', 'Professor: This term: why Apex Wildlings exist at all. Next term: why my students never do the reading.'] }), { name: 'University' });
MAPS.jcSchool = Object.assign(houseMap('jacaranda', 7, 44, { id: 'jcSchoolN', look: 'oldlady', talk: giftTalk('giftJCS', 'Teacher: A real ranger! The class drew you a picture. Oh, and the office said to give you these.', 'spray', 3, 'Teacher: Today\'s lesson is "Why we don\'t poke Spikidnas". It\'s a short lesson.') }), { name: 'Jacaranda School' });
tlHouse('jacaranda', 'jcH3', 48, 21, '#b84a6a', { look: 'girl', text: ['Uni student: I share this terrace with four other students and nine Wildlings. The Wildlings do the dishes.'] });
tlHouse('jacaranda', 'jcH4', 59, 21, '#4a8ab8', { look: 'suit', text: ['I work in the tower by the river. Forty floors up, and a Swooplet still got into my office.'] });
tlHouse('jacaranda', 'jcH5', 48, 27, '#8a7ab0', { look: 'man', talk: giftTalk('giftJCH5', 'Chef: I run a stall at the night market. Here, take some Kakadu Tonic. Good for Wildlings, and great in a sauce.', 'kakadu', 1, 'Chef: Come back for the night market. The bush tomato dumplings sell out by seven.') });
tlHouse('jacaranda', 'jcH6', 59, 27, '#c8803a', { look: 'old', text: ['I\'ve lived by the river eighty years. Seen it flood twice and freeze never. Give it time.'] });
tlHouse('jacaranda', 'jcH7', 24, 39, '#5a9a6a', { look: 'mum', text: ['Every Saturday it\'s footy at the oval, swimming at the pool, then a sausage at the school fete. Every Saturday.'] });
tlHouse('jacaranda', 'jcH8', 50, 39, '#a85a4a', { look: 'kid', text: ['My big sister got into the University. Now she won\'t stop telling me fun facts about Wildling teeth.'] });
tlHouse('jacaranda', 'jcH9', 58, 39, '#6a6aa8', { look: 'oldlady', text: ['These terraces are older than the city wall. My nan\'s nan hung her washing where your feet are.'] });
for (const [x, y, t] of [
  [55, 16, 'EAST JACARANDA\nUniversity, Night Market and the Riverside.'],
  [47, 10, 'UNIVERSITY OF THE REACH\nKnowledge grows here, like jacarandas.'],
  [53, 15, 'NIGHT MARKET\nOpen from dusk. Bring an appetite.'],
  [43, 38, 'JACARANDA RIVER\nNo swimming. The ferries have right of way.'],
  [11, 38, 'JACARANDA SCHOOL AND POOL\nNo running near the pool! Or in the halls!'],
  [29, 38, 'CITY OVAL\nFooty Saturdays, cricket Sundays.'],
  [62, 16, 'EAST: Treefern Track\nto Fernvale'],
  [23, 44, 'JACARANDA CITY\nSouth Gate']]) tlSign('jacaranda', x, y, t);
tlNpc('jacaranda',
  { id: 'jcMarket1', x: 49, y: 13, dir: 'down', look: 'man', text: ['Damper! Fresh damper with wattleseed butter! Two for the price of one, for rangers!'] },
  { id: 'jcMarket2', x: 53, y: 13, dir: 'up', look: 'girl', wander: true, text: ['Dad says the night market started with one sausage sizzle. Now there\'s forty stalls and a band.'] },
  { id: 'jcFerry', x: 43, y: 26, dir: 'right', look: 'angler', text: ['Ferry\'s not running today. River\'s full of Platypups again. Can\'t run them over, can I?'] },
  { id: 'jcSwim', x: 18, y: 39, dir: 'down', look: 'surfer', wander: true, text: ['Twenty laps every morning. My Pipguin does sixty, then eats all the chips.'] },
  { id: 'jcFooty', x: 34, y: 42, dir: 'left', look: 'kid', wander: true, text: ['I kicked a goal from fifty metres! Well, the Kanga kicked it. I just held the ball.'] },
  { id: 'jcStudent', x: 50, y: 10, dir: 'down', look: 'hiker2', text: ['I\'m studying Wildling evolution. Turns out it\'s mostly "they get bigger and grumpier".'] },
  { id: 'jcJog2', x: 57, y: 30, dir: 'up', look: 'boxer', wander: true, text: ['Up the avenue, over the bridge, round the park and back. Ten kilometres before breakfast!'] });

/* =========================================================
   THE REACH TOWNS' OLD CENTRES: each gets a look of its own, so the five no longer match
   (only the open ground between the paths and buildings changes)
   ========================================================= */
{
  const mid = [[9, 10], [9, 11], [9, 12], [9, 13], [9, 14], [10, 10], [10, 11], [10, 12], [10, 13], [10, 14],
    [13, 9], [13, 10], [13, 11], [13, 12], [13, 13], [13, 14], [14, 9], [14, 10], [14, 11], [14, 13], [14, 14]];
  // Thunderhead: a sandy town square round the crossroads, ringed with palms
  tlEdit('thunder', ({ put }) => { put('n', mid); put('η', [[9, 10], [14, 10], [9, 14], [14, 14]]); put('T', [[2, 1], [2, 13], [2, 14], [21, 14]]); });
  // Fernvale: the forest crowds right in, with ferny flowers underneath
  tlEdit('fernvale', ({ put }) => { put('T', [[13, 10], [13, 13], [21, 11], [21, 12], [2, 13], [2, 14], [9, 14], [14, 14], [2, 1], [10, 1]]); put('*', [[10, 11], [14, 12], [9, 9], [13, 11], [2, 11]]); });
  // Mangrove Hollow: tidal pools between the houses
  tlEdit('mangrove', ({ fill, put }) => { fill(13, 9, 2, 3, '~'); fill(8, 12, 2, 2, '~'); put('T', [[13, 12], [2, 13], [2, 14], [21, 13]]); put('ε', [[13, 10]]); });
  // Cinder Plains: scorched ground and burnt gums right through town
  tlEdit('cinder', ({ put }) => { put('}', mid.concat([[9, 1], [9, 2], [10, 1], [10, 2], [13, 3], [13, 4], [14, 3], [2, 11], [2, 12], [2, 13]])); put('5', [[10, 13], [13, 13], [2, 14], [21, 11], [21, 12], [14, 5]]); });
  // Harbour Heights: a paved square with lamps and cargo stacked at the edges
  tlEdit('harbour', ({ put }) => { put('=', mid); put('l', [[9, 10], [14, 10], [9, 14], [14, 14]]); put('j', [[2, 13], [2, 14], [21, 13], [21, 14], [14, 5]]); put('β', [[9, 2]]); });
}
