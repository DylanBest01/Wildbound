'use strict';
/* =========================================================
   THE THREE KEEPERS (phase C, v82)
   In the old rangers' tellings three Wildlings keep the seasons turning:
     Monsoona   the Wet   Reef/Sky      a heron of storm cloud; rain falls from its plumes
     Arridune   the Dry   Earth/Spirit  a red sandstone scorpion with a sun in its tail
                                        (it was a thorny devil; legendart.js has the new art)
     Ashbloom   the Burn  Blaze/Bush    a small possum whose banksia-cone crown opens in fire
   Each answers to a stone from its own country. Crake wants all three, because the
   Old Telling says that when the Three sing as one, the sleeper under the Divide wakes.
   They are glimpsed in the story (Billabong Lagoon, Dry Lake), and after the eighth badge
   each must test you before the Red Centre Track to Ancient Gorge opens (climax.js). Loaded before magic.js and encounters.js, so Magic, Warding and the
   journal order apply to them like any other species.
   ========================================================= */
Object.assign(MOVES, {
  monsoondeluge: { name: 'Monsoon Deluge', type: 'Reef', pow: 95, acc: 100, pp: 10, cat: 'mag' },
  droughtquake: { name: 'Drought Quake', type: 'Earth', pow: 95, acc: 100, pp: 10 },
  seedfire: { name: 'Seedfire', type: 'Blaze', pow: 95, acc: 100, pp: 10, cat: 'mag' }
});
Object.assign(MOVE_INFO, {
  monsoondeluge: 'Brings the whole wet season down at once, in one roaring sheet of rain.',
  droughtquake: 'Cracks the ground open as if a hundred dry summers struck in a single moment.',
  seedfire: 'A crown of flame that clears the old growth, leaving ash for new seeds to sprout in.'
});
addSpecies([
  ['monsoona', { name: 'Monsoona', types: ['Reef', 'Sky'], base: { hp: 90, atk: 75, def: 85, spd: 100, mag: 125, wrd: 105 }, art: ['monsoona', 0], catch: 3, xp: 300, mystic: '#7ad0ff', legendary: true,
    learn: L(1, 'bubblejet', 1, 'winggust', 1, 'stare', 1, 'riptide', 50, 'kingtide', 55, 'monsoondeluge', 60, 'starfall', 66, 'scald'),
    dex: 'The Wet. In the old rangers\' tellings it walks in with the first storm of summer and leaves every billabong brimming. Rain falls from its plumes wherever it stands.' }],
  ['arridune', { name: 'Arridune', types: ['Earth', 'Spirit'], base: { hp: 100, atk: 110, def: 125, spd: 65, mag: 85, wrd: 95 }, art: ['arridune', 0], catch: 3, xp: 300, mystic: '#ffc860', legendary: true,
    learn: L(1, 'sandblast', 1, 'burrowbash', 1, 'stare', 1, 'wraithwail', 50, 'ochrestorm', 55, 'droughtquake', 60, 'monolith', 66, 'ancientecho'),
    dex: 'The Dry. It sleeps under the gibber plains for years at a time, and travellers mistake its back for a ridge of red sandstone. The sun in its tail holds the heat of a hundred summers.' }],
  ['ashbloom', { name: 'Ashbloom', types: ['Blaze', 'Bush'], base: { hp: 80, atk: 100, def: 80, spd: 120, mag: 115, wrd: 85 }, art: ['ashbloom', 0], catch: 3, xp: 300, mystic: '#ff9a40', legendary: true,
    learn: L(1, 'embersp', 1, 'gumleaf', 1, 'jab', 1, 'sapdrain', 50, 'inferno', 55, 'seedfire', 60, 'flowerspike', 66, 'sootstorm'),
    dex: 'The Burn. The rangers say it wanders the old scrub every few years. Wherever its crown flares, banksia cones crack open, and green shoots follow the ash.' }]
]);

/* Monsoona: a tall heron standing in the lagoon on one leg, neck in an S, a dagger
   bill and a glowing eye. Its back plumes are storm clouds with a flicker of
   lightning, and rain streams from them into the water. */
ART.monsoona = (p) => {
  const sl = '#5c7590', sd = '#3a4c64', sh = '#8fa6bc', ch = '#dfe8f0', cl = '#8a96a6', cd = '#545e6e', ck = '#b8c2ce', rn = '#9ad8ff';
  // rings of ripples where it stands
  p.e(34, 58, 22, 4, '#2e5a86'); p.e(34, 58, 16, 2.6, '#4a86bc'); p.e(34, 58, 9, 1.4, '#8ac4ec');
  // rain falling from the storm-cloud plumes
  for (const [x, y] of [[44, 37], [48, 39], [52, 39], [56, 41], [40, 38], [59, 37]]) p.ln([x, y, x - 2, y + 10], 0.8, rn);
  // the storm-cloud plumes, dark underneath and pale on top, with lightning inside
  p.b(46, 27, 8, 6, cd); p.b(53, 31, 7, 5.5, cd); p.b(40, 25, 6, 5, cd);
  p.b(45, 25, 7.5, 5.5, cl); p.b(52, 29, 6.5, 5, cl); p.b(39, 23, 5.5, 4.5, cl);
  p.e(43, 22, 3, 2, ck); p.e(50, 26, 2.6, 1.8, ck); p.e(38, 21, 2, 1.4, ck);
  p.ln([49, 30, 46, 34, 49, 34, 46, 39], 1, '#ffe870');
  // the far leg, folded up under it
  p.ln([37, 44, 41, 49, 36, 50], 1.4, sd);
  // body, pale chest and long wing plumes trailing behind
  p.e(37, 37, 11, 7, sl, -0.3);
  p.p([42, 34, 59, 45, 55, 47, 40, 41], sd);
  p.p([42, 33, 57, 42, 44, 39], sh);
  p.e(31, 38, 5.5, 6.5, ch);
  for (const y of [35, 38, 41]) p.ln([28, y, 31, y + 1.5], 0.7, sh);
  // the standing leg, down into the water
  p.ln([35, 43, 36, 51, 35, 58], 1.6, sd); p.ln([35, 58, 31, 59], 1, sd); p.ln([35, 58, 38, 59], 1, sd);
  // the neck, in a heron's S
  p.ln([30, 34, 25, 29, 27, 23, 23, 17], 4, sl);
  p.ln([29, 35, 24, 29, 26, 23], 1.4, ch);
  // head, a crest that trails off into cloud, and a dagger bill
  p.e(21, 14, 4.2, 3.2, sl);
  p.ln([23, 11, 29, 9, 35, 11], 1.4, sd); p.wisp(35, 11, 6, 0.3, cl);
  p.ln([19, 16, 21, 18], 1, '#1e2a38');
  p.p([18, 13, 5, 15, 18, 16.5], '#e8b440'); p.p([18, 13, 5, 15, 18, 14.6], '#ffd870');
  p.glowEye(21, 13, 1.7, '#7ad0ff');
};

/* Arridune: a broad, flat thorny devil, banded sand and rust and covered in cone
   spines, with the false head on its neck. Behind its head a ribbed frill fans out
   like a frill-neck's, coloured like heat over a road, and heat shimmers off its back. */
ART.arridune = (p) => {
  const sa = '#e0a456', ru = '#b0582a', dk = '#7a3a1c', pl = '#f6dca0', sp = '#f4c878', fr = '#ffcf6a', fd = '#e8943a';
  p.e(32, 57, 24, 3.2, 'rgba(0,0,0,0.25)');
  // the heat-haze frill, fanned out behind the head
  p.e(22, 34, 13, 15, fd); p.e(22, 34, 11, 13, fr);
  for (const a of [-2.6, -2.1, -1.6, -1.1, -0.6, -0.1, 2.7, 3.1]) p.ln([22, 34, 22 + Math.cos(a) * 12, 34 + Math.sin(a) * 14], 1, fd);
  for (const [x, y] of [[10, 22], [16, 18], [24, 17], [31, 20]]) p.ln([x, y, x + 2, y - 2, x + 4, y], 0.8, '#fff2c0');
  // tail
  p.ln([46, 48, 54, 47, 59, 42, 61, 36], 4.2, ru); p.ln([46, 48, 54, 47, 59, 42, 61, 36], 2, sa);
  // far legs
  p.ln([24, 48, 22, 55, 18, 56], 3.4, ru); p.ln([44, 48, 47, 55, 44, 56], 3.4, ru);
  // body, with rust saddles and a pale stripe down the spine
  p.b(35, 43, 15, 8.5, sa);
  for (const [x, y, r] of [[29, 40, 3.5], [37, 39, 3.8], [44, 42, 3.2], [33, 47, 2.6], [41, 47, 2.4]]) p.e(x, y, r, r * 0.8, ru);
  p.ln([22, 37, 33, 35, 46, 38], 1.4, pl);
  // near legs
  p.ln([28, 49, 27, 56, 23, 57], 3.8, sa); p.ln([40, 49, 42, 56, 38, 57], 3.8, sa);
  // the false head on its neck
  p.b(25, 35, 5.5, 4.5, ru);
  // cone spines over everything
  const spike = (x, y, h) => { p.p([x - 1.4, y, x, y - h, x + 1.4, y], sp); p.p([x - 0.4, y, x, y - h, x + 1.4, y], dk); };
  for (const [x, y, h] of [[24, 31, 4], [27, 31, 4], [31, 35, 3.5], [35, 34, 3.5], [39, 35, 3.5], [43, 36, 3.5], [47, 38, 3], [50, 41, 2.6], [29, 41, 2.2], [36, 42, 2.2], [43, 44, 2], [20, 36, 3]]) spike(x, y, h);
  // head
  p.b(15, 42, 7.5, 6, sa); p.e(10, 44, 3.2, 2.6, sa);
  p.ln([7, 45, 13, 46], 0.9, dk);
  spike(13, 37, 4); spike(18, 37, 3.4);
  p.glowEye(14, 41, 1.8, '#ffb040');
  // heat rising off its back
  for (const x of [32, 40, 48]) p.ln([x, 27, x + 1.5, 24, x, 21, x + 1.5, 18], 0.8, '#ffe8a0');
};

/* Ashbloom: a little ash-grey honey possum standing up, with big round ears, a
   long snout, an ember-orange belly and a curling tail. It wears a banksia cone
   as a crown, ringed with serrated leaves; the cone's seed pods are cracking
   open, and flames rise out of them. */
ART.ashbloom = (p) => {
  const fu = '#8a807c', fd = '#5e5452', fl = '#b4aaa4', em = '#f29a4a', ec = '#ffd27a', ko = '#b77a34', kd = '#6e4220', lf = '#4f7d3c', ld = '#335a28';
  p.e(32, 58, 14, 2.6, 'rgba(0,0,0,0.25)');
  // the long, curling tail
  p.ln([40, 53, 50, 52, 55, 45, 52, 38, 47, 39, 48, 43], 2.6, fd);
  // feet
  p.e(26, 56, 4, 2, fd); p.e(37, 56, 4, 2, fd);
  // round body with an ember-orange belly
  p.b(32, 46, 10, 10, fu); p.e(30, 48, 6, 7.5, em); p.e(29, 49, 3.5, 4.5, ec);
  // little hands held to its chest
  p.ln([25, 42, 26, 46], 2.2, fd); p.ln([35, 42, 33, 46], 2.2, fd);
  // big round ears
  p.e(19, 25, 4.5, 5.5, fd); p.e(19, 25, 2.6, 3.4, '#e48a7a');
  p.e(39, 24, 4.5, 5.5, fd); p.e(39, 24, 2.6, 3.4, '#e48a7a');
  // serrated banksia leaves fanning out from the crown
  const leaf = (pts, rib) => { p.p(pts, lf); p.ln(rib, 0.6, ld); };
  leaf([26, 22, 22, 17, 21, 19, 17, 15, 16, 17, 11, 13, 16, 19, 18, 19, 22, 23, 24, 22], [26, 22, 11, 13]);
  leaf([32, 22, 36, 17, 37, 19, 41, 15, 42, 17, 47, 13, 42, 19, 40, 19, 36, 23, 34, 22], [32, 22, 47, 13]);
  // the banksia-cone crown, its pods cracking open
  p.b(29, 15, 5.5, 8.5, ko);
  for (let y = 9; y <= 21; y += 3) for (let x = 25 + (y % 2); x <= 33; x += 3) p.e(x, y, 0.9, 0.7, kd);
  const flame = (x, y, h) => { p.p([x - 2, y, x - 1, y - h * 0.6, x, y - h, x + 1, y - h * 0.55, x + 2, y], '#ff7a2a'); p.p([x - 1, y, x, y - h * 0.6, x + 1, y], '#ffe070'); };
  flame(29, 8, 7); flame(26, 10, 5); flame(32, 10, 5); flame(24, 13, 3.5); flame(34, 13, 3.5);
  // head, with a honey possum's long snout
  p.b(29, 31, 9.5, 8, fu); p.e(28, 35, 6, 3.5, fl);
  p.e(20, 35, 4, 2.4, fu); p.ci(16.8, 35, 1.2, '#2a1a1a');
  p.ln([22, 29, 26, 28], 0.8, fd); p.ln([31, 28, 35, 29], 0.8, fd);
  p.eye(25, 31, 2.4); p.eye(33, 31, 2.4);
  // embers drifting up
  for (const [x, y] of [[20, 8], [38, 6], [43, 17], [14, 21], [36, 2]]) p.r(x, y, 1, 1, '#ffb040');
};

