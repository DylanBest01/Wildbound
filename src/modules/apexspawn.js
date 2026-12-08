/* =========================================================
   WILDBOUND — apexspawn.js
   A rare Apex-line Wildling hidden somewhere before the second Lodge, different for every save.
   - The first time a save needs it, one area and one first-stage Wildling from a line that ends
     in an Apex giant are picked at random and kept in G.apexSpawn.
   - The areas are the wild areas between the Bushwalk Track and Coral Cove (the second Lodge),
     but never the Bushwalk Track itself, the first wild area.
   - Every time you step into that area there's a 40% chance it's there (the next wild Wildling
     you meet in the area's grass is the Apex one), until you've found it once. If it's there and
     you leave without meeting it, it's still there next time. On top of that, every wild
     encounter in that area has a 0.45% chance of being it, so you can find more than one.
   - It opens with its own battle intro: the ground shakes, the screen flashes amber three
     times and three claw slashes tear across to black.
   - An old bushie in Wattle Creek passes on a rumour that names the area (never the Wildling).
   - The first time you catch it, Ace Ranger Kestrel walks up and has something to say about the
     giant that Wildling grows into (a line for each one). If you haven't met him yet, he takes
     note of you as a ranger, and his test on the Saltbush Trail (events.js) opens by remembering
     it (G.flags.kestrelApex).
   - Jarrah hears about it from Kestrel. At the next rival battle after the catch he brings it up
     and shows off the Apex-line Wildling he found too (his 'new mate', jarrahMate in data.js):
     in his third battle, where he first shows it, or else his fourth or last. G.apexSpawn.jarrahTold
     is set once he's said it and you've won.
   - Its level comes from the area's own level range, so it fits in with the other Wildlings there.
   - It's much easier to catch than its kind usually is (catch rate 190, like a common Wildling,
     instead of 30-170), since you may only get the one chance.
   - A Citronella Spray can keep it away like any other weaker Wildling; if it's waiting, it stays
     waiting.
   ========================================================= */
const APEX_SPAWN = {
  // Creekside Track, Ironbark Woods, Galah Foothills, Lagoon Walk, Saltbush Trail, Windmill Rise,
  // Banksia Heath and the Saltpan Flats. Wattle Gully is left out: its Wildlings are Lv.16-19,
  // far above the tracks around it.
  areas: ['creek', 'woods', 'foothills', 'lagoonwalk', 'route3', 'windmill', 'banksiaheath', 'saltpan'],
  // first stages of the lines that end in an Apex giant. Thylarion and Scoriath (one-stage giants)
  // are left out
  species: ['cassowlet', 'snapling', 'tazzle', 'goanlet', 'relicub', 'yowlet', 'hornlet', 'nymphlet'],
  firstVisit: 0.4,   // each visit, until it's found
  catchRate: 190,
  after: 0.0045
};
// this save's hidden Apex Wildling: { map, sp, found, waiting }, picked the first time it's needed
function apexSpawn() {
  if (typeof G === 'undefined' || !G) return null;
  if (!G.apexSpawn || !MAPS[G.apexSpawn.map] || !SPECIES[G.apexSpawn.sp]) {
    const areas = APEX_SPAWN.areas.filter(id => MAPS[id]), sps = APEX_SPAWN.species.filter(sp => SPECIES[sp]);
    if (!areas.length || !sps.length) return null;
    G.apexSpawn = { map: areas[rnd(areas.length)], sp: sps[rnd(sps.length)], found: false, waiting: false };
  }
  return G.apexSpawn;
}
// a level from the area's own range, kept below the level it would have evolved at
function apexSpawnLevel(id, sp) {
  const row = ENC_TABLE[Object.keys(ENC_TABLE).find(k => k.split(',').includes(id))];
  const [lo, hi] = row ? row[0] : [5, 8];
  const top = Math.max(lo, Math.min(hi, evoCeiling(sp)));
  return lo + rnd(top - lo + 1);
}

// each step into the chosen area decides whether it's there this time, until it's been found once
const _apexLoad = World.load;
World.load = function (id, x, y, dir) {
  _apexLoad.call(this, id, x, y, dir);
  const s = apexSpawn();
  if (s && id === s.map && !s.found && !s.waiting) s.waiting = chance(APEX_SPAWN.firstVisit);
};

const _apexWild = wildEncounter;
wildEncounter = async function () {
  const s = apexSpawn();
  if (s && World.id === s.map && World.def.encounters && (s.waiting || chance(APEX_SPAWN.after))) {
    const lvl = apexSpawnLevel(s.map, s.sp);
    const lead = G.party.find(m => m.hp > 0);
    if (G.repel > 0 && lead && lvl < lead.lvl) return;
    s.waiting = false; s.found = true;
    World.player.walking = false; World.player.frame = 0;
    await say('The grass thrashes about... something big is in here!');
    const wild = makeMon(s.sp, lvl); wild.catchRate = APEX_SPAWN.catchRate;
    const res = await startBattle({ wild, intro: apexIntroFx });
    delete wild.catchRate;
    if (res === 'caught' && !s.caught) { s.caught = true; await apexVisit(s.sp); }
    return;
  }
  return _apexWild();
};

// the Apex battle intro: a rumble and three amber flashes, then three claw slashes tear the screen to black
async function apexIntroFx() {
  if (Sound.ac && !Sound.muted) {
    Sound.noise(Sound.ac.currentTime, 0.9, 0.35, 260);
    Sound.tone(110, 55, 0.7, 'p50', 0.12);
    Sound.tone(165, 82, 0.7, 'p25', 0.06, 0.05);
    [220, 208, 196].forEach((f, i) => Sound.tone(f, f * 0.8, 0.18, 'p25', 0.07, 0.75 + i * 0.2));
  }
  Game.shake = 40;
  for (let i = 0; i < 3; i++) {
    const a = 0.55 + i * 0.15;
    Game.fadeCol = '#ffa838';
    await tween(4, t => Game.fadeA = t * a);
    await tween(6, t => Game.fadeA = a * (1 - t));
  }
  Game.fadeA = 0; Game.fadeCol = '#000';
  let p = 0;
  const D = Math.hypot(W, H), gap = D / 3;
  Game.overlay = () => {
    // the slashes rake down first, thin, then widen until they meet
    const len = D * Math.min(1, p / 0.35), wd = p < 0.35 ? 3 : 3 + (gap - 1) * ((p - 0.35) / 0.65);
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(-1.0);
    for (let i = -1; i <= 1; i++) {
      const x = i * gap - wd / 2, y0 = -D / 2 + i * 10;
      ctx.fillStyle = '#ff9a30'; ctx.fillRect(x - 2, y0, wd + 4, len);
      ctx.fillStyle = '#000'; ctx.fillRect(x, y0, wd, len);
    }
    ctx.restore();
  };
  await tween(36, t => p = t);
  Game.fadeA = 1; Game.overlay = null; Game.shake = 0;
}

/* ---- the rumour: an old bushie in Wattle Creek who names the area ---- */
const APEX_WHERE = { creek: 'on the Creekside Track', woods: 'in Ironbark Woods', foothills: 'up in the Galah Foothills', lagoonwalk: 'along the Lagoon Walk',
  route3: 'on the Saltbush Trail', windmill: 'up on Windmill Rise', banksiaheath: 'out on Banksia Heath', saltpan: 'out on the Saltpan Flats' };
const apexWhere = id => APEX_WHERE[id] || 'out near ' + MAPS[id].name;
MAPS.wattle.npcs.push({ id: 'apexRumour', x: 5, y: 6, dir: 'right', look: 'old', talk: async () => {
  const s = apexSpawn(); if (!s) return;
  const where = apexWhere(s.map), Where = where[0].toUpperCase() + where.slice(1);
  if (s.caught) { await say('Old Bushie: So the yarn was true! Something big ' + where + ', and you\'ve gone and caught it.'); await say('Old Bushie: My cousin owes me a cuppa. I told her you looked like the type.'); return; }
  if (s.found) { await say('Old Bushie: You saw it?! ' + Where + '? And it got away?'); await say('Old Bushie: Don\'t you give up. Big ones like that don\'t leave their patch. Keep walking that grass.'); return; }
  await say('Old Bushie: My cousin swears she saw something huge thrashing about in the grass ' + where + '.');
  await say('Old Bushie: Said it was no ordinary Wildling. Something old, like it walked out of one of the first-age yarns.');
  await say('Old Bushie: Mind you, she also swears the creek talks to her. But I\'d go and have a look, if I were you.');
} });

/* ---- the visit: Ace Ranger Kestrel walks up after the first catch ---- */
const APEX_VISIT = {
  cassowlet: ['A Cassowlet, this far south? They belong deep in the rainforest up north.',
    'Raise it well and it\'ll grow into a Cassoraptor, the oldest hunter in the forest. The rangers up there give Cassoraptors right of way on every track. Even the Lodge Leaders do.'],
  snapling: ['A Snapling, all the way out here, and nowhere near the mangroves!',
    'One day it\'ll be a Crocodread. The old rangers say a Crocodread can lie still under the water for a whole season, waiting for the right meal. Teach it patience early and it\'ll never lose a staring contest.'],
  tazzle: ['A Tazzle! They\'re meant to live in the cold, high up on the Great Divide.',
    'Its line ends in Nightgnash, the ice-age devil. They say its bite can split a frozen log in two. Keep your fingers clear at feeding time.'],
  goanlet: ['A Goanlet. It looks like any little goanna now, doesn\'t it?',
    'It grows into a Megalasaur, a goanna as long as a bus. Out in the red dirt they still tell of one that ate a whole camp\'s supplies, swag and all.'],
  relicub: ['A Relicub. And no, it\'s not a wombat, whatever anyone tells you.',
    'It grows into an Aeonodon, the biggest marsupial that ever walked. That stony crust on its back is older than the hills you found it in.'],
  yowlet: ['A Yowlet! Most rangers spend their whole careers hearing yowies and never seeing one.',
    'Yours will grow into a Yowraith one day. I\'ve only ever read about those in the oldest ranger journals, and the writing always gets a bit shaky.'],
  hornlet: ['A Hornlet! Its shell is already harder than a cricket ball.',
    'It becomes a Tortitan: horns on its head, a club on its tail and a shell like a hill. Nothing in the first age ever dared to try tipping one over.'],
  nymphlet: ['That Nymphlet isn\'t like the ones in the creeks. See the amber shine on its wings?',
    'This one\'s going to grow into a Tyrandart, a griffinfly from the age of giant insects. Its wings will be wider than you are tall.']
};
async function apexVisit(sp) {
  const name = SPECIES[sp].name, met = G.flags.evKestrel1;
  const lines = APEX_VISIT[sp] || ['A Wildling from the first age! I haven\'t seen one of those in years.'];
  await wait(20);
  const k = spawnNear('apexKestrel', { look: 'kestrel' }, [[0, -4], [4, 0], [-4, 0], [0, 4], [3, -1], [-3, -1]]);
  await emote(k); await approach(k);
  if (met) await say(`Kestrel: {P}! I thought I knew that hat. I was watching a wedge-tail over the ridge and heard the racket. Is that... a ${name}?`);
  else {
    await say(`???: Easy, easy. I heard that racket from all the way up on the ridge. Is that... a ${name}?`);
    await say('Kestrel: Name\'s Kestrel. Ace Ranger. I watch the birds out here, mostly. Nothing up there ever made a noise like that.');
  }
  for (const s of lines) await say('Kestrel: ' + s);
  if (met) await say('Kestrel: First the coast road, now this. I knew I had a feeling about you, {P}.');
  else {
    await say('Kestrel: You\'re a ranger, aren\'t you? Junior, by the look of that pack. And the name\'s right there on your badge. {P}.');
    await say('Kestrel: I\'ll remember that name. A ranger who can catch a giant\'s little one is worth keeping an eye on.');
    await say('Kestrel: I\'ve got birds to follow, but we\'ll meet again. Look after that one.');
  }
  G.flags.kestrelApex = true;
  await vanish('apexKestrel');
}

/* ---- Jarrah hears about it ---- */
const apexMine = () => { const s = G.apexSpawn; return s && s.caught ? s : null; };
// his third battle, where he first shows off his new mate
function jarrahMateLines() {
  const mate = SPECIES[jarrahMate()].name, s = apexMine();
  if (!s || s.jarrahTold) return [`Jarrah: And meet my new mate! A ${mate} I found ${jarrahMateFound()}. The old rangers reckon its kind grows into something huge.`];
  const mine = SPECIES[s.sp].name;
  return [`Jarrah: Oh, and Kestrel's been telling every ranger on the coast that you caught a ${mine}. One of the first-age giants!`,
    jarrahMate() === s.sp
      ? `Jarrah: Well, guess what? You're not the only one. Meet my new mate! A ${mate}, same as yours! I found it ${jarrahMateFound()}.`
      : `Jarrah: Well, guess what? You're not the only one. Meet my new mate! A ${mate} I found ${jarrahMateFound()}. The old rangers reckon it grows into something huge too.`];
}
// his fourth or last battle, if you caught yours after his third
function jarrahApexLines(lvl) {
  const s = apexMine(); if (!s || s.jarrahTold) return [];
  const mine = SPECIES[s.sp].name, his = SPECIES[evolvedFor(jarrahMate(), lvl)].name;
  return [`Jarrah: Hey, Kestrel told me you caught a ${mine}! A real first-age giant!`,
    `Jarrah: You're not the only one with one of those, you know. My ${his} comes from a first-age line too. Let's see whose giant is tougher!`];
}
function jarrahApexTold() { const s = apexMine(); if (s) s.jarrahTold = true; }
// the fourth battle is a town event (chapter2.js approachEvent): slip the lines in after his greeting
const _apexApproach = approachEvent;
approachEvent = async function (E) {
  if (E.trainer === 'rival4') {
    const extra = jarrahApexLines(36);
    const res = await _apexApproach(extra.length ? Object.assign({}, E, { before: [E.before[0], ...extra, ...E.before.slice(1)] }) : E);
    if (G.flags.rival4) jarrahApexTold();
    return res;
  }
  return _apexApproach(E);
};

