/* =========================================================
   THE THYLARION LEGEND (post-game finale)
   Crake believes the Thylakit line descends from the Thylarion, a
   legendary marsupial lion. He's wrong: its true kin are the wombats
   and koalas. The finale plays out in Ancient Gorge, north of the
   Red Centre Track.
   ========================================================= */
Object.assign(MOVES, {
  cleaverclaw: { name: 'Cleaver Claw', type: 'Brawl', pow: 100, acc: 90, pp: 10 },
  elderroar: { name: 'Elder Roar', type: 'Spirit', pow: 90, acc: 100, pp: 10 }
});
Object.assign(MOVE_INFO, {
  cleaverclaw: 'Rakes the foe with a huge hooked thumb claw, the mark of an ancient hunter.',
  elderroar: 'A roar from the first age of the Reach that shakes the ground itself.'
});
addSpecies([
  ['thylarion', { name: 'Thylarion', types: ['Spirit', 'Brawl'], base: { hp: 106, atk: 124, def: 96, spd: 98 }, art: ['thylarion', 0], catch: 3, xp: 320, mystic: '#9ae8ff', legendary: true,
    learn: L(1, 'stare', 1, 'jab', 1, 'burrowbash', 1, 'wraithwail', 50, 'rampage', 55, 'cleaverclaw', 60, 'elderroar', 66, 'monolith'),
    dex: 'A legendary pouched lion from the first age of the Reach. Despite its name, its true kin are wombats and koalas. The Thylakit is no relation at all.' }]
]);
/* A mythic guardian built on a marsupial lion's frame, caught mid-attack:
   crouched on all fours, one foreleg planted, the other swung high to rake
   down with its thumb claw, grown into a great crystal sickle. A snarling
   cougar face, glowing spots, a bone-gold halo and a star in its pouch mark
   it as something more than an animal. */
ART.thylarion = (p) => {
  const hd = '#a8442c', dk = '#6a2418', bl = '#d88a52', ru = '#ffe070', cr = '#bff4ff', ce = '#5ab8e0';
  const spot = (x, y, r) => { p.ci(x, y, r + 0.9, dk); p.ci(x, y, r, ru); };
  // halo behind the shoulders, with orbiting shards
  p.ring(36, 28, 12, 1.4, ru);
  for (const [x, y] of [[48, 19], [36, 15], [52, 31]]) p.gem(x, y, 2, '#ffb040');
  // tail raised high behind it
  p.ln([50, 40, 56, 35, 59, 27, 57, 20], 3.4, dk);
  // far hind leg
  p.e(50, 45, 5, 7, dk); p.ln([51, 50, 54, 56, 50, 60], 3.8, dk); p.r(45, 59, 7, 2, '#4a160e');
  // far foreleg, planted on the ground
  p.ln([31, 38, 29, 50, 28, 58], 4.2, dk);
  p.r(23, 58, 8, 3, '#4a160e'); p.p([23, 58, 20, 60, 23, 61], cr);
  // big-cat build: deep chest and heavy shoulders, a narrow waist, strong haunches
  p.e(39, 40, 9, 5.5, hd, 0.26);
  p.e(30, 37, 9, 8.5, hd);
  p.e(30, 31, 8.5, 6.5, hd);
  p.e(36, 45.5, 7, 2.2, bl, 0.2);
  // glowing pouch with a star inside
  p.e(37, 45.5, 3.4, 2, '#ffe8a0', 0.2); p.star(37, 45.5, 1.3, '#ffffff');
  // near hind leg, coiled to spring
  p.e(46, 44, 7, 8.5, hd); p.ln([47, 50, 51, 56, 46, 60], 4.2, hd); p.r(40, 59, 8, 2, dk);
  p.p([40, 59, 37, 61, 40, 61], cr);
  // glowing spots (rosettes) along the back and flank
  for (const [x, y, r] of [[29, 28, 1.3], [34, 31, 1.5], [38, 36, 1.3], [42, 38, 1.4], [47, 40, 1.5], [31, 41, 1.3], [26, 36, 1.1], [46, 47, 1.4], [50, 52, 1.1]]) spot(x, y, r);
  // shaggy dark ruff round the neck
  p.p([19, 27, 23, 23, 26, 26, 30, 25, 31, 30, 33, 33, 29, 37, 30, 41, 25, 40, 22, 43, 20, 38], dk);
  // head: a compact, snarling mountain-lion face, held low and forward
  const th = '#fffbe8', mo = '#3a0a08', cm = '#f0d0a0';
  p.e(21, 28, 2.2, 2.2, hd); p.e(21, 28.4, 1, 1, mo);
  p.e(24.5, 29.5, 2, 2, dk);
  p.b(18, 34, 6, 5.5, hd);
  p.e(11, 35.5, 4.5, 3, '#c8603a');
  p.e(9.5, 36.5, 2.6, 1.5, cm);
  // gaping mouth, tongue and lower jaw, laid out on whole pixels so the teeth stay crisp
  p.e(11, 44, 4.5, 1.6, '#b85030'); p.e(11, 44.3, 2.5, 1, cm);
  p.r(7, 38, 8, 5, mo); p.r(14, 39, 1, 3, mo);
  p.r(9, 41, 4, 1, '#c84a50');
  // upper teeth: a saw-edged row of points with a long front fang
  for (const x of [8, 9, 11, 12]) p.r(x, 38, 1, 1, th);
  for (const x of [9, 12]) p.r(x, 39, 1, 1, th);
  p.r(7, 38, 1, 3, th); p.r(13, 39, 1, 1, th);
  // lower teeth pointing up, with an upward fang
  for (const x of [9, 10, 12]) p.r(x, 42, 1, 1, th);
  p.r(10, 41, 1, 1, th);
  p.r(8, 40, 1, 3, th);
  // nose, snarl wrinkles, tear mark, whisker dots
  p.p([6, 33.5, 8.5, 33.5, 7.2, 35.5], '#2a0e08');
  p.ln([9, 32.5, 12, 31.8], 1, '#7a2a1a'); p.ln([10, 34, 13, 33.3], 1, '#7a2a1a');
  p.ln([14, 33.5, 12, 36], 1, mo);
  for (const [x, y] of [[8, 36], [10, 36], [9, 37]]) p.r(x, y, 1, 1, '#5a2010');
  // narrowed glowing eye under a heavy, angry brow
  p.glowEye(14.5, 32.5, 1.7, '#9af0ff');
  p.ln([20, 29.5, 12, 31.5], 1.8, dk);
  p.gem(18.5, 29.8, 1.2, cr);
  spot(21, 33, 0.9);
  // near foreleg swung high, raking down with the great crystal sickle claw
  p.ln([28, 31, 25, 19, 16, 12], 4.6, hd);
  p.ci(15, 12, 3.4, hd);
  spot(26, 24, 1.1);
  p.p([15, 9, 7, 8, 2, 13, 1, 22, 4, 16, 9, 13, 15, 14], ce);
  p.p([14, 10, 8, 9, 3, 13, 2, 19, 5, 15, 9, 12, 14, 13], cr);
  p.ln([7, 9, 3, 14], 1, '#ffffff');
  // the arc of the swipe
  p.ln([31, 8, 25, 4, 18, 4, 12, 6], 1, '#e8fbff');
  p.star(1, 26, 1.5, '#ffffff');
  // stars
  for (const [x, y] of [[44, 6], [61, 12], [60, 44]]) p.star(x, y, 1.8, '#ffffff');
};
TRAINERS.crake3 = { cls: 'Ex-Boss', name: 'Crake', look: 'boss', money: 250, leader: true, music: 'crake', items: ['super', 'super'],
  // his last stand: six, all fully grown, with a snared giant (Scoriath) and Funnelord, his pseudo-legendary, in front
  team: [['stingulus', 50], ['gibberfang', 51], ['nightgnash', 51], ['moonhowl', 52], ['scoriath', 52], ['funnelord', 54, ['deathbite', 'burrowbash', 'coilstrike', 'websnare']]],
  win: 'Crake: No... not now... not when I\'m this close!' };

// Crake is already at the mouth of the den with his two caged Thylakits, shouting into the dark, when you walk up the gorge
const GORGE_CAST = [
  { id: 'crakeG', x: 11, y: 7, dir: 'up', look: 'boss' },
  { id: 'kitA', x: 9, y: 7, dir: 'up', mon: 'thylakit', still: true, caged: true, text: ['A Thylakit cowers in a snare cage.'] },
  { id: 'kitB', x: 13, y: 7, dir: 'up', mon: 'thylakit', still: true, caged: true, text: ['A Thylakit cowers in a snare cage.'] }
];
MAPS.gorge = {
  name: 'Ancient Gorge', music: 'desert', theme: 'dry', bg: 'mine', border: 'R',
  rows: [
    'RRRRRRRRRRRRRRRRRRRRRR', 'RRRRRRRRR....RRRRRRRRR', 'RRRRRRRo......oRRRRRRR', 'RRRRRR..........RRRRRR',
    'RRRRR....o..o....RRRRR', 'RRRR..............RRRR', 'RRR...S........S...RRR', 'RRR................RRR',
    'RRR..oo...==...oo..RRR', 'RRRR......==......RRRR', 'RRRRR.....==.....RRRRR', 'RRRRRR....==....RRRRRR',
    'RRRRRRR...==...RRRRRRR', 'RRRRRRRR..==..RRRRRRRR', 'RRRRRRRRR.==.RRRRRRRRR', 'RRRRRRRRR.==.RRRRRRRRR',
    'RRRRRRRRR.==.RRRRRRRRR', 'RRRRRRRRRR==RRRRRRRRRR'
  ],
  warps: [{ x: 10, y: 17, to: 'route10', tx: 19, ty: 3, dir: 'left' }, { x: 11, y: 17, to: 'route10', tx: 19, ty: 3, dir: 'left' }],
  signs: {
    '6,6': 'Ancient rock art: a great pouched lion with a hooked thumb claw.\nBeside it walk a giant wombat and a koala. Its family.',
    '15,6': 'Ancient rock art: striped hunters running in a pack.\nThey are painted far from the lion, on another branch of the tree.'
  },
  npcs: [
    { id: 'thylarion', x: 11, y: 2, dir: 'down', mon: 'thylarion', cond: () => G.flags.gorgeCrake && !G.flags.thylarion, talk: () => thylarionTalk() },
    { id: 'gorgeranger', x: 12, y: 15, dir: 'left', look: 'ranger', cond: () => G.flags.thylarion,
      text: ['Ranger: The rangers are making Ancient Gorge a protected sanctuary, thanks to you. No snares will ever come here again.'] },
    ...GORGE_CAST.map(n => Object.assign({ cond: () => !G.flags.gorgeCrake }, n, n.text ? {} : { talk: () => gorgeEvent() }))
  ],
  triggers: [{ x: 6, y: 11, w: 10, h: 1, cond: () => !G.flags.gorgeCrake, run: () => gorgeEvent() }]
};

/* Retired Wildlings: the mallee fowl, fairy-wren, lorikeet, budgie, willie wagtail,
   bowerbird, curlew, potoroo, rock wallaby and huntsman lines were removed, and
   Cavernlume was folded into the firefly line. Old saves swap each one for a
   Wildling of the same stage, keeping its level, moves and nickname. */
const RETIRED = {
  // the leafy seadragon became a pseudo-legendary line (seadragon.js)
  seadrift: 'driftlet', seadryad: 'frondrake',
  // batch 1 roster overhaul: small-marsupial lines cut, spiders merged
  nectip: 'larvel', honeyglow: 'azurelle', snufflo: 'numbling', delvicoot: 'stripestral', hopplet: 'bilbit', sunhopper: 'lunabil',
  possip: 'sugaspark', lumitail: 'voltglider', canopeep: 'coilet', arborroo: 'tapestrix', wetwhisk: 'flipup', tidewhisker: 'tidemane',
  rosekin: 'kindlet', crimsoar: 'firebrand',
  quollet: 'tazzle', quollstar: 'devilash', weblurk: 'redbit',
  // fourth roster update: spare Reef lines cut for new Spirit and Frost Wildlings
  codling: 'floelet', murraydon: 'bergalith', mudgill: 'floelet', paleofin: 'bergalith',
  wadelet: 'peglet', stiltlance: 'hoistergeist', halberdill: 'hoistergeist',
  hammerpup: 'dropcub', malleshark: 'dreadrop', yabblet: 'mindle', crayvalier: 'minmirage',
  sawling: 'gumshade', serratide: 'wraithgum', clamlet: 'auralet', nacrevault: 'australis',
  lorilet: 'wedgling', prismakeet: 'aquilarch',
  tittawee: 'wedgling', cobaltail: 'wedgetalon', sapphirix: 'aquilarch',
  trinkit: 'cassowlet', bowermage: 'cassowrath',
  budgling: 'wedgling', flockstorm: 'aquilarch',
  wagglet: 'wedgling', scrapwing: 'aquilarch',
  wailet: 'peglet', banshrill: 'hoistergeist',
  malleep: 'cassowlet', kilnfowl: 'cassowrath',
  // second roster update: potoroo, rock wallaby and huntsman cut; glow-worm merged into the firefly line
  trufflet: 'rangling', potorune: 'crescentail',
  rockaby: 'rangling', cragaroo: 'crescentail',
  skitterling: 'redbit', octerror: 'redfang',
  cavernlume: 'lumiflare',
  // third roster update: four Sky bird lines made way for Wildlings born from Aussie things
  galahoo: 'vanelet', galaxah: 'millstorm', lyrelet: 'mindle', lyrequill: 'minmirage',
  brolette: 'icelid', danzaria: 'coolabox', sootatoo: 'billet', pyratoo: 'billyblaze',
  // the icy pole line cut; the Min Min lights became Spirit/Frost and take their place
  icypip: 'mindle', frostpole: 'minmirage',
  // three Venom/Reef lines cut (too many of them) to make room for Apex, Volt and Blaze lines
  spinestar: 'cuttlet', thornacle: 'chromacuttle', kraitlet: 'jellbox', tidelash: 'stingulus', nudiling: 'ringling', opaluster: 'octavenom',
  // the hoop snake was the Blaze line for a day (local builds only) before the ash quoll took its place
  hoopling: 'ashkit', ouroblaze: 'cinderquoll'
};
(function migrateRetired() {
  const load0 = loadSave;
  loadSave = function () {
    const g = load0();
    if (!g) return g;
    const fix = m => {
      if (!m || !RETIRED[m.sp]) return;
      m.sp = RETIRED[m.sp];
      g.seen[m.sp] = g.caught[m.sp] = true;
      m.hp = Math.min(m.hp, maxHP(m));
    };
    (g.party || []).forEach(fix); (g.box || []).forEach(fix);
    for (const k in RETIRED) { delete g.seen[k]; delete g.caught[k]; }
    return g;
  };
})();

// a side trail off the east edge of the Red Centre Track leads into the gorge
(function linkGorge() {
  const R = MAPS.route10;
  R.rows[3] = R.rows[3].slice(0, 20) + '..';
  R.warps.push({ x: 21, y: 3, to: 'gorge', tx: 11, ty: 16, dir: 'up' });
  R.signs['18,2'] = 'EAST: ANCIENT GORGE\nTrail closed to the public.';
  R.rows[2] = R.rows[2].slice(0, 18) + 'S' + R.rows[2].slice(19);
  R.npcs.push({ id: 'r10gorge', x: 19, y: 4, dir: 'up', look: 'ranger', text: () => G.flags.thylarion
    ? ['Ranger: Ancient Gorge is a sanctuary now. They say the Thylarion still watches over it.']
    : G.flags.gorgeCrake
      ? ['Ranger: Something huge is waiting in Ancient Gorge. I can hear it breathing from here.']
      : ['Ranger: Crake tore past here an hour ago and ran east into Ancient Gorge! Be careful, Grand Ranger!'] });
})();

function clearGorgeCast() { for (const id of ['crakeG', 'kitA', 'kitB', 'duskG']) World.removeEnt(id); }

async function gorgeEvent() {
  const p = World.player;
  // a few rows up from the trigger, so Crake and the cages are on screen when he starts shouting (GORGE_CAST)
  const c = staged(GORGE_CAST, 'crakeG');
  staged(GORGE_CAST, 'kitA'); staged(GORGE_CAST, 'kitB');
  Sound.play('boss');
  await wait(20);
  await say('Crake: Come out! I know you\'re in there! I kept a few of your little descendants back from the docks. Can\'t you hear them crying?');
  cry('thylakit'); await wait(30);
  await say('The caged Thylakits whimper and press themselves flat against the bars.');
  await emote(c); faceTo(c, p);
  await say('Crake: YOU. Of course it\'s you.');
  let g = 10;
  while (Math.abs(c.x - p.x) + Math.abs(c.y - p.y) > 1 && g--) {
    const d = c.y < p.y - 1 ? 'down' : c.x !== p.x ? (p.x > c.x ? 'right' : 'left') : (p.y > c.y ? 'down' : 'up');
    if (!await moveEnt(c, d)) break;
  }
  faceTo(c, p); faceTo(p, c);
  const dk = World.addEnt({ id: 'duskG', x: 11, y: 16, dir: 'up', look: 'admin' });
  await say('???: Give it up, Crake.');
  await walkTo(dk, p.x + (p.x >= 11 ? -1 : 1), p.y, 2);
  faceTo(dk, c); faceTo(p, dk);
  await say('Dusk: Look at the rock art on these walls. The Thylarion walks with wombats and koalas. Those are its kin.');
  await say('Dusk: The striped hunters are painted on the far side of the gorge. The Thylakit isn\'t its descendant. Their names only sound alike because both carry pouches.');
  await say('Dusk: You\'ve spent years snaring the wrong Wildlings, Crake. It\'s over.');
  faceTo(p, c);
  await say('Crake: LIES! Ranger lies! The stripes led me HERE, didn\'t they?');
  await say('Crake: I\'ll deal with you first, kid. Then I\'ll drag that lion out of its den myself!');
  const res = await startBattle({ trainer: 'crake3' });
  if (res !== 'win') { clearGorgeCast(); return; }
  G.trainers.crake3 = true;
  await say('Crake: No... NO! Fine. If the Thylakits won\'t call it out... I\'ll WAKE it!');
  c.dir = 'up';
  await say('Crake hurls a snare bomb deep into the den!');
  Game.shake = 30; sfx('super'); await wait(40);
  World.addEnt({ id: 'thylarion', x: 11, y: 2, dir: 'down', mon: 'thylarion', talk: () => thylarionTalk() });
  cry('thylarion'); Game.shake = 40; await wait(50);
  await say('A colossal shape rises from the dark. Amber eyes. A thumb claw like a sickle.');
  await say('Crake: There it is... the THYLARION! Go, snare net!');
  sfx('hit'); Game.shake = 20; await wait(20);
  cry('thylarion'); await wait(30);
  await say('The Thylarion tears through Crake\'s snare like wet paper!');
  await say('Far away, three answering cries roll across the Reach: rain over the Lagoon, a hot wind off the salt, a crackle of fire from Ashen Heart.');
  await say('Crake: Wh-why won\'t it obey?! I gave up everything for this!');
  await say('Dusk: Because it was never yours to take.');
  await say('The Thylarion bares its fangs. Crake turns and runs, straight into the rangers waiting at the gorge mouth!');
  await fadeOut(16); World.removeEnt('crakeG'); await fadeIn(16);
  await say('Dusk: I\'ll get these Thylakits out of their cages.');
  await fadeOut(12); World.removeEnt('kitA'); await fadeIn(12);
  await say('The freed Thylakits bolt off into the red dust... except one, which trots straight back to you.');
  const kb = World.ent('kitB'); if (kb) kb.caged = false;
  if (kb) await approach(kb);
  await say('The Thylakit sniffs your hand and wags its stiff striped tail.');
  const takeKit = await ask('Take the Thylakit with you?') === 0;
  World.removeEnt('kitB');
  if (takeKit) {
    const where = giveMon(makeMon('thylakit', 42));
    await Sound.jingle('j_item');
    await say(where === 'party' ? 'The Thylakit joined your team!' : 'Your party is full, so the Thylakit was sent to the Sanctuary.');
    if (where !== 'party') await sanctuaryHint(say);
  } else await say('The Thylakit gives a happy yip and runs off after the others.');
  faceTo(dk, p); faceTo(p, dk);
  await say('Dusk: The old rangers\' tellings say the Three keep the seasons turning, and under the seasons sleeps the first age. When Crake chained them on Divide Peak, he rang the bell that woke it.');
  await say('Dusk: See that? The Thylarion is watching you. Not Crake. You.');
  await say('Dusk: I think it wants to see what you\'re made of. Go on, Grand Ranger. I\'ll tell Banksia what happened here.');
  await fadeOut(12); World.removeEnt('duskG'); await fadeIn(12);
  G.flags.gorgeCrake = true;
  Sound.play(MAPS.gorge.music);
  await say('The Thylarion waits silently at the mouth of its den.');
}

async function thylarionTalk() {
  await say('The Thylarion\'s amber eyes burn like coals. It lowers its great head and lets out an ancient roar!');
  cry('thylarion'); Game.shake = 20; await wait(30);
  const res = await startBattle({ wild: makeMon('thylarion', 55), music: 'thylarion' });
  if (res === 'caught') {
    G.flags.thylarion = true;
    World.removeEnt('thylarion');
    await wait(20);
    sfx('radio'); await wait(40);
    await say('Bzzt... Your Field Radio crackles to life!');
    await say('Banksia: {P}! Dusk told me everything. And you BONDED with the Thylarion? I can hardly believe it!');
    await say('Banksia: I finished going through the old records. Its real family are the pouched grazers, like Wombit and Koalip. It\'s named for its pouch, same as the Thylakit. That\'s all they share.');
    await say('Banksia: Crake chased the wrong family tree for years. Every Thylakit he snared is free now, and he\'s behind bars for good.');
    await say('Banksia: And the old rangers\' tellings finally make sense. The Three keep the seasons. The Thylarion is the first age, from before there were seasons at all. And now it walks with you.');
    await say('Banksia: Look after that Thylarion, Legend Ranger. It chose you.');
    // a Chapter 3 milestone; it's the end of the game only if you're already the Champion
    const last = !!G.flags.champion;
    await fadeOut(40);
    const prev = Game.scene;
    Game.scene = EndScene; EndScene.t = 0; EndScene.chapter = 3; EndScene.last = last; Sound.play('ending');
    await fadeIn(40);
    await waitPress();
    await fadeOut(30);
    Game.scene = prev; Sound.play(MAPS[World.id].music);
    await fadeIn(30);
    if (last) await say('Thanks for playing Wildbound! Keep exploring the Southern Reach and fill your Field Journal.');
    else await say('One journey is left: take the Alpine Way west of Harbour Heights up into the Snowy Mountains. The Ranger Council waits on Ranger\'s Summit. Beat them all to become Champion!');
  } else if (res === 'win') {
    await say('The Thylarion staggers back into the shadows of its den... but you can still feel its eyes on you. It is waiting for you to try again.');
  } else if (res === 'run') {
    await say('The Thylarion watches you from the mouth of its den.');
  }
}

