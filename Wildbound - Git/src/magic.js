'use strict';
/* =========================================================
   MAGIC AND WARDING
   Every Wildling has two more stats: Magic (the power behind beams, songs, glows and
   elemental blasts) and Warding (how well it shrugs them off). Physical moves still use
   Attack against Defence; magic moves use Magic against Warding.
   A Wildling's Magic and Warding come from its types and build: Spirit, Volt, Frost and
   Blaze Wildlings lean magical, Brawl and Earth ones lean physical, and the glowing
   finals get a little extra Magic. A species can set base.mag / base.wrd itself instead.
   Old saves keep working: a Wildling caught before this has its Magic and Warding
   potential worked out from the potentials it already has (see stat in mon.js).
   ========================================================= */
const MAGIC_MOVES = [
  // Plain and Bush
  'moonbeam', 'dusksong', 'nightwail', 'pearlbeam', 'sapdrain', 'nectarsip', 'hollowhum', 'flowerspike', 'gumleaf',
  // Blaze
  'embersp', 'frillflare', 'inferno', 'gleamflare', 'sootstorm', 'kilnheat', 'billyboil',
  // Reef and Venom
  'bubblejet', 'riptide', 'kingtide', 'scald', 'artesian', 'toxicooze', 'boilspray', 'toxicfrill',
  // Sky and Earth
  'winggust', 'mothswarm', 'willywhirl', 'starfall', 'mudsplash', 'sandblast', 'mudgulp', 'ochrestorm',
  // Volt
  'zap', 'glidespark', 'thunderclap', 'deepsong', 'sparktrinket', 'glowpulse', 'opalglint', 'convector',
  // Spirit and Frost
  'wraithwail', 'ancientecho', 'phantomlight', 'elderroar', 'snowflurry', 'blizzard', 'coldsnap', 'hailpelt', 'auroralash'
];
for (const id of MAGIC_MOVES) if (MOVES[id]) MOVES[id].cat = 'mag';
// 'mag' for magic moves, 'phys' for physical ones, 'status' for moves that don't hit
const moveCat = mv => !mv.pow ? 'status' : mv.cat === 'mag' ? 'mag' : 'phys';

// two status moves for the new stats
Object.assign(MOVES, {
  stillmind: { name: 'Still Mind', type: 'Spirit', pow: 0, acc: 0, pp: 20, eff: { stat: 'mag', n: 1, self: true }, desc: 'Clears its mind. Raises the user\'s Magic.' },
  wardsong: { name: 'Ward Song', type: 'Plain', pow: 0, acc: 0, pp: 20, eff: { stat: 'wrd', n: 1, self: true }, desc: 'Hums a steady song. Raises the user\'s Warding.' }
});

const MAG_AFF = { Spirit: 1.3, Volt: 1.2, Frost: 1.15, Blaze: 1.15, Reef: 1.05, Bush: 1.05, Sky: 0.95, Venom: 0.95, Plain: 0.9, Earth: 0.8, Brawl: 0.7 };
const WRD_AFF = { Spirit: 1.2, Frost: 1.1, Reef: 1.05, Bush: 1.05, Volt: 1.05, Blaze: 1, Sky: 1, Plain: 0.95, Venom: 0.95, Earth: 0.9, Brawl: 0.85 };
// a few hand tweaks on top of the worked-out values
const MAGIC_TWEAK = {
  magswoop: { mag: 8 }, minmirage: { mag: 12 }, australis: { mag: 10 }, skywarden: { mag: 10, wrd: 6 }, hectorus: { mag: 10 },
  ochrelith: { wrd: 10 }, springwarden: { wrd: 8 }, bunyawl: { mag: 10, wrd: 10 }, thylarion: { wrd: 10 }, lunabil: { mag: 8 }
};
function giveMagicStats() {
  const aff = (sp, T) => sp.types.reduce((a, t) => a + (T[t] ?? 1), 0) / sp.types.length;
  for (const [id, sp] of Object.entries(SPECIES)) {
    const b = sp.base = Object.assign({}, sp.base), tw = MAGIC_TWEAK[id] || {};
    if (b.mag == null) b.mag = clamp(Math.round((0.65 * b.atk + 0.35 * b.spd) * aff(sp, MAG_AFF) * (sp.mystic ? 1.08 : 1)) + (tw.mag || 0), 20, 140);
    if (b.wrd == null) b.wrd = clamp(Math.round((0.6 * b.def + 0.4 * b.hp) * aff(sp, WRD_AFF)) + (tw.wrd || 0), 20, 140);
    // magic-leaning Wildlings learn Still Mind, sturdy-minded ones Ward Song, slotted in by level
    const add = (lv, mv) => { if (sp.learn.some(([, m]) => m === mv)) return; const i = sp.learn.findIndex(([l]) => l > lv); sp.learn.splice(i < 0 ? sp.learn.length : i, 0, [lv, mv]); };
    if (sp.learn && b.mag > b.atk + 5) add(14, 'stillmind');
    if (sp.learn && b.wrd > b.def + 5) add(18, 'wardsong');
  }
}
giveMagicStats();
