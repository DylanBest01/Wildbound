/* Batch 1 roster overhaul: hand detail for the new families */

/* Kindlet, Smoulderkite, Firebrand */
HD_TEXTURED.add('firehawk');
ART_HD.firehawk = (p, s) => {
  hdBase(p, () => ART.firehawk(p, s));
  const q = at64(p), ft = '#d8a840';
  if (s === 0) {
    q.eye(24, 31, 1.7, '#3a1a10');
    q.tufts(35, 46, 12, 11, '#9a7a64', -2.6, -0.4, 6, 1.8, 1);
    q.feathers(41, 45, 5, 6, '#3a2a20', 2.6, 2.2);
    q.px(15, 34.6, '#5a4a40'); q.ln([20, 32, 23, 32], 1, '#6a5040');
    q.claws([[29, 61, 2.6, 1.2], [37, 61, 0.6, 1.2]], ft);
  } else if (s === 1) {
    q.eye(24, 30, 1.6, '#ffa030');
    q.feathers(34, 44, 8, 7, '#4e3426', 3, 2.4);
    q.ln([50, 22, 56, 30], 1, '#5a3e2e'); q.ln([47, 30, 54, 36], 1, '#5a3e2e');
    q.px(14, 33, '#4a4040'); q.ln([20, 31, 22.6, 29.6], 1, '#a07a5a');
    q.claws([[29, 61, 2.6, 1.3], [37, 61, 0.6, 1.3]], ft);
  } else {
    q.glow(24, 25, 1.9, '#ffb030');
    q.feathers(35, 42, 8, 8, '#3e2618', 3.2, 2.6);
    for (const [a, b, c, d] of [[22, 26, 8, 14], [18, 30, 6, 22], [46, 26, 56, 12], [50, 30, 58, 22]]) q.ln([a, b, c, d], 1, '#5a3a26');
    q.ln([15, 55.4, 36, 51.6], 1, '#8a5a30'); q.px(12, 29, '#4a3a34');
    for (const [x, y] of [[12, 46], [18, 44], [58, 52]]) q.px(x, y, '#ffe080');
    q.claws([[30, 54.6, 2.2, 1.4], [36, 53.6, 1.6, 1.4]], '#2a1a10');
  }
};

/* The glow is kept for the starters, Magswoop and the other birds of light, Spirit, Frost and Volt Wildlings,
   star and moon themed finals and the legends. Tough, earthy finals lose it and rely on their shapes instead. */
for (const k of ['grinokka', 'boomeroo', 'echidrill', 'canebrute', 'thornmoloch', 'cassowrath', 'frondfrog', 'crocodread', 'stingulus',
  'pyrobeard', 'devilash', 'emurge', 'dingorra', 'coralback', 'goannox', 'octavenom', 'stripestral', 'mandibull', 'pelagrand', 'aquilarch',
  'hollowmaw', 'barrascald', 'thornphasm', 'scorchemist', 'azurascale', 'fiercoil', 'aurumole', 'tidemane', 'tapestrix', 'thornacle',
  'cathedrite', 'gurgulon', 'mirelong', 'funnelord', 'citadclaw', 'tidelash', 'anemonarch', 'crescentail', 'dronewood', 'billyblaze']) if (SPECIES[k]) delete SPECIES[k].mystic;

/* Megalanox and Dromornox: the third stages added to the goanna and emu families */
const HD_GOANNA_12 = ART_HD.goanna, HD_EMU_12 = ART_HD.emu;
ART_HD.goanna = (p, s) => {
  if (s < 2) return HD_GOANNA_12(p, s);
  hdBase(p, () => ART.goanna(p, 2));
  const q = at64(p);
  q.eye(16, 22.6, 1.6, '#e8c040', true);
  q.scales(36, 44, 15, 8, 40, '#8a8270', '#2e2820'); q.scales(15, 26, 6, 4, 8, '#8a8270', '#2e2820');
  q.claws([[20, 61.4, 2.7, 1.4], [42, 61.4, 2.7, 1.4]]);
};
ART_HD.emu = (p, s) => {
  if (s < 2) return HD_EMU_12(p, s);
  hdBase(p, () => ART.emu(p, 2));
  const q = at64(p);
  q.glow(19, 9, 1.8, '#9ad8ff');
  q.feathers(40, 34, 14, 9, '#4a3426', 3.4, 3);
  q.ln([4, 10, 14, 7.4], 1, '#f0d080'); q.ln([20, 28, 17, 17], 1, '#7a8aaa');
};

/* Hand detail for the six legend, wonder and Dreaming lines (roster3.js) */
for (const f of ['stormcloud', 'grasstree', 'yowie', 'fallenstar', 'soak', 'ochre']) HD_TEXTURED.add(f);
/* Cumulet, Stormbank, Hectorus: puffed highlights on top, darker rain-heavy bellies */
ART_HD.stormcloud = (p, s) => {
  hdBase(p, () => ART.stormcloud(p, s));
  const q = at64(p), hi = '#ffffff', bolt = '#fff27a';
  if (s === 0) {
    q.ln([26, 30, 30, 27, 34, 26.4, 38, 27, 42, 30], 1, hi); q.ln([18, 39, 21, 36], 1, hi); q.ln([47, 36, 50, 39], 1, hi);
    q.ln([22, 47.6, 34, 49, 46, 47.6], 1, '#a8b4c8');
    q.eye(29, 39, 1.7, '#2a3a5a'); q.eye(37, 39, 1.7, '#2a3a5a');
    q.px(25, 41.4, '#fff8c0'); q.px(41, 41.4, '#fff8c0');
  } else if (s === 1) {
    q.ln([21, 22, 25, 19, 30, 19.6], 1, '#eef2f8'); q.ln([36, 21, 40, 20, 44, 22], 1, '#eef2f8'); q.ln([12, 35, 15, 31], 1, '#d8dee8'); q.ln([52, 31, 55, 35], 1, '#d8dee8');
    q.ln([16, 47, 33, 49.6, 50, 47], 1, '#5a6476');
    q.glow(28, 33, 1.9, bolt); q.glow(37, 33, 1.9, bolt);
    q.px(10, 47, '#ffffff'); q.px(56, 47, '#ffffff');
  } else {
    q.ln([8, 15, 20, 11, 32, 9, 44, 11, 56, 15], 1, hi); q.ln([22, 19.6, 42, 19.6], 1, '#dde4ee');
    q.ln([12, 46, 32, 50, 52, 46], 1, '#2a303c'); q.ln([16, 30, 20, 26], 1, '#c4ceda'); q.ln([44, 26, 48, 30], 1, '#c4ceda');
    q.glow(25, 34, 2.2, bolt); q.glow(38, 34, 2.2, bolt);
    for (const [x, y] of [[10, 52], [31, 55], [52, 52]]) q.px(x, y, '#ffffff');
  }
};
/* Spearling, Torchgrass, Pyroxanth: bark notches, bright blade tips, sparks off the spike */
ART_HD.grasstree = (p, s) => {
  hdBase(p, () => ART.grasstree(p, s));
  const q = at64(p), bark = '#4e4238', tip = '#c8e888';
  if (s === 0) {
    for (const y of [47, 52, 57]) q.ln([27, y, 29, y - 0.6], 1, bark);
    q.ln([32, 44, 30, 32], 1, tip); q.ln([33, 44, 38, 33], 1, tip);
    q.eye(29, 51, 1.6, '#3a2a1a'); q.eye(35, 51, 1.6, '#3a2a1a');
  } else if (s === 1) {
    for (const [x, y] of [[28, 36], [35, 41], [29, 48], [35, 54]]) q.ln([x, y, x + 2, y - 1], 1, bark);
    q.ln([32, 32, 26, 14], 1, tip); q.ln([32, 32, 40, 13], 1, tip);
    q.px(32, 7, '#fff0a0'); q.px(30, 12, '#fff0a0'); q.px(34, 18, '#fff0a0');
    q.glow(29, 42, 1.6, '#ffb040'); q.glow(35, 42, 1.6, '#ffb040');
  } else {
    for (const [x, y] of [[24, 40], [37, 44], [26, 54], [38, 58]]) q.ln([x, y, x + 2, y - 1], 1, bark);
    q.ln([31, 30, 22, 10], 1, tip); q.ln([31, 30, 42, 9], 1, tip); q.ln([52, 24, 58, 16], 1, tip);
    for (const [x, y] of [[26, 4], [31, 6], [24, 14], [36, 20]]) q.px(x, y, '#fff0a0');
    q.glow(28, 40, 1.9, '#ffd060'); q.glow(36, 40, 1.9, '#ffd060');
  }
};
/* Yowlet, Yowlurk, Yowrath: shaggy tufts, a broad nose, big hands */
ART_HD.yowie = (p, s) => {
  hdBase(p, () => ART.yowie(p, s));
  const q = at64(p), nail = '#d8ccb4';
  if (s === 0) {
    q.tufts(33, 48, 11, 11, '#7a5a3a', -0.6, 0.9, 5, 2);
    q.tufts(30, 32, 9, 8, '#7a5a3a', -2.6, -0.6, 5, 2);
    q.eye(25, 33, 1.5, '#4a2a1a'); q.eye(30, 33, 1.5, '#4a2a1a');
    q.e(27.4, 35.4, 1.4, 0.9, '#4a2e20');
  } else if (s === 1) {
    q.tufts(36, 40, 13, 15, '#74543a', -0.8, 1, 6, 2.2);
    q.tufts(26, 24, 9, 8, '#74543a', -2.8, -0.4, 6, 2.2);
    q.eye(21, 25, 1.5, '#c89a30'); q.eye(26, 25, 1.5, '#c89a30');
    q.e(23.4, 27.4, 1.5, 1, '#4a2e20');
    q.claws([[14, 59, 1.8, 1.6], [16.5, 59.4, 1.6, 1.6], [19, 59, 1.4, 1.6]], nail);
  } else {
    q.tufts(33, 38, 17, 18, '#6a5040', -0.9, 0.8, 7, 2.6);
    q.tufts(26, 20, 11, 10, '#6a5040', -2.9, -0.3, 7, 2.4);
    q.glow(19, 20, 1.9, '#9af0ff'); q.glow(26, 20, 1.9, '#9af0ff');
    q.claws([[7, 58, 1.9, 1.8], [10, 59, 1.6, 1.8], [13, 58.6, 1.3, 1.8]], nail);
  }
};
/* Glintseed, Starstride, Skywarden: a bright facet on each star, folds in the night cloak */
ART_HD.fallenstar = (p, s) => {
  hdBase(p, () => ART.fallenstar(p, s));
  const q = at64(p), shine = '#fff8d8';
  if (s === 0) {
    q.ln([30, 44, 30, 31], 1, shine); q.ln([30, 44, 19, 40], 1, '#fff0b0');
    q.eye(27, 43, 1.7, '#5a3a10'); q.eye(34, 43, 1.7, '#5a3a10');
    q.px(42, 38, '#ffffff'); q.px(20, 52, '#ffffff');
  } else if (s === 1) {
    q.ln([32, 15, 32, 5], 1, shine); q.ln([32, 22, 44, 44], 1, '#4a4e8a'); q.ln([30, 24, 22, 44], 1, '#20224a');
    q.eye(29, 15, 1.5, '#5a3a10'); q.eye(34, 15, 1.5, '#5a3a10');
  } else {
    q.ln([32, 22, 30, 40, 32, 56], 1, '#4a4e90'); q.ln([20, 30, 18, 46], 1, '#4a4e90'); q.ln([44, 30, 46, 46], 1, '#4a4e90');
    q.ln([12.6, 16, 14.4, 60], 1, '#e8c878'); q.ln([32, 16, 32, 7], 1, shine);
    q.glow(29, 16, 1.6, '#fff8d0'); q.glow(35, 16, 1.6, '#fff8d0');
  }
};
/* Soaklet, Wellkeep, Springwarden: glints on the water, grit in the sandstone */
ART_HD.soak = (p, s) => {
  hdBase(p, () => ART.soak(p, s));
  const q = at64(p), grit = '#9a5228', lite = '#f0b878';
  if (s === 0) {
    q.ln([33, 41.4, 37, 41.4], 1, '#ffffff');
    q.px(36, 52, grit); q.px(41, 48, grit); q.px(22, 52, lite);
    q.eye(24, 48, 1.7, '#2a4a6a'); q.eye(30, 48, 1.7, '#2a4a6a');
  } else if (s === 1) {
    q.ln([29, 29.4, 34, 29.4], 1, '#ffffff'); q.px(43, 44, '#a8e0ff');
    q.px(34, 40, grit); q.px(46, 50, grit); q.px(16, 52, lite); q.px(38, 52, lite);
    q.eye(20, 44, 1.6, '#2a4a6a'); q.eye(27, 44, 1.6, '#2a4a6a');
  } else {
    q.ln([31, 28.4, 37, 28.4], 1, '#ffffff'); q.ln([20, 9, 26, 10], 1, '#d8f4ff');
    q.px(44, 42, grit); q.px(50, 48, grit); q.px(14, 40, lite); q.px(38, 50, lite);
    q.eye(18, 44, 2, '#2a5a8a'); q.eye(27, 44, 2, '#2a5a8a');
  }
};
/* Ochrelet, Ochrewalk, Ochrelith: layered stone with cracks and lighter edges */
ART_HD.ochre = (p, s) => {
  hdBase(p, () => ART.ochre(p, s));
  const q = at64(p), edge = '#d06a40', crack = '#5a2010';
  if (s === 0) {
    q.ln([21, 50, 43, 49.4], 1, edge); q.ln([36, 52, 38, 56], 1, crack);
    q.eye(27, 41, 1.7, '#3a1a10'); q.eye(34, 41, 1.7, '#3a1a10');
  } else if (s === 1) {
    q.ln([22, 40, 42, 40], 1, edge); q.ln([25, 27, 39, 27], 1, edge); q.ln([30, 44, 32, 48, 31, 52], 1, crack);
    q.glow(29, 21, 1.6, '#ffc060'); q.glow(35, 21, 1.6, '#ffc060');
  } else {
    q.ln([12, 28, 52, 28], 1, edge); q.ln([14, 41, 50, 41], 1, edge); q.ln([26, 36, 28, 42, 26, 48], 1, crack); q.ln([42, 44, 40, 50], 1, crack);
    q.glow(28, 15, 1.9, '#ffd080'); q.glow(36, 15, 1.9, '#ffd080');
  }
};

/* Gibberfang, Nightgnash and Moonhowl: the third stages added to the taipan, devil and dingo families */
for (const [id, hd] of [
  ['gibberfang', q => {
    q.eye(20, 17, 1.8, '#e07a30', true);
    q.scales(32, 55, 19, 4.6, 22, '#c8a060', '#5a4020'); q.scales(38, 48, 12, 3.6, 12, '#c8a060', '#5a4020');
    q.ln([10, 15, 22, 14], 1, '#5a4a3a'); q.px(7, 20.4, '#ffffff'); q.px(11, 21, '#ffffff');
  }],
  ['nightgnash', q => {
    q.tufts(40, 42, 19, 13, '#3e363c', -2.4, -0.6, 7, 2.2);
    q.tufts(18, 31, 14, 12, '#3e363c', -2.2, -1.2, 3, 2);
    q.eye(17, 26.6, 1.9, '#c8303a');
    q.claws([[17, 61, 3, 1.6], [20, 61.4, 3, 1.6], [27, 61, 3, 1.6]], '#e8e0d0');
    q.px(5, 34, '#ffffff'); q.ln([22, 49, 26, 48.4], 1, '#d8d0c4');
  }],
  ['moonhowl', q => {
    q.tufts(27, 40, 6, 9, '#fbe6c0', 2.2, 3.6, 4, 1.8);
    q.tufts(44, 50, 12, 10, '#e8a860', -2.2, -0.6, 5, 2);
    q.ln([16, 12.6, 19.4, 12], 1, '#3a2010'); q.px(8, 5, '#fff8e0');
    q.claws([[25, 61, 3, 1.4], [32, 61, 3, 1.4]], '#f0e4cc');
  }]
]) {
  const S = SPECIES[id]; if (!S) continue;
  const [fam, st] = S.art, old = ART_HD[fam];
  ART_HD[fam] = (p, s) => {
    if (s !== st) return old ? old(p, s) : hdBase(p, () => ART[fam](p, s));
    hdBase(p, () => ART[fam](p, s)); hd(at64(p));
  };
}
