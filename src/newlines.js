'use strict';
/* =========================================================
   WILDBOUND — newlines.js
   Seven lines added to even out the types (Volt, Frost, Plain, Venom and Blaze had far fewer lines
   than Reef and Earth), and two Reef lines cut. Not all of them are Australian animals.
     Numblet > Numbskate                  Volt/Frost   a numbfish (electric ray) of the cold southern sea
     Fuselet > Sparkwick > Pyrocket       Blaze, Blaze/Volt   a living firework: a fuse sprite that grows into a rocket
     Rimespore > Frostcap > Glacimanita   Frost/Venom  a frosted toadstool with poison spores
     Flurrabit > Blizzhare                Frost/Plain  a snow hare
     Rummlet > Scrapcoon > Junklord       Plain/Venom  a junkyard scavenger
     Tinkit > Cogwind > Dynamech          Volt/Plain   a wind-up clockwork critter
     Salamite > Pyromander                Venom/Blaze  a fire salamander
   Cut: the pelican line (Scoopling, Pelagrand) and the cuttlefish line (Cuttlet, Chromacuttle). Their
   definitions stay in chapter2.js but are removed here; RETIRED (legend.js) turns them into the numbfish
   line in old saves. Sprites are in newart.js. Loaded after seadragon.js, before routes.js.
   ========================================================= */
for (const id of ['scoopling', 'pelagrand', 'cuttlet', 'chromacuttle']) delete SPECIES[id];
Object.assign(RETIRED, { scoopling: 'numblet', pelagrand: 'numbskate', cuttlet: 'numblet', chromacuttle: 'numbskate' });
for (const k of Object.keys(RETIRED)) if (RETIRED[k] === 'cuttlet' || RETIRED[k] === 'scoopling') RETIRED[k] = 'numblet';
for (const k of Object.keys(RETIRED)) if (RETIRED[k] === 'chromacuttle' || RETIRED[k] === 'pelagrand') RETIRED[k] = 'numbskate';

addSpecies([
  ['numblet', { name: 'Numblet', types: ['Volt', 'Frost'], base: { hp: 45, atk: 40, def: 45, spd: 55, mag: 65, wrd: 50 }, evo: [32, 'numbskate'], art: ['numbfish', 0],
    catch: 170, xp: 62, learn: L(1, 'zap', 1, 'frostnip', 6, 'staticsnap', 11, 'snowflurry', 16, 'glowpulse', 22, 'coldsnap', 28, 'glidespark', 34, 'thunderclap', 40, 'auroralash', 46, 'blizzard'),
    dex: 'A little round ray that buries itself in the cold sand. Step on one and you will feel a jolt all the way up to your teeth.' }],
  ['numbskate', { name: 'Numbskate', types: ['Volt', 'Frost'], base: { hp: 70, atk: 60, def: 70, spd: 80, mag: 105, wrd: 85 }, art: ['numbfish', 1],
    catch: 60, xp: 175, learn: L(1, 'zap', 1, 'frostnip', 6, 'staticsnap', 11, 'snowflurry', 16, 'glowpulse', 22, 'coldsnap', 28, 'glidespark', 34, 'thunderclap', 40, 'auroralash', 46, 'blizzard'),
    dex: 'It glides through the icy southern sea, its wings crackling with charge. A single shock can stun a whole school of fish.' }],

  ['fuselet', { name: 'Fuselet', types: ['Blaze'], base: { hp: 35, atk: 40, def: 30, spd: 60, mag: 55, wrd: 30 }, evo: [18, 'sparkwick'], art: ['firework', 0],
    catch: 190, xp: 55, learn: L(1, 'embersp', 1, 'zap', 6, 'flashhop', 11, 'frillflare', 16, 'gleamflare', 22, 'glidespark', 28, 'spotfire', 34, 'thunderclap', 40, 'inferno', 48, 'convector'),
    dex: 'A tiny spark that lives on the end of a fuse. It fizzes with excitement at everything, which keeps burning its fuse shorter.' }],
  ['sparkwick', { name: 'Sparkwick', types: ['Blaze', 'Volt'], base: { hp: 50, atk: 60, def: 45, spd: 80, mag: 80, wrd: 45 }, evo: [36, 'pyrocket'], art: ['firework', 1],
    catch: 90, xp: 140, learn: L(1, 'embersp', 1, 'zap', 6, 'flashhop', 11, 'frillflare', 16, 'gleamflare', 22, 'glidespark', 28, 'spotfire', 34, 'thunderclap', 40, 'inferno', 48, 'convector'),
    dex: 'It wraps itself in a paper shell and crackles with sparks. When it gets too excited it shoots off in a shower of colour.' }],
  ['pyrocket', { name: 'Pyrocket', types: ['Blaze', 'Volt'], base: { hp: 65, atk: 85, def: 60, spd: 115, mag: 115, wrd: 65 }, art: ['firework', 2],
    catch: 45, xp: 230, learn: L(1, 'embersp', 1, 'zap', 6, 'flashhop', 11, 'frillflare', 16, 'gleamflare', 22, 'glidespark', 28, 'spotfire', 34, 'thunderclap', 40, 'inferno', 48, 'convector'),
    dex: 'A living rocket that roars into the night sky and bursts into a giant flower of light. It always comes back down for another go.' }],

  ['rimespore', { name: 'Rimespore', types: ['Frost', 'Venom'], base: { hp: 50, atk: 35, def: 50, spd: 25, mag: 55, wrd: 55 }, evo: [20, 'frostcap'], art: ['rimecap', 0],
    catch: 180, xp: 58, learn: L(1, 'frostnip', 1, 'venomnip', 6, 'hailpelt', 11, 'toxicooze', 16, 'snowflurry', 22, 'coldsnap', 28, 'boilspray', 34, 'auroralash', 40, 'blizzard', 46, 'toxicfrill'),
    dex: 'A little toadstool that pops up overnight in the frost. Its spores glitter like snow, and they make you sneeze for a week.' }],
  ['frostcap', { name: 'Frostcap', types: ['Frost', 'Venom'], base: { hp: 70, atk: 45, def: 70, spd: 30, mag: 80, wrd: 80 }, evo: [38, 'glacimanita'], art: ['rimecap', 1],
    catch: 90, xp: 145, learn: L(1, 'frostnip', 1, 'venomnip', 6, 'hailpelt', 11, 'toxicooze', 16, 'snowflurry', 22, 'coldsnap', 28, 'boilspray', 34, 'auroralash', 40, 'blizzard', 46, 'toxicfrill'),
    dex: 'Its cap is crusted with ice crystals. It waddles about on its stalk, puffing clouds of freezing spores at anything that comes close.' }],
  ['glacimanita', { name: 'Glacimanita', types: ['Frost', 'Venom'], base: { hp: 95, atk: 55, def: 100, spd: 35, mag: 110, wrd: 110 }, art: ['rimecap', 2],
    catch: 45, xp: 225, learn: L(1, 'frostnip', 1, 'venomnip', 6, 'hailpelt', 11, 'toxicooze', 16, 'snowflurry', 22, 'coldsnap', 28, 'boilspray', 34, 'auroralash', 40, 'blizzard', 46, 'toxicfrill'),
    dex: 'A great frozen toadstool, its cap spread wide like an umbrella of ice. Everything within its spore cloud slowly freezes solid.' }],

  ['flurrabit', { name: 'Flurrabit', types: ['Frost', 'Plain'], base: { hp: 45, atk: 50, def: 40, spd: 70, mag: 40, wrd: 40 }, evo: [28, 'blizzhare'], art: ['snowhare', 0],
    catch: 180, xp: 60, learn: L(1, 'bump', 1, 'frostnip', 5, 'quickhop', 10, 'snowflurry', 15, 'stare', 20, 'icicledrop', 26, 'bowlover', 32, 'coldsnap', 38, 'blizzard'),
    dex: 'Its white coat hides it perfectly in the snow, so it is only ever spotted by its twitching pink nose.' }],
  ['blizzhare', { name: 'Blizzhare', types: ['Frost', 'Plain'], base: { hp: 70, atk: 95, def: 60, spd: 115, mag: 65, wrd: 65 }, art: ['snowhare', 1],
    catch: 60, xp: 170, learn: L(1, 'bump', 1, 'frostnip', 5, 'quickhop', 10, 'snowflurry', 15, 'stare', 20, 'icicledrop', 26, 'bowlover', 32, 'coldsnap', 38, 'blizzard'),
    dex: 'It runs so fast that a blizzard swirls up behind it. Hikers lost in a whiteout swear they saw two long ears leading them home.' }],

  ['rummlet', { name: 'Rummlet', types: ['Plain', 'Venom'], base: { hp: 50, atk: 50, def: 45, spd: 45, mag: 40, wrd: 40 }, evo: [22, 'scrapcoon'], art: ['junkcoon', 0],
    catch: 190, xp: 56, learn: L(1, 'swipe', 1, 'venomnip', 6, 'grin', 11, 'fangjab', 16, 'toxicooze', 22, 'thrash', 28, 'bowlover', 34, 'deathbite', 40, 'fiercestrike'),
    dex: 'It rummages through bins at night and wears whatever it finds. It is never seen without at least one bottle cap.' }],
  ['scrapcoon', { name: 'Scrapcoon', types: ['Plain', 'Venom'], base: { hp: 70, atk: 75, def: 65, spd: 65, mag: 55, wrd: 55 }, evo: [40, 'junklord'], art: ['junkcoon', 1],
    catch: 90, xp: 145, learn: L(1, 'swipe', 1, 'venomnip', 6, 'grin', 11, 'fangjab', 16, 'toxicooze', 22, 'thrash', 28, 'bowlover', 34, 'deathbite', 40, 'fiercestrike'),
    dex: 'It wears a tin can as a helmet and carries a lid for a shield. The scraps it eats make its bite nastier every year.' }],
  ['junklord', { name: 'Junklord', types: ['Plain', 'Venom'], base: { hp: 100, atk: 105, def: 90, spd: 75, mag: 70, wrd: 75 }, art: ['junkcoon', 2],
    catch: 45, xp: 230, learn: L(1, 'swipe', 1, 'venomnip', 6, 'grin', 11, 'fangjab', 16, 'toxicooze', 22, 'thrash', 28, 'bowlover', 34, 'deathbite', 40, 'fiercestrike'),
    dex: 'The king of the tip, enthroned on a heap of rubbish in a crown of bottle caps. Every scavenger for miles brings it tribute.' }],

  ['tinkit', { name: 'Tinkit', types: ['Volt', 'Plain'], base: { hp: 40, atk: 45, def: 55, spd: 40, mag: 50, wrd: 45 }, evo: [20, 'cogwind'], art: ['clockwork', 0],
    catch: 180, xp: 58, learn: L(1, 'bump', 1, 'zap', 6, 'staticsnap', 11, 'quickhop', 16, 'glidespark', 22, 'turbinespin', 28, 'bowlover', 34, 'thunderclap', 40, 'convector'),
    dex: 'A wind-up toy that came to life. When its key stops turning it falls asleep mid-step, so it always looks for someone to wind it.' }],
  ['cogwind', { name: 'Cogwind', types: ['Volt', 'Plain'], base: { hp: 55, atk: 65, def: 80, spd: 55, mag: 70, wrd: 60 }, evo: [40, 'dynamech'], art: ['clockwork', 1],
    catch: 90, xp: 145, learn: L(1, 'bump', 1, 'zap', 6, 'staticsnap', 11, 'quickhop', 16, 'glidespark', 22, 'turbinespin', 28, 'bowlover', 34, 'thunderclap', 40, 'convector'),
    dex: 'Its gears tick louder when it is happy. It winds its own key now, and sparks fly from its joints whenever it moves fast.' }],
  ['dynamech', { name: 'Dynamech', types: ['Volt', 'Plain'], base: { hp: 75, atk: 100, def: 110, spd: 70, mag: 90, wrd: 80 }, art: ['clockwork', 2],
    catch: 45, xp: 230, learn: L(1, 'bump', 1, 'zap', 6, 'staticsnap', 11, 'quickhop', 16, 'glidespark', 22, 'turbinespin', 28, 'bowlover', 34, 'thunderclap', 40, 'convector'),
    dex: 'A towering clockwork giant with a dynamo for a heart. Lightning crackles between its gears, and it never, ever runs down.' }],

  ['salamite', { name: 'Salamite', types: ['Venom', 'Blaze'], base: { hp: 45, atk: 45, def: 45, spd: 50, mag: 55, wrd: 45 }, evo: [30, 'pyromander'], art: ['salamander', 0],
    catch: 170, xp: 62, learn: L(1, 'embersp', 1, 'venomnip', 6, 'toxicooze', 12, 'frillflare', 18, 'fangjab', 24, 'toxicfrill', 30, 'cinderrush', 36, 'inferno', 42, 'coilstrike'),
    dex: 'A black salamander with bright yellow-orange spots. It likes to nap in hot coals, and its skin is poisonous to touch.' }],
  ['pyromander', { name: 'Pyromander', types: ['Venom', 'Blaze'], base: { hp: 70, atk: 80, def: 70, spd: 80, mag: 100, wrd: 80 }, art: ['salamander', 1],
    catch: 60, xp: 175, learn: L(1, 'embersp', 1, 'venomnip', 6, 'toxicooze', 12, 'frillflare', 18, 'fangjab', 24, 'toxicfrill', 30, 'cinderrush', 36, 'inferno', 42, 'coilstrike'),
    dex: 'Its spots glow like embers and its poison boils as it drips. Old stories say it was born in a bonfire and cannot be burnt.' }]
]);
// newart.js draws every stage; these stand in until it loads
for (const fam of ['numbfish', 'firework', 'rimecap', 'snowhare', 'junkcoon', 'clockwork', 'salamander']) ART[fam] = () => {};
