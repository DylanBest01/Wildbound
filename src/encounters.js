/* =========================================================
   WILD ENCOUNTERS: one small, themed table per map, in the Platinum mould
   - Every table has 4 to 6 Wildlings, and each form counts as one.
   - Wildlings turn up exactly as listed (wildEncounter no longer evolves them by level).
   - Before the third Lodge, tables are mostly first stages; a second stage may turn up
     as a rare (2-5%) find on routes whose levels reach its evolution level. From Lodge 4 on, first and second stages mix, and
     third stages are rare finds from Lodge 6 on.
   - The pseudo-legendary lines (roster3.js) are 1-3% finds, Cumulet as early as the
     Galah Foothills.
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
  creek: [[4, 6], ['toxoad', 30], ['fronglet', 25], ['nymphlet', 20], ['squirmlet', 15], ['skinklet', 10]],
  woods: [[5, 8], ['redbit', 30], ['sugaspark', 25], ['stickle', 20], ['flitlet', 12], ['dangleglow', 10]],
  foothills: [[7, 9], ['numbling', 30], ['spikidna', 25], ['fluttle', 20], ['stumplet', 13], ['skinklet', 10], ['cumulet', 2]],
  wattlegully: [[16, 19], ['kookit', 35], ['fluttle', 25], ['spikidna', 20], ['stickle', 15], ['cackaburra', 5, 18, 19]],
  lagoonwalk: [[6, 9], ['toxoad', 28], ['nymphlet', 25], ['squirmlet', 20], ['turtleaf', 14], ['larvel', 10], ['chrysalim', 3, 8, 9]],
  // the coast (Lodge 2): Saltbush Trail, Windmill Rise, Banksia Heath and the Saltpan Flats
  route3: [[12, 15], ['pipguin', 30], ['scoopling', 25], ['turtleaf', 20], ['peglet', 12], ['seadrift', 10]],
  windmill: [[13, 15], ['vanelet', 32], ['swooplet', 28], ['emulet', 20], ['sugaspark', 17]],
  banksiaheath: [[14, 17], ['quokkit', 28], ['skinklet', 24], ['numbling', 20], ['seadrift', 15], ['spikidna', 10], ['redfang', 3, 16, 17]],
  saltpan: [[16, 18], ['cuttlet', 28], ['spinestar', 24], ['anemite', 20], ['inkygnet', 13], ['icelid', 12]],
  // red dirt country (Lodge 3)
  route4: [[18, 22], ['thornit', 30], ['bilbit', 25], ['goanlet', 20], ['antick', 13], ['emulet', 8], ['spearling', 4, 18, 20]],
  willyflats: [[21, 24], ['dinglet', 30], ['rangling', 25], ['hisslet', 20], ['geckopal', 12], ['mindle', 9], ['ochrelet', 4, 19, 22]],
  stockyard: [[22, 25], ['emulet', 32], ['bilbit', 24], ['dinglet', 20], ['antick', 15], ['emurge', 5, 25, 25], ['soaklet', 4, 20, 22]],
  dingofence: [[22, 25], ['rangling', 28], ['bilbit', 24], ['mindle', 20], ['goanlet', 15], ['antick', 10], ['wallarang', 3, 25, 25]],
  // the gibber plains and the first crossing of the Great Divide (after Lodge 3)
  gibbertrack: [[24, 26], ['dustling', 32], ['hisslet', 25], ['didgelet', 20], ['chirrup', 18], ['ochrewalk', 5, 24, 25]],
  saltlake: [[25, 27], ['mindle', 34], ['scoopling', 26], ['dustling', 22], ['magswoop', 18]],
  'divwest1,divwest2': [[25, 28], ['flitlet', 30], ['squirmlet', 25], ['geckopal', 20], ['redfang', 15, 26, 29], ['ghostwing', 10, 27, 29]],
  // the monsoon tropics (Lodge 4)
  route5: [[24, 28], ['chirrup', 30], ['didgelet', 23], ['coilet', 18], ['pteroo', 15], ['barrafry', 12], ['kindlet', 2, 24, 27]],
  stormridge: [[26, 29], ['vanelet', 30], ['fanlet', 25], ['boomble', 20], ['voltglider', 15], ['spectrafan', 7], ['joeling', 3, 26, 28]],
  stormgorge: [[27, 30], ['glintle', 30], ['pteroo', 25], ['cicadrone', 20], ['thornphasm', 13], ['aurocarab', 10], ['cumulet', 2, 27, 29]],
  // rainforest (Lodge 5)
  route6: [[28, 32], ['cassowarden', 30], ['gumshade', 23], ['glintle', 20], ['coilet', 15], ['aurocarab', 10], ['yowlet', 2, 28, 30]],
  canopygully: [[30, 33], ['fronglet', 28], ['cassowarden', 22], ['hollowmaw', 20], ['mothalune', 17], ['gumshade', 10], ['wedgling', 3, 28, 29]],
  'grotto1,grotto2': [[28, 31], ['glimmet', 33], ['ghostwing', 32], ['stripestral', 18], ['geckopal', 15], ['glintseed', 2, 28, 29]],
  lyrebird: [[31, 34], ['dropcub', 28], ['spectrafan', 22], ['pteroo', 20], ['hollowmaw', 18], ['gumshade', 12], ['canebrute', 3, 31, 33]],
  // the heart of the Great Divide, and down the escarpment (after Lodge 5)
  'divheart1,divheart2': [[33, 36], ['floelet', 32], ['tazzle', 26], ['frostpole', 22], ['thylakit', 20]],
  escarpment: [[34, 37], ['cassowarden', 28], ['tapestrix', 24, 34, 36], ['aurocarab', 20], ['cackaburra', 16], ['frondfrog', 10], ['boxaroo', 2, 34, 35]],
  // mangroves (Lodge 6)
  route7: [[30, 35], ['mudnip', 28], ['kraitlet', 22], ['neckling', 20, 30, 33], ['jellbox', 15], ['nudiling', 12], ['snapling', 3, 28, 29]],
  tidalcreek: [[33, 36], ['ringling', 28], ['flipup', 22], ['raylet', 20], ['calfin', 15], ['dropcub', 12], ['mirelong', 3]],
  croccrossing: [[34, 37], ['citadclaw', 48], ['mirelong', 22], ['tidemane', 15], ['raylet', 12], ['snapling', 3, 28, 29]],
  // fire country (Lodge 7)
  route8: [[36, 39], ['beardlet', 30], ['termound', 22], ['goldig', 20, 33, 37], ['billet', 15, 33, 36], ['scorchemist', 10], ['smoulderkite', 3]],
  'lava1,lava2': [[37, 40], ['thornmoloch', 28], ['goannox', 25], ['aurumole', 21], ['beardlet', 20], ['ochrewalk', 4], ['pyrobeard', 2, 38, 40]],
  obsidianpass: [[38, 41], ['thornmoloch', 33], ['scorchemist', 28], ['cathedrite', 22], ['auralet', 15], ['lumiflare', 2]],
  basaltsteps: [[40, 43], ['billyblaze', 25], ['cathedrite', 20], ['aurumole', 18], ['pyrobeard', 18], ['auralet', 15], ['pyroxanth', 4]],
  burntcountry: [[39, 42], ['dronewood', 33], ['torchgrass', 26], ['tapestrix', 22], ['billyblaze', 17], ['pyroxanth', 2, 41, 42]],
  // the south coast (Lodge 8)
  route9: [[38, 43], ['tazzle', 27], ['dugling', 22], ['speckling', 20], ['wombastion', 15], ['relicub', 13], ['devilash', 3, 40, 43]],
  clifftop: [[42, 45], ['pelagrand', 35], ['breachorus', 22], ['devilash', 20], ['faerguin', 15], ['wedgetalon', 5], ['starstride', 3]],
  shellbeach: [[43, 46], ['coralback', 28], ['chromacuttle', 22], ['seadryad', 20], ['octavenom', 15], ['swanoir', 12], ['tidemane', 3]],
  lighthouseroad: [[44, 47], ['hoistergeist', 26], ['tidelash', 22], ['dugaia', 18, 45, 47], ['breachorus', 15], ['faerguin', 12], ['stingulus', 7]],
  // the Alpine Way and the Peak Climb (the climax)
  alpineway: [[45, 48], ['dreadrop', 28], ['azurelle', 24], ['zephyrdart', 20], ['grinokka', 16], ['thylaspectre', 12]],
  'peak1,peak2,peak3': [[46, 49], ['coolabox', 30], ['millstorm', 26], ['funnelord', 24], ['barrascald', 20]],
  // the high country, on the way to the Council
  route12: [[44, 49], ['snoozum', 25], ['snowsprig', 22], ['wombastion', 18], ['dingorra', 15], ['bergalith', 15], ['frostpole', 5]],
  summittrack: [[50, 53], ['hibernox', 25], ['frostbark', 22], ['frostpole', 18], ['bergalith', 17], ['wombolith', 15], ['yowrath', 3, 50, 52]],
  'ascent1,ascent2,ascent3': [[50, 53], ['hibernox', 25], ['frostbark', 22], ['aeonox', 18], ['crescentail', 18], ['australis', 15], ['yowrath', 2]],
  // post-game
  route10: [[44, 50], ['dustling', 30], ['thylaspectre', 25, 40, 44], ['fiercoil', 24, 40, 43], ['aeonox', 15], ['springwarden', 4], ['gibberfang', 2]],
  route11: [[45, 50], ['barrascald', 25], ['mantaurora', 20], ['anemonarch', 15], ['thornacle', 15], ['opaluster', 15], ['starmaw', 10]]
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
   The three starter lines, then every line in the order you'd first meet it along
   the main path, each line kept together from first stage to last; then the
   pseudo-legendary lines, the three Keepers and the legends. Species that aren't in
   the game yet are skipped; anything missing from the list goes on the end.
   ========================================================= */
const REGIONAL_DEX = [
  // starters
  'koalip', 'gumbark', 'eucalorn', 'frillit', 'cindrill', 'pyrofrill', 'platypup', 'plashbill', 'torrentypus',
  // Bushwalk Track and Creekside Track
  'quokkit', 'grinokka', 'swooplet', 'magswoop', 'kookit', 'cackaburra', 'larvel', 'chrysalim', 'azurelle',
  'toxoad', 'canebrute', 'fronglet', 'frondfrog', 'nymphlet', 'zephyrdart', 'squirmlet', 'gurgulon', 'skinklet', 'azurascale',
  // Lagoon Walk
  'turtleaf', 'coralback',
  // Ironbark Woods and the Galah Foothills
  'redbit', 'redfang', 'funnelord', 'sugaspark', 'voltglider', 'stickle', 'thornphasm', 'flitlet', 'ghostwing',
  'dangleglow', 'glimmet', 'lumiflare', 'numbling', 'stripestral', 'spikidna', 'echidrill', 'fluttle', 'mothalune', 'stumplet', 'hollowmaw',
  // Saltbush Trail, Windmill Rise, Banksia Heath and the Saltpan Flats
  'pipguin', 'faerguin', 'scoopling', 'pelagrand', 'peglet', 'hoistergeist', 'seadrift', 'seadryad',
  'vanelet', 'millstorm', 'emulet', 'emurge', 'dromornox',
  'cuttlet', 'chromacuttle', 'spinestar', 'thornacle', 'anemite', 'anemonarch', 'inkygnet', 'swanoir', 'icelid', 'coolabox',
  // Red Sand Track, Willy-Willy Flats, Redgum Downs and the Dingo Fence
  'thornit', 'thornmoloch', 'bilbit', 'lunabil', 'goanlet', 'goannox', 'megalanox', 'antick', 'mandibull',
  'spearling', 'torchgrass', 'pyroxanth',
  'dinglet', 'dingorra', 'moonhowl', 'rangling', 'wallarang', 'crescentail', 'hisslet', 'fiercoil', 'gibberfang',
  'geckopal', 'opalisk', 'mindle', 'minmirage', 'ochrelet', 'ochrewalk', 'ochrelith', 'soaklet', 'wellkeep', 'springwarden',
  // Gibber Track, Salt Lake Track and the Great Divide's West Tunnel
  'dustling', 'willywraith', 'chirrup', 'cicadrone', 'didgelet', 'dronewood',
  // Monsoon Track, Stormfront Ridge and Stormwater Gorge
  'coilet', 'tapestrix', 'pteroo', 'pterolune', 'barrafry', 'barrascald',
  'fanlet', 'spectrafan', 'boomble', 'scorchemist', 'glintle', 'aurocarab',
  // Rainforest Walk, Canopy Gully, the Glowworm Grotto and Lyrebird Range
  'cassowlet', 'cassowarden', 'cassowrath', 'gumshade', 'wraithgum', 'dropcub', 'dreadrop',
  // the Great Divide's Heart
  'floelet', 'bergalith', 'tazzle', 'devilash', 'nightgnash', 'icypip', 'frostpole', 'thylakit', 'thylaspectre',
  // Mangrove Boardwalk, Tidal Creek and Croc Crossing
  'mudnip', 'citadclaw', 'kraitlet', 'tidelash', 'neckling', 'mirelong', 'jellbox', 'stingulus', 'nudiling', 'opaluster',
  'ringling', 'octavenom', 'flipup', 'tidemane', 'raylet', 'mantaurora', 'calfin', 'breachorus',
  // Ashfall Road, the Lava Tubes, Obsidian Pass and Basalt Steps
  'beardlet', 'pyrobeard', 'termound', 'cathedrite', 'goldig', 'aurumole', 'billet', 'billyblaze', 'auralet', 'australis',
  // Coastline Highway and Clifftop Way
  'dugling', 'dugaia', 'speckling', 'starmaw', 'wombit', 'wombastion', 'wombolith', 'relicub', 'aeonox',
  // the Snowy Mountains
  'snoozum', 'hibernox', 'snowsprig', 'frostbark',
  // the pseudo-legendary lines
  'cumulet', 'stormbank', 'hectorus', 'kindlet', 'smoulderkite', 'firebrand', 'yowlet', 'yowlurk', 'yowrath',
  'glintseed', 'starstride', 'skywarden', 'wedgling', 'wedgetalon', 'aquilarch', 'joeling', 'boxaroo', 'boomeroo',
  'snapling', 'saltjaw', 'crocodread',
  // the Keepers and the legends
  'monsoona', 'arridune', 'ashbloom', 'bunyawl', 'thylarion'
];
{
  const listed = REGIONAL_DEX.filter(id => SPECIES[id]);
  const rest = DEX_ORDER.filter(id => !listed.includes(id));
  DEX_ORDER.length = 0; DEX_ORDER.push(...listed, ...rest);
}
