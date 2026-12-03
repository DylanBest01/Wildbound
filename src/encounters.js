/* =========================================================
   WILD ENCOUNTERS: one small, themed table per map
   Each route has about six Wildlings (side areas and caves about five), grouped by
   biome, and each line turns up in no more than three places. This replaces everything
   the roster files added with addEnc. Base forms are listed: wildEncounter evolves them
   to suit the level (evolvedFor). Species not in the game yet are skipped and the
   weights renormalised, so new lines can be slotted in ahead of time.
   ========================================================= */
const ENC_TABLE = {
  // the start: bush tracks and woods
  route1: [[2, 5], 'quokkit', 'swooplet', 'joeling', 'larvel', 'kookit', 'skinklet'],
  creek: [[4, 6], 'toxoad', 'nymphlet', 'squirmlet', 'spikidna', 'fronglet'],
  woods: [[5, 8], 'redbit', 'sugaspark', 'flitlet', 'stickle', 'kookit', 'dangleglow'],
  foothills: [[7, 9], 'stumplet', 'fluttle', 'numbling', 'skinklet', 'spikidna'],
  // the coast
  route3: [[12, 15], 'pipguin', 'scoopling', 'turtleaf', 'icypip', 'seadrift', 'peglet'],
  saltpan: [[14, 17], 'cuttlet', 'spinestar', 'anemite', 'icelid', 'inkygnet'],
  // red dirt country
  route4: [[18, 22], 'thornit', 'bilbit', 'emulet', 'goanlet', 'antick', 'ochrelet'],
  willyflats: [[21, 24], 'dinglet', 'hisslet', 'rangling', 'geckopal', 'mindle', 'soaklet'],
  // the monsoon tropics
  route5: [[24, 28], 'chirrup', 'didgelet', 'coilet', 'pteroo', 'barrafry', 'cumulet'],
  stormridge: [[26, 29], 'vanelet', 'cumulet', 'fanlet', 'boomble', 'sugaspark'],
  // rainforest
  route6: [[28, 32], 'cassowlet', 'wedgling', 'glintle', 'pteroo', 'gumshade', 'yowlet'],
  canopygully: [[30, 33], 'cassowlet', 'larvel', 'stickle', 'fronglet', 'coilet'],
  // mangroves
  route7: [[30, 35], 'snapling', 'jellbox', 'mudnip', 'kraitlet', 'neckling', 'nudiling'],
  tidalcreek: [[33, 36], 'ringling', 'flipup', 'raylet', 'calfin', 'dropcub'],
  // fire country
  route8: [[36, 39], 'beardlet', 'termound', 'goldig', 'billet', 'kindlet', 'spearling'],
  obsidianpass: [[38, 41], 'thornit', 'beardlet', 'boomble', 'dangleglow', 'auralet'],
  // the south coast
  route9: [[38, 43], 'tazzle', 'dugling', 'speckling', 'relicub', 'wombit', 'floelet'],
  clifftop: [[42, 45], 'wedgling', 'scoopling', 'calfin', 'tazzle', 'glintseed'],
  // post-game
  route10: [[44, 50], 'dustling', 'hisslet', 'relicub', 'thylakit', 'soaklet', 'glintseed'],
  route11: [[45, 50], 'barrafry', 'raylet', 'anemite', 'spinestar', 'nudiling', 'speckling'],
  route12: [[44, 49], 'snoozum', 'snowsprig', 'wombit', 'dinglet', 'floelet', 'auralet'],
  summittrack: [[50, 53], 'snoozum', 'snowsprig', 'wombit', 'emulet', 'yowlet'],
  // caves
  'grotto1,grotto2': [[28, 31], 'dangleglow', 'flitlet', 'fluttle', 'numbling', 'geckopal'],
  'lava1,lava2': [[37, 40], 'beardlet', 'thornit', 'goanlet', 'kindlet', 'ochrelet'],
  'ascent1,ascent2,ascent3': [[50, 53], 'snoozum', 'snowsprig', 'relicub', 'wedgling', 'dinglet', 'yowlet']
};
// first-listed Wildlings are the commonest
const ENC_W = [26, 21, 18, 15, 11, 9];
function applyEncTables() {
  for (const [ids, [lv, ...sps]] of Object.entries(ENC_TABLE)) for (const id of ids.split(',')) {
    const m = MAPS[id]; if (!m) continue;
    const E = sps.filter(sp => SPECIES[sp]).map((sp, i) => ({ sp, min: lv[0], max: lv[1], w: ENC_W[i] || 8 }));
    normEnc(E); m.encounters = E;
  }
}
applyEncTables();
