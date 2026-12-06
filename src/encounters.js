/* =========================================================
   WILD ENCOUNTERS: one small, themed table per map, in the Platinum mould
   - Every table has 4 to 6 Wildlings, and each form counts as one.
   - Wildlings turn up exactly as listed (wildEncounter no longer evolves them by level).
   - Before the third Lodge, tables are mostly first stages; a second stage may turn up
     as a rare (2-5%) find on routes whose levels reach its evolution level. From Lodge 4 on, first and second stages mix, and
     third stages are rare finds from Lodge 6 on.
   - The pseudo-legendary lines (roster3.js) are 1-3% finds, Tinkit (the clockwork Volt one, newlines.js) as early as the
     Galah Foothills. Cumulet (Hectorus) is a normal line now and an ordinary find there.
   - Every line that ends in an Apex giant is a rare find too (weight 2-3, about 2-4%), whatever
     the stage. apexspawn.js also hides one Apex-line first stage before the second Lodge.
   - The fire quoll (Ashkit > Cinderquoll > Pyrequoll) and the leafy seadragon (Driftlet > Frondrake >
     Kelpwyrm) are pseudo-legendary lines, so they're 2-3% finds as well.
   - Each line turns up in no more than three places.
   - An evolved form only turns up where it could really have evolved: never below the
     level its earlier stage evolves at. applyEncTables drops an entry whose levels are
     all too low and lifts the bottom of one that's partly too low.
   - Likewise a Wildling never turns up at or above the level it would have evolved at:
     applyEncTables trims the top of a range that goes too high. Where a zone sits past
     a line's evolution level, list the evolved form instead (test/checks.js flags any
     entry that gets dropped).
   Entry: [species, weight] or [species, weight, minLv, maxLv]. Weights are turned into
   percentages that total 100 (normEnc). Species not in the game are skipped.
   ========================================================= */
const ENC_TABLE = {
  // the start: bush tracks and woods (before Lodge 1)
  route1: [[2, 5], ['quokkit', 35], ['swooplet', 30], ['kookit', 20], ['larvel', 12]],
  creek: [[4, 6], ['toxoad', 30], ['fronglet', 25], ['nymphlet', 3], ['squirmlet', 15], ['skinklet', 10]],
  woods: [[5, 8], ['stickle', 35], ['sugaspark', 30], ['flitlet', 15], ['dangleglow', 15], ['redbit', 3]],
  foothills: [[7, 9], ['tinkit', 3], ['numbling', 30], ['spikidna', 25], ['fluttle', 20], ['stumplet', 13], ['skinklet', 10], ['cumulet', 8]],
  wattlegully: [[16, 19], ['kookit', 35], ['fluttle', 25], ['spikidna', 20], ['stickle', 15], ['cackaburra', 5, 18, 19]],
  lagoonwalk: [[6, 9], ['toxoad', 28], ['nymphlet', 3], ['squirmlet', 20], ['turtleaf', 14], ['larvel', 10], ['chrysalim', 3, 8, 9]],
  // the coast (Lodge 2): Saltbush Trail, Windmill Rise, Banksia Heath and the Saltpan Flats
  route3: [[12, 15], ['pipguin', 30], ['raylet', 20], ['turtleaf', 20], ['peglet', 12], ['driftlet', 2]],
  windmill: [[13, 15], ['fuselet', 18], ['vanelet', 32], ['swooplet', 28], ['emulet', 20], ['sugaspark', 17]],
  banksiaheath: [[14, 17], ['quokkit', 28], ['skinklet', 24], ['numbling', 20], ['driftlet', 2], ['spikidna', 10], ['redbit', 3]],
  saltpan: [[16, 18], ['rimespore', 22], ['anemite', 26], ['inkygnet', 20], ['icelid', 16]],
  // red dirt country (Lodge 3)
  route4: [[18, 22], ['salamite', 12], ['thornit', 30], ['bilbit', 25], ['goanlet', 3], ['antick', 13], ['emulet', 8], ['spearling', 4, 18, 20]],
  willyflats: [[21, 24], ['dinglet', 28], ['rangling', 23], ['hisslet', 18], ['ashkit', 3], ['geckopal', 12], ['ochrelet', 4, 19, 22]],
  stockyard: [[22, 25], ['emulet', 32], ['bilbit', 24], ['dinglet', 20], ['antick', 15], ['emurge', 5, 25, 25], ['soaklet', 4, 20, 22]],
  dingofence: [[22, 25], ['rangling', 26], ['bilbit', 22], ['goanlet', 3], ['ashkit', 2], ['antick', 10], ['wallarang', 3, 25, 25]],
  // the gibber plains and the first crossing of the Great Divide (after Lodge 3)
  gibbertrack: [[24, 26], ['tinkit', 3], ['dustling', 30], ['hisslet', 22], ['geodling', 20], ['didgelet', 16], ['chirrup', 15], ['ochrewalk', 5, 24, 25]],
  saltlake: [[25, 27], ['mindle', 34], ['flurrabit', 22], ['dustling', 22], ['magswoop', 18], ['hornlet', 2]],
  'divwest1,divwest2': [[25, 28], ['flitlet', 30], ['squirmlet', 25], ['geckopal', 20], ['redbit', 3, 26, 29], ['ghostwing', 10, 27, 29]],
  // the monsoon tropics (Lodge 4)
  route5: [[24, 28], ['chirrup', 30], ['didgelet', 23], ['coilet', 18], ['pteroo', 15], ['barrafry', 12], ['kindlet', 2, 24, 27]],
  stormridge: [[26, 29], ['sparkwick', 12], ['vanelet', 30], ['fanlet', 25], ['boomble', 20], ['voltglider', 15], ['spectrafan', 7], ['boxaroo', 8, 26, 28]],
  stormgorge: [[27, 30], ['glintle', 30], ['pteroo', 25], ['cicadrone', 20], ['thornphasm', 13], ['aurocarab', 10], ['stormbank', 8, 27, 29]],
  // rainforest (Lodge 5)
  route6: [[28, 32], ['cassowarden', 3], ['gumshade', 23], ['glintle', 20], ['coilet', 15], ['aurocarab', 10], ['yowlet', 2, 28, 30]],
  canopygully: [[30, 33], ['fronglet', 28], ['cassowarden', 3], ['hollowmaw', 20], ['mothalune', 17], ['gumshade', 10], ['wedgling', 3, 28, 29]],
  'grotto1,grotto2': [[28, 31], ['glimmet', 33], ['ghostwing', 32], ['stripestral', 18], ['geckopal', 15], ['glintseed', 2, 28, 29]],
  lyrebird: [[31, 34], ['dropcub', 28], ['spectrafan', 22], ['pteroo', 20], ['hollowmaw', 18], ['gumshade', 12], ['canebrute', 3, 31, 33]],
  // the heart of the Great Divide, and down the escarpment (after Lodge 5)
  'divheart1,divheart2': [[33, 36], ['frostcap', 14], ['floelet', 32], ['tazzle', 3], ['mindle', 22], ['thylakit', 20], ['clubshell', 3]],
  escarpment: [[34, 37], ['cassowarden', 3], ['tapestrix', 24, 34, 36], ['aurocarab', 20], ['cackaburra', 16], ['frondfrog', 10], ['boomeroo', 5, 34, 35]],
  // mangroves (Lodge 6)
  route7: [[30, 35], ['mudnip', 30], ['ringling', 22], ['neckling', 22, 30, 33], ['jellbox', 18], ['snapling', 3, 28, 29]],
  tidalcreek: [[33, 36], ['ringling', 28], ['flipup', 22], ['raylet', 20], ['calfin', 15], ['dropcub', 12], ['mirelong', 3]],
  croccrossing: [[34, 37], ['citadclaw', 48], ['mirelong', 22], ['tidemane', 15], ['raylet', 12], ['snapling', 3, 28, 29]],
  // fire country (Lodge 7)
  route8: [[36, 39], ['beardlet', 30], ['termound', 22], ['goldig', 20, 33, 37], ['billet', 15, 33, 36], ['scorchemist', 10], ['smoulderkite', 3]],
  'lava1,lava2': [[37, 40], ['pyromander', 14], ['thornmoloch', 26], ['goannox', 3], ['aurumole', 21], ['beardlet', 20], ['ochrewalk', 4], ['pyrobeard', 2, 38, 40], ['scoriath', 2, 40, 40]],
  obsidianpass: [[38, 41], ['pyrocket', 8], ['thornmoloch', 30], ['scorchemist', 24], ['cathedrite', 20], ['crackerjaw', 15], ['auralet', 13], ['lumiflare', 2]],
  basaltsteps: [[40, 43], ['billyblaze', 23], ['cathedrite', 20], ['aurumole', 18], ['pyrobeard', 18], ['auralet', 15], ['pyroxanth', 4], ['scoriath', 2, 42, 43]],
  burntcountry: [[39, 42], ['dronewood', 30], ['torchgrass', 24], ['tapestrix', 18], ['cinderquoll', 3], ['billyblaze', 14], ['pyroxanth', 2, 41, 42]],
  // the south coast (Lodge 8)
  route9: [[38, 43], ['tazzle', 3], ['dugling', 22], ['speckling', 20], ['wombastion', 15], ['relicub', 3], ['devilash', 3, 40, 43]],
  clifftop: [[42, 45], ['mantaurora', 20], ['breachorus', 22], ['devilash', 3], ['faerguin', 15], ['wedgetalon', 5], ['starstride', 3]],
  shellbeach: [[43, 46], ['coralback', 28], ['starmaw', 15], ['frondrake', 3], ['octavenom', 15], ['swanoir', 12], ['tidemane', 3]],
  lighthouseroad: [[44, 47], ['hoistergeist', 30], ['dugaia', 22, 45, 47], ['breachorus', 20], ['faerguin', 16], ['stingulus', 12]],
  // the Alpine Way and the Peak Climb (the climax)
  alpineway: [[45, 48], ['blizzhare', 10], ['dreadrop', 28], ['azurelle', 24], ['grinokka', 20], ['thylaspectre', 14], ['tyrandart', 3]],
  'peak1,peak2,peak3': [[46, 49], ['cogwind', 3], ['coolabox', 34], ['millstorm', 32], ['redfang', 3], ['barrascald', 18], ['thundolith', 8]],
  // the high country, on the way to the Council
  route12: [[44, 49], ['glacimanita', 10], ['snoozum', 25], ['snowsprig', 22], ['wombastion', 18], ['dingorra', 15], ['bergalith', 15], ['minmirage', 5]],
  summittrack: [[50, 53], ['blizzhare', 12], ['hibernox', 25], ['frostbark', 22], ['coolabox', 18], ['bergalith', 17], ['wombolith', 15], ['yowrath', 3, 50, 52]],
  'ascent1,ascent2,ascent3': [[50, 53], ['hibernox', 25], ['frostbark', 22], ['aeonox', 3], ['crescentail', 18], ['australis', 15], ['yowrath', 2]],
  // post-game
  route10: [[44, 50], ['dustling', 30], ['thylaspectre', 25, 40, 44], ['fiercoil', 24, 40, 43], ['aeonox', 3], ['springwarden', 4], ['gibberfang', 2]],
  route11: [[45, 50], ['barrascald', 28], ['mantaurora', 24], ['octavenom', 18], ['anemonarch', 18], ['starmaw', 12]]
};
// the level each evolved form first becomes possible at: { canebrute: 22, ... }
function evoFloor() {
  const f = {};
  for (const s of Object.values(SPECIES)) if (s.evo) f[s.evo[1]] = s.evo[0];
  return f;
}
// the highest level a Wildling can be before it would have evolved: { toxoad: 21, ... }
function evoCeiling(sp) { const s = SPECIES[sp]; return s && s.evo ? s.evo[0] - 1 : Infinity; }
function applyEncTables() {
  const floor = evoFloor();
  for (const [ids, [lv, ...list]] of Object.entries(ENC_TABLE)) for (const id of ids.split(',')) {
    const m = MAPS[id]; if (!m) continue;
    const E = list.filter(([sp]) => SPECIES[sp]).map(([sp, w, lo, hi]) => ({ sp, min: Math.max(lo ?? lv[0], floor[sp] || 0), max: Math.min(hi ?? lv[1], evoCeiling(sp)), w }))
      .filter(e => e.min <= e.max);
    normEnc(E); m.encounters = E;
  }
}
applyEncTables();

/* =========================================================
   THE FIELD JOURNAL ORDER (a fixed regional order, like a regional dex)
   Worked out from the story path: areas in the order you reach them, and in each one
   its wild Wildlings (commonest first), then its trainers, story battles and gifts.
   Each line sits where you first meet any of its stages, kept together from first stage
   to last. Wattle Gully comes after Opal Lodge because its lantana needs the hook from
   Willy-Willy Flats. Then, at the end, the Apex lines, the pseudo-legendary lines and the
   legends, each group in the order you first meet them. Species that aren't in the game
   are skipped; anything missing goes on the end.
   ========================================================= */
const REGIONAL_DEX = [
  // the starters, at the Wildbound Sanctuary
  'koalip', 'gumbark', 'eucalorn', 'frillit', 'cindrill', 'pyrofrill', 'platypup', 'plashbill', 'torrentypus',
  // Bushwalk Track
  'quokkit', 'grinokka', 'swooplet', 'magswoop', 'kookit', 'cackaburra', 'larvel', 'chrysalim', 'azurelle',
  // Creekside Track
  'toxoad', 'canebrute', 'fronglet', 'frondfrog', 'squirmlet', 'gurgulon', 'skinklet', 'azurascale', 'spikidna', 'echidrill',
  'joeling', 'boxaroo', 'boomeroo',
  // Lagoon Walk
  'turtleaf', 'coralback',
  // Ironbark Woods
  'stickle', 'thornphasm', 'sugaspark', 'voltglider', 'flitlet', 'ghostwing', 'dangleglow', 'glimmet', 'lumiflare',
  'hisslet', 'fiercoil', 'gibberfang',
  // Galah Foothills
  'numbling', 'stripestral', 'fluttle', 'mothalune', 'stumplet', 'hollowmaw', 'cumulet', 'stormbank', 'hectorus',
  // Galah Heights Lodge
  'coilet', 'tapestrix', 'didgelet', 'dronewood',
  // Saltbush Trail
  'pipguin', 'faerguin', 'raylet', 'mantaurora', 'peglet', 'hoistergeist', 'dinglet', 'dingorra', 'moonhowl',
  // Windmill Rise
  'vanelet', 'millstorm', 'emulet', 'emurge', 'dromornox', 'fuselet', 'sparkwick', 'pyrocket', 'bilbit', 'lunabil',
  // Saltpan Flats
  'anemite', 'anemonarch', 'rimespore', 'frostcap', 'glacimanita', 'inkygnet', 'swanoir', 'icelid', 'coolabox',
  // Red Sand Track
  'thornit', 'thornmoloch', 'antick', 'mandibull', 'salamite', 'pyromander', 'spearling', 'torchgrass', 'pyroxanth',
  // Willy-Willy Flats
  'rangling', 'wallarang', 'crescentail', 'geckopal', 'opalisk', 'ochrelet', 'ochrewalk', 'ochrelith',
  // Redgum Downs
  'soaklet', 'wellkeep', 'springwarden',
  // Opal Lodge
  'geodling', 'crackerjaw', 'thundolith',
  // Gibber Track
  'dustling', 'willywraith', 'chirrup', 'cicadrone',
  // Salt Lake Track
  'mindle', 'minmirage', 'flurrabit', 'blizzhare',
  // Monsoon Track
  'pteroo', 'pterolune', 'barrafry', 'barrascald', 'kindlet', 'smoulderkite', 'firebrand',
  // Starlight Picture Palace
  'boomble', 'scorchemist',
  // Stormfront Ridge
  'fanlet', 'spectrafan',
  // Stormwater Gorge
  'glintle', 'aurocarab',
  // Rainforest Walk
  'gumshade', 'wraithgum',
  // Lyrebird Range
  'dropcub', 'dreadrop',
  // Great Divide: Heart
  'floelet', 'bergalith', 'thylakit', 'thylaspectre',
  // Mangrove Boardwalk
  'mudnip', 'citadclaw', 'ringling', 'octavenom', 'neckling', 'mirelong', 'jellbox', 'stingulus',
  // Tidal Creek
  'flipup', 'tidemane', 'calfin', 'breachorus',
  // Ashfall Road
  'beardlet', 'pyrobeard', 'termound', 'cathedrite', 'goldig', 'aurumole', 'billet', 'billyblaze',
  // Obsidian Pass
  'auralet', 'australis',
  // Coastline Highway
  'dugling', 'dugaia', 'speckling', 'starmaw', 'wombit', 'wombastion', 'wombolith',
  // Snowy Mountains
  'snoozum', 'hibernox', 'snowsprig', 'frostbark',
  // the Apex lines, in the order you first meet them
  'nymphlet', 'zephyrdart', 'tyrandart', 'cassowlet', 'cassowarden', 'cassowrath', 'goanlet', 'goannox', 'megalanox',
  'hornlet', 'clubshell', 'tortitan', 'tazzle', 'devilash', 'nightgnash', 'yowlet', 'yowlurk', 'yowrath',
  'snapling', 'saltjaw', 'crocodread', 'scoriath', 'relicub', 'aeonox',
  // the pseudo-legendary lines, in the order you first meet them
  'redbit', 'redfang', 'funnelord', 'tinkit', 'cogwind', 'dynamech', 'driftlet', 'frondrake', 'kelpwyrm',
  'wedgling', 'wedgetalon', 'aquilarch', 'ashkit', 'cinderquoll', 'pyrequoll', 'glintseed', 'starstride', 'skywarden',
  // the legends, last, in story order: the three Keepers (Divide Peak), the Thylarion
  // (Ancient Gorge) and the Bunyawl (Billabong Bend, after the Champion)
  'monsoona', 'arridune', 'ashbloom', 'thylarion', 'bunyawl'
];
{
  const listed = REGIONAL_DEX.filter(id => SPECIES[id]);
  const rest = DEX_ORDER.filter(id => !listed.includes(id));
  DEX_ORDER.length = 0; DEX_ORDER.push(...listed, ...rest);
}
