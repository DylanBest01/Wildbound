'use strict';
/* =========================================================
   WILDBOUND — chapter2.js
   The road north: Lodges 4-8. Each region (route, town,
   Ranger Station, two houses and a Lodge) is built from
   shared templates, so a new gym is just a data entry.
   ========================================================= */
const BADGES = [
  ['badge1', 'badge', 'BOUND'], ['badge2', 'badge2', 'TIDE'], ['badge3', 'badge3', 'OPAL'], ['badge4', 'badge4', 'SPARK'],
  ['badge5', 'badge5', 'LEAF'], ['badge6', 'badge6', 'FANG'], ['badge7', 'badge7', 'FLAME'], ['badge8', 'badge8', 'IRON']
];

Object.assign(THEMES, {
  tropic: { g: '#7cd05a', gd: '#5cb046', gl: '#a8e47e', tg: '#4ca83c', tgd: '#36882e', tgl: '#72c454', tree: '#3a9a4a', treeD: '#1f6a34', treeL: '#6cc068', trunk: '#c8a878', trunkD: '#9a7a50', path: '#d8b880', pathD: '#c09c64', pathL: '#ecd2a0' },
  jungle: { g: '#5aa848', gd: '#428a36', gl: '#7cc462', tg: '#3a8a32', tgd: '#286a26', tgl: '#5aa846', tree: '#2a7a3a', treeD: '#164e26', treeL: '#4ea456', trunk: '#8a6a4a', trunkD: '#5e4630', path: '#a88a60', pathD: '#8a6e48', pathL: '#c2a47a' },
  swamp: { g: '#8a9a5a', gd: '#6e7e44', gl: '#a8b878', tg: '#647a3c', tgd: '#4a5e2c', tgl: '#84984e', tree: '#4e6a3a', treeD: '#2e4424', treeL: '#6e8a50', trunk: '#7a6a50', trunkD: '#544838', path: '#9a8a64', pathD: '#7e704e', pathL: '#b4a47c' },
  ash: { g: '#a8987a', gd: '#8a7a60', gl: '#c4b496', tg: '#8a7650', tgd: '#6a5a3c', tgl: '#a69266', tree: '#6a7a4a', treeD: '#445032', treeL: '#8a9a64', trunk: '#5a4a3a', trunkD: '#3a3028', path: '#7a6a5e', pathD: '#5e5046', pathL: '#968678' }
});

const BG_EXTRA = {
  volt: { sky: ['#1e2444', '#3a4a80'], far: '#f8e040', ground: '#4a5a8a', stripe: '#42507e', plat: '#6a7ab0', rim: '#4a5a8a', hi: '#8a9ad0',
    deco(R) { for (const [x0, y0] of [[30, 6], [124, 2], [214, 12]]) { let x = x0; for (let y = y0; y < y0 + 40; y += 4) { R(x, y, 2, 4, '#f8e040'); x += (y >> 2) % 2 ? 3 : -3; } } } },
  jungle: { sky: ['#5a9a6a', '#a8d4a0'], far: '#2a6a3a', ground: '#6aa84e', stripe: '#609a46', plat: '#4e8a3e', rim: '#3a6e2e', hi: '#72b05a',
    deco(R) { for (let i = 0; i < 12; i++) { const x = i * 23; R(x, 0, 3, 30 + (i % 4) * 8, '#2a6a3a'); R(x - 3, 24 + (i % 4) * 8, 9, 4, '#3a8a4a'); } } },
  swamp: { sky: ['#6a7a6a', '#b4c0a4'], far: '#4e6a4a', ground: '#7a8a5a', stripe: '#6e7e50', plat: '#5e6e44', rim: '#46542e', hi: '#8a9a68',
    deco(R) { R(0, 60, W, 12, '#4a6a6a'); for (let x = 6; x < W; x += 30) { R(x, 30, 2, 34, '#3a4a30'); R(x - 6, 30, 14, 6, '#4e6a3a'); } } },
  lava: { sky: ['#3a1a1a', '#a84a2a'], far: '#5a2a1e', ground: '#7a5a4a', stripe: '#6e4e40', plat: '#5a3e32', rim: '#3a2620', hi: '#8a6a58',
    deco(R) { for (let x = 0; x < W; x += 64) { R(x + 10, 40, 40, 32, '#4a2418'); R(x + 24, 34, 12, 6, '#4a2418'); R(x + 27, 30, 6, 4, '#f87a30'); } } },
  dojo: { sky: ['#e8d8b8', '#f4ead4'], far: '#a87a4a', ground: '#c8a070', stripe: '#b89060', plat: '#a87a4a', rim: '#7a5432', hi: '#d4ac7c',
    deco(R) { for (let x = 8; x < W; x += 48) { R(x, 8, 30, 40, '#f8f0e0'); R(x + 14, 8, 2, 40, '#a87a4a'); R(x, 26, 30, 2, '#a87a4a'); } R(0, 56, W, 16, '#7a5432'); } }
};

const LODGE_EMBLEMS = {
  bolt: pp => pp.p([24, 0, 10, 12, 18, 12, 14, 21, 30, 8, 22, 8], '#f8e040'),
  leaf: pp => { pp.e(20, 11, 7, 10, '#6ad05a', 0.5); pp.ln([14, 18, 26, 4], 1.5, '#2a7a3a'); },
  fang: pp => { pp.p([10, 2, 30, 2, 26, 8, 22, 20, 20, 8, 18, 20, 14, 8], '#f2f2f2'); pp.ci(20, 5, 2, '#a058c8'); },
  flame: pp => { pp.e(20, 13, 8, 9, '#f87a30'); pp.p([12, 12, 20, 0, 28, 12], '#f87a30'); pp.e(20, 15, 4, 5, '#f8d040'); },
  fist: pp => { pp.r(12, 6, 16, 12, '#e8e0d0'); pp.r(12, 4, 4, 4, '#e8e0d0'); pp.r(16, 3, 4, 4, '#e8e0d0'); pp.r(20, 3, 4, 4, '#e8e0d0'); pp.r(24, 4, 4, 4, '#e8e0d0'); pp.r(10, 10, 4, 6, '#d8d0c0'); }
};
const BADGE_ART = {
  badge4: p => { p.ci(8, 8, 7, '#c89018'); p.ci(8, 8, 5.6, '#f8e040'); p.p([10, 2, 4, 9, 8, 9, 6, 14, 12, 7, 8, 7], '#7a5a10'); },
  badge5: p => { p.e(8, 8, 5, 7.5, '#3a9a3a', 0.6); p.e(8, 8, 3.5, 6, '#7ad86a', 0.6); p.ln([4, 13, 12, 3], 1, '#2a6a2a'); },
  badge6: p => { p.p([2, 3, 14, 3, 11, 8, 8, 15, 5, 8], '#8a48b8'); p.p([5, 4, 11, 4, 8, 11], '#e0c0f8'); },
  badge7: p => { p.e(8, 10, 5.5, 5.5, '#e8582a'); p.p([3, 9, 8, 0, 13, 9], '#e8582a'); p.e(8, 11, 3, 3.5, '#f8d040'); },
  badge8: p => { p.p([8, 1, 15, 5, 13, 14, 3, 14, 1, 5], '#8a8a98'); p.p([8, 4, 12, 6, 11, 12, 5, 12, 4, 6], '#c8c8d8'); p.r(6, 7, 4, 3, '#c83a3a'); }
};

/* ---------------- new moves ---------------- */
Object.assign(MOVES, {
  thunderclap: { name: 'Thunderclap', type: 'Volt', pow: 90, acc: 85, pp: 10, fx: 'proj', sec: { status: 'par', p: 0.2 } }
});
Object.assign(MOVE_INFO, {
  thunderclap: 'Calls down a crack of thunder.'
});

/* ---------------- new Wildlings ---------------- */
function addSpecies(entries) { for (const [id, d] of entries) { SPECIES[id] = d; if (!DEX_ORDER.includes(id)) DEX_ORDER.push(id); } }
addSpecies([
  ['chirrup', { name: 'Chirrup', types: ['Volt'], base: { hp: 40, atk: 50, def: 48, spd: 62 }, evo: [26, 'cicadrone'], art: ['cicada', 0], catch: 150, xp: 70,
    learn: [[1, 'zap'], [1, 'grin'], [8, 'quickhop'], [14, 'staticsnap'], [20, 'glidespark'], [32, 'thunderclap']],
    dex: 'Sings so loudly in summer that the air crackles. It sheds its old shell after every big storm.' }],
  ['cicadrone', { name: 'Cicadrone', types: ['Volt'], base: { hp: 70, atk: 88, def: 74, spd: 98 }, art: ['cicada', 1], catch: 55, xp: 180, mystic: '#d8ff9a',
    learn: [[1, 'zap'], [1, 'grin'], [8, 'quickhop'], [14, 'staticsnap'], [20, 'glidespark'], [26, 'winggust'], [32, 'thunderclap']],
    dex: 'Its jewel-green wings hum with lightning. When a swarm sings together, storm clouds gather overhead.' }]
]);
ART.cicada = (p, s) => {
  const gr = '#5ac84a', gd = '#3a9a3a', gl = '#a8f080', wg = '#d8f4f0', wv = '#7ab8a8', ey = '#e04a3a', lg = '#2a4a2a', sp = '#f8e040';
  if (s === 0) {
    p.ln([26, 51, 22, 58], 1.5, lg); p.ln([32, 52, 32, 59], 1.5, lg); p.ln([38, 51, 42, 58], 1.5, lg);
    p.e(40, 42, 16, 7, wg, -0.15); p.ln([26, 40, 54, 44], 1, wv); p.ln([30, 44, 52, 47], 1, wv);
    p.b(34, 47, 12, 7, gr); p.e(34, 51, 9, 3, gl);
    p.b(20, 44, 7, 6.5, gr); p.e(16, 47, 3, 2.5, gd);
    p.ci(17, 39, 2.6, ey); p.ci(24, 38, 2.4, ey); p.r(16, 38, 1, 1, '#ffffff');
    p.p([8, 28, 12, 33, 9, 33, 13, 38, 7, 33, 10, 33], sp);
  } else {
    for (const [x, y] of [[6, 18], [58, 8], [60, 46]]) p.star(x, y, 2.2, '#fff8b0');
    p.e(40, 22, 22, 9, wg, -0.55); p.e(46, 32, 19, 7, wg, -0.2);
    p.ln([24, 34, 54, 10], 1, OPAL[0]); p.ln([30, 34, 58, 20], 1, OPAL[1]); p.ln([32, 36, 62, 30], 1, OPAL[3]);
    p.p([44, 14, 48, 18, 45, 19, 50, 25, 43, 19, 46, 18], sp); p.p([52, 26, 55, 30, 52, 31, 57, 36, 50, 31, 53, 30], sp);
    p.ln([24, 50, 18, 59], 1.8, lg); p.ln([31, 52, 30, 60], 1.8, lg); p.ln([38, 51, 43, 59], 1.8, lg);
    p.b(32, 44, 14, 9, gr); p.e(31, 49, 10, 3.5, gl);
    p.ln([26, 41, 40, 39], 1, gd); p.ln([24, 45, 42, 44], 1, gd);
    p.b(16, 41, 8, 7.5, gr); p.e(11, 45, 3.5, 2.8, gd);
    p.glowEye(13, 36, 2.9, '#ff6a5a'); p.glowEye(21, 35, 2.6, '#ff6a5a');
    p.p([4, 22, 8, 28, 5, 28, 10, 34, 2, 28, 5, 27], sp);
  }
};

/* ---------------- looks ---------------- */
Object.assign(LOOKS, {
  volta: { skin: '#d8a078', hair: '#f8e040', shirt: '#3a3a7a', pants: '#2a2a4a', shoes: '#f8e040', spiky: true },
  chaser: { skin: '#e8b48c', hair: '#3a2a20', shirt: '#f0c020', pants: '#2a3a5a', shoes: '#3a2a20', hat: '#f0c020', band: '#c89010' }
});

/* =========================================================
   TEMPLATES
   ========================================================= */
const ROUTE_T = [
  'TTTTTTTTTT==TTTTTTTTTT', 'TT,,,,....==....,,,,TT', 'TT,,,,....==....,,,,TT', 'TT........==........TT',
  'TT..TTTT..==..TTTT..TT', 'TT........==........TT', 'TT.,,,,,,.====......TT', 'TT.,,,,,,....=..o...TT',
  'TT.,,,,,,....=......TT', 'TT...........=..,,,.TT', 'TTTTTTTT.....=..,,,.TT', 'TT...........=..,,,.TT',
  'TT..o..=======......TT', 'TT.....=............TT', 'TT.....=...,,,,,,,..TT', 'TT.,,,.=...,,,,,,,..TT',
  'TT.,,,.=...,,,,,,,..TT', 'TT.,,,.=............TT', 'TT.....=====....TTTTTT', 'TT.........=........TT',
  'TT..~~~~...=..,,,,..TT', 'TT..~~~~...=..,,,,..TT', 'TT.........=..,,,,..TT', 'TT.....o...=........TT',
  'TT..,,,,,..====.....TT', 'TT..,,,,,.....=..o..TT', 'TT..,,,,,.....=.....TT', 'TT............=.....TT',
  'TT........=====.....TT', 'TTTTTTTTTT==TTTTTTTTTT'
];
const TOWN_T = [
  'TTTTTTTTTTT==TTTTTTTTTTT', 'TT.........==.........TT', 'TT.........==.........TT', 'TT.........==.........TT',
  'TT.........==.........TT', 'TT.........==.........TT', 'TT.........==.........TT', 'TT...==....==.....=...TT',
  'TT...==============...TT', 'TT*........==........*TT', 'TT.........==.........TT', 'TT.........==.........TT',
  'TT.........==.........TT', 'TT.........==.........TT', 'TT...=.....==.....=...TT', 'TT...==============...TT',
  'TT.*.......==.......*.TT', 'TT.........==.........TT', 'TT.........==.........TT', 'TTTTTTTTTTT==TTTTTTTTTTT'
];
const GYM_T = MAPS.opallodge.rows.slice();
const setCh = (s, x, c) => s.slice(0, x) + c + s.slice(x + 1);
const mirrorRows = rows => rows.map(r => r.split('').reverse().join(''));

function routeMap(R, prev) {
  const o = R.route, m = !!o.mirror, B = o.block || 'T';
  let rows = ROUTE_T.map(r => r.replace(/T/g, B));
  if (m) rows = mirrorRows(rows);
  const X = x => m ? 21 - x : x, D = d => m && (d === 'left' || d === 'right') ? OPP[d] : d;
  rows[27] = setCh(rows[27], X(12), 'S');
  const slots = [[16, 12, 'left', 3], [3, 13, 'right', 4], [17, 26, 'left', 3]], items = [[3, 3], [19, 23], [6, 27]];
  return {
    name: o.name, music: o.music || 'route', theme: o.theme, bg: o.bg || 'grass', border: B, rows,
    warps: [
      { x: 10, y: 29, to: prev.map, tx: prev.x, ty: prev.y }, { x: 11, y: 29, to: prev.map, tx: prev.x + 1, ty: prev.y },
      { x: 10, y: 0, to: R.town.id, tx: 11, ty: 18 }, { x: 11, y: 0, to: R.town.id, tx: 12, ty: 18 }
    ],
    signs: { [X(12) + ',27']: `${o.name.toUpperCase()}\nNorth: ${R.town.name}` },
    encounters: o.enc,
    npcs: o.trainers.map((t, k) => ({ id: t.id, x: X(slots[k][0]), y: slots[k][1], dir: D(slots[k][2]), sight: slots[k][3], look: t.look, trainer: t.id })),
    items: (o.items || []).map(([item, n], k) => ({ id: 'i' + k, x: X(items[k][0]), y: items[k][1], item, n }))
  };
}
function townMap(R, next) {
  const o = R.town, B = o.block || 'T';
  const rows = TOWN_T.map(r => r.replace(/T/g, B));
  rows[9] = setCh(rows[9], 10, 'S'); rows[7] = setCh(rows[7], 14, 'S');
  const warps = [{ x: 11, y: 19, to: R.route.id, tx: 10, ty: 1 }, { x: 12, y: 19, to: R.route.id, tx: 11, ty: 1 }];
  const npcs = o.npcs.map((t, k) => ({ id: o.id + 'n' + k, x: [8, 15, 9][k], y: [11, 17, 4][k], dir: 'down', look: t[0], text: t.slice(1), wander: k === 1 }));
  const triggers = [];
  if (o.event) triggers.push({ x: 2, y: 17, w: 20, h: 1, cond: () => !G.flags[o.event.flag], run: () => approachEvent(o.event) });
  if (next) {
    warps.push({ x: 11, y: 0, to: next.route.id, tx: 10, ty: 28 }, { x: 12, y: 0, to: next.route.id, tx: 11, ty: 28 });
    npcs.push({ id: o.id + 'guard', x: 13, y: 2, dir: 'left', look: 'ranger', text: () => G.flags[R.badge]
      ? [`Ranger: The road north runs through ${next.route.name} to ${next.town.name}. Good luck!`]
      : [`Ranger: Nobody heads north without the ${R.leader.badgeName}. Leader ${R.leader.name}'s Lodge is right here in town.`] });
    triggers.push({ x: 11, y: 2, w: 2, h: 1, cond: () => !G.flags[R.badge], run: () => gateBlock(o.id + 'guard', `Ranger: Hold up! You'll need the ${R.leader.badgeName} before heading north.`, 'down') });
  } else {
    rows[0] = B.repeat(24);
    npcs.push({ id: o.id + 'guard', x: 13, y: 1, dir: 'down', look: 'ranger', text: [o.closed] });
  }
  return {
    name: o.name, music: 'town', theme: o.theme, bg: o.bg || 'grass', border: B, rows, warps, npcs, triggers,
    buildings: [
      { type: 'station', x: 3, y: 2, to: [o.id + 'S', 5, 7] },
      { type: 'lodge', x: 15, y: 1, roof: o.lodgeRoof, emblem: o.emblem, to: [R.gym.id, 6, 14] },
      { type: 'house', x: 3, y: 10, roof: o.roofs[0], to: [o.id + 'H1', 4, 5] },
      { type: 'house', x: 16, y: 10, roof: o.roofs[1], to: [o.id + 'H2', 4, 5] }
    ],
    signs: { '10,9': `${o.name.toUpperCase()}\n${o.motto}`, '14,7': `${R.gym.name.toUpperCase()}\nLeader: ${R.leader.name}\n${R.leader.title}` },
    onEnter: o.onEnter
  };
}
function gymMap(R) {
  const o = R.gym, m = !!o.mirror;
  let rows = GYM_T.map(r => r.replace(/u/g, o.floor).replace(/k/g, o.block).replace(/a/g, o.decor));
  if (m) rows = mirrorRows(rows);
  const X = x => m ? 12 - x : x, D = d => m && (d === 'left' || d === 'right') ? OPP[d] : d;
  const slots = [[9, 10, 'left', 8], [11, 6, 'left', 10]];
  return {
    name: o.name, indoor: true, music: 'lodge', bg: o.bg, rows,
    warps: [{ x: 6, y: 15, to: R.town.id, tx: 18, ty: 7, dir: 'down' }],
    npcs: [
      { id: R.leader.id, x: 6, y: 2, dir: 'down', look: R.leader.look, talk: () => leaderTalk(R) },
      ...o.trainers.map((t, k) => ({ id: t.id, x: X(slots[k][0]), y: slots[k][1], dir: D(slots[k][2]), sight: slots[k][3], look: t.look, trainer: t.id })),
      { id: o.id + 'guide', x: X(8), y: 14, dir: D('left'), look: 'guide', text: () => G.flags[R.badge] ? [`Guide: The ${R.leader.badgeName}! You're unstoppable, champ.`] : o.tips }
    ]
  };
}
async function gateBlock(id, msg, dir) {
  const g = id && World.ent(id);
  if (g) { faceTo(g, World.player); await emote(g); }
  await say(msg);
  await moveEnt(World.player, dir);
}
async function leaderTalk(R) {
  const L = R.leader;
  if (G.flags[R.badge]) { await say(L.after); return; }
  for (const s of L.intro) await say(s);
  const res = await startBattle({ trainer: L.id });
  if (res !== 'win') return;
  G.flags[R.badge] = true; G.trainers[L.id] = true;
  await say(L.won);
  await Sound.jingle('j_badge');
  await say(`{P} received the ${L.badgeName}!`);
  for (const s of L.post) await say(s);
  if (L.onWin) await L.onWin();
}
function regTrainer(t, extra) {
  TRAINERS[t.id] = Object.assign({ cls: t.cls || 'Lodge Ranger', name: t.name, look: t.look, money: t.money || 32, sight: t.sight, team: t.team, before: t.before, win: t.win, post: t.post }, extra || {});
}

/* =========================================================
   REGIONS (one per Lodge)
   ========================================================= */
const REGIONS = [
  {
    badge: 'badge4',
    route: { id: 'route5', name: 'Monsoon Track', theme: 'tropic', music: 'route', bg: 'grass',
      enc: [{ sp: 'chirrup', min: 24, max: 27, p: 25 }, { sp: 'sugaspark', min: 24, max: 26, p: 15 }, { sp: 'voltglider', min: 26, max: 28, p: 8 }, { sp: 'magswoop', min: 25, max: 27, p: 12 }, { sp: 'cackaburra', min: 25, max: 27, p: 12 }, { sp: 'grinokka', min: 25, max: 27, p: 13 }, { sp: 'boxaroo', min: 25, max: 27, p: 10 }, { sp: 'faerguin', min: 25, max: 27, p: 5 }],
      trainers: [
        { id: 'r5a', cls: 'Storm Chaser', name: 'Rex', look: 'chaser', team: [['voltglider', 25], ['chirrup', 26]], before: 'Rex: A storm\'s rolling in! Perfect battle weather!', win: 'Rex: Struck by lightning... figuratively.', post: 'Rex: Thunderhead gets more lightning than anywhere else in the Reach.' },
        { id: 'r5b', cls: 'Birdwatcher', name: 'Lyn', look: 'birder', team: [['magswoop', 26], ['cackaburra', 27]], before: 'Lyn: My birds have been training in the monsoon winds!', win: 'Lyn: Blown away!', post: 'Lyn: Chirrups sing loudest right before a storm.' },
        { id: 'r5c', cls: 'Bushwalker', name: 'Ari', look: 'hiker', team: [['grinokka', 26], ['boxaroo', 27]], before: 'Ari: Long track, isn\'t it? Let\'s take a break and battle!', win: 'Ari: Phew. Good on ya.', post: 'Ari: The Storm Lodge leader can call down thunder, I swear it.' }
      ],
      items: [['super', 2], ['swift', 2], ['balm', 2]] },
    town: { id: 'thunder', name: 'Thunderhead', theme: 'tropic', roofs: ['#4a8ac0', '#c8503a'], lodgeRoof: '#e0a820', emblem: 'bolt', motto: 'Where the monsoon storms are born.',
      npcs: [['man', 'The afternoon storms here are wild. You can set your watch by them.'], ['kid', 'Leader Volta can make lightning dance! I want to be a Volt trainer when I grow up!'], ['oldlady', 'Earth Wildlings shrug off Volt moves entirely. Volta hates facing them.']],
      visitor: ['hiker2', 'Volt moves zap Reef and Sky Wildlings. Earth types don\'t even feel them.'],
      house1: { id: 'thH1', look: 'old', talk: giftTalk('giftTH', 'Old Timer: Off to the Storm Lodge? Take these. They\'ll keep your team going.', 'super', 3, 'Old Timer: The storms have grown wilder since the Snare Gang came north.') },
      house2: { id: 'thH2', look: 'girl', text: ['My Chirrup shed its shell during last night\'s storm. Now it\'s a Cicadrone, and it glows!'] },
      closed: 'Ranger: A landslide has blocked the road north to Fernvale. We\'re clearing it as fast as we can.' },
    gym: { id: 'stormlodge', name: 'Storm Lodge', floor: '-', block: 'X', decor: 'P', bg: 'volt',
      trainers: [
        { id: 'g4a', name: 'Zed', look: 'gymA', team: [['chirrup', 27], ['voltglider', 27]], before: 'Zed: Feel that static? You\'re in the Storm Lodge now!', win: 'Zed: Short-circuited!', post: 'Zed: Volta\'s Cicadrone hits like a thunderclap.' },
        { id: 'g4b', name: 'Ivy', look: 'gymB', team: [['voltglider', 28], ['chirrup', 28]], before: 'Ivy: Let\'s light this place up!', win: 'Ivy: My circuits are fried.', post: 'Ivy: Earth moves are your best bet against Volta.' }
      ],
      tips: ['Guide: Volta\'s Volt Wildlings strike fast and love to paralyse.', 'Guide: Volt moves can\'t touch Earth Wildlings at all. Bring one!'] },
    leader: { id: 'volta', name: 'Volta', look: 'volta', title: 'The storm caller!', badgeName: 'Spark Badge', money: 100, items: ['super'],
      team: [['voltglider', 28, ['glidespark', 'staticsnap', 'quickhop', 'winggust']], ['cicadrone', 29, ['glidespark', 'quickhop', 'staticsnap', 'zap']], ['cicadrone', 31, ['thunderclap', 'glidespark', 'quickhop', 'staticsnap']]],
      intro: ['Volta: Welcome to the Storm Lodge! Can you feel the air crackling?', 'Volta: I\'m Volta. I chase storms, and my Wildlings ride the lightning.', 'Volta: Let\'s see if you can weather the storm!'],
      winLine: 'Volta: Ha! What a jolt. You\'ve got real spark!',
      won: 'Volta: You held your ground through the whole storm. That deserves a badge.',
      post: ['Volta: The road north climbs into the rainforest at Fernvale. Leader Myrtle runs the Lodge there.', 'Volta: And watch out. I saw Snare Gang trucks heading that way last night.'],
      after: 'Volta: Keep that spark alive, {P}!' }
  }
];

/* =========================================================
   LODGES 5-8: moves, Wildlings, looks, regions, story
   ========================================================= */
Object.assign(MOVES, {
  vinelash: { name: 'Vine Lash', type: 'Bush', pow: 85, acc: 95, pp: 10 },
  deathbite: { name: 'Death Bite', type: 'Venom', pow: 85, acc: 95, pp: 10, sec: { status: 'psn', p: 0.3 } },
  inferno: { name: 'Inferno', type: 'Blaze', pow: 95, acc: 85, pp: 5, fx: 'proj', sec: { status: 'brn', p: 0.2 } },
  rampage: { name: 'Rampage', type: 'Brawl', pow: 95, acc: 85, pp: 10 }
});
Object.assign(MOVE_INFO, {
  vinelash: 'Lashes the foe with thorny vines.', deathbite: 'Bites down with deadly venom.',
  inferno: 'Engulfs the foe in a roaring blaze.', rampage: 'Charges in with an unstoppable flurry of blows.'
});
addSpecies([
  ['cassowlet', { name: 'Cassowlet', types: ['Bush'], base: { hp: 50, atk: 56, def: 46, spd: 50 }, evo: [22, 'cassowarden'], art: ['cassowary', 0], catch: 120, xp: 72,
    learn: [[1, 'peck'], [1, 'stare'], [8, 'jab'], [14, 'leafflick'], [20, 'tailkick'], [26, 'gumleaf'], [32, 'vinelash'], [38, 'onetwo']],
    dex: 'Striped like dappled sunlight so it can hide on the rainforest floor. It follows its father everywhere.' }],
  ['cassowarden', { name: 'Cassowarden', types: ['Bush'], base: { hp: 68, atk: 82, def: 62, spd: 66 }, evo: [35, 'cassowrath'], art: ['cassowary', 2], catch: 60, xp: 140,
    learn: [[1, 'peck'], [1, 'stare'], [8, 'jab'], [14, 'leafflick'], [20, 'tailkick'], [26, 'gumleaf'], [32, 'vinelash'], [38, 'onetwo']],
    dex: 'Its stripes fade to black feathers and its casque starts to grow. It patrols the forest paths and chases off anything it doesn\'t like.' }],
  ['cassowrath', { name: 'Cassowrath', types: ['Bush', 'Brawl'], base: { hp: 90, atk: 112, def: 84, spd: 86 }, art: ['cassowary', 1], catch: 45, xp: 230, mystic: '#a8ffd0',
    learn: [[1, 'peck'], [1, 'stare'], [8, 'jab'], [14, 'leafflick'], [20, 'tailkick'], [26, 'gumleaf'], [32, 'vinelash'], [38, 'onetwo']],
    dex: 'Its crest is a living crystal that glows in the deep rainforest. One kick from its dagger claws can fell a tree.' }],
  ['fronglet', { name: 'Fronglet', types: ['Bush'], base: { hp: 44, atk: 44, def: 44, spd: 60 }, evo: [32, 'frondfrog'], art: ['frog', 0], catch: 140, xp: 68,
    learn: [[1, 'bubblejet'], [1, 'grin'], [8, 'leafflick'], [14, 'sapdrain'], [20, 'billsplash'], [26, 'gumleaf'], [34, 'vinelash']],
    dex: 'Its sticky toe pads let it cling to the shiniest leaf. It sings a deep croak after the rain.' }],
  ['frondfrog', { name: 'Frondfrog', types: ['Bush', 'Reef'], base: { hp: 76, atk: 80, def: 72, spd: 96 }, art: ['frog', 1], catch: 50, xp: 195, mystic: '#c0ffc8',
    learn: [[1, 'bubblejet'], [1, 'grin'], [8, 'leafflick'], [14, 'sapdrain'], [20, 'billsplash'], [26, 'gumleaf'], [32, 'riptide'], [34, 'vinelash']],
    dex: 'Ferns sprout from its back and its spots glow like fireflies. Rainforest pools fill with light when it sings.' }],
  ['snapling', { name: 'Snapling', types: ['Reef'], base: { hp: 50, atk: 58, def: 52, spd: 38 }, evo: [30, 'saltjaw'], art: ['croc', 0], catch: 110, xp: 70,
    learn: [[1, 'bump'], [1, 'stare'], [8, 'bubblejet'], [14, 'digclaw'], [20, 'billsplash'], [28, 'burrowbash'], [36, 'riptide'], [44, 'kingtide']],
    dex: 'Lies perfectly still in the shallows with only its eyes showing. Even as a hatchling its bite is fierce.' }],
  ['saltjaw', { name: 'Saltjaw', types: ['Reef', 'Earth'], base: { hp: 74, atk: 88, def: 80, spd: 48 }, evo: [42, 'crocodread'], art: ['croc', 1], catch: 60, xp: 160,
    learn: [[1, 'bump'], [1, 'stare'], [8, 'bubblejet'], [14, 'digclaw'], [20, 'billsplash'], [28, 'burrowbash'], [36, 'riptide'], [44, 'kingtide']],
    dex: 'Rules the river mouths. Its armoured back is so tough that barnacles grow on it.' }],
  ['crocodread', { name: 'Crocodread', types: ['Reef', 'Brawl'], base: { hp: 96, atk: 122, def: 104, spd: 58 }, art: ['croc', 2], catch: 40, xp: 250, mystic: '#9af0e0',
    learn: [[1, 'bump'], [1, 'stare'], [8, 'bubblejet'], [14, 'digclaw'], [20, 'billsplash'], [28, 'burrowbash'], [36, 'riptide'], [42, 'rampage'], [44, 'kingtide'], [47, 'sawslash']],
    dex: 'An ancient giant whose crystal ridges glow under the moon. Rivers are said to change course to make way for it.' }],
  ['jellbox', { name: 'Jellbox', types: ['Venom', 'Reef'], base: { hp: 44, atk: 50, def: 44, spd: 56 }, evo: [36, 'stingulus'], art: ['jelly', 0], catch: 130, xp: 70,
    learn: [[1, 'venomnip'], [1, 'bubblejet'], [8, 'websnare'], [14, 'fangjab'], [20, 'billsplash'], [28, 'toxicooze'], [36, 'deathbite']],
    dex: 'Almost invisible in the water. Swimmers in the north wear stinger suits just in case one drifts by.' }],
  ['stingulus', { name: 'Stingulus', types: ['Venom', 'Reef'], base: { hp: 72, atk: 90, def: 70, spd: 90 }, art: ['jelly', 1], catch: 45, xp: 200, mystic: '#e8b8ff',
    learn: [[1, 'venomnip'], [1, 'bubblejet'], [8, 'websnare'], [14, 'fangjab'], [20, 'billsplash'], [28, 'toxicooze'], [36, 'deathbite']],
    dex: 'Its bell glows like a lantern in the deep, and its trailing tentacles shimmer with starlight and venom.' }],
  ['beardlet', { name: 'Beardlet', types: ['Blaze'], base: { hp: 46, atk: 52, def: 54, spd: 46 }, evo: [38, 'pyrobeard'], art: ['dragon', 0], catch: 120, xp: 72,
    learn: [[1, 'swipe'], [1, 'heathaze'], [8, 'embersp'], [14, 'digclaw'], [20, 'frillflare'], [28, 'sandblast'], [34, 'cinderrush'], [40, 'inferno'], [46, 'sootstorm']],
    dex: 'Puffs out its spiky beard to look bigger. It waves one arm slowly to say hello.' }],
  ['pyrobeard', { name: 'Pyrobeard', types: ['Blaze', 'Earth'], base: { hp: 78, atk: 94, def: 90, spd: 72 }, art: ['dragon', 1], catch: 45, xp: 210, mystic: '#ffd090',
    learn: [[1, 'swipe'], [1, 'heathaze'], [8, 'embersp'], [14, 'digclaw'], [20, 'frillflare'], [28, 'sandblast'], [34, 'cinderrush'], [40, 'inferno'], [46, 'sootstorm']],
    dex: 'When it flares its beard, it bursts into flame. Glowing cracks run along its back like cooling lava.' }],
  ['tazzle', { name: 'Tazzle', types: ['Brawl'], base: { hp: 50, atk: 60, def: 44, spd: 60 }, evo: [40, 'devilash'], art: ['tasdevil', 0], catch: 110, xp: 74,
    learn: [[1, 'jab'], [1, 'grin'], [8, 'swipe'], [14, 'tailkick'], [20, 'fangjab'], [28, 'onetwo'], [36, 'deathbite'], [42, 'rampage']],
    dex: 'Small but fearless. Its screeching growl at night has startled many a camper.' }],
  ['devilash', { name: 'Devilash', types: ['Brawl', 'Venom'], base: { hp: 82, atk: 112, def: 72, spd: 96 }, art: ['tasdevil', 1], catch: 40, xp: 220, mystic: '#ffa0a0',
    learn: [[1, 'jab'], [1, 'grin'], [8, 'swipe'], [14, 'tailkick'], [20, 'fangjab'], [28, 'onetwo'], [36, 'deathbite'], [42, 'rampage']],
    dex: 'A crimson haze of venom steams off its shoulders when it charges. Its howl echoes through the southern forests.' }]
]);
ART.cassowary = (p, s) => {
  const bk = '#24242c', b2 = '#3a3a48', bl = '#3a8ae0', rd = '#e03a3a', lg = '#c8a860';
  if (s === 0) {
    const br = '#a87a4a', st = '#e8c890';
    p.ln([30, 50, 28, 60], 2, lg); p.ln([36, 50, 38, 60], 2, lg); p.r(25, 60, 6, 1, lg); p.r(36, 60, 6, 1, lg);
    p.b(34, 44, 12, 10, br); p.ln([24, 40, 44, 38], 1.4, st); p.ln([24, 45, 46, 44], 1.4, st); p.ln([26, 50, 44, 49], 1.4, st);
    p.e(25, 37, 3.5, 6, br); p.b(22, 30, 6, 6, br); p.ln([17, 29, 27, 28], 1.2, st);
    p.p([16, 30, 10, 32, 16, 33], '#4a3a30'); p.eye(20, 28, 1.6);
  } else if (s === 2) {
    // Cassowarden: half-grown, stripes fading to black, casque just starting
    p.ln([30, 48, 27, 60], 2.8, lg); p.ln([38, 48, 41, 60], 2.8, lg); p.r(23, 60, 7, 1.5, lg); p.r(38, 60, 7, 1.5, lg);
    p.b(36, 42, 14, 11, '#3a302c');
    for (let i = 0; i < 5; i++) p.ln([27 + i * 4, 35, 25 + i * 4, 51], 1.2, '#54463e');
    p.ln([26, 41, 46, 39], 1.2, '#8a6a4a'); p.ln([27, 46, 46, 45], 1.2, '#7a5a3e');
    p.p([23, 36, 26, 20, 31, 22, 29, 38], '#4a80c0');
    p.e(26, 39, 2, 3.5, rd);
    p.b(25, 18, 5.5, 5, '#4a7ab8');
    p.p([22, 14, 24, 7, 28, 11, 27, 15], '#c8a870');
    p.p([20, 18, 11, 20, 20, 21], '#3a3a40'); p.eye(23, 17, 1.6);
  } else {
    p.ln([30, 48, 26, 60], 3.5, lg); p.ln([40, 48, 44, 60], 3.5, lg); p.p([20, 61, 27, 58, 25, 63], '#e8e0d0'); p.p([40, 61, 47, 58, 49, 63], '#e8e0d0');
    p.wisp(54, 44, 9, 0.3, '#7af0a8'); p.wisp(52, 34, 8, -0.4, '#a8ffd0');
    p.b(38, 40, 17, 13, bk); for (let i = 0; i < 7; i++) p.ln([27 + i * 4, 33, 25 + i * 4, 51], 1.2, b2);
    p.p([22, 34, 26, 14, 32, 16, 30, 36], bl);
    p.e(25, 40, 3, 5, rd); p.e(29, 41, 2.5, 4, rd);
    p.b(24, 13, 6, 5, bl);
    p.p([20, 10, 24, 0, 30, 6, 28, 11], '#9af0ff'); p.p([22, 9, 24, 2, 27, 7], '#e0fcff');
    p.p([19, 13, 9, 15, 19, 16], '#3a3a40'); p.glowEye(23, 12, 1.7, '#ffd040');
    p.star(10, 28, 2, '#e0fff0'); p.star(56, 18, 2, '#e0fff0');
  }
};
ART.frog = (p, s) => {
  const gr = '#5ac850', gd = '#3a9a3a', be = '#f0f0d0', ey = '#e8c040', pad = '#f0b8a0';
  if (s === 0) {
    p.b(42, 54, 7, 5, gd); p.e(40, 59, 6, 2, gd);
    p.b(32, 50, 13, 9, gr); p.e(30, 55, 9, 4, be);
    p.b(20, 46, 8, 7, gr); p.ln([12, 48, 22, 50], 1, gd);
    p.b(20, 38, 4.5, 4.5, gr); p.ci(20, 38, 3, ey); p.r(18, 38, 4, 1, '#1a1410');
    p.e(18, 57, 3, 4, gr); p.ci(15, 61, 1.8, pad); p.ci(20, 61, 1.8, pad);
  } else {
    const fr = '#2a9a4a', fl = '#6ad86a', bio = '#9affd8';
    for (const [x, y, a] of [[40, 26, 0.4], [48, 28, 0.9], [34, 26, -0.1]]) { p.e(x, y, 3.5, 13, fr, a); p.ln([x, y + 12, x + Math.sin(a) * 12, y - 12], 1, fl); }
    p.b(46, 52, 10, 7, gd); p.e(44, 60, 8, 2, gd);
    p.b(34, 46, 17, 12, gr); p.e(31, 53, 12, 5, be);
    for (const [x, y] of [[30, 40], [38, 38], [45, 42], [40, 46], [26, 45]]) p.ci(x, y, 1.5, bio);
    p.b(17, 42, 10, 9, gr); p.ln([8, 46, 20, 48], 1.2, gd);
    p.b(17, 32, 5.5, 5.5, gr); p.glowEye(17, 32, 3.3, '#ffd84a');
    p.e(16, 56, 3.5, 5, gr); p.ci(12, 61, 2, pad); p.ci(18, 61, 2, pad);
    p.star(6, 22, 2, '#e8fff0'); p.ci(56, 14, 1.6, '#a8e8ff'); p.ci(8, 40, 1.4, '#a8e8ff');
  }
};
ART.croc = (p, s) => {
  const ol = s === 0 ? '#889a50' : '#6a7a4a', od = '#4a5a34', be = '#d8d0a0', th = '#f8f8f0', ey = '#e8c040';
  const sc = [0.72, 0.9, 1][s], g = p.g;
  g.save(); g.translate(32 * (1 - sc), 60 * (1 - sc)); g.scale(sc, sc);
  if (s === 2) { p.ln([4, 60, 20, 56, 40, 60, 60, 56], 2, '#7ad8f0'); p.star(8, 20, 2.4, '#e0fcff'); p.star(58, 18, 2.2, '#e0fcff'); }
  p.p([42, 46, 62, 38, 63, 42, 46, 56], od);
  p.b(46, 56, 5, 4, od); p.b(22, 56, 4.5, 4, od);
  p.b(34, 48, 15, 8, s === 2 ? '#5a6a48' : ol); p.e(32, 53, 13, 3, be);
  for (let x = 24; x <= 46; x += 4) {
    if (s === 2) { p.p([x - 2.2, 42, x, 34, x + 2.2, 42], '#7af0e0'); p.r(x - 0.5, 37, 1, 2, '#e0fffa'); }
    else p.p([x - 2, 42, x, 38 - s * 2, x + 2, 42], od);
  }
  p.b(16, 46, 8, 6, ol); p.p([10, 42, 0, 45, 0, 50, 10, 51], ol); p.ln([1, 48, 14, 49], 1, od);
  for (const x of [3, 6, 9]) p.p([x, 48, x + 1, 50.5, x + 2, 48], th);
  p.b(14, 41, 3, 2.5, ol);
  if (s === 2) p.glowEye(14, 41, 1.9, '#7af0ff'); else { p.ci(14, 41, 1.6, ey); p.r(13, 41, 3, 1, '#1a1410'); }
  g.restore();
};
ART.jelly = (p, s) => {
  const bell = '#9ad0ee', bi = '#d8f0fa', tn = '#b8a0ee', tl = '#e8d8ff';
  if (s === 0) {
    for (const x of [24, 30, 36, 42]) p.ln([x, 40, x - 2, 50, x + 1, 58], 1.6, tn);
    p.p([20, 24, 46, 24, 48, 42, 18, 42], bell); p.p([24, 28, 42, 28, 43, 38, 23, 38], bi); p.e(33, 24, 13, 5, bell);
    p.eye(28, 33, 1.5, '#3a2a5a'); p.eye(37, 33, 1.5, '#3a2a5a');
  } else {
    for (const [x, c] of [[18, tn], [26, tl], [34, tn], [42, tl], [50, tn]]) p.ln([x, 38, x - 4, 47, x + 2, 55, x - 3, 63], 1.8, c);
    p.p([12, 14, 54, 14, 56, 40, 10, 40], bell); p.p([17, 18, 49, 18, 50, 35, 16, 35], bi); p.e(33, 14, 21, 7, bell);
    for (let x = 14; x <= 52; x += 6) p.ci(x, 40, 1.4, '#ffffff');
    p.star(33, 24, 3, '#fff8d0'); p.star(22, 28, 1.6, '#ffffff'); p.star(44, 28, 1.6, '#ffffff');
    p.glowEye(26, 30, 2, '#ff7ad0'); p.glowEye(40, 30, 2, '#ff7ad0');
  }
};
ART.dragon = (p, s) => {
  const sk = '#c8a060', sd = '#8a6a3a', be = '#ecd8a8', bd = '#4a3a2a';
  const spike = (x, y, h, c) => p.p([x - 1.6, y, x, y - h, x + 1.6, y], c);
  if (s === 0) {
    p.p([42, 50, 62, 54, 62, 57, 42, 56], sd);
    p.b(26, 57, 3, 4, sd); p.b(42, 57, 3, 4, sd);
    for (let x = 24; x <= 44; x += 4) spike(x, 45, 3, bd);
    p.b(33, 50, 12, 7, sk); p.e(32, 54, 9, 2.5, be);
    p.b(18, 48, 7, 5.5, sk); p.p([12, 52, 23, 52, 20, 58, 17, 55, 14, 58], bd);
    p.ln([11, 50, 17, 50], 1, sd); p.eye(17, 46, 1.5);
    p.b(22, 58, 3, 4, sk); p.b(36, 58, 3, 4, sk);
  } else {
    const fo = '#f87a30', fy = '#f8d040', lava = '#ff9a40';
    p.p([42, 46, 62, 50, 63, 54, 42, 54], sd);
    p.b(24, 56, 4, 5.5, sd); p.b(46, 56, 4, 5.5, sd);
    for (let x = 22; x <= 48; x += 4) { spike(x, 39, 6, bd); p.ci(x, 33, 1.3, fy); }
    p.b(35, 46, 16, 10, '#b8783a'); p.e(33, 52, 12, 3, be);
    p.ln([24, 42, 30, 46, 36, 42, 42, 46, 48, 42], 1.3, lava);
    for (let a = 0; a < 6; a++) p.wisp(14, 50, 9, 1.0 + a * 0.32, a % 2 ? fo : fy);
    p.b(15, 44, 8, 6.5, sk); p.ln([7, 46, 14, 47], 1.2, sd);
    p.glowEye(14, 41, 2, '#ffd040');
    p.b(19, 57, 4, 5, sk); p.b(38, 58, 4, 5, sk);
    p.star(6, 26, 2, '#fff0c0'); p.star(58, 30, 2, '#fff0c0');
  }
};
ART.tasdevil = (p, s) => {
  const bk = '#26242a', b2 = '#3e3a44', wh = '#f2f2f2', pk = '#e89aa8', mo = '#c84a5a', th = '#ffffff';
  if (s === 0) {
    p.p([44, 50, 56, 46, 56, 50, 46, 55], bk);
    p.b(26, 57, 4, 4, bk); p.b(42, 57, 4, 4, bk);
    p.b(35, 49, 12, 9, bk); p.p([28, 44, 40, 44, 38, 47, 30, 47], wh);
    p.b(21, 41, 4, 4, bk); p.e(21, 41, 2, 2.2, pk); p.b(30, 40, 4, 4, bk); p.e(30, 40, 2, 2.2, pk);
    p.b(24, 47, 9, 8, bk); p.p([15, 49, 23, 48, 21, 53], mo); p.p([16, 49, 17, 51, 18, 49], th); p.p([19, 49, 20, 51, 21, 49], th);
    p.e(14, 46, 1.8, 1.5, pk); p.eye(22, 44, 1.5);
  } else {
    const cf = '#ff4a4a', cl = '#ffa0a0';
    for (let a = 0; a < 5; a++) { p.wisp(40 + a * 3, 34, 9, -1.9 + a * 0.25, a % 2 ? cf : cl); }
    p.p([46, 46, 62, 38, 62, 44, 48, 54], bk);
    p.b(24, 57, 6, 5, bk); p.b(46, 57, 6, 5, bk);
    p.p([22, 60, 20, 63, 26, 62], th); p.p([44, 60, 42, 63, 48, 62], th);
    p.b(36, 45, 16, 12, bk); p.p([26, 38, 44, 38, 42, 42, 28, 42], '#fff0f0'); p.ln([28, 40, 42, 40], 1, cl);
    p.b(18, 32, 5, 5, bk); p.e(18, 32, 2.6, 2.8, pk); p.b(30, 31, 5, 5, bk); p.e(30, 31, 2.6, 2.8, pk);
    p.b(22, 41, 11, 10, bk);
    p.p([10, 43, 22, 42, 19, 50], mo); for (const x of [11, 14, 17]) { p.p([x, 43, x + 1, 46, x + 2, 43], th); p.p([x + 1, 49, x + 2, 46, x + 3, 49], th); }
    p.e(9, 39, 2.2, 1.8, pk); p.glowEye(20, 37, 2.1, '#ff5a5a');
    p.star(6, 24, 2, cl); p.star(56, 26, 2, cl);
  }
};
Object.assign(LOOKS, {
  botanist: { skin: '#f0c8a0', hair: '#4a6a2a', shirt: '#6a9a4a', pants: '#5a4a3a', shoes: '#3a2a20', hat: '#d8c890', band: '#6a9a4a', long: true },
  myrtle: { skin: '#e8b890', hair: '#3a6a2a', shirt: '#7a5a3a', pants: '#3a5a2a', shoes: '#2a3a20', hat: '#5a8a3a', band: '#e8c040', long: true },
  adder: { skin: '#d8b090', hair: '#2a2a2a', shirt: '#6a3a8a', pants: '#2a2a3a', shoes: '#1a1a24', scarf: '#a8d040' },
  flint: { skin: '#e0a880', hair: '#c83a2a', shirt: '#3a2a2a', pants: '#5a3a2a', shoes: '#2a1a14', scarf: '#f87a30', spiky: true },
  rocco: { skin: '#c48a64', hair: '#2a2a2a', shirt: '#c83a3a', pants: '#2a2a3a', shoes: '#f2f2f2', cap: '#2a2a3a' },
  boxer: { skin: '#e0a880', hair: '#5a3a1a', shirt: '#f2f2f2', pants: '#2a4aa8', shoes: '#c83a3a' }
});

/* approaching rival/admin encounter used in some towns */
async function approachEvent(E) {
  const p = World.player;
  let e = World.ent(E.id);
  if (!e) e = World.addEnt({ id: E.id, x: E.x, y: E.y, dir: 'down', look: E.look });
  await emote(e);
  let g = 12;
  while (Math.abs(e.x - p.x) + Math.abs(e.y - p.y) > 1 && g--) {
    const d = e.y < p.y - 1 ? 'down' : e.x !== p.x ? (p.x > e.x ? 'right' : 'left') : (p.y > e.y ? 'down' : 'up');
    if (!await moveEnt(e, d)) break;
  }
  faceTo(e, p); faceTo(p, e);
  for (const s of E.before) await say(s);
  const res = await startBattle({ trainer: E.trainer });
  if (res !== 'win') return;
  G.flags[E.flag] = true;
  for (const s of E.after) await say(s);
  await fadeOut(10); World.removeEnt(E.id); await fadeIn(10);
}
async function finalShowdown() {
  await wait(20); Game.shake = 24; sfx('super'); await wait(30);
  await say('Rocco: What was that racket? Sounds like trouble outside!');
  await warpTo('harbour', 18, 7, 'down');
  const p = World.player;
  const c = World.addEnt({ id: 'crake2', x: 12, y: 12, dir: 'up', look: 'boss' });
  Sound.play('boss');
  await wait(20);
  await say('Crake: Eight badges. Eight! Do you have any idea how much trouble you\'ve caused me?');
  if (G.flags.evDocks) await say('Crake: And my last shipment of Thylakits? Let loose all over the docks. By YOU!');
  let g = 14;
  while (Math.abs(c.x - p.x) + Math.abs(c.y - p.y) > 1 && g--) {
    const d = c.y > p.y + 1 ? 'up' : c.x !== p.x ? (p.x > c.x ? 'right' : 'left') : (p.y > c.y ? 'down' : 'up');
    if (!await moveEnt(c, d)) break;
  }
  faceTo(c, p); faceTo(p, c);
  await say('Crake: I\'ve caged every Thylakit from here to the desert, and not ONE has led me to the Thylarion!');
  await say('Crake: But I\'ve cracked it at last. Every stripe I let loose runs the same way: north, to Ancient Gorge past the Red Centre.');
  await say('Crake: My Snare Gang is finished, thanks to you. So before I go and wake a legend, I\'ll have my revenge!');
  const res = await startBattle({ trainer: 'crake2' });
  if (res !== 'win') return;
  G.flags.crakeFinal = true; G.trainers.crake2 = true;
  await say('Crake: ...You win this round, ranger.');
  await say('Crake: But I don\'t need a gang to wake the Thylarion. Once it\'s mine, you\'ll ALL answer to me!');
  Game.shake = 10; sfx('run');
  await fadeOut(14); World.removeEnt('crake2'); await fadeIn(14);
  await say('Crake threw a smoke bomb and bolted north towards the Red Centre Track!');
  Sound.play(MAPS.harbour.music);
  sfx('radio'); await wait(40);
  await say('Bzzt... Your Field Radio crackles to life!');
  await say('Banksia: {P}! I just heard. Eight badges! By the power of the Ranger Council, you are now a Grand Ranger of the Southern Reach!');
  await say('Banksia: But Crake got away, and he\'s heading for Ancient Gorge. I\'ve opened the north road for you.');
  await say('Banksia: I\'ve been reading the old records too. Crake has the Thylarion all wrong. Rest up, then go and stop him. Your mum\'s pavlova can wait!');
  await say('Banksia: Oh, and your mum rang. Folk at Billabong Bend keep hearing something huge booming in the billabong at night. Pop home and have a look when you can!');
  await fadeOut(40);
  const prev = Game.scene;
  Game.scene = EndScene; EndScene.t = 0; EndScene.chapter = 2; Sound.play('ending');
  await fadeIn(40);
  await waitPress();
  await fadeOut(30);
  Game.scene = prev; Sound.play(MAPS[World.id].music);
  await fadeIn(30);
  await say('The road north of Harbour Heights is open. Follow the Red Centre Track to Ancient Gorge and stop Crake before he reaches the Thylarion!');
}
TRAINERS.crake2 = { cls: 'Snare Boss', name: 'Crake', look: 'boss', money: 200, leader: true, music: 'crake', items: ['super', 'super'],
  team: [['stingulus', 45], ['crocodread', 46, ['rampage', 'riptide', 'burrowbash', 'stare']], ['boomeroo', 48, ['starpunch', 'tailkick', 'quickhop', 'flex']]],
  win: 'Crake: How... how does a kid keep beating me?' };

REGIONS.push(
  {
    badge: 'badge5',
    route: { id: 'route6', name: 'Rainforest Walk', theme: 'jungle', music: 'forest', bg: 'jungle', mirror: true,
      enc: [{ sp: 'cassowlet', min: 28, max: 31, p: 22 }, { sp: 'fronglet', min: 28, max: 31, p: 22 }, { sp: 'echidrill', min: 30, max: 32, p: 10 }, { sp: 'redfang', min: 29, max: 31, p: 10 }, { sp: 'cackaburra', min: 29, max: 31, p: 10 }, { sp: 'lunabil', min: 29, max: 31, p: 8 }, { sp: 'chirrup', min: 28, max: 30, p: 10 }, { sp: 'faerguin', min: 29, max: 31, p: 8 }],
      trainers: [
        { id: 'r6a', cls: 'Snare Gang', name: 'Grunt', look: 'grunt', team: [['redfang', 29], ['canebrute', 30]], before: 'Grunt: This rainforest is Snare Gang logging land now! Scram!', win: 'Grunt: Timber...', post: 'Grunt: This timber\'s for the boss\'s cages. Big ones. Lion-sized, he says. Don\'t ask me why.' },
        { id: 'r6b', cls: 'Botanist', name: 'Fern', look: 'botanist', team: [['fronglet', 30], ['lunabil', 30]], before: 'Fern: Careful where you step! Oh, a challenger? Lovely!', win: 'Fern: Pruned!', post: 'Fern: Frondfrogs grow real ferns on their backs. Science can\'t explain it.' },
        { id: 'r6c', cls: 'Bushwalker', name: 'Kip', look: 'hiker2', team: [['cassowarden', 30], ['boxaroo', 31]], before: 'Kip: You look like you\'ve walked a long way. Fancy a battle?', win: 'Kip: Fair play.', post: 'Kip: Never stand behind a Cassowrath. Trust me.' }
      ],
      items: [['super', 2], ['swift', 3], ['balm', 2]] },
    town: { id: 'fernvale', name: 'Fernvale', theme: 'jungle', roofs: ['#6a8a3a', '#a85a3a'], lodgeRoof: '#3a8a3a', emblem: 'leaf', motto: 'Life under the canopy.',
      npcs: [['old', 'The canopy here is so thick the rain takes an hour to reach the ground.'], ['kid', 'Cassowlets look cute, but a grown-up Cassowrath kicks like a mule!'], ['girl', 'Bush Wildlings hate Blaze, Sky and Venom moves. Myrtle has a plan for all three, though.']],
      visitor: ['birder', 'Fire, wings and venom wilt Bush types. Choose your team well.'],
      house1: { id: 'fvH1', look: 'botanist', talk: giftTalk('giftFV', 'Ranger Fern: You\'re the one chasing the Snare Gang? Take these. Bond with every Wildling you can!', 'swift', 3, 'Ranger Fern: The Snare Gang tried logging the old fig trees. Myrtle chased them off with one look.') },
      house2: { id: 'fvH2', look: 'man', text: ['I saw a Frondfrog light up a whole pool once. Best night of my life.'] } },
    gym: { id: 'canopylodge', name: 'Canopy Lodge', floor: '_', block: 'p', decor: 'B', bg: 'jungle', mirror: true,
      trainers: [
        { id: 'g5a', name: 'Moss', look: 'gymA', team: [['fronglet', 31], ['cassowarden', 31]], before: 'Moss: Welcome to the canopy! Watch out for falling leaves.', win: 'Moss: I\'ve been uprooted.', post: 'Moss: Myrtle\'s Cassowrath is the toughest Wildling in the rainforest.' },
        { id: 'g5b', name: 'Wren', look: 'gymB', team: [['frondfrog', 32], ['cassowarden', 32]], before: 'Wren: You\'ll have to get through the undergrowth first!', win: 'Wren: Lost in the leaves...', post: 'Wren: Blaze and Sky moves will cut a path through.' }
      ],
      tips: ['Guide: Myrtle\'s Bush Wildlings drain your health and hit back hard.', 'Guide: Blaze, Sky and Venom moves are your friends in here!'] },
    leader: { id: 'myrtle', name: 'Myrtle', look: 'myrtle', title: 'The heart of the rainforest!', badgeName: 'Leaf Badge', money: 110, items: ['super'],
      team: [['frondfrog', 32, ['gumleaf', 'riptide', 'sapdrain', 'quickhop']], ['gumbark', 33, ['barkbash', 'sapdrain', 'gumhaze', 'gumleaf']], ['cassowrath', 35, ['vinelash', 'tailkick', 'jab', 'stare']]],
      intro: ['Myrtle: Shh... Listen. Can you hear the rainforest breathing?', 'Myrtle: I\'m Myrtle. These trees have stood for a thousand years, and my Wildlings protect them.', 'Myrtle: Show me your roots run deep!'],
      winLine: 'Myrtle: Beautiful. You fought like a storm through the canopy.',
      won: 'Myrtle: You\'ve grown so much on your journey. Take this with my blessing.',
      post: ['Myrtle: Head north and the land turns to mangroves. Leader Adder runs the Fang Lodge at Mangrove Hollow.', 'Myrtle: Mind the water up there. Not everything in it is friendly.'],
      after: 'Myrtle: May the forest always shelter you, {P}.' }
  },
  {
    badge: 'badge6',
    route: { id: 'route7', name: 'Mangrove Boardwalk', theme: 'swamp', music: 'forest', bg: 'swamp',
      enc: [{ sp: 'saltjaw', min: 32, max: 35, p: 14 }, { sp: 'snapling', min: 30, max: 32, p: 10 }, { sp: 'jellbox', min: 32, max: 35, p: 20 }, { sp: 'canebrute', min: 33, max: 35, p: 12 }, { sp: 'redfang', min: 33, max: 35, p: 10 }, { sp: 'faerguin', min: 33, max: 35, p: 8 }, { sp: 'frondfrog', min: 33, max: 35, p: 10 }, { sp: 'cicadrone', min: 33, max: 35, p: 8 }, { sp: 'grinokka', min: 33, max: 35, p: 8 }],
      trainers: [
        { id: 'r7a', cls: 'Angler', name: 'Dot', look: 'angler', team: [['jellbox', 33], ['canebrute', 34]], before: 'Dot: Something\'s tugging my line... oh, it\'s you!', win: 'Dot: Reeled in!', post: 'Dot: Jellboxes drift in at high tide. Wear long sleeves!' },
        { id: 'r7b', cls: 'Croc Spotter', name: 'Bazza', look: 'jackaroo', team: [['snapling', 29], ['saltjaw', 35]], before: 'Bazza: Crikey! Stay back from the water\'s edge, mate. Unless you wanna battle?', win: 'Bazza: Snapped!', post: 'Bazza: They say the oldest Saltjaw evolve into something ancient. Crocodread!' },
        { id: 'r7c', cls: 'Snare Gang', name: 'Grunt', look: 'grunt', team: [['redfang', 34], ['canebrute', 35]], before: 'Grunt: You again?! The boss said to stop you at all costs!', win: 'Grunt: At all costs... except that one.', post: 'Grunt: Crake\'s gone to Harbour Heights. Oops, I said that out loud.' }
      ],
      items: [['super', 3], ['balm', 3], ['swift', 2]] },
    town: { id: 'mangrove', name: 'Mangrove Hollow', theme: 'swamp', roofs: ['#7a6a4a', '#5a7a6a'], lodgeRoof: '#6a3a8a', emblem: 'fang', motto: 'Where the river meets the sea.',
      npcs: [['angler', 'Leader Adder milks venom for the hospital. Saves lives, that one.'], ['kid', 'I saw a Stingulus glowing in the river last night!'], ['oldlady', 'Earth moves are the cure for Venom types. My late husband swore by them.']],
      visitor: ['hiker', 'Venom Wildlings can\'t poison each other. Earth moves hit them hardest.'],
      house1: { id: 'mgH1', look: 'oldlady', talk: giftTalk('giftMG', 'Nan: You\'ll want plenty of balm for the Fang Lodge. Here, take these.', 'balm', 5, 'Nan: Adder was the sweetest kid. Always catching snakes, mind you.') },
      house2: { id: 'mgH2', look: 'man', text: ['A Crocodread once surfaced right where the town jetty is. Or so my grandad said.'] },
      event: { id: 'jarrah4', look: 'rival', x: 12, y: 12, flag: 'rival4', trainer: 'rival4',
        before: ['Jarrah: {P}! Five badges? Me too! Well... five and a bit.', 'Jarrah: I\'ve been training non-stop since the desert. My partner\'s fully evolved now. Let\'s settle this!'],
        after: ['Jarrah: Unbelievable. You\'re the best trainer I know, {P}.', 'Jarrah: Oh, Banksia asked me to pass something on. She says the Thylarion\'s skull looks more like a giant wombat\'s than a Thylakit\'s. Weird, huh?', 'Jarrah: I heard Crake is hiding in Harbour Heights. Finish your badges, then finish him!'] } },
    gym: { id: 'fanglodge', name: 'Fang Lodge', floor: 'q', block: '~', decor: 'G', bg: 'swamp',
      trainers: [
        { id: 'g6a', name: 'Viper', look: 'gymA', team: [['jellbox', 35], ['redfang', 35]], before: 'Viper: Ssso, a challenger. Don\'t touch the water!', win: 'Viper: Ssstung...', post: 'Viper: Adder\'s Stingulus can poison you in one bite.' },
        { id: 'g6b', name: 'Reed', look: 'gymB', team: [['canebrute', 36], ['jellbox', 36]], before: 'Reed: The swamp always wins in the end!', win: 'Reed: Bogged down.', post: 'Reed: Bring Earth moves and plenty of Tea Tree Balm.' }
      ],
      tips: ['Guide: Adder\'s Venom Wildlings poison everything they touch.', 'Guide: Earth moves cut through them. Stock up on Tea Tree Balm!'] },
    leader: { id: 'adder', name: 'Adder', look: 'adder', title: 'The fang of the mangroves!', badgeName: 'Fang Badge', money: 120, items: ['super'],
      team: [['redfang', 36, ['toxicooze', 'fangjab', 'websnare', 'quickhop']], ['canebrute', 37, ['toxicooze', 'mudsplash', 'bubblejet', 'venomnip']], ['stingulus', 39, ['deathbite', 'billsplash', 'websnare', 'toxicooze']]],
      intro: ['Adder: Welcome to the Fang Lodge. Mind your step. Some of my friends bite.', 'Adder: People fear venom. I respect it. In the right hands, it heals as well as harms.', 'Adder: Let\'s see if you can handle a little sting!'],
      winLine: 'Adder: Impressive. You didn\'t even flinch.',
      won: 'Adder: Not many trainers leave here standing. You\'ve earned the Fang Badge.',
      post: ['Adder: North of here the ground gets hot. Volcano country. Leader Flint runs the Ember Lodge at Cinder Plains.', 'Adder: Pack Reef moves. You\'ll thank me.'],
      after: 'Adder: Stay sharp, {P}. Fangs out.' }
  },
  {
    badge: 'badge7',
    route: { id: 'route8', name: 'Ashfall Road', theme: 'ash', block: 'R', music: 'desert', bg: 'lava', mirror: true,
      enc: [{ sp: 'beardlet', min: 36, max: 38, p: 24 }, { sp: 'thornmoloch', min: 37, max: 39, p: 14 }, { sp: 'boxaroo', min: 37, max: 39, p: 10 }, { sp: 'echidrill', min: 37, max: 39, p: 10 }, { sp: 'magswoop', min: 37, max: 39, p: 10 }, { sp: 'echidrill', min: 37, max: 39, p: 12 }, { sp: 'lunabil', min: 37, max: 39, p: 10 }, { sp: 'cicadrone', min: 37, max: 39, p: 10 }],
      trainers: [
        { id: 'r8a', cls: 'Fire Spotter', name: 'June', look: 'chaser', team: [['beardlet', 37], ['thornmoloch', 38]], before: 'June: Smoke on the horizon! Oh, it\'s just a challenger.', win: 'June: Extinguished!', post: 'June: Beardlets wave hello with one arm. Isn\'t that adorable?' },
        { id: 'r8b', cls: 'Prospector', name: 'Col', look: 'prospector', team: [['echidrill', 38], ['thornmoloch', 38]], before: 'Col: These ash fields are full of gems. Hands off!', win: 'Col: Buried.', post: 'Col: Flint\'s Pyrobeard can melt rock. I\'ve seen it.' },
        { id: 'r8c', cls: 'Snare Gang', name: 'Grunt', look: 'grunt', team: [['canebrute', 38], ['redfang', 38]], before: 'Grunt: Admin Dusk is waiting for you in Cinder Plains. Heh heh.', win: 'Grunt: Burnt out.', post: 'Grunt: Dusk is way tougher than me. Good luck. Not really.' }
      ],
      items: [['super', 3], ['swift', 3], ['tonic', 4]] },
    town: { id: 'cinder', name: 'Cinder Plains', theme: 'ash', block: 'R', roofs: ['#8a4a3a', '#5a5a6a'], lodgeRoof: '#c84a2a', emblem: 'flame', motto: 'Forged in fire.',
      npcs: [['miner', 'The ground here is warm all year round. Great for growing tomatoes.'], ['kid', 'Leader Flint can walk on hot coals! Well, his Pyrobeard can.'], ['old', 'Reef moves put out Blaze types. Earth works too, if you\'re brave.']],
      visitor: ['chaser', 'Reef and Earth moves are the way to beat Blaze Wildlings.'],
      house1: { id: 'cpH1', look: 'miner', talk: giftTalk('giftCP', 'Miner: Heading into the Ember Lodge? Take these. You\'ll need them.', 'super', 4, 'Miner: Flint used to work the mines before he became a Leader.') },
      house2: { id: 'cpH2', look: 'girl', text: ['When a Beardlet gets angry its beard turns black. When a Pyrobeard gets angry, it catches fire!'] },
      event: { id: 'dusk2', look: 'admin', x: 12, y: 12, flag: 'dusk2', trainer: 'dusk2',
        before: ['Dusk: There you are. I\'ve been waiting a long time for this.', 'Dusk: Coral Cove was a fluke. No gang and no orders this time. Just you and me, ranger.'],
        after: ['Dusk: ...No more flukes, then. You\'re the real thing.', 'Dusk: Want the truth? Crake\'s chasing a ghost. He thinks the Thylakit is the Thylarion\'s last descendant, so he snares every striped Wildling he can find.', 'Dusk: I\'ve read the field notes he stole. They aren\'t even related. He just won\'t listen.', 'Dusk: I\'m done with the Snare Gang. Crake can fight his own battles in Harbour Heights.'] } },
    gym: { id: 'emberlodge', name: 'Ember Lodge', floor: 'u', block: 'R', decor: 'k', bg: 'lava',
      trainers: [
        { id: 'g7a', name: 'Ash', look: 'gymA', team: [['beardlet', 37], ['pyrofrill', 39]], before: 'Ash: Feeling the heat yet?', win: 'Ash: Cooled off...', post: 'Ash: Flint\'s Pyrobeard knows Inferno. Brace yourself.' },
        { id: 'g7b', name: 'Coal', look: 'gymB', team: [['pyrobeard', 40], ['thornmoloch', 40]], before: 'Coal: This Lodge burns hotter than the volcano!', win: 'Coal: Smouldering...', post: 'Coal: Reef moves sizzle, but they work!' }
      ],
      tips: ['Guide: Flint\'s Blaze Wildlings will burn your team to a crisp.', 'Guide: Reef and Earth moves douse the flames!'] },
    leader: { id: 'flint', name: 'Flint', look: 'flint', title: 'The blazing heart!', badgeName: 'Flame Badge', money: 130, items: ['super'],
      team: [['thornmoloch', 40, ['spikeroll', 'cinderrush', 'sandblast', 'heathaze']], ['pyrofrill', 41, ['cinderrush', 'onetwo', 'frillflare', 'frillflash']], ['pyrobeard', 43, ['inferno', 'sandblast', 'digclaw', 'heathaze']]],
      intro: ['Flint: So you\'re the ranger who\'s been setting the Reach on fire. Figuratively.', 'Flint: I\'m Flint. I was forged in these ash fields, and so were my Wildlings.', 'Flint: Let\'s turn up the heat!'],
      winLine: 'Flint: Ha! You burn brighter than I do.',
      won: 'Flint: That was the best fight I\'ve had in years. The Flame Badge is yours.',
      post: ['Flint: One Lodge left. Leader Rocco runs the Iron Lodge at Harbour Heights, back on the coast.', 'Flint: Word is Crake\'s holed up there too. Go and end this.'],
      after: 'Flint: Keep that fire burning, {P}!' }
  },
  {
    badge: 'badge8',
    route: { id: 'route9', name: 'Coastline Highway', theme: 'coast', music: 'coast', bg: 'beach',
      enc: [{ sp: 'tazzle', min: 38, max: 41, p: 24 }, { sp: 'devilash', min: 42, max: 43, p: 6 }, { sp: 'boxaroo', min: 41, max: 43, p: 12 }, { sp: 'saltjaw', min: 41, max: 43, p: 12 }, { sp: 'stingulus', min: 41, max: 43, p: 8 }, { sp: 'magswoop', min: 41, max: 43, p: 10 }, { sp: 'grinokka', min: 41, max: 43, p: 10 }, { sp: 'faerguin', min: 41, max: 43, p: 10 }, { sp: 'cassowrath', min: 41, max: 43, p: 8 }],
      trainers: [
        { id: 'r9a', cls: 'Boxer', name: 'Mick', look: 'boxer', team: [['boomeroo', 42], ['devilash', 42]], before: 'Mick: Put \'em up! I\'ve been training for the Iron Lodge!', win: 'Mick: Down for the count.', post: 'Mick: Rocco\'s Devilash is the scariest thing in the ring.' },
        { id: 'r9b', cls: 'Surfer', name: 'Jett', look: 'surfer', team: [['faerguin', 42], ['stingulus', 43]], before: 'Jett: Gnarly waves today! Let\'s battle before the tide turns!', win: 'Jett: Wiped out, dude.', post: 'Jett: Harbour Heights is just up the highway. Busy port, big Lodge.' },
        { id: 'r9c', cls: 'Snare Gang', name: 'Grunt', look: 'grunt', team: [['devilash', 43], ['canebrute', 42]], before: 'Grunt: I\'m the last grunt left! Crake promised me a raise!', win: 'Grunt: No raise for me, then.', post: 'Grunt: Crake\'s got cages full of Thylakits and he STILL can\'t find his precious lion. He\'s lost it. I quit!' }
      ],
      items: [['super', 4], ['swift', 4], ['balm', 3]] },
    town: { id: 'harbour', name: 'Harbour Heights', theme: 'coast', roofs: ['#3a6aa8', '#a83a3a'], lodgeRoof: '#5a5a6a', emblem: 'fist', motto: 'The busiest port in the Reach.',
      npcs: [['man', 'Harbour Heights has the busiest port in the Reach. And the toughest Lodge.'], ['kid', 'Leader Rocco can lift a Wombolith over his head! Probably.'], ['oldlady', 'Sky and Spirit moves are what you want against Brawl types, dear.']],
      visitor: ['boxer', 'Brawl types fold against Sky moves. Venom doesn\'t take much damage from them, either.'],
      house1: { id: 'hhH1', look: 'man', talk: giftTalk('giftHH', 'Dockhand: You\'re the ranger everyone\'s talking about! Take these. My shout.', 'super', 5, 'Dockhand: Crake\'s been skulking around the docks. Watch yourself.') },
      house2: { id: 'hhH2', look: 'girl', text: ['When you\'ve got all eight badges, they make you a Grand Ranger. My big sister says only three people have ever done it.'] },
      closed: 'Ranger: The road beyond Harbour Heights leads off the edge of the map. Who knows what\'s out there? Maybe one day...' },
    gym: { id: 'ironlodge', name: 'Iron Lodge', floor: '_', block: 'X', decor: 'G', bg: 'dojo', mirror: true,
      trainers: [
        { id: 'g8a', name: 'Tank', look: 'gymA', team: [['boomeroo', 43], ['emurge', 43]], before: 'Tank: No pain, no gain! Let\'s go!', win: 'Tank: I felt that one.', post: 'Tank: Sky and Spirit moves are the only things Rocco\'s scared of.' },
        { id: 'g8b', name: 'Kit', look: 'gymB', team: [['cassowrath', 44], ['devilash', 44]], before: 'Kit: Last stop before Rocco. Make it count!', win: 'Kit: You\'re ready. Go on.', post: 'Kit: Rocco\'s Devilash knows Rampage. Don\'t let it get going.' }
      ],
      tips: ['Guide: Rocco\'s Brawl Wildlings hit harder than anything in the Reach.', 'Guide: Sky moves knock them flat. Venom and Sky types resist their punches!'] },
    leader: { id: 'rocco', name: 'Rocco', look: 'rocco', title: 'The iron fist!', badgeName: 'Iron Badge', money: 150, items: ['super', 'super'],
      team: [['boomeroo', 44, ['starpunch', 'tailkick', 'quickhop', 'flex']], ['cassowrath', 45, ['vinelash', 'onetwo', 'tailkick', 'stare']], ['devilash', 47, ['rampage', 'deathbite', 'quickhop', 'grin']]],
      intro: ['Rocco: So, the famous ranger finally walks into my Lodge.', 'Rocco: I\'m Rocco. Every Lodge Leader gave you a test. Mine is simple: can you take a hit and keep standing?', 'Rocco: Eighth badge, final round. Gloves on!'],
      winLine: 'Rocco: Ha! Knocked out cold. What a fighter!',
      won: 'Rocco: You took everything I had and kept coming. That\'s a Grand Ranger if ever I saw one.',
      post: ['Rocco: Eight badges. You did it, kid.'],
      after: 'Rocco: Come back for a rematch any time, Grand Ranger.',
      onWin: () => finalShowdown() }
  }
);
TRAINERS.rival4 = { cls: 'Rival', name: 'Jarrah', look: 'rival', money: 60, team: () => [['grinokka', 35], ['voltglider', 35], [SPECIES[SPECIES[G.rivalStarter].evo[1]].evo[1], 38]], win: 'Jarrah: Again?! How do you keep doing that?' };
TRAINERS.dusk2 = { cls: 'Snare Admin', name: 'Dusk', look: 'admin', money: 80, team: [['stingulus', 39], ['saltjaw', 39], ['boomeroo', 41]], win: 'Dusk: Defeated again. Maybe it\'s time I changed sides.' };

function buildRegions() {
  REGIONS.forEach((R, i) => {
    const prev = i === 0 ? { map: 'opal', x: 12, y: 1 } : { map: REGIONS[i - 1].town.id, x: 11, y: 1 };
    const next = REGIONS[i + 1];
    for (const t of R.route.trainers) regTrainer(t);
    for (const t of R.gym.trainers) regTrainer(t);
    const L = R.leader;
    TRAINERS[L.id] = { cls: 'Leader', name: L.name, look: L.look, money: L.money, leader: true, music: L.music, items: L.items, team: L.team, win: L.winLine };
    MAPS[R.route.id] = routeMap(R, prev);
    MAPS[R.town.id] = townMap(R, next);
    MAPS[R.gym.id] = gymMap(R);
    MAPS[R.town.id + 'S'] = stationMap(R.town.id, 5, 7, FULL_STOCK, { look: R.town.visitor[0], text: R.town.visitor.slice(1) });
    MAPS[R.town.id + 'H1'] = houseMap(R.town.id, 5, 14, R.town.house1);
    MAPS[R.town.id + 'H2'] = houseMap(R.town.id, 18, 14, R.town.house2);
  });
  // open Opal Ridge's north road once Crake has been driven off
  const first = REGIONS[0].route.id;
  MAPS.opal.rows[0] = 'RRRRRRRRRRRRddRRRRRRRRRRRR';
  MAPS.opal.warps.push({ x: 12, y: 0, to: first, tx: 10, ty: 28 }, { x: 13, y: 0, to: first, tx: 11, ty: 28 });
  MAPS.opal.triggers = (MAPS.opal.triggers || []).concat([{ x: 12, y: 1, w: 2, h: 1, cond: () => !G.flags.boss, run: () => gateBlock(null, 'The track north is roped off. A sign reads: CLOSED WHILE THE SNARE GANG IS ABOUT.', 'down') }]);
  MAPS.opal.npcs.push({ id: 'onorth', x: 14, y: 1, dir: 'down', look: 'ranger', text: () => G.flags.boss ? ['Ranger: The track north is open again. It leads to Thunderhead, home of the Storm Lodge.'] : ['Ranger: Nobody goes north until the Snare Gang is dealt with.'] });
}
buildRegions();

/* =========================================================
   MORE WILDLINGS, spread across every route
   ========================================================= */
const L = (...a) => { const o = []; for (let i = 0; i < a.length; i += 2) o.push([a[i], a[i + 1]]); return o; };
addSpecies([
  ['emulet', { name: 'Emulet', types: ['Plain'], base: { hp: 48, atk: 52, def: 42, spd: 62 }, evo: [30, 'emurge'], art: ['emu', 0], catch: 140, xp: 66,
    learn: L(1, 'bump', 1, 'stare', 8, 'quickhop', 14, 'jab', 20, 'tailkick', 26, 'bowlover', 34, 'rampage'),
    dex: 'Stripy and fluffy. It can already outrun most bushwalkers before it is a month old.' }],
  ['emurge', { name: 'Emurge', types: ['Plain', 'Brawl'], base: { hp: 80, atk: 96, def: 68, spd: 104 }, art: ['emu', 1], catch: 45, xp: 190, mystic: '#d0e8ff',
    learn: L(1, 'bump', 1, 'stare', 8, 'quickhop', 14, 'jab', 20, 'tailkick', 26, 'bowlover', 34, 'rampage'),
    dex: 'Runs so fast that the wind itself trails behind it. Its drumming call can be heard for miles.' }],
  ['dinglet', { name: 'Dinglet', types: ['Plain'], base: { hp: 48, atk: 54, def: 44, spd: 58 }, evo: [30, 'dingorra'], art: ['dingo', 0], catch: 120, xp: 68,
    learn: L(1, 'bump', 1, 'grin', 8, 'swipe', 14, 'digclaw', 17, 'keennose', 20, 'quickhop', 26, 'bowlover', 30, 'moonbeam', 36, 'burrowbash'),
    dex: 'A curious golden pup. It yips at its own shadow and follows travellers for days.' }],
  ['dingorra', { name: 'Dingorra', types: ['Plain', 'Earth'], base: { hp: 80, atk: 96, def: 70, spd: 94 }, art: ['dingo', 1], catch: 45, xp: 195, mystic: '#c8e0ff',
    learn: L(1, 'bump', 1, 'grin', 8, 'swipe', 14, 'digclaw', 17, 'keennose', 20, 'quickhop', 26, 'bowlover', 30, 'moonbeam', 36, 'burrowbash'),
    dex: 'When it howls at the full moon, red dust swirls up around its paws. The whole outback falls silent.' }],
  ['turtleaf', { name: 'Turtleaf', types: ['Reef'], base: { hp: 52, atk: 44, def: 62, spd: 30 }, evo: [28, 'coralback'], art: ['turtle', 0], catch: 130, xp: 66,
    learn: L(1, 'bump', 1, 'hunker', 8, 'bubblejet', 14, 'billsplash', 20, 'digclaw', 28, 'burrowbash', 34, 'riptide', 40, 'kingtide'),
    dex: 'Hatches on moonlit beaches and races for the sea. Only the bravest make it to the waves.' }],
  ['coralback', { name: 'Coralback', types: ['Reef', 'Earth'], base: { hp: 92, atk: 80, def: 112, spd: 44 }, art: ['turtle', 1], catch: 40, xp: 200, mystic: '#ffd0c0',
    learn: L(1, 'bump', 1, 'hunker', 8, 'bubblejet', 14, 'billsplash', 20, 'digclaw', 28, 'burrowbash', 34, 'riptide', 40, 'kingtide'),
    dex: 'A whole living reef grows on its shell. Tiny fish follow it across the ocean for shelter.' }],
  ['goanlet', { name: 'Goanlet', types: ['Earth'], base: { hp: 48, atk: 54, def: 50, spd: 52 }, evo: [38, 'goannox'], art: ['goanna', 0], catch: 120, xp: 70,
    learn: L(1, 'swipe', 1, 'stare', 8, 'digclaw', 14, 'venomnip', 20, 'sandblast', 28, 'fangjab', 38, 'deathbite', 44, 'monolith'),
    dex: 'Flicks its forked tongue to taste the air. It climbs trees when startled, even if a person is the tree.' }],
  ['goannox', { name: 'Goannox', types: ['Earth', 'Venom'], base: { hp: 80, atk: 98, def: 80, spd: 84 }, art: ['goanna', 1], catch: 40, xp: 205, mystic: '#e0c0ff',
    learn: L(1, 'swipe', 1, 'stare', 8, 'digclaw', 14, 'venomnip', 20, 'sandblast', 28, 'fangjab', 38, 'deathbite', 44, 'monolith'),
    dex: 'Violet venom glows along its spine. Legends say it has guarded the same desert waterhole for centuries.' }],
  ['quollet', { name: 'Quollet', types: ['Venom'], base: { hp: 44, atk: 56, def: 40, spd: 62 }, evo: [38, 'quollstar'], art: ['quoll', 0], catch: 120, xp: 70,
    learn: L(1, 'swipe', 1, 'grin', 8, 'venomnip', 14, 'quickhop', 20, 'fangjab', 28, 'toxicooze', 38, 'deathbite'),
    dex: 'A spotted hunter that prowls the mangroves at night. Its bite is small but sharp.' }],
  ['quollstar', { name: 'Quollstar', types: ['Venom', 'Plain'], base: { hp: 72, atk: 96, def: 66, spd: 100 }, art: ['quoll', 1], catch: 40, xp: 200, mystic: '#c8f0ff',
    learn: L(1, 'swipe', 1, 'grin', 8, 'venomnip', 14, 'quickhop', 20, 'fangjab', 28, 'toxicooze', 38, 'deathbite'),
    dex: 'Its spots have turned into twinkling stars. On dark nights it looks like a piece of the sky is running through the trees.' }],
  ['dugling', { name: 'Dugling', types: ['Reef'], base: { hp: 60, atk: 42, def: 56, spd: 36 }, evo: [44, 'dugaia'], art: ['dugong', 0], catch: 110, xp: 72,
    learn: L(1, 'bump', 1, 'hunker', 8, 'bubblejet', 14, 'sapdrain', 20, 'billsplash', 28, 'gumleaf', 36, 'riptide', 44, 'vinelash'),
    dex: 'A gentle sea calf that grazes on seagrass all day. It hums happily while it eats.' }],
  ['dugaia', { name: 'Dugaia', types: ['Reef', 'Bush'], base: { hp: 104, atk: 78, def: 96, spd: 50 }, art: ['dugong', 1], catch: 35, xp: 210, mystic: '#b8ffd8',
    learn: L(1, 'bump', 1, 'hunker', 8, 'bubblejet', 14, 'sapdrain', 20, 'billsplash', 28, 'gumleaf', 36, 'riptide', 44, 'vinelash'),
    dex: 'A meadow of glowing seagrass grows along its back. Sailors say seeing one means calm seas for a year.' }]
]);
ART.emu = (p, s) => {
  const lg = '#8a7a6a';
  if (s === 0) {
    const cr = '#e8d8b0', bs = '#3a3028';
    p.ln([30, 50, 28, 61], 2, lg); p.ln([36, 50, 38, 61], 2, lg);
    p.b(34, 44, 12, 10, cr); p.ln([24, 40, 44, 38], 1.6, bs); p.ln([23, 45, 46, 44], 1.6, bs); p.ln([25, 50, 44, 49], 1.6, bs);
    p.e(25, 34, 3.5, 7, cr); p.b(23, 26, 6, 5.5, cr); p.ln([18, 25, 28, 24], 1.3, bs);
    p.p([17, 26, 12, 28, 17, 29], '#4a3a30'); p.eye(21, 24, 1.6);
  } else {
    const br = '#7a5a40', bd = '#5a4030', nk = '#6a7a9a', wn = '#c8e0ff';
    p.wisp(50, 58, 9, 0.1, wn); p.wisp(48, 52, 8, -0.2, '#e8f4ff'); p.wisp(14, 60, 7, 3.0, wn);
    p.ln([32, 46, 24, 54, 20, 61], 3, lg); p.ln([40, 46, 46, 54, 52, 60], 3, lg);
    p.b(38, 38, 15, 12, br); for (let i = 0; i < 6; i++) p.ln([27 + i * 4, 32, 25 + i * 4, 48], 1.2, bd);
    p.p([22, 34, 24, 10, 30, 10, 30, 34], nk);
    p.b(25, 9, 5.5, 5, nk); p.p([20, 8, 13, 10, 20, 11], '#3a3a40'); p.glowEye(24, 7, 1.7, '#ffd040');
    p.star(8, 22, 2, '#ffffff'); p.star(56, 18, 2, '#ffffff');
  }
};
ART.dingo = (p, s) => {
  const fu = '#d89a50', fd = '#a86e34', cr = '#f2dcb4', no = '#2a2020';
  if (s === 0) {
    p.p([42, 52, 54, 44, 56, 47, 46, 56], fu); p.e(55, 45, 2.5, 2, cr);
    p.b(28, 58, 4, 4, fd); p.b(40, 58, 4, 4, fd);
    p.b(35, 50, 11, 9, fu); p.e(32, 53, 6, 6, cr);
    p.p([22, 26, 26, 18, 29, 28], fu); p.p([30, 26, 34, 18, 36, 28], fu); p.p([24, 26, 26, 21, 28, 27], '#e8a890');
    p.b(28, 34, 9, 8, fu); p.b(20, 38, 6, 4.5, cr); p.e(15, 37, 2, 1.6, no);
    p.eye(26, 32, 1.8);
  } else {
    const sp = '#a8d8ff', moon = '#fff4c8';
    p.ci(44, 14, 11, moon);
    p.g.globalCompositeOperation = 'destination-out'; p.ci(49, 11, 9.5, moon); p.g.globalCompositeOperation = 'source-over';
    for (const [x, y] of [[8, 10], [58, 34], [26, 6]]) p.star(x, y, 2, '#ffffff');
    p.p([42, 46, 58, 34, 61, 38, 46, 52], fu); for (let a = 0; a < 4; a++) p.wisp(58, 34, 8, -1.6 + a * 0.45, a % 2 ? sp : '#e8f6ff');
    p.b(26, 58, 4.5, 5, fd); p.b(44, 58, 4.5, 5, fd);
    p.b(36, 46, 14, 10, fu); p.e(30, 49, 7, 7, cr);
    p.p([16, 16, 20, 6, 24, 18], fu); p.p([24, 15, 29, 6, 31, 18], fu); p.p([18, 15, 20, 10, 22, 16], '#e8a890');
    p.b(22, 24, 9, 8, fu, -0.4); p.p([14, 22, 6, 14, 10, 24, 16, 28], fu); p.p([8, 18, 12, 21, 9, 21], cr);
    p.e(7, 15, 2, 1.6, no); p.glowEye(20, 20, 1.9, '#9ad8ff');
    p.b(26, 58, 4, 4, fd);
  }
};
ART.turtle = (p, s) => {
  const sk = '#7ab08a', sd = '#4e8060', sh = '#5a8a5a', shd = '#3e6640', shl = '#8ac08a';
  if (s === 0) {
    p.e(18, 56, 6, 2.5, sk, 0.3); p.e(46, 57, 5, 2.2, sk, -0.3);
    p.b(34, 50, 15, 9, sh); for (const [x, y] of [[28, 48], [36, 46], [42, 50], [32, 53]]) p.e(x, y, 3.5, 2.2, shl, 0.4);
    p.ln([22, 50, 46, 50], 1, shd);
    p.b(16, 48, 6, 5, sk); p.eye(14, 46, 1.5); p.ln([10, 49, 14, 50], 1, sd);
  } else {
    const co = ['#ff8a7a', '#ffb070', '#f070b0'];
    for (const [x, y, c] of [[24, 30, 0], [32, 26, 1], [40, 28, 2], [46, 32, 0], [36, 30, 2]]) { p.ln([x, y + 8, x, y, x - 3, y - 4], 2, co[c]); p.ln([x, y, x + 3, y - 3], 1.6, co[c]); }
    for (const [x, y] of [[29, 32], [43, 34], [37, 27]]) p.ci(x, y, 1.6, '#c8fff4');
    p.e(14, 56, 9, 3, sk, 0.4); p.e(50, 58, 7, 2.5, sk, -0.3);
    p.b(34, 46, 20, 12, sh); p.ln([16, 48, 52, 48], 1.2, shd);
    p.b(12, 44, 8, 6.5, sk); p.glowEye(10, 41, 1.8, '#9af0ff'); p.ln([4, 46, 10, 47], 1, sd);
    p.star(6, 24, 2, '#ffffff'); p.star(58, 22, 2, '#ffffff');
  }
};
ART.goanna = (p, s) => {
  const sk = '#7a7060', sd = '#544c40', sp = '#d8c070', tg = '#d85a7a';
  if (s === 0) {
    p.p([40, 50, 62, 54, 62, 57, 40, 55], sd);
    p.b(28, 57, 3, 4, sd); p.b(42, 57, 3, 4, sd);
    p.b(33, 51, 12, 6, sk); for (const [x, y] of [[28, 49], [34, 48], [40, 50], [30, 53]]) p.ci(x, y, 1.3, sp);
    p.b(18, 49, 7, 4.5, sk); p.ln([5, 50, 11, 50], 1, tg); p.ln([5, 50, 3, 48], 1, tg); p.ln([5, 50, 3, 52], 1, tg);
    p.eye(17, 47, 1.5); p.b(22, 58, 3, 4, sk); p.b(36, 58, 3, 4, sk);
  } else {
    const vg = '#c070ff';
    p.p([40, 46, 63, 50, 63, 55, 40, 54], sd);
    p.b(24, 57, 5, 5, sd); p.b(46, 57, 5, 5, sd);
    p.b(34, 47, 16, 9, sk); for (let x = 22; x <= 46; x += 5) { p.ci(x, 41, 1.6, vg); p.r(x - 0.5, 40, 1, 1, '#ffffff'); }
    for (const [x, y] of [[28, 47], [36, 46], [42, 49], [32, 51]]) p.ci(x, y, 1.5, sp);
    p.b(15, 45, 9, 6, sk); p.ln([1, 47, 7, 47], 1.2, tg); p.ln([1, 47, -1, 45], 1, tg); p.ln([1, 47, -1, 49], 1, tg);
    p.glowEye(14, 42, 1.9, '#d8a0ff');
    p.b(19, 58, 4, 5, sk); p.b(38, 58, 4, 5, sk);
    p.star(8, 28, 2, '#f0e0ff'); p.star(56, 30, 2, '#f0e0ff');
  }
};
ART.quoll = (p, s) => {
  const fu = '#8a5a3a', fd = '#64402a', wh = '#f2f2f2', pk = '#e8a0a0';
  if (s === 0) {
    p.p([42, 50, 58, 44, 60, 48, 44, 55], fd);
    p.b(28, 57, 3.5, 4, fd); p.b(40, 57, 3.5, 4, fd);
    p.b(34, 50, 11, 8, fu); for (const [x, y] of [[28, 47], [34, 46], [40, 49], [31, 52], [38, 53]]) p.ci(x, y, 1.4, wh);
    p.b(25, 38, 2.5, 3, fu); p.b(31, 38, 2.5, 3, fu);
    p.b(23, 45, 8, 7, fu); p.b(15, 48, 5, 3.5, fu); p.e(11, 47, 1.6, 1.3, pk);
    p.ci(25, 47, 1.2, wh); p.eye(20, 43, 1.6);
  } else {
    // Quollstar: fur gone the deep blue of a night sky, every spot now a star
    const st = '#fff4c0', nf = '#46467e', nd = '#2e2e5a';
    p.p([42, 48, 60, 38, 62, 43, 46, 54], '#22224a'); for (const [x, y] of [[50, 44], [56, 41], [58, 39]]) p.star(x, y, 1.6, st);
    p.b(26, 57, 4.5, 5, nd); p.b(42, 57, 4.5, 5, nd);
    p.b(34, 47, 14, 10, nf); for (const [x, y] of [[26, 43], [33, 41], [40, 44], [29, 49], [37, 50], [44, 48]]) p.star(x, y, 2, st);
    p.b(23, 32, 3, 3.5, nf); p.b(30, 31, 3, 3.5, nf);
    p.b(21, 40, 9.5, 8.5, nf); p.b(12, 44, 6, 4, nf); p.e(7, 43, 1.8, 1.5, pk);
    p.glowEye(18, 37, 2, '#7ae0ff');
    p.star(8, 24, 2, st); p.star(54, 22, 2, st);
  }
};
ART.dugong = (p, s) => {
  const gy = '#9aa0aa', gd = '#6e7480', lt = '#c8ccd4', no = '#5a5e66';
  if (s === 0) {
    p.p([44, 48, 60, 42, 62, 54, 46, 54], gd);
    p.b(32, 50, 15, 9, gy); p.e(30, 54, 12, 4, lt);
    p.e(28, 58, 4, 2, gd, 0.5);
    p.b(16, 47, 7, 6, gy); p.e(10, 49, 3.5, 3, no); p.eye(17, 44, 1.5);
  } else {
    const sg = '#5ac87a', sl = '#9af0b0';
    for (let i = 0; i < 7; i++) { const x = 20 + i * 5; p.ln([x, 40, x - 2 + (i % 2) * 4, 30, x + (i % 3) - 1, 22], 1.6, i % 2 ? sg : sl); p.ci(x + (i % 3) - 1, 22, 1.2, '#e0fff0'); }
    p.p([46, 44, 62, 34, 63, 56, 48, 52], gd);
    p.b(32, 46, 19, 11, gy); p.e(29, 52, 15, 4.5, lt);
    p.e(26, 57, 5, 2.5, gd, 0.5);
    p.b(12, 44, 8.5, 7, gy); p.e(5, 46, 4, 3.5, no); p.glowEye(12, 41, 1.8, '#9affd0');
    p.star(6, 26, 2, '#ffffff'); p.star(58, 24, 2, '#ffffff');
  }
};
function addEnc(mapId, add) {
  const m = MAPS[mapId]; if (!m || !m.encounters) return;
  // keep exact weights in e.w, then round to whole percentages that total 100 (largest remainder, min 1)
  const E = m.encounters, k = (100 - add.reduce((s, e) => s + e.p, 0)) / 100;
  for (const e of E) e.w = (e.w == null ? e.p : e.w) * k;
  for (const e of add) E.push(Object.assign({}, e, { w: e.p }));
  normEnc(E);
}
function dropEnc(mapId, sps) {
  const m = MAPS[mapId]; if (!m || !m.encounters) return;
  m.encounters = m.encounters.filter(e => !sps.includes(e.sp));
  for (const e of m.encounters) if (e.w == null) e.w = e.p;
  normEnc(m.encounters);
}
function normEnc(E) {
  const tot = E.reduce((s, e) => s + e.w, 0), ex = e => e.w / tot * 100;
  for (const e of E) e.p = Math.max(1, Math.floor(ex(e)));
  let d = 100 - E.reduce((s, e) => s + e.p, 0);
  const order = E.slice().sort((a, b) => (ex(b) - b.p) - (ex(a) - a.p));
  for (let i = 0; d > 0; i = (i + 1) % order.length, d--) order[i].p++;
  while (d < 0) { const big = E.reduce((a, b) => b.p > a.p ? b : a); big.p--; d++; }
}
addSpecies([
  ['seadrift', { name: 'Seadrift', types: ['Reef', 'Bush'], base: { hp: 46, atk: 42, def: 52, spd: 50 }, evo: [36, 'seadryad'], art: ['seadragon', 0], catch: 90, xp: 70,
    learn: L(1, 'bubblejet', 1, 'hunker', 8, 'leafflick', 14, 'sapdrain', 20, 'billsplash', 28, 'gumleaf', 36, 'riptide', 42, 'vinelash'),
    dex: 'Drifts among the kelp looking exactly like a piece of seaweed. Even other Wildlings rarely notice it.' }],
  ['seadryad', { name: 'Seadryad', types: ['Reef', 'Bush'], base: { hp: 78, atk: 76, def: 86, spd: 92 }, art: ['seadragon', 1], catch: 30, xp: 210, mystic: '#c8ffe0',
    learn: L(1, 'bubblejet', 1, 'hunker', 8, 'leafflick', 14, 'sapdrain', 20, 'billsplash', 28, 'gumleaf', 36, 'riptide', 42, 'vinelash'),
    dex: 'Its leafy fronds glow softly in the deep. Divers who glimpse one swear it was dancing.' }],
  ['flitlet', { name: 'Flitlet', types: ['Sky'], base: { hp: 40, atk: 50, def: 38, spd: 64 }, evo: [26, 'ghostwing'], art: ['ghostbat', 0], catch: 150, xp: 62,
    learn: L(1, 'peck', 1, 'stare', 6, 'winggust', 12, 'quickhop', 18, 'fangjab', 24, 'swoop', 30, 'moonbeam'),
    dex: 'A pale little bat with enormous ears. It can hear a beetle walking from the other side of a cave.' }],
  ['ghostwing', { name: 'Ghostwing', types: ['Sky', 'Venom'], base: { hp: 70, atk: 90, def: 62, spd: 104 }, art: ['ghostbat', 1], catch: 45, xp: 185, mystic: '#e0e0ff',
    learn: L(1, 'peck', 1, 'stare', 6, 'winggust', 12, 'quickhop', 18, 'fangjab', 24, 'swoop', 30, 'moonbeam', 36, 'deathbite'),
    dex: 'Glides through the night like a spirit, trailing pale mist. Old caves echo with its silent wingbeats.' }],
  ['ringling', { name: 'Ringling', types: ['Venom', 'Reef'], base: { hp: 40, atk: 54, def: 40, spd: 62 }, evo: [36, 'octavenom'], art: ['octopus', 0], catch: 120, xp: 68,
    learn: L(1, 'venomnip', 1, 'stare', 8, 'bubblejet', 14, 'websnare', 20, 'fangjab', 28, 'toxicooze', 36, 'deathbite'),
    dex: 'Tiny and shy, it hides in rock pools. When frightened, bright blue rings flash across its skin.' }],
  ['octavenom', { name: 'Octavenom', types: ['Venom', 'Reef'], base: { hp: 70, atk: 98, def: 66, spd: 96 }, art: ['octopus', 1], catch: 40, xp: 200, mystic: '#a8d0ff',
    learn: L(1, 'venomnip', 1, 'stare', 8, 'bubblejet', 14, 'websnare', 20, 'fangjab', 28, 'toxicooze', 36, 'deathbite'),
    dex: 'Its electric-blue rings pulse like a heartbeat. The whole reef goes quiet when it unfurls its arms.' }]
]);
ART.seadragon = (p, s) => {
  const bd = '#c8b050', bdd = '#9a8434', lf = '#a8c858', ld = '#7a9a3a', ey = '#3a2a20';
  const leaf = (x, y, a, c, len) => p.e(x + Math.cos(a) * len, y + Math.sin(a) * len, len, len * 0.4, c, a);
  if (s === 0) {
    p.ln([40, 40, 48, 48, 50, 56, 46, 60], 2.5, bdd);
    for (const [x, y, a] of [[30, 34, -1.8], [38, 36, -1.2], [42, 46, 0.4], [26, 44, 2.2]]) leaf(x, y, a, lf, 4);
    p.e(34, 40, 9, 5, bd, 0.3); p.p([24, 34, 12, 36, 24, 38], bd); p.eye(24, 35, 1.4, ey);
  } else {
    const gl = '#b8ffd0', g2 = '#e8fff4';
    p.ln([42, 36, 52, 46, 54, 56, 48, 62], 3.2, bdd);
    for (const [x, y, a] of [[28, 26, -1.9], [36, 26, -1.4], [44, 30, -0.9], [48, 42, 0.2], [52, 52, 0.6], [26, 40, 2.3], [34, 46, 1.8]]) leaf(x, y, a, a > 1.5 || a < -1.6 ? gl : lf, 6);
    for (const [x, y] of [[8, 12], [58, 14], [10, 50]]) p.ci(x, y, 1.6, g2);
    p.e(35, 36, 12, 6.5, bd, 0.3); p.ln([26, 34, 44, 40], 1, bdd);
    p.p([24, 30, 6, 32, 24, 35], bd); p.glowEye(23, 31, 1.8, '#7affd0');
    p.star(14, 24, 2, '#ffffff');
  }
};
ART.ghostbat = (p, s) => {
  const fu = '#d8d8e0', fd = '#a8a8b8', mb = '#b8b8cc', md = '#8888a0', ear = '#e8c0c8';
  if (s === 0) {
    p.p([30, 40, 8, 30, 12, 40, 6, 46, 18, 48, 30, 48], mb); p.p([36, 40, 58, 30, 54, 40, 60, 46, 48, 48, 36, 48], mb);
    p.ln([30, 42, 10, 32], 1, md); p.ln([36, 42, 56, 32], 1, md);
    p.b(33, 44, 6, 7, fu); p.e(29, 32, 3, 6, ear, -0.3); p.e(37, 32, 3, 6, ear, 0.3);
    p.b(33, 38, 5.5, 5, fu); p.eye(31, 37, 1.3); p.eye(35.5, 37, 1.3);
  } else {
    const wi = '#e8e8ff';
    for (let a = 0; a < 5; a++) p.wisp(32 - 8 + a * 4, 54, 9, 1.4 + (a - 2) * 0.15, a % 2 ? wi : '#c8c8f0');
    p.p([30, 34, 2, 14, 8, 28, 0, 36, 12, 40, 6, 48, 22, 46, 30, 46], mb); p.p([36, 34, 64, 14, 58, 28, 64, 36, 54, 40, 60, 48, 44, 46, 36, 46], mb);
    p.ln([30, 38, 4, 16], 1, md); p.ln([30, 40, 2, 36], 1, md); p.ln([36, 38, 62, 16], 1, md); p.ln([36, 40, 62, 36], 1, md);
    for (const [x, y] of [[12, 24], [52, 24], [20, 40], [46, 40]]) p.star(x, y, 1.6, '#ffffff');
    p.b(33, 42, 7, 8, fu); p.e(28, 26, 3.5, 7.5, ear, -0.3); p.e(38, 26, 3.5, 7.5, ear, 0.3);
    p.b(33, 34, 6.5, 6, fu); p.glowEye(30.5, 33, 1.6, '#a8a0ff'); p.glowEye(35.5, 33, 1.6, '#a8a0ff');
  }
};
ART.octopus = (p, s) => {
  const bd = '#e8c870', bdd = '#b8984a', rg = '#3a6af0';
  if (s === 0) {
    for (let i = 0; i < 5; i++) { const x = 22 + i * 5; p.ln([x, 46, x - 3 + (i % 2) * 6, 54, x + (i % 2 ? -2 : 2), 60], 2, bdd); }
    p.b(32, 40, 11, 10, bd);
    for (const [x, y] of [[28, 36], [36, 34], [32, 42], [38, 41]]) p.ring(x, y, 1.6, 1, rg);
    p.eye(27, 44, 1.5); p.eye(35, 44, 1.5);
  } else {
    const glow = '#5ab0ff';
    for (let i = 0; i < 7; i++) { const x = 14 + i * 6; p.ln([x + 4, 42, x - 4 + (i % 2) * 8, 52, x + 2, 58, x - 2, 63], 2.6, bdd); p.ring(x - 1, 54, 1.4, 1, glow); }
    p.b(33, 32, 15, 14, bd);
    for (const [x, y] of [[26, 26], [34, 22], [40, 28], [30, 34], [38, 36], [24, 36]]) { p.ring(x, y, 2.2, 1.2, glow); p.r(x - 0.5, y - 0.5, 1, 1, '#e0f4ff'); }
    p.glowEye(27, 40, 1.8, '#7ad0ff'); p.glowEye(37, 40, 1.8, '#7ad0ff');
    p.star(8, 14, 2, '#ffffff'); p.star(58, 16, 2, '#ffffff');
  }
};
addEnc('woods', [{ sp: 'flitlet', min: 6, max: 8, p: 7 }]);
addEnc('route3', [{ sp: 'ringling', min: 12, max: 14, p: 6 }, { sp: 'seadrift', min: 12, max: 14, p: 4 }]);
addEnc('route4', [{ sp: 'geckopal', min: 18, max: 21, p: 6 }, { sp: 'rangling', min: 18, max: 20, p: 6 }]);
addEnc('route6', [{ sp: 'flitlet', min: 28, max: 30, p: 6 }]);
addEnc('route7', [{ sp: 'ringling', min: 32, max: 34, p: 8 }]);
addEnc('route8', [{ sp: 'wallarang', min: 36, max: 38, p: 6 }, { sp: 'ghostwing', min: 37, max: 39, p: 5 }]);
addEnc('route9', [{ sp: 'seadrift', min: 39, max: 42, p: 8 }]);
addEnc('route3', [{ sp: 'turtleaf', min: 12, max: 15, p: 12 }]);
addEnc('route4', [{ sp: 'emulet', min: 18, max: 21, p: 12 }, { sp: 'dinglet', min: 19, max: 21, p: 10 }, { sp: 'goanlet', min: 19, max: 21, p: 8 }]);
addEnc('route5', [{ sp: 'dinglet', min: 24, max: 27, p: 8 }]);
addEnc('route7', [{ sp: 'quollet', min: 32, max: 34, p: 12 }]);
addEnc('route8', [{ sp: 'goanlet', min: 36, max: 38, p: 10 }, { sp: 'emurge', min: 37, max: 39, p: 6 }]);
addEnc('route9', [{ sp: 'dugling', min: 39, max: 42, p: 12 }, { sp: 'coralback', min: 40, max: 42, p: 6 }]);

/* =========================================================
   BATCH: possum, numbat, bull ant, pelican, flying fox, eagle
   ========================================================= */
Object.assign(MOVES, {
  skystrike: { name: 'Sky Strike', type: 'Sky', pow: 90, acc: 90, pp: 10 },
  pincergrip: { name: 'Pincer Grip', type: 'Brawl', pow: 70, acc: 100, pp: 15, sec: { stat: 'def', n: -1, p: 0.2 } },
  scoopdive: { name: 'Scoop Dive', type: 'Reef', pow: 70, acc: 100, pp: 15 }
});
Object.assign(MOVE_INFO, {
  skystrike: 'Climbs high, then strikes from the sun.', pincergrip: 'Clamps down hard. May lower Defence.',
  scoopdive: 'Plunges in and scoops the foe up.'
});
addSpecies([
  ['possip', { name: 'Possip', types: ['Plain'], base: { hp: 44, atk: 44, def: 40, spd: 56 }, evo: [22, 'lumitail'], art: ['possum', 0], catch: 190, xp: 56,
    learn: L(1, 'bump', 1, 'stare', 6, 'quickhop', 10, 'zap', 15, 'swipe', 20, 'staticsnap', 26, 'glidespark', 32, 'bowlover', 40, 'thunderclap'),
    dex: 'It sneaks into roofs at night and raids the fruit bowl. Its huge eyes see perfectly in the dark.' }],
  ['lumitail', { name: 'Lumitail', types: ['Plain', 'Volt'], base: { hp: 72, atk: 84, def: 66, spd: 98 }, art: ['possum', 1], catch: 60, xp: 168, mystic: '#fff080',
    learn: L(1, 'bump', 1, 'stare', 6, 'quickhop', 10, 'zap', 15, 'swipe', 20, 'staticsnap', 26, 'glidespark', 32, 'bowlover', 40, 'thunderclap'),
    dex: 'It runs along power lines and soaks up their charge. Its tail glows like a lantern over sleeping towns.' }],
  ['numbling', { name: 'Numbling', types: ['Earth'], base: { hp: 44, atk: 50, def: 44, spd: 58 }, evo: [27, 'stripestral'], art: ['numbat', 0], catch: 150, xp: 62,
    learn: L(1, 'swipe', 1, 'grin', 7, 'digclaw', 12, 'quickhop', 18, 'mudsplash', 24, 'sandblast', 30, 'burrowbash', 36, 'moonbeam', 42, 'monolith'),
    dex: 'It licks up thousands of termites a day with a long sticky tongue. The stripes help it vanish in dappled light.' }],
  ['stripestral', { name: 'Stripestral', types: ['Earth', 'Plain'], base: { hp: 74, atk: 90, def: 72, spd: 96 }, art: ['numbat', 1], catch: 50, xp: 180, mystic: '#ffe8a0',
    learn: L(1, 'swipe', 1, 'grin', 7, 'digclaw', 12, 'quickhop', 18, 'mudsplash', 24, 'sandblast', 30, 'burrowbash', 36, 'moonbeam', 42, 'monolith'),
    dex: 'Its stripes shine like bands of sunset. Old stories say it guards the paths between termite cities.' }],
  ['antick', { name: 'Antick', types: ['Venom'], base: { hp: 38, atk: 58, def: 46, spd: 52 }, evo: [28, 'mandibull'], art: ['bullant', 0], catch: 170, xp: 60,
    learn: L(1, 'venomnip', 1, 'stare', 8, 'jab', 13, 'fangjab', 19, 'pincergrip', 25, 'toxicooze', 32, 'flex', 38, 'deathbite', 44, 'rampage'),
    dex: 'Small, but it charges anything that comes near its nest. Its sting hurts for hours.' }],
  ['mandibull', { name: 'Mandibull', types: ['Venom', 'Brawl'], base: { hp: 72, atk: 108, def: 86, spd: 74 }, art: ['bullant', 1], catch: 45, xp: 190, mystic: '#c8ff60',
    learn: L(1, 'venomnip', 1, 'stare', 8, 'jab', 13, 'fangjab', 19, 'pincergrip', 25, 'toxicooze', 32, 'flex', 38, 'deathbite', 44, 'rampage'),
    dex: 'Its jaws turned to green crystal. It can lift a boulder a hundred times its weight and never backs down.' }],
  ['scoopling', { name: 'Scoopling', types: ['Reef', 'Sky'], base: { hp: 52, atk: 48, def: 46, spd: 42 }, evo: [30, 'pelagrand'], art: ['pelican', 0], catch: 160, xp: 64,
    learn: L(1, 'peck', 1, 'hunker', 6, 'bubblejet', 12, 'winggust', 17, 'scoopdive', 24, 'swoop', 30, 'riptide', 34, 'spearbill', 38, 'skystrike', 46, 'kingtide'),
    dex: 'It waits on jetties for fishermen to share. Its stretchy pouch holds more than its stomach.' }],
  ['pelagrand', { name: 'Pelagrand', types: ['Reef', 'Sky'], base: { hp: 90, atk: 86, def: 78, spd: 70 }, art: ['pelican', 1], catch: 45, xp: 185, mystic: '#80e0ff',
    learn: L(1, 'peck', 1, 'hunker', 6, 'bubblejet', 12, 'winggust', 17, 'scoopdive', 24, 'swoop', 30, 'riptide', 34, 'spearbill', 38, 'skystrike', 46, 'kingtide'),
    dex: 'Its pouch carries a glowing orb of sea water that never spills. Sailors follow it home through storms.' }],
  ['pteroo', { name: 'Pteroo', types: ['Bush'], base: { hp: 46, atk: 50, def: 42, spd: 60 }, evo: [33, 'pterolune'], art: ['flyingfox', 0], catch: 150, xp: 66,
    learn: L(1, 'peck', 1, 'grin', 7, 'leafflick', 12, 'winggust', 18, 'sapdrain', 24, 'swoop', 30, 'gumleaf', 36, 'skystrike', 42, 'vinelash'),
    dex: 'Thousands roost together in riverside trees, squabbling all day. At dusk they fly off to find ripe fruit.' }],
  ['pterolune', { name: 'Pterolune', types: ['Bush', 'Sky'], base: { hp: 76, atk: 86, def: 70, spd: 98 }, art: ['flyingfox', 1], catch: 45, xp: 185, mystic: '#ffd890',
    learn: L(1, 'peck', 1, 'grin', 7, 'leafflick', 12, 'winggust', 18, 'sapdrain', 24, 'swoop', 30, 'gumleaf', 36, 'skystrike', 42, 'vinelash'),
    dex: 'It flies only under the full moon. Seeds it scatters sprout into forests overnight.' }],
  ['wedgling', { name: 'Wedgling', types: ['Sky'], base: { hp: 46, atk: 58, def: 42, spd: 56 }, evo: [22, 'wedgetalon'], art: ['eagle', 0], catch: 90, xp: 74,
    learn: L(1, 'peck', 1, 'stare', 8, 'winggust', 14, 'jab', 20, 'swoop', 27, 'tailkick', 33, 'divebomb', 39, 'skystrike', 45, 'starpunch'),
    dex: 'Even as a fluffy chick it glares at anything that moves. It practises pouncing on sticks.' }],
  ['wedgetalon', { name: 'Wedgetalon', types: ['Sky'], base: { hp: 62, atk: 82, def: 56, spd: 76 }, evo: [40, 'aquilarch'], art: ['eagle', 2], catch: 50, xp: 145,
    learn: L(1, 'peck', 1, 'stare', 8, 'winggust', 14, 'jab', 20, 'swoop', 27, 'tailkick', 33, 'divebomb', 39, 'skystrike', 45, 'starpunch'),
    dex: 'Its mottled brown feathers are still growing in, but its wedge tail already steers like a rudder. It hunts kangaroos twice its size.' }],
  ['aquilarch', { name: 'Aquilarch', types: ['Sky', 'Brawl'], base: { hp: 84, atk: 110, def: 74, spd: 96 }, art: ['eagle', 1], catch: 30, xp: 235, mystic: '#ffe070',
    learn: L(1, 'peck', 1, 'stare', 8, 'winggust', 14, 'jab', 20, 'swoop', 27, 'tailkick', 33, 'divebomb', 39, 'skystrike', 45, 'starpunch'),
    dex: 'It rides thermals so high it brushes the stars. Its golden talons can snatch lightning from a cloud.' }]
]);
ART.possum = (p, s) => {
  const fu = '#8a8a94', fl = '#9a9aa4', be = '#d8d0c8', tl = '#2a2a30', pk = '#e8b0b8';
  if (s === 0) {
    p.ln([42, 52, 52, 50, 58, 42, 56, 34], 5, tl);
    p.b(36, 48, 11, 10, fu); p.e(32, 50, 6, 7, be);
    p.e(28, 59, 4, 2, '#6a6a74'); p.e(42, 59, 4, 2, '#6a6a74');
    p.e(19, 27, 3, 4.5, fl, -0.3); p.e(30, 27, 3, 4.5, fl, 0.3); p.e(19, 28, 1.5, 2.5, pk, -0.3); p.e(30, 28, 1.5, 2.5, pk, 0.3);
    p.b(24, 36, 9, 8, fl); p.e(18, 40, 4.5, 3, be); p.ci(14, 39, 1.6, '#e88a9a');
    p.eye(20, 35, 2.3); p.eye(27, 35, 2.1);
  } else {
    const gl = '#ffe860', g2 = '#fff8c0';
    p.ln([42, 46, 56, 44, 62, 30, 58, 16], 7, '#2a2a38');
    p.ln([50, 32, 55, 27, 52, 23, 58, 18], 1.2, gl);
    p.ci(58, 15, 4.5, gl); p.ci(58, 15, 2, g2); p.wisp(58, 10, 8, -1.5, g2);
    p.b(36, 46, 13, 12, '#8a8aa0'); p.e(31, 48, 7, 8, be);
    p.e(27, 59, 5, 2.2, '#6a6a80'); p.e(43, 59, 5, 2.2, '#6a6a80');
    p.e(16, 19, 3.5, 5.5, fl, -0.3); p.e(29, 19, 3.5, 5.5, fl, 0.3); p.e(16, 20, 1.8, 3, pk, -0.3); p.e(29, 20, 1.8, 3, pk, 0.3);
    p.b(22, 30, 10, 9, '#9a9ab0'); p.e(15, 35, 5, 3.5, be); p.ci(11, 34, 1.8, '#e88a9a');
    p.glowEye(18, 29, 2.4, gl); p.glowEye(26, 29, 2.2, gl);
    for (const [x, y] of [[6, 14], [44, 8], [8, 50], [52, 56]]) p.star(x, y, 1.8, g2);
  }
};
ART.numbat = (p, s) => {
  const rb = '#b8683a', hd = '#c87a48', dk = '#7a4a2a', st = '#f0e8d8', ln = '#3a2418';
  if (s === 0) {
    p.e(52, 42, 5, 10, '#8a5a3a', -0.5);
    p.b(36, 48, 13, 8, rb);
    for (const x of [38, 42, 46]) p.r(x, 42, 1.6, 10, st);
    p.r(26, 54, 3, 6, dk); p.r(43, 54, 3, 6, dk);
    p.e(25, 38, 2, 3, '#a85a30');
    p.b(22, 44, 7, 6, hd); p.p([16, 42, 7, 46, 16, 48], hd); p.ci(7, 46, 1.2, '#2a1a14');
    p.ln([13, 42, 26, 40], 1.2, ln); p.eye(20, 42, 1.5);
  } else {
    const gl = '#fff0b0', am = '#ffb040';
    p.e(53, 28, 7, 15, '#8a5a3a', -0.4); p.wisp(55, 14, 10, -1.3, '#ffd890');
    p.b(34, 44, 17, 11, rb);
    for (const x of [36, 41, 46]) p.r(x, 35, 2, 15, gl);
    p.r(21, 52, 4, 8, dk); p.r(42, 52, 4, 8, dk);
    p.gem(28, 33, 2.4, am); p.gem(33, 32, 2, am);
    p.e(21, 30, 2.5, 4, '#a85a30');
    p.b(17, 38, 8, 7, hd); p.p([10, 36, 1, 41, 10, 43], hd); p.ci(2, 41, 1.4, '#2a1a14');
    p.ln([8, 36, 22, 33], 1.4, ln); p.glowEye(15, 36, 1.9, '#ffd060');
    for (const [x, y] of [[8, 20], [40, 14], [60, 50], [6, 54]]) p.star(x, y, 1.8, '#ffffff');
  }
};
ART.bullant = (p, s) => {
  const ab = '#2a2026', th = '#c84a2a', hd = '#d85a30', mj = '#e8c040', lg = '#3a2a2a';
  if (s === 0) {
    p.ln([32, 48, 26, 58], 1.5, lg); p.ln([36, 49, 36, 59], 1.5, lg); p.ln([40, 49, 46, 58], 1.5, lg);
    p.b(46, 46, 9, 8, ab); p.p([54, 47, 60, 49, 54, 51], mj);
    p.b(34, 46, 6, 5, th);
    p.ln([22, 36, 18, 28, 12, 26], 1.2, lg);
    p.b(24, 42, 7, 7, hd);
    p.p([18, 44, 7, 45, 10, 42], mj); p.p([18, 48, 7, 52, 13, 50], mj);
    p.eye(22, 40, 1.6);
  } else {
    const cr = '#a8f060', gl = '#c8ff40';
    p.wisp(60, 46, 8, 0.2, cr); p.wisp(58, 52, 7, 0.8, '#d8ff90');
    p.ln([36, 46, 30, 60], 2.2, lg); p.ln([40, 47, 40, 61], 2.2, lg); p.ln([44, 47, 50, 60], 2.2, lg);
    p.b(48, 44, 12, 11, '#2a2030'); p.e(48, 39, 6, 2, '#6a4a8a');
    p.b(34, 40, 8, 7, '#c83a2a');
    p.ln([30, 42, 22, 50, 16, 46], 2.4, lg);
    p.ln([20, 24, 14, 14, 8, 12], 1.4, lg); p.ln([24, 24, 22, 12, 18, 8], 1.4, lg); p.ci(8, 12, 1.8, gl); p.ci(18, 8, 1.8, gl);
    p.b(22, 32, 9, 9, '#d84a2a');
    p.p([14, 33, 1, 30, 5, 38], cr); p.p([14, 38, 1, 44, 8, 44], cr); p.gem(4, 34, 1.8, '#e8ffb0'); p.gem(4, 43, 1.8, '#e8ffb0');
    p.glowEye(19, 30, 2, gl);
    for (const [x, y] of [[40, 10], [58, 24], [10, 58]]) p.star(x, y, 1.8, '#ffffff');
  }
};
ART.pelican = (p, s) => {
  const wh = '#ececf0', gr = '#b8b8c0', bk = '#3a3a44', bl = '#f0b860', po = '#f8d090', lg = '#e8a050';
  if (s === 0) {
    p.ln([34, 54, 33, 61], 2, lg); p.ln([40, 54, 41, 61], 2, lg);
    p.b(36, 46, 11, 11, wh); p.e(41, 46, 8, 7, gr, 0.3); p.e(47, 49, 4, 4, bk);
    p.e(30, 39, 4, 6, wh);
    p.b(28, 31, 7, 6, '#f6f6f8');
    p.p([22, 30, 4, 36, 22, 34], bl); p.p([22, 34, 5, 36, 12, 43, 22, 39], po);
    p.eye(28, 29, 1.4);
  } else {
    const gl = '#7ad8ff', g2 = '#e0ffff';
    p.wisp(50, 60, 10, 0, gl); p.wisp(10, 58, 8, 3.1, '#b0ecff');
    p.p([38, 36, 63, 18, 61, 30, 57, 42, 44, 48], '#d8d8e4'); p.p([56, 20, 63, 18, 61, 28], bk);
    p.ln([36, 54, 35, 61], 2.4, lg); p.ln([42, 54, 43, 61], 2.4, lg);
    p.b(36, 46, 13, 12, '#f6f6fa');
    p.e(27, 32, 4.5, 9, wh);
    p.b(26, 21, 7, 6, '#ffffff'); p.star(30, 12, 1.8, '#f8e0a0');
    p.p([20, 18, 0, 26, 20, 24], bl); p.p([20, 24, 1, 27, 8, 38, 20, 31], po);
    p.ci(11, 31, 3.4, gl); p.ci(10, 30, 1.3, g2);
    p.glowEye(26, 19, 1.7, '#60d8ff');
    for (const [x, y] of [[6, 10], [44, 6], [58, 52]]) p.star(x, y, 1.8, g2);
  }
};
ART.flyingfox = (p, s) => {
  const wg = '#4a3a34', bd = '#5a463a', mn = '#d88a3a', hd = '#6a5040', ft = '#e84a6a';
  if (s === 0) {
    p.ln([31, 54, 30, 60], 1.5, '#2a1a14'); p.ln([37, 54, 38, 60], 1.5, '#2a1a14');
    p.e(41, 44, 9, 12, wg, 0.2); p.ln([40, 34, 46, 54], 1, '#2a1a1a');
    p.b(34, 45, 8, 11, bd);
    p.b(30, 33, 8, 6, mn);
    p.e(27, 22, 2, 3.5, wg, -0.2);
    p.b(24, 30, 7, 6, hd); p.p([18, 29, 10, 32, 18, 35], hd); p.ci(10, 32, 1, '#1a1010');
    p.eye(21, 28, 1.6);
    p.ci(23, 49, 3, ft); p.r(23, 45, 1, 2, '#4a8a3a');
  } else {
    const gl = '#ffd060', fr = '#ff6a9a', lf = '#8ae070';
    p.ring(34, 18, 13, 1.4, '#fff4c0');
    p.p([30, 30, 2, 20, 6, 32, 0, 42, 12, 40, 16, 52, 30, 46], '#4a3a4a'); p.p([38, 30, 62, 20, 58, 32, 64, 42, 52, 40, 48, 52, 38, 46], '#4a3a4a');
    p.ln([30, 32, 4, 22], 1, '#2a1a2a'); p.ln([30, 36, 2, 40], 1, '#2a1a2a'); p.ln([38, 32, 60, 22], 1, '#2a1a2a'); p.ln([38, 36, 62, 40], 1, '#2a1a2a');
    p.b(34, 42, 8, 11, bd);
    p.b(34, 30, 8, 6, '#f0a040');
    p.e(31, 16, 2, 4, wg, -0.2); p.e(37, 16, 2, 4, wg, 0.2);
    p.b(32, 23, 7, 6, hd); p.p([26, 23, 19, 26, 26, 28], hd); p.ci(19, 26, 1.1, '#1a1010');
    p.glowEye(30, 21, 1.8, gl);
    p.ci(28, 55, 3, fr); p.ci(40, 55, 3, fr); p.ci(28, 54, 1, '#ffd0e0'); p.ci(40, 54, 1, '#ffd0e0');
    p.wisp(12, 52, 8, 2.4, lf); p.wisp(54, 52, 8, 0.7, lf);
    for (const [x, y] of [[10, 10], [56, 8], [6, 56]]) p.star(x, y, 1.8, '#ffffff');
  }
};
ART.eagle = (p, s) => {
  const br = '#7a5434', dk = '#5a3a24', ch = '#a8805a', hd = '#8a6040', bk = '#d8c050';
  if (s === 0) {
    // Wedgling: a fluffy downy chick, mostly head and fluff, with its first brown pin-feathers on the wings
    const dn = '#ece4d2', dd = '#d4c8b0', dw = '#f6f2e8';
    p.p([44, 50, 54, 52, 54, 57, 44, 55], '#a08a6a');
    p.b(34, 47, 12, 11, dn); p.e(41, 47, 6, 8, dd, 0.3); p.e(30, 49, 6, 7, dw);
    p.ln([39, 44, 45, 50], 1.3, br); p.ln([40, 48, 46, 53], 1.3, br);
    p.r(28, 56, 3, 3, '#d8c8a0'); p.r(35, 56, 3, 3, '#d8c8a0'); p.r(27, 59, 5, 1.5, '#e8c040'); p.r(34, 59, 5, 1.5, '#e8c040');
    p.b(26, 32, 9.5, 8.5, dn);
    p.p([18, 31, 12, 34, 16, 37, 19, 36], bk); p.p([12, 34, 12, 37, 14, 36], '#3a3a3a');
    p.ln([20, 27, 28, 26], 1.3, '#5a4a38'); p.eye(23.5, 30.5, 1.9);
  } else if (s === 2) {
    // Wedgetalon: a mottled juvenile, wings half-raised, wedge tail out behind
    p.p([42, 46, 60, 50, 58, 60, 46, 56], dk);
    p.p([40, 36, 60, 22, 58, 32, 50, 44], '#5a3a24'); p.ln([44, 34, 56, 26], 1, ch);
    p.b(34, 44, 11, 12, br); p.e(31, 47, 6, 8, ch);
    for (const [x, y] of [[30, 44], [33, 49], [29, 51], [35, 45], [39, 40]]) p.ci(x, y, 1, '#c8a070');
    p.r(28, 55, 4, 4, '#d8c8a0'); p.r(36, 55, 4, 4, '#d8c8a0'); p.r(27, 59, 6, 1.5, '#e8c040'); p.r(35, 59, 6, 1.5, '#e8c040');
    p.b(28, 29, 7, 6, hd); p.e(32, 31, 4, 3, '#c8a070');
    p.p([22, 27, 15, 31, 19, 34, 22, 32], bk); p.p([15, 31, 15, 34, 17, 33], '#3a3a3a');
    p.ln([23, 25, 30, 24], 1.4, '#2a1408'); p.eye(26, 27, 1.6);
  } else {
    const gd = '#e8b050', gl = '#ffd040', wi = '#e0f0ff';
    p.wisp(6, 48, 10, 2.8, wi); p.wisp(58, 48, 10, 0.3, wi);
    p.p([36, 34, 64, 6, 62, 18, 58, 28, 52, 38, 44, 46], '#4a3020'); p.p([30, 34, 2, 6, 4, 18, 8, 28, 14, 38, 24, 46], '#4a3020');
    for (const [x, y] of [[62, 10], [56, 24], [2, 10], [8, 24]]) p.star(x, y, 1.8, gd);
    p.p([28, 52, 40, 52, 44, 62, 24, 62], '#3a2418');
    p.b(34, 44, 10, 12, dk); p.e(32, 46, 6, 8, '#6a4a30');
    p.r(28, 55, 3, 3, gd); p.r(37, 55, 3, 3, gd);
    p.e(33, 29, 7, 5, gd);
    p.b(30, 25, 7, 6, '#6a4630');
    p.p([24, 23, 17, 27, 21, 30, 24, 29], '#f0d060'); p.p([17, 27, 17, 30, 19, 29], '#3a3a3a');
    p.ln([25, 21, 33, 20], 1.4, '#2a1408'); p.glowEye(28, 23, 1.8, gl);
    p.star(32, 6, 2.2, '#ffffff');
  }
};
addEnc('woods', [{ sp: 'possip', min: 5, max: 7, p: 8 }]);
addEnc('route4', [{ sp: 'possip', min: 18, max: 20, p: 5 }, { sp: 'numbling', min: 18, max: 21, p: 8 }, { sp: 'antick', min: 19, max: 21, p: 7 }]);
addEnc('route3', [{ sp: 'scoopling', min: 12, max: 15, p: 8 }]);
addEnc('route5', [{ sp: 'pteroo', min: 24, max: 27, p: 8 }]);
addEnc('route6', [{ sp: 'pteroo', min: 28, max: 30, p: 7 }, { sp: 'wedgling', min: 28, max: 31, p: 6 }]);
addEnc('route7', [{ sp: 'pelagrand', min: 33, max: 35, p: 5 }, { sp: 'antick', min: 32, max: 34, p: 6 }]);
addEnc('route8', [{ sp: 'stripestral', min: 37, max: 39, p: 5 }, { sp: 'wedgetalon', min: 36, max: 37, p: 6 }]);
addEnc('route9', [{ sp: 'mandibull', min: 41, max: 43, p: 5 }, { sp: 'aquilarch', min: 41, max: 43, p: 4 }]);

/* =========================================================
   BATCH: frogmouth, humpback, beetle
   ========================================================= */
Object.assign(MOVES, {
  deepsong: { name: 'Deep Song', type: 'Volt', pow: 85, acc: 100, pp: 10, fx: 'proj' },
  gleamflare: { name: 'Gleam Flare', type: 'Blaze', pow: 70, acc: 100, pp: 15, fx: 'proj' },
  branchpose: { name: 'Branch Pose', type: 'Bush', pow: 0, acc: 0, pp: 20, eff: { stat: 'def', n: 2, self: true }, desc: 'Freezes like a dead branch. Sharply raises Defence.' },
  stompdance: { name: 'Stomp Dance', type: 'Earth', pow: 75, acc: 95, pp: 15 }
});
Object.assign(MOVE_INFO, {
  deepsong: 'A booming song that crackles through the water.', gleamflare: 'Flashes a blinding, scorching glint.',
  stompdance: 'Leaps and stamps in a wild, shaking dance.'
});
addSpecies([
  ['stumplet', { name: 'Stumplet', types: ['Plain'], base: { hp: 50, atk: 44, def: 52, spd: 34 }, evo: [30, 'hollowmaw'], art: ['frogmouth', 0], catch: 170, xp: 62,
    learn: L(1, 'bump', 1, 'stare', 8, 'peck', 13, 'branchpose', 18, 'leafflick', 24, 'moonbeam', 30, 'gumleaf', 36, 'bowlover', 42, 'vinelash'),
    dex: 'By day it sits dead still and pretends to be a broken branch. Most people walk right past it.' }],
  ['hollowmaw', { name: 'Hollowmaw', types: ['Plain', 'Bush'], base: { hp: 84, atk: 80, def: 88, spd: 58 }, art: ['frogmouth', 1], catch: 50, xp: 175, mystic: '#c8a0ff',
    learn: L(1, 'bump', 1, 'stare', 8, 'peck', 13, 'branchpose', 18, 'leafflick', 24, 'moonbeam', 30, 'gumleaf', 36, 'bowlover', 42, 'vinelash'),
    dex: 'Moss and glowing runes grow on its feathers. It is said to remember every tree that ever stood in the forest.' }],
  ['calfin', { name: 'Calfin', types: ['Reef'], base: { hp: 70, atk: 48, def: 54, spd: 36 }, evo: [40, 'breachorus'], art: ['humpback', 0], catch: 60, xp: 90,
    learn: L(1, 'bump', 1, 'hunker', 8, 'bubblejet', 14, 'billsplash', 20, 'staticsnap', 26, 'finslap', 32, 'riptide', 38, 'deepsong', 46, 'kingtide'),
    dex: 'A young whale that follows its mother up the coast each winter. It practises singing in a squeaky voice.' }],
  ['breachorus', { name: 'Breachorus', types: ['Reef', 'Volt'], base: { hp: 120, atk: 94, def: 90, spd: 56 }, art: ['humpback', 1], catch: 25, xp: 240, mystic: '#a0e0ff',
    learn: L(1, 'bump', 1, 'hunker', 8, 'bubblejet', 14, 'billsplash', 20, 'staticsnap', 26, 'finslap', 32, 'riptide', 38, 'deepsong', 46, 'kingtide'),
    dex: 'When it leaps from the sea, its song lights up the waves for miles. Ships far away hear it on their radios.' }],
  ['glintle', { name: 'Glintle', types: ['Bush'], base: { hp: 42, atk: 48, def: 58, spd: 40 }, evo: [26, 'aurocarab'], art: ['beetle', 0], catch: 180, xp: 58,
    learn: L(1, 'bump', 1, 'hunker', 7, 'leafflick', 12, 'embersp', 18, 'gumleaf', 24, 'gleamflare', 30, 'barkbash', 36, 'cinderrush', 44, 'inferno'),
    dex: 'Swarms of them bump into porch lights on hot summer nights. Its shell shines like polished gold.' }],
  ['aurocarab', { name: 'Aurocarab', types: ['Bush', 'Blaze'], base: { hp: 72, atk: 88, def: 96, spd: 62 }, art: ['beetle', 1], catch: 50, xp: 180, mystic: '#ffd040',
    learn: L(1, 'bump', 1, 'hunker', 7, 'leafflick', 12, 'embersp', 18, 'gumleaf', 24, 'gleamflare', 30, 'barkbash', 36, 'cinderrush', 44, 'inferno'),
    dex: 'Its golden shell stores the heat of a hundred summers. It glows brightest on the longest day of the year.' }],
]);
ART.frogmouth = (p, s) => {
  const gr = '#9a9088', gl = '#a8a098', st = '#6a6058', bk = '#7a6a58', br = '#6a4a2a';
  if (s === 0) {
    p.r(12, 58, 42, 3, br);
    p.e(32, 44, 10, 14, gr);
    p.ln([29, 36, 29, 53], 1, st); p.ln([34, 37, 35, 55], 1, st); p.ln([38, 40, 39, 54], 1, st);
    p.b(30, 29, 10, 7, gl); p.ln([21, 28, 17, 25], 1, st); p.ln([22, 27, 19, 23], 1, st);
    p.p([19, 30, 33, 32, 21, 36], bk);
    p.ci(26, 26, 2.3, '#f0c040'); p.ci(26, 26, 1, '#1a1010'); p.ci(33, 26, 2, '#f0c040'); p.ci(33, 26, 0.9, '#1a1010');
  } else {
    const ru = '#c8a0ff', ms = '#7ab060';
    p.ring(31, 22, 15, 1.2, '#e8d8ff');
    p.r(6, 58, 52, 3, br); p.e(52, 57, 4, 2, ms);
    p.e(32, 41, 13, 18, '#8a8070');
    p.ln([28, 30, 27, 54], 1.2, st); p.ln([36, 32, 37, 56], 1.2, st); p.ln([41, 36, 42, 54], 1.2, st);
    p.e(39, 30, 4, 3, ms); p.e(25, 52, 4, 2.5, ms);
    p.ln([30, 40, 33, 44, 30, 48], 1.2, ru); p.ln([34, 46, 37, 50], 1.2, ru); p.ci(32, 36, 1.2, ru);
    p.b(30, 22, 12, 8, '#9a9080'); p.ln([19, 20, 14, 15], 1, st); p.ln([20, 19, 16, 13], 1, st);
    p.p([16, 24, 33, 27, 18, 31], bk);
    p.glowEye(25, 20, 2.5, ru); p.glowEye(34, 20, 2.3, ru);
    for (const [x, y] of [[8, 12], [56, 10], [6, 40], [58, 40]]) p.star(x, y, 1.8, '#ffffff');
  }
};
ART.humpback = (p, s) => {
  const bd = '#4a5a72', be = '#c8d0dc', wa = '#7ac8f0';
  if (s === 0) {
    p.e(32, 60, 26, 2.5, wa);
    p.p([48, 44, 62, 36, 59, 46, 62, 54, 48, 49], bd);
    p.e(31, 46, 20, 10, bd); p.e(27, 50, 15, 5, be);
    for (const y of [48, 50, 52]) p.ln([16, y, 34, y + 1], 0.8, '#9aa4b4');
    p.e(34, 55, 9, 2.5, be, 0.5);
    for (const [x, y] of [[14, 41], [18, 39], [22, 38]]) p.ci(x, y, 1, '#3a4a60');
    p.eye(17, 46, 1.3);
  } else {
    const gl = '#a0e8ff', g2 = '#e0f8ff';
    p.ring(12, 12, 5, 1, gl); p.ring(12, 12, 9, 1, '#c8f0ff');
    p.e(32, 60, 30, 3, wa); p.wisp(52, 60, 10, -0.6, g2); p.wisp(14, 60, 9, -2.4, g2);
    p.p([50, 48, 62, 43, 58, 52, 63, 61, 50, 55], '#3a4a68');
    p.e(32, 40, 24, 10, '#3a4a68', 0.4); p.e(30, 45, 19, 4, '#c8d4e8', 0.4);
    p.ln([14, 38, 38, 49], 1.2, gl); p.ln([16, 41, 36, 51], 1, gl);
    p.e(27, 53, 10, 2.5, '#c8d4e8', 0.7);
    for (const [x, y] of [[11, 30], [15, 29], [19, 30]]) p.ci(x, y, 1.1, '#2a3a58');
    p.glowEye(14, 35, 1.9, '#80e0ff');
    for (const [x, y] of [[40, 8], [58, 20], [54, 36]]) p.star(x, y, 1.8, g2);
  }
};
ART.beetle = (p, s) => {
  const lg = '#3a2a14';
  if (s === 0) {
    p.ln([28, 52, 24, 60], 1.5, lg); p.ln([36, 54, 36, 61], 1.5, lg); p.ln([44, 52, 48, 60], 1.5, lg);
    p.ln([20, 48, 14, 42, 10, 43], 1.2, lg);
    p.b(36, 46, 13, 10, '#c89a38'); p.ln([28, 44, 48, 44], 1, '#8a6a20'); p.e(32, 40, 5, 2, '#f0d878');
    p.b(22, 50, 5, 4, '#8a6a2a'); p.eye(20, 49, 1.2);
  } else {
    const gd = '#e0a830', vn = '#7ab040', fl = '#ff9a40';
    p.wisp(30, 22, 10, -1.7, fl); p.wisp(40, 22, 9, -1.4, '#ffc860'); p.wisp(48, 26, 8, -1.0, fl);
    p.ln([26, 50, 20, 61], 2, lg); p.ln([36, 52, 36, 62], 2, lg); p.ln([46, 50, 52, 61], 2, lg);
    p.ln([18, 42, 10, 32, 4, 33], 1.4, lg); p.ci(4, 33, 1.4, '#ffe080');
    p.b(37, 40, 17, 14, gd); p.e(32, 32, 7, 3, '#fff0a0');
    p.ln([24, 40, 52, 40], 1.2, '#a07018'); p.ln([30, 40, 36, 32], 1, vn); p.ln([40, 40, 46, 32], 1, vn); p.ln([34, 40, 38, 48], 1, vn); p.ln([44, 40, 48, 48], 1, vn);
    p.b(19, 46, 7, 6, '#9a7020'); p.gem(12, 42, 3, '#ffe080');
    p.glowEye(17, 45, 1.7, '#ffd040');
    for (const [x, y] of [[10, 14], [58, 14], [60, 46]]) p.star(x, y, 1.8, '#ffffff');
  }
};
addEnc('woods', [{ sp: 'stumplet', min: 6, max: 8, p: 6 }]);
addEnc('route3', [{ sp: 'glintle', min: 12, max: 15, p: 6 }]);
addEnc('route5', [{ sp: 'didgelet', min: 24, max: 26, p: 6 }]);
addEnc('route6', [{ sp: 'stumplet', min: 28, max: 29, p: 5 }, { sp: 'aurocarab', min: 29, max: 31, p: 4 }]);
addEnc('route7', [{ sp: 'calfin', min: 32, max: 34, p: 4 }, { sp: 'hollowmaw', min: 33, max: 35, p: 3 }]);
addEnc('route8', [{ sp: 'dronewood', min: 37, max: 39, p: 3 }]);
addEnc('route9', [{ sp: 'calfin', min: 39, max: 41, p: 5 }]);

/* =========================================================
   BATCH: bandicoot, jabiru, butterfly, whale shark, diprotodon
   ========================================================= */
Object.assign(MOVES, {
  tremor: { name: 'Tremor', type: 'Earth', pow: 65, acc: 100, pp: 20, sec: { stat: 'spd', n: -1, p: 0.3 } },
  spearbill: { name: 'Spear Bill', type: 'Reef', pow: 75, acc: 95, pp: 15 },
  sootstorm: { name: 'Soot Storm', type: 'Blaze', pow: 80, acc: 90, pp: 10, fx: 'proj', sec: { stat: 'acc', n: -1, p: 0.3 } },
  shimmerdust: { name: 'Shimmer Dust', type: 'Bush', pow: 0, acc: 75, pp: 15, eff: { status: 'par' }, desc: 'Scatters glittering scales that paralyse the foe.' },
  aeoncrush: { name: 'Aeon Crush', type: 'Earth', pow: 100, acc: 80, pp: 5 }
});
Object.assign(MOVE_INFO, {
  tremor: 'Stamps to shake the ground. May lower Speed.', spearbill: 'Stabs like a spear with a long bill.',
  sootstorm: 'Whips up a storm of hot soot. May lower accuracy.', aeoncrush: 'Crushes with the weight of ten thousand years.'
});
addSpecies([
  ['snufflo', { name: 'Snufflo', types: ['Earth'], base: { hp: 44, atk: 50, def: 42, spd: 54 }, evo: [24, 'delvicoot'], art: ['bandicoot', 0], catch: 180, xp: 56,
    learn: L(1, 'swipe', 1, 'stare', 6, 'digclaw', 11, 'quickhop', 16, 'zap', 20, 'tremor', 27, 'glidespark', 33, 'burrowbash', 40, 'thunderclap'),
    dex: 'It digs little cone-shaped holes all over lawns hunting for grubs. Gardeners are not fond of it.' }],
  ['delvicoot', { name: 'Delvicoot', types: ['Earth', 'Volt'], base: { hp: 72, atk: 88, def: 68, spd: 90 }, art: ['bandicoot', 1], catch: 55, xp: 175, mystic: '#ffe060',
    learn: L(1, 'swipe', 1, 'stare', 6, 'digclaw', 11, 'quickhop', 16, 'zap', 20, 'tremor', 27, 'glidespark', 33, 'burrowbash', 40, 'thunderclap'),
    dex: 'Its glowing whiskers feel the tiny sparks of every living thing underground. It never digs in the wrong place.' }],
  ['larvel', { name: 'Larvel', types: ['Bush'], base: { hp: 40, atk: 32, def: 38, spd: 40 }, evo: [8, 'chrysalim'], art: ['butterfly', 0], catch: 255, xp: 36,
    learn: L(1, 'bump', 1, 'leafflick', 5, 'hunker', 10, 'sapdrain', 14, 'shimmerdust', 18, 'winggust', 24, 'gumleaf', 30, 'swoop', 38, 'vinelash'),
    dex: 'It munches citrus leaves from dawn to dusk. When startled it pokes out two smelly orange horns.' }],
  ['chrysalim', { name: 'Chrysalim', types: ['Bush'], base: { hp: 50, atk: 26, def: 64, spd: 26 }, evo: [14, 'azurelle'], art: ['butterfly', 1], catch: 120, xp: 70,
    learn: L(1, 'bump', 1, 'leafflick', 5, 'hunker', 10, 'sapdrain', 14, 'shimmerdust', 18, 'winggust', 24, 'gumleaf', 30, 'swoop', 38, 'vinelash'),
    dex: 'It hangs from a twig and barely moves. If you listen closely, you can hear it humming inside.' }],
  ['azurelle', { name: 'Azurelle', types: ['Bush', 'Sky'], base: { hp: 64, atk: 72, def: 60, spd: 96 }, art: ['butterfly', 2], catch: 45, xp: 170, mystic: '#60c0ff',
    learn: L(1, 'bump', 1, 'leafflick', 5, 'hunker', 10, 'sapdrain', 14, 'shimmerdust', 18, 'winggust', 24, 'gumleaf', 30, 'swoop', 38, 'vinelash'),
    dex: 'Its wings flash a blue so bright it seems to flicker in and out of the world. Seeing one is said to bring luck.' }],
  ['speckling', { name: 'Speckling', types: ['Reef'], base: { hp: 72, atk: 50, def: 56, spd: 40 }, evo: [40, 'starmaw'], art: ['whaleshark', 0], catch: 60, xp: 92,
    learn: L(1, 'bump', 1, 'hunker', 8, 'bubblejet', 14, 'finslap', 20, 'billsplash', 26, 'bowlover', 32, 'riptide', 38, 'moonbeam', 42, 'pearlbeam', 46, 'kingtide'),
    dex: 'A gentle giant that swims along the reef with its mouth wide open. Divers can swim right beside it.' }],
  ['starmaw', { name: 'Starmaw', types: ['Reef', 'Plain'], base: { hp: 124, atk: 88, def: 92, spd: 56 }, art: ['whaleshark', 1], catch: 25, xp: 240, mystic: '#a0c8ff',
    learn: L(1, 'bump', 1, 'hunker', 8, 'bubblejet', 14, 'finslap', 20, 'billsplash', 26, 'bowlover', 32, 'riptide', 38, 'moonbeam', 42, 'pearlbeam', 46, 'kingtide'),
    dex: 'The spots on its back are a map of the night sky. Navigators of old followed it across the ocean.' }],
  ['relicub', { name: 'Relicub', types: ['Earth'], base: { hp: 70, atk: 62, def: 70, spd: 26 }, evo: [42, 'aeonox'], art: ['diprotodon', 0], catch: 30, xp: 110,
    learn: L(1, 'bump', 1, 'stare', 8, 'digclaw', 14, 'mudsplash', 20, 'hunker', 26, 'tremor', 32, 'burrowbash', 38, 'bowlover', 44, 'aeoncrush'),
    dex: 'A creature from the age before people, thought long gone. A few still wander the far outback.' }],
  ['aeonox', { name: 'Aeonox', types: ['Earth', 'Plain'], base: { hp: 120, atk: 104, def: 108, spd: 38 }, art: ['diprotodon', 1], catch: 15, xp: 260, mystic: '#ffc860',
    learn: L(1, 'bump', 1, 'stare', 8, 'digclaw', 14, 'mudsplash', 20, 'hunker', 26, 'tremor', 32, 'burrowbash', 38, 'bowlover', 44, 'aeoncrush'),
    dex: 'Its ancient bones glow with amber light. It remembers when inland seas covered the desert.' }]
]);
ART.bandicoot = (p, s) => {
  const fu = '#9a8a74', fh = '#a8987e', st = '#5a4a3a', be = '#d8c8b0', pk = '#e88a9a';
  if (s === 0) {
    p.ln([46, 52, 56, 55], 2, '#7a6a5a');
    p.b(36, 48, 12, 9, fu); p.e(32, 53, 7, 3, be);
    for (const x of [41, 44, 47]) p.ln([x, 42, x + 1, 50], 1.3, st);
    p.e(28, 58, 3.5, 2, '#6a5a48'); p.e(42, 58, 3.5, 2, '#6a5a48');
    p.e(27, 37, 2.2, 3.5, '#8a7a64', 0.2); p.e(27, 38, 1, 2, pk, 0.2);
    p.b(24, 44, 7, 6, fh); p.p([18, 42, 6, 47, 18, 48], fh); p.ci(6, 47, 1.3, pk);
    p.ln([10, 46, 5, 44], 0.8, st); p.ln([10, 47, 5, 49], 0.8, st);
    p.eye(21, 42, 1.4);
  } else {
    const gl = '#ffe060', g2 = '#fff6b0';
    p.ln([48, 48, 60, 50], 2.6, '#7a6a5a');
    p.b(36, 44, 15, 12, fu); p.e(31, 51, 9, 4, be);
    for (const x of [42, 46, 50]) p.ln([x, 36, x + 1, 46], 1.6, gl);
    p.gem(32, 32, 2.6, gl); p.gem(38, 31, 2.2, '#ffb840');
    p.e(26, 58, 4.5, 2.4, '#6a5a48'); p.e(44, 58, 4.5, 2.4, '#6a5a48');
    p.e(25, 29, 2.6, 4.5, '#8a7a64', 0.2); p.e(25, 30, 1.2, 2.5, pk, 0.2);
    p.b(21, 38, 8, 7, fh); p.p([14, 36, 1, 42, 14, 44], fh); p.ci(2, 42, 1.5, pk);
    p.ln([7, 40, 0, 35], 1, gl); p.ln([7, 42, 0, 43], 1, gl); p.ln([7, 44, 1, 50], 1, gl);
    p.glowEye(18, 36, 1.8, gl);
    p.ln([6, 54, 10, 50, 8, 48, 12, 45], 1, g2);
    for (const [x, y] of [[12, 16], [44, 14], [60, 34]]) p.star(x, y, 1.8, '#ffffff');
  }
};
ART.butterfly = (p, s) => {
  if (s === 0) {
    const gr = '#7ac850', gl = '#8ad860';
    for (let i = 5; i >= 1; i--) p.b(14 + i * 7, 54 - (i === 2 || i === 3 ? 3 : 0), 5, 5, gr);
    for (const x of [22, 29, 36, 43]) p.ln([x, 49, x, 57], 1.2, '#e8e070');
    for (const x of [21, 28, 35, 42, 49]) p.ci(x, 59, 1, '#4a7a30');
    p.ln([14, 44, 12, 38], 1.2, '#f09040'); p.ln([17, 44, 18, 38], 1.2, '#f09040');
    p.b(14, 50, 6, 6, gl); p.eye(11, 49, 1.4);
  } else if (s === 1) {
    p.r(18, 6, 32, 3, '#6a4a2a'); p.ln([34, 8, 34, 15], 1, '#e8e8d8');
    p.e(34, 34, 9, 20, '#8ac860'); p.p([34, 54, 30, 60, 38, 60], '#8ac860');
    p.ln([30, 18, 28, 48], 1, '#5a9a40'); p.ln([38, 18, 40, 48], 1, '#5a9a40');
    p.e(31, 26, 3, 6, '#a8e080');
    p.ci(30, 22, 1.2, '#f0d040'); p.ci(38, 22, 1.2, '#f0d040');
    p.eye(30, 38, 1.4); p.eye(37, 38, 1.4);
  } else {
    const bk = '#1a1a2a', bl = '#2a8af0', b2 = '#3aa0ff', gl = '#a0e8ff';
    p.p([31, 30, 8, 6, 1, 22, 10, 36, 29, 38], bk); p.p([29, 30, 10, 11, 5, 22, 12, 33, 27, 35], bl);
    p.p([35, 30, 58, 6, 63, 22, 54, 36, 37, 38], bk); p.p([37, 30, 56, 11, 59, 22, 52, 33, 39, 35], bl);
    p.p([31, 38, 13, 44, 15, 58, 29, 50], bk); p.p([30, 40, 16, 45, 17, 54, 28, 48], b2);
    p.p([35, 38, 53, 44, 51, 58, 37, 50], bk); p.p([36, 40, 50, 45, 49, 54, 38, 48], b2);
    for (const [x, y] of [[14, 20], [52, 20], [20, 48], [46, 48]]) p.star(x, y, 1.8, '#ffffff');
    p.e(33, 39, 2.5, 12, '#2a2a3a');
    p.ln([32, 24, 25, 11], 1, '#2a2a3a'); p.ln([34, 24, 41, 11], 1, '#2a2a3a');
    p.ci(25, 11, 1.6, gl); p.ci(41, 11, 1.6, gl);
    p.ci(33, 26, 3, '#2a2a3a'); p.glowEye(32, 26, 1.3, gl);
  }
};
ART.whaleshark = (p, s) => {
  if (s === 0) {
    const bd = '#4a6a8a';
    p.p([48, 44, 62, 32, 58, 46, 62, 58, 48, 50], bd);
    p.e(30, 46, 20, 9, bd); p.e(28, 51, 16, 4, '#d8e0e8');
    p.p([34, 38, 40, 30, 44, 39], bd); p.p([28, 52, 36, 60, 38, 53], '#3a5a7a');
    p.ln([20, 42, 44, 43], 0.8, '#3a5a7a');
    for (const [x, y] of [[22, 40], [28, 39], [34, 41], [40, 40], [26, 44], [32, 45], [38, 44], [44, 46], [46, 42]]) p.ci(x, y, 1, '#f0f4f8');
    p.ln([11, 49, 18, 50], 1.2, '#2a3a4a'); p.eye(16, 45, 1.2);
  } else {
    const bd = '#2a3a6a', sl = '#a0c8ff';
    p.wisp(54, 14, 10, -0.6, '#c0a8ff'); p.wisp(8, 18, 9, -2.6, '#a8c8ff');
    p.p([50, 40, 64, 24, 60, 42, 64, 60, 50, 48], bd);
    p.e(30, 42, 24, 11, bd); p.e(27, 48, 19, 5, '#c8d8f0');
    p.p([34, 32, 42, 20, 46, 33], bd); p.p([26, 50, 36, 60, 38, 51], '#1e2e5a');
    for (const [x, y] of [[24, 36], [30, 40], [38, 38], [44, 41], [20, 41], [34, 44], [48, 37]]) p.ci(x, y, 1, '#e0f0ff');
    p.ln([16, 38, 26, 34, 34, 36, 42, 33, 50, 36], 0.8, sl);
    for (const [x, y] of [[16, 38], [26, 34], [34, 36], [42, 33], [50, 36]]) p.star(x, y, 1.9, '#ffffff');
    p.ln([7, 46, 16, 47], 1.4, '#1a2a4a');
    p.glowEye(13, 41, 1.7, '#a0e0ff');
  }
};
ART.diprotodon = (p, s) => {
  if (s === 0) {
    p.r(24, 52, 5, 8, '#6a5040'); p.r(43, 52, 5, 8, '#6a5040');
    p.b(36, 44, 16, 11, '#8a6a50'); p.e(41, 38, 5, 3, '#b8a890'); p.e(32, 40, 3, 2, '#b8a890');
    p.e(22, 36, 2.5, 3, '#7a5a44');
    p.b(18, 44, 9, 8, '#9a7a5c'); p.e(10, 46, 3, 3, '#3a2a20'); p.r(11, 50, 2, 3, '#f0e8d0');
    p.eye(16, 42, 1.4);
  } else {
    const am = '#ffc860', ab = '#ffb030';
    p.r(14, 60, 46, 3, '#8a7a6a');
    p.r(18, 48, 7, 12, '#5a4030'); p.r(46, 48, 7, 12, '#5a4030');
    p.b(37, 38, 22, 15, '#7a5a44');
    for (const x of [30, 36, 42, 48]) p.ln([x, 30, x + 1, 46], 1.3, am);
    p.ln([20, 27, 56, 28], 1.3, am);
    p.gem(36, 22, 3, ab); p.gem(46, 24, 2.4, ab); p.gem(27, 24, 2.2, ab);
    p.e(18, 30, 3, 3.5, '#6a4a38');
    p.b(14, 40, 10, 9, '#8a6a50'); p.e(5, 42, 3, 3, '#2a1a14'); p.r(6, 47, 2, 4, '#f8f0d8');
    p.ln([10, 36, 18, 34], 1, am);
    p.glowEye(12, 38, 2, ab);
    for (const [x, y] of [[8, 14], [58, 12], [62, 40]]) p.star(x, y, 1.8, '#ffffff');
  }
};
addEnc('route1', [{ sp: 'larvel', min: 2, max: 4, p: 8 }]);
addEnc('woods', [{ sp: 'larvel', min: 5, max: 7, p: 5 }, { sp: 'snufflo', min: 6, max: 8, p: 5 }]);
addEnc('route3', [{ sp: 'azurelle', min: 14, max: 15, p: 3 }]);
addEnc('route4', [{ sp: 'snufflo', min: 18, max: 20, p: 5 }]);
addEnc('route7', [{ sp: 'speckling', min: 32, max: 35, p: 4 }]);
addEnc('route8', [{ sp: 'delvicoot', min: 37, max: 39, p: 3 }, { sp: 'relicub', min: 36, max: 38, p: 3 }]);
addEnc('route9', [{ sp: 'speckling', min: 39, max: 42, p: 4 }, { sp: 'relicub', min: 40, max: 42, p: 3 }]);

/* =========================================================
   BATCH: peacock spider, thylacine, barramundi, leaf insect, cuttlefish
   ========================================================= */
Object.assign(MOVES, {
  fandance: { name: 'Fan Dance', type: 'Bush', pow: 0, acc: 0, pp: 20, eff: { stat: 'atk', n: 2, self: true }, desc: 'Shows off a dazzling fan dance. Sharply raises Attack.' },
  sparktrinket: { name: 'Spark Trinket', type: 'Volt', pow: 70, acc: 100, pp: 15, fx: 'proj', sec: { status: 'par', p: 0.2 } },
  stormfang: { name: 'Storm Fang', type: 'Volt', pow: 80, acc: 95, pp: 15, sec: { status: 'par', p: 0.1 } },
  scald: { name: 'Scald Splash', type: 'Reef', pow: 80, acc: 100, pp: 15, fx: 'proj', sec: { status: 'brn', p: 0.3 } },
  thornjab: { name: 'Thorn Jab', type: 'Venom', pow: 70, acc: 100, pp: 15, sec: { status: 'psn', p: 0.3 } },
  hypnoflash: { name: 'Hypno Flash', type: 'Plain', pow: 0, acc: 90, pp: 15, eff: { stat: 'acc', n: -2 }, desc: 'Ripples hypnotic colours. Sharply lowers the foe\'s accuracy.' }
});
Object.assign(MOVE_INFO, {
  sparktrinket: 'Flings a shiny, crackling trinket. May paralyse.', stormfang: 'Bites with fangs full of lightning. May paralyse.',
  scald: 'Sprays boiling water. May burn.', thornjab: 'Stabs with a poisoned thorn. May poison.'
});
addSpecies([
  ['fanlet', { name: 'Fanlet', types: ['Venom'], base: { hp: 36, atk: 48, def: 40, spd: 66 }, evo: [26, 'spectrafan'], art: ['peacockspider', 0], catch: 170, xp: 58,
    learn: L(1, 'venomnip', 1, 'stare', 6, 'quickhop', 11, 'leafflick', 16, 'fangjab', 21, 'fandance', 26, 'thornjab', 32, 'gumleaf', 38, 'deathbite', 44, 'vinelash'),
    dex: 'Smaller than a grain of rice when it hatches. It waves its tiny legs to say hello to anything bigger.' }],
  ['spectrafan', { name: 'Spectrafan', types: ['Venom', 'Bush'], base: { hp: 66, atk: 92, def: 64, spd: 104 }, art: ['peacockspider', 1], catch: 50, xp: 180, mystic: '#60e0ff',
    learn: L(1, 'venomnip', 1, 'stare', 6, 'quickhop', 11, 'leafflick', 16, 'fangjab', 21, 'fandance', 26, 'thornjab', 32, 'gumleaf', 38, 'deathbite', 44, 'vinelash'),
    dex: 'Its fan holds every colour of a coral reef. When it dances, the whole forest floor seems to shimmer.' }],
  ['thylakit', { name: 'Thylakit', types: ['Plain'], base: { hp: 56, atk: 66, def: 50, spd: 70 }, evo: [40, 'thylaspectre'], art: ['thylacine', 0], catch: 25, xp: 120,
    learn: L(1, 'bump', 1, 'stare', 8, 'quickhop', 14, 'jab', 20, 'fangjab', 26, 'tailkick', 32, 'stormfang', 38, 'onetwo', 44, 'thunderclap'),
    dex: 'Many believe it vanished long ago. Poachers hunted it for years, wrongly believing it was descended from the legendary Thylarion.' }],
  ['thylaspectre', { name: 'Thylaspectre', types: ['Brawl', 'Volt'], base: { hp: 84, atk: 110, def: 74, spd: 108 }, art: ['thylacine', 1], catch: 10, xp: 260, mystic: '#80c0ff',
    learn: L(1, 'bump', 1, 'stare', 8, 'quickhop', 14, 'jab', 20, 'fangjab', 26, 'tailkick', 32, 'stormfang', 38, 'onetwo', 44, 'thunderclap'),
    dex: 'A legend that runs on storm clouds. Its stripes flash like lightning and its jaws open impossibly wide.' }],
  ['barrafry', { name: 'Barrafry', types: ['Reef'], base: { hp: 48, atk: 56, def: 46, spd: 50 }, evo: [34, 'barrascald'], art: ['barramundi', 0], catch: 160, xp: 64,
    learn: L(1, 'bump', 1, 'hunker', 6, 'bubblejet', 11, 'embersp', 16, 'finslap', 22, 'billsplash', 28, 'scald', 34, 'cinderrush', 40, 'kingtide'),
    dex: 'It lurks in warm river snags. Its eyes glow red in torchlight, which scares off night fishers.' }],
  ['barrascald', { name: 'Barrascald', types: ['Reef', 'Blaze'], base: { hp: 80, atk: 96, def: 76, spd: 76 }, art: ['barramundi', 1], catch: 45, xp: 190, mystic: '#ffa060',
    learn: L(1, 'bump', 1, 'hunker', 6, 'bubblejet', 11, 'embersp', 16, 'finslap', 22, 'billsplash', 28, 'scald', 34, 'cinderrush', 40, 'kingtide'),
    dex: 'Its scales glow like coals, and the river steams wherever it swims. It leaps clear of the water to catch birds.' }],
  ['stickle', { name: 'Stickle', types: ['Bush'], base: { hp: 42, atk: 46, def: 52, spd: 40 }, evo: [27, 'thornphasm'], art: ['leafinsect', 0], catch: 180, xp: 56,
    learn: L(1, 'bump', 1, 'hunker', 6, 'leafflick', 11, 'venomnip', 16, 'branchpose', 21, 'sapdrain', 27, 'thornjab', 33, 'barkbash', 40, 'deathbite'),
    dex: 'It sways like a dead leaf in the wind. If that fails, it curls its tail up like a scorpion.' }],
  ['thornphasm', { name: 'Thornphasm', types: ['Bush', 'Venom'], base: { hp: 72, atk: 90, def: 88, spd: 64 }, art: ['leafinsect', 1], catch: 50, xp: 180, mystic: '#d090ff',
    learn: L(1, 'bump', 1, 'hunker', 6, 'leafflick', 11, 'venomnip', 16, 'branchpose', 21, 'sapdrain', 27, 'thornjab', 33, 'barkbash', 40, 'deathbite'),
    dex: 'A living thicket with a poison thorn. It can stand still for a whole season and nobody notices it.' }],
  ['cuttlet', { name: 'Cuttlet', types: ['Reef'], base: { hp: 46, atk: 44, def: 48, spd: 56 }, evo: [30, 'chromacuttle'], art: ['cuttlefish', 0], catch: 150, xp: 62,
    learn: L(1, 'bump', 1, 'stare', 6, 'bubblejet', 11, 'hypnoflash', 16, 'finslap', 22, 'billsplash', 28, 'moonbeam', 34, 'riptide', 40, 'kingtide'),
    dex: 'Waves of colour ripple over its skin as it changes its mind. It can turn the colour of sand in a blink.' }],
  ['chromacuttle', { name: 'Chromacuttle', types: ['Reef', 'Spirit'], base: { hp: 76, atk: 84, def: 78, spd: 90 }, art: ['cuttlefish', 1], catch: 45, xp: 180, mystic: '#ff9ad8',
    learn: L(1, 'bump', 1, 'stare', 6, 'bubblejet', 11, 'hypnoflash', 16, 'finslap', 22, 'billsplash', 28, 'moonbeam', 34, 'riptide', 40, 'kingtide'),
    dex: 'Its rippling skin shows colours no one has a name for. Staring at it for too long makes you forget what day it is.' }]
]);
ART.peacockspider = (p, s) => {
  if (s === 0) {
    const lg = '#2a2424';
    for (const L of [[26, 52, 18, 58], [28, 53, 24, 60], [32, 53, 34, 60], [34, 52, 40, 59]]) p.ln(L, 1.6, lg);
    p.ln([26, 50, 18, 44, 14, 46], 1.6, lg); p.r(13, 45, 2, 2, '#f0f0f0');
    p.b(41, 48, 9, 7, '#c84a3a'); p.e(41, 45, 6, 2, '#3a8ae8'); p.e(41, 50, 6, 1.6, '#f0a030'); p.e(44, 47, 2, 1.5, '#4ad8c8');
    p.b(28, 50, 6, 5, '#3a3030');
    p.ci(24, 48, 2, '#1a1010'); p.r(23, 47, 1, 1, '#ffffff'); p.ci(27, 46, 1.4, '#1a1010');
  } else {
    const lg = '#2a2424', gl = '#60e0ff';
    p.e(42, 28, 20, 15, '#2a5ad8'); p.e(42, 30, 16, 11, '#e84a3a'); p.e(42, 32, 12, 8, '#f0a030'); p.e(42, 34, 8, 5, '#3ad8c8');
    for (const [x, y] of [[30, 22], [54, 22], [36, 16], [48, 16], [42, 14]]) p.ring(x, y, 2, 1, gl);
    p.b(42, 46, 8, 6, '#c84a3a');
    for (const L of [[28, 50, 20, 60], [30, 51, 26, 62], [34, 51, 36, 62], [36, 50, 44, 60]]) p.ln(L, 1.8, lg);
    p.ln([28, 46, 18, 36, 14, 26], 1.8, lg); p.ln([30, 46, 24, 34, 24, 24], 1.8, lg); p.r(13, 24, 3, 3, '#ffffff'); p.r(23, 22, 3, 3, '#ffffff');
    p.b(30, 48, 7, 6, '#3a3030');
    p.glowEye(25, 46, 2.2, gl); p.glowEye(29, 44, 1.6, gl);
    for (const [x, y] of [[8, 12], [60, 44], [6, 48]]) p.star(x, y, 1.8, '#ffffff');
  }
};
ART.thylacine = (p, s) => {
  if (s === 0) {
    const fu = '#c8a070', st = '#5a3a24', lg = '#a88050';
    p.r(24, 51, 4, 9, lg); p.r(43, 51, 4, 9, lg); p.r(23, 59, 5, 2, '#8a6640'); p.r(42, 59, 5, 2, '#8a6640');
    p.p([47, 42, 60, 50, 61, 53, 47, 50], '#b89060');
    p.b(36, 46, 13, 8, fu); p.e(30, 50, 7, 3, '#e4c89a');
    for (const x of [38, 42, 46, 50]) p.ln([x, 38.5, x - 1.5, 47], 2.2, st);
    p.e(23, 32, 3.2, 3.8, '#b08860'); p.e(23, 33, 1.6, 2.2, '#e8b0a0'); p.e(28, 33, 2.8, 3.4, '#b08860');
    p.b(22, 40, 7.5, 6.5, fu); p.p([17, 37, 8, 40, 7, 44, 17, 46], fu); p.e(18, 44, 3.5, 2, '#ecd4aa'); p.ln([9, 44, 15, 45], 1, '#7a5a3a');
    p.ci(7.5, 41, 1.5, '#2a1a14');
    p.eye(20, 38, 1.7);
  } else {
    const fu = '#d4a060', fd = '#9e6c3a', sb = '#3a8ae8', bo = '#ffe24a', zp = '#fffbe0';
    p.r(22, 49, 6, 11, fd); p.r(44, 49, 6, 11, fd); p.r(21, 59, 8, 2, '#7a5230'); p.r(43, 59, 8, 2, '#7a5230');
    p.p([49, 38, 62, 46, 61, 49, 49, 46], fu); p.ln([52, 41, 56, 44, 55, 45, 60, 47], 1, bo);
    p.b(37, 43, 15, 10, fu); p.b(27, 42, 8, 8, fu); p.e(25, 46, 5, 3.4, '#f0d4a0');
    for (const x of [40, 46, 52]) { p.ln([x, 34, x - 2, 39, x + 1, 41, x - 1, 47], 2, sb); p.ln([x, 34.5, x - 2, 39, x + 1, 41, x - 1, 46], 0.9, bo); }
    p.e(22, 25, 3.4, 4, fd); p.e(22, 26, 1.7, 2.4, '#f0c0a0'); p.e(26.5, 26.8, 2.3, 2.9, fd);
    p.b(19, 34, 8.5, 7.5, fu); p.p([13, 32, 2, 34, 12, 37], fu); p.p([13, 38, 3, 44, 13, 41], fu);
    p.r(4, 35, 1, 2, '#ffffff'); p.r(6, 41, 1, 2, '#ffffff'); p.ci(2, 34, 1.3, '#2a1a14');
    p.glowEye(17, 31, 2, bo);
    p.ln([8, 14, 12, 18, 10, 20, 14, 24], 1.4, bo); p.ln([61, 38, 63, 41, 61, 42, 63, 45], 1, bo);
    for (const [x, y] of [[34, 12], [58, 20], [62, 36]]) p.star(x, y, 1.6, zp);
  }
};
ART.barramundi = (p, s) => {
  if (s === 0) {
    p.p([46, 46, 58, 38, 56, 46, 58, 54], '#8a9a9a');
    p.e(32, 46, 16, 9, '#c8ccd0'); p.e(34, 42, 14, 4, '#7a8a8a');
    p.p([28, 38, 31, 32, 34, 37, 37, 32, 40, 38], '#7a8a8a'); p.p([32, 54, 38, 59, 40, 53], '#9aa8a8');
    p.ln([18, 50, 23, 50], 1, '#5a6a6a');
    p.ci(20, 44, 2.2, '#e8703a'); p.ci(20, 44, 1, '#1a1010');
  } else {
    const em = '#ff8a3a', st = '#f0f4ff';
    for (const [x, y, r] of [[24, 18, 3], [28, 13, 2.2], [40, 16, 2.6], [44, 11, 1.8], [33, 9, 1.6]]) p.ci(x, y, r, st);
    p.wisp(54, 40, 9, -0.5, em); p.wisp(56, 50, 9, 0.5, '#ffc060');
    p.p([46, 42, 60, 32, 57, 42, 60, 54], '#5a6a7a');
    p.e(31, 42, 20, 11, '#b8bcc8'); p.e(33, 37, 17, 5, '#5a6a7a');
    for (const [x, y] of [[24, 42], [30, 44], [36, 42], [42, 44], [27, 47], [33, 48], [39, 47]]) p.ci(x, y, 1.3, em);
    p.p([24, 32, 28, 24, 32, 31, 36, 23, 40, 32], '#ff9a40'); p.p([30, 52, 36, 60, 40, 51], '#ff9a40');
    p.ln([12, 47, 18, 47], 1.2, '#3a4a5a');
    p.glowEye(17, 40, 2.3, em);
    for (const [x, y] of [[8, 14], [58, 12], [10, 58]]) p.star(x, y, 1.8, '#ffffff');
  }
};
ART.leafinsect = (p, s) => {
  if (s === 0) {
    const gr = '#8aa050', gd = '#6a8040';
    for (const L of [[28, 48, 22, 58], [34, 48, 34, 60], [40, 47, 46, 58]]) p.ln(L, 1.2, gd);
    p.e(25, 57, 2.5, 1.2, gr); p.e(46, 57, 2.5, 1.2, gr);
    p.ln([46, 46, 54, 42, 56, 34, 52, 30], 3, gr);
    p.e(35, 45, 13, 4.5, gr, 0.1); p.p([30, 42, 34, 36, 38, 42], gd); p.p([38, 42, 43, 37, 45, 43], gd);
    p.ln([22, 44, 48, 46], 1, gd);
    p.ln([20, 42, 14, 34, 10, 33], 1, gd);
    p.b(20, 45, 4.5, 3.5, gr); p.eye(18, 44, 1.2);
  } else {
    const gr = '#7ab050', gd = '#5a8a3a', th = '#d090ff';
    for (const L of [[26, 46, 18, 60], [33, 47, 32, 61], [40, 46, 48, 60]]) p.ln(L, 1.6, gd);
    p.e(20, 59, 3.5, 1.6, gr); p.e(48, 59, 3.5, 1.6, gr);
    p.ln([46, 42, 56, 36, 58, 24, 52, 16], 4, gr); p.p([52, 16, 46, 10, 54, 12], '#8a5ab0'); p.gem(48, 11, 2.6, th);
    p.wisp(44, 8, 7, -2.2, th);
    p.e(34, 42, 15, 6, gr, 0.1);
    for (const [x, y] of [[26, 37], [32, 35], [38, 35], [44, 37]]) p.p([x - 2, y + 2, x, y - 5, x + 2, y + 2], '#a8f080');
    p.ln([20, 42, 48, 43], 1.2, '#c8ff90');
    p.ln([18, 38, 10, 28, 4, 26], 1.2, gd); p.ci(4, 26, 1.4, th);
    p.b(18, 42, 5.5, 4.5, gr); p.glowEye(16, 41, 1.6, th);
    for (const [x, y] of [[10, 12], [32, 16], [60, 46]]) p.star(x, y, 1.8, '#ffffff');
  }
};
ART.cuttlefish = (p, s) => {
  if (s === 0) {
    // Cuttlet: rippling side fins, zebra display stripes, curling arms and a big W-pupil eye
    const sk = '#d8a07a', st = '#7a4a30', fin = '#f2dcc0';
    for (let x = 24; x <= 52; x += 4) { const d = Math.abs(x - 38) * 0.14; p.ci(x, 34.5 + d, 2.4, fin); p.ci(x, 53.5 - d, 2.4, fin); }
    p.e(38, 44, 17, 10, fin);
    p.e(38, 44, 15, 8.5, sk);
    for (const x of [28, 33, 38, 43, 48]) p.ln([x, 37.5, x + 2, 44, x, 50.5], 1.7, st);
    for (const [y0, y1] of [[42, 37], [45, 44], [48, 52], [50, 58]]) p.ln([22, y0, 14, (y0 + y1) / 2, 7, y1], 2, '#c08a6a');
    p.b(22, 45, 7, 6, sk);
    p.ci(21, 43, 3, '#f0e8a0'); p.ln([19.4, 42.4, 20.4, 44, 21.4, 42.8, 22.4, 44, 23.4, 42.4], 0.9, '#1a1010');
  } else {
    const gl = '#ff9ad8';
    p.e(38, 38, 21, 14, '#f0d8c8');
    OPAL.forEach((c, i) => p.e(38, 38 - i * 0.4, 18 - i * 3, 11 - i * 2, c));
    for (const [x, y] of [[30, 34], [38, 31], [46, 34], [42, 41], [34, 41]]) p.ring(x, y, 2, 0.9, '#ffffff');
    for (const y of [40, 44, 48, 52]) { p.ln([20, y - 3, 10, y, 3, y + 2], 2, '#d8a888'); p.ci(3, y + 2, 1.2, gl); }
    p.b(20, 42, 7, 6, '#e8b898');
    p.glowEye(20, 40, 2.2, '#fff0a0');
    for (const [x, y] of [[10, 14], [56, 12], [60, 56]]) p.star(x, y, 1.8, '#ffffff');
  }
};
addEnc('woods', [{ sp: 'stickle', min: 5, max: 7, p: 5 }]);
addEnc('route3', [{ sp: 'barrafry', min: 12, max: 15, p: 5 }, { sp: 'cuttlet', min: 12, max: 15, p: 4 }]);
addEnc('route4', [{ sp: 'fanlet', min: 18, max: 21, p: 6 }]);
addEnc('route6', [{ sp: 'thornphasm', min: 29, max: 31, p: 3 }]);
addEnc('route7', [{ sp: 'barrafry', min: 32, max: 33, p: 5 }, { sp: 'chromacuttle', min: 33, max: 35, p: 4 }]);
addEnc('route8', [{ sp: 'thylakit', min: 36, max: 38, p: 3 }, { sp: 'spectrafan', min: 37, max: 38, p: 3 }]);
addEnc('route9', [{ sp: 'thylakit', min: 40, max: 41, p: 3 }, { sp: 'barrascald', min: 41, max: 43, p: 3 }]);

/* =========================================================
   BATCH: firefly, bombardier beetle, hopping mouse, tree kangaroo, manta, skink
   ========================================================= */
Object.assign(MOVES, {
  glowpulse: { name: 'Glow Pulse', type: 'Volt', pow: 60, acc: 100, pp: 20, fx: 'proj' },
  boilspray: { name: 'Boiling Spray', type: 'Venom', pow: 85, acc: 90, pp: 10, fx: 'proj', sec: { status: 'brn', p: 0.2 } },
  flashhop: { name: 'Flash Hop', type: 'Blaze', pow: 40, acc: 100, pp: 25, prio: 1 },
  canopydrop: { name: 'Canopy Drop', type: 'Bush', pow: 80, acc: 95, pp: 15 },
  tideglide: { name: 'Tide Glide', type: 'Reef', pow: 75, acc: 100, pp: 15 },
  tongueflash: { name: 'Tongue Flash', type: 'Plain', pow: 0, acc: 100, pp: 20, eff: { stat: 'atk', n: -2 }, desc: 'Flashes a bright blue tongue. Sharply lowers the foe\'s Attack.' }
});
Object.assign(MOVE_INFO, {
  glowpulse: 'Fires a pulse of living light.', boilspray: 'Blasts a boiling chemical spray. May burn.',
  flashhop: 'A blazing hop that always strikes first.', canopydrop: 'Drops on the foe from the treetops.',
  tideglide: 'Glides in on a surge of the tide.'
});
addSpecies([
  ['glimmet', { name: 'Glimmet', types: ['Volt'], base: { hp: 56, atk: 64, def: 54, spd: 82 }, evo: [34, 'lumiflare'], art: ['firefly', 0], catch: 90, xp: 130,
    learn: L(1, 'bump', 1, 'staticsnap', 6, 'zap', 11, 'embersp', 16, 'glowpulse', 22, 'frillflare', 28, 'glidespark', 34, 'cinderrush', 40, 'thunderclap'),
    dex: 'It breaks out of a Dangleglow\'s silk cocoon with wings and a glowing tail. On warm nights hundreds of them blink in the gullies, flashing messages to each other.' }],
  ['lumiflare', { name: 'Lumiflare', types: ['Volt', 'Blaze'], base: { hp: 72, atk: 94, def: 70, spd: 108 }, art: ['firefly', 1], catch: 45, xp: 180, mystic: '#f0ff80',
    learn: L(1, 'bump', 1, 'staticsnap', 6, 'zap', 11, 'embersp', 16, 'glowpulse', 22, 'frillflare', 28, 'glidespark', 34, 'cinderrush', 40, 'thunderclap'),
    dex: 'Its glow is as bright as a lantern and as hot as a candle. Lost travellers follow it out of the bush.' }],
  ['boomble', { name: 'Boomble', types: ['Venom'], base: { hp: 40, atk: 52, def: 52, spd: 40 }, evo: [28, 'scorchemist'], art: ['bombardier', 0], catch: 170, xp: 58,
    learn: L(1, 'bump', 1, 'hunker', 6, 'venomnip', 11, 'embersp', 16, 'toxicooze', 22, 'frillflare', 28, 'boilspray', 34, 'cinderrush', 40, 'deathbite'),
    dex: 'When bothered it fires a hot, popping spray from its tail. The noise alone scares most hunters off.' }],
  ['scorchemist', { name: 'Scorchemist', types: ['Venom', 'Blaze'], base: { hp: 70, atk: 94, def: 84, spd: 68 }, art: ['bombardier', 1], catch: 45, xp: 185, mystic: '#ff9050',
    learn: L(1, 'bump', 1, 'hunker', 6, 'venomnip', 11, 'embersp', 16, 'toxicooze', 22, 'frillflare', 28, 'boilspray', 34, 'cinderrush', 40, 'deathbite'),
    dex: 'It mixes potions inside its shell. Its blasts are hot enough to melt sand into glass.' }],
  ['hopplet', { name: 'Hopplet', types: ['Plain'], base: { hp: 38, atk: 44, def: 36, spd: 70 }, evo: [26, 'sunhopper'], art: ['hoppingmouse', 0], catch: 190, xp: 54,
    learn: L(1, 'bump', 1, 'grin', 5, 'quickhop', 10, 'embersp', 15, 'flashhop', 20, 'tailkick', 26, 'frillflare', 32, 'bowlover', 38, 'cinderrush'),
    dex: 'It bounds across the desert sand on huge back feet. It never needs to drink.' }],
  ['sunhopper', { name: 'Sunhopper', types: ['Plain', 'Blaze'], base: { hp: 66, atk: 84, def: 60, spd: 112 }, art: ['hoppingmouse', 1], catch: 50, xp: 175, mystic: '#ffc040',
    learn: L(1, 'bump', 1, 'grin', 5, 'quickhop', 10, 'embersp', 15, 'flashhop', 20, 'tailkick', 26, 'frillflare', 32, 'bowlover', 38, 'cinderrush'),
    dex: 'Its ears glow like the setting sun. It hops so fast it leaves little flames in its footprints.' }],
  ['canopeep', { name: 'Canopeep', types: ['Bush'], base: { hp: 52, atk: 54, def: 46, spd: 48 }, evo: [34, 'arborroo'], art: ['treekangaroo', 0], catch: 140, xp: 68,
    learn: L(1, 'bump', 1, 'stare', 7, 'leafflick', 12, 'jab', 18, 'gumleaf', 24, 'tailkick', 30, 'canopydrop', 36, 'onetwo', 42, 'vinelash'),
    dex: 'A kangaroo that climbs trees instead of hopping. It is clumsy on the ground but nimble up high.' }],
  ['arborroo', { name: 'Arborroo', types: ['Bush', 'Brawl'], base: { hp: 86, atk: 102, def: 78, spd: 74 }, art: ['treekangaroo', 1], catch: 45, xp: 190, mystic: '#a0ffa0',
    learn: L(1, 'bump', 1, 'stare', 7, 'leafflick', 12, 'jab', 18, 'gumleaf', 24, 'tailkick', 30, 'canopydrop', 36, 'onetwo', 42, 'vinelash'),
    dex: 'Vines wrap its fists like a boxer\'s tape. It guards the oldest trees of the high rainforest.' }],
  ['raylet', { name: 'Raylet', types: ['Reef'], base: { hp: 50, atk: 42, def: 46, spd: 56 }, evo: [36, 'mantaurora'], art: ['manta', 0], catch: 140, xp: 66,
    learn: L(1, 'bump', 1, 'hunker', 7, 'bubblejet', 12, 'winggust', 18, 'finslap', 24, 'tideglide', 30, 'swoop', 36, 'riptide', 42, 'skystrike'),
    dex: 'It glides along the sea floor like a flat kite. Little fish ride in its shadow.' }],
  ['mantaurora', { name: 'Mantaurora', types: ['Reef', 'Frost'], base: { hp: 84, atk: 80, def: 74, spd: 92 }, art: ['manta', 1], catch: 40, xp: 190, mystic: '#a8ffc8',
    learn: L(1, 'bump', 1, 'hunker', 7, 'bubblejet', 12, 'winggust', 18, 'finslap', 24, 'tideglide', 30, 'swoop', 36, 'riptide', 42, 'skystrike'),
    dex: 'When it leaps from the sea, colours like the southern lights ripple across its wings.' }],
  ['skinklet', { name: 'Skinklet', types: ['Earth'], base: { hp: 50, atk: 46, def: 54, spd: 30 }, evo: [24, 'azurascale'], art: ['skink', 0], catch: 190, xp: 54,
    learn: L(1, 'bump', 1, 'tongueflash', 6, 'digclaw', 11, 'mudsplash', 16, 'hunker', 20, 'sandblast', 26, 'bowlover', 32, 'burrowbash', 40, 'monolith'),
    dex: 'It lazes on warm paths. When scared it hisses and pokes out a bright blue tongue.' }],
  ['azurascale', { name: 'Azurascale', types: ['Earth', 'Plain'], base: { hp: 88, atk: 80, def: 96, spd: 46 }, art: ['skink', 1], catch: 50, xp: 175, mystic: '#40e0ff',
    learn: L(1, 'bump', 1, 'tongueflash', 6, 'digclaw', 11, 'mudsplash', 16, 'hunker', 20, 'sandblast', 26, 'bowlover', 32, 'burrowbash', 40, 'monolith'),
    dex: 'Its scales are tiles of turquoise stone. Its tongue glows so brightly it lights up its burrow.' }]
]);
ART.firefly = (p, s) => {
  const lg = '#2a2a1a';
  if (s === 0) {
    p.ln([30, 50, 26, 58], 1.2, lg); p.ln([35, 50, 35, 59], 1.2, lg); p.ln([40, 50, 44, 58], 1.2, lg);
    p.ci(46, 47, 5, '#c8f060'); p.ci(46, 47, 3.5, '#e8ff80'); p.ci(46, 47, 1.8, '#ffffd0');
    p.e(34, 46, 10, 5, '#3a3a2a'); p.e(33, 43, 9, 3, '#5a5a3a'); p.e(36, 41.5, 9, 2.6, '#d4ecf2', -0.1); p.ln([28, 41, 44, 42], 0.8, '#a8c8d4');
    p.ln([20, 42, 16, 36, 12, 35], 1, lg); p.ln([21, 42, 20, 35, 17, 33], 1, lg);
    p.b(22, 46, 4.5, 4, '#d8603a'); p.eye(20, 46, 1.2);
    for (const [x, y] of [[54, 40], [52, 54], [58, 48]]) p.ci(x, y, 0.8, '#e8ff80');
  } else {
    const gl = '#f0ff80', fo = '#ff9a40';
    p.e(40, 30, 14, 6, '#e8f8ff', -0.6); p.e(30, 28, 12, 5, '#d8f0ff', -1.1);
    p.ln([30, 48, 24, 60], 1.6, lg); p.ln([35, 48, 35, 61], 1.6, lg); p.ln([40, 48, 46, 60], 1.6, lg);
    p.wisp(54, 44, 10, 0.1, fo); p.wisp(52, 50, 9, 0.7, '#ffc060');
    p.ci(48, 44, 8, '#c8f060'); p.ci(48, 44, 6, gl); p.ci(48, 44, 3, '#ffffe0');
    p.e(32, 44, 11, 6, '#3a3a2a');
    p.ln([18, 38, 12, 28, 6, 26], 1.2, lg); p.ln([19, 38, 18, 28, 14, 24], 1.2, lg); p.ci(6, 26, 1.4, gl); p.ci(14, 24, 1.4, gl);
    p.b(20, 43, 5.5, 5, '#e8603a'); p.glowEye(18, 43, 1.6, gl);
    for (const [x, y] of [[10, 12], [56, 18], [8, 54], [60, 58]]) p.star(x, y, 1.8, gl);
  }
};
ART.bombardier = (p, s) => {
  const lg = '#1a1a1a';
  if (s === 0) {
    p.ln([28, 52, 24, 60], 1.5, lg); p.ln([36, 54, 36, 61], 1.5, lg); p.ln([44, 52, 48, 60], 1.5, lg);
    p.ln([20, 48, 14, 42, 10, 42], 1.2, lg);
    p.b(37, 48, 11, 8, '#24306c'); p.ln([33, 41, 31, 55], 2, '#f0c840'); p.ln([42, 41, 43, 55], 2, '#f0c840'); p.e(33, 43, 4, 1.5, '#5a6ab0');
    p.b(24, 49, 5, 4, '#e8902a'); p.eye(22, 48, 1.2);
    p.ci(51, 47, 2, '#f0f0e0'); p.ci(54, 45, 1.4, '#f0f0e0');
  } else {
    const gl = '#ff9050', pu = '#c070ff';
    p.wisp(54, 42, 11, -0.2, gl); p.wisp(55, 48, 10, 0.3, pu); p.wisp(52, 36, 8, -0.7, '#ffc070');
    p.ln([26, 50, 20, 61], 2, lg); p.ln([36, 52, 36, 62], 2, lg); p.ln([46, 50, 52, 61], 2, lg);
    p.ln([18, 42, 10, 32, 4, 32], 1.4, lg);
    p.b(37, 42, 15, 12, '#24306c'); p.e(33, 35, 6, 2, '#4a5aa8');
    p.ln([28, 38, 34, 34, 40, 38, 46, 34], 1.2, gl); p.ln([28, 46, 34, 42, 40, 46, 46, 42], 1.2, pu);
    p.gem(37, 29, 3, '#ffd0a0');
    p.b(20, 45, 7, 6, '#e8802a'); p.glowEye(18, 44, 1.8, gl);
    for (const [x, y] of [[10, 14], [26, 10], [60, 58]]) p.star(x, y, 1.8, '#ffffff');
  }
};
ART.hoppingmouse = (p, s) => {
  const fu = '#d8b080', be = '#f0e0c8', pk = '#e8a0a8';
  if (s === 0) {
    p.ln([42, 52, 54, 48, 60, 40], 1.4, '#c8a070'); p.e(60, 38, 2, 3.5, '#f0e0c0');
    p.b(36, 51, 9, 8, fu); p.e(32, 54, 5, 4, be);
    p.e(35, 59, 7, 2, '#c89a68');
    p.e(27, 31, 3, 6.5, fu, 0.1); p.e(27, 32, 1.6, 4.5, pk, 0.1);
    p.b(26, 42, 7, 6, fu); p.ci(19, 44, 1.2, pk);
    p.eye(24, 41, 2);
    p.ln([21, 45, 15, 44], 0.6, '#8a6a4a');
  } else {
    const sun = '#ffc040', fl = '#ff7a30';
    p.ring(28, 26, 13, 1.2, '#ffe0a0');
    p.ln([42, 50, 56, 46, 62, 36], 1.8, '#c8a070'); p.wisp(62, 33, 8, -1.5, fl); p.ci(62, 35, 2.5, sun);
    p.wisp(30, 62, 6, 3.0, fl); p.wisp(42, 62, 6, 0.1, fl);
    p.b(36, 49, 11, 10, fu); p.e(31, 52, 6, 6, be);
    p.e(35, 59, 8, 2.4, '#c89a68');
    p.e(24, 21, 3.5, 8, '#ffb050', -0.1); p.e(24, 22, 2, 6, '#ffe080', -0.1); p.e(32, 21, 3.5, 8, '#ffb050', 0.25); p.e(32, 22, 2, 6, '#ffe080', 0.25);
    p.b(26, 37, 8, 7, fu); p.ci(18, 39, 1.4, pk);
    p.glowEye(24, 36, 2.1, sun);
    for (const [x, y] of [[8, 12], [8, 44], [52, 14]]) p.star(x, y, 1.8, '#ffffff');
  }
};
ART.treekangaroo = (p, s) => {
  const fu = '#a85a34', be = '#e8c070', fc = '#d8a070', br = '#6a4a2a';
  if (s === 0) {
    p.r(10, 56, 46, 3, br);
    p.ln([42, 54, 46, 62], 4, '#8a4a2a');
    p.b(34, 46, 10, 10, fu); p.e(30, 48, 6, 7, be);
    p.ln([28, 48, 24, 56], 3, fu); p.ln([38, 52, 40, 56], 3.5, fu);
    p.e(28, 28, 2.6, 2.6, fu); p.e(21, 29, 2.4, 2.4, fu);
    p.b(25, 34, 7, 6, fu); p.e(21, 37, 4, 3, fc); p.ci(18, 37, 1.2, '#2a1a14');
    p.eye(23, 33, 1.5);
  } else {
    const vn = '#5aa040', gl = '#a0ffa0';
    p.r(4, 58, 56, 3, br); p.e(50, 57, 5, 2, vn);
    p.ln([44, 52, 50, 62, 48, 64], 5, '#8a4a2a');
    p.b(34, 42, 13, 13, fu); p.e(29, 45, 8, 9, be);
    p.ln([26, 44, 18, 38], 4, fu); p.b(16, 36, 4.5, 4.5, fu); p.ln([13, 34, 19, 38], 1.4, vn); p.ln([14, 38, 19, 35], 1.4, vn);
    p.ln([40, 46, 46, 40], 4, fu); p.b(47, 38, 4.5, 4.5, fu); p.ln([44, 36, 50, 40], 1.4, vn);
    p.e(28, 19, 3, 3, fu); p.e(20, 20, 2.8, 2.8, fu);
    for (const [x, y, a] of [[18, 14, -0.6], [24, 12, -1.2], [30, 13, -1.8]]) p.e(x, y, 3.2, 1.6, gl, a);
    p.b(24, 26, 8, 7, fu); p.e(20, 29, 4.5, 3.5, fc); p.ci(16, 29, 1.3, '#2a1a14');
    p.glowEye(22, 25, 1.8, gl);
    for (const [x, y] of [[6, 10], [56, 14], [60, 40]]) p.star(x, y, 1.8, '#ffffff');
  }
};
ART.manta = (p, s) => {
  if (s === 0) {
    p.ln([32, 54, 36, 62], 1, '#2a3a5a');
    p.p([32, 38, 4, 50, 32, 56, 60, 50], '#3a4a6a');
    p.e(20, 49, 4, 1.8, '#d8e0e8'); p.e(44, 49, 4, 1.8, '#d8e0e8');
    p.p([27, 41, 23, 34, 29, 39], '#3a4a6a'); p.p([37, 41, 41, 34, 35, 39], '#3a4a6a');
    p.eye(27, 44, 1.2); p.eye(37, 44, 1.2);
  } else {
    p.wisp(18, 60, 8, 2.6, '#a8ffc8'); p.wisp(46, 60, 8, 0.5, '#c0a8ff');
    p.ln([32, 50, 36, 63], 1.2, '#1a2a4a');
    p.p([32, 28, 0, 42, 32, 52, 64, 42], '#2a3a6a');
    OPAL.forEach((c, i) => { p.ln([6 + i * 2, 42 - i, 20 + i * 2, 36 - i * 0.5], 1.2, c); p.ln([58 - i * 2, 42 - i, 44 - i * 2, 36 - i * 0.5], 1.2, c); });
    p.e(18, 44, 5, 2, '#e0e8f8'); p.e(46, 44, 5, 2, '#e0e8f8');
    p.p([27, 31, 22, 22, 30, 29], '#2a3a6a'); p.p([37, 31, 42, 22, 34, 29], '#2a3a6a');
    p.glowEye(27, 35, 1.6, '#a8ffc8'); p.glowEye(37, 35, 1.6, '#a8ffc8');
    for (const [x, y] of [[8, 14], [56, 12], [32, 10]]) p.star(x, y, 1.8, '#ffffff');
  }
};
ART.skink = (p, s) => {
  if (s === 0) {
    const sc = '#a89070', bd = '#6a5a44';
    p.p([46, 47, 62, 52, 46, 54], sc);
    p.r(22, 54, 3, 5, bd); p.r(42, 54, 3, 5, bd);
    p.e(34, 50, 15, 6, sc);
    for (const x of [28, 34, 40, 46]) p.ln([x, 45, x, 55], 1.6, bd);
    p.b(18, 49, 6, 5, '#b8a080');
    p.p([12, 51, 5, 49, 6, 54], '#3a6ae8');
    p.eye(17, 47, 1.3);
  } else {
    const sc = '#8a8070', tq = '#40e0ff';
    p.p([48, 44, 64, 52, 48, 54], sc);
    p.r(20, 52, 4, 8, '#5a5040'); p.r(44, 52, 4, 8, '#5a5040');
    p.e(34, 47, 18, 8, sc);
    for (const x of [26, 32, 38, 44, 50]) p.ln([x, 40, x, 54], 1.8, tq);
    for (const x of [26, 34, 42]) p.gem(x, 38, 2.4, '#a0f8ff');
    p.b(15, 46, 8, 6.5, '#9a9080');
    p.p([8, 48, 0, 44, 2, 52], '#3a7af8'); p.ci(3, 47, 1.2, '#c0e8ff');
    p.glowEye(14, 43, 1.8, tq);
    for (const [x, y] of [[8, 20], [34, 22], [60, 30]]) p.star(x, y, 1.8, '#ffffff');
  }
};
addEnc('route1', [{ sp: 'skinklet', min: 3, max: 5, p: 6 }]);
addEnc('woods', [{ sp: 'skinklet', min: 6, max: 8, p: 4 }]);
addEnc('route3', [{ sp: 'raylet', min: 12, max: 15, p: 4 }]);
addEnc('route4', [{ sp: 'boomble', min: 18, max: 21, p: 5 }, { sp: 'hopplet', min: 18, max: 20, p: 6 }]);
addEnc('route5', [{ sp: 'glimmet', min: 24, max: 26, p: 6 }, { sp: 'azurascale', min: 25, max: 27, p: 3 }]);
addEnc('route6', [{ sp: 'canopeep', min: 28, max: 31, p: 6 }]);
addEnc('route7', [{ sp: 'raylet', min: 32, max: 34, p: 5 }]);
addEnc('route8', [{ sp: 'lumiflare', min: 37, max: 39, p: 3 }, { sp: 'scorchemist', min: 37, max: 39, p: 4 }, { sp: 'sunhopper', min: 36, max: 38, p: 4 }]);
addEnc('route9', [{ sp: 'mantaurora', min: 41, max: 43, p: 3 }]);

/* =========================================================
   BATCH: black swan, taipan, lungfish, bogong moth, hammerhead, marsupial mole
   ========================================================= */
Object.assign(MOVES, {
  dusksong: { name: 'Dusk Song', type: 'Plain', pow: 80, acc: 100, pp: 10, fx: 'proj' },
  coilstrike: { name: 'Coil Strike', type: 'Venom', pow: 90, acc: 90, pp: 10, sec: { status: 'psn', p: 0.2 } },
  mudgulp: { name: 'Mud Gulp', type: 'Earth', pow: 65, acc: 100, pp: 15, drain: true },
  mothswarm: { name: 'Moth Swarm', type: 'Sky', pow: 70, acc: 95, pp: 15, fx: 'proj' },
  hammerhead: { name: 'Hammer Head', type: 'Brawl', pow: 85, acc: 95, pp: 10 },
  sandswim: { name: 'Sand Swim', type: 'Earth', pow: 50, acc: 100, pp: 20, prio: 1 }
});
Object.assign(MOVE_INFO, {
  dusksong: 'Sings a haunting song at sunset.', coilstrike: 'Uncoils in a lightning strike. May poison.',
  mudgulp: 'Gulps mud and drains the foe\'s energy.', mothswarm: 'Sends a dusty cloud of moths at the foe.',
  hammerhead: 'Slams the foe with a wide, hard head.', sandswim: 'Swims through sand to strike first.'
});
addSpecies([
  ['inkygnet', { name: 'Inkygnet', types: ['Reef'], base: { hp: 50, atk: 44, def: 46, spd: 48 }, evo: [30, 'swanoir'], art: ['blackswan', 0], catch: 150, xp: 62,
    learn: L(1, 'peck', 1, 'grin', 7, 'bubblejet', 12, 'winggust', 18, 'billsplash', 24, 'swoop', 30, 'dusksong', 36, 'riptide', 42, 'kingtide'),
    dex: 'A fluffy grey chick that rides on its parent\'s back. It will be black as ink when it grows up.' }],
  ['swanoir', { name: 'Swanoir', types: ['Reef', 'Spirit'], base: { hp: 82, atk: 80, def: 76, spd: 86 }, art: ['blackswan', 1], catch: 45, xp: 185, mystic: '#c0a8ff',
    learn: L(1, 'peck', 1, 'grin', 7, 'bubblejet', 12, 'winggust', 18, 'billsplash', 24, 'swoop', 30, 'dusksong', 36, 'riptide', 42, 'kingtide'),
    dex: 'It glides across lakes at twilight. Its song makes the stars come out early.' }],
  ['hisslet', { name: 'Hisslet', types: ['Venom'], base: { hp: 40, atk: 56, def: 38, spd: 62 }, evo: [30, 'fiercoil'], art: ['taipan', 0], catch: 140, xp: 62,
    learn: L(1, 'venomnip', 1, 'stare', 7, 'digclaw', 12, 'fangjab', 18, 'mudsplash', 24, 'toxicooze', 30, 'coilstrike', 36, 'burrowbash', 42, 'deathbite'),
    dex: 'Shy and quick, it hides in deep cracks of the dry earth. It would much rather flee than fight.' }],
  ['fiercoil', { name: 'Fiercoil', types: ['Venom', 'Earth'], base: { hp: 70, atk: 100, def: 66, spd: 100 }, art: ['taipan', 1], catch: 40, xp: 190, mystic: '#ffb030',
    learn: L(1, 'venomnip', 1, 'stare', 7, 'digclaw', 12, 'fangjab', 18, 'mudsplash', 24, 'toxicooze', 30, 'coilstrike', 36, 'burrowbash', 42, 'deathbite'),
    dex: 'Its scales turn dark in winter to soak up the sun. One glance from its amber eyes freezes prey in place.' }],
  ['fluttle', { name: 'Fluttle', types: ['Sky'], base: { hp: 40, atk: 42, def: 40, spd: 56 }, evo: [22, 'mothalune'], art: ['bogong', 0], catch: 190, xp: 52,
    learn: L(1, 'bump', 1, 'fluff', 6, 'winggust', 11, 'mudsplash', 16, 'mothswarm', 22, 'sandblast', 28, 'swoop', 34, 'moonbeam', 40, 'burrowbash'),
    dex: 'Every spring, millions fly to the high mountains to sleep in cool caves. They follow the same path each year.' }],
  ['mothalune', { name: 'Mothalune', types: ['Sky', 'Earth'], base: { hp: 70, atk: 76, def: 70, spd: 92 }, art: ['bogong', 1], catch: 50, xp: 170, mystic: '#e8d8a0',
    learn: L(1, 'bump', 1, 'fluff', 6, 'winggust', 11, 'mudsplash', 16, 'mothswarm', 22, 'sandblast', 28, 'swoop', 34, 'moonbeam', 40, 'burrowbash'),
    dex: 'The moon spots on its wings glow softly in the dark. Whole caves shimmer when a swarm settles in.' }],
  ['goldig', { name: 'Goldig', types: ['Earth'], base: { hp: 46, atk: 50, def: 50, spd: 44 }, evo: [32, 'aurumole'], art: ['marsupialmole', 0], catch: 120, xp: 66,
    learn: L(1, 'swipe', 1, 'hunker', 7, 'digclaw', 12, 'sandswim', 18, 'mudsplash', 24, 'sandblast', 30, 'burrowbash', 36, 'spikeroll', 42, 'monolith'),
    dex: 'It swims through desert sand as if it were water. It has no eyes, but it never gets lost.' }],
  ['aurumole', { name: 'Aurumole', types: ['Earth'], base: { hp: 76, atk: 92, def: 84, spd: 76 }, art: ['marsupialmole', 1], catch: 40, xp: 180, mystic: '#fff0a0',
    learn: L(1, 'swipe', 1, 'hunker', 7, 'digclaw', 12, 'sandswim', 18, 'mudsplash', 24, 'sandblast', 30, 'burrowbash', 36, 'spikeroll', 42, 'monolith'),
    dex: 'Its fur shines like spun gold. A crystal on its brow lets it sense every grain of sand around it.' }]
]);
ART.blackswan = (p, s) => {
  const wa = '#7ac8f0';
  if (s === 0) {
    p.e(34, 58, 22, 2.5, wa);
    p.b(36, 50, 11, 8, '#8a8a90'); p.e(40, 48, 6, 4, '#7a7a80', 0.3);
    p.ln([28, 46, 25, 36], 3.2, '#8a8a90');
    p.b(24, 33, 5, 4.5, '#9a9aa0');
    p.p([20, 33, 13, 35, 20, 36], '#5a5a5a'); p.eye(23, 32, 1.2);
  } else {
    const vi = '#c0a8ff';
    p.e(36, 59, 26, 3, wa); p.wisp(56, 58, 8, -0.4, vi); p.wisp(12, 58, 7, -2.6, vi);
    p.b(38, 48, 14, 10, '#1a1a22');
    for (const [x, y, a] of [[40, 39, -0.6], [46, 38, -0.3], [52, 40, 0]]) { p.e(x, y, 5, 2.6, '#2a2a38', a); p.e(x + 2, y - 1, 1.6, 1.6, '#3a3a4c'); }
    p.e(53, 47, 4, 2, '#f0f0f0');
    p.ln([28, 46, 22, 36, 26, 26, 24, 20], 3.6, '#1a1a22');
    p.b(22, 18, 5, 4.5, '#1a1a22');
    p.p([18, 18, 8, 21, 18, 22], '#e03a3a'); p.ln([12, 19, 12, 21], 1, '#f0f0f0');
    p.glowEye(22, 17, 1.6, '#ff6a8a'); p.star(25, 10, 2, '#ffffff');
    for (const [x, y] of [[8, 10], [50, 14], [60, 30]]) p.star(x, y, 1.8, vi);
  }
};
ART.taipan = (p, s) => {
  if (s === 0) {
    p.e(36, 55, 14, 5, '#a8783a'); p.e(37, 51, 11, 4, '#b8884a'); p.e(36, 52, 8, 1.4, '#e0c890');
    p.ln([30, 49, 26, 41, 22, 37], 4, '#b8884a');
    p.b(20, 35, 5, 4, '#c89858');
    p.ln([15, 36, 11, 36, 9, 34], 0.8, '#e03a3a'); p.ln([11, 36, 9, 38], 0.8, '#e03a3a');
    p.eye(19, 34, 1.2);
  } else {
    const gl = '#ffd060';
    p.wisp(10, 60, 9, -2.8, '#e0c080'); p.wisp(58, 60, 9, -0.3, '#e0c080');
    p.e(36, 56, 20, 6, '#8a5a2a'); p.e(38, 50, 16, 5, '#9a6a32'); p.e(40, 45, 12, 4, '#a8783a');
    p.ln([22, 56, 50, 56], 1, gl); p.ln([26, 50, 50, 50], 1, gl); p.ln([32, 45, 48, 45], 1, gl);
    p.ln([34, 44, 28, 30, 22, 22], 5, '#a8783a');
    p.b(19, 20, 7, 5.5, '#4a2a1a');
    p.p([14, 24, 15, 28, 16, 24], '#ffffff');
    p.ln([12, 22, 7, 22, 4, 19], 1, '#e03a3a'); p.ln([7, 22, 4, 25], 1, '#e03a3a');
    p.glowEye(18, 18, 1.9, '#ffb030');
    for (const [x, y] of [[8, 8], [36, 10], [58, 30]]) p.star(x, y, 1.8, '#ffffff');
  }
};
ART.bogong = (p, s) => {
  if (s === 0) {
    // Fluttle: a resting bogong moth seen from above, wings folded into a brown arrowhead
    const wd = '#5a3e26', wl = '#a8885a', an = '#5a3a24';
    p.p([32, 22, 56, 52, 32, 47, 8, 52], '#7a5a3a');
    p.p([32, 30, 49, 50, 32, 46, 15, 50], '#6a4c30');
    p.ln([32, 25, 32, 46], 1, wd);
    for (const sx of [-1, 1]) { p.e(32 + sx * 10, 40, 3, 2, wd, sx * 0.5); p.ci(32 + sx * 15, 46, 1.8, wd); p.ln([32 + sx * 4, 33, 32 + sx * 19, 48], 1, wl); }
    p.e(32, 27, 6.5, 6, '#8a6a4a'); p.e(32, 25, 5, 3, wl);
    p.ci(32, 20, 4.5, '#9a7a5a');
    p.ln([30, 16, 25, 8, 21, 5], 1, an); p.ln([34, 16, 39, 8, 43, 5], 1, an);
    for (const sx of [-1, 1]) for (const t of [0.3, 0.55, 0.8]) { const x = 32 + sx * (2 + t * 9), y = 16 - t * 10; p.ln([x, y, x + sx * 1.6, y - 1.6], 0.7, an); }
    p.eye(30, 19.5, 1.4); p.eye(34, 19.5, 1.4);
  } else {
    const gl = '#e8d8a0';
    p.p([30, 34, 4, 16, 1, 38, 12, 50, 30, 46], '#6a4a30'); p.p([36, 34, 62, 16, 63, 38, 52, 50, 36, 46], '#6a4a30');
    p.ring(16, 32, 4, 1.4, gl); p.ci(16, 32, 1.8, '#fff8d0'); p.ring(50, 32, 4, 1.4, gl); p.ci(50, 32, 1.8, '#fff8d0');
    p.e(14, 44, 3, 1.6, '#a8885a'); p.e(52, 44, 3, 1.6, '#a8885a');
    p.e(33, 42, 4, 10, '#8a6a4a');
    p.ln([31, 32, 24, 20], 1.2, '#5a3a24'); p.ln([35, 32, 42, 20], 1.2, '#5a3a24'); p.ci(24, 20, 1.5, gl); p.ci(42, 20, 1.5, gl);
    p.ci(33, 33, 3.4, '#9a7a5a'); p.glowEye(31.5, 33, 1.3, gl); p.glowEye(35, 33, 1.3, gl);
    for (const [x, y] of [[6, 8], [58, 6], [8, 58], [58, 58]]) p.star(x, y, 1.6, '#ffffff');
  }
};
ART.marsupialmole = (p, s) => {
  if (s === 0) {
    p.e(34, 59, 24, 4, '#e0c080');
    p.e(48, 54, 2, 3, '#d8b050');
    p.b(36, 51, 12, 8, '#f0c860');
    p.b(24, 51, 6, 5.5, '#f0d070');
    p.p([18, 49, 13, 52, 18, 55], '#e8a8a0');
    p.p([26, 56, 20, 61, 30, 59], '#f0f0e0'); p.p([40, 56, 36, 61, 44, 60], '#f0f0e0');
  } else {
    const gd = '#ffd860', gl = '#fff0a0';
    p.e(34, 60, 28, 4, '#e0c080'); p.wisp(56, 56, 8, -0.5, '#f0d8a0'); p.wisp(10, 56, 8, -2.7, '#f0d8a0');
    p.e(52, 50, 2.6, 4, '#e8c050');
    p.b(36, 47, 16, 11, gd); p.e(32, 44, 7, 3, '#fff4c0');
    p.b(20, 47, 8, 7, '#ffe080');
    p.p([12, 44, 5, 48, 12, 52], '#ffb0c0'); p.gem(22, 40, 2.6, gl);
    p.p([22, 54, 14, 62, 28, 60], '#fff8e0'); p.p([42, 54, 38, 62, 48, 61], '#fff8e0');
    for (const [x, y] of [[8, 16], [34, 22], [58, 30]]) p.star(x, y, 1.8, '#ffffff');
  }
};
addEnc('woods', [{ sp: 'fluttle', min: 5, max: 8, p: 4 }]);
addEnc('route3', [{ sp: 'inkygnet', min: 12, max: 15, p: 3 }]);
addEnc('route4', [{ sp: 'hisslet', min: 18, max: 21, p: 4 }, { sp: 'goldig', min: 18, max: 21, p: 3 }]);
addEnc('route6', [{ sp: 'mothalune', min: 29, max: 31, p: 3 }]);
addEnc('route7', [{ sp: 'inkygnet', min: 32, max: 34, p: 3 }]);
addEnc('route8', [{ sp: 'fiercoil', min: 37, max: 39, p: 3 }, { sp: 'goldig', min: 36, max: 38, p: 3 }]);
addEnc('route9', [{ sp: 'swanoir', min: 41, max: 43, p: 3 }]);

/* =========================================================
   BATCH: sea lion, carpet python, sea star, honey possum
   ========================================================= */
Object.assign(MOVES, {
  flockrush: { name: 'Flock Rush', type: 'Sky', pow: 75, acc: 100, pp: 15 },
  flipperslam: { name: 'Flipper Slam', type: 'Brawl', pow: 75, acc: 100, pp: 15 },
  squeeze: { name: 'Squeeze', type: 'Brawl', pow: 60, acc: 100, pp: 20, sec: { stat: 'spd', n: -1, p: 0.5 } },
  quickpeck: { name: 'Quick Peck', type: 'Sky', pow: 40, acc: 100, pp: 25, prio: 1 },
  crownspike: { name: 'Crown Spike', type: 'Venom', pow: 80, acc: 95, pp: 15, sec: { status: 'psn', p: 0.2 } },
  nectarsip: { name: 'Nectar Sip', type: 'Bush', pow: 55, acc: 100, pp: 15, drain: true }
});
Object.assign(MOVE_INFO, {
  flockrush: 'A whole flock dives in at once.', flipperslam: 'Slaps the foe with a heavy flipper.',
  squeeze: 'Wraps around the foe and squeezes. May lower Speed.', quickpeck: 'A darting peck that always strikes first.',
  crownspike: 'Jabs with venomous spines. May poison.', nectarsip: 'Sips the foe\'s energy like nectar.'
});
addSpecies([
  ['flipup', { name: 'Flipup', types: ['Reef'], base: { hp: 54, atk: 52, def: 46, spd: 50 }, evo: [34, 'tidemane'], art: ['sealion', 0], catch: 140, xp: 68,
    learn: L(1, 'bump', 1, 'grin', 7, 'bubblejet', 12, 'jab', 18, 'finslap', 24, 'flipperslam', 30, 'riptide', 36, 'onetwo', 39, 'hammerhead', 42, 'kingtide'),
    dex: 'It loves to show off for people on the beach. It flops on the sand and barks for attention.' }],
  ['tidemane', { name: 'Tidemane', types: ['Reef', 'Brawl'], base: { hp: 90, atk: 100, def: 80, spd: 74 }, art: ['sealion', 1], catch: 45, xp: 190, mystic: '#80d8ff',
    learn: L(1, 'bump', 1, 'grin', 7, 'bubblejet', 12, 'jab', 18, 'finslap', 24, 'flipperslam', 30, 'riptide', 36, 'onetwo', 39, 'hammerhead', 42, 'kingtide'),
    dex: 'Its mane is made of sea foam that never blows away. It rules the rocky islands of the south.' }],
  ['coilet', { name: 'Coilet', types: ['Bush'], base: { hp: 50, atk: 50, def: 48, spd: 40 }, evo: [32, 'tapestrix'], art: ['python', 0], catch: 150, xp: 64,
    learn: L(1, 'bump', 1, 'stare', 7, 'leafflick', 12, 'squeeze', 18, 'sapdrain', 24, 'tailkick', 30, 'gumleaf', 36, 'onetwo', 42, 'vinelash'),
    dex: 'It sleeps in the rafters of old sheds and keeps them free of mice. Farmers are glad to have one.' }],
  ['tapestrix', { name: 'Tapestrix', types: ['Bush', 'Brawl'], base: { hp: 92, atk: 96, def: 86, spd: 58 }, art: ['python', 1], catch: 45, xp: 190, mystic: '#e0c080',
    learn: L(1, 'bump', 1, 'stare', 7, 'leafflick', 12, 'squeeze', 18, 'sapdrain', 24, 'tailkick', 30, 'gumleaf', 36, 'onetwo', 42, 'vinelash'),
    dex: 'The patterns on its scales slowly change, telling old stories of the land. It can coil around a whole tree.' }],
  ['spinestar', { name: 'Spinestar', types: ['Reef'], base: { hp: 44, atk: 46, def: 58, spd: 30 }, evo: [30, 'thornacle'], art: ['seastar', 0], catch: 160, xp: 60,
    learn: L(1, 'bump', 1, 'hunker', 7, 'venomnip', 12, 'bubblejet', 18, 'toxicooze', 24, 'billsplash', 30, 'crownspike', 36, 'riptide', 42, 'deathbite'),
    dex: 'It creeps across the reef on hundreds of tiny feet. Its spines are best left alone.' }],
  ['thornacle', { name: 'Thornacle', types: ['Reef', 'Venom'], base: { hp: 76, atk: 86, def: 100, spd: 44 }, art: ['seastar', 1], catch: 45, xp: 180, mystic: '#ff80c0',
    learn: L(1, 'bump', 1, 'hunker', 7, 'venomnip', 12, 'bubblejet', 18, 'toxicooze', 24, 'billsplash', 30, 'crownspike', 36, 'riptide', 42, 'deathbite'),
    dex: 'Each of its many arms ends in a glowing crystal crown. It can grow back any arm it loses.' }],
  ['nectip', { name: 'Nectip', types: ['Bush'], base: { hp: 36, atk: 38, def: 36, spd: 66 }, evo: [20, 'honeyglow'], art: ['honeypossum', 0], catch: 200, xp: 48,
    learn: L(1, 'bump', 1, 'grin', 5, 'leafflick', 9, 'quickhop', 13, 'nectarsip', 18, 'swipe', 23, 'gumleaf', 28, 'moonbeam', 34, 'vinelash'),
    dex: 'Smaller than a mouse, it pokes its long snout into flowers. It eats nothing but nectar and pollen.' }],
  ['honeyglow', { name: 'Honeyglow', types: ['Bush', 'Plain'], base: { hp: 64, atk: 70, def: 62, spd: 106 }, art: ['honeypossum', 1], catch: 55, xp: 165, mystic: '#ffe080',
    learn: L(1, 'bump', 1, 'grin', 5, 'leafflick', 9, 'quickhop', 13, 'nectarsip', 18, 'swipe', 23, 'gumleaf', 28, 'moonbeam', 34, 'vinelash'),
    dex: 'Golden pollen drifts from its fur like glitter. Flowers open early just to greet it.' }]
]);
ART.sealion = (p, s) => {
  if (s === 0) {
    p.e(34, 60, 24, 2, '#e0c890');
    p.p([46, 54, 58, 52, 60, 58, 46, 59], '#6a5a4a');
    p.b(38, 50, 12, 9, '#9a8068'); p.e(34, 54, 8, 4, '#c8b090');
    p.e(28, 57, 6, 2, '#6a5a4a', 0.3);
    p.ln([30, 46, 24, 34], 7, '#9a8068');
    p.b(22, 30, 7, 6, '#a88a70'); p.e(15, 32, 4, 3, '#a88a70'); p.ci(12, 31, 1.2, '#2a1a14');
    p.ln([14, 34, 10, 35], 0.6, '#5a4a3a'); p.eye(20, 28, 1.6);
  } else {
    const fm = '#e8f8ff', gl = '#80d8ff';
    p.e(34, 61, 28, 2.5, '#7ac8f0'); p.wisp(56, 60, 8, -0.4, fm);
    p.p([46, 52, 62, 48, 63, 56, 46, 58], '#4a4a5a');
    p.b(38, 48, 14, 11, '#6a6070'); p.e(33, 53, 9, 5, '#a89a90');
    p.e(26, 56, 8, 2.6, '#4a4a5a', 0.3);
    for (const [x, y, a] of [[30, 26, -2.4], [34, 28, -1.8], [36, 34, -1.0], [26, 22, -2.9], [38, 40, -0.4]]) p.wisp(x, y, 9, a, a < -2 ? '#c8ecff' : fm);
    p.ln([30, 44, 24, 30], 8, '#6a6070');
    p.b(21, 25, 8, 7, '#7a7080'); p.e(13, 27, 4.5, 3.5, '#7a7080'); p.ci(10, 26, 1.3, '#1a1a24');
    p.glowEye(19, 23, 1.8, gl);
    for (const [x, y] of [[8, 10], [52, 14], [60, 34]]) p.star(x, y, 1.8, '#ffffff');
  }
};
ART.python = (p, s) => {
  if (s === 0) {
    const sc = '#3a9a4a', dk = '#22663a', lt = '#f0f8d8';
    p.e(36, 55, 16, 5, sc); p.e(38, 50, 12, 4, sc);
    for (const [x, y] of [[26, 55], [34, 56], [42, 55], [48, 54], [32, 50], [40, 50], [46, 49]]) p.e(x, y, 2.2, 1.4, dk);
    for (const [x, y] of [[30, 54], [38, 55], [36, 49], [44, 50]]) p.ci(x, y, 0.9, lt);
    p.ln([30, 48, 24, 40, 20, 36], 4, sc);
    p.b(18, 35, 5.5, 4, '#4aae58');
    p.ln([13, 36, 9, 36, 7, 34], 0.8, '#d04a4a'); p.ln([9, 36, 7, 38], 0.8, '#d04a4a');
    p.eye(17, 34, 1.2);
  } else {
    const sc = '#6a8a3a', dk = '#2c3a18', gd = '#e8d870';
    p.ln([48, 60, 54, 44, 50, 30, 54, 16], 6, '#5a4a2a'); p.e(54, 12, 6, 2.5, '#5aa040', -0.4); p.e(48, 10, 5, 2, '#7ac050', 0.4);
    p.e(36, 56, 20, 6, sc); p.e(38, 50, 16, 5, sc); p.e(40, 45, 11, 4, sc);
    for (const [x, y] of [[22, 56], [30, 57], [38, 57], [46, 56], [28, 50], [36, 51], [44, 50], [36, 45], [44, 45]]) { p.e(x, y, 2.4, 1.5, dk); p.ci(x + 2, y, 0.9, gd); }
    p.ln([33, 44, 26, 32, 20, 26], 5, sc);
    p.b(17, 25, 7, 5.5, '#7a9a48');
    p.ln([11, 26, 6, 26, 3, 23], 1, '#e04a4a'); p.ln([6, 26, 3, 29], 1, '#e04a4a');
    p.glowEye(16, 23, 1.8, gd);
    for (const [x, y] of [[10, 10], [32, 14], [8, 44]]) p.star(x, y, 1.8, '#ffffff');
  }
};
ART.seastar = (p, s) => {
  if (s === 0) {
    const c = '#d86a5a', d = '#a84a3a';
    p.e(32, 58, 22, 3, '#e0c890');
    for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * Math.PI * 2 / 5; p.e(32 + Math.cos(a) * 9, 44 + Math.sin(a) * 9, 9, 4, c, a); }
    p.b(32, 44, 8, 8, c);
    for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * Math.PI * 2 / 5; p.ln([32 + Math.cos(a) * 6, 44 + Math.sin(a) * 6, 32 + Math.cos(a) * 15, 44 + Math.sin(a) * 15], 1, d); }
    p.eye(29, 43, 1.3); p.eye(35, 43, 1.3);
  } else {
    const c = '#b84a8a', sp = '#f0e0f0', gl = '#ff80c0';
    p.e(32, 60, 26, 3, '#e0c890');
    for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + i * Math.PI * 2 / 7; const x = 32 + Math.cos(a) * 14, y = 40 + Math.sin(a) * 14;
      p.e(32 + Math.cos(a) * 10, 40 + Math.sin(a) * 10, 11, 4.5, c, a); p.gem(32 + Math.cos(a) * 21, 40 + Math.sin(a) * 19, 2.4, gl);
      p.p([x - 1, y, x + Math.cos(a - 1.2) * 4, y + Math.sin(a - 1.2) * 4, x + 1, y], sp); }
    p.b(32, 40, 10, 10, c); p.ring(32, 40, 5, 1, gl);
    p.glowEye(29, 39, 1.6, gl); p.glowEye(35, 39, 1.6, gl);
    for (const [x, y] of [[6, 8], [58, 10], [60, 50]]) p.star(x, y, 1.8, '#ffffff');
  }
};
ART.honeypossum = (p, s) => {
  if (s === 0) {
    p.r(14, 57, 40, 2, '#6a4a2a');
    p.ln([40, 52, 50, 50, 54, 56, 50, 60], 1.6, '#8a6a4a');
    p.b(34, 50, 8, 6, '#9a7a5a'); p.ln([30, 45, 42, 47], 1.4, '#4a3020'); p.e(31, 53, 4, 3, '#e8d0b0');
    p.e(28, 41, 2, 2.5, '#9a7a5a');
    p.b(25, 47, 5, 4.5, '#a88a6a'); p.p([21, 46, 12, 48, 21, 50], '#a88a6a'); p.ci(12, 48, 0.9, '#2a1a14');
    p.eye(23, 46, 1.3);
    p.e(10, 44, 4, 2, '#f05a8a', 0.4); p.e(12, 41, 3, 1.6, '#f88ab0', -0.3);
  } else {
    const gd = '#ffe080';
    for (const [x, y] of [[8, 38], [14, 30], [56, 24], [50, 14], [20, 14]]) p.ci(x, y, 1, gd);
    p.r(8, 57, 50, 2, '#6a4a2a');
    p.e(8, 50, 5, 2.5, '#f05a8a', 0.4); p.e(12, 46, 4, 2, '#f88ab0', -0.4); p.e(6, 46, 3, 2, '#ffb0d0', 0.9);
    p.ln([42, 50, 54, 48, 60, 54, 56, 60], 2, '#8a6a4a'); p.ci(56, 60, 2, gd);
    p.b(35, 47, 10, 8, '#a88050'); p.ln([28, 40, 44, 43], 1.6, '#6a4020'); p.e(31, 51, 5, 4, '#f8e0b8');
    p.e(28, 34, 2.6, 3.4, '#a88050'); p.e(34, 34, 2.4, 3.2, '#a88050');
    p.b(24, 42, 6.5, 6, '#b89060'); p.p([19, 41, 9, 44, 19, 46], '#b89060'); p.ci(9, 44, 1, '#2a1a14');
    p.glowEye(22, 41, 1.6, gd);
    for (const [x, y] of [[36, 20], [60, 36], [4, 22]]) p.star(x, y, 1.8, '#ffffff');
  }
};
addEnc('route1', [{ sp: 'nectip', min: 3, max: 5, p: 4 }]);
addEnc('route3', [{ sp: 'spinestar', min: 12, max: 15, p: 4 }]);
addEnc('route5', [{ sp: 'coilet', min: 24, max: 27, p: 4 }]);
addEnc('route6', [{ sp: 'coilet', min: 28, max: 31, p: 3 }, { sp: 'honeyglow', min: 28, max: 30, p: 3 }]);
addEnc('route7', [{ sp: 'flipup', min: 32, max: 33, p: 4 }, { sp: 'thornacle', min: 33, max: 35, p: 3 }]);
addEnc('route9', [{ sp: 'tidemane', min: 41, max: 43, p: 3 }, { sp: 'tapestrix', min: 41, max: 43, p: 3 }]);

/* =========================================================
   BATCH: yabby, termite mound, giant earthworm, glow-worm, long-necked turtle
   ========================================================= */
Object.assign(MOVES, {
  clawlance: { name: 'Claw Lance', type: 'Reef', pow: 85, acc: 95, pp: 10 },
  moundwall: { name: 'Mound Wall', type: 'Earth', pow: 0, acc: 0, pp: 20, eff: { stat: 'def', n: 2, self: true }, desc: 'Builds a wall of hard red clay. Sharply raises Defence.' },
  coilslam: { name: 'Coil Slam', type: 'Earth', pow: 85, acc: 90, pp: 10 },
  keennose: { name: 'Keen Nose', type: 'Plain', pow: 0, acc: 0, pp: 20, eff: { stat: 'atk', n: 1, self: true }, desc: 'Sniffs out the foe\'s weak spot. Raises Attack.' },
  glowthread: { name: 'Glow Thread', type: 'Volt', pow: 0, acc: 95, pp: 20, eff: { stat: 'spd', n: -2 }, desc: 'Dangles sticky glowing threads. Sharply lowers the foe\'s Speed.' },
  necksnap: { name: 'Neck Snap', type: 'Reef', pow: 70, acc: 100, pp: 15 }
});
Object.assign(MOVE_INFO, {
  clawlance: 'Thrusts a huge claw like a knight\'s lance.', coilslam: 'Bursts from the ground and slams down.',
  necksnap: 'Shoots out a long neck to snap at the foe.'
});
addSpecies([
  ['termound', { name: 'Termound', types: ['Earth'], base: { hp: 56, atk: 42, def: 66, spd: 24 }, evo: [34, 'cathedrite'], art: ['termites', 0], catch: 150, xp: 64,
    learn: L(1, 'bump', 1, 'hunker', 7, 'digclaw', 12, 'leafflick', 18, 'moundwall', 24, 'sandblast', 30, 'gumleaf', 36, 'burrowbash', 44, 'monolith'),
    dex: 'A walking mound of red clay with thousands of tiny workers inside. It keeps itself cool on the hottest days.' }],
  ['cathedrite', { name: 'Cathedrite', types: ['Earth', 'Bush'], base: { hp: 92, atk: 78, def: 112, spd: 34 }, art: ['termites', 1], catch: 40, xp: 190, mystic: '#ffb060',
    learn: L(1, 'bump', 1, 'hunker', 7, 'digclaw', 12, 'leafflick', 18, 'moundwall', 24, 'sandblast', 30, 'gumleaf', 36, 'burrowbash', 44, 'monolith'),
    dex: 'Its spires tower over the savanna and its windows glow at night. Its builders have worked on it for a hundred years.' }],
  ['squirmlet', { name: 'Squirmlet', types: ['Earth'], base: { hp: 58, atk: 46, def: 44, spd: 34 }, evo: [30, 'gurgulon'], art: ['earthworm', 0], catch: 180, xp: 56,
    learn: L(1, 'bump', 1, 'hunker', 6, 'mudsplash', 11, 'bubblejet', 16, 'digclaw', 22, 'mudgulp', 28, 'coilslam', 34, 'riptide', 42, 'monolith'),
    dex: 'You can hear it gurgle as it slides through wet soil. It is far longer than it looks.' }],
  ['gurgulon', { name: 'Gurgulon', types: ['Earth', 'Reef'], base: { hp: 110, atk: 84, def: 76, spd: 42 }, art: ['earthworm', 1], catch: 40, xp: 185, mystic: '#60f0e0',
    learn: L(1, 'bump', 1, 'hunker', 6, 'mudsplash', 11, 'bubblejet', 16, 'digclaw', 22, 'mudgulp', 28, 'coilslam', 34, 'riptide', 42, 'monolith'),
    dex: 'A giant that loops in and out of the hills. Springs bubble up wherever it has passed.' }],
  ['dangleglow', { name: 'Dangleglow', types: ['Volt'], base: { hp: 40, atk: 40, def: 42, spd: 52 }, evo: [18, 'glimmet'], art: ['glowworm', 0], catch: 170, xp: 58,
    learn: L(1, 'bump', 1, 'glowthread', 6, 'zap', 11, 'venomnip', 16, 'glowpulse', 22, 'digclaw', 28, 'glidespark', 34, 'sandblast', 40, 'thunderclap'),
    dex: 'It hangs from cave ceilings and lowers glowing threads to catch midges. A cave full of them looks like a starry sky.' }],
  ['neckling', { name: 'Neckling', types: ['Reef'], base: { hp: 50, atk: 44, def: 58, spd: 32 }, evo: [28, 'mirelong'], art: ['longneck', 0], catch: 170, xp: 58,
    learn: L(1, 'bump', 1, 'hunker', 7, 'bubblejet', 12, 'leafflick', 17, 'necksnap', 22, 'sapdrain', 28, 'gumleaf', 34, 'riptide', 40, 'vinelash'),
    dex: 'It hides its long neck sideways under its shell. In dry years it walks miles to find a new pond.' }],
  ['mirelong', { name: 'Mirelong', types: ['Reef', 'Bush'], base: { hp: 84, atk: 74, def: 98, spd: 50 }, art: ['longneck', 1], catch: 45, xp: 180, mystic: '#c0ff90',
    learn: L(1, 'bump', 1, 'hunker', 7, 'bubblejet', 12, 'leafflick', 17, 'necksnap', 22, 'sapdrain', 28, 'gumleaf', 34, 'riptide', 40, 'vinelash'),
    dex: 'A whole tiny garden grows on its shell. Its glowing flowers only open after rain.' }]
]);
ART.termites = (p, s) => {
  if (s === 0) {
    const cl = '#c8703a', dk = '#a8582a';
    p.e(32, 60, 16, 2.5, '#8a5030');
    p.p([18, 60, 24, 40, 30, 24, 34, 20, 38, 26, 42, 42, 46, 60], cl);
    p.e(24, 48, 4, 3, dk); p.e(40, 52, 4, 3, dk); p.e(33, 30, 2.5, 2, dk);
    p.eye(29, 44, 1.5); p.eye(36, 44, 1.5); p.ln([30, 50, 35, 50], 1, '#5a2a1a');
    for (const [x, y] of [[16, 56], [48, 57], [26, 34], [44, 36]]) { p.e(x, y, 1.6, 1, '#f0e0c0'); p.ci(x - 1.6, y, 0.9, '#e0a060'); }
  } else {
    const cl = '#c8603a', dk = '#9a4a2a', am = '#ffb060', lf = '#7ab050';
    p.e(32, 61, 26, 2.5, '#8a5030');
    p.p([8, 61, 14, 38, 18, 30, 20, 38, 24, 22, 28, 8, 32, 2, 36, 10, 40, 22, 44, 36, 46, 28, 50, 38, 56, 61], cl);
    p.p([18, 30, 18, 24, 20, 30], dk); p.p([46, 28, 46, 22, 48, 28], dk);
    for (const [x, y] of [[24, 40], [40, 40], [32, 26], [16, 50], [48, 50]]) { p.e(x, y, 2, 3, '#3a1a10'); p.e(x, y + 0.5, 1.3, 2.2, am); }
    p.ln([12, 56, 18, 46, 16, 40], 1.2, lf); p.ln([52, 56, 48, 44, 50, 38], 1.2, lf); p.e(16, 40, 2.5, 1.4, lf, -0.6); p.e(50, 38, 2.5, 1.4, lf, 0.6);
    p.gem(32, 4, 2.6, '#ffe0a0'); p.gem(18, 26, 1.8, '#ffe0a0'); p.gem(46, 24, 1.8, '#ffe0a0');
    p.glowEye(29, 50, 1.8, am); p.glowEye(36, 50, 1.8, am);
    for (const [x, y] of [[6, 14], [58, 12], [60, 44]]) p.star(x, y, 1.8, '#ffffff');
  }
};
ART.earthworm = (p, s) => {
  if (s === 0) {
    const pk = '#c88a7a', bd = '#a86a5a';
    p.e(36, 60, 24, 2.5, '#6a4a30'); p.e(54, 58, 6, 3, '#5a3a24');
    p.ln([12, 52, 20, 46, 30, 52, 40, 46, 50, 52, 54, 58], 6, pk);
    for (const [x, y] of [[18, 47], [24, 49], [34, 50], [42, 47], [48, 51]]) p.ln([x - 1, y - 3, x + 1, y + 3], 1, bd);
    p.e(32, 51, 3, 3.5, '#e0a090');
    p.b(11, 52, 4.5, 4, '#d89a8a'); p.eye(9, 51, 1.1);
  } else {
    const pk = '#b87a8a', gl = '#60f0e0';
    p.e(34, 61, 30, 3, '#5a3a24'); p.e(30, 46, 7, 2.5, '#5a3a24'); p.e(52, 46, 6, 2.5, '#5a3a24');
    p.ln([14, 40, 18, 28, 28, 26, 32, 40, 36, 52, 46, 54, 52, 44, 56, 30, 60, 24], 8, pk);
    for (const [x, y] of [[18, 30], [26, 26], [32, 36], [38, 52], [46, 54], [52, 42], [56, 30]]) p.ring(x, y, 2.6, 1, gl);
    p.e(34, 47, 4.5, 4, '#e8b0c0'); p.gem(34, 47, 2.2, '#c0fff8');
    p.b(14, 42, 6.5, 6, '#c88a9a'); p.glowEye(11, 40, 1.7, gl);
    p.ci(8, 52, 1.4, '#a0e8ff'); p.ci(10, 56, 1, '#a0e8ff');
    for (const [x, y] of [[6, 14], [40, 10], [62, 50]]) p.star(x, y, 1.8, '#ffffff');
  }
};
ART.glowworm = (p, s) => {
  if (s === 0) {
    // Dangleglow: a plump glowing larva hanging from a rocky cave roof, fishing with beaded silk
    const gl = '#80f0ff', rock = '#5a5468', halo = '#3a9ab8';
    p.p([0, 0, 64, 0, 64, 7, 54, 10, 44, 7, 34, 11, 22, 8, 12, 11, 0, 7], rock);
    p.p([8, 9, 11, 16, 14, 10], rock); p.p([50, 9, 53, 15, 56, 8], rock);
    for (const [x, n] of [[14, 40], [21, 52], [46, 50], [53, 38]]) { p.ln([x, 10, x, n], 0.8, '#d8f8ff'); for (let y = 17; y <= n; y += 6) { p.ci(x, y, 2.3, halo); p.ci(x, y, 1.6, gl); } }
    p.ln([31, 9, 30, 18, 32, 26, 37, 31], 7, '#dfe6d2');
    for (const [x, y] of [[30.5, 15], [30.6, 20], [31.6, 24.5], [34, 28.4]]) p.ln([x - 3, y, x + 3, y + 0.6], 0.8, '#aab6a0');
    p.ci(40, 34, 6.5, halo); p.ci(40, 34, 5, gl); p.ci(39, 33, 2.4, '#f0ffff');
    p.eye(28.6, 13, 1.3); p.eye(33, 13, 1.3);
  } else {
    const gl = '#80f0ff', cr = '#a8b8d8';
    p.r(0, 0, 64, 6, '#4a4a5e');
    for (const [x, l] of [[8, 10], [16, 6], [50, 8], [58, 12]]) { p.p([x - 2, 6, x, 6 + l, x + 2, 6], cr); }
    for (const x of [12, 20, 26, 32, 38, 44, 52]) { const n = 34 + ((x * 7) % 5) * 5; p.ln([x, 8, x, n], 0.7, '#e0f8ff'); for (let y = 14; y <= n; y += 5) p.ci(x, y, 1.2, gl); p.star(x, n + 3, 1.8, '#ffffff'); }
    p.e(32, 14, 14, 4.5, '#e0e8e0'); p.ci(46, 14, 5, gl); p.ci(46, 14, 2.6, '#f0ffff');
    p.gem(24, 10, 2, '#c0f8ff');
    p.glowEye(21, 14, 1.6, gl);
  }
};
ART.longneck = (p, s) => {
  if (s === 0) {
    const sh = '#5a5a3a', sk = '#7a7a5a';
    p.e(26, 58, 3, 2, sk); p.e(50, 58, 3, 2, sk);
    p.b(40, 50, 13, 8, sh); p.ln([32, 46, 48, 46], 1, '#3a3a24'); p.ln([40, 43, 40, 56], 1, '#3a3a24');
    p.e(38, 56, 14, 2.5, '#c8b878');
    p.ln([28, 52, 20, 46, 16, 40], 3.2, sk);
    p.b(14, 39, 4.5, 3.5, sk); p.eye(12, 38, 1.1);
  } else {
    const sh = '#4a5a3a', sk = '#6a7a5a', fl = '#ff9ad8', gl = '#c0ff90';
    p.e(36, 61, 28, 2.5, '#7ac8f0'); p.wisp(58, 60, 8, -0.4, '#c0f0ff');
    p.e(24, 58, 4, 2.4, sk); p.e(52, 58, 4, 2.4, sk);
    p.b(40, 48, 16, 10, sh); p.e(40, 54, 16, 3, '#b8a868');
    for (const [x, y, a] of [[32, 38, -2.2], [38, 36, -1.7], [44, 36, -1.3], [50, 39, -0.9]]) p.e(x + Math.cos(a) * 4, y + Math.sin(a) * 4, 4.5, 1.6, '#6ab040', a);
    for (const [x, y] of [[34, 40], [46, 40], [40, 38]]) { p.ci(x, y, 1.8, fl); p.ci(x, y, 0.8, '#fff0f8'); }
    p.ln([26, 50, 18, 44, 22, 34, 16, 24], 3.6, sk);
    p.b(14, 23, 5, 4, sk); p.glowEye(12, 22, 1.5, gl);
    for (const [x, y] of [[6, 10], [32, 14], [60, 26]]) p.star(x, y, 1.8, '#ffffff');
  }
};
addEnc('woods', [{ sp: 'squirmlet', min: 6, max: 8, p: 3 }]);
addEnc('route3', [{ sp: 'neckling', min: 12, max: 15, p: 3 }]);
addEnc('route4', [{ sp: 'termound', min: 18, max: 21, p: 3 }]);
addEnc('woods', [{ sp: 'dangleglow', min: 6, max: 8, p: 4 }]);
addEnc('route6', [{ sp: 'squirmlet', min: 28, max: 29, p: 3 }, { sp: 'mirelong', min: 29, max: 31, p: 3 }]);
addEnc('route8', [{ sp: 'termound', min: 36, max: 38, p: 3 }]);

/* =========================================================
   POST-GAME AREA: Red Centre Track (north of Harbour Heights)
   Opens once Crake has been beaten. Home for late Wildlings.
   ========================================================= */
(function buildRedCentre() {
  const R10 = {
    route: { id: 'route10', name: 'Red Centre Track', theme: 'dry', block: 'R', music: 'desert', bg: 'dry',
      enc: [
        { sp: 'stripestral', min: 46, max: 48, p: 8 }, { sp: 'millstorm', min: 46, max: 48, p: 7 }, { sp: 'delvicoot', min: 45, max: 47, p: 7 },
        { sp: 'sunhopper', min: 45, max: 47, p: 8 }, { sp: 'fiercoil', min: 46, max: 48, p: 6 },
        { sp: 'mandibull', min: 46, max: 48, p: 6 }, { sp: 'aquilarch', min: 47, max: 49, p: 4 },
        { sp: 'tapestrix', min: 46, max: 48, p: 6 }, { sp: 'aurumole', min: 45, max: 47, p: 6 }, { sp: 'dustling', min: 44, max: 46, p: 8 },
        { sp: 'cathedrite', min: 46, max: 48, p: 5 }, { sp: 'azurascale', min: 44, max: 46, p: 6 },
        { sp: 'thylakit', min: 44, max: 46, p: 2 }, { sp: 'relicub', min: 44, max: 46, p: 2 }, { sp: 'aeonox', min: 48, max: 50, p: 1 }
      ],
      trainers: [
        { id: 'r10a', cls: 'Prospector', name: 'Dusty', look: 'prospector', money: 60, team: [['aurumole', 47], ['cathedrite', 48]],
          before: 'Dusty: Forty years I\'ve fossicked out here. Let\'s see what you\'re made of!', win: 'Dusty: Struck out!', post: 'Dusty: Some say a creature older than the hills still wanders this track. Aeonox, they call it.' },
        { id: 'r10b', cls: 'Bushwalker', name: 'Jo', look: 'hiker2', money: 60, team: [['millstorm', 47], ['fiercoil', 48], ['stripestral', 48]],
          before: 'Jo: Carry plenty of water out here. And plenty of tonics!', win: 'Jo: Phew, hot work.', post: 'Jo: I once saw a striped shadow at dusk. Could it really have been a Thylakit?' },
        { id: 'r10c', cls: 'Ace Ranger', name: 'Kestrel', look: 'chaser', money: 90, items: ['super'], team: [['crimsoar', 48], ['aquilarch', 49], ['thylaspectre', 50]],
          before: 'Kestrel: So you\'re the new Grand Ranger. I\'ve been waiting for a real challenge.', win: 'Kestrel: Now that was a battle worth the trip.', post: 'Kestrel: The Reach is bigger than any map. Keep exploring, Grand Ranger.' }
      ],
      items: [['super', 3], ['swift', 3], ['balm', 2]] },
    town: { id: 'harbour', name: 'Harbour Heights' }
  };
  for (const t of R10.route.trainers) regTrainer(t, t.items ? { items: t.items } : null);
  const m = routeMap(R10, { map: 'harbour', x: 11, y: 1 });
  m.warps = m.warps.filter(w => w.y !== 0);
  m.rows[0] = 'R'.repeat(m.rows[0].length);
  m.signs = { '12,27': 'RED CENTRE TRACK\nSouth: Harbour Heights' };
  m.npcs.push({ id: 'r10end', x: 12, y: 1, dir: 'down', look: 'ranger', text: ['Ranger: The country beyond here hasn\'t been surveyed yet. Rangers say new Wildlings turn up every season.'] });
  MAPS.route10 = m;

  // open Harbour Heights' north road, gated on Crake's defeat
  const H = MAPS.harbour;
  H.rows[0] = H.rows[0].slice(0, 11) + '==' + H.rows[0].slice(13);
  H.warps.push({ x: 11, y: 0, to: 'route10', tx: 10, ty: 28 }, { x: 12, y: 0, to: 'route10', tx: 11, ty: 28 });
  const guard = H.npcs.find(n => n.id === 'harbourguard');
  if (guard) guard.text = () => G.flags.crakeFinal
    ? [G.flags.gorgeCrake ? 'Ranger: The Red Centre Track is open to Grand Rangers. Watch out, the Wildlings out there are tough!' : 'Ranger: Crake ran north up the Red Centre Track! He\'s heading for Ancient Gorge!']
    : ['Ranger: The road beyond Harbour Heights is closed while the Snare Gang is still about.'];
  H.triggers = (H.triggers || []).concat([{ x: 11, y: 1, w: 2, h: 1, cond: () => !G.flags.crakeFinal,
    run: () => gateBlock('harbourguard', 'Ranger: Sorry, the road north is closed while Crake is on the loose.', 'down') }]);

  // thin out the crowded late routes: these now live on the Red Centre Track
  dropEnc('route8', ['stripestral', 'delvicoot', 'sunhopper', 'fiercoil', 'relicub', 'thylakit']);
  dropEnc('route9', ['mandibull', 'aquilarch', 'tapestrix']);
})();

/* =========================================================
   BATCH: rosella, funnel-web, dragonfly, rakali
   ========================================================= */
Object.assign(MOVES, {
  nightwail: { name: 'Night Wail', type: 'Plain', pow: 70, acc: 100, pp: 15, fx: 'proj', sec: { stat: 'acc', n: -1, p: 0.3 } },
  kilnheat: { name: 'Kiln Heat', type: 'Blaze', pow: 75, acc: 100, pp: 15 },
  dartdive: { name: 'Dart Dive', type: 'Sky', pow: 80, acc: 100, pp: 15 }
});
Object.assign(MOVE_INFO, {
  nightwail: 'An eerie wail in the dark. May lower accuracy.', kilnheat: 'Blasts the foe with the heat of a nest mound.',
  dartdive: 'Darts in faster than the eye can follow.'
});
addSpecies([
  ['rosekin', { name: 'Rosekin', types: ['Sky'], base: { hp: 44, atk: 48, def: 40, spd: 58 }, evo: [30, 'crimsoar'], art: ['rosella', 0], catch: 160, xp: 62,
    learn: L(1, 'peck', 1, 'grin', 6, 'winggust', 11, 'embersp', 16, 'quickpeck', 22, 'swoop', 28, 'frillflare', 34, 'divebomb', 42, 'inferno'),
    dex: 'It visits gardens in noisy pairs, cracking seeds with its strong beak. Its colours flash like a struck match.' }],
  ['crimsoar', { name: 'Crimsoar', types: ['Sky', 'Blaze'], base: { hp: 72, atk: 90, def: 66, spd: 100 }, art: ['rosella', 1], catch: 45, xp: 180, mystic: '#ff6a5a',
    learn: L(1, 'peck', 1, 'grin', 6, 'winggust', 11, 'embersp', 16, 'quickpeck', 22, 'swoop', 28, 'frillflare', 34, 'divebomb', 42, 'inferno'),
    dex: 'Its crimson feathers glow like coals and its blue tail trails sparks. It roosts only in the tallest gums.' }],
  ['weblurk', { name: 'Weblurk', types: ['Venom'], base: { hp: 44, atk: 60, def: 46, spd: 48 }, evo: [32, 'funnelord'], art: ['funnelweb', 0], catch: 130, xp: 66,
    learn: L(1, 'venomnip', 1, 'stare', 7, 'digclaw', 12, 'websnare', 18, 'fangjab', 24, 'mudsplash', 30, 'coilstrike', 36, 'burrowbash', 42, 'deathbite'),
    dex: 'It waits at the mouth of a silk-lined burrow. After summer rain it wanders and sometimes ends up in a shoe.' }],
  ['funnelord', { name: 'Funnelord', types: ['Venom', 'Earth'], base: { hp: 72, atk: 108, def: 78, spd: 70 }, art: ['funnelweb', 1], catch: 40, xp: 195, mystic: '#c0ff60',
    learn: L(1, 'venomnip', 1, 'stare', 7, 'digclaw', 12, 'websnare', 18, 'fangjab', 24, 'mudsplash', 30, 'coilstrike', 36, 'burrowbash', 42, 'deathbite'),
    dex: 'Its funnel of glowing silk stretches deep under the desert. It rears up and bares fangs that drip green light.' }],
  ['nymphlet', { name: 'Nymphlet', types: ['Reef'], base: { hp: 42, atk: 52, def: 44, spd: 50 }, evo: [28, 'zephyrdart'], art: ['dragonfly', 0], catch: 170, xp: 58,
    learn: L(1, 'bump', 1, 'stare', 6, 'bubblejet', 11, 'jab', 16, 'winggust', 21, 'billsplash', 26, 'swoop', 32, 'dartdive', 38, 'skystrike'),
    dex: 'It lives underwater for years, snapping up tadpoles with its hinged jaw. One day it climbs a reed and splits open.' }],
  ['zephyrdart', { name: 'Zephyrdart', types: ['Sky', 'Bush'], base: { hp: 66, atk: 90, def: 62, spd: 112 }, art: ['dragonfly', 1], catch: 45, xp: 180, mystic: '#80ffc0',
    learn: L(1, 'bump', 1, 'stare', 6, 'bubblejet', 11, 'jab', 16, 'winggust', 21, 'billsplash', 26, 'swoop', 32, 'dartdive', 38, 'skystrike'),
    dex: 'Its four glassy wings let it hover, reverse and dart sideways. It patrols the waterhole like a tiny emperor.' }],
  ['wetwhisk', { name: 'Wetwhisk', types: ['Reef'], base: { hp: 46, atk: 54, def: 42, spd: 58 }, evo: [30, 'tidewhisker'], art: ['rakali', 0], catch: 160, xp: 60,
    learn: L(1, 'bump', 1, 'grin', 6, 'bubblejet', 11, 'swipe', 16, 'finslap', 22, 'fangjab', 28, 'riptide', 34, 'bowlover', 40, 'kingtide'),
    dex: 'A golden-bellied water rat that swims like an otter. It leaves neat piles of shells on riverbank logs.' }],
  ['tidewhisker', { name: 'Tidewhisker', types: ['Reef', 'Plain'], base: { hp: 76, atk: 90, def: 68, spd: 96 }, art: ['rakali', 1], catch: 45, xp: 180, mystic: '#60e8ff',
    learn: L(1, 'bump', 1, 'grin', 6, 'bubblejet', 11, 'swipe', 16, 'finslap', 22, 'fangjab', 28, 'riptide', 34, 'bowlover', 40, 'kingtide'),
    dex: 'Its glowing whiskers sense the tiniest ripple. It can find its way home through any flood.' }]
]);
ART.rosella = (p, s) => {
  if (s === 0) {
    p.ln([30, 54, 29, 60], 1.2, '#6a6a6a'); p.ln([34, 54, 35, 60], 1.2, '#6a6a6a');
    p.p([42, 48, 58, 58, 54, 61, 40, 53], '#3a6ad8');
    p.b(34, 46, 10, 10, '#d83a3a');
    p.e(38, 44, 7, 8, '#2a2a2a', 0.3); for (const y of [40, 44, 48]) p.ln([34, y, 43, y + 1], 1, '#6ac860');
    p.b(26, 34, 7, 6, '#e04a3a'); p.e(23, 38, 3, 2.5, '#4a8af0');
    p.p([19, 33, 15, 35, 19, 37], '#e8e0c8'); p.eye(25, 32, 1.4);
  } else {
    const fl = '#ff8a40', bl = '#5ab0ff';
    p.wisp(58, 58, 9, 0.4, bl); p.wisp(54, 61, 8, 1.0, '#a0d8ff');
    p.ln([30, 54, 29, 61], 1.5, '#6a6a6a'); p.ln([35, 54, 36, 61], 1.5, '#6a6a6a');
    p.p([42, 46, 60, 56, 56, 61, 40, 52], '#3a6ad8');
    p.p([36, 38, 62, 20, 60, 32, 46, 46], '#2a2a2a'); for (const [a, b] of [[44, 36], [50, 31], [56, 26]]) p.ln([a, b, a + 4, b + 4], 1.2, '#6ac860');
    p.b(34, 44, 12, 11, '#e03030');
    p.wisp(28, 24, 8, -1.9, fl); p.wisp(31, 24, 7, -1.4, '#ffc060');
    p.b(25, 31, 8, 7, '#f04040'); p.e(22, 36, 3.6, 3, bl);
    p.p([17, 30, 12, 33, 17, 35], '#f0e8d0'); p.glowEye(23, 29, 1.8, '#ffd060');
    for (const [x, y] of [[8, 12], [10, 48], [44, 10]]) p.star(x, y, 1.8, '#ffffff');
  }
};
ART.funnelweb = (p, s) => {
  if (s === 0) {
    const lg = '#1e1e28';
    p.p([42, 61, 52, 46, 62, 61], '#e8e8e0'); p.ln([47, 54, 57, 54], 0.6, '#c8c8c0');
    for (const L of [[26, 48, 16, 56, 12, 61], [28, 50, 22, 60], [34, 51, 36, 61], [38, 50, 46, 60]]) p.ln(L, 2, lg);
    p.ln([24, 44, 14, 38, 10, 40], 2, lg);
    p.b(40, 47, 8, 7, '#262e5c'); p.b(28, 46, 7, 6, '#2c3666'); p.e(26, 43, 3, 1.5, '#6a7cc0'); p.e(40, 43, 4, 1.4, '#4a5a9c');
    p.p([22, 49, 21, 55, 24, 50], '#141418'); p.p([25, 50, 25, 56, 27, 50], '#141418'); p.ci(22, 56, 1, '#c0ff60');
    p.ci(25, 44, 0.9, '#c0c0d0'); p.ci(28, 43, 0.9, '#c0c0d0');
  } else {
    const lg = '#1a1a26', gl = '#c0ff60';
    p.p([38, 62, 52, 36, 64, 62], '#d0d8c8'); for (const y of [44, 50, 56]) p.ln([46 - (y - 36) / 3, y, 58 + (y - 36) / 4, y], 0.8, gl);
    for (const L of [[28, 46, 14, 54, 8, 62], [30, 48, 22, 60, 20, 64], [36, 49, 38, 62], [40, 48, 48, 60]]) p.ln(L, 2.6, lg);
    p.ln([26, 40, 16, 26, 10, 22], 2.6, lg); p.ln([28, 40, 22, 24, 20, 16], 2.6, lg);
    p.b(42, 44, 11, 9, '#242a58'); p.e(42, 40, 6, 2, '#5a6aac');
    p.b(28, 42, 9, 8, '#2a3262'); p.e(25, 38, 4, 2, '#7a8ac8');
    p.p([21, 46, 18, 56, 24, 48], '#101014'); p.p([26, 47, 25, 57, 29, 48], '#101014');
    p.ci(18, 58, 1.4, gl); p.ci(25, 59, 1.4, gl); p.wisp(18, 60, 5, 1.6, gl);
    for (const [x, y] of [[23, 38], [26, 36], [29, 36], [32, 38]]) p.glowEye(x, y, 1.2, gl);
    for (const [x, y] of [[8, 10], [36, 8], [60, 24]]) p.star(x, y, 1.8, '#ffffff');
  }
};
ART.dragonfly = (p, s) => {
  if (s === 0) {
    p.e(32, 60, 26, 2, '#7ac8f0');
    for (const L of [[26, 50, 20, 57], [32, 51, 32, 58], [38, 50, 44, 57]]) p.ln(L, 1, '#4a5a34');
    p.e(36, 48, 13, 5, '#6a7a4a'); for (const x of [40, 44, 48]) p.ln([x, 44, x, 52], 0.8, '#4a5a34');
    p.e(32, 44, 5, 2, '#8a9a5a');
    p.b(21, 47, 5, 4, '#7a8a5a'); p.ci(18, 45, 2, '#a8c060'); p.ci(18, 45, 0.9, '#1a1a1a');
  } else {
    const wg = '#d8f8ff', gl = '#80ffc0';
    p.wisp(6, 54, 9, 2.6, '#c0f0ff'); p.wisp(60, 54, 9, 0.5, '#c0f0ff');
    p.e(17, 30, 14, 2.8, wg, 0.22); p.e(18, 39, 13, 2.6, wg, -0.18); p.e(47, 30, 14, 2.8, wg, -0.22); p.e(46, 39, 13, 2.6, wg, 0.18);
    p.ln([5, 27, 30, 33], 0.6, '#a8e0f0'); p.ln([59, 27, 34, 33], 0.6, '#a8e0f0'); p.ln([6, 41, 30, 37], 0.6, '#a8e0f0'); p.ln([58, 41, 34, 37], 0.6, '#a8e0f0');
    p.ln([32, 38, 33, 50, 34, 62], 3, '#2a6ad8'); for (const [x, y] of [[33, 44], [33, 50], [34, 56]]) p.ci(x, y, 1, '#80c0ff');
    p.e(32, 34, 3.5, 5, '#3a8ae8');
    p.ci(28, 28, 3.4, '#3aa860'); p.ci(35, 28, 3.4, '#3aa860'); p.glowEye(28, 28, 2, gl); p.glowEye(35, 28, 2, gl);
    for (const [x, y] of [[8, 12], [58, 10], [32, 14]]) p.star(x, y, 1.8, '#ffffff');
  }
};
ART.rakali = (p, s) => {
  if (s === 0) {
    p.e(34, 60, 24, 2, '#7ac8f0');
    p.ln([44, 52, 54, 54], 2.2, '#4a3a2a'); p.ln([54, 54, 60, 54], 2.2, '#f0f0f0');
    p.b(34, 48, 11, 8, '#5a4434'); p.e(32, 52, 7, 3, '#e0b070');
    p.e(28, 57, 3, 1.6, '#4a3424'); p.e(40, 57, 3, 1.6, '#4a3424');
    p.e(25, 40, 2, 2.2, '#4a3424');
    p.b(22, 46, 6, 5, '#5a4434'); p.p([17, 45, 10, 47, 17, 49], '#5a4434'); p.ci(10, 47, 1, '#e88a9a');
    p.ln([13, 46, 7, 44], 0.6, '#d8d0c0'); p.ln([13, 48, 7, 50], 0.6, '#d8d0c0');
    p.eye(20, 44, 1.3);
  } else {
    const gl = '#60e8ff';
    p.e(34, 61, 28, 2.5, '#7ac8f0'); p.wisp(8, 58, 8, -2.6, '#c0f4ff'); p.wisp(58, 50, 8, -0.4, '#c0f4ff');
    p.ln([44, 50, 56, 52, 60, 46], 2.8, '#3a2a20'); p.ci(60, 45, 2.4, '#f0ffff'); p.ci(60, 45, 1, gl);
    p.b(34, 46, 13, 10, '#4a3830'); p.e(31, 51, 8, 4, '#ffc870');
    p.e(26, 57, 4, 2, '#3a2a20'); p.e(42, 57, 4, 2, '#3a2a20');
    p.e(24, 35, 2.4, 2.6, '#3a2a20');
    p.b(20, 42, 7, 6, '#4a3830'); p.p([14, 41, 6, 44, 14, 46], '#4a3830'); p.ci(6, 44, 1.2, '#f08aa0');
    p.ln([10, 43, 0, 38], 1, gl); p.ln([10, 45, 0, 46], 1, gl); p.ln([10, 46, 1, 52], 1, gl);
    p.glowEye(18, 40, 1.7, gl);
    for (const [x, y] of [[10, 14], [36, 18], [60, 30]]) p.star(x, y, 1.8, '#ffffff');
  }
};
addEnc('route3', [{ sp: 'wetwhisk', min: 12, max: 15, p: 3 }]);
addEnc('route5', [{ sp: 'rosekin', min: 24, max: 27, p: 3 }, { sp: 'nymphlet', min: 24, max: 26, p: 3 }]);
addEnc('route7', [{ sp: 'weblurk', min: 32, max: 34, p: 3 }]);
addEnc('route10', [{ sp: 'crimsoar', min: 45, max: 47, p: 5 }, { sp: 'funnelord', min: 46, max: 48, p: 5 },
  { sp: 'zephyrdart', min: 45, max: 47, p: 4 }, { sp: 'tidewhisker', min: 45, max: 47, p: 4 }]);

/* =========================================================
   BATCH: sawfish, mud crab, nudibranch, giant clam, sea krait, clownfish
   ========================================================= */
Object.assign(MOVES, {
  sawslash: { name: 'Saw Slash', type: 'Brawl', pow: 85, acc: 95, pp: 10 },
  shellguard: { name: 'Shell Guard', type: 'Reef', pow: 0, acc: 0, pp: 20, eff: { stat: 'def', n: 2, self: true }, desc: 'Clamps its shell tight. Sharply raises Defence.' },
  pearlbeam: { name: 'Pearl Beam', type: 'Plain', pow: 85, acc: 100, pp: 10, fx: 'proj' },
  tendrilsting: { name: 'Tendril Sting', type: 'Bush', pow: 65, acc: 100, pp: 15, sec: { status: 'par', p: 0.2 } },
  toxicfrill: { name: 'Toxic Frill', type: 'Venom', pow: 75, acc: 100, pp: 15, sec: { status: 'psn', p: 0.3 } }
});
Object.assign(MOVE_INFO, {
  sawslash: 'Slashes with a long, toothed snout.', pearlbeam: 'Fires a shining beam from a pearl.',
  tendrilsting: 'Stings with waving tendrils. May paralyse.', toxicfrill: 'Brushes the foe with poison frills. May poison.'
});
addSpecies([
  ['mudnip', { name: 'Mudnip', types: ['Reef'], base: { hp: 46, atk: 54, def: 60, spd: 34 }, evo: [32, 'citadclaw'], art: ['mudcrab', 0], catch: 150, xp: 62,
    learn: L(1, 'bump', 1, 'hunker', 7, 'bubblejet', 12, 'pincergrip', 18, 'mudsplash', 24, 'shellguard', 30, 'clawlance', 36, 'burrowbash', 42, 'monolith'),
    dex: 'It digs burrows among mangrove roots. One snap of its big claw can crack a coconut.' }],
  ['citadclaw', { name: 'Citadclaw', types: ['Reef', 'Earth'], base: { hp: 80, atk: 98, def: 112, spd: 40 }, art: ['mudcrab', 1], catch: 40, xp: 190, mystic: '#a0d8ff',
    learn: L(1, 'bump', 1, 'hunker', 7, 'bubblejet', 12, 'pincergrip', 18, 'mudsplash', 24, 'shellguard', 30, 'clawlance', 36, 'burrowbash', 42, 'monolith'),
    dex: 'Its shell is shaped like a fortress with glowing towers. It defends its stretch of mangroves from all comers.' }],
  ['nudiling', { name: 'Nudiling', types: ['Venom'], base: { hp: 42, atk: 46, def: 44, spd: 44 }, evo: [30, 'opaluster'], art: ['nudibranch', 0], catch: 160, xp: 60,
    learn: L(1, 'venomnip', 1, 'hunker', 6, 'bubblejet', 11, 'toxicooze', 16, 'billsplash', 22, 'toxicfrill', 28, 'moonbeam', 34, 'riptide', 40, 'deathbite'),
    dex: 'A soft sea slug with frilly gills on its back. Its bright colours warn fish that it tastes terrible.' }],
  ['opaluster', { name: 'Opaluster', types: ['Venom', 'Reef'], base: { hp: 72, atk: 92, def: 70, spd: 84 }, art: ['nudibranch', 1], catch: 45, xp: 180, mystic: '#ff9ad8',
    learn: L(1, 'venomnip', 1, 'hunker', 6, 'bubblejet', 11, 'toxicooze', 16, 'billsplash', 22, 'toxicfrill', 28, 'moonbeam', 34, 'riptide', 40, 'deathbite'),
    dex: 'Every colour of opal ripples across its frills. Divers swear it glows brighter when it is happy.' }],
  ['kraitlet', { name: 'Kraitlet', types: ['Venom'], base: { hp: 42, atk: 54, def: 40, spd: 60 }, evo: [32, 'tidelash'], art: ['seakrait', 0], catch: 140, xp: 62,
    learn: L(1, 'venomnip', 1, 'stare', 7, 'bubblejet', 12, 'fangjab', 18, 'finslap', 24, 'toxicooze', 30, 'coilstrike', 36, 'riptide', 42, 'deathbite'),
    dex: 'A banded sea snake that comes ashore to rest on rocks. It has a flat tail like an oar.' }],
  ['tidelash', { name: 'Tidelash', types: ['Venom', 'Reef'], base: { hp: 72, atk: 98, def: 66, spd: 98 }, art: ['seakrait', 1], catch: 40, xp: 190, mystic: '#c0a0ff',
    learn: L(1, 'venomnip', 1, 'stare', 7, 'bubblejet', 12, 'fangjab', 18, 'finslap', 24, 'toxicooze', 30, 'coilstrike', 36, 'riptide', 42, 'deathbite'),
    dex: 'Its glowing bands pulse like a heartbeat as it ribbons through the waves. It can stay underwater for hours.' }],
  ['anemite', { name: 'Anemite', types: ['Reef'], base: { hp: 40, atk: 44, def: 42, spd: 60 }, evo: [26, 'anemonarch'], art: ['clownfish', 0], catch: 190, xp: 54,
    learn: L(1, 'bump', 1, 'grin', 5, 'bubblejet', 10, 'leafflick', 15, 'finslap', 20, 'tendrilsting', 26, 'billsplash', 32, 'gumleaf', 38, 'riptide'),
    dex: 'It darts in and out of a stinging anemone that never stings it. It chases off fish twice its size.' }],
  ['anemonarch', { name: 'Anemonarch', types: ['Reef', 'Bush'], base: { hp: 70, atk: 80, def: 72, spd: 100 }, art: ['clownfish', 1], catch: 50, xp: 170, mystic: '#ffb060',
    learn: L(1, 'bump', 1, 'grin', 5, 'bubblejet', 10, 'leafflick', 15, 'finslap', 20, 'tendrilsting', 26, 'billsplash', 32, 'gumleaf', 38, 'riptide'),
    dex: 'It wears its anemone like a royal cape of glowing tendrils. The whole reef bows when it swims past.' }]
]);
ART.mudcrab = (p, s) => {
  if (s === 0) {
    // Mudnip: a mud crab seen head-on, both big claws raised, eyes up on stalks
    const sh = '#4e6040', dk = '#2a3a24', tip = '#e0a040';
    p.e(32, 60, 24, 2, '#6a5a40');
    for (const sx of [-1, 1]) for (const k of [0, 1, 2]) p.ln([32 + sx * 12, 48 + k * 2.5, 32 + sx * (19 + k * 2), 50 + k * 3, 32 + sx * (22 + k * 2), 58 + k], 1.6, dk);
    p.b(32, 46, 15, 9, sh); p.e(32, 43, 11, 4, '#6a7c50');
    p.ln([22, 49, 32, 52, 42, 49], 1, dk);
    for (const sx of [-1, 1]) {
      p.ln([32 + sx * 12, 44, 32 + sx * 17, 37], 3.4, sh); p.e(32 + sx * 19, 31, 6, 7, sh);
      p.p([32 + sx * 15.5, 27, 32 + sx * 18.5, 18, 32 + sx * 21.5, 26], tip); p.p([32 + sx * 21, 28, 32 + sx * 26, 21, 32 + sx * 25, 31], tip);
    }
    p.ln([28, 39, 27, 33], 1.2, dk); p.ln([36, 39, 37, 33], 1.2, dk); p.eye(27, 32, 1.6); p.eye(37, 32, 1.6);
  } else {
    const sh = '#3a5a5a', dk = '#1e3436', gl = '#a0d8ff';
    p.e(32, 61, 28, 2.5, '#6a5a40');
    for (const L of [[42, 50, 54, 56, 60, 62], [44, 48, 58, 52, 63, 58], [22, 50, 14, 56, 8, 62]]) p.ln(L, 2, dk);
    p.b(36, 44, 18, 11, sh);
    for (const x of [24, 32, 40, 48]) { p.r(x - 2, 30, 4, 8, '#4a6a6a'); p.r(x - 2, 29, 1.5, 2, '#4a6a6a'); p.r(x + 0.5, 29, 1.5, 2, '#4a6a6a'); p.r(x - 1, 32, 2, 2, gl); }
    p.e(14, 38, 9, 6, sh, -0.3); p.p([7, 35, 0, 30, 5, 39], '#ffc060'); p.p([7, 41, 0, 45, 5, 42], '#ffc060'); p.gem(10, 38, 2, gl);
    p.e(16, 52, 6, 4, sh, 0.3); p.p([11, 50, 4, 47, 9, 52], '#ffc060'); p.p([11, 54, 4, 57, 9, 55], '#ffc060');
    p.glowEye(28, 26, 1.6, gl); p.glowEye(36, 26, 1.6, gl); p.ln([28, 28, 29, 31], 1, dk); p.ln([36, 28, 35, 31], 1, dk);
    for (const [x, y] of [[8, 12], [56, 14], [60, 40]]) p.star(x, y, 1.8, '#ffffff');
  }
};
ART.nudibranch = (p, s) => {
  if (s === 0) {
    p.e(32, 58, 24, 3, '#e8c8a0');
    p.e(34, 52, 20, 6, '#7a4ad8'); p.e(34, 54, 20, 3, '#f0a030');
    for (const x of [24, 30, 36, 42]) p.ci(x, 49, 1.4, '#f8f070');
    for (let i = 0; i < 5; i++) p.ln([46 + i, 48, 44 + i * 2, 42], 1.2, '#f07a30');
    p.ln([18, 48, 15, 42], 1.4, '#f07a30'); p.ln([22, 47, 21, 41], 1.4, '#f07a30');
    p.eye(19, 51, 1.2);
  } else {
    p.e(32, 60, 28, 3, '#e8c8a0');
    p.e(34, 50, 24, 8, '#5a3ac8');
    OPAL.forEach((c, i) => p.e(34, 50 - i * 0.6, 22 - i * 4, 6 - i, c));
    for (let i = 0; i < 9; i++) { const a = -2.6 + i * 0.32; p.wisp(48 + Math.cos(a) * 4, 44 + Math.sin(a) * 3, 9, a, OPAL[i % 5]); }
    p.ln([14, 46, 10, 36], 1.6, '#ff9ad8'); p.ln([19, 44, 17, 34], 1.6, '#ff9ad8'); p.ci(10, 36, 1.5, '#fff0a0'); p.ci(17, 34, 1.5, '#fff0a0');
    p.glowEye(16, 49, 1.6, '#ffe0f0');
    for (const [x, y] of [[8, 16], [32, 22], [60, 52]]) p.star(x, y, 1.8, '#ffffff');
  }
};
ART.seakrait = (p, s) => {
  if (s === 0) {
    const a = '#4a6aa8', b = '#1a1a2a';
    p.e(32, 60, 26, 2, '#7ac8f0');
    p.ln([14, 40, 22, 46, 32, 42, 42, 48, 52, 44, 58, 50], 5, a);
    for (const [x, y] of [[20, 44], [28, 44], [36, 45], [44, 47], [52, 45]]) p.ln([x, y - 3, x + 1, y + 3], 2, b);
    p.e(58, 52, 4, 2.5, a, 0.6);
    p.b(13, 39, 4.5, 3.5, '#5a7ab8'); p.eye(12, 38, 1.1);
  } else {
    const a = '#5a4ac0', gl = '#c0a0ff';
    p.e(32, 61, 30, 2.5, '#7ac8f0'); p.wisp(60, 60, 8, -0.3, '#c0f0ff');
    p.ln([12, 30, 18, 40, 28, 36, 36, 46, 46, 40, 54, 48, 58, 56], 6, a);
    for (const [x, y] of [[17, 38], [26, 37], [34, 43], [42, 42], [50, 44], [56, 52]]) p.ln([x - 1, y - 3, x + 1, y + 3], 2.4, gl);
    p.e(58, 58, 5, 3, a, 0.9);
    p.b(11, 28, 6, 4.5, '#6a5ad0'); p.glowEye(9, 27, 1.5, gl);
    for (const [x, y] of [[8, 12], [34, 16], [60, 26]]) p.star(x, y, 1.8, '#ffffff');
  }
};
ART.clownfish = (p, s) => {
  if (s === 0) {
    p.e(48, 56, 10, 4, '#d86ab0'); for (let i = 0; i < 6; i++) p.ln([42 + i * 2.5, 54, 40 + i * 3, 46], 1.6, '#f09ad0');
    p.p([40, 44, 50, 38, 48, 44, 50, 50], '#f07a20');
    p.e(28, 44, 13, 8, '#f07a20');
    p.ln([22, 37, 22, 51], 2.4, '#f8f8f8'); p.ln([32, 36, 33, 52], 2.4, '#f8f8f8'); p.ln([39, 40, 40, 48], 1.8, '#f8f8f8');
    p.p([24, 36, 30, 32, 34, 37], '#f07a20');
    p.eye(19, 42, 1.4);
  } else {
    const gl = '#ffb060';
    for (let i = 0; i < 9; i++) { const a = -2.9 + i * 0.36; p.wisp(44 + Math.cos(a) * 6, 48 + Math.sin(a) * 4, 12, a + 3.14, i % 2 ? '#ff9ad8' : '#c080ff'); }
    p.e(46, 58, 16, 4, '#b04aa0');
    p.p([40, 40, 54, 30, 52, 40, 54, 52], '#f86a10');
    p.e(28, 40, 15, 10, '#f87a20');
    p.ln([21, 31, 21, 49], 2.8, '#ffffff'); p.ln([31, 30, 32, 50], 2.8, '#ffffff'); p.ln([39, 34, 40, 46], 2, '#ffffff');
    p.p([22, 31, 30, 24, 35, 32], '#f87a20'); p.gem(28, 24, 2.4, '#ffe0a0');
    p.glowEye(17, 38, 1.8, gl);
    for (const [x, y] of [[8, 14], [40, 12], [8, 56]]) p.star(x, y, 1.8, '#ffffff');
  }
};
addEnc('route3', [{ sp: 'anemite', min: 12, max: 15, p: 3 }]);
addEnc('route7', [{ sp: 'mudnip', min: 32, max: 34, p: 3 }, { sp: 'nudiling', min: 32, max: 34, p: 3 }, { sp: 'kraitlet', min: 32, max: 34, p: 3 }]);

/* =========================================================
   POST-GAME AREA 2: Sunset Coast (north of the Red Centre Track)
   ========================================================= */
(function buildSunsetCoast() {
  const R11 = {
    route: { id: 'route11', name: 'Sunset Coast', theme: 'coast', music: 'coast', bg: 'beach', mirror: true,
      enc: [
        { sp: 'citadclaw', min: 46, max: 48, p: 7 }, { sp: 'opaluster', min: 46, max: 48, p: 7 },
        { sp: 'tidelash', min: 46, max: 48, p: 7 }, { sp: 'anemonarch', min: 45, max: 47, p: 8 },
        { sp: 'tidemane', min: 46, max: 48, p: 6 }, { sp: 'swanoir', min: 45, max: 47, p: 6 },
        { sp: 'barrascald', min: 46, max: 48, p: 6 }, { sp: 'mantaurora', min: 46, max: 48, p: 6 }, { sp: 'pelagrand', min: 45, max: 47, p: 6 }, { sp: 'chromacuttle', min: 45, max: 47, p: 6 },
        { sp: 'breachorus', min: 48, max: 50, p: 3 }, { sp: 'starmaw', min: 48, max: 50, p: 3 }
      ],
      trainers: [
        { id: 'r11a', cls: 'Surfer', name: 'Marlo', look: 'surfer', money: 60, team: [['tidemane', 48], ['coolabox', 49]],
          before: 'Marlo: The swell out here is unreal! You up for a battle, Grand Ranger?', win: 'Marlo: Totally wiped out!', post: 'Marlo: At sunset you can sometimes see a Breachorus leap. Best thing ever.' },
        { id: 'r11b', cls: 'Angler', name: 'Kirra', look: 'angler', money: 60, team: [['opaluster', 48], ['citadclaw', 48], ['barrascald', 49]],
          before: 'Kirra: Shh, you\'ll scare the fish! Oh, fine. Let\'s battle.', win: 'Kirra: The one that got away...', post: 'Kirra: See the Citadclaw by the rocks? It guards that stretch of beach like a little fortress.' },
        { id: 'r11c', cls: 'Ace Ranger', name: 'Coral', look: 'chaser', money: 90, items: ['super'], team: [['swanoir', 49], ['tidelash', 50], ['breachorus', 51]],
          before: 'Coral: Kestrel told me about you. Let\'s see if you can handle the sea!', win: 'Coral: You ride the waves as well as the wind.', post: 'Coral: The whole Reach is yours to explore. I\'ll be watching the horizon.' }
      ],
      items: [['super', 3], ['swift', 3], ['balm', 3]] },
    town: { id: 'route10', name: 'Red Centre Track' }
  };
  for (const t of R11.route.trainers) regTrainer(t, t.items ? { items: t.items } : null);
  const m = routeMap(R11, { map: 'route10', x: 10, y: 1 });
  m.warps = m.warps.filter(w => w.y !== 0);
  m.rows[0] = 'T'.repeat(m.rows[0].length);
  m.signs = { '9,27': 'SUNSET COAST\nSouth: Red Centre Track' };
  m.npcs.push({ id: 'r11end', x: 9, y: 1, dir: 'down', look: 'ranger', text: ['Ranger: This is as far as the track goes for now. Out past the reef, who knows what Wildlings are waiting?'] });
  MAPS.route11 = m;

  // open the Red Centre Track's north end onto the coast
  const R = MAPS.route10;
  R.rows[0] = ROUTE_T[0].replace(/T/g, 'R');
  R.warps.push({ x: 10, y: 0, to: 'route11', tx: 10, ty: 28 }, { x: 11, y: 0, to: 'route11', tx: 11, ty: 28 });
  R.npcs = R.npcs.filter(n => n.id !== 'r10end');
  R.signs['12,27'] = 'RED CENTRE TRACK\nNorth: Sunset Coast\nSouth: Harbour Heights';

  // sea finals move off the crowded late routes
  dropEnc('route9', ['tidemane', 'swanoir', 'barrascald', 'mantaurora']);
  dropEnc('route7', ['pelagrand', 'chromacuttle']);
})();
// route7 was crowded: these are still catchable on route3/route4
dropEnc('route7', ['antick', 'barrafry', 'raylet']);
// Sunset Coast look: sandy paths and a shoreline down the east side
MAPS.route11.rows = MAPS.route11.rows.map((r, y) => r.split('').map((c, x) => c === '=' ? 'n' : (y > 0 && y < 29 && (x === 19 || x === 20) && (c === '.' || c === ',')) ? '~' : c).join(''));
