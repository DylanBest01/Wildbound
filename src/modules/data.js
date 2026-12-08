'use strict';
/* =========================================================
   WILDBOUND — data.js
   Types, moves, species, items, trainers.
   ========================================================= */
const TYPES = ['Plain', 'Bush', 'Blaze', 'Reef', 'Sky', 'Earth', 'Volt', 'Venom', 'Brawl', 'Spirit', 'Frost', 'Apex'];
const TYPE_COL = {
  Plain: '#a8a090', Bush: '#5fae4a', Blaze: '#e86a30', Reef: '#3a8ee0', Sky: '#7ab4e8',
  Earth: '#c0864a', Volt: '#e8c020', Venom: '#9a58c0', Brawl: '#c8483a',
  Spirit: '#3aa898', Frost: '#78d0ec', Apex: '#5a48c8'
};
// attacking type -> defending type -> multiplier (unlisted = 1)
// Spirit: the legends. Plain moves pass straight through them; lightning and other spirits hurt.
// Frost: the alpine high country. Melts to Blaze, cracks under Earth and Brawl.
// Apex: the giants of the first age (the megafauna; apex.js). Fire, water, scrub and lightning barely
//   scratch them; only their own kind and the cold of the ice age bring them down, and the ice shrugs them off.
const CHART = {
  Plain: { Spirit: 0 },
  Bush: { Reef: 2, Earth: 2, Blaze: 0.5, Bush: 0.5, Sky: 0.5, Venom: 0.5, Apex: 0.5 },
  Blaze: { Bush: 2, Frost: 2, Reef: 0.5, Blaze: 0.5, Earth: 0.5, Apex: 0.5 },
  Reef: { Blaze: 2, Earth: 2, Reef: 0.5, Bush: 0.5, Apex: 0.5 },
  Sky: { Bush: 2, Brawl: 2, Volt: 0.5, Earth: 0.5 },
  Earth: { Blaze: 2, Volt: 2, Venom: 2, Frost: 2, Bush: 0.5, Sky: 0.5 },
  Volt: { Reef: 2, Sky: 2, Spirit: 2, Volt: 0.5, Bush: 0.5, Earth: 0, Apex: 0.5 },
  Venom: { Bush: 2, Venom: 0.5, Earth: 0.5, Spirit: 0.5 },
  Brawl: { Plain: 2, Earth: 2, Frost: 2, Sky: 0.5, Venom: 0.5, Spirit: 0.5 },
  Spirit: { Spirit: 2, Brawl: 2, Plain: 0.5, Volt: 0.5 },
  Frost: { Bush: 2, Sky: 2, Earth: 2, Apex: 2, Blaze: 0.5, Reef: 0.5, Frost: 0.5 },
  Apex: { Apex: 2, Frost: 0.5 }
};
function typeEff(atk, defTypes) { let m = 1; for (const d of defTypes) { const v = CHART[atk][d]; if (v !== undefined) m *= v; } return m; }

/* pow 0 = status move. eff: {stat,n,self} or {status}. sec: secondary effect with chance p. fx: 'proj' for ranged */
const MOVES = {
  bump: { name: 'Bump', type: 'Plain', pow: 40, acc: 100, pp: 35 },
  swipe: { name: 'Swipe', type: 'Plain', pow: 40, acc: 100, pp: 35 },
  quickhop: { name: 'Quick Hop', type: 'Plain', pow: 40, acc: 100, pp: 30, prio: 1 },
  bowlover: { name: 'Bowl Over', type: 'Plain', pow: 75, acc: 90, pp: 15 },
  grin: { name: 'Grin', type: 'Plain', pow: 0, acc: 100, pp: 40, eff: { stat: 'atk', n: -1 }, desc: 'Lowers the foe\'s Attack.' },
  stare: { name: 'Stare Down', type: 'Plain', pow: 0, acc: 100, pp: 30, eff: { stat: 'def', n: -1 }, desc: 'Lowers the foe\'s Defence.' },
  hunker: { name: 'Hunker', type: 'Plain', pow: 0, acc: 0, pp: 30, eff: { stat: 'def', n: 1, self: true }, desc: 'Raises the user\'s Defence.' },
  cackle: { name: 'Cackle', type: 'Plain', pow: 0, acc: 100, pp: 30, eff: { stat: 'atk', n: -1 }, desc: 'Lowers the foe\'s Attack.' },
  leafflick: { name: 'Leaf Flick', type: 'Bush', pow: 40, acc: 100, pp: 25, fx: 'proj' },
  gumleaf: { name: 'Gum Leaf', type: 'Bush', pow: 60, acc: 95, pp: 20, fx: 'proj' },
  sapdrain: { name: 'Sap Drain', type: 'Bush', pow: 45, acc: 100, pp: 15, drain: true },
  barkbash: { name: 'Bark Bash', type: 'Bush', pow: 75, acc: 95, pp: 15 },
  gumhaze: { name: 'Gum Haze', type: 'Bush', pow: 0, acc: 100, pp: 20, eff: { stat: 'acc', n: -1 }, desc: 'Lowers the foe\'s accuracy.' },
  embersp: { name: 'Ember Spit', type: 'Blaze', pow: 40, acc: 100, pp: 25, fx: 'proj', sec: { status: 'brn', p: 0.1 } },
  frillflare: { name: 'Frill Flare', type: 'Blaze', pow: 60, acc: 100, pp: 20, fx: 'proj', sec: { status: 'brn', p: 0.1 } },
  cinderrush: { name: 'Cinder Rush', type: 'Blaze', pow: 75, acc: 95, pp: 15, sec: { status: 'brn', p: 0.1 } },
  frillflash: { name: 'Frill Flash', type: 'Blaze', pow: 0, acc: 100, pp: 30, eff: { stat: 'atk', n: -1 }, desc: 'Lowers the foe\'s Attack.' },
  bubblejet: { name: 'Bubble Jet', type: 'Reef', pow: 40, acc: 100, pp: 30, fx: 'proj' },
  billsplash: { name: 'Bill Splash', type: 'Reef', pow: 60, acc: 100, pp: 20 },
  riptide: { name: 'Riptide', type: 'Reef', pow: 80, acc: 90, pp: 10, fx: 'proj' },
  divespur: { name: 'Dive Spur', type: 'Venom', pow: 60, acc: 100, pp: 15, sec: { status: 'psn', p: 0.2 } },
  peck: { name: 'Peck', type: 'Sky', pow: 35, acc: 100, pp: 35 },
  winggust: { name: 'Wing Gust', type: 'Sky', pow: 40, acc: 100, pp: 35, fx: 'proj' },
  swoop: { name: 'Swoop', type: 'Sky', pow: 60, acc: 100, pp: 20 },
  divebomb: { name: 'Dive Bomb', type: 'Sky', pow: 80, acc: 90, pp: 15 },
  fluff: { name: 'Fluff Up', type: 'Sky', pow: 0, acc: 0, pp: 30, eff: { stat: 'def', n: 1, self: true }, desc: 'Raises the user\'s Defence.' },
  digclaw: { name: 'Dig Claw', type: 'Earth', pow: 45, acc: 100, pp: 25 },
  mudsplash: { name: 'Mud Splash', type: 'Earth', pow: 25, acc: 100, pp: 15, fx: 'proj', sec: { stat: 'acc', n: -1, p: 1 } },
  quillspray: { name: 'Quill Spray', type: 'Earth', pow: 60, acc: 95, pp: 20, fx: 'proj' },
  burrowbash: { name: 'Burrow Bash', type: 'Earth', pow: 80, acc: 90, pp: 10 },
  zap: { name: 'Zap', type: 'Volt', pow: 40, acc: 100, pp: 30, fx: 'proj', sec: { status: 'par', p: 0.1 } },
  staticsnap: { name: 'Static Snap', type: 'Volt', pow: 0, acc: 90, pp: 20, eff: { status: 'par' }, desc: 'Paralyses the foe.' },
  glidespark: { name: 'Glide Spark', type: 'Volt', pow: 65, acc: 100, pp: 15, sec: { status: 'par', p: 0.2 } },
  venomnip: { name: 'Venom Nip', type: 'Venom', pow: 30, acc: 100, pp: 35, sec: { status: 'psn', p: 0.3 } },
  fangjab: { name: 'Fang Jab', type: 'Venom', pow: 60, acc: 100, pp: 20, sec: { status: 'psn', p: 0.2 } },
  toxicooze: { name: 'Toxic Ooze', type: 'Venom', pow: 55, acc: 100, pp: 20, fx: 'proj', sec: { status: 'psn', p: 0.3 } },
  websnare: { name: 'Web Snare', type: 'Venom', pow: 0, acc: 95, pp: 30, eff: { stat: 'spd', n: -2 }, desc: 'Sharply lowers the foe\'s Speed.' },
  jab: { name: 'Jab', type: 'Brawl', pow: 40, acc: 100, pp: 30 },
  tailkick: { name: 'Tail Kick', type: 'Brawl', pow: 60, acc: 95, pp: 20 },
  onetwo: { name: 'One-Two', type: 'Brawl', pow: 80, acc: 90, pp: 15 },
  flex: { name: 'Flex', type: 'Brawl', pow: 0, acc: 0, pp: 30, eff: { stat: 'atk', n: 1, self: true }, desc: 'Raises the user\'s Attack.' },
  finslap: { name: 'Fin Slap', type: 'Reef', pow: 55, acc: 100, pp: 20 },
  kingtide: { name: 'King Tide', type: 'Reef', pow: 90, acc: 85, pp: 10, fx: 'proj' },
  sandblast: { name: 'Sand Blast', type: 'Earth', pow: 55, acc: 100, pp: 20, fx: 'proj', sec: { stat: 'acc', n: -1, p: 0.2 } },
  spikeroll: { name: 'Spike Roll', type: 'Earth', pow: 70, acc: 95, pp: 15 },
  heathaze: { name: 'Heat Haze', type: 'Blaze', pow: 0, acc: 100, pp: 20, eff: { stat: 'acc', n: -1 }, desc: 'Lowers the foe\'s accuracy.' },
  moonbeam: { name: 'Moonbeam', type: 'Plain', pow: 75, acc: 100, pp: 15, fx: 'proj' },
  starpunch: { name: 'Star Punch', type: 'Brawl', pow: 90, acc: 90, pp: 10 },
  monolith: { name: 'Monolith', type: 'Earth', pow: 95, acc: 85, pp: 10 },
  thrash: { name: 'Thrash About', type: 'Plain', pow: 40, acc: 0, pp: 1, recoil: true }
};
/* what each attacking move looks like; effects are added automatically from the move data */
const MOVE_INFO = {
  bump: 'Barrels into the foe.', swipe: 'Rakes the foe with sharp claws.', quickhop: 'A lightning-fast hop.',
  bowlover: 'Bowls the foe over with its full weight.', leafflick: 'Flicks razor-edged leaves at the foe.',
  gumleaf: 'Hurls a spinning gum leaf.', sapdrain: 'Drains the foe with sticky sap.', barkbash: 'Slams the foe with bark-hard limbs.',
  embersp: 'Spits a glob of glowing embers.', frillflare: 'Flares its frill to blast out flames.', cinderrush: 'Charges in wreathed in cinders.',
  bubblejet: 'Fires a stream of bubbles.', billsplash: 'Smacks the foe with a soaking-wet bill.', riptide: 'Drags the foe under with a rushing current.',
  divespur: 'Stabs with a venomous ankle spur.', peck: 'Jabs with a sharp beak.', winggust: 'Whips up a gust of wind.',
  swoop: 'Swoops down from above.', divebomb: 'Plummets onto the foe from high in the sky.', digclaw: 'Rips at the foe with digging claws.',
  mudsplash: 'Splashes mud in the foe\'s eyes.', quillspray: 'Fires a volley of sharp quills.', burrowbash: 'Bursts up from underground.',
  zap: 'A sharp jolt of static.', glidespark: 'Glides into the foe crackling with electricity.', venomnip: 'A small but poisonous bite.',
  fangjab: 'Strikes with venom-dripping fangs.', toxicooze: 'Sprays the foe with toxic ooze.', jab: 'A quick, straight punch.',
  tailkick: 'Balances on its tail to kick with both feet.', onetwo: 'A rapid left-right punch combo.', finslap: 'Slaps the foe with a stiff flipper.',
  kingtide: 'Summons a huge surge of seawater.', sandblast: 'Blasts the foe with stinging red sand.', spikeroll: 'Rolls into the foe as a ball of spikes.',
  moonbeam: 'Fires a beam of pale moonlight.', starpunch: 'A punch blazing with starlight.', monolith: 'Drops the weight of an ancient stone on the foe.',
  thrash: 'Flails wildly when it is too worn out for any of its moves. Hurts the user too.'
};
const EFFECT_STAT = { atk: 'Attack', def: 'Defence', spd: 'Speed', acc: 'accuracy' };
const EFFECT_STATUS = { psn: 'poison', brn: 'burn', par: 'paralyse', slp: 'lull to sleep' };
function moveDesc(id) {
  const mv = MOVES[id];
  if (!mv.pow) return mv.desc || '';
  const bits = [MOVE_INFO[id] || 'An attack.'];
  if (mv.prio) bits.push('Always strikes first.');
  if (mv.rang) bits.push('It comes back to hit again at the end of the next turn.');
  if (mv.drain) bits.push('Heals the user by half the damage dealt.');
  if (mv.recoil) bits.push('The user is hurt by recoil.');
  if (mv.allin) bits.push('Spends ALL of the user\'s Grit. The more it spends, the harder it hits.');
  if (mv.sap) bits.push('Saps 10% of the foe\'s Grit.');
  if (mv.sec) {
    const p = Math.round(mv.sec.p * 100);
    if (mv.sec.status) bits.push(`${p}% chance to ${EFFECT_STATUS[mv.sec.status]} the foe.`);
    else bits.push(p >= 100 ? `Also lowers the foe's ${EFFECT_STAT[mv.sec.stat]}.` : `${p}% chance to lower the foe's ${EFFECT_STAT[mv.sec.stat]}.`);
  }
  return bits.join(' ');
}

/* base: hp atk def spd. art: [drawing fn, stage]. evo: [level, into] */
const SPECIES = {
  koalip: { name: 'Koalip', types: ['Bush'], base: { hp: 48, atk: 48, def: 54, spd: 38 }, evo: [16, 'gumbark'], art: ['koala', 0], catch: 45, xp: 64,
    learn: [[1, 'swipe'], [1, 'grin'], [7, 'leafflick'], [11, 'gumhaze'], [14, 'sapdrain'], [19, 'gumleaf'], [25, 'barkbash']],
    dex: 'Sleeps up to twenty hours a day in the gum trees. The leaf it hugs is its favourite snack and its best friend.' },
  gumbark: { name: 'Gumbark', types: ['Bush'], base: { hp: 62, atk: 64, def: 72, spd: 50 }, evo: [32, 'eucalorn'], art: ['koala', 1], catch: 45, xp: 142,
    learn: [[1, 'swipe'], [1, 'grin'], [7, 'leafflick'], [11, 'gumhaze'], [14, 'sapdrain'], [19, 'gumleaf'], [25, 'barkbash']],
    dex: 'Grows tough bark on its back as it ages. It can doze straight through a thunderstorm without waking.' },
  eucalorn: { name: 'Eucalorn', types: ['Bush', 'Earth'], base: { hp: 82, atk: 88, def: 96, spd: 64 }, art: ['koala', 2], catch: 45, xp: 236,
    learn: [[1, 'swipe'], [1, 'grin'], [7, 'leafflick'], [11, 'gumhaze'], [14, 'sapdrain'], [19, 'gumleaf'], [25, 'barkbash'], [32, 'burrowbash']],
    dex: 'A guardian of the old gum forests. Gum-tree antlers crown its head, and the blue haze of eucalyptus oil around it calms every Wildling for miles.' },
  frillit: { name: 'Frillit', types: ['Blaze'], base: { hp: 40, atk: 54, def: 42, spd: 62 }, evo: [16, 'cindrill'], art: ['frill', 0], catch: 45, xp: 62,
    learn: [[1, 'swipe'], [1, 'frillflash'], [7, 'embersp'], [10, 'quickhop'], [14, 'frillflare'], [20, 'digclaw'], [26, 'cinderrush']],
    dex: 'Sprints on its hind legs when startled. It flicks open its little frill to scare off much bigger foes.' },
  cindrill: { name: 'Cindrill', types: ['Blaze'], base: { hp: 56, atk: 70, def: 56, spd: 82 }, evo: [34, 'pyrofrill'], art: ['frill', 1], catch: 45, xp: 142,
    learn: [[1, 'swipe'], [1, 'frillflash'], [7, 'embersp'], [10, 'quickhop'], [14, 'frillflare'], [20, 'digclaw'], [26, 'cinderrush']],
    dex: 'When it flares its frill, embers spill from the edges. It basks on hot red rock to recharge.' },
  pyrofrill: { name: 'Pyrofrill', types: ['Blaze', 'Brawl'], base: { hp: 76, atk: 96, def: 74, spd: 100 }, art: ['frill', 2], catch: 45, xp: 240,
    learn: [[1, 'swipe'], [1, 'frillflash'], [7, 'embersp'], [10, 'quickhop'], [14, 'frillflare'], [20, 'digclaw'], [26, 'cinderrush'], [34, 'onetwo']],
    dex: 'Its blazing frill can be seen across the plains at dusk. It never backs down from a challenge.' },
  platypup: { name: 'Platypup', types: ['Reef'], base: { hp: 46, atk: 50, def: 50, spd: 44 }, evo: [16, 'plashbill'], art: ['platy', 0], catch: 45, xp: 63,
    learn: [[1, 'bump'], [1, 'stare'], [7, 'bubblejet'], [10, 'mudsplash'], [14, 'billsplash'], [19, 'divespur'], [26, 'riptide']],
    dex: 'Hunts along creek beds with its eyes shut, sensing prey through its sensitive bill.' },
  plashbill: { name: 'Plashbill', types: ['Reef'], base: { hp: 62, atk: 66, def: 66, spd: 60 }, evo: [32, 'torrentypus'], art: ['platy', 1], catch: 45, xp: 142,
    learn: [[1, 'bump'], [1, 'stare'], [7, 'bubblejet'], [10, 'mudsplash'], [14, 'billsplash'], [19, 'divespur'], [26, 'riptide']],
    dex: 'A crest of water rides along its back. It can hold its breath for a whole hour.' },
  torrentypus: { name: 'Torrentypus', types: ['Reef', 'Venom'], base: { hp: 82, atk: 88, def: 86, spd: 78 }, art: ['platy', 2], catch: 45, xp: 238,
    learn: [[1, 'bump'], [1, 'stare'], [7, 'bubblejet'], [10, 'mudsplash'], [14, 'billsplash'], [19, 'divespur'], [26, 'riptide']],
    dex: 'A river knight that senses the tiny sparks of living things through its glowing bill. Its hind spurs drip a fierce venom, and whole rivers follow its command.' },
  quokkit: { name: 'Quokkit', types: ['Plain'], base: { hp: 40, atk: 42, def: 38, spd: 52 }, evo: [18, 'grinokka'], art: ['quokka', 0], catch: 220, xp: 50,
    learn: [[1, 'bump'], [1, 'grin'], [6, 'quickhop'], [11, 'stare'], [17, 'bowlover']],
    dex: 'Always seems to be smiling. Travellers who spot one are said to have a lucky day ahead.' },
  grinokka: { name: 'Grinokka', types: ['Plain'], base: { hp: 66, atk: 70, def: 60, spd: 80 }, art: ['quokka', 1], catch: 90, xp: 140,
    learn: [[1, 'bump'], [1, 'grin'], [6, 'quickhop'], [11, 'stare'], [17, 'bowlover']],
    dex: 'Its grin is so infectious that grumpy foes forget why they were fighting in the first place.' },
  swooplet: { name: 'Swooplet', types: ['Sky', 'Plain'], base: { hp: 38, atk: 46, def: 36, spd: 58 }, evo: [16, 'magswoop'], art: ['magpie', 0], catch: 190, xp: 54,
    learn: [[1, 'peck'], [1, 'stare'], [5, 'winggust'], [9, 'quickhop'], [13, 'swoop'], [18, 'fluff'], [24, 'divebomb']],
    dex: 'Fiercely protective of its nest. It practises swooping on anything that wanders a bit too close.' },
  magswoop: { name: 'Magswoop', types: ['Sky', 'Plain'], base: { hp: 60, atk: 74, def: 56, spd: 88 }, art: ['magpie', 1], catch: 80, xp: 150,
    learn: [[1, 'peck'], [1, 'stare'], [5, 'winggust'], [9, 'quickhop'], [13, 'swoop'], [18, 'fluff'], [24, 'divebomb']],
    dex: 'Dives at intruders every spring with uncanny accuracy. Wise bushwalkers always wear a hat.' },
  kookit: { name: 'Kookit', types: ['Sky'], base: { hp: 42, atk: 48, def: 40, spd: 50 }, evo: [18, 'cackaburra'], art: ['kooka', 0], catch: 180, xp: 56,
    learn: [[1, 'peck'], [1, 'cackle'], [6, 'winggust'], [10, 'quickhop'], [15, 'swoop'], [22, 'divebomb']],
    dex: 'Its call sounds just like laughter. A whole family chuckling at dawn wakes up the entire bush.' },
  cackaburra: { name: 'Cackaburra', types: ['Sky'], base: { hp: 66, atk: 80, def: 62, spd: 72 }, art: ['kooka', 1], catch: 75, xp: 152,
    learn: [[1, 'peck'], [1, 'cackle'], [6, 'winggust'], [10, 'quickhop'], [15, 'swoop'], [22, 'divebomb']],
    dex: 'Snatches prey from the ground with its powerful bill, then cackles loudly in triumph.' },
  joeling: { name: 'Joeling', types: ['Brawl'], base: { hp: 44, atk: 56, def: 38, spd: 50 }, evo: [20, 'boxaroo'], art: ['roo', 0], catch: 120, xp: 60,
    learn: [[1, 'jab'], [1, 'flex'], [7, 'tailkick'], [12, 'quickhop'], [18, 'onetwo'], [24, 'bowlover']],
    dex: 'Rarely strays far from its parent. Its oversized feet make it a clumsy but very eager hopper.' },
  boxaroo: { name: 'Boxaroo', types: ['Brawl'], base: { hp: 72, atk: 92, def: 60, spd: 76 }, evo: [30, 'boomeroo'], art: ['roo', 1], catch: 60, xp: 165,
    learn: [[1, 'jab'], [1, 'flex'], [7, 'tailkick'], [12, 'quickhop'], [18, 'onetwo'], [24, 'bowlover']],
    dex: 'Balances on its strong tail to throw lightning-fast punches. Respected right across the outback.' },
  boomeroo: { name: 'Boomeroo', types: ['Brawl', 'Earth'], base: { hp: 92, atk: 118, def: 80, spd: 94 }, art: ['roo', 2], catch: 45, xp: 240,
    learn: [[1, 'jab'], [1, 'flex'], [7, 'tailkick'], [12, 'quickhop'], [18, 'onetwo'], [24, 'bowlover'], [30, 'starpunch']],
    dex: 'The Southern Cross shines on its chest. Legends say its punches can split a boulder in two.' },
  wombit: { name: 'Wombit', types: ['Frost'], base: { hp: 56, atk: 46, def: 58, spd: 26 }, evo: [38, 'wombastion'], art: ['wombat', 0], catch: 150, xp: 62,
    learn: [[1, 'bump'], [1, 'hunker'], [6, 'frostnip'], [11, 'digclaw'], [16, 'mudsplash'], [21, 'snowflurry'], [27, 'burrowbash'], [33, 'icicledrop'], [39, 'bowlover'], [45, 'blizzard']],
    dex: 'Digs long burrows under the snow gums with powerful claws. Its rump is so tough it can plug the entrance like a door.' },
  wombastion: { name: 'Wombastion', types: ['Frost', 'Earth'], base: { hp: 88, atk: 74, def: 100, spd: 34 }, evo: [48, 'wombolith'], art: ['wombat', 1], catch: 60, xp: 170,
    learn: [[1, 'bump'], [1, 'hunker'], [6, 'frostnip'], [11, 'digclaw'], [16, 'mudsplash'], [21, 'snowflurry'], [27, 'burrowbash'], [33, 'icicledrop'], [39, 'bowlover'], [45, 'blizzard']],
    dex: 'Its rump plate is as hard as packed ice. Nothing gets past a Wombastion guarding its snowy burrow.' },
  wombolith: { name: 'Wombolith', types: ['Earth', 'Frost'], base: { hp: 110, atk: 94, def: 126, spd: 38 }, art: ['wombat', 2], catch: 45, xp: 245,
    learn: [[1, 'bump'], [1, 'hunker'], [6, 'frostnip'], [11, 'digclaw'], [16, 'mudsplash'], [21, 'snowflurry'], [27, 'burrowbash'], [33, 'icicledrop'], [39, 'bowlover'], [45, 'blizzard'], [50, 'monolith']],
    dex: 'Carries an ancient standing stone rimed with frost and veined with opal. Wildlings huddle around it to sleep safely through blizzards.' },
  spikidna: { name: 'Spikidna', types: ['Earth'], base: { hp: 44, atk: 46, def: 60, spd: 30 }, evo: [20, 'echidrill'], art: ['echidna', 0], catch: 150, xp: 60,
    learn: [[1, 'digclaw'], [1, 'hunker'], [7, 'quillspray'], [12, 'mudsplash'], [18, 'burrowbash']],
    dex: 'Curls into a spiky ball when threatened. Its long snout sniffs out ants deep underground.' },
  echidrill: { name: 'Echidrill', types: ['Earth'], base: { hp: 64, atk: 74, def: 88, spd: 44 }, art: ['echidna', 1], catch: 60, xp: 162,
    learn: [[1, 'digclaw'], [1, 'hunker'], [7, 'quillspray'], [12, 'mudsplash'], [18, 'burrowbash']],
    dex: 'Its snout spins like a drill, boring through red rock to reach hidden nests.' },
  sugaspark: { name: 'Sugaspark', types: ['Volt', 'Sky'], base: { hp: 36, atk: 44, def: 34, spd: 66 }, evo: [20, 'voltglider'], art: ['glider', 0], catch: 120, xp: 64,
    learn: [[1, 'zap'], [1, 'grin'], [5, 'staticsnap'], [9, 'quickhop'], [14, 'glidespark'], [22, 'winggust']],
    dex: 'Stores static in its fluffy fur and glides between trees at night, crackling softly.' },
  voltglider: { name: 'Voltglider', types: ['Volt', 'Sky'], base: { hp: 58, atk: 70, def: 54, spd: 98 }, art: ['glider', 1], catch: 60, xp: 165,
    learn: [[1, 'zap'], [1, 'grin'], [5, 'staticsnap'], [9, 'quickhop'], [14, 'glidespark'], [22, 'winggust']],
    dex: 'Spreads its gliding membrane and rides the wind, sparking like a summer storm.' },
  redbit: { name: 'Redbit', types: ['Venom'], base: { hp: 34, atk: 50, def: 34, spd: 54 }, evo: [16, 'redfang'], art: ['spider', 0], catch: 200, xp: 52,
    learn: [[1, 'venomnip'], [1, 'websnare'], [8, 'fangjab'], [13, 'quickhop'], [19, 'toxicooze'], [24, 'digclaw'], [30, 'coilstrike'], [36, 'burrowbash'], [42, 'deathbite']],
    dex: 'Hides under logs and ledges. The red stripe on its back warns everyone else to keep away.' },
  redfang: { name: 'Redfang', types: ['Venom'], base: { hp: 54, atk: 76, def: 52, spd: 74 }, evo: [34, 'funnelord'], art: ['spider', 1], catch: 90, xp: 140,
    learn: [[1, 'venomnip'], [1, 'websnare'], [8, 'fangjab'], [13, 'quickhop'], [19, 'toxicooze'], [24, 'digclaw'], [30, 'coilstrike'], [36, 'burrowbash'], [42, 'deathbite']],
    dex: 'Spins strong webs across bush tracks. Its bite leaves a nasty, lingering sting.' },
  toxoad: { name: 'Toxoad', types: ['Venom', 'Reef'], base: { hp: 50, atk: 46, def: 46, spd: 36 }, evo: [22, 'canebrute'], art: ['toad', 0], catch: 150, xp: 60,
    learn: [[1, 'bump'], [1, 'bubblejet'], [6, 'venomnip'], [11, 'mudsplash'], [16, 'toxicooze'], [24, 'stompdance']],
    dex: 'Puffs itself up when threatened. The glands behind its eyes ooze a bitter poison.' },
  canebrute: { name: 'Canebrute', types: ['Venom', 'Earth'], base: { hp: 80, atk: 72, def: 74, spd: 44 }, art: ['toad', 1], catch: 60, xp: 164,
    learn: [[1, 'bump'], [1, 'bubblejet'], [6, 'venomnip'], [11, 'mudsplash'], [16, 'toxicooze'], [24, 'stompdance']],
    dex: 'It digs into dry creek beds and sleeps out the drought in the cool mud. Its toxic glands glow faintly whenever it gets angry.' },
  pipguin: { name: 'Pipguin', types: ['Reef'], base: { hp: 44, atk: 46, def: 44, spd: 54 }, evo: [20, 'faerguin'], art: ['penguin', 0], catch: 160, xp: 64,
    learn: [[1, 'bump'], [1, 'stare'], [6, 'bubblejet'], [11, 'quickhop'], [15, 'finslap'], [24, 'fluff'], [30, 'kingtide']],
    dex: 'The smallest swimmer in the Southern Reach. Colonies waddle ashore at dusk, chattering all the way home.' },
  faerguin: { name: 'Faerguin', types: ['Reef', 'Frost'], base: { hp: 70, atk: 80, def: 70, spd: 90 }, art: ['penguin', 1], catch: 60, xp: 172,
    learn: [[1, 'bump'], [1, 'stare'], [6, 'bubblejet'], [11, 'quickhop'], [15, 'finslap'], [20, 'moonbeam'], [24, 'fluff'], [30, 'kingtide']],
    dex: 'Its feathers glow like moonlight on sea ice. Sailors say following one will always lead you home.' },
  thornit: { name: 'Thornit', types: ['Earth'], base: { hp: 42, atk: 48, def: 58, spd: 40 }, evo: [22, 'thornmoloch'], art: ['devil', 0], catch: 140, xp: 66,
    learn: [[1, 'digclaw'], [1, 'heathaze'], [7, 'sandblast'], [12, 'embersp'], [17, 'spikeroll'], [26, 'burrowbash']],
    dex: 'Drinks dew through grooves in its thorny skin. The knob on its neck fools hungry birds into attacking the wrong end.' },
  thornmoloch: { name: 'Thornmoloch', types: ['Earth', 'Blaze'], base: { hp: 72, atk: 84, def: 92, spd: 58 }, art: ['devil', 1], catch: 55, xp: 176,
    learn: [[1, 'digclaw'], [1, 'heathaze'], [7, 'sandblast'], [12, 'embersp'], [17, 'spikeroll'], [22, 'cinderrush'], [26, 'burrowbash']],
    dex: 'Each thorn holds a glowing desert gem. On hot nights the red sand around it shimmers like embers.' },
  bilbit: { name: 'Bilbit', types: ['Plain'], base: { hp: 46, atk: 46, def: 40, spd: 60 }, evo: [25, 'lunabil'], art: ['bilby', 0], catch: 130, xp: 66,
    learn: [[1, 'bump'], [1, 'grin'], [6, 'digclaw'], [10, 'quickhop'], [16, 'bowlover'], [22, 'moonbeam']],
    dex: 'Only comes out at night, listening for food with its huge ears. It digs spiral burrows in the red sand.' },
  lunabil: { name: 'Lunabil', types: ['Plain'], base: { hp: 76, atk: 80, def: 66, spd: 94 }, art: ['bilby', 1], catch: 55, xp: 175,
    learn: [[1, 'bump'], [1, 'grin'], [6, 'digclaw'], [10, 'quickhop'], [16, 'bowlover'], [22, 'moonbeam']],
    dex: 'Its ears shine with starlight. Lunabil are said to dance under the full moon on the oldest dunes.' }
};
/* final forms carry a mystical glow (aura colour) */
const MYSTIC = {
  eucalorn: '#a8d8ff', pyrofrill: '#ffe0a0', torrentypus: '#a8f0ff', grinokka: '#ffd0ea', magswoop: '#d4c8ff',
  cackaburra: '#ffe6a0', boomeroo: '#ffc8a8', wombolith: '#b8fff0', echidrill: '#ffe0b8', voltglider: '#b8f4ff',
  canebrute: '#d8ff9a', faerguin: '#a8dcff', thornmoloch: '#ffe08a', lunabil: '#e0d0ff'
};
for (const k in MYSTIC) SPECIES[k].mystic = MYSTIC[k];
const DEX_ORDER = Object.keys(SPECIES);
const STARTERS = ['koalip', 'frillit', 'platypup'];
const COUNTER = { koalip: 'frillit', frillit: 'platypup', platypup: 'koalip' };
// Jarrah's team is rounded out around the starter he took, so he never doubles up on its type. His 'new mate' is a
// different Apex line for each starter: Yowlet (Yowraith) with Koalip, Snapling (Crocodread) with Frillit, Hornlet
// (Tortitan) with Platypup. From his fourth battle he also has a pseudo-legendary: Pyrequoll with Koalip, Dynamech
// with Frillit, Skywarden with Platypup. (Kestrel's is Aquilarch and Crake's is Funnelord.)
const jarrahMate = () => ({ koalip: 'yowlet', frillit: 'snapling', platypup: 'hornlet' })[G.rivalStarter] || 'snapling';
// where he says he found it
const jarrahMateFound = () => ({ yowlet: 'hiding in a hollow log up in the ranges', snapling: 'sunning itself on a creek bank', hornlet: 'plodding along a dry creek bed' })[jarrahMate()] || 'out in the bush';
// his sixth for the last battle fills the types the rest of his team lacks
const jarrahSixth = () => ({ koalip: 'barrascald', frillit: 'bergalith', platypup: 'pyroxanth' })[G.rivalStarter] || 'bergalith';
const jarrahPseudo = () => ({ koalip: 'ashkit', frillit: 'tinkit', platypup: 'glintseed' })[G.rivalStarter] || 'tinkit';

const ITEMS = {
  charm: { name: 'Bond Charm', price: 200, kind: 'charm', bonus: 1, desc: 'Throw it at a weakened wild Wildling to bond with it. Works best on a tired one.' },
  swift: { name: 'Swift Charm', price: 600, kind: 'charm', bonus: 1.6, desc: 'A finer charm that bonds far more easily than a Bond Charm.' },
  opalc: { name: 'Opal Charm', price: 1200, kind: 'charm', bonus: 2.4, desc: 'A charm set with a fire opal. Bonds with even tough, wary Wildlings.' },
  tonic: { name: 'Gum Tonic', price: 300, kind: 'heal', heal: 20, desc: 'A eucalyptus tonic that restores 20 HP to one Wildling.' },
  super: { name: 'Super Tonic', price: 700, kind: 'heal', heal: 50, desc: 'A strong gum tonic that restores 50 HP to one Wildling.' },
  kakadu: { name: 'Kakadu Tonic', price: 1200, kind: 'heal', heal: 120, desc: 'Made with Kakadu plum. Restores 120 HP to one Wildling.' },
  salts: { name: 'Rousing Salts', price: 1500, kind: 'revive', desc: 'Sharp-smelling salts that wake a fainted Wildling and restore half its HP.' },
  spray: { name: 'Citronella Spray', price: 350, kind: 'repel', steps: 100, desc: 'For 100 steps, wild Wildlings weaker than your lead one keep their distance.' },
  balm: { name: 'Tea Tree Balm', price: 150, kind: 'cure', desc: 'Cures poison, burns and paralysis, and wakes a sleeping Wildling.' },
  tea: { name: 'Billy Tea', price: 400, kind: 'grit', grit: 50, desc: 'A hot brew from the billy. Restores half of a Wildling\'s Grit.' },
  biscuit: { name: 'Anzac Biscuit', price: 150, kind: 'grit', grit: 25, desc: 'A chewy oat and golden syrup biscuit. Restores a quarter of a Wildling\'s Grit.' },
  damper: { name: 'Damper', price: 350, kind: 'grit', grit: 20, settle: 3, desc: 'Campfire bread. Restores some Grit, and it can\'t get winded for 3 turns.' },
  // ranger tools: never sold or used up; they show in the Bag once their flag is set (TOOL_FLAGS in menus.js)
  hook: { name: 'Lantana Hook', kind: 'tool', desc: 'Ranger Wren\'s spare. Face a lantana thicket and press A to hook it out by the roots.', use: 'Face a lantana thicket and press A to clear it.' },
  rope: { name: 'Ranger\'s Rope', kind: 'tool', desc: 'A gift from Jarrah. Face a ranger\'s stake at the top or bottom of a cliff and press A to climb.', use: 'Face a ranger\'s stake at a cliff edge and press A to climb.' }
};
const ITEM_ORDER = ['charm', 'swift', 'opalc', 'tonic', 'super', 'kakadu', 'salts', 'balm', 'spray', 'tea', 'biscuit', 'damper'];

/* trainers. team entries: [species, level, optional fixed moves] */
const TRAINERS = {
  rival1: { cls: 'Rival', name: 'Jarrah', look: 'rival', money: 30, team: () => [[G.rivalStarter, 5]],
    win: 'Jarrah: No way! Beginner\'s luck, that\'s all.', lose: 'Jarrah: Yes! Told you I\'d win!' },
  r1a: { cls: 'Bushwalker', name: 'Kai', look: 'hiker', money: 16, team: [['quokkit', 4], ['quokkit', 5]],
    before: 'Kai: G\'day! Fresh from the Sanctuary? Let\'s see what you\'ve got!', win: 'Kai: Fair dinkum, you\'re good!',
    post: 'Kai: Quokkits are everywhere on this track. Can\'t help smiling back at them.' },
  r1b: { cls: 'Birdwatcher', name: 'Elle', look: 'birder', money: 18, team: [['swooplet', 5], ['kookit', 5]],
    before: 'Elle: Shh! You\'ll scare the birds... unless you want to battle them?', win: 'Elle: My birds need more practice.',
    post: 'Elle: Swooplets get cranky in spring. Keep your hat on!' },
  w1: { cls: 'Critter Catcher', name: 'Sam', look: 'kid', money: 12, team: [['stickle', 7], ['redbit', 8]],
    before: 'Sam: I\'ve got jars full of Redbits! Wanna see?', win: 'Sam: Aww, they ran out of puff.',
    post: 'Sam: Redbits are harmless if you leave them alone. Mostly.' },
  w2: { cls: 'Bushwalker', name: 'Jo', look: 'hiker2', money: 16, team: [['spikidna', 8], ['joeling', 8]],
    before: 'Jo: These woods are a maze. A battle helps me think!', win: 'Jo: Ha! I\'m lost AND beaten.',
    post: 'Jo: Look for gaps in the tree lines. That\'s how you get through.' },
  grunt: { cls: 'Snare Gang', name: 'Grunt', look: 'grunt', money: 20, team: [['toxoad', 9], ['hisslet', 10]],
    win: 'Grunt: Strewth! Beaten by a junior ranger...' },
  rival2: { cls: 'Rival', name: 'Jarrah', look: 'rival', money: 30, team: () => [['quokkit', 9], [G.rivalStarter, 12]],
    win: 'Jarrah: Argh! Again?!' },
  // Lodge 1, Galah Heights: Leader Myrtle and her Bush Wildlings
  g1: { cls: 'Lodge Ranger', name: 'Pip', look: 'gymA', money: 20, sight: 7, team: [['chrysalim', 9], ['stickle', 10]],
    before: 'Pip: You\'ll have to cut through the scrub to reach Leader Myrtle!', win: 'Pip: Trampled flat...',
    post: 'Pip: Myrtle\'s Wildlings soak up water like the desert after rain. Bring something that burns or flies!' },
  g2: { cls: 'Lodge Ranger', name: 'Tess', look: 'gymB', money: 22, sight: 7, team: [['coilet', 10], ['fronglet', 11]],
    before: 'Tess: Hear that rustling? My Wildlings are hiding in the leaves!', win: 'Tess: Pruned right back.',
    post: 'Tess: Leader Myrtle is just ahead. Good luck!' },
  leader: { cls: 'Leader', name: 'Myrtle', look: 'myrtle', money: 70, leader: true, items: ['tonic'],
    // Didgelet is Bush/Earth: its Earth moves keep a Blaze starter honest, and Blaze only hits it for normal damage
    team: [['didgelet', 11, ['leafflick', 'mudsplash', 'rumbledrone', 'hunker']], ['cassowlet', 13, ['leafflick', 'jab', 'peck', 'stare']]],
    win: 'Myrtle: Beautiful. You stood your ground like an old gum tree.' },
  r3a: { cls: 'Surfer', name: 'Lani', look: 'surfer', money: 20, sight: 3, team: [['swooplet', 13], ['pipguin', 14]],
    before: 'Lani: Surf\'s flat today, so let\'s battle instead!', win: 'Lani: Wiped out!',
    post: 'Lani: Pipguins hang around the rock pools. Cutest little things.' },
  r3b: { cls: 'Angler', name: 'Hugh', look: 'angler', money: 22, sight: 3, team: [['toxoad', 14], ['pipguin', 15]],
    before: 'Hugh: Nothing\'s biting today. Maybe you will!', win: 'Hugh: The one that got away...',
    post: 'Hugh: Coral Cove is just east. Folks there are having Snare Gang trouble.' },
  pg1: { cls: 'Snare Gang', name: 'Grunt', look: 'grunt', money: 24, sight: 4, team: [['stickle', 15], ['toxoad', 16]],
    before: 'Grunt: This pier is closed! Snare Gang business!', win: 'Grunt: Not again!',
    post: 'Grunt: Ugh. The Admin is going to be furious.' },
  pg2: { cls: 'Snare Gang', name: 'Grunt', look: 'grunt', money: 24, sight: 5, team: [['spikidna', 15], ['hisslet', 16]],
    before: 'Grunt: Those Pipguins in our nets are worth a fortune. Back off!', win: 'Grunt: Argh, my nets!',
    post: 'Grunt: Go bother the Admin if you\'re so tough.' },
  dusk: { cls: 'Snare Admin', name: 'Dusk', look: 'admin', money: 40, team: [['toxoad', 17], ['hisslet', 18], ['boxaroo', 20]],
    win: 'Dusk: Tch. So the boss was right about you.' },
  t1: { cls: 'Lodge Ranger', name: 'Kel', look: 'swimA', money: 24, sight: 4, team: [['pipguin', 17], ['toxoad', 17]],
    before: 'Kel: Watch your step, the floor in here is slippery!', win: 'Kel: Washed out...',
    post: 'Kel: Bush and Volt moves work wonders in this Lodge.' },
  t2: { cls: 'Lodge Ranger', name: 'Rae', look: 'swimB', money: 24, sight: 10, team: [['toxoad', 17], ['pipguin', 18]],
    before: 'Rae: Making a splash, are we?', win: 'Rae: I\'m soaked!',
    post: 'Rae: Marlin\'s Faerguin glows brighter right before it strikes.' },
  marlin: { cls: 'Leader', name: 'Marlin', look: 'marlin', money: 80, leader: true, items: ['super'],
    team: [['toxoad', 19, ['toxicooze', 'mudsplash', 'bubblejet', 'venomnip']], ['plashbill', 19, ['billsplash', 'mudsplash', 'bubblejet', 'stare']], ['faerguin', 21, ['finslap', 'moonbeam', 'quickhop', 'bubblejet']]],
    win: 'Marlin: Ha! You ride the waves like a local.' },
  r4a: { cls: 'Jackaroo', name: 'Tom', look: 'jackaroo', money: 26, sight: 2, team: [['bilbit', 19], ['joeling', 20]],
    before: 'Tom: Long way from the coast, mate. Fancy a battle?', win: 'Tom: Strewth!',
    post: 'Tom: Wombits dig burrows all along this track.' },
  r4b: { cls: 'Jillaroo', name: 'Bec', look: 'jillaroo', money: 26, sight: 4, team: [['thornit', 20], ['bilbit', 20], ['kookit', 20]],
    before: 'Bec: My Wildlings are as tough as old boots. Try us!', win: 'Bec: Fair go, you\'re good!',
    post: 'Bec: Bilbits only come out at dusk. Keep your eyes peeled.' },
  r4c: { cls: 'Prospector', name: 'Doug', look: 'prospector', money: 28, sight: 2, team: [['spikidna', 20], ['echidrill', 22]],
    before: 'Doug: After my opals, are you? Not on my watch!', win: 'Doug: Fine, fine. Still no opals for you.',
    post: 'Doug: Opal Ridge is just north. Leader Jasper knows every tunnel under it.' },
  rival3: { cls: 'Rival', name: 'Jarrah', look: 'rival', money: 34, team: () => [['grinokka', 22], ['sugaspark', 21], [jarrahMate(), 22], [SPECIES[G.rivalStarter].evo[1], 24]],
    win: 'Jarrah: You\'re seriously good now. Annoyingly good.' },
  o1: { cls: 'Opal Miner', name: 'Clem', look: 'miner', money: 28, sight: 8, team: [['geodling', 21], ['echidrill', 22]],
    before: 'Clem: Mind your head in here, the ceiling bites!', win: 'Clem: Struck out!',
    post: 'Clem: Jasper\'s Thornmoloch is older than this whole town.' },
  o2: { cls: 'Gem Hunter', name: 'Mai', look: 'gemhunter', money: 28, sight: 10, team: [['thornit', 21], ['echidrill', 22]],
    before: 'Mai: Every battle polishes a gem. Let\'s polish you!', win: 'Mai: You really sparkle.',
    post: 'Mai: Reef and Bush moves crack Earth types wide open.' },
  jasper: { cls: 'Leader', name: 'Jasper', look: 'jasper', money: 90, leader: true, items: ['tonic'],
    team: [['echidrill', 22, ['quillspray', 'digclaw', 'mudsplash', 'hunker']], ['thornmoloch', 23, ['spikeroll', 'sandblast', 'embersp', 'heathaze']], ['azurascale', 25]],
    win: 'Jasper: Now that\'s a ranger with real shine.' },
  crake: { cls: 'Snare Boss', name: 'Crake', look: 'boss', money: 100, leader: true, music: 'crake', items: ['super'],
    team: [['redbit', 22], ['canebrute', 23], ['boxaroo', 25, ['onetwo', 'tailkick', 'quickhop', 'flex']]],
    win: 'Crake: Impossible... beaten by a kid in a bush hat.' }
};
function trainerTeam(id) { const t = TRAINERS[id]; return typeof t.team === 'function' ? t.team() : t.team; }

