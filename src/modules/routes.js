/* =========================================================
   EXTRA ROUTES: a second route on every town-to-town link
   Each link (route1 > Billabong Bend, Ironbark Woods > Galah Heights, ...)
   gains a new route between the old route and the next town. Layouts come
   from a seeded generator, so each one is different but always walkable,
   and each route carries a one-time story beat.
   ========================================================= */
const ROUTE_W = 22, ROUTE_H = 30;
const DIR_EW = { up: 'right', down: 'left', left: 'up', right: 'down' };
// the species a wild or trainer Wildling should be at a given level
const evolvedFor = (sp, lvl) => { while (SPECIES[sp].evo && lvl >= SPECIES[sp].evo[0]) sp = SPECIES[sp].evo[1]; return sp; };

/* --- the generator: a north-south route with a winding path ---------------- */
function genRouteRows(seed, B) {
  const r = srand(seed), ri = n => Math.floor(r() * n);
  const W = ROUTE_W, H = ROUTE_H, g = [];
  for (let y = 0; y < H; y++) { g.push([]); for (let x = 0; x < W; x++) g[y].push(x < 2 || x > 19 || y === 0 || y === H - 1 ? B : '.'); }
  const isPath = (x, y) => !!(g[y] && g[y][x] === '=');
  const P = (x, y) => { if (x >= 2 && x <= 19 && y >= 0 && y < H) g[y][x] = '='; };
  // 2-wide path from the bottom entrance to the top exit, shifting sideways every 4 rows
  let cx = 10;
  for (let y = H - 1; y >= 0; y--) {
    P(cx, y); P(cx + 1, y);
    if (y < 25 && y > 5 && y % 4 === 1 && r() < 0.85) {
      let nx = cx;
      while (Math.abs(nx - cx) < 3) nx = 3 + ri(14);
      for (let x = Math.min(cx, nx); x <= Math.max(cx, nx) + 1; x++) P(x, y);
      cx = nx;
    } else if (y === 5 && cx !== 10) {
      for (let x = Math.min(cx, 10); x <= Math.max(cx, 10) + 1; x++) P(x, y);
      cx = 10;
    }
  }
  // scenery, always kept one tile clear of the path
  const nearPath = (x, y) => { for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (isPath(x + dx, y + dy)) return true; return false; };
  const free = (x, y) => x >= 2 && x <= 19 && y >= 1 && y <= H - 2 && g[y][x] === '.' && !nearPath(x, y);
  const blob = (ch, w, h) => { const x0 = 2 + ri(19 - w), y0 = 2 + ri(H - 4 - h); for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) if (free(x, y)) g[y][x] = ch; };
  for (let i = 0; i < 8; i++) blob(',', 3 + ri(4), 2 + ri(3));
  for (let i = 0; i < 6; i++) blob(B, 2 + ri(3), 2 + ri(2));
  if (r() < 0.6) blob('~', 3 + ri(2), 2);
  for (let i = 0; i < 4; i++) { const x = 2 + ri(18), y = 2 + ri(H - 4); if (free(x, y)) g[y][x] = 'o'; }
  g[27][12] = 'S';
  // trainers stand two tiles off the path, facing it (rows 19 and 7 never have a sideways shift)
  const trainers = [];
  for (const ty of [19, 7]) {
    const xs = []; for (let x = 2; x <= 19; x++) if (isPath(x, ty)) xs.push(x);
    const pl = Math.min(...xs), pr = Math.max(...xs);
    const opts = r() < 0.5 ? [[pl - 2, 'right'], [pr + 2, 'left']] : [[pr + 2, 'left'], [pl - 2, 'right']];
    const [tx, dir] = opts.find(([x]) => x >= 2 && x <= 19);
    const mid = dir === 'right' ? tx + 1 : tx - 1;
    g[ty][tx] = '.'; if (!isPath(mid, ty)) g[ty][mid] = '.';
    trainers.push({ x: tx, y: ty, dir });
  }
  // anything walkable you can't reach from the entrance becomes scenery
  const walk = c => c === '.' || c === ',' || c === '=' || c === '*';
  const seen = new Set(['10,28']), q = [[10, 28]];
  while (q.length) {
    const [x, y] = q.pop();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy, k = nx + ',' + ny;
      if (nx < 0 || ny < 0 || nx >= W || ny >= H || seen.has(k) || !walk(g[ny][nx])) continue;
      seen.add(k); q.push([nx, ny]);
    }
  }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (walk(g[y][x]) && !seen.has(x + ',' + y)) g[y][x] = B;
  // items on reachable tiles well away from the path, spread out
  const pathTiles = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (isPath(x, y)) pathTiles.push([x, y]);
  const dist = (x, y) => Math.min(...pathTiles.map(([px, py]) => Math.abs(px - x) + Math.abs(py - y)));
  const taken = trainers.flatMap(t => [t.x + ',' + t.y, (t.dir === 'right' ? t.x + 1 : t.x - 1) + ',' + t.y]);
  const cands = [];
  for (const k of seen) {
    const [x, y] = k.split(',').map(Number);
    if (y < 2 || y > H - 3 || isPath(x, y) || taken.includes(k) || g[y][x] === 'S') continue;
    cands.push({ x, y, d: dist(x, y) + r() });
  }
  cands.sort((a, b) => b.d - a.d);
  const items = [];
  for (const c of cands) { if (items.length >= 3) break; if (c.d >= 2 && items.every(i => Math.abs(i.x - c.x) + Math.abs(i.y - c.y) >= 6)) items.push({ x: c.x, y: c.y }); }
  return { rows: g.map(row => row.join('')), trainers, items };
}

/* --- splice a new route into an existing link ------------------------------ */
// xf maps north-south generator coordinates onto the finished map
function insertRoute(fromId, toId, N, xf, df) {
  const W1 = MAPS[fromId].warps.filter(w => w.to === toId), W2 = MAPS[toId].warps.filter(w => w.to === fromId);
  if (!W1.length || !W2.length) throw new Error('insertRoute: no link ' + fromId + ' -> ' + toId);
  [10, 11].forEach((x, i) => {
    const w1 = W1[Math.min(i, W1.length - 1)], w2 = W2[Math.min(i, W2.length - 1)];
    const [ax, ay] = xf(x, 0), [bx, by] = xf(x, ROUTE_H - 1);
    N.warps.push({ x: ax, y: ay, to: toId, tx: w1.tx, ty: w1.ty, dir: w1.dir });
    N.warps.push({ x: bx, y: by, to: fromId, tx: w2.tx, ty: w2.ty, dir: w2.dir });
  });
  W1.forEach((w, i) => { const [x, y] = xf(10 + Math.min(i, 1), ROUTE_H - 2); Object.assign(w, { to: N.id, tx: x, ty: y, dir: df('up') }); });
  W2.forEach((w, i) => { const [x, y] = xf(10 + Math.min(i, 1), 1); Object.assign(w, { to: N.id, tx: x, ty: y, dir: df('down') }); });
}

function buildExtraRoute(D) {
  const B = D.block || 'T', gen = genRouteRows(D.seed, B), ew = !!D.ew;
  const xf = ew ? (x, y) => [ROUTE_H - 1 - y, x] : (x, y) => [x, y];
  const df = d => ew ? DIR_EW[d] : d;
  let rows = gen.rows;
  if (ew) { const out = []; for (let yy = 0; yy < ROUTE_W; yy++) { let s = ''; for (let xx = 0; xx < ROUTE_H; xx++) s += rows[ROUTE_H - 1 - xx][yy]; out.push(s); } rows = out; }
  const [lo, hi] = D.lv, F = MAPS[D.from], T = MAPS[D.to];
  // wild Wildlings: the previous route's species at the new levels, plus two locals
  const E = F.encounters.map(e => ({ sp: e.sp, min: lo, max: hi, p: e.p, w: e.p }));
  for (const sp of D.extras) E.push({ sp, min: lo, max: hi, p: 9, w: 9 });
  normEnc(E);
  // trainers, with teams drawn from the route's own Wildlings
  const pool = [...new Set(E.slice().sort((a, b) => b.p - a.p).map(e => e.sp))];
  const npcs = D.trainers.map((t, k) => {
    const id = D.id + (k ? 'B' : 'A'), n = hi >= 30 ? 3 : 2, team = [], used = new Set();
    for (let i = 0, j = k * 3; team.length < n && i < 40; i++, j += 2) {
      const sp = pool[j % pool.length]; if (used.has(sp)) continue; used.add(sp);
      const lvl = hi + team.length - (n - 2);
      team.push([evolvedFor(sp, lvl), lvl]);
    }
    regTrainer({ id, cls: t.cls, name: t.name, look: t.look, money: 20 + hi * 2, team, before: t.before, win: t.win, post: t.post });
    const s = gen.trainers[k], [x, y] = xf(s.x, s.y);
    return { id, x, y, dir: df(s.dir), sight: 3, look: t.look, trainer: id };
  });
  const items = gen.items.map((it, k) => { const [x, y] = xf(it.x, it.y); return { id: 'i' + k, x, y, item: D.items[k % D.items.length][0], n: D.items[k % D.items.length][1] }; });
  const [sx, sy] = xf(12, 27);
  const toName = T.name || D.to;
  const signs = { [sx + ',' + sy]: `${D.name.toUpperCase()}\n${ew ? 'East' : 'North'}: ${toName}` };
  const [tx0, ty0] = xf(2, 16), [tx1, ty1] = xf(19, 16);
  const triggers = D.beat ? [{ x: Math.min(tx0, tx1), y: Math.min(ty0, ty1), w: Math.abs(tx1 - tx0) + 1, h: Math.abs(ty1 - ty0) + 1,
    cond: () => !G.flags[D.beat.flag], run: () => D.beat.run() }] : [];
  const N = { id: D.id, name: D.name, music: D.music, theme: D.theme, bg: D.bg, border: B, rows, warps: [], signs, encounters: E, npcs, items, triggers };
  MAPS[D.id] = N;
  insertRoute(D.from, D.to, N, xf, df);
  return N;
}

/* --- story beat helpers ---------------------------------------------------- */
// spawn an entity on the first free tile near the player
function spawnNear(id, props, offs = []) {
  const p = World.player;
  const tries = offs.concat([[0, -3], [2, -2], [-2, -2], [3, 0], [-3, 0], [0, -2], [2, 0], [-2, 0], [1, -1], [-1, -1], [0, -1], [1, 0], [-1, 0], [0, 1]]);
  for (const [dx, dy] of tries) { const x = p.x + dx, y = p.y + dy; if (World.passable(x, y, null)) return World.addEnt(Object.assign({ id, x, y, dir: 'down' }, props)); }
  return World.addEnt(Object.assign({ id, x: p.x, y: p.y - 1, dir: 'down' }, props));
}
// walk an entity up beside the player, then face each other
async function approach(e) {
  const p = World.player; let g = 12;
  while (Math.abs(e.x - p.x) + Math.abs(e.y - p.y) > 1 && g--) {
    const vert = Math.abs(e.y - p.y) > Math.abs(e.x - p.x);
    const d = vert ? (p.y > e.y ? 'down' : 'up') : (p.x > e.x ? 'right' : 'left');
    if (await moveEnt(e, d)) continue;
    const d2 = vert ? (p.x >= e.x ? 'right' : 'left') : (p.y >= e.y ? 'down' : 'up');
    if (!await moveEnt(e, d2)) break;
  }
  faceTo(e, p); faceTo(p, e);
}
async function vanish(...ids) { await fadeOut(10); for (const id of ids) World.removeEnt(id); await fadeIn(10); }
async function gift(item, n, msg) { addItem(item, n); await Sound.jingle('j_item'); await say(msg); }
// a beat battle: on a loss the spawned cast is cleared and the beat can be replayed
async function beatBattle(trainer, cast) {
  const res = await startBattle({ trainer });
  if (res !== 'win') { for (const id of cast) World.removeEnt(id); return false; }
  return true;
}

TRAINERS.beatNetsGrunt = { cls: 'Snare Gang', name: 'Grunt', look: 'grunt', money: 40, team: [['stickle', 15], ['toxoad', 16]], win: 'Grunt: My nets! My beautiful nets!' };
TRAINERS.beatTruckGrunt = { cls: 'Snare Gang', name: 'Driver', look: 'grunt', money: 70, team: [['canebrute', 28], ['thornphasm', 28]], win: 'Driver: Bogged AND beaten. Great day.' };
TRAINERS.beatPassGrunt = { cls: 'Snare Gang', name: 'Grunt', look: 'grunt', money: 90, team: [['canebrute', 39], ['millstorm', 39], ['thornmoloch', 40]], win: 'Grunt: Nooo! The cave was supposed to be a secret!' };

/* --- the nine new routes --------------------------------------------------- */
const EXTRA_ROUTES = [
  { id: 'creek', name: 'Creekside Track', theme: 'lush', bg: 'grass', music: 'route', seed: 101, lv: [4, 6], from: 'route1', to: 'billabong',
    extras: ['kookit', 'spikidna'], items: [['tonic', 2], ['charm', 2], ['balm', 1]],
    trainers: [
      { cls: 'Young Ranger', name: 'Pip', look: 'kid', before: 'Pip: I\'m going to be a ranger just like Banksia! Battle me!', win: 'Pip: Aww. My Wildlings tried their best.', post: 'Pip: Quokkits smile even when they lose. I\'m trying to be more like them.' },
      { cls: 'Birdwatcher', name: 'Sal', look: 'birder', before: 'Sal: Shh! You\'ll scare the Swooplets. ...Oh, fine. Let\'s battle!', win: 'Sal: Flew the coop.', post: 'Sal: Swooplets swoop anyone who wanders near their nest in spring. Wear a hat!' }
    ],
    beat: { flag: 'beatSnare', async run() {
      const q = spawnNear('snareQ', { mon: 'quokkit', still: true }, [[2, 0], [-2, 0], [0, -2], [3, 0], [-3, 0]]);
      await say('Something is thrashing about in the grass beside the track...');
      faceTo(World.player, q); cry('quokkit');
      await say('A Quokkit is caught in a wire snare! It\'s too frightened to move.');
      await walkUpTo(q);
      await say('You kneel down and carefully work the wire loose...');
      sfx('heal'); await wait(20);
      await say('The Quokkit is free! It flashes you an enormous grin, then hops off into the bush.');
      await vanish('snareQ');
      await say('There\'s a metal tag on the snare, stamped with a black hook. Who would set traps out here?');
      await gift('tonic', 2, '{P} found 2 Gum Tonics tangled in the wire.');
      G.flags.beatSnare = true;
    } } },

  { id: 'foothills', name: 'Galah Foothills', theme: 'forest', bg: 'forest', music: 'forest', seed: 202, lv: [7, 9], from: 'woods', to: 'galah',
    extras: ['sugaspark', 'numbling'], items: [['tonic', 2], ['charm', 3], ['balm', 1]],
    trainers: [
      { cls: 'Hiker', name: 'Bluey', look: 'hiker', before: 'Bluey: These hills are steep, but my Wildlings are steeper! ...That didn\'t come out right.', win: 'Bluey: All downhill from here.', post: 'Bluey: Galah Heights is just over the rise. Leader Myrtle trains Bush Wildlings.' },
      { cls: 'Lodge Trainee', name: 'Rosie', look: 'gymA', before: 'Rosie: I train at the Galah Lodge! Myrtle says I need more practice. You\'ll do!', win: 'Rosie: More practice it is...', post: 'Rosie: Tip for the Lodge: fire and wings cut right through Bush Wildlings. The Fluttles round here flap up a good gust!' }
    ],
    beat: { flag: 'beatRadio', async run() {
      const p = World.player;
      const g = spawnNear('radioGrunt', { look: 'grunt', dir: 'up' }, [[0, -3], [2, -3], [-2, -3], [3, -1], [-3, -1]]);
      sfx('radio'); await wait(20);
      await say('Grunt: ...Yes, Admin Dusk. No, Admin Dusk. A KID beat me in Ironbark Woods.');
      await say('Grunt: ...I know the boss only cares about the stripes! I haven\'t seen a single Thylakit out here!');
      await say('Dusk (radio): Then stop wasting my time. Get to the coast. Sunset, the pier. Bring the nets.');
      await emote(g); faceTo(g, p); faceTo(p, g);
      await say('Grunt: Ack! It\'s YOU again! I\'m not hanging around this time!');
      sfx('run'); await vanish('radioGrunt');
      await say('The grunt bolted into the scrub. Who is "Admin Dusk"? And why does the boss want striped Wildlings so badly?');
      G.flags.beatRadio = true;
    } } },

  { id: 'saltpan', name: 'Saltpan Flats', theme: 'coast', bg: 'beach', music: 'coast', seed: 303, lv: [14, 17], from: 'route3', to: 'coral', ew: true,
    extras: ['icelid', 'driftlet'], items: [['super', 1], ['charm', 3], ['tonic', 2]],
    trainers: [
      { cls: 'Angler', name: 'Reg', look: 'angler', before: 'Reg: Nothing\'s biting today. Except maybe you!', win: 'Reg: Off the hook.', post: 'Reg: The Snare Gang have been pinching fishing nets all week. What do they want with nets?' },
      { cls: 'Surfer', name: 'Tash', look: 'surfer', before: 'Tash: Waves are flat, so let\'s make our own excitement!', win: 'Tash: Totally wiped out.', post: 'Tash: Coral Cove\'s got the best Pipguin colony in the Reach. Cutest little things.' }
    ],
    beat: { flag: 'beatNets', async run() {
      const g = spawnNear('netGrunt', { look: 'grunt' }, [[3, 0], [3, -1], [3, 1], [0, -3], [0, 3]]);
      await emote(g); await approach(g);
      await say('Grunt: Hands off these nets, kid! They\'re for a very important job at Coral Cove.');
      if (!await beatBattle('beatNetsGrunt', ['netGrunt'])) return;
      await say('Grunt: Argh! Fine! Keep your stupid win!');
      sfx('run'); await vanish('netGrunt');
      await say('The grunt dropped a crumpled note while running off. It reads:');
      await say('"Coral Cove pier. Sunset. Bring every net. Pipguins sell well, and the boss needs the money for the stripe hunt. -D"');
      G.flags.beatNets = true;
    } } },

  { id: 'willyflats', name: 'Willy-Willy Flats', theme: 'dry', block: 'R', bg: 'dry', music: 'desert', seed: 404, lv: [21, 24], from: 'route4', to: 'opal',
    extras: ['geckopal', 'rangling'], items: [['super', 2], ['swift', 2], ['balm', 2]],
    trainers: [
      { cls: 'Prospector', name: 'Jim', look: 'prospector', before: 'Jim: Finders keepers on these flats! Unless you beat me.', win: 'Jim: There goes my lucky stone.', post: 'Jim: Geckopals sun themselves on the opal scree. Their backs flash like fire.' },
      { cls: 'Bushwalker', name: 'Meg', look: 'hiker2', before: 'Meg: It\'s forty degrees out here! Let\'s battle in the shade. ...There isn\'t any.', win: 'Meg: I need a drink.', post: 'Meg: Opal Ridge is just north. Jasper runs the Lodge there.' }
    ],
    beat: { flag: 'beatWilly', async run() {
      Game.shake = 8; sfx('run');
      await say('The air goes still. Then a spinning column of red dust comes whipping across the flats...');
      spawnNear('willyD', { mon: 'dustling' }, [[3, -2], [-3, -2], [2, -3], [-2, -3], [4, 0], [-4, 0]]);
      await wait(20); cry('dustling');
      await say('For a moment, two glowing red eyes stare out of the whirlwind, right at you.');
      Game.shake = 12; await vanish('willyD');
      await say('...And then it\'s gone, as if it was never there.');
      await say('A voice calls from behind a boulder: "You saw it too, eh? The wind out here has a spirit, mate."');
      await say('"The old-timers reckon it lives way up in the Red Centre, and only comes south to have a look at people like you."');
      G.flags.beatWilly = true;
    } } },

  { id: 'stormridge', name: 'Stormfront Ridge', theme: 'tropic', bg: 'grass', music: 'route', seed: 505, lv: [26, 29], from: 'route5', to: 'thunder',
    extras: ['chirrup', 'didgelet'], items: [['super', 2], ['swift', 2], ['balm', 2]],
    trainers: [
      { cls: 'Storm Chaser', name: 'Gale', look: 'chaser', before: 'Gale: Can you feel that? The air\'s crackling! Battle me before the storm hits!', win: 'Gale: Grounded!', post: 'Gale: Thunderhead gets three storms a day in the wet season.' },
      { cls: 'Birdwatcher', name: 'Robin', look: 'birder', before: 'Robin: The birds all went quiet. That means a storm... or a battle!', win: 'Robin: Ruffled my feathers.', post: 'Robin: Chirrups sing loudest right before the lightning.' }
    ],
    beat: { flag: 'beatTruck', async run() {
      const g = spawnNear('truckGrunt', { look: 'grunt' }, [[0, -2], [2, -2], [-2, -2], [2, 0], [-2, 0]]);
      await say('A Snare Gang truck is bogged to its axles in the mud. Its driver is hauling on a rope.');
      await emote(g); await approach(g);
      await say('Driver: Don\'t just stand there! Help me push this thing out! ...Wait. You\'re that ranger kid!');
      if (!await beatBattle('beatTruckGrunt', ['truckGrunt'])) return;
      await say('Driver: The boss is gonna kill me. Look, it\'s just cages, OK? Empty ones!');
      await say('You peek into the back of the truck. It\'s stacked high with small cages, every one labelled STRIPES ONLY.');
      await say('Driver: Crake wants every striped Wildling in the Reach. Don\'t ask me why. I just drive the truck!');
      sfx('run'); await vanish('truckGrunt');
      G.flags.beatTruck = true;
    } } },

  { id: 'canopygully', name: 'Canopy Gully', theme: 'jungle', bg: 'jungle', music: 'forest', seed: 606, lv: [30, 33], from: 'route6', to: 'fernvale',
    extras: ['cassowlet', 'fronglet'], items: [['super', 2], ['swift', 3], ['balm', 2]],
    trainers: [
      { cls: 'Botanist', name: 'Hazel', look: 'botanist', before: 'Hazel: Mind the strangler figs! And mind my Wildlings!', win: 'Hazel: Pruned right back to the stump.', post: 'Hazel: Some of these fig trees are older than Fernvale itself.' },
      { cls: 'Bushwalker', name: 'Kai', look: 'hiker', before: 'Kai: It\'s so dark under the canopy I nearly walked right past you. Battle?', win: 'Kai: Lost in the leaves.', post: 'Kai: Cassowlets follow their dads everywhere. Don\'t get between them.' }
    ],
    // Fernvale's Lodge Leader is Corella now (the flag keeps its old name so older saves still remember this beat)
    beat: { flag: 'beatMyrtle', async run() {
      const m = spawnNear('corellaG', { look: 'corella' }, [[2, -2], [-2, -2], [0, -3], [3, 0], [-3, 0]]);
      await approach(m);
      await say('Corella: Shh. Look up, into the old fig tree. See them?');
      await say('Corella: The Snare Gang had their saws in a fig just like it on the Rainforest Walk. This one\'s eight hundred years old, and half the birds in the forest nest in it.');
      await say('Corella: I\'m Corella. I look after the Canopy Lodge in Fernvale, and this forest too. I hear you\'ve been giving the Snare Gang a hard time.');
      await gift('super', 2, 'Corella: Take these, for the road. {P} received 2 Super Tonics!');
      await say('Corella: Come and see me at the Lodge when you\'re ready. I won\'t go easy on you.');
      await vanish('corellaG');
      G.flags.beatMyrtle = true;
    } } },

  { id: 'tidalcreek', name: 'Tidal Creek', theme: 'swamp', bg: 'swamp', music: 'forest', seed: 707, lv: [33, 36], from: 'route7', to: 'mangrove',
    extras: ['gumshade', 'raylet'], items: [['super', 3], ['balm', 3], ['swift', 2]],
    trainers: [
      { cls: 'Angler', name: 'Barry', look: 'angler', before: 'Barry: Mud crabs, mud flats, mud everywhere! Let\'s battle!', win: 'Barry: Stuck in the mud.', post: 'Barry: Saw someone in a dark coat sneaking along the creek earlier. Shifty sort.' },
      { cls: 'Swamp Ranger', name: 'Fen', look: 'ranger', before: 'Fen: Rangers patrol this creek day and night. Let\'s see if you\'d make a good one.', win: 'Fen: You\'d make a fine ranger.', post: 'Fen: The Snare Gang has been quieter round here lately. Something\'s changed.' }
    ],
    beat: { flag: 'beatDuskFree', async run() {
      const p = World.player;
      const d = spawnNear('duskF', { look: 'admin', dir: 'up' }, [[0, -3], [2, -3], [-2, -3], [3, 0], [-3, 0]]);
      if (!World.ent('freeKit')) World.addEnt({ id: 'freeKit', x: d.x, y: d.y - 1, mon: 'thylakit', still: true, caged: true });
      await say('Up ahead, a figure in a dark coat is crouched beside a small cage...');
      await say('Dusk: ...There. Go on, get out of here. Before Crake sees you.');
      { const k = World.ent('freeKit'); if (k) k.caged = false; } cry('thylakit'); sfx('run'); await vanish('freeKit');
      await say('A striped Thylakit bolts out of the cage and vanishes into the mangroves.');
      await emote(d); faceTo(d, p); faceTo(p, d);
      await say('Dusk: ...You didn\'t see that.');
      await say('Dusk: Crake\'s got half the Snare Gang hunting stripes for some fairy tale. I signed up to make money, not to empty the bush.');
      await say('Dusk: Cinder Plains. Come and find me there, ranger. We\'ll settle things properly.');
      await vanish('duskF');
      G.flags.beatDuskFree = true;
    } } },

  { id: 'obsidianpass', name: 'Obsidian Pass', theme: 'ash', block: 'R', bg: 'lava', music: 'desert', seed: 808, lv: [38, 41], from: 'route8', to: 'cinder',
    extras: ['beardlet', 'wallarang'], items: [['super', 3], ['swift', 3], ['balm', 2]],
    trainers: [
      { cls: 'Fire Spotter', name: 'Ember', look: 'chaser', before: 'Ember: Smoke on the pass! Oh, it\'s just you. Battle!', win: 'Ember: Fire\'s out.', post: 'Ember: Reef moves are your best friend in Cinder Plains.' },
      { cls: 'Miner', name: 'Dig', look: 'miner', before: 'Dig: These rocks are still warm from the last eruption. My Wildlings are warmer!', win: 'Dig: Cave-in!', post: 'Dig: The old mine tunnels run right under Cinder Plains.' }
    ],
    beat: { flag: 'beatJarrahPass', async run() {
      const j = spawnNear('jarrahP', { look: 'rival' }, [[2, -1], [-2, -1], [2, 0], [-2, 0]]);
      const g = spawnNear('passGrunt', { look: 'grunt' }, [[0, -3], [2, -3], [-2, -3], [0, -2]]);
      await approach(j);
      await say('Jarrah: {P}! Perfect timing! Two grunts are guarding a cave full of stolen Wildlings up here!');
      await say('Jarrah: I\'ll take the big one. You deal with this one!');
      await emote(g); await approach(g);
      await say('Grunt: Two of you?! This was meant to be a cushy guard job!');
      if (!await beatBattle('beatPassGrunt', ['jarrahP', 'passGrunt'])) return;
      sfx('run'); await vanish('passGrunt');
      faceTo(World.player, j);
      await say('Jarrah: Ha! Mine ran off too. Come on, let\'s get those cages open!');
      await fadeOut(12); await fadeIn(12);
      await say('You and Jarrah open every cage in the cave. A crowd of Wildlings scatters off into the hills.');
      await say('Jarrah: Admin Dusk is waiting for you in Cinder Plains. I heard Dusk\'s been acting strange lately. Be careful, OK?');
      await vanish('jarrahP');
      G.flags.beatJarrahPass = true;
    } } },

  { id: 'clifftop', name: 'Clifftop Way', theme: 'coast', bg: 'beach', music: 'coast', seed: 909, lv: [42, 45], from: 'route9', to: 'harbour',
    extras: ['wedgetalon', 'tidemane'], items: [['super', 3], ['swift', 3], ['balm', 3]],
    trainers: [
      { cls: 'Surfer', name: 'Shelly', look: 'surfer', before: 'Shelly: The swell off these cliffs is massive. So is my team!', win: 'Shelly: Dumped by a wave.', post: 'Shelly: Harbour Heights is just around the headland. Biggest city in the Reach.' },
      { cls: 'Ace Trainer', name: 'Banjo', look: 'boxer', before: 'Banjo: Eight badges is the dream, mate. Show me you\'re good enough!', win: 'Banjo: Fair dinkum, you\'re good.', post: 'Banjo: Rocco at the Iron Lodge hits harder than anyone. Bring Sky moves.' }
    ],
    beat: { flag: 'beatCamp', async run() {
      await say('Beside the cliff path is a hastily abandoned camp. Snare Gang crates lie smashed open in the grass.');
      await say('A battered notebook flaps in the wind. On the cover, in angry capitals: "C. - PRIVATE".');
      await say('"Day 212. Every Thylakit I release runs north. North past Harbour Heights, past the Red Centre, to the old gorge."');
      await say('"The Thylarion sleeps there. I am sure of it now. Its blood runs in the stripes. It MUST."');
      const k = spawnNear('kestrelC', { look: 'kestrel' }, [[0, -3], [2, -2], [-2, -2], [3, 0], [-3, 0]]);
      await emote(k); await approach(k);
      await say('Kestrel: That\'s Crake\'s handwriting, all right.');
      await say('Kestrel: We keep running into each other, {P}. Must be fate. Or Crake.');
      await say('Kestrel: He\'s holed up in Harbour Heights, waiting to see if you beat the last Lodge. Beat Rocco, and Crake will come to you.');
      await say('Kestrel: I\'ll be keeping an eye on the north road. Good luck, ranger.');
      await vanish('kestrelC');
      G.flags.beatCamp = true;
    } } }
];
for (const D of EXTRA_ROUTES) buildExtraRoute(D);
// people (and one snared Quokkit) these beats find already there, busy with something as you walk up the track.
// Each stands beside the track past the beat's trigger row and is gone once the beat is done; talking to one
// first starts the beat too
// (Creekside Track and Galah Foothills grow 28 rows longer in dungeons.js, which moves these along with the triggers.)
{
  const beatOf = id => EXTRA_ROUTES.find(D => D.id === id).beat;
  const atBeat = (map, n) => standFor(map, Object.assign({ cond: () => !G.flags[beatOf(map).flag], talk: () => beatOf(map).run() }, n));
  atBeat('creek', { id: 'snareQ', x: 6, y: 17, dir: 'down', mon: 'quokkit', still: true });               // thrashing in the grass
  atBeat('foothills', { id: 'radioGrunt', x: 11, y: 14, dir: 'up', look: 'grunt' });                      // back to you, on the radio
  atBeat('saltpan', { id: 'netGrunt', x: 15, y: 9, dir: 'down', look: 'grunt' });                         // minding the nets
  atBeat('stormridge', { id: 'truckGrunt', x: 6, y: 14, dir: 'up', look: 'grunt' });                      // hauling on the bogged truck
  atBeat('canopygully', { id: 'corellaG', x: 13, y: 14, dir: 'up', look: 'corella' });                    // watching the old fig
  atBeat('tidalcreek', { id: 'duskF', x: 17, y: 13, dir: 'up', look: 'admin' });                         // crouched by the cage...
  atBeat('tidalcreek', { id: 'freeKit', x: 17, y: 12, dir: 'down', mon: 'thylakit', still: true, caged: true });       // ...with a Thylakit in it
  atBeat('obsidianpass', { id: 'passGrunt', x: 9, y: 12, dir: 'down', look: 'grunt' });                   // guarding the cave
}

