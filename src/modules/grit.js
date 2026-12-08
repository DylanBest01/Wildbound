'use strict';
/* =========================================================
   WILDBOUND — grit.js
   More to do with Grit (the rules are explained in mon.js):
   - All-In moves, one per type: they spend every point of Grit the
     Wildling has, and the more they spend the harder they hit. A
     Wildling is offered its type's All-In move at its first level-up
     from Lv. 30, and a boss's ace may carry one.
   - Some attacks sap 10% of the foe's Grit when they land.
   - Boss nerves: Lodge leaders, bosses, the Council and the rival start
     at full Grit (fired up). Other trainers' Wildlings start a bit tired.
   The battle side (Second Wind, Roused, Brace, Dig Deep, bench rest,
   tired bonding) is in battle.js.
   ========================================================= */

const ALLIN_LVL = 30;
// 60 power for nothing, up to 150 when it spends a full bar
const allinPow = (spent, max) => Math.round(60 + 90 * Math.min(1, spent / Math.max(1, max)));
const allIn = (name, type, mag) => Object.assign({ name, type, pow: 150, acc: 90, pp: 5, cost: 3, allin: true }, mag ? { cat: 'mag', fx: 'proj' } : {});
Object.assign(MOVES, {
  fullsend: allIn('Full Send', 'Plain'),
  bushbash: allIn('Bush Bash', 'Bush'),
  wildfire: allIn('Wildfire', 'Blaze', true),
  bigwet: allIn('The Big Wet', 'Reef', true),
  southerly: allIn('Southerly', 'Sky', true),
  landslip: allIn('Landslip', 'Earth'),
  supercell: allIn('Supercell', 'Volt', true),
  lastbite: allIn('Last Bite', 'Venom'),
  haymaker: allIn('Haymaker', 'Brawl'),
  spiritsurge: allIn('Spirit Surge', 'Spirit', true),
  whiteout: allIn('Whiteout', 'Frost', true),
  ageofgiants: allIn('Age of Giants', 'Apex')
});
Object.assign(MOVE_INFO, {
  fullsend: 'Holds nothing back and throws everything it has at the foe.',
  bushbash: 'Crashes through the scrub like a runaway bull.',
  wildfire: 'Unleashes a roaring wall of flame.',
  bigwet: 'Brings down a whole wet season in one go.',
  southerly: 'Calls up a howling southerly buster.',
  landslip: 'Brings a whole hillside down on the foe.',
  supercell: 'Calls down a towering thunderstorm.',
  lastbite: 'Sinks in its fangs with everything it has left.',
  haymaker: 'One huge, wild, swinging punch.',
  spiritsurge: 'Pours out every bit of its spirit at once.',
  whiteout: 'Buries the foe in a blinding blizzard.',
  ageofgiants: 'Calls up the whole weight of the first age in one earth-shaking blow.'
});
const ALLIN_BY_TYPE = { Plain: 'fullsend', Bush: 'bushbash', Blaze: 'wildfire', Reef: 'bigwet', Sky: 'southerly', Earth: 'landslip',
  Volt: 'supercell', Venom: 'lastbite', Brawl: 'haymaker', Spirit: 'spiritsurge', Frost: 'whiteout', Apex: 'ageofgiants' };
const allinFor = m => ALLIN_BY_TYPE[SPECIES[m.sp].types[0]];

// offered once, at the first level-up from Lv. 30 (so Wildlings from older saves get it too)
async function offerAllIn(m) {
  const id = allinFor(m);
  if (!id || m.lvl < ALLIN_LVL || m.allinOffered) return;
  m.allinOffered = true;
  if (m.moves.some(s => MOVES[s.id].allin)) return;
  await say(`${monName(m)} feels something big building up inside...`);
  await learnMove(m, id);
}
// a boss's ace swaps its first move for its All-In move
function giveAllIn(m) {
  const id = m && allinFor(m);
  if (!id || m.lvl < ALLIN_LVL || m.moves.some(s => s.id === id)) return;
  if (m.moves.length < 4) m.moves.push({ id, pp: MOVES[id].pp }); else m.moves[0] = { id, pp: MOVES[id].pp };
}

// moves that wear the foe down: roars and wails, crushing grips, mud in the eyes, bone-rattling blows
const SAP_MOVES = ['squeeze', 'pincergrip', 'nightwail', 'wraithwail', 'hollowhum', 'mudsplash', 'tremor', 'bowlover',
  'onetwo', 'riptide', 'sootstorm', 'coldsnap', 'willywhirl', 'sheetflap'];
for (const id of SAP_MOVES) if (MOVES[id]) MOVES[id].sap = true;

const isBoss = T => !!T && (!!T.leader || T.cls === 'Rival');
// returns true for a boss, whose team comes fired up and whose ace can go All-In
function bossNerves(T, party) {
  if (!T) return false;
  if (!isBoss(T)) { for (const m of party) m.grit = Math.round(gritMax(m) * 0.6); return false; }
  giveAllIn(party[party.length - 1]);
  return true;
}
// what a Wildling pays in HP to Dig Deep
const digCost = m => Math.max(1, Math.floor(maxHP(m) / 8));

