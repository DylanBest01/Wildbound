'use strict';
/* =========================================================
   WILDBOUND — apex.js
   The Apex type: the giants of the first age, Wildbound's answer to dragons. Apex Wildlings are the
   megafauna, the prehistoric giants a line grows into, plus the Thylarion legend:
     Thylarion   Apex/Brawl    the pouched lion of the first age, big claws (was Spirit/Brawl,
                               then Apex/Spirit; Yowraith took Spirit)
     Crocodread  Apex/Reef     the ancient river giant                   (was Reef/Brawl)
     Megalasaur  Apex/Venom    the goanna as long as a bus               (was Earth/Venom; id megalanox)
     Cassoraptor Apex/Bush     the rainforest's oldest hunter            (was Bush/Brawl; id cassowrath)
     Nightgnash  Apex/Frost    the ice-age devil                         (was Brawl/Venom, then Apex/Brawl; the whole devil
                               line is Frost now: Tazzle Frost, Devilash Frost/Brawl, in chapter2.js)
     Aeonodon    Apex/Plain    the diprotodon                            (was Earth/Plain, then Apex/Earth; id aeonox)
     Scoriath    Apex/Blaze    a giant fire python of the lava tubes, the Blaze Apex (roster4.js;
                               drawn in apexfinals.js)
     Tyrandart   Apex/Sky      a griffinfly from the age of giant insects: the new third stage of
                               the Nymphlet line
     Yowraith    Apex/Spirit   the haunting giant of the first-age forests (was Brawl/Spirit,
                               then Bush/Apex for a while; id yowrath)
   Only the giant final forms are Apex; earlier stages keep their types, and so only one lizard is in.
   The cassowary is the Apex bird and the Bush Apex; the emu line's Dromornox was Apex for a while, then went back to
   Plain/Brawl like Emurge at the user's request.
   Megalasaur, Cassoraptor and Aeonodon got their names (and new sprites) in apexfinals.js.
   The one exception is the horned turtle line (Hornlet > Clubshell > Tortitan, roster4.js), which is
   Apex from the egg, like a dragon line.
   The matchups are in data.js (CHART), the All-In move (Age of Giants) in grit.js, and Tyrandart's
   sprite in apexart.js. The retyped giants keep the Magic and Warding they had before (magic.js works
   those out from types, so they're pinned here).
   Loaded after every file that adds Wildlings, and before magic.js.
   ========================================================= */
Object.assign(MOVES, {
  masksnap: { name: 'Mask Snap', type: 'Reef', pow: 40, acc: 100, pp: 30, prio: 1 },
  apexstrike: { name: 'Apex Strike', type: 'Apex', pow: 85, acc: 100, pp: 10 },
  skysnatch: { name: 'Sky Snatch', type: 'Apex', pow: 90, acc: 100, pp: 10 },
  deeptime: { name: 'Deep Time', type: 'Apex', pow: 85, acc: 100, pp: 10, fx: 'proj', cat: 'mag' },
  oldblood: { name: 'Old Blood', type: 'Apex', pow: 0, acc: 0, pp: 20, eff: { stat: 'atk', n: 1, self: true, and: { stat: 'spd', n: 1, self: true } },
    desc: 'Stirs the blood of the first age. Raises the user\'s Attack and Speed.' }
});
Object.assign(MOVE_INFO, {
  masksnap: 'Shoots out its hinged jaw and snaps up the foe before it can react.',
  apexstrike: 'Strikes like the hunter at the top of the oldest food chain.',
  skysnatch: 'Scoops the foe out of the air in a basket of spiny legs.',
  deeptime: 'Washes over the foe with the weight of a million years.'
});
// the first age's two old signature moves become Apex moves
MOVES.aeoncrush.type = 'Apex';
MOVES.elderroar.type = 'Apex';

/* ---------------- the six giants (by id) ---------------- */
const APEX_GIANTS = {
  thylarion: { types: ['Apex', 'Brawl'], mag: 124, wrd: 112 },
  crocodread: { types: ['Apex', 'Reef'], mag: 80, wrd: 105, learn: [[42, 'apexstrike'], [52, 'oldblood']] },
  megalanox: { types: ['Apex', 'Venom'], mag: 91, wrd: 85, learn: [[44, 'apexstrike'], [56, 'oldblood']] },
  cassowrath: { types: ['Apex', 'Bush'], mag: 97, wrd: 82, learn: [[42, 'apexstrike'], [48, 'oldblood']] },
  nightgnash: { types: ['Apex', 'Frost'], mag: 86, wrd: 83, learn: [[50, 'apexstrike'], [54, 'oldblood']] },
  aeonox: { types: ['Apex', 'Plain'], mag: 74, wrd: 104, learn: [[50, 'oldblood']] }
};
for (const [id, g] of Object.entries(APEX_GIANTS)) {
  const S = SPECIES[id]; if (!S) continue;
  S.types = g.types;
  S.base = Object.assign({}, S.base, { mag: g.mag, wrd: g.wrd });
  // a copy, since some lines share one learnset between stages
  if (g.learn) S.learn = S.learn.concat(g.learn).sort((a, b) => a[0] - b[0]);
}

/* ---------------- the yowie line's giant: Yowraith Apex/Spirit ----------------
   The yowie's final form is the haunting giant of the first-age forests: a Spirit still (it was
   Brawl/Spirit) but an Apex now, and renamed Yowraith; Thylarion gave up Spirit for Brawl to make room. It was Bush/Apex for a while, but the cassowary
   line is the Bush Apex, so it went back to Spirit. Yowlet and Yowlurk stay Brawl. It keeps the line's
   Spirit moves and adds the Apex ones; its Magic and Warding are pinned by roster3.js (PSEUDO_BASE). */
if (SPECIES.yowrath) {
  const Y = SPECIES.yowrath;
  Y.name = 'Yowraith';
  Y.types = ['Apex', 'Spirit'];
  Y.learn = Y.learn.concat(L(50, 'apexstrike', 55, 'oldblood')).sort((a, b) => a[0] - b[0]);
  Y.dex = 'The giant of every campfire tale, as old as the first forests. It drifts through the mist without a sound, moss trailing from its arms, and its roar rolls down the valley like thunder.';
}

/* ---------------- the Nymphlet line ----------------
   Nymphlet evolves at 18 (it was 28) and gets a first-strike Reef move. Zephyrdart becomes the middle
   stage with middle-stage stats and Bush moves to go with its type, and at 34 it becomes Tyrandart. */
const NYMPH_BASE = L(1, 'masksnap', 1, 'stare', 5, 'bubblejet', 9, 'mudsplash', 13, 'billsplash', 16, 'winggust');
Object.assign(SPECIES.nymphlet, { evo: [18, 'zephyrdart'], learn: NYMPH_BASE.concat(L(22, 'riptide', 28, 'swoop', 34, 'dartdive')) });
const ZEPHYR_LEARN = NYMPH_BASE.concat(L(18, 'swoop', 22, 'gumleaf', 26, 'dartdive', 30, 'canopydrop'));
SPECIES.zephyrdart.learn = ZEPHYR_LEARN.concat(L(38, 'skystrike'));
addThirdStage('zephyrdart', 34, 'tyrandart', 'skysnatch', {
  name: 'Tyrandart', types: ['Apex', 'Sky'], base: { hp: 84, atk: 112, def: 78, spd: 112, mag: 92, wrd: 76 }, mystic: '#ffe0a0', catch: 30, xp: 225,
  learn: ZEPHYR_LEARN.concat(L(34, 'skysnatch', 38, 'oldblood', 43, 'skystrike', 50, 'deeptime')),
  dex: 'A griffinfly from the first age, when insects grew as big as eagles. Its spiny legs fold into a basket that snatches prey out of the air, and it never misses.'
}, p => ART.dragonfly(p, 1));
// addThirdStage trims the old final's stats by an eighth; Zephyrdart is a true middle stage now
Object.assign(SPECIES.zephyrdart, { xp: 130 });
Object.assign(SPECIES.zephyrdart.base, { hp: 56, atk: 72, def: 52, spd: 94 });

