/* Batch 1 roster overhaul: new Wildlings (fire hawk, legend and Dreaming lines, third stages) */

/* =========================================================
   FIRE HAWK: Kindlet > Smoulderkite (30) > Firebrand (50)
   Based on the real kites and falcons of the north that carry
   burning sticks to spread grass fires and flush out prey.
   ========================================================= */
Object.assign(MOVES, {
  emberdive: { name: 'Ember Dive', type: 'Blaze', pow: 70, acc: 100, pp: 15, sec: { status: 'brn', p: 0.1 } },
  firebranddrop: { name: 'Firebrand Drop', type: 'Blaze', pow: 95, acc: 90, pp: 10, fx: 'proj', sec: { status: 'brn', p: 0.3 } }
});
Object.assign(MOVE_INFO, {
  emberdive: 'Dives through the smoke trailing sparks. May burn.',
  firebranddrop: 'Drops a burning stick from high above. Often burns.'
});
const HAWK_LEARN = L(1, 'peck', 1, 'grin', 5, 'embersp', 9, 'winggust', 13, 'quickpeck', 17, 'heathaze', 21, 'swoop', 26, 'emberdive',
  31, 'frillflare', 36, 'divebomb', 40, 'firebranddrop', 48, 'inferno');
addSpecies([
  ['kindlet', { name: 'Kindlet', types: ['Sky'], base: { hp: 40, atk: 48, def: 36, spd: 56 }, evo: [17, 'smoulderkite'], art: ['firehawk', 0], catch: 170, xp: 58,
    learn: HAWK_LEARN,
    dex: 'A smoky little chick that hops along the edge of grass fires, snapping up fleeing grasshoppers. Its down smells like a campfire.' }],
  ['smoulderkite', { name: 'Smoulderkite', types: ['Sky', 'Blaze'], base: { hp: 58, atk: 70, def: 50, spd: 80 }, evo: [40, 'firebrand'], art: ['firehawk', 1], catch: 100, xp: 130,
    learn: HAWK_LEARN,
    dex: 'It circles above burning scrub on ember-tipped wings, fanning sparks to flush out anything hiding in the grass.' }],
  ['firebrand', { name: 'Firebrand', types: ['Sky', 'Blaze'], base: { hp: 78, atk: 106, def: 70, spd: 104 }, art: ['firehawk', 2], catch: 40, xp: 200, mystic: '#ff8a30',
    learn: HAWK_LEARN,
    dex: 'It snatches burning sticks from bushfires and drops them on dry grass to start new blazes, then swoops on whatever runs out.' }]
]);
ART.firehawk = (p, s) => {
  if (s === 0) {
    const dn = '#7a5a48', dk = '#4e382c', em = '#ff8a30', sm = '#a8a8b0';
    p.ln([30, 54, 29, 61], 1.4, '#d8a840'); p.ln([36, 54, 37, 61], 1.4, '#d8a840');
    p.p([44, 48, 56, 54, 53, 58, 42, 54], dk);
    p.b(35, 46, 12, 11, dn);
    p.e(31, 49, 7, 7, '#d8b890');
    for (const [x, y] of [[29, 47], [33, 51], [30, 53]]) p.ci(x, y, 1.1, '#c07a50');
    p.e(41, 45, 7, 8, dk, 0.35);
    p.e(45, 51, 3, 1.8, em, 0.6); p.ci(46, 52, 0.9, '#ffd060');
    p.b(27, 32, 9, 8, '#8a6a56');
    p.e(23, 34, 4, 3, '#e8d4b8');
    p.p([19, 31, 14, 34, 17, 35, 19, 36], '#3a3030');
    p.eye(24, 31, 1.7);
    p.p([26, 26, 27, 19, 30, 25], dk); p.p([29, 25, 33, 18, 33, 26], '#5e4436'); p.ci(32.6, 18.8, 1.1, em);
  } else if (s === 1) {
    const br = '#6a4a38', dk = '#3e2a20', em = '#ff7a28', hot = '#ffc060', sm = '#9a9aa4';
    p.p([42, 50, 60, 50, 55, 54, 61, 59, 43, 55], dk);
    p.ln([30, 54, 29, 61], 1.5, '#d8a840'); p.ln([36, 54, 37, 61], 1.5, '#d8a840');
    p.p([36, 40, 50, 22, 58, 12, 62, 18, 60, 26, 56, 34, 48, 44], dk);
    for (const [x, y, a] of [[58, 13, -0.9], [61, 19, -0.5], [60, 26, -0.1], [56, 33, 0.3]]) { p.e(x, y, 3, 1.6, em, a); p.ci(x, y, 0.9, hot); }
    p.b(34, 44, 11, 10, br);
    p.e(30, 46, 6, 7, '#b88e6a');
    for (const y of [42, 46, 50]) p.ln([28, y, 31, y + 2], 0.9, '#7a5238');
    p.e(41, 46, 10, 6, '#4e3426', 0.35);
    p.e(48, 50, 3, 1.6, em, 0.4); p.ci(49, 50, 0.8, hot);
    p.p([27, 27, 36, 21, 33, 28], dk); p.p([28, 28, 38, 25, 34, 30], '#5a3e2e'); p.ci(36, 21.4, 0.9, em); p.ci(37.6, 25, 0.8, em);
    p.b(26, 32, 8, 7, '#8a6450');
    p.e(23, 34, 3.6, 3, '#dcc4a4');
    p.p([19, 30, 13, 33, 16, 35, 20, 34], '#2a2424');
    p.eye(24, 30, 1.6, '#ffa030');
  } else {
    const br = '#5a3826', dk = '#2e1c14', em = '#ff6a20', hot = '#ffc848', fl = '#ff9a30', stk = '#5a3a1e';
    // a burning stick already dropped, and sparks
    p.ln([46, 62, 56, 57], 2.2, stk); p.wisp(56, 57, 7, -1.3, fl); p.wisp(56, 57, 4.5, -1.7, hot);
    for (const [x, y] of [[10, 50], [42, 58], [60, 46], [6, 40], [24, 60]]) p.ci(x, y, 0.9, hot);
    // two great wings raised in a V, fiery underneath, ember tips
    p.p([30, 38, 22, 24, 10, 10, 2, 8, 6, 16, 4, 22, 10, 26, 8, 32, 16, 34, 18, 40], dk);
    p.p([40, 38, 46, 24, 54, 10, 62, 6, 60, 14, 63, 20, 58, 24, 61, 30, 54, 32, 52, 40], dk);
    p.p([30, 38, 22, 26, 14, 18, 16, 28, 22, 36], '#c8501e');
    p.p([40, 38, 46, 26, 54, 16, 54, 28, 48, 36], '#c8501e');
    for (const [x, y] of [[3, 9], [5, 17], [8, 27], [16, 35], [61, 7], [62, 19], [60, 29], [53, 33]]) { p.ci(x, y, 1.8, em); p.ci(x, y, 0.9, hot); }
    // fanned tail
    p.p([30, 50, 38, 50, 46, 60, 38, 62, 32, 62, 26, 58], '#4a3020');
    p.ln([29, 57, 43, 57], 1, '#2a1a10');
    // body, barred chest
    p.b(35, 42, 11, 12, br);
    p.e(32, 44, 7, 9, '#c8905a');
    for (const y of [38, 42, 46, 50]) p.ln([28, y, 36, y + 1], 1, '#8a5a34');
    // talons gripping a burning stick
    p.ln([14, 56, 38, 52], 2.8, stk);
    p.ln([31, 50, 30, 54], 2, '#e0b030'); p.ln([36, 50, 36, 53], 2, '#e0b030');
    p.wisp(14, 56, 9, -2.3, fl); p.wisp(14, 56, 6, -1.8, hot); p.wisp(16, 55, 5, -2.8, em);
    // head with a flame crest and a big hooked beak
    p.wisp(30, 21, 9, -1.4, em); p.wisp(33, 23, 8, -0.9, fl); p.wisp(28, 20, 7, -1.9, hot);
    p.b(26, 27, 9, 8, '#6a4632');
    p.e(23, 30, 4, 3, '#e0c8a0');
    p.p([19, 24, 11, 27, 12, 31, 16, 29, 20, 30], '#2a2020');
    p.ci(19, 25, 1.4, '#e8b830');
    p.glowEye(24, 25, 1.9, '#ffb030');
    p.ln([21, 22, 28, 22], 1.2, dk);
  }
};

/* =========================================================
   LEGENDS, WONDERS AND DREAMING-INSPIRED SPIRITS: six three-stage lines
   Storm cloud (after the real afternoon thunderstorm of the Tiwi Islands), grass tree,
   yowie (bush folklore), a fallen star, a desert soak, and an ochre stone spirit.
   All original creatures: no real ancestral beings, sacred sites or sacred designs.
   ========================================================= */
Object.assign(MOVES, {
  convector: { name: 'Convector', type: 'Volt', pow: 95, acc: 85, pp: 10, sec: { status: 'par', p: 0.2 } },
  flowerspike: { name: 'Flower Spike', type: 'Bush', pow: 90, acc: 95, pp: 10 },
  treefell: { name: 'Tree Fell', type: 'Brawl', pow: 100, acc: 85, pp: 10 },
  starfall: { name: 'Starfall', type: 'Sky', pow: 95, acc: 90, pp: 10, fx: 'proj' },
  artesian: { name: 'Artesian Burst', type: 'Reef', pow: 95, acc: 90, pp: 10 },
  ochrestorm: { name: 'Ochre Storm', type: 'Earth', pow: 90, acc: 90, pp: 10, sec: { stat: 'acc', n: -1, p: 0.3 } }
});
Object.assign(MOVE_INFO, {
  convector: 'A towering afternoon storm hurls its lightning. May paralyse.',
  flowerspike: 'Sends up a flower spike that bursts into a shower of hot seeds.',
  treefell: 'Rips up a whole tree and brings it crashing down.',
  starfall: 'Calls a falling star down onto the foe.',
  artesian: 'Water bursts up from deep under the desert.',
  ochrestorm: 'Whips up a storm of red ochre dust. May lower accuracy.'
});
Object.assign(COVER, { yowie: 'fur', grasstree: 'plant', soak: 'shell', ochre: 'none' });
const STORM_LEARN = L(1, 'zap', 1, 'stare', 6, 'winggust', 10, 'staticsnap', 14, 'glidespark', 19, 'swoop', 24, 'glowpulse', 29, 'stormfang', 34, 'skystrike', 38, 'thunderclap', 44, 'convector');
const GRASS_LEARN = L(1, 'leafflick', 1, 'stare', 6, 'embersp', 10, 'sapdrain', 15, 'gumleaf', 20, 'frillflare', 25, 'barkbash', 30, 'cinderrush', 35, 'vinelash', 40, 'flowerspike', 46, 'inferno');
const YOWIE_LEARN = L(1, 'bump', 1, 'stare', 6, 'jab', 11, 'thrash', 16, 'tailkick', 22, 'spiritgrip', 27, 'onetwo', 32, 'stompdance', 37, 'wraithwail', 42, 'treefell', 48, 'rampage');
const STAR_LEARN = L(1, 'peck', 1, 'grin', 6, 'winggust', 11, 'fluff', 15, 'swoop', 20, 'eerieglow', 24, 'phantomlight', 30, 'moonbeam', 36, 'skystrike', 41, 'pearlbeam', 46, 'starfall');
const SOAK_LEARN = L(1, 'bubblejet', 1, 'hunker', 6, 'mudsplash', 10, 'digclaw', 15, 'billsplash', 20, 'sandblast', 25, 'mudgulp', 30, 'tremor', 35, 'riptide', 40, 'burrowbash', 44, 'artesian', 50, 'kingtide');
const OCHRE_LEARN = L(1, 'bump', 1, 'hunker', 6, 'mudsplash', 10, 'digclaw', 15, 'spiritgrip', 20, 'spikeroll', 26, 'eerieglow', 31, 'stompdance', 36, 'wraithwail', 40, 'ochrestorm', 46, 'monolith');
addSpecies([
  ['cumulet', { name: 'Cumulet', types: ['Volt'], base: { hp: 40, atk: 42, def: 40, spd: 58 }, evo: [18, 'stormbank'], art: ['stormcloud', 0], catch: 180, xp: 58, learn: STORM_LEARN,
    dex: 'A puff of cloud that drifts over the islands each morning. By lunchtime it has grown cheeky and started to crackle.' }],
  ['stormbank', { name: 'Stormbank', types: ['Volt', 'Sky'], base: { hp: 58, atk: 66, def: 58, spd: 76 }, evo: [38, 'hectorus'], art: ['stormcloud', 1], catch: 100, xp: 132, learn: STORM_LEARN,
    dex: 'It soaks up the heat of the day and grumbles with thunder. Fishers watch for it and head home early.' }],
  ['hectorus', { name: 'Hectorus', types: ['Volt', 'Sky'], base: { hp: 82, atk: 100, def: 78, spd: 98 }, art: ['stormcloud', 2], catch: 40, xp: 205, mystic: '#fff27a', learn: STORM_LEARN,
    dex: 'A thunderstorm taller than any mountain, which rises over the same islands almost every afternoon. Pilots steer around it.' }],
  ['spearling', { name: 'Spearling', types: ['Bush'], base: { hp: 45, atk: 44, def: 52, spd: 32 }, evo: [20, 'torchgrass'], art: ['grasstree', 0], catch: 180, xp: 58, learn: GRASS_LEARN,
    dex: "It grows less than a finger-width a year. It doesn't mind: it has all the time in the world." }],
  ['torchgrass', { name: 'Torchgrass', types: ['Bush', 'Blaze'], base: { hp: 62, atk: 66, def: 76, spd: 44 }, evo: [40, 'pyroxanth'], art: ['grasstree', 1], catch: 100, xp: 132, learn: GRASS_LEARN,
    dex: 'Fire blackens its trunk but never kills it. Afterwards it sends up a tall flower spike that glows like a torch.' }],
  ['pyroxanth', { name: 'Pyroxanth', types: ['Bush', 'Blaze'], base: { hp: 84, atk: 98, def: 100, spd: 58 }, art: ['grasstree', 2], catch: 40, xp: 205, mystic: '#ffb040', learn: GRASS_LEARN,
    dex: 'Hundreds of years old. Embers glow in the cracks of its trunk, and its flower spike burns for days after a bushfire.' }],
  ['yowlet', { name: 'Yowlet', types: ['Brawl'], base: { hp: 52, atk: 56, def: 44, spd: 38 }, evo: [22, 'yowlurk'], art: ['yowie', 0], catch: 160, xp: 60, learn: YOWIE_LEARN,
    dex: 'Campers find its huge footprints by the creek and never see who made them. It is shy, and much smaller than its feet suggest.' }],
  ['yowlurk', { name: 'Yowlurk', types: ['Brawl'], base: { hp: 76, atk: 84, def: 64, spd: 50 }, evo: [42, 'yowrath'], art: ['yowie', 1], catch: 90, xp: 135, learn: YOWIE_LEARN,
    dex: 'It watches bushwalkers from the ferns with gum leaves tangled in its fur. A whiff of wet dog is all that gives it away.' }],
  ['yowrath', { name: 'Yowraith', types: ['Brawl', 'Spirit'], base: { hp: 104, atk: 118, def: 82, spd: 64 }, art: ['yowie', 2], catch: 35, xp: 215, learn: YOWIE_LEARN,
    dex: 'The giant of every campfire tale. Mist pours off its fur, and its roar rolls down the valley like thunder.' }],
  ['glintseed', { name: 'Glintseed', types: ['Sky'], base: { hp: 42, atk: 40, def: 42, spd: 56 }, evo: [24, 'starstride'], art: ['fallenstar', 0], catch: 150, xp: 62, learn: STAR_LEARN,
    dex: 'A little star that fell too far and landed in the scrub. It sits in its crater humming, waiting to grow tall enough to go home.' }],
  ['starstride', { name: 'Starstride', types: ['Sky', 'Spirit'], base: { hp: 60, atk: 64, def: 62, spd: 78 }, evo: [46, 'skywarden'], art: ['fallenstar', 1], catch: 80, xp: 138, learn: STAR_LEARN,
    dex: 'It walks the plains at night with long, careful steps, leaving a trail of light in the grass. Lost travellers follow it to water.' }],
  ['skywarden', { name: 'Skywarden', types: ['Sky', 'Spirit'], base: { hp: 80, atk: 96, def: 84, spd: 102 }, art: ['fallenstar', 2], catch: 30, xp: 215, mystic: '#fff0b0', learn: STAR_LEARN,
    dex: 'It wears the night sky as a cloak, and keeps watch over the land until the last fallen star has found its way home.' }],
  ['soaklet', { name: 'Soaklet', types: ['Reef', 'Earth'], base: { hp: 50, atk: 40, def: 50, spd: 30 }, evo: [22, 'wellkeep'], art: ['soak', 0], catch: 170, xp: 60, learn: SOAK_LEARN,
    dex: 'It carries a tiny pool of cool water on its back. Thirsty finches and lizards wait for it in the dry season.' }],
  ['wellkeep', { name: 'Wellkeep', types: ['Reef', 'Earth'], base: { hp: 72, atk: 60, def: 76, spd: 42 }, evo: [44, 'springwarden'], art: ['soak', 1], catch: 90, xp: 135, learn: SOAK_LEARN,
    dex: 'Its body is a little mound with a spring bubbling out of the top. It never shares where its water comes from.' }],
  ['springwarden', { name: 'Springwarden', types: ['Reef', 'Earth'], base: { hp: 98, atk: 86, def: 104, spd: 56 }, art: ['soak', 2], catch: 35, xp: 210, learn: SOAK_LEARN,
    dex: 'Rain that fell a million years ago bursts up from deep underground through its back. A whole oasis grows on it.' }],
  ['ochrelet', { name: 'Ochrelet', types: ['Earth'], base: { hp: 46, atk: 48, def: 56, spd: 34 }, evo: [20, 'ochrewalk'], art: ['ochre', 0], catch: 170, xp: 60, learn: OCHRE_LEARN,
    dex: 'A pebble of red and yellow earth that rolls about in the dust. When it is happy it leaves a little cloud of red behind it.' }],
  ['ochrewalk', { name: 'Ochrewalk', types: ['Earth', 'Spirit'], base: { hp: 64, atk: 70, def: 82, spd: 46 }, evo: [40, 'ochrelith'], art: ['ochre', 1], catch: 90, xp: 135, learn: OCHRE_LEARN,
    dex: 'Slabs of layered stone that stand up and walk at dusk. Each layer is a different age of the land.' }],
  ['ochrelith', { name: 'Ochrelith', types: ['Earth', 'Spirit'], base: { hp: 88, atk: 104, def: 112, spd: 60 }, art: ['ochre', 2], catch: 35, xp: 210, mystic: '#ffc890', learn: OCHRE_LEARN,
    dex: 'A giant of red rock that has stood still for so long that dust storms swirl around it. It moves only to guard the land.' }]
]);
const starPts = (cx, cy, R, r, n = 5, a0 = -Math.PI / 2) => { const o = []; for (let i = 0; i < n * 2; i++) { const a = a0 + i * Math.PI / n, k = i & 1 ? r : R; o.push(cx + Math.cos(a) * k, cy + Math.sin(a) * k); } return o; };
ART.stormcloud = (p, s) => {
  const bolt = '#fff27a', bo2 = '#ffc020';
  if (s === 0) {
    const w = '#f2f6fc';
    p.ln([33, 50, 30, 54, 34, 55, 31, 60], 1.8, bo2); p.ln([33, 50, 30, 54, 34, 55, 31, 60], 0.8, bolt);
    p.e(34, 47, 15, 4.5, '#c8d4e4');
    p.b(24, 42, 8, 7, w); p.b(44, 42, 8, 7, w); p.b(34, 36, 11, 10, w);
    p.e(34, 46, 14, 3, '#dfe7f2');
    p.eye(29, 39, 1.7); p.eye(37, 39, 1.7);
    p.ln([31, 43, 33, 44.4, 35, 43], 1, '#4a5a7a');
    p.ci(25, 42, 1.4, '#ffe880'); p.ci(41, 42, 1.4, '#ffe880');
  } else if (s === 1) {
    const g = '#c4ccd8', dk = '#6a7486', mid = '#9aa4b4';
    for (const x of [20, 28, 38, 46]) p.ln([x, 50, x - 2, 58], 1, '#8ab8e8');
    for (const L of [[14, 42, 8, 46, 12, 48, 5, 54], [52, 42, 58, 46, 54, 48, 61, 54]]) { p.ln(L, 2, bo2); p.ln(L, 0.9, bolt); }
    p.e(33, 45, 20, 6, dk);
    p.b(20, 38, 9, 8, mid); p.b(46, 38, 9, 8, mid); p.b(33, 30, 13, 12, g); p.b(26, 24, 7, 6, '#d8dee8'); p.b(40, 25, 6, 5, '#d8dee8');
    p.e(33, 43, 18, 4, '#7a8496');
    p.glowEye(28, 33, 1.9, bolt); p.glowEye(37, 33, 1.9, bolt);
    p.ln([25, 29, 30, 31], 1.3, '#4a5466'); p.ln([40, 29, 35, 31], 1.3, '#4a5466');
    p.ln([29, 38, 32, 37, 35, 38], 1.1, '#3a4252');
  } else {
    const mid = '#aab6c6', dk = '#4a5466', dd = '#363e4e';
    for (const L of [[14, 46, 10, 52, 14, 53, 8, 62], [32, 50, 29, 55, 33, 56, 30, 63], [50, 46, 54, 52, 50, 53, 56, 62]]) { p.ln(L, 2.4, bo2); p.ln(L, 1, '#ffffff'); }
    p.p([4, 16, 14, 10, 32, 7, 50, 10, 61, 15, 56, 20, 8, 20], '#eef2f8');
    p.p([16, 18, 48, 18, 52, 38, 12, 38], mid);
    p.b(14, 32, 8, 8, mid); p.b(50, 32, 8, 8, mid); p.b(32, 24, 12, 8, '#c4ceda');
    p.e(32, 42, 24, 8, dk); p.e(32, 45, 20, 4, dd);
    for (const [x, y] of [[20, 13], [44, 12], [32, 9]]) p.e(x, y, 6, 1.6, '#ffffff');
    p.glowEye(25, 34, 2.2, bolt); p.glowEye(38, 34, 2.2, bolt);
    p.ln([21, 29, 28, 32], 1.5, dd); p.ln([42, 29, 35, 32], 1.5, dd);
    p.p([26, 40, 38, 40, 35, 43, 29, 43], '#2a303c');
    p.ln([8, 26, 4, 30], 1.2, bolt); p.ln([56, 26, 60, 30], 1.2, bolt);
  }
};
ART.grasstree = (p, s) => {
  const tr = '#2a2420', tr2 = '#3e342c', g1 = '#8ab850', g2 = '#5e8a36', g3 = '#a8d068';
  const blades = (cx, cy, n, len, spread, droop) => {
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1), a = -Math.PI / 2 + (t - 0.5) * spread, L = len * (0.78 + 0.22 * Math.sin(i * 2.3));
      p.ln([cx, cy, cx + Math.cos(a) * L * 0.6, cy + Math.sin(a) * L * 0.6, cx + Math.cos(a) * L, cy + Math.sin(a) * L + droop * Math.abs(t - 0.5) * 2], 1, i % 3 ? g1 : i % 2 ? g2 : g3);
    }
  };
  if (s === 0) {
    p.e(27, 60, 4, 1.8, tr); p.e(37, 60, 4, 1.8, tr);
    p.r(26, 44, 12, 16, tr); p.e(32, 44, 6, 2, tr2);
    blades(32, 44, 15, 16, 3.4, 6);
    p.eye(29, 51, 1.6); p.eye(35, 51, 1.6);
    p.ln([31, 55, 33, 55.6], 1, '#6a5a4a');
  } else if (s === 1) {
    p.e(25, 61, 5, 1.8, tr); p.e(39, 61, 5, 1.8, tr);
    p.p([25, 61, 26, 32, 38, 32, 39, 61], tr);
    for (const y of [38, 44, 50, 56]) p.ln([26, y, 38, y - 1], 1, tr2);
    p.ln([32, 30, 32, 6], 2.6, '#6a5434');
    for (let y = 8; y <= 22; y += 3) { p.ci(31, y, 1, '#ff8a30'); p.ci(33, y + 1.5, 1, '#ffc040'); }
    blades(32, 32, 21, 22, 3.6, 8);
    p.glowEye(29, 42, 1.6, '#ffb040'); p.glowEye(35, 42, 1.6, '#ffb040');
    p.ln([30, 47, 34, 47], 1, '#ff8a30');
  } else {
    const ember = '#ff7a28', hot = '#ffd060';
    p.e(20, 61, 6, 2, tr); p.e(44, 61, 6, 2, tr);
    p.p([20, 61, 23, 30, 41, 30, 44, 61], tr);
    p.ln([26, 34, 28, 44, 25, 52], 1.2, ember); p.ln([38, 36, 36, 46, 39, 56], 1.2, ember); p.ln([30, 50, 33, 58], 1, ember);
    p.ln([40, 40, 50, 30, 52, 24], 4, tr);
    blades(52, 24, 13, 12, 3.4, 5);
    p.ln([30, 28, 28, 4], 3, '#6a5434');
    blades(31, 30, 25, 24, 3.8, 9);
    p.wisp(28, 8, 9, -1.6, ember); p.wisp(29, 10, 7, -1.2, hot); p.wisp(27, 10, 6, -2.1, '#ff5a20');
    for (let y = 12; y <= 24; y += 3) { p.ci(27.6, y, 1.1, ember); p.ci(29.4, y + 1.5, 1, hot); }
    p.glowEye(28, 40, 1.9, hot); p.glowEye(36, 40, 1.9, hot);
    p.p([28, 46, 36, 46, 34, 49, 30, 49], '#1a1410');
    for (const [x, y] of [[8, 30], [14, 14], [46, 8], [58, 40]]) p.ci(x, y, 0.9, hot);
  }
};
ART.yowie = (p, s) => {
  const shag = (cx, cy, rx, ry, c, n = 14) => { const pts = []; for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n, k = i & 1 ? 0.84 : 1.08; pts.push(cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k); } p.p(pts, c); };
  if (s === 0) {
    const fur = '#6a4a30', fd = '#4a321e';
    p.e(26, 60, 5, 2.4, fd); p.e(39, 60, 5, 2.4, fd);
    shag(33, 48, 11, 11, fur);
    p.e(33, 50, 6, 7, '#8a6444');
    p.ln([24, 46, 19, 52, 18, 55], 3, fur);
    shag(30, 32, 9, 8, fur, 12);
    p.e(27, 34, 5.5, 5, '#c8a080');
    p.eye(25, 33, 1.5); p.eye(30, 33, 1.5);
    p.ln([24, 30, 27, 31], 1, fd); p.ln([31, 31, 33, 30], 1, fd);
    p.ln([25, 37, 28, 37.6], 1, '#6a4030');
  } else if (s === 1) {
    const fur = '#644630', fd = '#44301e';
    p.e(28, 61, 6, 2.2, fd); p.e(44, 61, 6, 2.2, fd);
    p.ln([30, 50, 28, 60], 5, fur); p.ln([42, 50, 44, 60], 5, fur);
    p.ln([48, 34, 52, 46, 50, 58], 4.5, fd);
    shag(36, 40, 13, 15, fur, 16);
    p.e(33, 42, 7, 10, '#86603e');
    p.ln([26, 32, 18, 44, 16, 56], 4.5, fur);
    for (const x of [14, 16, 18]) p.ln([x + 1, 56, x, 59], 1.2, fd);
    shag(26, 24, 9, 8, fur, 12);
    p.e(23, 26, 5.5, 5, '#c09a78');
    p.eye(21, 25, 1.5, '#e8c040'); p.eye(26, 25, 1.5, '#e8c040');
    p.ln([19, 22, 24, 23.4], 1.2, fd); p.ln([25, 23.4, 29, 22], 1.2, fd);
    p.ln([20, 29, 25, 29], 1, '#5a3424');
    for (const [x, y, a] of [[40, 30, 0.6], [46, 42, -0.4], [30, 16, 0.3]]) p.e(x, y, 2.6, 1.2, '#7aa050', a);
  } else {
    const fur = '#5a4232', fd = '#3a2a1e', pale = '#c8d8e8', mist = '#a8c0d8';
    p.e(32, 61, 26, 2.6, '#8aa0b8');
    p.wisp(6, 50, 10, -2.2, mist); p.wisp(58, 50, 10, -0.9, mist); p.wisp(56, 22, 8, -0.6, pale);
    p.ln([24, 48, 20, 60], 7, fur); p.ln([42, 48, 46, 60], 7, fur);
    p.e(18, 61, 7, 2.4, fd); p.e(48, 61, 7, 2.4, fd);
    p.ln([46, 30, 54, 18, 52, 9], 6, fd); p.b(52, 8, 5, 4.5, fd);
    shag(33, 38, 17, 18, fur, 18);
    p.e(30, 40, 9, 12, '#7a5a42');
    p.ln([20, 32, 12, 44, 10, 54], 6, fur); p.b(10, 55, 4.5, 4, fd);
    shag(26, 20, 11, 10, fur, 14);
    p.e(23, 23, 7, 6.5, '#a88464');
    p.p([17, 25, 28, 25, 26, 30, 19, 30], '#3a1a14');
    for (const x of [18.6, 21.6, 24.6]) p.p([x, 25, x + 1, 27, x + 2, 25], '#f0ead8');
    p.glowEye(19, 20, 1.9, '#9af0ff'); p.glowEye(26, 20, 1.9, '#9af0ff');
    p.ln([16, 17, 21, 18.4], 1.5, fd); p.ln([24, 18.4, 30, 17], 1.5, fd);
    for (const [x, y] of [[44, 26], [40, 52], [14, 36], [36, 11]]) p.wisp(x, y, 5, -1.9, pale);
  }
};
ART.fallenstar = (p, s) => {
  const gold = '#ffe48a', gd = '#f0b840', night = '#2a2e5a', nd = '#1c1e40';
  if (s === 0) {
    p.wisp(44, 32, 12, -0.5, '#fff0b0'); p.wisp(42, 36, 10, -0.3, '#ffd870');
    p.e(31, 60, 15, 2.4, '#5a4a3a');
    p.p(starPts(30, 44, 15, 7, 5, -Math.PI / 2 - 0.15), gd);
    p.p(starPts(30, 44, 12.5, 5.6, 5, -Math.PI / 2 - 0.15), gold);
    p.eye(27, 43, 1.7); p.eye(34, 43, 1.7);
    p.ln([29, 48, 31, 49, 33, 48], 1, '#a06a20');
    p.ci(24, 47, 1.3, '#ffb0a0'); p.ci(37, 47, 1.3, '#ffb0a0');
    for (const [x, y] of [[50, 18], [56, 26], [10, 30]]) p.star(x, y, 1.6, '#ffffff');
  } else if (s === 1) {
    p.wisp(44, 15, 13, 0.1, '#fff0b0');
    p.ln([30, 44, 22, 52, 18, 61], 2.4, nd); p.ln([34, 44, 40, 52, 44, 61], 2.4, nd);
    p.e(17, 61, 3, 1.2, gd); p.e(45, 61, 3, 1.2, gd);
    p.p([32, 18, 46, 46, 32, 50, 18, 46], night);
    for (const [x, y] of [[28, 36], [36, 30], [38, 42], [26, 44], [32, 40]]) p.star(x, y, 1.2, '#ffffff');
    p.ln([26, 28, 16, 34, 12, 30], 1.8, night);
    p.p(starPts(32, 15, 11, 5), gd);
    p.p(starPts(32, 15, 9, 4), gold);
    p.eye(29, 15, 1.5); p.eye(34, 15, 1.5);
    p.star(11, 29, 1.8, gold);
  } else {
    p.e(32, 61, 12, 1.6, '#5a5a8a');
    p.p([32, 18, 50, 20, 62, 12, 58, 26, 61, 36, 52, 42, 50, 54, 40, 57, 32, 62, 24, 57, 14, 54, 12, 42, 3, 36, 6, 26, 2, 12, 14, 20], night);
    p.p([32, 22, 48, 24, 54, 22, 52, 32, 46, 40, 44, 52, 32, 57, 20, 52, 18, 40, 12, 32, 10, 22, 16, 24], '#3a3e78');
    for (const [x, y, r] of [[10, 30, 1.4], [16, 42, 1.2], [54, 32, 1.4], [48, 46, 1.2], [24, 50, 1.1], [42, 52, 1.1], [56, 40, 1], [8, 38, 1]]) p.star(x, y, r, '#ffffff');
    p.ln([12, 12, 14, 62], 1.8, '#c8a050');
    p.p(starPts(12, 10, 6, 2.6), gold);
    p.ring(32, 14, 12, 1.2, '#fff0b0');
    for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.42; p.star(32 + Math.cos(a) * 14, 14 + Math.sin(a) * 14, 1.5, gold); }
    p.p(starPts(32, 16, 10, 4.6), gd); p.p(starPts(32, 16, 8, 3.6), gold);
    p.glowEye(29, 16, 1.6, '#ffffff'); p.glowEye(35, 16, 1.6, '#ffffff');
    p.ln([14, 34, 22, 36], 2, nd);
  }
};
ART.soak = (p, s) => {
  const sand = '#c8743a', sd = '#9a5228', pale = '#e0a060', wat = '#4aa8e0', wl = '#a8e0ff', reed = '#6a9a40';
  if (s === 0) {
    p.e(24, 60, 4, 1.8, sd); p.e(40, 60, 4, 1.8, sd);
    p.b(32, 50, 14, 10, sand);
    p.e(30, 54, 9, 4, pale);
    p.e(36, 42, 9, 3.4, sd); p.e(36, 42, 7.6, 2.6, wat); p.e(34, 41.4, 3, 0.9, wl);
    for (const [x, a] of [[42, 0.25], [44, 0.45], [40, 0.1]]) p.ln([x, 42, x + Math.sin(a) * 9, 42 - Math.cos(a) * 9], 1, reed);
    p.eye(24, 48, 1.7); p.eye(30, 48, 1.7);
    p.ln([25, 53, 27, 54, 29, 53], 1, '#6a3418');
  } else if (s === 1) {
    for (const x of [18, 26, 40, 48]) { p.r(x - 2.6, 52, 5.2, 8, sand); p.e(x, 60, 3.4, 2, sd); }
    p.p([8, 56, 22, 30, 42, 30, 56, 56], sand);
    p.p([14, 52, 24, 33, 28, 33, 22, 53], pale);
    for (const y of [40, 47]) { const k = (56 - y) * 14 / 26; p.ln([8 + k, y, 56 - k, y], 0.8, sd); }
    p.e(32, 30, 10, 3, sd); p.e(32, 30, 8.4, 2.2, wat);
    p.wisp(32, 29, 7, -1.6, wl); p.ci(28, 25, 1.1, wl); p.ci(36, 24, 0.9, wl);
    p.ln([38, 32, 42, 40, 44, 48], 1.2, wat);
    for (const [x, a] of [[24, -0.3], [26, -0.1], [40, 0.2], [42, 0.35]]) p.ln([x, 31, x + Math.sin(a) * 9, 31 - Math.cos(a) * 9], 1, reed);
    p.eye(20, 44, 1.6); p.eye(27, 44, 1.6);
    p.ln([21, 49, 24, 50, 27, 49], 1, '#6a3418');
  } else {
    for (const x of [12, 22, 42, 52]) { p.r(x - 3.5, 50, 7, 10, sd); p.e(x, 60.5, 4.6, 2, '#7a4020'); }
    p.b(32, 44, 26, 16, sand);
    p.e(26, 48, 14, 9, pale);
    for (const [y, w] of [[38, 22], [46, 25], [52, 21]]) p.ln([32 - w, y, 32 + w, y], 0.9, sd);
    p.e(36, 29, 12, 3.4, sd); p.e(36, 29, 10.4, 2.6, wat);
    p.ln([36, 28, 30, 12, 20, 8, 10, 14, 6, 24], 1.8, wat); p.ln([36, 28, 30, 12, 20, 8, 10, 14, 6, 24], 0.8, wl);
    p.ln([38, 28, 44, 14, 52, 12, 58, 20], 1.6, wat);
    for (const [x, y] of [[6, 28], [4, 33], [59, 24], [60, 30]]) p.ci(x, y, 1, wl);
    for (const x of [26, 28, 46, 48]) p.ln([x, 30, x + (x < 36 ? -1.5 : 1.5), 20], 1, reed);
    p.ln([42, 28, 44, 16], 1.6, '#7a5a3a'); for (const a of [-2.7, -2.1, -1.1, -0.5]) p.wisp(44, 16, 7, a, '#5a9a3a');
    p.eye(18, 44, 2, '#2a5a8a'); p.eye(27, 44, 2, '#2a5a8a');
    p.ln([19, 51, 23, 52.4, 27, 51], 1.1, '#6a3418');
  }
};
ART.ochre = (p, s) => {
  const red = '#a8482a', rd = '#7a3018', yel = '#d8a040', wh = '#e8dccb', dust = '#c88060';
  if (s === 0) {
    p.e(32, 61, 13, 1.6, '#6a3a24');
    p.e(25, 59, 3.4, 2, rd); p.e(39, 59, 3.4, 2, rd);
    p.b(32, 48, 13, 11, red);
    p.p([20, 46, 44, 44, 44, 49, 20, 51], yel);
    p.ln([21, 54, 43, 53], 1, rd);
    p.eye(27, 41, 1.7, '#3a1a10'); p.eye(34, 41, 1.7, '#3a1a10');
    for (const [x, y, r] of [[45, 58, 1.6], [49, 56, 1.2], [52, 58, 0.9]]) p.ci(x, y, r, dust);
  } else if (s === 1) {
    p.ln([27, 50, 22, 60], 4, rd); p.ln([37, 50, 42, 60], 4, rd);
    p.e(21, 61, 4, 1.6, rd); p.e(43, 61, 4, 1.6, rd);
    p.ln([22, 34, 14, 40, 12, 47], 4, rd); p.ln([42, 34, 50, 40, 52, 45], 4, rd);
    p.b(12, 48, 3.4, 3, red); p.b(52, 46, 3.4, 3, red);
    p.b(32, 46, 14, 8, red); p.e(32, 47, 12.6, 1.8, yel);
    p.b(32, 33, 11, 7, '#b8562e'); p.e(32, 34.4, 10, 1.3, wh);
    p.b(32, 20, 8, 7, red); p.e(32, 16.6, 6.4, 1.2, yel);
    p.glowEye(29, 21, 1.6, '#ffc060'); p.glowEye(35, 21, 1.6, '#ffc060');
    for (const [x, y, r] of [[52, 58, 2], [56, 55, 1.5], [58, 59, 1.2]]) p.ci(x, y, r, dust);
  } else {
    const dc = '#e0a070';
    p.e(32, 61, 28, 2.4, '#6a3a24');
    p.wisp(6, 58, 12, -1.9, dc); p.wisp(58, 58, 12, -1.2, dc); p.wisp(12, 18, 9, -2.4, '#f0c8a0'); p.wisp(54, 18, 9, -0.7, '#f0c8a0');
    p.b(20, 54, 7, 7, rd); p.b(44, 54, 7, 7, rd);
    p.ln([8, 32, 4, 44], 6, rd); p.ln([56, 32, 60, 44], 6, rd);
    p.b(4, 48, 5, 4.5, red); p.b(60, 48, 5, 4.5, red);
    p.b(32, 36, 24, 14, red);
    p.e(32, 31, 22, 1.8, yel); p.e(32, 37, 22, 1.6, '#c0603a'); p.e(32, 43, 18, 1.4, wh);
    p.b(9, 27, 7, 6, '#b8562e'); p.b(55, 27, 7, 6, '#b8562e');
    p.b(32, 15, 10, 8, '#b8562e');
    p.e(32, 11.6, 9, 2, '#5a2414');
    p.glowEye(28, 15, 1.9, '#ffd080'); p.glowEye(36, 15, 1.9, '#ffd080');
    p.ln([29, 19.6, 32, 20.4, 35, 19.6], 1, '#5a2414');
    for (const [x, y] of [[20, 6], [46, 5], [6, 12]]) p.ci(x, y, 1, dc);
  }
};

/* =========================================================
   THIRD STAGES: Goanlet > Goannox (24) > Megalasaur (44; id megalanox), a giant prehistoric goanna,
   and Emulet > Emurge (22) > Dromornox (42), one of the giant "thunder birds" of the ice age.
   Goannox and Emurge become mid stages with mid-stage stats.
   ========================================================= */
Object.assign(MOVES, { thunderstomp: { name: 'Thunder Stomp', type: 'Earth', pow: 95, acc: 90, pp: 10 } });
Object.assign(MOVE_INFO, { thunderstomp: 'Stamps so hard the ground booms like thunder.' });
const GOANNA_LEARN = L(1, 'swipe', 1, 'stare', 8, 'digclaw', 14, 'venomnip', 20, 'sandblast', 26, 'fangjab', 32, 'toxicooze', 38, 'deathbite', 44, 'monolith', 50, 'aeoncrush');
const EMU_LEARN = L(1, 'bump', 1, 'stare', 8, 'quickhop', 14, 'jab', 20, 'tailkick', 26, 'bowlover', 32, 'stompdance', 38, 'rampage', 42, 'thunderstomp', 48, 'aeoncrush');
Object.assign(SPECIES.goanlet, { evo: [24, 'goannox'], learn: GOANNA_LEARN });
Object.assign(SPECIES.goannox, { base: { hp: 68, atk: 84, def: 68, spd: 72 }, evo: [44, 'megalanox'], catch: 90, xp: 140, learn: GOANNA_LEARN });
Object.assign(SPECIES.emulet, { evo: [25, 'emurge'], learn: EMU_LEARN });
Object.assign(SPECIES.emurge, { base: { hp: 66, atk: 80, def: 58, spd: 88 }, evo: [42, 'dromornox'], catch: 90, xp: 140, learn: EMU_LEARN });
delete SPECIES.goannox.mystic; delete SPECIES.emurge.mystic;
addSpecies([
  ['megalanox', { name: 'Megalasaur', types: ['Earth', 'Venom'], base: { hp: 94, atk: 116, def: 90, spd: 82 }, art: ['goanna', 2], catch: 30, xp: 225, learn: GOANNA_LEARN,
    dex: 'A goanna as long as a bus, from the age of giant beasts. When it rears up and hisses, even crocodiles back away.' }],
  ['dromornox', { name: 'Dromornox', types: ['Plain', 'Brawl'], base: { hp: 98, atk: 116, def: 82, spd: 86 }, art: ['emu', 2], catch: 30, xp: 225, learn: EMU_LEARN,
    dex: 'A giant bird from the ice age, taller than a doorway, with a beak like an axe. The ground booms like thunder when it runs.' }]
]);
const ART_GOANNA_12 = ART.goanna, ART_EMU_12 = ART.emu;
ART.goanna = (p, s) => s < 2 ? ART_GOANNA_12(p, s) : megalanoxArt(p);
ART.emu = (p, s) => s < 2 ? ART_EMU_12(p, s) : dromornoxArt(p);
function megalanoxArt(p) {
  const sk = '#6a6250', sd = '#463e32', bn = '#c8a850', cl = '#e8e0c8';
  const top = x => 44 - 10 * Math.sqrt(Math.max(0, 1 - ((x - 36) / 18) ** 2));
  p.p([46, 40, 58, 44, 64, 52, 62, 58, 54, 54, 44, 52], sd);
  for (const x of [52, 57, 61]) p.ln([x - 1, 43 + (x - 50) * 0.9, x - 3, 53 + (x - 50) * 0.2], 1.4, bn);
  p.ln([24, 48, 20, 58], 5, sd); p.ln([46, 48, 50, 58], 5, sd);
  for (let x = 22; x <= 50; x += 4) { const t = top(x); p.p([x - 1.8, t + 1.5, x, t - 4, x + 1.8, t + 1.5], sd); }
  p.b(36, 44, 18, 10, sk);
  for (const x of [28, 35, 42, 48]) { const t = top(x); p.ln([x, t + 1, x - 1, 88 - t - 1], 1.6, bn); }
  p.ln([28, 48, 24, 56, 20, 60], 5.5, sk); p.ln([44, 50, 46, 56, 42, 60], 5.5, sk);
  for (const [x, y] of [[20, 60], [42, 60]]) for (const d of [-2.4, 0, 2.4]) p.p([x + d - 0.8, y, x + d - 2.2, y + 2, x + d + 0.4, y + 0.6], cl);
  p.p([28, 38, 22, 26, 12, 24, 14, 40, 26, 50], sk);
  p.e(17, 34, 5, 4, '#8a8068');
  p.b(15, 25, 8, 6, sk);
  p.p([12, 21, 3, 21, 1, 24, 12, 27], sk);
  p.p([12, 27, 1, 24, 3, 29, 12, 30], '#7a2a2a');
  p.p([12, 30, 3, 29, 2, 31, 14, 33], sd);
  for (const x of [4, 7, 10]) { p.p([x, 24.4, x + 0.8, 26.4, x + 1.6, 24.6], cl); p.p([x, 29, x + 0.8, 27, x + 1.6, 29.2], cl); }
  p.ln([3, 26.6, -1, 25.4], 1, '#d85a7a'); p.ln([3, 26.6, -1, 28], 1, '#d85a7a');
  for (const [x, y] of [[18, 22], [21, 26], [14, 28]]) p.ci(x, y, 1, bn);
  p.ci(16, 22.6, 1.6, '#e8c040'); p.r(15.6, 21.2, 0.8, 2.8, '#1a1410');
  p.ln([12, 20.4, 19, 20.4], 1.2, sd);
}
function dromornoxArt(p) {
  const br = '#5a4232', bd = '#3e2c20', nk = '#5a6a8a', lg = '#7a6a5a', bk = '#d0a040', dust = '#b8a088';
  for (const [x, y, r] of [[18, 60, 3], [23, 61, 2.2], [52, 60, 3], [57, 61, 2]]) p.ci(x, y, r, dust);
  p.ln([32, 44, 28, 54, 24, 61], 5, lg); p.ln([46, 44, 50, 54, 52, 61], 5, lg);
  for (const [x, y] of [[24, 61], [52, 61]]) { p.ln([x, y, x - 5, y + 0.6], 1.6, lg); p.ln([x, y, x + 3, y + 0.6], 1.6, lg); }
  p.p([20, 32, 30, 20, 50, 20, 60, 30, 58, 44, 54, 50, 50, 45, 46, 52, 42, 45, 38, 52, 34, 45, 30, 51, 26, 45, 22, 48, 19, 41], br);
  for (let i = 0; i < 7; i++) p.ln([28 + i * 4.4, 24, 26 + i * 4.4, 44], 1.3, bd);
  p.e(52, 30, 6, 4, bd, 0.4);
  p.p([24, 34, 15, 14, 24, 9, 32, 28], nk);
  p.ln([22, 30, 18, 18], 1, '#7a8aaa');
  p.b(19, 11, 7, 6, nk);
  p.p([15, 6, 4, 9, 0, 15, 3, 20, 15, 16], bk);
  p.ln([1, 15.4, 14, 13.4], 1.1, '#8a6020');
  p.p([12, 6, 16, 3, 18, 7], '#3e4a66');
  p.glowEye(19, 9, 1.8, '#9ad8ff');
  p.ln([16, 6.6, 22, 7.2], 1.2, bd);
}

/* =========================================================
   MORE THIRD STAGES: the taipan (Fiercoil > Gibberfang at 44), the Tassie devil
   (Devilash > Nightgnash at 46) and the dingo (Dingorra > Moonhowl at 45).
   The old finals become mid stages with mid-stage stats. Each new final is
   attached to its family at load time, so its art follows on from the family's.
   ========================================================= */
Object.assign(MOVES, {
  fiercestrike: { name: 'Fierce Strike', type: 'Venom', pow: 100, acc: 90, pp: 10 },
  bonecrunch: { name: 'Bone Crunch', type: 'Brawl', pow: 100, acc: 90, pp: 10 },
  packhowl: { name: 'Pack Howl', type: 'Spirit', pow: 95, acc: 95, pp: 10, cat: 'mag' }
});
Object.assign(MOVE_INFO, {
  fiercestrike: 'Strikes again and again faster than the eye can follow.',
  bonecrunch: 'Bites down with jaws that can crunch through bone.',
  packhowl: 'A howl that every dingo in the country answers. It hits with Magic.'
});
function addThirdStage(mid, lv, id, sig, o, artFn) {
  const M = SPECIES[mid]; if (!M || SPECIES[id]) return;
  const [fam, st] = M.art;
  M.evo = [lv, id];
  for (const k of ['hp', 'atk', 'def', 'spd']) M.base[k] = Math.round(M.base[k] * 0.88);
  M.catch = Math.max(M.catch || 0, 90);
  delete M.mystic;
  addSpecies([[id, Object.assign({ types: M.types.slice(), art: [fam, st + 1], catch: 30, xp: 220, learn: M.learn.concat([[lv, sig]]) }, o)]]);
  const old = ART[fam];
  ART[fam] = (p, s) => s === st + 1 ? artFn(p) : old(p, s);
}
addThirdStage('fiercoil', 44, 'gibberfang', 'fiercestrike', { name: 'Gibberfang', base: { hp: 86, atk: 118, def: 76, spd: 108 },
  dex: 'It lies among the gibber stones of the inland plains. Its head turns dark in winter to soak up the sun, and it strikes so fast the stones are still rattling after it has gone.' }, gibberfangArt);
addThirdStage('devilash', 46, 'nightgnash', 'bonecrunch', { name: 'Nightgnash', base: { hp: 102, atk: 120, def: 86, spd: 76 },
  dex: 'A giant devil from the ice age. Its screech carries for miles on still nights, and its ears flush red as embers when it is cross.' }, nightgnashArt);
addThirdStage('dingorra', 45, 'moonhowl', 'packhowl', { name: 'Moonhowl', base: { hp: 90, atk: 108, def: 80, spd: 110 }, mystic: '#d8e4ff',
  dex: 'When the full moon rises it sits on the highest dune and howls, and every dingo in the country answers. Its fur glows faintly in the moonlight.' }, moonhowlArt);
if (SPECIES.moonhowl && !SPECIES.moonhowl.types.includes('Spirit')) SPECIES.moonhowl.types = [SPECIES.moonhowl.types[0], 'Spirit'];
function gibberfangArt(p) {
  const bd = '#b8904e', dk = '#7a5a2e', hd = '#2e241c', hd2 = '#4a3a2a', bl = '#f0e0a8', st = '#9a4e2e', st2 = '#c8784a';
  // gibber stones on the ground
  for (const [x, y, r] of [[6, 60, 3.4], [13, 61.4, 2.4], [56, 61, 3], [62, 58.6, 1.8], [46, 62, 2]]) { p.e(x, y, r, r * 0.65, st); p.e(x - r * 0.3, y - r * 0.25, r * 0.4, r * 0.22, st2); }
  // the tail and two big coils on the ground
  p.ln([50, 58, 58, 55, 62, 49, 60, 44], 3, dk); p.ln([50, 58, 58, 55, 62, 49, 60, 44], 1.8, bd);
  p.e(32, 56, 22, 6.4, dk); p.e(32, 55.2, 20.6, 5, bd); p.e(30, 57.6, 14, 1.6, bl);
  p.e(38, 48.6, 15, 5.4, dk); p.e(38, 47.8, 13.6, 4.2, bd);
  // the neck rears up in an S, banded darker
  const S = [44, 46, 50, 38, 48, 28, 40, 22, 30, 20];
  p.ln(S, 9, dk); p.ln(S, 7, bd); p.ln([43, 44, 47.6, 37, 45.4, 29], 2.4, bl);
  for (const [x, y, a] of [[49, 41, 0.3], [49, 32, -0.6], [43, 24, -1.2], [36, 21, -1.5]]) p.e(x, y, 3.4, 1, dk, a);
  // a long glossy dark head, jaws wide, long fangs
  p.p([34, 16, 24, 13.6, 14, 14, 6, 17, 4, 19, 14, 21, 26, 23, 34, 23], hd);
  p.e(22, 16, 7, 2, hd2, -0.1);
  p.p([4, 19, 14, 21, 26, 23, 22, 26, 12, 29, 5, 27], '#a8343a');
  p.p([6, 27, 12, 29, 22, 26, 24, 28.6, 14, 32, 6, 30], hd);
  p.p([6.6, 19.4, 7.4, 24.4, 8.4, 19.6], '#f6f0e0'); p.p([10.6, 20, 11.4, 24.4, 12.4, 20.2], '#f6f0e0');
  p.eye(20, 17, 1.8, '#e07a30');
  p.ln([14, 15.4, 23, 14.6], 1, '#1a1410');
}
function nightgnashArt(p) {
  const fur = '#2c262a', fd = '#151116', hi = '#463e46', wh = '#f2ede4', ear = '#e8606e', mouth = '#8a2232', tooth = '#f8f4e8';
  // stumpy fat tail and the far legs
  p.ln([54, 40, 61, 44, 62, 50], 6, fd);
  p.ln([50, 50, 52, 57, 50, 61], 7.5, fd); p.ln([30, 48, 31, 55, 30, 61], 7, fd);
  // a big barrel of a body with a white rump band
  p.b(40, 42, 19, 13, fur); p.e(44, 33, 12, 3.4, hi, -0.1);
  p.ln([54, 31, 58, 41], 3.2, wh);
  p.ln([40, 52, 40, 61], 7, fur);
  p.ln([22, 46, 22, 54, 20, 61], 7.5, fur);
  // ears flushed red
  for (const [x, y] of [[13, 19], [27, 20]]) { p.ci(x, y, 5, fur); p.ci(x, y + 0.6, 3, ear); }
  // a huge head, jaws gaping wide, and the white chest crescent
  p.b(18, 31, 14, 12, fur); p.e(20, 24.6, 8, 2.6, hi);
  p.p([8, 44, 18, 47, 30, 45, 28, 48.4, 18, 50.4, 8, 47.4], wh);
  p.p([2, 30, 14, 29, 22, 34, 14, 42, 3, 44, 0, 37], mouth);
  p.p([0, 28, 12, 26, 20, 30, 14, 33, 2, 33], fur);
  p.p([0, 41, 14, 40, 20, 38, 16, 45, 4, 46], fur);
  p.e(1.6, 29, 2.2, 1.8, '#d07080');
  for (const x of [3, 6.4, 9.8]) { p.p([x, 33, x + 1, 36, x + 2, 33], tooth); p.p([x, 41, x + 1, 38, x + 2, 41], tooth); }
  p.eye(17, 26.6, 1.9, '#c8303a');
  p.ln([12, 23.4, 20, 25.2], 1.3, fd);
}
function moonhowlArt(p) {
  const fur = '#d8904a', fd = '#a8642c', lt = '#f2c890', wh = '#fbf4e6', dk = '#5a3418', moon = '#f4ecc0', mist = '#c8d8f8';
  // a big moon rising behind
  p.ci(50, 14, 10, moon); p.ci(46, 11, 2, '#e4dca8'); p.ci(53, 18, 1.4, '#e4dca8'); p.ci(51, 9, 1, '#e4dca8');
  // spirit mist trailing off the tail
  p.wisp(58, 56, 10, -0.6, mist); p.wisp(61, 50, 8, -0.9, '#e8f0ff');
  // sitting: tail curled round, haunch, back paw
  p.ln([48, 57, 56, 58, 60, 52], 5, fur); p.ci(60, 51, 3, wh);
  p.b(44, 50, 12, 10, fur); p.e(41, 60, 7, 2, fd); p.e(38, 60.4, 3.6, 1.6, wh);
  // body leaning up to the head, pale chest
  p.p([30, 30, 44, 38, 54, 48, 46, 58, 30, 52, 24, 40], fur);
  p.ln([34, 46, 35, 60], 5.6, fd); p.ln([35, 55, 35, 60], 5, wh);
  p.ln([28, 44, 28, 60], 6, fur); p.ln([28, 55, 28, 60], 5.4, wh);
  p.e(27, 40, 6, 9, lt);
  // neck and head raised, muzzle to the sky, howling
  p.ln([30, 38, 25, 26, 21, 17], 8, fur);
  p.p([22, 12, 27, 2, 29, 13], fur); p.p([23.4, 11, 26.6, 5, 27.4, 12], '#e8b090');
  p.b(20, 16, 7, 6.4, fur);
  p.p([16, 12, 9, 2, 5.6, 4.4, 12.4, 15], fur); p.ci(7, 3, 1.4, '#2a1a10');
  p.p([12.4, 15, 5.6, 4.4, 3.6, 8, 13, 18], '#6a2a2a');
  p.p([13, 18, 3.6, 8, 3, 10.4, 13.6, 20.6], fur);
  p.e(22, 21, 4, 3, lt);
  p.ln([16, 12.6, 19.4, 12], 1.1, dk);
  for (const [x, y] of [[40, 40], [46, 46], [36, 34]]) p.star(x, y, 1, '#fff8e0');
}

/* =========================================================
   PSEUDO-LEGENDARY LINES (v80)
   Rare, slow-growing lines in the Platinum mould: they evolve later than the starters
   (at 30 and 50) and their stats add up to about 300, 420 and 600 (all six, Magic and
   Warding included). The new lines, plus a signature line each for Kestrel (the
   wedge-tailed eagle), Crake (the funnel-web spider; the kangaroo line was his until 07/12/2026 and is a
   normal line again) and Jarrah (the crocodile). The storm cloud line (Hectorus) stepped down to a normal
   line on 07/12/2026 to cut the Sky pseudo-legendaries; the clockwork Dynamech line (newlines.js) took its place.
   This runs before routes.js and dungeons.js work out trainer teams with evolvedFor.
   ========================================================= */
const PSEUDO_LINES = [
  ['kindlet', 'smoulderkite', 'firebrand'], ['yowlet', 'yowlurk', 'yowrath'],
  ['glintseed', 'starstride', 'skywarden'], ['wedgling', 'wedgetalon', 'aquilarch'], ['redbit', 'redfang', 'funnelord'],
  ['snapling', 'saltjaw', 'crocodread']
];
const PSEUDO_BASE = {
  kindlet: { hp: 45, atk: 54, def: 41, spd: 63, mag: 54, wrd: 43 },
  smoulderkite: { hp: 63, atk: 76, def: 54, spd: 87, mag: 83, wrd: 57 },
  firebrand: { hp: 85, atk: 120, def: 78, spd: 115, mag: 120, wrd: 82 },
  cumulet: { hp: 43, atk: 45, def: 43, spd: 63, mag: 61, wrd: 45 },
  stormbank: { hp: 62, atk: 71, def: 62, spd: 82, mag: 80, wrd: 63 },
  hectorus: { hp: 90, atk: 100, def: 85, spd: 105, mag: 135, wrd: 85 },
  yowlet: { hp: 59, atk: 63, def: 50, spd: 43, mag: 40, wrd: 45 },
  yowlurk: { hp: 84, atk: 92, def: 70, spd: 55, mag: 55, wrd: 64 },
  yowrath: { hp: 111, atk: 136, def: 96, spd: 70, mag: 86, wrd: 101 },
  glintseed: { hp: 48, atk: 45, def: 48, spd: 62, mag: 49, wrd: 48 },
  starstride: { hp: 62, atk: 66, def: 64, spd: 79, mag: 80, wrd: 69 },
  skywarden: { hp: 86, atk: 98, def: 88, spd: 108, mag: 125, wrd: 95 },
  wedgling: { hp: 46, atk: 58, def: 42, spd: 56, mag: 54, wrd: 44 },
  wedgetalon: { hp: 64, atk: 84, def: 57, spd: 78, mag: 78, wrd: 59 },
  aquilarch: { hp: 95, atk: 130, def: 84, spd: 115, mag: 90, wrd: 86 },
  redbit: { hp: 44, atk: 62, def: 44, spd: 62, mag: 46, wrd: 42 },
  redfang: { hp: 62, atk: 88, def: 62, spd: 84, mag: 62, wrd: 62 },
  funnelord: { hp: 90, atk: 135, def: 92, spd: 105, mag: 88, wrd: 90 },
  snapling: { hp: 49, atk: 57, def: 51, spd: 37, mag: 53, wrd: 53 },
  saltjaw: { hp: 72, atk: 85, def: 77, spd: 46, mag: 66, wrd: 74 },
  crocodread: { hp: 105, atk: 135, def: 110, spd: 65, mag: 80, wrd: 105 }
};
for (const line of PSEUDO_LINES) line.forEach((id, i) => {
  const sp = SPECIES[id]; if (!sp) return;
  sp.base = Object.assign({}, PSEUDO_BASE[id]); sp.catch = 45; sp.xp = [60, 145, 270][i]; sp.pseudo = true;
  if (i < 2) sp.evo = [i ? 50 : 30, line[i + 1]];
});
// the storm cloud line keeps its six-stat shape, but grows and catches like a normal line (18 and 38)
for (const id of ['cumulet', 'stormbank', 'hectorus']) if (SPECIES[id]) SPECIES[id].base = Object.assign({}, PSEUDO_BASE[id]);

