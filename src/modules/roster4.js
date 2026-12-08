'use strict';
/* =========================================================
   WILDBOUND — roster4.js
   Three new lines for the types with the fewest Wildlings (Apex, then Volt, then Blaze), added
   when three Venom/Reef lines were cut (Spinestar, Kraitlet and Nudiling; legend.js RETIRED moves
   them out of old saves):
     Hornlet > Clubshell > Tortitan      Apex, Apex, Apex/Earth   the horned turtle of the first age,
                                                                  a pseudo-legendary line (30, 50)
     Geodling > Crackerjaw > Thundolith  Volt, Volt, Volt/Brawl   a thunder egg that cracks open into
                                                                  crystal teeth, then a golem with a
                                                                  storm in its core (30, 44)
     Ashkit > Cinderquoll > Pyrequoll    Blaze, Blaze/Brawl,      a quoll with a coat of ash and live
                                         Blaze/Spirit             embers for spots; new ids, since the old
                                                                  cut quoll line's ids are in RETIRED. Later
                                                                  made a pseudo-legendary line (30, 50) in
                                                                  Firebrand's place, with a third stage, the
                                                                  ghost-fire Pyrequoll (drawn in pseudoart.js)
     Scoriath                            Apex/Blaze               the Blaze Apex, added later: a giant fire python
                                                                  of the lava tubes, one stage, rare in the wild
   The sprites are in linesart.js (Scoriath's in apexfinals.js); the wild spots are in encounters.js.
   Loaded after city.js and before apex.js.
   ========================================================= */
Object.assign(MOVES, {
  clubtail: { name: 'Club Tail', type: 'Apex', pow: 90, acc: 90, pp: 10, sec: { stat: 'spd', n: -1, p: 0.3 } },
  crystalbite: { name: 'Crystal Bite', type: 'Volt', pow: 75, acc: 100, pp: 15, sec: { stat: 'def', n: -1, p: 0.2 } },
  thunderegg: { name: 'Thunder Egg', type: 'Volt', pow: 100, acc: 90, pp: 10, fx: 'proj', cat: 'mag', sec: { status: 'par', p: 0.1 } },
  ghostfire: { name: 'Ghost Fire', type: 'Spirit', pow: 90, acc: 100, pp: 10, fx: 'proj', cat: 'mag', sec: { status: 'brn', p: 0.3 } },
  spotfire: { name: 'Spot Fire', type: 'Blaze', pow: 75, acc: 100, pp: 15, fx: 'proj', cat: 'mag', sec: { status: 'brn', p: 0.3 } },
  magmacoil: { name: 'Magma Coil', type: 'Blaze', pow: 95, acc: 95, pp: 10, sec: { status: 'brn', p: 0.3 } }
});
Object.assign(MOVE_INFO, {
  clubtail: 'Swings a tail club studded with bony spikes. May lower Speed.',
  crystalbite: 'Bites down with teeth of glittering crystal. May lower Defence.',
  thunderegg: 'Hurls a geode that bursts open in a crack of lightning. May paralyse.',
  ghostfire: 'Breathes pale blue flames that burn without smoke. They scorch the spirit as much as the body. May burn.',
  spotfire: 'Shakes embers off its spots. They land around the foe and flare up like spot fires. May burn.',
  magmacoil: 'Wraps the foe in coils as hot as running lava. May burn.'
});

const TURTLE_LEARN = () => L(1, 'bump', 1, 'hunker', 6, 'digclaw', 11, 'tailkick', 16, 'tremor', 21, 'moundwall', 26, 'spikeroll', 30, 'clubtail',
  36, 'burrowbash', 42, 'apexstrike', 48, 'oldblood', 54, 'thunderstomp', 60, 'aeoncrush');
const GEODE_LEARN = () => L(1, 'bump', 1, 'hunker', 5, 'zap', 9, 'staticsnap', 14, 'thrash', 19, 'glowpulse', 24, 'tremor', 30, 'crystalbite',
  36, 'stormfang', 42, 'monolith', 48, 'thunderclap');
const QUOLL_LEARN = () => L(1, 'bump', 1, 'stare', 5, 'embersp', 9, 'quickhop', 13, 'swipe', 18, 'heathaze', 23, 'cinderrush', 28, 'sootstorm',
  32, 'spotfire', 38, 'onetwo', 44, 'inferno');

addSpecies([
  // the horned turtle: Apex all the way, slow and enormously tough (stats pinned, like roster3.js's pseudo lines)
  ['hornlet', { name: 'Hornlet', types: ['Apex'], base: { hp: 56, atk: 54, def: 70, spd: 26, mag: 40, wrd: 54 }, evo: [30, 'clubshell'], art: ['hornturtle', 0],
    catch: 45, xp: 60, pseudo: true, learn: TURTLE_LEARN(),
    dex: 'It hatches with two stubby horns and a tail like a knobbly little club. It headbutts rocks all day, practising for when it is big.' }],
  ['clubshell', { name: 'Clubshell', types: ['Apex'], base: { hp: 76, atk: 80, def: 100, spd: 34, mag: 56, wrd: 76 }, evo: [50, 'tortitan'], art: ['hornturtle', 1],
    catch: 45, xp: 145, pseudo: true, learn: TURTLE_LEARN(),
    dex: 'Its shell is ridged like a fortress wall, and the club on its tail is studded with bony spikes. One swing can knock a boulder off a hill.' }],
  ['tortitan', { name: 'Tortitan', types: ['Apex', 'Earth'], base: { hp: 105, atk: 118, def: 140, spd: 42, mag: 75, wrd: 120 }, art: ['hornturtle', 2],
    catch: 45, xp: 270, pseudo: true, learn: TURTLE_LEARN(),
    dex: 'A living fortress from the first age, as big as a ute. Its horned head is too wide to pull into its shell, and nothing has ever given it a reason to try.' }],
  // the thunder egg
  ['geodling', { name: 'Geodling', types: ['Volt'], base: { hp: 44, atk: 42, def: 66, spd: 30 }, evo: [30, 'crackerjaw'], art: ['thunderegg', 0],
    catch: 190, xp: 60, learn: GEODE_LEARN(),
    dex: 'It looks like a plain lumpy rock until a storm rolls in. Then it hums, and sparks fizz out of the crack around its middle.' }],
  ['crackerjaw', { name: 'Crackerjaw', types: ['Volt'], base: { hp: 60, atk: 80, def: 90, spd: 44 }, evo: [44, 'thundolith'], art: ['thunderegg', 1],
    catch: 90, xp: 140, learn: GEODE_LEARN(),
    dex: 'Its shell has split wide open, and the crystals inside have grown into rows of glittering teeth. It chews quartz to keep them sharp.' }],
  ['thundolith', { name: 'Thundolith', types: ['Volt', 'Brawl'], base: { hp: 84, atk: 116, def: 108, spd: 60 }, art: ['thunderegg', 2],
    catch: 45, xp: 235, learn: GEODE_LEARN().concat(L(44, 'thunderegg', 52, 'starpunch')).sort((a, b) => a[0] - b[0]),
    dex: 'A golem of rock and crystal with a thunderstorm trapped in its core. Out on the plains, people say thunder means a Thundolith is stretching.' }],
  // the ash quoll
  // a pseudo-legendary line (stats about 312, 437 and 625, like the others)
  ['ashkit', { name: 'Ashkit', types: ['Blaze'], base: { hp: 46, atk: 62, def: 42, spd: 66, mag: 54, wrd: 42 }, evo: [30, 'cinderquoll'], art: ['ashquoll', 0],
    catch: 45, xp: 60, pseudo: true, learn: QUOLL_LEARN(),
    dex: 'Its coat is the soft grey of cold ash, but every spot on it is a live ember. Kits roll in the ashes after a bushfire to keep their spots glowing.' }],
  ['cinderquoll', { name: 'Cinderquoll', types: ['Blaze', 'Brawl'], base: { hp: 64, atk: 92, def: 58, spd: 92, mag: 74, wrd: 57 }, evo: [50, 'pyrequoll'], art: ['ashquoll', 1],
    catch: 45, xp: 145, pseudo: true, learn: QUOLL_LEARN().concat(L(48, 'bonecrunch')),
    dex: 'It hunts the burnt bush by night with ash streaming off its coat like smoke. When it shakes, embers fly from its spots and flare up wherever they land.' }],
  ['pyrequoll', { name: 'Pyrequoll', types: ['Blaze', 'Spirit'], base: { hp: 88, atk: 128, def: 82, spd: 122, mag: 115, wrd: 90 }, art: ['ashquoll', 2],
    catch: 45, xp: 270, pseudo: true, learn: QUOLL_LEARN().concat(L(48, 'bonecrunch', 50, 'ghostfire', 56, 'phantomlight')).sort((a, b) => a[0] - b[0]),
    dex: 'Old bushies say it is born from the last ember of a great bushfire. Pale blue flames ride its back, and it can pad straight through a burning forest without singeing a whisker.' }],
  // the Blaze Apex: a giant python of the first age's volcanoes, found alone in the Lava Tubes and on Basalt Steps
  ['scoriath', { name: 'Scoriath', types: ['Apex', 'Blaze'], base: { hp: 100, atk: 118, def: 92, spd: 72, mag: 100, wrd: 86 }, art: ['scoriath', 0],
    catch: 20, xp: 240, learn: L(1, 'embersp', 1, 'stare', 1, 'cinderrush', 1, 'heathaze', 38, 'magmacoil', 42, 'apexstrike', 46, 'inferno', 50, 'oldblood', 56, 'deeptime'),
    dex: 'A python as long as a road train, from the first age, when the volcanoes of the south were still awake. It sleeps coiled in the lava tubes, and the cracks between its basalt scales glow like running lava.' }]
]);
// linesart.js draws every stage; these stand in until it loads
ART.hornturtle = () => {}; ART.thunderegg = () => {}; ART.ashquoll = () => {}; ART.scoriath = () => {};   // Scoriath is drawn in apexfinals.js

