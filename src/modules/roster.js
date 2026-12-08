/* =========================================================
   ROSTER UPDATE: four new lines
   - Boomerang wallaby (Brawl/Sky): Rangling > Wallarang > Crescentail
   - Didgeridoo log (Bush/Earth): Didgelet > Dronewood
   - Willy-willy dust devil spirit (Sky/Earth): Dustling > Willywraith
   - Opal-backed gecko (Earth/Volt): Geckopal > Opalisk (Opal Shift)
   ========================================================= */
Object.assign(MOVES, {
  rangback: { name: 'Rangback', type: 'Sky', pow: 45, acc: 95, pp: 15, rang: true },
  hollowhum: { name: 'Hollow Hum', type: 'Bush', pow: 70, acc: 100, pp: 15, sec: { stat: 'def', n: -1, p: 0.4 } },
  rumbledrone: { name: 'Rumble Drone', type: 'Earth', pow: 0, acc: 100, pp: 15, eff: { stat: 'atk', n: -2 }, desc: 'A rumbling drone that shakes the foe\'s nerve. Sharply lowers its Attack.' },
  deepdrone: { name: 'Deep Drone', type: 'Earth', pow: 0, acc: 75, pp: 10, eff: { status: 'slp' }, desc: 'A slow, hypnotic drone that lulls the foe to sleep for a few turns.' },
  willywhirl: { name: 'Willy-Willy', type: 'Sky', pow: 80, acc: 90, pp: 10, sec: { stat: 'acc', n: -1, p: 0.3 } },
  opalglint: { name: 'Opal Glint', type: 'Volt', pow: 75, acc: 100, pp: 15, sec: { stat: 'acc', n: -1, p: 0.3 } },
  // Spirit moves: the legends
  spiritgrip: { name: 'Spirit Grip', type: 'Spirit', pow: 60, acc: 100, pp: 20 },
  wraithwail: { name: 'Wraith Wail', type: 'Spirit', pow: 80, acc: 100, pp: 15, sec: { stat: 'def', n: -1, p: 0.2 } },
  ancientecho: { name: 'Ancient Echo', type: 'Spirit', pow: 95, acc: 90, pp: 10 },
  eerieglow: { name: 'Eerie Glow', type: 'Spirit', pow: 0, acc: 100, pp: 20, eff: { stat: 'acc', n: -1 }, desc: 'A cold, ghostly light that blurs the foe\'s vision. Lowers its accuracy.' },
  // Frost moves: the alpine high country
  frostnip: { name: 'Frost Nip', type: 'Frost', pow: 40, acc: 100, pp: 30, sec: { stat: 'spd', n: -1, p: 0.1 } },
  snowflurry: { name: 'Snow Flurry', type: 'Frost', pow: 60, acc: 100, pp: 20 },
  icicledrop: { name: 'Icicle Drop', type: 'Frost', pow: 75, acc: 95, pp: 15 },
  blizzard: { name: 'Blizzard', type: 'Frost', pow: 95, acc: 85, pp: 5, fx: 'proj', sec: { stat: 'spd', n: -1, p: 0.3 } },
  hibernate: { name: 'Hibernate', type: 'Frost', pow: 0, acc: 0, pp: 15, eff: { stat: 'def', n: 2, self: true }, desc: 'Curls up tight under a blanket of snow. Sharply raises Defence.' }
});
Object.assign(MOVE_INFO, {
  spiritgrip: 'Seizes the foe with an unseen, icy grip.',
  wraithwail: 'An eerie wail from beyond. It chills the foe to the bone.',
  ancientecho: 'Calls up an echo from the first age of the Reach.',
  frostnip: 'A biting nip of frost.',
  snowflurry: 'Whirls a flurry of stinging snow at the foe.',
  icicledrop: 'Drops sharp icicles on the foe from above.',
  blizzard: 'Buries the foe in a howling alpine blizzard.',
  rangback: 'Whips its boomerang out in a wide, whirling arc.',
  hollowhum: 'A deep droning hum that rattles the foe to the bone.',
  willywhirl: 'Whips up a spinning column of red dust around the foe.',
  opalglint: 'Flashes every colour of its opal back to dazzle the foe.'
});

addSpecies([
  ['rangling', { name: 'Rangling', types: ['Brawl'], base: { hp: 44, atk: 56, def: 40, spd: 62 }, evo: [25, 'wallarang'], art: ['boomerang', 0], catch: 130, xp: 64,
    learn: L(1, 'jab', 1, 'stare', 6, 'quickhop', 10, 'rangback', 15, 'tailkick', 20, 'swoop', 26, 'flockrush', 32, 'starpunch', 38, 'dartdive', 44, 'skystrike'),
    dex: 'It carries a little boomerang everywhere and practises throwing it all day. Most throws end with it hopping off to fetch it.' }],
  ['wallarang', { name: 'Wallarang', types: ['Brawl', 'Sky'], base: { hp: 62, atk: 80, def: 56, spd: 86 }, evo: [36, 'crescentail'], art: ['boomerang', 1], catch: 60, xp: 140,
    learn: L(1, 'jab', 1, 'stare', 6, 'quickhop', 10, 'rangback', 15, 'tailkick', 20, 'swoop', 26, 'flockrush', 32, 'starpunch', 38, 'dartdive', 44, 'skystrike'),
    dex: 'It can throw its boomerang around a gum tree and catch it on the way back without even looking.' }],
  ['crescentail', { name: 'Crescentail', types: ['Brawl', 'Sky'], base: { hp: 78, atk: 108, def: 70, spd: 112 }, art: ['boomerang', 2], catch: 35, xp: 230, mystic: '#ffe880',
    learn: L(1, 'jab', 1, 'stare', 6, 'quickhop', 10, 'rangback', 15, 'tailkick', 20, 'swoop', 26, 'flockrush', 32, 'starpunch', 38, 'dartdive', 44, 'skystrike'),
    dex: 'Its glowing crescent boomerang circles it like a little moon. Once thrown, it always comes home.' }],
  ['didgelet', { name: 'Didgelet', types: ['Bush', 'Earth'], base: { hp: 52, atk: 46, def: 58, spd: 34 }, evo: [30, 'dronewood'], art: ['didgeridoo', 0], catch: 120, xp: 66,
    learn: L(1, 'bump', 1, 'hunker', 6, 'leafflick', 10, 'rumbledrone', 15, 'mudsplash', 20, 'hollowhum', 26, 'deepdrone', 32, 'barkbash', 38, 'burrowbash', 44, 'monolith'),
    dex: 'Termites hollowed out this log from the inside. When the wind blows through it, it drones so deeply the ground hums.' }],
  ['dronewood', { name: 'Dronewood', types: ['Bush', 'Earth'], base: { hp: 92, atk: 84, def: 98, spd: 52 }, art: ['didgeridoo', 1], catch: 45, xp: 205, mystic: '#ffd080',
    learn: L(1, 'bump', 1, 'hunker', 6, 'leafflick', 10, 'rumbledrone', 15, 'mudsplash', 20, 'hollowhum', 26, 'deepdrone', 32, 'barkbash', 38, 'burrowbash', 44, 'monolith'),
    dex: 'A great hollow trunk banded with ochre lichen. Its drone carries for kilometres and sends anyone listening into a deep, peaceful sleep.' }],
  ['dustling', { name: 'Dustling', types: ['Spirit', 'Earth'], base: { hp: 48, atk: 60, def: 44, spd: 74 }, evo: [48, 'willywraith'], art: ['dustdevil', 0], catch: 90, xp: 130,
    learn: L(1, 'winggust', 1, 'stare', 8, 'mudsplash', 14, 'swoop', 20, 'spiritgrip', 28, 'sandblast', 34, 'willywhirl', 40, 'wraithwail', 46, 'dartdive', 52, 'ancientecho'),
    dex: 'A spinning puff of red dust with two glowing grains for eyes. It is not an animal at all, yet it follows travellers for hours.' }],
  ['willywraith', { name: 'Willywraith', types: ['Spirit', 'Earth'], base: { hp: 76, atk: 104, def: 68, spd: 118 }, art: ['dustdevil', 1], catch: 30, xp: 245, mystic: '#ff9a5a',
    learn: L(1, 'winggust', 1, 'stare', 8, 'mudsplash', 14, 'swoop', 20, 'spiritgrip', 28, 'sandblast', 34, 'willywhirl', 40, 'wraithwail', 46, 'dartdive', 52, 'ancientecho'),
    dex: 'The spirit of the Red Centre\'s wind: a towering willy-willy with burning red-sand eyes. It strips the desert bare wherever it dances.' }],
  ['geckopal', { name: 'Geckopal', types: ['Earth', 'Volt'], base: { hp: 46, atk: 50, def: 48, spd: 64 }, evo: [32, 'opalisk'], art: ['opalgecko', 0], catch: 110, xp: 70, opalShift: true,
    learn: L(1, 'swipe', 1, 'staticsnap', 6, 'zap', 10, 'digclaw', 15, 'quickhop', 20, 'opalglint', 26, 'tremor', 32, 'glidespark', 38, 'burrowbash', 44, 'thunderclap'),
    dex: 'It lives in the opal fields near Opal Ridge. The opal on its back shifts colour, and its type changes to match whatever move it uses.' }],
  ['opalisk', { name: 'Opalisk', types: ['Earth', 'Volt'], base: { hp: 74, atk: 92, def: 78, spd: 102 }, art: ['opalgecko', 1], catch: 40, xp: 215, mystic: '#9af8ff', opalShift: true,
    learn: L(1, 'swipe', 1, 'staticsnap', 6, 'zap', 10, 'digclaw', 15, 'quickhop', 20, 'opalglint', 26, 'tremor', 32, 'glidespark', 38, 'burrowbash', 44, 'thunderclap'),
    dex: 'Its whole back is one living opal, flashing with fire. Every move it makes reshapes its very nature to match.' }]
]);

/* --- boomerang wallaby: a lean wallaby that throws a real boomerang --- */
// a boomerang: apex at (x, y), arms opening in direction a, each `len` long
const drawRang = (p, x, y, a, len, col, hi, w = 2.6) => {
  for (const da of [-0.95, 0.95]) {
    const mx = x + Math.cos(a + da * 0.6) * len * 0.55, my = y + Math.sin(a + da * 0.6) * len * 0.55;
    const ex = x + Math.cos(a + da) * len, ey = y + Math.sin(a + da) * len;
    p.ln([x, y, mx, my, ex, ey], w, col);
    if (hi) p.ln([x, y, mx, my], 1, hi);
  }
};
ART.boomerang = (p, s) => {
  const no = '#2e2220', inn = '#e8a890';
  if (s === 0) {
    // Rangling: a young wallaroo clutching its first boomerang (slate-grey fur, so it never reads as a Joeling)
    const fu = '#7c7684', fd = '#55505e', lt = '#cfc6cc', wd = '#c8904a', wl = '#f0c878';
    p.ln([40, 56, 50, 58, 58, 57], 3, fd);
    p.e(31, 60, 9, 2.4, fd);
    p.b(36, 49, 9, 10, fu); p.e(33, 51, 5, 7, lt);
    p.e(31, 22, 3, 8, fu, -0.25); p.e(31, 23, 1.5, 5.5, inn, -0.25); p.e(38, 21, 3, 8, fu, 0.2); p.e(38, 22, 1.5, 5.5, inn, 0.2);
    p.b(29, 34, 8, 7, fu); p.b(22, 37, 5.5, 4, fu); p.e(23, 39, 3.5, 1.8, lt);
    p.ln([23, 35, 29, 36], 1, lt);
    p.e(17, 36, 1.8, 1.4, no);
    p.eye(28, 32, 2);
    drawRang(p, 12, 47, 0, 12, '#a86a34', wl, 3.2);
    p.ln([29, 44, 22, 43], 2.4, fu); p.ln([29, 49, 22, 51], 2.4, fu);
    p.ci(21, 42, 2.2, fd); p.ci(21, 52, 2.2, fd);
  } else if (s === 1) {
    // Wallarang: winding up to throw, boomerang raised high behind its head
    const fu = '#6c6678', fd = '#484454', lt = '#c8c0c8', wd = '#c8904a', wl = '#f0c070';
    p.ln([40, 52, 51, 56, 60, 58], 3.2, fd);
    p.ln([34, 30, 41, 22, 46, 14], 3.4, fu);
    drawRang(p, 50, 5, 2.4, 10, wd, wl, 3);
    p.ci(47, 13, 2.6, fd);
    p.e(30, 61, 10, 2.4, fd); p.b(38, 51, 7, 9, fu);
    p.b(34, 38, 9, 13, fu, -0.15); p.e(31, 40, 5.5, 9, lt, -0.15);
    p.e(31, 8, 3, 7.5, fu, -0.2); p.e(31, 9, 1.5, 5, inn, -0.2); p.e(37, 8, 3, 7.5, fu, 0.2); p.e(37, 9, 1.5, 5, inn, 0.2);
    p.b(28, 19, 7.5, 7, fu); p.b(20, 22, 5.5, 4, fu); p.e(21, 24, 3.5, 1.8, lt);
    p.ln([21, 20, 27, 21], 1, lt);
    p.e(15, 21, 1.9, 1.5, no);
    p.eye(26, 17, 2); p.ln([22, 14, 29, 15], 1.3, fd);
    p.ln([28, 31, 22, 35, 17, 34], 3, fu); p.ci(16, 34, 2.2, fd);
    p.ln([56, 2, 60, 6], 1, '#f8e8c0'); p.ln([42, 2, 39, 6], 1, '#f8e8c0');
  } else {
    // Crescentail: its glowing boomerang orbits it like a little moon and it reaches out to catch it
    const rd = '#5c628a', rdd = '#3c4064', ch = '#d8d4ea', gl = '#ffe880', gw = '#fffbe0';
    const orbit = (front) => {
      for (let a = 0; a < 18; a++) {
        const t = a / 18 * Math.PI * 2;
        if ((Math.sin(t) >= 0) !== front) continue;
        p.ci(34 + Math.cos(t) * 28, 36 + Math.sin(t) * 9 - Math.cos(t) * 7, 0.9, gl);
      }
    };
    orbit(false);
    p.ln([40, 52, 51, 56, 60, 58], 3.4, rdd);
    p.e(30, 61, 11, 2.6, rdd); p.b(38, 51, 8, 9, rd);
    p.b(34, 37, 10, 14, rd, -0.15); p.e(31, 39, 6, 10, ch, -0.15);
    p.ln([28, 34, 31, 39, 29, 45], 1.2, gl);
    p.e(31, 7, 3.2, 8, rd, -0.2); p.e(31, 8, 1.6, 5, '#f0c8dc', -0.2); p.e(38, 7, 3.2, 8, rd, 0.2); p.e(38, 8, 1.6, 5, '#f0c8dc', 0.2);
    p.b(28, 18, 8, 7.5, rd); p.b(20, 21, 6, 4.5, rd); p.e(21, 23, 3.8, 2, ch);
    p.ln([21, 19, 27, 20], 1, ch);
    p.e(14, 20, 2, 1.6, '#2e2220');
    p.glowEye(26, 16, 2.2, gl); p.ln([22, 12.5, 30, 13.5], 1.4, rdd);
    p.ln([28, 31, 21, 34, 16, 29], 3.8, rd); p.ci(15, 28, 2.6, rdd);
    orbit(true);
    // the glowing crescent boomerang, whirling back round its orbit
    drawRang(p, 50, 25, 0.3, 11, gl, gw, 3.4);
    p.ln([62, 18, 63, 24], 1, gw); p.ln([45, 17, 42, 20], 1, gw);
    // a second, spare boomerang tucked against its chest
    drawRang(p, 25, 44, -0.4, 7, '#c8904a', '#f0c070', 2.2);
    for (const [x, y] of [[8, 8], [48, 6], [62, 34]]) p.star(x, y, 1.6, gw);
  }
};

/* --- didgeridoo log: a termite-hollowed log that drones --- */
ART.didgeridoo = (p, s) => {
  if (s === 0) {
    const bk = '#8a5a34', bd = '#6a4024', bl = '#b07a4a', ho = '#2a160e', lf = '#6aa040', sw = '#e8d8b0';
    p.r(28, 50, 4, 7, bd); p.r(43, 49, 4, 7, bd); p.r(26, 56, 7, 2, bd); p.r(42, 55, 7, 2, bd);
    p.e(36, 44, 18, 8.5, bk, -0.1);
    for (const x of [27, 33, 39, 45, 50]) p.ln([x, 37 - (x - 36) * 0.1, x + 1, 51 - (x - 36) * 0.1], 1, bd);
    p.e(19, 46, 5, 8, bl, -0.1); p.e(19, 46, 3.2, 6, ho, -0.1);
    for (const [x, y] of [[40, 40], [46, 46], [33, 49]]) p.ci(x, y, 1.1, ho);
    p.eye(27, 39, 1.8);
    p.ln([42, 36, 41, 30], 1, lf); p.e(40, 29, 2.2, 1.2, lf, -0.5); p.e(43, 31, 2, 1.1, lf, 0.5);
    p.ln([11, 40, 9, 46, 11, 52], 1, sw); p.ln([6, 37, 3, 46, 6, 55], 1, sw);
  } else {
    // Dronewood: a towering hollow trunk; its drone glows as it rolls out
    const bk = '#7a4a2a', bd = '#5a3218', bl = '#a8703e', ho = '#1e0e08', oc = '#e0a040', gl = '#ffd080', lf = '#5a9a3a';
    p.ln([28, 54, 22, 62], 3, bd); p.ln([35, 56, 35, 63], 3, bd); p.ln([42, 54, 48, 62], 3, bd);
    p.e(34, 38, 11, 20, bk, -0.3);
    for (const y of [30, 38, 46]) p.ln([24, y + 3, 44, y - 3], 1.8, oc);
    p.e(23, 15, 8.5, 6, bl, -0.6); p.e(23, 15, 6, 4, ho, -0.6);
    p.ln([41, 33, 50, 27, 54, 21], 2.4, bd); p.e(55, 19, 3.2, 2, lf, -0.4); p.e(51, 24, 2.4, 1.4, lf, 0.4);
    p.ln([28, 42, 18, 46, 13, 43], 2.4, bd); p.e(12, 42, 2.8, 1.6, lf, 0.3);
    p.glowEye(29, 26, 2.1, gl);
    for (const [x, y] of [[38, 44], [33, 50], [40, 32]]) p.ci(x, y, 1.2, ho);
    p.ln([12, 6, 8, 14, 11, 23], 1.3, gl); p.ln([6, 3, 1, 14, 5, 27], 1.3, gl);
    for (const [x, y] of [[50, 8], [60, 34], [6, 52]]) p.star(x, y, 1.6, '#fff4d0');
  }
};

/* --- willy-willy: a dust devil spirit with red-sand eyes (no animal base) --- */
ART.dustdevil = (p, s) => {
  if (s === 0) {
    const d1 = '#c8603a', d2 = '#e0884e', d3 = '#a84a2c';
    p.e(33, 59, 9, 1.8, '#c8805a');
    for (let i = 0; i < 6; i++) p.e(32 + Math.sin(i * 1.1) * 1.5, 27 + i * 5.4, 13 - i * 1.8, 3.4, i % 2 ? d1 : d2);
    p.e(33, 57, 2.5, 1.6, d3);
    p.ln([20, 27, 28, 30, 40, 28], 1, d3); p.ln([23, 37, 30, 39, 38, 37], 1, d3); p.ln([28, 47, 32, 48, 36, 46], 1, d3);
    p.glowEye(27, 31, 1.7, '#ffe0a0'); p.glowEye(35, 31, 1.7, '#ffe0a0');
    p.e(49, 22, 2.2, 1.2, '#8a9a4a', 0.6); p.ci(15, 39, 1.2, '#7a5a40'); p.ci(47, 41, 1, '#7a5a40');
  } else {
    // Willywraith: a towering willy-willy, the spirit of the desert wind
    const d1 = '#b8502e', d2 = '#d8784a', d3 = '#8a3a22', lt = '#f0a070', ey = '#ff6a30', ew = '#fff0b0';
    p.e(34, 61, 13, 2, '#c8805a');
    for (let i = 0; i < 10; i++) p.e(32 + Math.sin(i * 0.9) * 2.5, 8 + i * 5.4, 21 - i * 1.8, 3.8, i % 2 ? d1 : d2);
    p.e(34, 58, 3, 1.8, d3);
    for (const [y, w] of [[10, 18], [20, 15], [31, 12], [42, 9], [51, 6]]) p.ln([32 - w, y, 32, y + 2.5, 32 + w, y], 1, y % 2 ? d3 : lt);
    p.p([18, 15, 29, 17, 27, 21, 18, 18], ey); p.p([46, 15, 35, 17, 37, 21, 46, 18], ey);
    p.ci(25, 18, 1.1, ew); p.ci(39, 18, 1.1, ew);
    p.e(32, 27, 4, 2.2, '#4a1a10');
    p.ln([4, 30, 10, 27], 1.4, '#6a4a30'); p.ln([56, 44, 61, 40], 1.4, '#6a4a30');
    p.ci(8, 44, 1.4, '#7a5a40'); p.ci(58, 26, 1.2, '#7a5a40'); p.e(54, 12, 2.4, 1.3, '#8a9a4a', -0.5);
    for (const [x, y] of [[6, 8], [60, 52]]) p.star(x, y, 1.6, ew);
  }
};

/* --- opal-backed gecko: its back is a living opal --- */
ART.opalgecko = (p, s) => {
  const op = ['#7ae0ff', '#ff7ab0', '#ffe060', '#80ff9a', '#a080ff', '#ff9a50'];
  if (s === 0) {
    const sk = '#d8c098', sd = '#b89a70';
    p.ln([43, 48, 52, 50, 58, 46, 57, 41, 53, 42], 3, sd);
    p.e(34, 46, 11, 5.5, sk);
    p.e(35, 43, 8.5, 3, '#2e3a5a');
    for (let i = 0; i < 6; i++) p.ci(28 + i * 3, 43 + (i % 2 ? -0.6 : 0.6), 1.3, op[i]);
    p.ln([28, 49, 24, 55], 1.8, sd); for (const x of [21, 23.5, 26]) p.ci(x, 56, 1.1, sd);
    p.ln([41, 49, 45, 55], 1.8, sd); for (const x of [43, 45.5, 48]) p.ci(x, 56, 1.1, sd);
    p.b(21, 43, 6.5, 5, sk); p.e(15, 45, 3.8, 2.7, sk);
    p.ln([12, 46.5, 19, 47.5], 0.8, sd);
    p.ci(21, 41, 2.7, '#f0e070'); p.r(21, 39, 1, 4, '#1a1a1a');
  } else {
    // Opalisk: a crested gecko whose whole back is a blazing opal
    const sk = '#c8b088', sd = '#9a8058', dk = '#26304c';
    p.ln([44, 46, 55, 51, 62, 45, 60, 36], 3.6, sd); p.gem(60, 35, 2.4, op[0]);
    p.e(34, 44, 15, 7, sk);
    p.e(36, 39.5, 13.5, 4.5, dk);
    for (let i = 0; i < 6; i++) p.p([23 + i * 4.2, 38, 25.2 + i * 4.2, 29 - (i % 2) * 3, 27.4 + i * 4.2, 38], op[i]);
    for (let i = 0; i < 7; i++) p.ci(25 + i * 3.6, 41 + (i % 2 ? -0.8 : 0.8), 1.2, op[(i + 2) % 6]);
    p.ln([26, 49, 20, 56], 2.4, sd); for (const x of [17, 20, 23]) p.ci(x, 57, 1.3, sd);
    p.ln([42, 49, 47, 56], 2.4, sd); for (const x of [45, 48, 51]) p.ci(x, 57, 1.3, sd);
    p.b(19, 41, 8, 6, sk); p.e(12, 43, 4.8, 3.2, sk);
    p.p([16, 36, 20, 28, 24, 36], op[1]); p.p([21, 35, 25, 30, 27, 36], op[3]);
    p.ln([8, 44.5, 17, 46.5], 1, sd);
    p.glowEye(19, 39, 2.4, '#9af8ff');
    for (const [x, y] of [[8, 30], [40, 22], [58, 22]]) p.star(x, y, 1.6, '#ffffff');
  }
};

// the dust devil's final form turns up rarely on the Red Centre Track
addEnc('route10', [{ sp: 'willywraith', min: 48, max: 50, p: 2 }]);
// Geckopal is the Opal Ridge Wildling, so make it a common sight on the road there
dropEnc('route4', ['geckopal', 'rangling']);
addEnc('route4', [{ sp: 'geckopal', min: 18, max: 21, p: 9 }, { sp: 'rangling', min: 18, max: 20, p: 6 }]);

/* =========================================================
   SPIRIT LEGEND: the Bunyawl of Billabong Bend
   A booming spirit of the billabong. It surfaces once you're Champion (the
   post-game legend), and can be battled from the bank.
   ========================================================= */
addSpecies([
  ['bunyawl', { name: 'Bunyawl', types: ['Spirit', 'Reef'], base: { hp: 112, atk: 108, def: 104, spd: 84 }, art: ['bunyip', 0], catch: 3, xp: 300, mystic: '#7af0d8', legendary: true,
    learn: L(1, 'bubblejet', 1, 'stare', 1, 'spiritgrip', 1, 'riptide', 40, 'wraithwail', 45, 'kingtide', 50, 'ancientecho', 56, 'eerieglow'),
    dex: 'The spirit of the billabong. On still nights its booming call rolls across the water, and no one who has seen its glowing eyes has ever agreed on its shape.' }]
]);
ART.bunyip = (p) => {
  const fur = '#5a4c38', fd = '#382e22', fl = '#8a7458', wt = '#2e6aa8', wm = '#4a8ad0', wl = '#9ad0f0', sp = '#7af0d8', tusk = '#f0ead0', rd = '#5a7a3a';
  // reeds at the water's edge
  for (const [x, h] of [[4, 30], [7, 36], [58, 32], [61, 38]]) { p.ln([x, 60, x + 1, h], 1.2, rd); p.e(x + 1, h - 2, 1.3, 3, '#7a5a30'); }
  // shaggy back rising out of the billabong
  p.b(40, 47, 17, 11, fur);
  for (let i = 0; i < 8; i++) p.ln([27 + i * 4, 46, 26 + i * 4, 55], 1.6, fd);
  // long neck and a heavy, dog-like head with tusks
  p.ln([31, 45, 25, 33, 21, 25], 7, fur);
  p.ln([27, 30, 33, 24, 36, 30], 2, fd); p.ln([24, 26, 30, 19, 33, 23], 2, fd);
  p.b(18, 21, 7.5, 6.5, fur);
  p.e(10, 24, 5.5, 3.8, fl);
  p.ci(5, 23, 1.7, '#120e0a');
  p.p([9, 26, 8, 33, 11, 27], tusk); p.p([14, 27, 13, 33, 16, 27], tusk);
  p.ln([12, 17, 22, 15], 1.8, fd);
  p.glowEye(16, 19, 2.2, sp);
  // the water, lapping round it
  p.e(32, 57, 31, 6.5, wt); p.e(32, 56, 27, 4, wm);
  for (const [x0, x1, y] of [[6, 16, 56], [22, 30, 58], [40, 52, 56], [48, 58, 59]]) p.ln([x0, y, x1, y], 1, wl);
  // spirit mist curling off it
  p.wisp(50, 38, 10, -0.7, '#bff4ea'); p.wisp(56, 44, 8, -0.4, '#bff4ea'); p.wisp(30, 40, 7, -1.9, '#bff4ea');
  for (const [x, y] of [[40, 10], [56, 18], [6, 10]]) p.star(x, y, 1.6, '#e0fff8');
};
async function bunyawlTalk() {
  await say('The billabong goes deathly still. Then a great shape rises from the water, eyes glowing like green lanterns...');
  cry('bunyawl'); Game.shake = 16; await wait(30);
  await say('BOOOOM! The Bunyawl\'s call rolls across Billabong Bend!');
  const res = await startBattle({ wild: makeMon('bunyawl', 62), music: 'legend', bg: 'swamp' });
  if (res === 'caught') {
    G.flags.bunyawl = true; World.removeEnt('bunyawl');
    await say('The water settles. Billabong Bend is quiet again, and the spirit of the billabong is travelling with you now.');
  } else if (res === 'win') {
    await say('The Bunyawl sinks back beneath the dark water... but the ripples say it is still down there, waiting.');
  } else if (res === 'run') {
    await say('The Bunyawl watches you from the middle of the billabong.');
  }
}
(function bunyawlLair() {
  const B = MAPS.billabong;
  // a post-game legend: it surfaces once you're Champion (Mum rings about it after the Hall of Fame)
  B.npcs.push({ id: 'bunyawl', x: 17, y: 14, dir: 'down', mon: 'bunyawl', cond: () => G.flags.champion && !G.flags.bunyawl, talk: () => bunyawlTalk() });
  const lady = B.npcs.find(n => n.id === 'pondlady');
  if (lady) {
    const old = lady.text;
    lady.text = () => !G.flags.champion ? old
      : G.flags.bunyawl ? ['The booming has stopped. I almost miss it. Almost.']
        : ['Something huge has been booming in the billabong at night. The old folk say it\'s the Bunyawl, the spirit of the water.', 'If you\'re brave, stand on the bank and see what comes up.'];
  }
})();

/* =========================================================
   FROST: the Snowy Mountains (west of Harbour Heights)
   Alpine high country with snow gums, frosty tussock and the
   Frost-type pygmy possum and snow gum Wildlings.
   ========================================================= */
addSpecies([
  ['snoozum', { name: 'Snoozum', types: ['Frost'], base: { hp: 48, atk: 46, def: 50, spd: 60 }, evo: [46, 'hibernox'], art: ['pygmypossum', 0], catch: 110, xp: 120,
    learn: L(1, 'frostnip', 1, 'grin', 8, 'quickhop', 14, 'snowflurry', 20, 'nectarsip', 26, 'hibernate', 32, 'icicledrop', 40, 'bowlover', 48, 'blizzard'),
    dex: 'A palm-sized possum that sleeps under the snow all winter, curled in a ball of frost. It wakes in spring starving for bogong moths.' }],
  ['hibernox', { name: 'Hibernox', types: ['Frost'], base: { hp: 84, atk: 90, def: 90, spd: 88 }, art: ['pygmypossum', 1], catch: 40, xp: 220, mystic: '#c8f0ff',
    learn: L(1, 'frostnip', 1, 'grin', 8, 'quickhop', 14, 'snowflurry', 20, 'nectarsip', 26, 'hibernate', 32, 'icicledrop', 40, 'bowlover', 48, 'blizzard'),
    dex: 'Its fur glitters with frost that never melts. On winter nights it lights the snowfields with a soft aurora glow.' }],
  ['snowsprig', { name: 'Snowsprig', types: ['Frost', 'Bush'], base: { hp: 54, atk: 50, def: 60, spd: 36 }, evo: [46, 'frostbark'], art: ['snowgum', 0], catch: 110, xp: 120,
    learn: L(1, 'leafflick', 1, 'hunker', 8, 'frostnip', 14, 'sapdrain', 20, 'snowflurry', 26, 'gumleaf', 32, 'icicledrop', 38, 'barkbash', 44, 'vinelash', 50, 'blizzard'),
    dex: 'A snow gum sapling that walks on its roots to find a sunny patch. Its bark peels in streaks of cream, grey and red.' }],
  ['frostbark', { name: 'Frostbark', types: ['Frost', 'Bush'], base: { hp: 94, atk: 92, def: 102, spd: 48 }, art: ['snowgum', 1], catch: 40, xp: 225, mystic: '#e8f8ff',
    learn: L(1, 'leafflick', 1, 'hunker', 8, 'frostnip', 14, 'sapdrain', 20, 'snowflurry', 26, 'gumleaf', 32, 'icicledrop', 38, 'barkbash', 44, 'vinelash', 50, 'blizzard'),
    dex: 'An ancient, twisted snow gum crusted with ice. Its streaked bark glows like sunrise on fresh snow.' }]
]);
ART.pygmypossum = (p, s) => {
  if (s === 0) {
    // Snoozum: a tiny possum curled up in frost, just waking
    const fu = '#aab4d0', fd = '#76809e', lt = '#f2f6ff', ic = '#dff4ff';
    p.e(34, 59, 14, 2.4, '#e8f2f8');
    p.ln([44, 54, 54, 56, 58, 50, 54, 46, 50, 49], 2.4, fd);
    p.b(36, 50, 11, 9, fu); p.e(33, 53, 6, 5, lt);
    p.e(26, 36, 3.4, 3.6, fu); p.e(26, 36.5, 1.8, 2, '#e8b0a8'); p.e(35, 36, 3.2, 3.4, fu); p.e(35, 36.5, 1.6, 1.8, '#e8b0a8');
    p.b(29, 44, 8, 7, fu); p.e(23, 46, 3.5, 2.6, lt);
    p.ci(20, 45, 1.3, '#3a2a2a');
    p.ci(26, 42, 2.4, '#1a1414'); p.r(25, 41, 1, 1, '#ffffff');
    p.r(25, 55, 3, 2, fd); p.r(31, 56, 3, 2, fd);
    for (const [x, y] of [[40, 44], [44, 50], [30, 38], [46, 42]]) p.star(x, y, 1.2, ic);
  } else {
    // Hibernox: frost-furred, with an aurora shimmering above it
    const fu = '#e2ecf6', fd = '#8ea4c0', lt = '#ffffff', au = ['#7af0c0', '#7ac8ff', '#c08aff'];
    au.forEach((c, i) => p.ln([6, 18 + i * 4, 20, 10 + i * 4, 36, 16 + i * 4, 52, 8 + i * 4, 62, 14 + i * 4], 1.6, c));
    p.e(34, 61, 16, 2.4, '#e8f2f8');
    p.ln([46, 52, 56, 54, 61, 46, 57, 40, 52, 43], 3, fd);
    p.b(36, 47, 13, 12, fu); p.e(32, 50, 7, 8, lt);
    for (const [x, y] of [[40, 40], [44, 48], [38, 54], [46, 44]]) p.gem(x, y, 1.5, '#e8fbff');
    p.e(24, 27, 2.8, 3, fu); p.e(24, 27.5, 1.4, 1.6, '#f0c8d0'); p.e(32, 27, 2.6, 2.8, fu); p.e(32, 27.5, 1.3, 1.5, '#f0c8d0');
    p.b(28, 35, 9, 8, fu); p.e(21, 38, 4, 2.8, lt);
    p.ci(17, 37, 1.4, '#3a3a4a');
    p.glowEye(25, 33, 2.9, '#9af0ff');
    p.r(24, 57, 4, 3, fd); p.r(32, 58, 4, 3, fd);
    p.ln([27, 44, 22, 48], 2.2, fu); p.ci(21, 49, 1.6, fd);
    for (const [x, y] of [[8, 34], [58, 30], [12, 54]]) p.star(x, y, 1.6, '#ffffff');
  }
};
ART.snowgum = (p, s) => {
  const streak = ['#f2ece0', '#b8b0a8', '#d8885a', '#9ab0a0'];
  if (s === 0) {
    // Snowsprig: a little walking snow gum sapling
    const lf = '#8aa890', ld = '#5e7a66';
    p.e(32, 60, 15, 2, '#e8f2f8');
    p.ln([29, 52, 22, 59], 2.6, '#9a8a70'); p.ln([35, 52, 42, 59], 2.6, '#9a8a70'); p.ln([32, 52, 32, 60], 2.6, '#9a8a70');
    // a stout streaky trunk with two twiggy arms, so it reads as a little walking tree
    p.ln([32, 53, 31, 40, 32, 27], 10, streak[0]);
    p.ln([29.5, 50, 29, 43], 1.4, streak[2]); p.ln([34.5, 49, 34, 38], 1.4, streak[1]); p.ln([30, 37, 31, 30], 1.4, streak[3]); p.ln([34, 33, 33.5, 28], 1.2, streak[2]);
    p.ln([27, 41, 20, 35, 17, 30], 2.6, streak[1]); p.ln([37, 39, 44, 33, 47, 28], 2.6, streak[1]);
    p.e(16, 28, 4.5, 3.2, lf); p.e(48, 26, 4.5, 3.2, lf);
    p.e(32, 20, 15, 8.5, ld); p.e(26, 18, 9, 6, lf); p.e(38, 18, 9, 6, lf); p.e(32, 14, 8, 4.5, lf);
    for (const [x, y] of [[26, 13.5], [36, 13], [32, 10], [47, 23.5], [16, 25.5]]) p.e(x, y, 3, 1.3, '#f4fbff');
    p.eye(29, 37, 1.7); p.eye(35, 37, 1.7); p.ln([30.5, 42, 32, 43, 33.5, 42], 0.9, '#6a5a48');
  } else {
    // Frostbark: an old, twisted snow gum glazed in ice, its streaked bark glowing like sunrise
    const lf = '#9ab8a8', ld = '#5e7a70', ic = '#dff6ff';
    p.e(32, 61, 18, 2.2, '#e8f2f8');
    p.ln([28, 52, 18, 60], 3, '#8a7a64'); p.ln([36, 52, 46, 60], 3, '#8a7a64'); p.ln([32, 52, 31, 61], 3, '#8a7a64');
    p.ln([32, 54, 28, 42, 34, 30, 30, 20], 8, streak[0]);
    p.ln([30, 50, 27, 42], 1.6, streak[2]); p.ln([33, 46, 34, 34], 1.6, '#ffb070'); p.ln([31, 32, 30, 24], 1.6, streak[3]); p.ln([28, 44, 31, 36], 1.2, streak[1]);
    p.ln([33, 32, 44, 26, 50, 18], 3, streak[0]); p.ln([29, 26, 18, 20, 14, 12], 3, streak[0]);
    p.e(32, 12, 15, 8, ld); p.e(28, 10, 12, 7, lf); p.e(48, 16, 7, 5, lf); p.e(14, 10, 6, 4.5, lf);
    for (const [x, y] of [[24, 6], [36, 6], [48, 12], [12, 8], [30, 14]]) p.e(x, y, 3, 1.4, ic);
    for (const [x, y] of [[44, 26], [18, 20], [50, 18]]) p.ln([x, y, x, y + 4], 1, ic);
    p.glowEye(29, 36, 2.1, '#ffd890');
    for (const [x, y] of [[6, 30], [58, 36], [8, 52]]) p.star(x, y, 1.6, '#ffffff');
  }
};

Object.assign(THEMES, {
  snow: { g: '#eef4f8', gd: '#d4e0ea', gl: '#ffffff', tg: '#b8d0c8', tgd: '#90aca4', tgl: '#dcece6', tree: '#8aa890', treeD: '#5e7a66', treeL: '#b8d0bc', trunk: '#f2eee4', trunkD: '#c8b8a0', path: '#c4ced8', pathD: '#a4b0bc', pathL: '#dde4ec' }
});
BG_EXTRA.snow = {
  sky: ['#9cc0e4', '#eef6fc'], far: '#d8e6f2', ground: '#eef4f8', stripe: '#e2ecf4', plat: '#d4e2ee', rim: '#a8bccc', hi: '#ffffff',
  deco(R) {
    for (const [cx, top] of [[36, 18], [118, 8], [206, 22]]) for (let y = top; y < 64; y++) { const w = Math.round((y - top) * 1.5); R(cx - w, y, w * 2, 1, y < top + 9 ? '#ffffff' : '#8aa0b8'); }
    for (let i = 0; i < 40; i++) R((i * 97) % W, (i * 53) % 70, 1, 1, '#ffffff');
  }
};
Object.assign(LOOKS, {
  skier: { skin: '#f0c8a0', hair: '#c89050', shirt: '#c83a3a', pants: '#2a3a6a', shoes: '#2a2a2a', cap: '#f2f2f2', scarf: '#3a8ae0' }
});

(function buildSnowyMountains() {
  const R12 = {
    route: { id: 'route12', name: 'Snowy Mountains', theme: 'snow', music: 'route', bg: 'snow',
      enc: [
        { sp: 'snoozum', min: 44, max: 46, p: 22 }, { sp: 'snowsprig', min: 44, max: 46, p: 22 },
        { sp: 'hibernox', min: 47, max: 49, p: 6 }, { sp: 'frostbark', min: 47, max: 49, p: 6 },
        { sp: 'mothalune', min: 45, max: 47, p: 12 }, { sp: 'wombastion', min: 45, max: 47, p: 10 },
        { sp: 'echidrill', min: 45, max: 47, p: 8 }, { sp: 'dingorra', min: 45, max: 47, p: 8 }, { sp: 'magswoop', min: 45, max: 47, p: 6 }
      ],
      trainers: [
        { id: 'r12a', cls: 'Skier', name: 'Ingrid', look: 'skier', money: 60, team: [['snoozum', 46], ['frostbark', 47]],
          before: 'Ingrid: Fresh powder and a fresh challenger! Let\'s go!', win: 'Ingrid: Wiped out in the snow...', post: 'Ingrid: Frost Wildlings melt fast against Blaze moves. Bring a fire starter!' },
        { id: 'r12b', cls: 'Alpine Ranger', name: 'Tasman', look: 'ranger', money: 80, items: ['super'], team: [['hibernox', 48], ['wombastion', 47], ['echidrill', 47]],
          before: 'Tasman: Not many make it up here. Show me you\'re ready for the high country.', win: 'Tasman: You\'re made for the mountains.', post: 'Tasman: Snoozums sleep under the snow all winter. Mind where you step!' },
        { id: 'r12c', cls: 'Bushwalker', name: 'Kosci', look: 'hiker', money: 60, team: [['snowsprig', 46], ['dingorra', 47], ['mothalune', 47]],
          before: 'Kosci: Bogong moths fly all the way up here every summer. So did I!', win: 'Kosci: Brr. Beaten and frozen.', post: 'Kosci: Earth and Brawl moves crack Frost types like river ice.' }
      ],
      items: [['super', 3], ['balm', 2], ['swift', 3]] },
    town: { id: 'harbour', name: 'Harbour Heights' }
  };
  for (const t of R12.route.trainers) regTrainer(t, t.items ? { items: t.items } : null);
  const m = routeMap(R12, { map: 'harbour', x: 1, y: 12 });
  m.warps = [{ x: 10, y: 29, to: 'harbour', tx: 1, ty: 12, dir: 'right' }, { x: 11, y: 29, to: 'harbour', tx: 1, ty: 12, dir: 'right' }];
  m.rows[0] = 'T'.repeat(m.rows[0].length);
  m.signs = { '12,27': 'SNOWY MOUNTAINS\nEast: Harbour Heights' };
  m.npcs.push({ id: 'r12top', x: 11, y: 1, dir: 'down', look: 'ranger', text: ['Ranger: This is the roof of the Southern Reach. On a clear day you can see all the way to Harbour Heights.', 'Ranger: Frost Wildlings live nowhere else. Keep them warm and they\'ll keep you cool.'] });
  MAPS.route12 = m;

  // open a snowy track off Harbour Heights' west edge once Crake is beaten
  const H = MAPS.harbour;
  H.rows[12] = '..' + H.rows[12].slice(2);
  H.warps.push({ x: 0, y: 12, to: 'route12', tx: 10, ty: 28, dir: 'up' });
  H.npcs.push({ id: 'snowguard', x: 2, y: 11, dir: 'down', look: 'ranger', text: () => G.flags.crakeFinal
    ? ['Ranger: The track west climbs into the Snowy Mountains. Rug up, Grand Ranger. Frost Wildlings live up there.']
    : ['Ranger: The alpine track is snowed in. Only Grand Rangers are allowed up into the Snowy Mountains.'] });
  H.triggers = (H.triggers || []).concat([{ x: 1, y: 12, w: 1, h: 1, cond: () => !G.flags.crakeFinal,
    run: () => gateBlock('snowguard', 'Ranger: Sorry, the Snowy Mountains are closed until you\'re a Grand Ranger.', 'right') }]);
})();

/* =========================================================
   ROSTER UPDATE: Wildlings born from Aussie things, not animals
   - Billy can (Blaze): Billet > Billyblaze
   - Beach cooler box (Frost, then Frost/Brawl): Icelid > Coolabox
   - Min Min light (Spirit): Mindle > Minmirage
   - Outback windmill (Volt/Earth): Vanelet > Millstorm
   ========================================================= */
Object.assign(MOVES, {
  billyboil: { name: 'Billy Boil', type: 'Blaze', pow: 75, acc: 100, pp: 15, sec: { status: 'brn', p: 0.2 } },
  coldsnap: { name: 'Cold Snap', type: 'Frost', pow: 70, acc: 100, pp: 15, sec: { stat: 'spd', n: -1, p: 0.3 } },
  phantomlight: { name: 'Phantom Light', type: 'Spirit', pow: 75, acc: 100, pp: 15, fx: 'proj', sec: { stat: 'acc', n: -1, p: 0.3 } },
  turbinespin: { name: 'Turbine Spin', type: 'Volt', pow: 75, acc: 95, pp: 15, sec: { status: 'par', p: 0.2 } }
});
Object.assign(MOVE_INFO, {
  billyboil: 'Brews up a rolling boil and splashes the foe with it.',
  coldsnap: 'Slams its icy lid down on the foe.',
  phantomlight: 'Drifts close as a floating light, then flares in the foe\'s eyes.',
  turbinespin: 'Spins its blades into a crackling blur and slams into the foe.'
});
addSpecies([
  ['billet', { name: 'Billet', types: ['Blaze'], base: { hp: 48, atk: 54, def: 56, spd: 44 }, evo: [37, 'billyblaze'], art: ['billy', 0], catch: 120, xp: 68,
    learn: L(1, 'bump', 1, 'hunker', 6, 'embersp', 11, 'heathaze', 16, 'flashhop', 21, 'frillflare', 26, 'billyboil', 32, 'cinderrush', 38, 'kilnheat', 44, 'inferno'),
    dex: 'A dented billy can that hops around old campsites on charred-stick legs, rattling its lid. Whatever is brewing inside smells of smoke and gum leaves.' }],
  ['billyblaze', { name: 'Billyblaze', types: ['Blaze'], base: { hp: 82, atk: 96, def: 88, spd: 66 }, art: ['billy', 1], catch: 45, xp: 195, mystic: '#ffb060',
    learn: L(1, 'bump', 1, 'hunker', 6, 'embersp', 11, 'heathaze', 16, 'flashhop', 21, 'frillflare', 26, 'billyboil', 32, 'cinderrush', 38, 'kilnheat', 44, 'inferno'),
    dex: 'A blackened billy that strides from camp to camp with a burning stick held high, boiling over as it goes. Drovers say its steam whistle carries to the next station.' }],
  ['icelid', { name: 'Icelid', types: ['Frost'], base: { hp: 54, atk: 44, def: 62, spd: 36 }, evo: [34, 'coolabox'], art: ['esky', 0], catch: 120, xp: 68,
    learn: L(1, 'bump', 1, 'hunker', 6, 'frostnip', 11, 'bubblejet', 16, 'shellguard', 21, 'snowflurry', 26, 'coldsnap', 32, 'icicledrop', 38, 'riptide', 44, 'blizzard'),
    dex: 'It waddles down to every beach picnic in its thongs and keeps the drinks icy cold. Leave it in the sun and it sulks until someone tops it up with ice.' }],
  ['coolabox', { name: 'Coolabox', types: ['Frost', 'Brawl'], base: { hp: 92, atk: 84, def: 100, spd: 48 }, art: ['esky', 1], catch: 40, xp: 200, mystic: '#c8f4ff',
    learn: L(1, 'bump', 1, 'hunker', 6, 'frostnip', 11, 'bubblejet', 16, 'shellguard', 21, 'snowflurry', 26, 'coldsnap', 32, 'icicledrop', 38, 'riptide', 44, 'blizzard'),
    dex: 'A burly cooler that stomps about on thick legs, with ice blocks for teeth and fists. Its frosty breath turns the sand around it white, even on the hottest day of summer.' }],
  // the Min Min lights: Spirit/Frost, cold lights that leave frost wherever they hover
  ['mindle', { name: 'Mindle', types: ['Spirit', 'Frost'], base: { hp: 44, atk: 52, def: 42, spd: 70 }, evo: [40, 'minmirage'], art: ['minmin', 0], catch: 60, xp: 90,
    learn: L(1, 'eerieglow', 1, 'frostnip', 8, 'quickhop', 13, 'hailpelt', 18, 'spiritgrip', 23, 'snowflurry', 28, 'phantomlight', 34, 'glowpulse', 38, 'wraithwail', 44, 'blizzard', 50, 'ancientecho'),
    dex: 'A cold light seen over the outback on frosty winter nights. Follow it and it drifts just out of reach, and wherever it hovered, the ground turns white with frost.' }],
  ['minmirage', { name: 'Minmirage', types: ['Spirit', 'Frost'], base: { hp: 72, atk: 104, def: 68, spd: 112 }, art: ['minmin', 1], catch: 25, xp: 215, mystic: '#d8f0ff',
    learn: L(1, 'eerieglow', 1, 'frostnip', 8, 'quickhop', 13, 'hailpelt', 18, 'spiritgrip', 23, 'snowflurry', 28, 'phantomlight', 34, 'glowpulse', 38, 'wraithwail', 44, 'blizzard', 50, 'ancientecho'),
    dex: 'A cluster of icy ghost lights that dance over the frozen plains. Travellers who chase them find themselves back where they started hours later, with frost in their hair.' }],
  ['vanelet', { name: 'Vanelet', types: ['Volt'], base: { hp: 46, atk: 50, def: 52, spd: 56 }, evo: [36, 'millstorm'], art: ['windmill', 0], catch: 130, xp: 66,
    learn: L(1, 'zap', 1, 'hunker', 6, 'staticsnap', 11, 'quickhop', 16, 'sparktrinket', 22, 'tremor', 28, 'turbinespin', 34, 'glidespark', 40, 'burrowbash', 46, 'thunderclap'),
    dex: 'It wanders from paddock to paddock on its lattice legs, spinning in the wind and humming to itself. On stormy nights its blades throw off sparks.' }],
  ['millstorm', { name: 'Millstorm', types: ['Volt', 'Earth'], base: { hp: 78, atk: 98, def: 82, spd: 84 }, art: ['windmill', 1], catch: 45, xp: 195, mystic: '#fff6a0',
    learn: L(1, 'zap', 1, 'hunker', 6, 'staticsnap', 11, 'quickhop', 16, 'sparktrinket', 22, 'tremor', 28, 'turbinespin', 34, 'glidespark', 40, 'burrowbash', 46, 'thunderclap'),
    dex: 'A towering windmill that strides across the plains with its water tank for a belly, drinking in storms. Every turn of its blades throws off lightning, and the bore water it pumps tastes of thunder.' }]
]);

/* --- billy can: a dented camp billy that walks off with its own fire --- */
ART.billy = (p, s) => {
  const tin = '#a8aeb6', tinD = '#80868e', tinL = '#d0d6de', wire = '#5a5e66', fo = '#f87a30', fy = '#f8d040', fr = '#e04a2a', log = '#7a4a2a', logD = '#5a3418', boot = '#3a2418';
  if (s === 0) {
    // charred-stick legs mid-hop: one foot planted, one kicked up behind
    p.ln([27, 50, 25, 55, 21, 59], 3.2, logD); p.e(19.6, 59.8, 3.4, 1.9, boot);
    p.ln([37, 50, 41, 54, 44, 56], 3.2, logD); p.e(45.6, 56.6, 3.2, 1.8, boot);
    // stick arms: one waving a glowing ember, one swinging back
    p.ln([22, 40, 16, 43, 12.5, 38.5], 2.2, logD); p.ci(12, 37.6, 2, boot); p.wisp(11.6, 36, 4.5, -1.9, fo); p.wisp(11.8, 36.2, 2.8, -1.7, fy);
    p.ln([42, 41, 47, 45, 51, 43], 2.2, logD); p.ci(51.6, 42.6, 2, boot);
    // a little flame tuft escaping under the lid
    p.wisp(37, 30.5, 6.5, -1.25, fo); p.wisp(34, 30.5, 4.8, -1.75, fy);
    // the can: body in shade on the right, soot at the bottom, a dent
    p.p([21, 32, 43, 32, 42, 52, 22, 52], tin); p.p([36, 32, 43, 32, 42, 52, 36, 52], tinD);
    p.e(32, 52, 10, 2.4, '#5a5458'); p.p([22, 48, 42, 48, 42, 52, 22, 52], '#6a646a');
    p.ln([25.5, 36, 24.6, 42], 1, tinD);
    // rim, a lid knocked askew like a cap, and the wire handle
    p.e(32, 32, 11, 2.8, tinL); p.e(30, 29.6, 10.4, 2.6, tin, -0.16); p.ci(29.4, 27, 1.6, tinD);
    p.ln([21, 34, 20, 26, 25, 21.5, 35, 21, 41, 24.5, 43, 34], 1.2, wire);
    p.ci(44.5, 25, 2.3, '#f2f6fa'); p.ci(48, 20.5, 1.9, '#e8eef4'); p.ci(46.5, 16, 1.5, '#f2f6fa');
    // face: bright eyes and an open grin
    p.eye(27, 40, 1.9); p.eye(36, 40, 1.9);
    p.e(31.5, 45.4, 2.4, 1.6, '#3a2a2a'); p.e(31.5, 46.3, 1.4, 0.7, '#e06a5a');
    p.star(8, 50, 1.4, '#fff0c0'); p.ci(54, 32, 0.9, fy);
  } else {
    // Billyblaze: a blackened billy striding on log legs, a burning stick held high
    const bk = '#4a4a52', bkL = '#6a6a74', bkD = '#3a3a42';
    // log legs in a long stride, with heavy charred boots
    p.ln([26, 48, 22, 55, 17, 60], 4.2, logD); p.e(15.4, 60.8, 4.4, 2.2, '#2a1a12');
    p.ln([38, 48, 42, 54, 42, 60], 4.2, log); p.e(44.6, 60.8, 4.6, 2.2, '#2a1a12');
    p.ci(23.4, 53.6, 0.9, fo); p.ci(41.4, 53.2, 0.9, fy);
    // back arm brandishing a burning stick like a torch
    p.ln([20, 34, 13, 39, 10, 33], 3.4, logD);
    p.ln([7.5, 40, 12.5, 24], 1.6, log); p.wisp(12.6, 24.5, 7.5, -1.4, fo); p.wisp(12.4, 25, 4.6, -1.65, fy);
    p.ci(10, 32.6, 2.6, '#2a1a12');
    // handle arching behind the flames, then the fire roaring out of the open top
    p.ln([19, 30, 18, 20, 24, 15, 37, 14.5, 44, 19, 45, 30], 1.6, '#8a8a94');
    for (let a = 0; a < 7; a++) p.wisp(22.5 + a * 3.2, 26, 7 + (a % 3) * 2.5, -1.57 + (a - 3) * 0.18, [fo, fy, fr][a % 3]);
    // the lid, blown clean off and tumbling above
    p.e(41, 11.5, 8, 2.2, '#5a5a64', 0.4); p.ci(40.2, 8.8, 1.6, bkD);
    // the can, leaning into its stride
    p.p([19, 26, 45, 28, 43, 50, 20, 49], bk); p.p([38, 27.5, 45, 28, 43, 50, 38, 49.7], bkD);
    p.e(31.5, 49.6, 11.6, 2.8, bkD); p.e(32, 27, 13, 3.4, bkL, 0.08);
    // front arm thrown forward in a fist
    p.ln([44, 35, 51, 40, 56, 36], 3.4, logD); p.ci(56.6, 35.2, 2.8, '#2a1a12');
    // a furnace-grate grin and fierce glowing eyes
    p.p([25, 41, 39, 41.5, 37.5, 45.5, 26.5, 45], '#ff9a30'); p.p([27, 41.3, 37, 41.6, 36, 43.6, 28, 43.3], '#ffe080');
    for (const x of [29, 32, 35]) p.r(x, 41, 1, 4, bkD);
    p.glowEye(27, 35, 2.2, '#ffd040'); p.glowEye(36.5, 35.2, 2.1, '#ffd040');
    p.ln([23.5, 31.5, 30, 33.2], 1.4, '#22222a'); p.ln([33.6, 33.2, 40, 31.6], 1.4, '#22222a');
    for (const [x, y] of [[4, 20], [58, 24], [52, 4]]) p.ci(x, y, 1, fy);
    p.star(6, 50, 1.6, '#fff0c0'); p.star(58, 50, 1.6, '#fff0c0');
  }
};

/* --- beach cooler box: waddles down the beach in its thongs --- */
ART.esky = (p, s) => {
  const wh = '#eef3f8', side = '#c8d4e0', bl = '#3a7ad8', blD = '#2a5aa8', ice = '#d8f6ff', limb = '#a8dcf4', limbD = '#78b4d8', thong = '#e04848';
  if (s === 0) {
    // stubby legs in mid-waddle, wearing red thongs
    p.ln([25, 53, 22.5, 59], 3.2, limb); p.e(21.4, 60.6, 3.8, 1.3, thong);
    p.ln([36, 53, 39.5, 57.5], 3.2, limbD); p.e(41, 58.8, 3.8, 1.3, thong);
    // arms: one hugging an ice cube, one waving hello
    p.ln([46, 42, 51, 44, 54.5, 39.5], 2.6, limbD); p.ci(55, 38.6, 2, limbD);
    // the box: front, side and blue base band
    p.p([17, 37, 43, 37, 43, 55, 17, 55], wh); p.p([43, 37, 50, 33, 50, 51, 43, 55], side);
    p.p([17, 51, 43, 51, 43, 55, 17, 55], bl); p.p([43, 51, 50, 47, 50, 51, 43, 55], blD);
    // lid pushed up at the front like a cap brim, ice peeking out of the gap
    p.p([17, 36.5, 43, 37, 43, 39, 17, 38.6], '#163050');
    for (const x of [20, 27, 35]) p.r(x, 36.6, 3, 2, ice);
    p.p([14, 34, 22, 27.5, 53, 28.5, 46, 35], bl); p.p([14, 34, 46, 35, 46, 37.5, 14, 36.5], blD); p.p([46, 35, 53, 28.5, 53, 31.5, 46, 37.5], '#204a90');
    p.ln([25, 30, 28, 25.5, 38, 25.5, 41, 30], 1.6, '#e8eef4');
    p.ln([17, 43, 11.5, 46, 9.5, 42], 2.6, limb); p.r(5.5, 37.5, 4, 4, ice); p.ci(10, 41.6, 2, limb);
    // face
    p.eye(25, 44, 1.9); p.eye(34, 44, 1.9); p.ln([27.5, 48, 29.5, 49.3, 31.5, 48], 1, '#5a6a80');
    p.e(21.5, 47, 1.6, 1, '#f0b8c8'); p.e(37.5, 47, 1.6, 1, '#f0b8c8');
    p.star(8, 24, 1.8, '#e0f8ff'); p.star(58, 20, 1.6, '#e0f8ff'); p.ci(56, 50, 1, ice);
  } else {
    // Coolabox: a burly cooler that stomps about on thick legs, ice-block fists swinging
    // thick legs in a stomping stride
    p.ln([22, 53, 18.5, 59.5], 4.8, limb); p.e(17, 61, 4.8, 2, limbD);
    p.ln([37, 53, 42, 59], 4.8, limbD); p.e(44, 60.6, 4.8, 2, '#5a94bc');
    // back arm cocked up with an ice-block fist
    p.ln([12, 36, 6, 33, 5.5, 26.5], 4.2, limbD); p.p([2, 21, 9, 20, 10, 26.5, 3, 27.5], ice); p.p([2, 21, 9, 20, 9.4, 22.5, 2.4, 23.5], '#ffffff');
    // the body: front, side and blue bands
    p.p([12, 30, 42, 30, 42, 55, 12, 55], wh); p.p([42, 30, 51, 25, 51, 50, 42, 55], side);
    p.p([12, 50, 42, 50, 42, 55, 12, 55], bl); p.p([42, 50, 51, 45, 51, 50, 42, 55], blD);
    p.p([12, 42, 42, 42, 42, 44, 12, 44], bl); p.p([42, 42, 51, 37, 51, 39, 42, 44], blD);
    // the mouth: a dark gap under the lid, with ice-block teeth top and bottom
    p.p([12, 26, 42, 26, 42, 32, 12, 32], '#163050'); p.p([42, 26, 51, 21, 51, 27, 42, 32], '#102440');
    for (let x = 14; x <= 36; x += 5.5) { p.p([x, 26, x + 1.5, 29, x + 3, 26], '#f0fcff'); p.p([x + 2, 32, x + 3.5, 29.5, x + 5, 32], ice); }
    // the lid slab as a heavy frosted brow, with a carry handle
    p.p([11, 20, 20, 14.5, 54, 14.5, 45, 20], '#4a8ae8'); p.p([11, 20, 45, 20, 45, 26, 11, 26], bl); p.p([45, 20, 54, 14.5, 54, 21, 45, 26], blD);
    p.ln([25, 16, 29, 10.5, 39, 10.5, 43, 15], 2, '#e8eef4');
    p.e(20, 15.6, 3.5, 1, '#f4fcff'); p.e(40, 15.2, 4, 1, '#f4fcff');
    p.glowEye(19, 23, 2, '#7ae8ff'); p.glowEye(32, 23, 2, '#7ae8ff');
    // front arm swinging a punch
    p.ln([42, 37, 49, 42, 54.5, 39.5], 4.2, limb); p.p([53, 35.5, 60, 35, 60.5, 42, 53.5, 42.5], ice); p.p([53, 35.5, 60, 35, 60.2, 37, 53.2, 37.5], '#ffffff');
    // frosty breath and snowflakes
    p.wisp(12, 29, 8, 2.9, '#e0f8ff');
    for (const [x, y] of [[4, 44], [58, 6], [30, 4]]) p.star(x, y, 1.8, '#ffffff');
  }
};

/* --- Min Min light: a cold floating outback ghost light (Spirit/Frost) --- */
ART.minmin = (p, s) => {
  const g1 = '#96d4f4', g2 = '#dcf2ff', core = '#ffffff', trail = '#c4e4ff';
  const orb = (x, y, r) => { p.ci(x, y, r, g1); p.ci(x - r * 0.1, y - r * 0.1, r * 0.78, g2); p.ci(x - r * 0.3, y - r * 0.32, r * 0.36, core); };
  // a six-armed snowflake
  const flake = (x, y, r, c) => { for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3 + 0.3; p.ln([x - Math.cos(a) * r, y - Math.sin(a) * r, x + Math.cos(a) * r, y + Math.sin(a) * r], 0.7, c); } };
  if (s === 0) {
    p.e(32, 60, 8, 1.6, '#7a6a74');
    p.wisp(37, 42, 13, 0.5, trail); p.wisp(36, 38, 10, 0.1, '#b4dcff');
    orb(30, 36, 10);
    // a crown of frost spikes round the top of the light
    for (const [x, y, a] of [[23, 28, -2.4], [27.6, 25.6, -1.9], [32.6, 25.4, -1.3], [37, 27.6, -0.8]]) p.p([x - 1.1, y + 1, x + Math.cos(a) * 4.4, y + Math.sin(a) * 4.4, x + 1.1, y + 1], '#eaf8ff');
    p.eye(26, 36, 1.8); p.eye(33, 36, 1.8); p.ln([28, 41, 29.5, 42, 31, 41], 1, '#5a8ec0');
    for (const [x, y] of [[13, 22], [50, 26], [46, 50], [16, 50]]) flake(x, y, 2, '#eef8ff');
  } else {
    // Minmirage: three lights drifting together over a frozen shimmer
    p.ln([4, 59, 12, 57, 20, 59, 28, 57, 36, 59, 44, 57, 52, 59, 60, 57], 1, '#a8c8e4');
    p.ln([8, 62, 16, 60, 24, 62, 32, 60, 40, 62, 48, 60, 56, 62], 1, '#e4f2ff');
    p.wisp(38, 38, 16, 0.6, trail); p.wisp(16, 26, 9, 0.9, trail); p.wisp(56, 24, 8, 1.3, trail); p.wisp(52, 48, 6, 0.9, trail);
    orb(12, 22, 5); orb(54, 20, 6); orb(50, 46, 3.5);
    orb(31, 33, 11);
    for (const [x, y, a] of [[22.6, 24.6, -2.4], [27.4, 21.6, -1.9], [33, 21.4, -1.3], [38.4, 24, -0.8], [41.4, 29, -0.3]]) p.p([x - 1.2, y + 1, x + Math.cos(a) * 5, y + Math.sin(a) * 5, x + 1.2, y + 1], '#eaf8ff');
    p.glowEye(27, 32, 2.2, '#4aa8e8'); p.glowEye(35, 32, 2.1, '#4aa8e8'); p.ci(31, 39, 1.3, '#3a6a9a');
    p.r(10, 21, 1, 1, '#3a6a9a'); p.r(13, 21, 1, 1, '#3a6a9a'); p.r(52, 19, 1, 1, '#3a6a9a'); p.r(55, 19, 1, 1, '#3a6a9a');
    for (const [x, y] of [[24, 10], [44, 8], [6, 44], [60, 34]]) flake(x, y, 2.2, '#ffffff');
  }
};

/* --- outback windmill: wanders the paddocks on lattice legs, sparks in a storm --- */
ART.windmill = (p, s) => {
  const gal = '#c8ccd4', galD = '#9aa0aa', galK = '#6a6e78', vane = '#e8e0d0', red = '#c84a3a', sp = '#f8e040', foot = '#a09a90';
  // a face-on rotor: blades fanned round the hub like a mane, inside a rim
  const rotor = (cx, cy, R, n) => {
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2 + 0.2, w = 0.5 / n * Math.PI * 2;
      p.p([cx + Math.cos(a - w * 0.35) * 4, cy + Math.sin(a - w * 0.35) * 4, cx + Math.cos(a - w) * R, cy + Math.sin(a - w) * R,
        cx + Math.cos(a + w * 0.7) * R, cy + Math.sin(a + w * 0.7) * R, cx + Math.cos(a + w * 0.3) * 4, cy + Math.sin(a + w * 0.3) * 4], i % 2 ? gal : galD);
    }
    p.ring(cx, cy, R - 0.6, 1.1, galK);
  };
  if (s === 0) {
    // tail vane sticking out behind like a tail, red stripe and all
    p.ln([30, 26, 46, 24], 1.6, galK); p.p([43, 16, 56, 13, 57, 30, 44, 29], vane); p.p([43.4, 21, 56.4, 19, 56.6, 24, 43.6, 25.5], red);
    // lattice legs mid-stride, braced, standing on concrete footings
    p.ln([25, 43, 21, 51, 17, 58], 2.2, galD); p.ln([22.6, 47, 21, 52], 0.9, galK);
    p.ln([32, 43, 37, 49, 41, 55], 2.2, galD); p.ln([34, 46, 38.5, 51], 0.9, galK);
    p.r(13, 57.5, 7, 3, foot); p.r(38.5, 54.5, 7, 3, foot);
    // a slim braced body below the head
    p.p([24, 34, 33, 34, 34, 45, 23, 45], galD); p.ln([24, 44, 32.5, 35.5], 0.9, galK); p.ln([33, 44, 24.5, 35.5], 0.9, galK);
    // pump-rod arms: one reaching up to catch a spark
    p.ln([24, 37, 16, 40, 12, 35], 1.6, galK); p.ci(11.5, 34.4, 1.7, galD);
    p.ln([33, 37, 40, 41, 45, 38], 1.6, galK); p.ci(45.6, 37.6, 1.7, galD);
    p.ln([10, 31, 13, 28, 10, 26, 13, 22], 1.2, sp);
    // the rotor head with a face on the hub
    rotor(28, 22, 13.5, 12);
    p.b(28, 22, 6, 6, '#b8bec8');
    p.eye(25.8, 21.4, 1.5); p.eye(30.4, 21.4, 1.5); p.ln([26.4, 25, 28.2, 25.9, 30, 25], 1, '#4a4e56');
    p.ln([50, 6, 48, 9, 50, 10, 48, 13], 1.2, sp); p.star(6, 48, 1.4, '#fff8c0');
  } else {
    // Millstorm: a storm-charged windmill striding across the plains, water tank for a belly
    const ck = '#5a6070', tank = '#9aa0aa', tankD = '#7a808a';
    for (const [x, y, r] of [[8, 8, 5], [14, 4, 5], [46, 3, 4], [54, 6, 5], [60, 10, 3.5]]) p.ci(x, y, r, ck);
    // tail vane
    p.ln([30, 21, 47, 19], 2, galK); p.p([44, 11, 61, 8, 62, 28, 45, 27], vane); p.p([44.4, 17, 61.4, 15, 61.6, 21, 44.6, 22.5], red);
    // long lattice legs in a stride, on concrete footings
    p.ln([21, 49, 15, 55, 10, 61], 3, galD); p.ln([17.5, 51.5, 13.5, 58], 0.9, galK);
    p.ln([33, 49, 39, 54, 43, 60.5], 3, galD); p.ln([36, 51, 41, 56], 0.9, galK);
    p.r(5.5, 60, 8, 3.5, foot); p.r(40, 59.5, 8, 3.5, foot);
    // the corrugated tank body
    p.p([16, 35, 38, 35, 38, 50, 16, 50], tank); p.p([30, 35, 38, 35, 38, 50, 30, 50], tankD);
    p.e(27, 50, 11, 2.4, tankD); p.e(27, 35, 11, 2.4, '#b8bec8');
    for (const y of [39, 43, 47]) p.ln([16, y, 38, y], 1, '#6a707a');
    // pipe arms, both crackling with lightning
    p.ln([16, 40, 9, 44, 5, 39], 2.6, tankD); p.ci(4.6, 38.4, 2.1, galK); p.ln([4, 36, 2, 32, 5, 30, 3, 25], 1.2, sp);
    p.ln([38, 40, 46, 45, 52, 41], 2.6, tankD); p.ci(52.6, 40.4, 2.2, galK); p.ln([54, 39, 58, 35, 56, 33, 60, 29], 1.2, '#fff8c0');
    // the big rotor head with a fierce face on the hub
    rotor(26, 20, 16, 16);
    p.b(26, 20, 6.6, 6.6, '#b8bec8');
    p.glowEye(23.6, 19.6, 1.9, '#fff060'); p.glowEye(28.6, 19.6, 1.8, '#fff060');
    p.ln([21, 16.4, 25, 17.6], 1.2, '#3a3e46'); p.ln([27.2, 17.6, 31, 16.4], 1.2, '#3a3e46'); p.ln([24, 23.4, 26, 24.2, 28, 23.4], 1, '#3a3e46');
    // lightning crackling across the blades
    p.ln([12, 6, 15, 11, 12, 14, 16, 19], 1.2, '#fff8c0'); p.ln([38, 26, 41, 31, 38, 34], 1.2, sp);
    for (const [x, y] of [[4, 50], [56, 50], [34, 3]]) p.star(x, y, 1.6, '#fff8c0');
  }
};

// where they live
addEnc('route3', [{ sp: 'icelid', min: 12, max: 15, p: 5 }]);
addEnc('route4', [{ sp: 'billet', min: 18, max: 21, p: 6 }, { sp: 'mindle', min: 19, max: 21, p: 2 }]);
addEnc('route5', [{ sp: 'vanelet', min: 24, max: 27, p: 7 }]);
addEnc('route8', [{ sp: 'billyblaze', min: 37, max: 39, p: 4 }, { sp: 'mindle', min: 36, max: 38, p: 3 }]);
addEnc('route9', [{ sp: 'coolabox', min: 40, max: 42, p: 4 }]);
addEnc('route10', [{ sp: 'minmirage', min: 45, max: 47, p: 3 }]);
addEnc('route11', [{ sp: 'coolabox', min: 46, max: 48, p: 4 }]);

/* =========================================================
   ROSTER UPDATE: more Spirit and Frost, fewer Reef
   - Clothesline ghost (Spirit, then Spirit/Plain): Peglet > Hoistergeist
   - Ghost gum (Spirit/Bush): Gumshade > Wraithgum
   - Drop bear (Spirit, then Spirit/Brawl): Dropcub > Dreadrop
   - Icy pole (Frost): Icypip > Frostpole (retired later: old saves swap them for Mindle and
     Minmirage, see RETIRED in legend.js; ART.icypole below is no longer used)
   - Southern lights (Frost, then Frost/Spirit): Auralet > Australis
   - Iceberg (Frost/Earth): Floelet > Bergalith
   ========================================================= */
Object.assign(MOVES, {
  sheetflap: { name: 'Sheet Flap', type: 'Spirit', pow: 45, acc: 100, pp: 25, sec: { stat: 'acc', n: -1, p: 0.2 } },
  dropambush: { name: 'Drop Ambush', type: 'Spirit', pow: 85, acc: 90, pp: 10, sec: { stat: 'def', n: -1, p: 0.3 } },
  hailpelt: { name: 'Hail Pelt', type: 'Frost', pow: 50, acc: 100, pp: 25, fx: 'proj' },
  auroralash: { name: 'Aurora Lash', type: 'Frost', pow: 85, acc: 95, pp: 10, fx: 'proj', sec: { stat: 'atk', n: -1, p: 0.2 } }
});
Object.assign(MOVE_INFO, {
  sheetflap: 'Flaps a ghostly sheet in the foe\'s face.',
  dropambush: 'Drops on the foe from above without a sound.',
  hailpelt: 'Pelts the foe with hard little hailstones.',
  auroralash: 'Whips the foe with a ribbon of cold southern light.'
});
const L_HOIST = L(1, 'bump', 1, 'stare', 6, 'sheetflap', 11, 'quickhop', 16, 'cackle', 21, 'spiritgrip', 27, 'bowlover', 33, 'wraithwail', 39, 'nightwail', 45, 'ancientecho');
const L_GUM = L(1, 'leafflick', 1, 'eerieglow', 6, 'sheetflap', 11, 'sapdrain', 16, 'gumleaf', 22, 'spiritgrip', 28, 'barkbash', 34, 'wraithwail', 40, 'canopydrop', 46, 'ancientecho');
const L_DROP = L(1, 'swipe', 1, 'grin', 6, 'jab', 11, 'sheetflap', 16, 'tailkick', 22, 'spiritgrip', 28, 'onetwo', 34, 'dropambush', 40, 'wraithwail', 46, 'rampage');
const L_ICY = L(1, 'bump', 1, 'hunker', 5, 'frostnip', 10, 'quickhop', 15, 'hailpelt', 20, 'snowflurry', 26, 'coldsnap', 32, 'icicledrop', 38, 'bowlover', 44, 'blizzard');
const L_AURA = L(1, 'frostnip', 1, 'eerieglow', 8, 'hailpelt', 14, 'moonbeam', 20, 'snowflurry', 26, 'spiritgrip', 32, 'auroralash', 38, 'wraithwail', 44, 'blizzard', 50, 'ancientecho');
const L_BERG = L(1, 'bump', 1, 'hunker', 6, 'frostnip', 11, 'mudsplash', 16, 'hailpelt', 21, 'tremor', 27, 'icicledrop', 33, 'spikeroll', 39, 'burrowbash', 45, 'blizzard');
addSpecies([
  ['peglet', { name: 'Peglet', types: ['Spirit'], base: { hp: 44, atk: 50, def: 44, spd: 62 }, evo: [30, 'hoistergeist'], art: ['hoist', 0], catch: 130, xp: 64, learn: L_HOIST,
    dex: 'A bedsheet that blew off the line one windy night and never came back down. It still wears its pegs like a pair of ears.' }],
  ['hoistergeist', { name: 'Hoistergeist', types: ['Spirit', 'Plain'], base: { hp: 74, atk: 96, def: 72, spd: 98 }, art: ['hoist', 1], catch: 45, xp: 190, mystic: '#e8e8ff', learn: L_HOIST,
    dex: 'It spins on its backyard clothesline pole all night, washing flapping. By morning the whole street\'s laundry is folded on the lawn.' }],
  ['gumshade', { name: 'Gumshade', types: ['Spirit', 'Bush'], base: { hp: 52, atk: 50, def: 58, spd: 38 }, evo: [36, 'wraithgum'], art: ['ghostgum', 0], catch: 130, xp: 68, learn: L_GUM,
    dex: 'A pale ghost gum sapling that pulls up its roots after dark and wanders off. By sunrise it has planted itself somewhere new.' }],
  ['wraithgum', { name: 'Wraithgum', types: ['Spirit', 'Bush'], base: { hp: 92, atk: 92, def: 100, spd: 50 }, art: ['ghostgum', 1], catch: 45, xp: 200, mystic: '#e8fff0', learn: L_GUM,
    dex: 'Its white trunk glows under the full moon. Lost bushwalkers who follow its light always find the track again.' }],
  ['dropcub', { name: 'Dropcub', types: ['Spirit'], base: { hp: 50, atk: 60, def: 44, spd: 54 }, evo: [34, 'dreadrop'], art: ['dropbear', 0], catch: 120, xp: 70, learn: L_DROP,
    dex: 'It hangs from gum branches and drops onto anyone who walks underneath. Locals swear it is real. Visitors never believe them.' }],
  ['dreadrop', { name: 'Dreadrop', types: ['Spirit', 'Brawl'], base: { hp: 84, atk: 112, def: 74, spd: 82 }, art: ['dropbear', 1], catch: 40, xp: 205, mystic: '#bfe0ff', auraFx: 'Gloom', learn: L_DROP,
    dex: 'Nobody has ever seen it climb a tree, only fall out of one. Rangers advise wearing a saucepan on your head.' }],
  ['auralet', { name: 'Auralet', types: ['Frost'], base: { hp: 46, atk: 56, def: 44, spd: 66 }, evo: [42, 'australis'], art: ['aurora', 0], catch: 45, xp: 95, learn: L_AURA,
    dex: 'A scrap of the southern lights that drifted too far north. It swims through cold night air, trailing green and pink.' }],
  ['australis', { name: 'Australis', types: ['Frost', 'Spirit'], base: { hp: 80, atk: 110, def: 76, spd: 106 }, art: ['aurora', 1], catch: 20, xp: 230, mystic: '#a0ffd8', learn: L_AURA,
    dex: 'When it spreads its curtain of light, the whole southern sky ripples. Old sailors steered home by it.' }],
  ['floelet', { name: 'Floelet', types: ['Frost', 'Earth'], base: { hp: 58, atk: 54, def: 66, spd: 26 }, evo: [38, 'bergalith'], art: ['berg', 0], catch: 120, xp: 70, learn: L_BERG,
    dex: 'A chunk of ice that broke off a southern glacier with a rock still frozen inside. It plods inland looking for somewhere cold.' }],
  ['bergalith', { name: 'Bergalith', types: ['Frost', 'Earth'], base: { hp: 104, atk: 100, def: 120, spd: 36 }, art: ['berg', 1], catch: 35, xp: 210, mystic: '#e0f8ff', learn: L_BERG,
    dex: 'A walking iceberg with boulders frozen in its chest. Each step leaves a frosty crater. Only a tenth of it ever shows above the snow.' }]
]);

/* --- Hills Hoist ghost: a runaway bedsheet, then a whole spinning clothesline --- */
ART.hoist = (p, s) => {
  const sheet = '#f4f6fa', sheetD = '#d8dcea', peg = '#c8a070', spring = '#8a8e96', stripe = '#c8d8f0';
  if (s === 0) {
    p.e(30, 60.5, 7, 1.3, '#a8a8c0');
    // arms: one corner flung up in a spooky boo, one trailing
    p.p([43, 31, 52, 24, 56.5, 27, 50.5, 34, 44, 39], sheet);
    p.p([21, 32, 12, 31, 8.5, 36, 14, 38.5, 21, 40], sheetD);
    // the sheet: a dome of a head flowing into a wavy hem that trails behind
    p.e(32, 26, 12, 12, sheet);
    p.p([20, 26, 44, 26, 45, 46, 41.5, 49, 37.5, 46.5, 33, 51, 28.5, 47, 24, 52, 20, 48, 15.5, 50, 18, 42], sheet);
    p.ln([25, 22, 23, 47], 1.2, stripe); p.ln([39.5, 22, 41, 45], 1.2, stripe);
    p.r(34, 40, 4, 4, '#e8c8d8'); p.r(34, 40, 4, 1, '#d8a8c0');
    // two clothes pegs clipped on like ears
    p.p([23.5, 17, 26, 15.6, 28, 22.6, 25.4, 23.8], peg); p.ci(26.2, 19.6, 0.9, spring);
    p.p([36.2, 15.6, 38.8, 17, 38.6, 23.8, 36, 22.6], peg); p.ci(37.4, 19.6, 0.9, spring);
    // face: dark eyes and an "ooo"
    p.eye(28, 28, 2.2, '#2a2a40'); p.eye(36, 28, 2.2, '#2a2a40'); p.e(32, 34.2, 1.8, 2.2, '#3a3a50');
    p.wisp(18, 50, 6, 2.4, '#e0e0f0');
    for (const [x, y] of [[10, 18], [54, 46]]) p.star(x, y, 1.5, '#e8e8ff');
  } else {
    // Hoistergeist: a clothesline spirit spinning on its pole, washing for a cloak
    const rod = '#b8bec8', rodD = '#8a909a', sing = '#2a4a9a', singD = '#1e3878';
    // spin lines swirling round the pole
    p.ln([4, 52, 14, 56, 26, 57.5], 1, '#c8c8e8'); p.ln([38, 57.5, 50, 56, 60, 51], 1, '#c8c8e8');
    // the pole: its one leg, hovering on a spike
    p.ln([32, 30, 32, 58], 2.4, rodD); p.p([30.8, 57.5, 33.2, 57.5, 32, 62], '#6a707a');
    // the hoist arms as its own arms, raised and spread, with tension wires
    p.ln([32, 30, 18, 25, 5, 22], 1.8, rod); p.ln([32, 30, 46, 25, 59, 22], 1.8, rod);
    p.ln([8, 24, 32, 34, 56, 24], 0.8, '#9aa0aa');
    // sheets pegged out along the arms, flapping into a cloak
    p.p([6, 23, 20, 26, 22, 45, 18.5, 43, 14.5, 48, 11, 43.5, 6.5, 46, 8, 34], sheet);
    p.p([44, 26, 58, 23, 57, 34, 58.5, 46, 54, 43.5, 50.5, 48, 46.5, 43, 42, 45], sheetD);
    p.ln([9, 28, 11, 42], 1, stripe); p.ln([16, 27, 18, 41], 1, stripe);
    // a blue singlet hanging in the middle as its chest
    p.p([26, 31, 29, 31, 29.5, 34, 34.5, 34, 35, 31, 38, 31, 39.5, 38, 39, 50, 25, 50, 24.5, 38], sing);
    p.p([33, 34, 34.5, 34, 35, 31, 38, 31, 39.5, 38, 39, 50, 33, 50], singD);
    // pegs on every line, and on the rod ends like fingers
    for (const [x, y] of [[13, 24], [50, 24.5], [3.6, 21.4], [60.4, 21.4]]) { p.p([x - 1.2, y - 1.5, x + 1.2, y - 1.5, x + 1, y + 4, x - 1, y + 4], peg); p.ci(x, y + 1, 0.7, spring); }
    // a pillowcase head with pegs for horns and glowing eyes
    p.e(32, 18, 9, 8.6, sheet); p.p([23.5, 18, 40.5, 18, 39, 26, 32, 28, 25, 26], sheet);
    p.p([24, 11.5, 26.4, 9.6, 29.6, 16, 27.2, 17.6], peg); p.p([37.6, 9.6, 40, 11.5, 36.8, 17.6, 34.4, 16], peg);
    p.glowEye(28.5, 18.5, 2.2, '#a080ff'); p.glowEye(35.5, 18.5, 2.1, '#a080ff');
    p.p([29, 23, 35, 23, 34, 25.6, 32, 24.6, 30, 25.6], '#3a3a50');
    for (const [x, y] of [[6, 10], [58, 8], [4, 58]]) p.star(x, y, 1.6, '#e8e8ff');
  }
};

/* --- ghost gum: a pale gum tree that walks on its roots --- */
ART.ghostgum = (p, s) => {
  const bark = '#eef0ea', barkS = '#d8d4c8', barkD = '#b8b0a4', leaf = '#8ab890', leafD = '#5a8a6a', leafL = '#b8d8a8', glow = '#9affd0';
  const leaves = (pts) => { for (const [x, y, r, k] of pts) p.e(x, y, 4.4, 1.4, [leaf, leafD, leafL][k % 3], r); };
  if (s === 0) {
    // root legs mid-stride, splaying into root toes
    p.ln([28, 47, 24.5, 53, 21, 58.5], 3, barkS); p.ln([21, 58.5, 17.5, 60], 1.4, barkD); p.ln([21, 58.5, 22.5, 61], 1.3, barkD);
    p.ln([35, 47, 39, 52, 42.5, 57], 3, barkS); p.ln([42.5, 57, 46, 58], 1.4, barkD); p.ln([42.5, 57, 43, 60], 1.3, barkD);
    // branch arms with gum-leaf hands: one waving, one pointing the way
    p.ln([25, 30, 18, 27, 13.5, 22], 2, barkD); leaves([[11.5, 20, -1.2, 0], [14.5, 18.5, -0.6, 1], [10, 23.5, -2.2, 2]]);
    p.ln([38, 32, 44, 34, 49, 31], 2, barkD); leaves([[52, 30, -0.3, 0], [51, 33, 0.5, 1]]);
    // the white trunk with patches of shedding bark
    p.p([25, 22, 38, 22, 39.5, 49, 24, 49], bark);
    p.e(36, 40, 2, 3.6, barkS); p.e(26.6, 42, 1.4, 2.4, '#e8dcd8'); p.ln([27, 24, 26.4, 36], 0.8, barkS);
    // a leafy tuft on top
    leaves([[26, 19, -0.5, 0], [31, 16, -1.4, 1], [36.5, 18.5, 0.5, 2], [28.5, 15.5, -0.9, 2], [34.5, 15, -1.9, 0], [23.5, 21.5, 0.2, 1], [39.5, 21, -0.2, 0]]);
    // knot-hole face with soft glowing eyes
    p.e(28.5, 31, 2.4, 2.9, '#3a3a40'); p.e(35, 31, 2.3, 2.8, '#3a3a40');
    p.glowEye(28.5, 31, 1.9, glow); p.glowEye(35, 31, 1.8, glow);
    p.e(31.8, 37.5, 1.8, 1.2, '#4a4a50');
    for (const [x, y] of [[8, 40], [54, 44], [48, 12]]) p.ci(x, y, 1.1, '#c8ffe8');
  } else {
    // Wraithgum: a tall moonlit ghost gum striding through the mist
    p.wisp(16, 60, 10, 3.0, '#d8f0e8'); p.wisp(48, 60, 10, 0.1, '#d8f0e8');
    // long root legs
    p.ln([26, 49, 20, 55, 14, 60.5], 4, barkS); p.ln([14, 60.5, 10, 61.5], 1.6, barkD); p.ln([14, 60.5, 15, 63], 1.4, barkD);
    p.ln([38, 49, 44, 54, 48, 60.5], 4, barkS); p.ln([48, 60.5, 52, 61.5], 1.6, barkD); p.ln([48, 60.5, 47, 63], 1.4, barkD);
    // long reaching branch arms with twig fingers
    p.ln([22, 26, 13, 30, 6.5, 24], 2.6, barkD); for (const [x, y] of [[3, 20], [2, 25], [6, 19]]) p.ln([6.5, 24, x, y], 1.2, barkD);
    p.ln([40, 28, 49, 33, 56, 28], 2.6, barkD); for (const [x, y] of [[60, 25], [60.5, 30], [57, 23]]) p.ln([56, 28, x, y], 1.2, barkD);
    leaves([[20, 26, 0.6, 1], [44, 29, -0.5, 0]]);
    // the tall white trunk
    p.p([22, 18, 40, 18, 42, 51, 21, 51], bark); p.ln([27, 22, 26, 48], 1, barkS); p.ln([36, 40, 37.4, 50], 1, barkS); p.e(35.5, 44, 2, 3.4, '#e8dcd8');
    // a drooping crown of leaves like long hair, over a shady canopy
    p.e(31, 13, 14, 7.5, leafD); p.e(30, 11, 10, 5, leaf);
    leaves([[25, 5, 0.2, 2], [33, 3.5, -0.2, 1], [39, 6, -0.6, 2], [21, 8, 0.6, 1], [31, 16, 0.1, 2], [24, 18, 1.4, 0], [38, 18, -1.3, 1]]);
    leaves([[20, 15, 0.9, 0], [24, 10, 0.3, 1], [30, 7.5, -0.1, 2], [36, 8, -0.4, 0], [41.5, 11, -0.8, 1], [44, 16, -1.2, 2],
      [18, 20, 1.4, 2], [45.5, 21, -1.5, 0], [27, 12, 0.6, 0], [34, 11.5, -0.2, 1], [22.5, 16, 1.2, 1], [40, 15.5, -1.0, 2]]);
    // a hollow face with glowing eyes
    p.e(31, 32, 6, 7, '#2a2a34');
    p.glowEye(28.6, 30, 2, glow); p.glowEye(33.8, 30, 1.9, glow); p.e(31.2, 36, 2, 1.3, '#5aa888');
    for (const [x, y] of [[6, 10], [58, 12], [8, 44]]) p.star(x, y, 1.6, '#e8fff0');
  }
};

/* --- drop bear: the bush legend that falls on you from above (both stages redrawn in rusty orange and blue in marsupart.js) --- */
ART.dropbear = (p, s) => {
  const fur = '#94949a', furL = '#d6d6da', furD = '#5e5e66', ear = '#d8505a', nose = '#2a2a30', claw = '#e8323c', tooth = '#f4f4f8', glow = '#ff3a3a', br = '#7a5a3a';
  if (s === 0) {
    // hanging one-handed from a gum branch, ready to let go
    p.ln([2, 10, 62, 13], 3, br); p.e(10, 14, 3.4, 1.2, '#8ab890', 0.5); p.e(54, 16.5, 3.4, 1.2, '#5a8a6a', -0.6);
    p.ln([30, 26, 32, 14], 3.4, fur); p.ci(32, 12.4, 2.5, furD);
    // dangling legs, one kicking
    p.ln([27, 50, 25, 57], 3.4, fur); p.ci(24.8, 58, 2.4, furD);
    p.ln([35, 50, 39, 55], 3.4, fur); p.ci(39.6, 56, 2.4, furD);
    // the body with a pale belly and a ghostly wisp of a tail
    p.wisp(31, 50, 7, 1.9, '#f0c0c0');
    p.e(31, 44, 8, 9, fur); p.e(31, 46, 5, 6, furL);
    // the free arm swiping, claws out
    p.ln([24, 41, 16, 44, 12, 40], 3, fur); for (const [x, y] of [[8, 36], [9.5, 35], [11.5, 35]]) p.ln([11.6, 39.6, x, y], 0.9, claw);
    // big round head and fluffy ears
    p.e(20.5, 24, 5, 5, fur); p.e(20.5, 24.5, 2.8, 3, ear); p.e(18.5, 21.5, 2.2, 1.8, furL);
    p.e(39.5, 24, 5, 5, fur); p.e(39.5, 24.5, 2.8, 3, ear); p.e(41.5, 21.5, 2.2, 1.8, furL);
    p.e(30, 30, 10, 9, fur);
    p.e(30, 32, 2.6, 3, nose);
    p.glowEye(25.5, 28.5, 1.9, glow); p.glowEye(34.5, 28.5, 1.9, glow);
    p.ln([27.5, 36, 30, 37, 32.5, 36], 1, nose);
    p.p([28, 36.2, 28.8, 38.2, 29.4, 36.4], tooth); p.p([30.6, 36.4, 31.2, 38.2, 32, 36.2], tooth);
  } else {
    // Dreadrop: a hulking drop bear in mid-pounce, arms flung wide
    // speed lines streaming up behind it as it falls
    for (const [x, y] of [[9, 4], [14, 1], [50, 1], [55, 4]]) p.ln([x, y, x, y + 12], 1.2, '#f0a8a8');
    // legs tucked under for the landing, claws out
    p.ln([25, 46, 21, 53, 24, 58.5], 4.4, fur); p.e(25, 59.5, 3.6, 2, furD);
    p.ln([39, 46, 43, 53, 40, 58.5], 4.4, fur); p.e(39.5, 59.5, 3.6, 2, furD);
    for (const x of [22, 25, 28, 36.5, 39.5, 42.5]) p.ln([x, 60.5, x - 0.4, 62.6], 0.9, claw);
    // arms spread wide with hooked claws
    p.ln([21, 30, 11, 26, 5, 31], 4.6, fur); for (const [x, y] of [[1, 37], [4, 38.5], [7, 38]]) p.ln([4.6, 32, x, y], 1, claw);
    p.ln([43, 30, 53, 26, 59, 31], 4.6, fur); for (const [x, y] of [[63, 37], [60, 38.5], [57, 38]]) p.ln([59.4, 32, x, y], 1, claw);
    // a big barrel body with a pale belly
    p.e(32, 37, 13, 13, fur); p.e(32, 40, 8, 9.5, furL);
    // head with huge tufted ears
    p.e(20, 15, 6, 6, fur); p.e(20, 15.5, 3.4, 3.6, ear); p.e(16.5, 11.5, 2.6, 2.2, furL);
    p.e(44, 15, 6, 6, fur); p.e(44, 15.5, 3.4, 3.6, ear); p.e(47.5, 11.5, 2.6, 2.2, furL);
    p.e(32, 22, 11, 9.5, fur);
    p.e(32, 24.4, 3, 3.4, nose);
    p.glowEye(26.5, 20.5, 2.2, glow); p.glowEye(37.5, 20.5, 2.2, glow);
    p.ln([22.5, 17.4, 29, 19.4], 1.4, furD); p.ln([35, 19.4, 41.5, 17.4], 1.4, furD);
    p.p([27, 28, 37, 28, 35.5, 31.5, 28.5, 31.5], '#3a1a2a');
    p.p([28, 28, 29, 31, 30, 28], tooth); p.p([34, 28, 35, 31, 36, 28], tooth);
    p.e(10, 50, 2.6, 0.9, '#8ab890', 0.6); p.e(54, 48, 2.6, 0.9, '#5a8a6a', -0.5);
  }
};

/* --- icy pole: an ice block on a stick that runs about the beach --- */
ART.icypole = (p, s) => {
  const blue = '#6ac8f0', blueD = '#3a98d0', frost = '#e8f8ff', pink = '#f07aa8', stick = '#d8b480', stickD = '#b08a58', arm = '#b8ecff';
  if (s === 0) {
    // the stick splits into two legs mid-hop
    p.ln([30, 47, 27, 54, 24, 59.5], 2.6, stick); p.ln([34, 47, 37.5, 53, 41.5, 56], 2.6, stickD);
    // icy arms, one thrown up in delight
    p.ln([22, 32, 15, 34, 12, 29.5], 2.4, arm); p.ci(11.6, 29, 1.9, arm);
    p.ln([42, 31, 48, 27, 51.5, 29], 2.4, arm); p.ci(52, 29.2, 1.9, arm);
    // the ice block with a pink layer and a frosted top, dripping
    p.p([22, 18, 42, 18, 43, 48, 21, 48], blue); p.e(32, 18.5, 10, 4, blue); p.p([36, 18, 42, 18, 43, 48, 37, 48], blueD);
    p.p([21.6, 35, 42.6, 35, 42.7, 39, 21.5, 39], pink);
    p.e(32, 17.5, 9.4, 3.4, frost); p.ln([25, 19, 25, 23.5], 1.6, frost); p.ln([38.5, 19, 38.5, 22], 1.6, frost); p.ln([31, 20, 31, 22], 1.4, frost);
    // face
    p.eye(28, 27, 1.9); p.eye(36, 27, 1.9); p.e(32, 31.5, 2, 1.4, '#2a4a6a'); p.e(32, 32.3, 1.2, 0.6, pink);
    p.ci(19, 52, 1, frost); p.ci(45, 51, 0.9, frost);
    for (const [x, y] of [[8, 16], [56, 14], [56, 46]]) p.star(x, y, 1.5, '#ffffff');
  } else {
    // Frostpole: a tall three-layer icy pole sprinting flat out, icicle blades for arms
    p.ln([2, 44, 10, 44], 1, '#c8f0ff'); p.ln([4, 50, 12, 50], 1, '#c8f0ff'); p.ln([3, 38, 8, 38], 1, '#c8f0ff');
    // long stick legs in a sprint
    p.ln([29, 49, 24, 55, 18, 60.5], 3, stick); p.ln([35, 49, 41, 54, 47, 58.5], 3, stickD);
    // back arm: an icicle blade swept behind
    p.ln([21, 30, 13, 34, 8, 30], 2.8, arm); p.p([8.6, 28, 1, 22, 7, 31.6], frost);
    // the block, leaning into the run: deep blue base, pink middle, white top
    p.p([23, 12, 45, 13, 44, 50, 20, 50], blue); p.e(34, 12.6, 11, 4.4, blue); p.p([38, 13, 45, 13, 44, 50, 38, 50], blueD);
    p.p([21.4, 32, 44.6, 32, 44.4, 38, 21, 38], pink); p.p([38, 32, 44.6, 32, 44.4, 38, 38, 38], '#d05a88');
    p.p([22.6, 14, 44.8, 15, 44.7, 22, 22, 21], frost);
    // a crown of frost spikes
    p.p([24, 11, 26, 3, 28.5, 10], frost); p.p([30, 9.5, 33, 1, 35.5, 9.5], frost); p.p([37, 10, 40.5, 4, 42, 11.5], frost);
    // front arm: an icicle blade thrust forward
    p.ln([44, 30, 50, 35, 56, 33], 2.8, arm); p.p([55, 31, 63, 30, 56.4, 35.6], frost);
    // face
    p.glowEye(28, 25.6, 2.2, '#40c8ff'); p.glowEye(37.5, 26, 2.1, '#40c8ff');
    p.ln([24.6, 22.6, 30, 23.6], 1.2, '#1a3a5a'); p.ln([35, 23.8, 40.4, 23], 1.2, '#1a3a5a');
    p.ln([28.5, 29.6, 32.5, 30.8, 36.5, 29.6], 1.2, '#1a3a5a');
    p.ci(20, 54, 1, frost); p.ci(50, 48, 0.9, frost);
    for (const [x, y] of [[8, 8], [58, 8], [58, 46]]) p.star(x, y, 1.6, '#ffffff');
  }
};

/* --- southern lights: a ribbon of aurora that swims the night sky --- */
ART.aurora = (p, s) => {
  const gr = '#7af0b0', te = '#7ae0e8', pk = '#f08ad0', vi = '#b08aff', ice = '#d8f4ff', iceD = '#a8d8f0';
  const cols = [gr, te, pk, vi];
  if (s === 0) {
    // a ribbon tail rippling behind as it swims
    for (let i = 10; i >= 0; i--) { const t = i / 10; p.e(30 - t * 22 + Math.sin(t * 6) * 4, 38 + t * 16 - Math.sin(t * 4) * 3, 3.6 * (1 - t * 0.6), 2.4 * (1 - t * 0.5), cols[i % 4], 0.6); }
    // fin arms sweeping
    p.p([24, 30, 14, 25, 16, 31, 23, 35], gr); p.p([40, 30, 50, 24, 48.5, 31, 41, 35], pk);
    // crest of light
    p.wisp(32, 19.5, 7, -1.7, gr); p.wisp(30, 20, 5, -2.25, pk); p.wisp(34, 20, 5, -1.1, te);
    // the crystal body
    p.p([32, 18, 40, 26, 38.5, 37, 32, 41.5, 25.5, 37, 24, 26], ice); p.p([32, 18, 40, 26, 38.5, 37, 32, 41.5], iceD);
    p.p([32, 18, 36, 23, 32, 25, 28, 23], '#ffffff');
    // face
    p.eye(29, 29.5, 1.8, '#2a4a6a'); p.eye(35.5, 29.5, 1.8, '#2a4a6a'); p.ln([30.5, 33.6, 32.2, 34.4, 34, 33.6], 1, '#4a7a9a');
    for (const [x, y] of [[8, 12], [54, 10], [56, 46], [46, 56]]) p.star(x, y, 1.5, '#ffffff');
  } else {
    // Australis: a spirit of the southern sky with a curtain of light for a cloak
    // the shimmering curtain, green above and pink along the rippling hem
    p.p([24, 20, 40, 20, 47, 23, 51, 30, 58, 50, 52, 46.5, 46, 55, 39, 49, 32, 58, 25, 49, 18, 55, 12, 46.5, 6, 50, 13, 30, 17, 23], gr);
    p.p([11, 40, 53, 40, 58, 50, 52, 46.5, 46, 55, 39, 49, 32, 58, 25, 49, 18, 55, 12, 46.5, 6, 50], pk);
    p.p([13, 30, 51, 30, 53, 40, 11, 40], te);
    for (const x of [16, 24, 40, 48]) p.ln([x + (x < 32 ? -2 : 2), 24, x + (x < 32 ? -6 : 6), 50], 1, '#c8fff0');
    // a ribbon tail streaming beneath
    p.wisp(32, 44, 13, 1.57, vi); p.wisp(31, 43, 9, 1.85, gr);
    // ice-crystal arms with gem claws
    p.ln([26, 26, 17.5, 32, 11.5, 27.5], 2.4, iceD); p.gem(10.6, 26.4, 2.8, '#ffffff');
    p.ln([38, 26, 46.5, 32, 52.5, 27.5], 2.4, iceD); p.gem(53.4, 26.4, 2.8, '#ffffff');
    // crystal torso and head with a crown of spikes
    p.p([26, 22, 38, 22, 36.5, 40, 32, 46, 27.5, 40], ice); p.p([32, 22, 38, 22, 36.5, 40, 32, 46], iceD);
    p.p([26.5, 11, 24.5, 2.5, 30, 8.6], '#f4fcff'); p.p([37.5, 11, 39.5, 2.5, 34, 8.6], '#f4fcff'); p.p([30.6, 8, 32, 0.5, 33.4, 8], '#f4fcff');
    p.p([32, 6, 38, 12, 37, 20, 32, 23.5, 27, 20, 26, 12], ice); p.p([32, 6, 38, 12, 37, 20, 32, 23.5], iceD);
    p.glowEye(29.4, 14.6, 1.9, gr); p.glowEye(34.6, 14.6, 1.9, gr); p.ln([30.6, 19.2, 32, 19.8, 33.4, 19.2], 1, '#4a7a9a');
    for (const [x, y] of [[6, 8], [58, 6], [4, 30], [60, 36]]) p.star(x, y, 1.6, '#ffffff');
  }
};

/* --- iceberg: a chunk of the far south with a rock frozen in its heart --- */
ART.berg = (p, s) => {
  const ice = '#b8e4f4', iceL = '#e0f6ff', iceD = '#88c0dc', rock = '#8a7a6a', snow = '#ffffff', crack = '#7ab0d0';
  if (s === 0) {
    // stubby legs plodding along
    p.ln([25, 49, 24, 56.5], 4.4, iceD); p.e(23.5, 58.4, 3.9, 2.2, rock);
    p.ln([38, 49, 40, 55], 4.4, iceD); p.e(41, 57, 3.9, 2.2, rock);
    // arms out for balance
    p.ln([19, 36, 13, 39, 11, 34.6], 3, iceD); p.ci(10.8, 34, 2.2, ice);
    p.ln([45, 36, 50, 39.5, 53, 36], 3, iceD); p.ci(53.4, 35.4, 2.2, ice);
    // the ice chunk, faceted, with a rocky base frozen in
    p.p([20, 28, 30, 20, 42, 22, 46, 32, 44, 50, 22, 51, 18, 40], ice);
    p.p([20, 28, 30, 20, 42, 22, 38, 28, 26, 30], iceL); p.p([42, 22, 46, 32, 44, 50, 39, 50, 38, 28], iceD);
    p.p([21.4, 46, 30, 44, 38, 46, 44.4, 45, 44, 50, 22, 51], rock); p.ci(26, 48.6, 1, '#6a5a4a'); p.ci(36, 48, 1.1, '#a89888');
    // a cap of snow and a crack
    p.e(30, 21.6, 7, 2.6, snow); p.e(38, 22.4, 4, 1.8, snow);
    p.ln([41, 25, 39, 30, 41.5, 34], 0.8, crack);
    // face
    p.eye(28, 34, 1.9, '#1c2a3a'); p.eye(36, 34, 1.9, '#1c2a3a'); p.ln([30, 39, 32, 40, 34, 39], 1, '#3a5a7a');
    for (const [x, y] of [[8, 20], [56, 18], [56, 50]]) p.star(x, y, 1.5, snow);
  } else {
    // Bergalith: a walking iceberg, boulders frozen in its chest, fists of solid ice
    // pillar legs, one stepping forward onto a rocky footing
    p.p([18, 44, 28, 44, 27, 58, 16, 58], iceD); p.p([13, 57, 29, 57, 29, 61, 12, 61], rock);
    p.p([36, 44, 46, 44, 49, 56, 38, 57], iceD); p.p([36, 56, 51, 55, 52, 59, 36, 60], rock);
    // the berg body, faceted
    p.p([14, 20, 24, 10, 40, 8, 52, 18, 50, 46, 14, 46], ice);
    p.p([14, 20, 24, 10, 40, 8, 52, 18, 40, 20, 26, 21], iceL); p.p([52, 18, 50, 46, 42, 46, 40, 20], iceD);
    p.e(28, 11, 8, 2.6, snow); p.e(40, 9.6, 6, 2.2, snow); p.e(48, 15, 3.6, 1.8, snow);
    p.b(22, 40, 4, 3.4, rock); p.b(44, 34, 3.4, 3, rock); p.b(31, 43, 2.6, 2, '#a89888');
    // a crevasse face with glowing eyes
    p.p([24, 22, 40, 21, 38, 30, 26, 31], '#1a3a5a');
    p.glowEye(28.5, 25.5, 2.2, '#60d8ff'); p.glowEye(35.5, 25.2, 2.1, '#60d8ff');
    p.ln([27, 34.5, 30, 36.5, 33, 34.5, 36, 36.5], 1.2, '#2a5a7a');
    p.ln([17, 26, 19, 32, 17, 36], 0.9, crack); p.ln([46, 24, 47, 29], 0.9, crack);
    // huge arms: one hanging heavy, one raised to smash
    p.ln([14, 24, 7, 32, 7, 39], 6, iceD); p.b(7, 43, 5, 4.6, ice);
    p.ln([50, 22, 56, 18, 57.6, 11], 6, iceD); p.b(58, 8, 5, 4.6, ice);
    for (const [x, y] of [[4, 12], [46, 2], [60, 30]]) p.star(x, y, 1.6, snow);
  }
};

// where they live: spread across the routes where the cut Reef lines used to turn up
addEnc('route3', [{ sp: 'peglet', min: 12, max: 14, p: 4 }]);
addEnc('route5', [{ sp: 'gumshade', min: 24, max: 27, p: 5 }, { sp: 'peglet', min: 24, max: 26, p: 4 }]);
addEnc('route7', [{ sp: 'floelet', min: 31, max: 34, p: 6 }, { sp: 'dropcub', min: 30, max: 33, p: 4 }]);
addEnc('route8', [{ sp: 'hoistergeist', min: 36, max: 39, p: 3 }, { sp: 'auralet', min: 36, max: 38, p: 2 }]);
addEnc('route9', [{ sp: 'wombit', min: 38, max: 40, p: 5 },{ sp: 'wraithgum', min: 40, max: 42, p: 3 }, { sp: 'bergalith', min: 41, max: 43, p: 3 }]);
addEnc('route10', [{ sp: 'dreadrop', min: 45, max: 47, p: 3 }, { sp: 'wraithgum', min: 45, max: 48, p: 3 }]);
addEnc('route11', [{ sp: 'bergalith', min: 46, max: 48, p: 4 }, { sp: 'hoistergeist', min: 45, max: 47, p: 3 }]);
addEnc('route12', [{ sp: 'wombit', min: 44, max: 46, p: 5 },{ sp: 'australis', min: 46, max: 48, p: 2 }]);

