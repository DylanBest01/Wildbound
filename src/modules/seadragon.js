'use strict';
/* =========================================================
   WILDBOUND — seadragon.js
   The sixth pseudo-legendary line, and the only one without a Sky type: the leafy seadragon of the
   southern coast, a real Australian "dragon". Slow to grow like the other pseudo-legendaries
   (30 and 50), hard to catch (45), stats about 312, 437 and 625 (the balance.js pseudo tier).
     Driftlet > Frondrake > Kelpwyrm     Reef, Reef/Bush, Reef/Bush
   A Magic-leaning sweeper with strong Warding. Its signature move is Kelp Surge; Drift Veil copies
   the way real seadragons hide by drifting like a loose piece of weed.
   It replaced the old two-stage Seadrift > Seadryad line (legend.js RETIRED turns them into Driftlet and
   Frondrake in old saves). Wild: Driftlet is a 2% find on the Saltbush Trail and Banksia Heath, Frondrake
   a 3% find off Shell Beach (encounters.js). The sprites are in pseudoart.js. Loaded before routes.js,
   whose trainers use Driftlet.
   ========================================================= */
Object.assign(MOVES, {
  kelpsurge: { name: 'Kelp Surge', type: 'Reef', pow: 90, acc: 100, pp: 10, fx: 'proj', cat: 'mag', sec: { stat: 'spd', n: -1, p: 0.3 } },
  driftveil: { name: 'Drift Veil', type: 'Bush', pow: 0, acc: 0, pp: 20, eff: { stat: 'def', n: 1, self: true, and: { stat: 'wrd', n: 1, self: true } } }
});
Object.assign(MOVE_INFO, {
  kelpsurge: 'A wave thick with kelp crashes over the foe and tangles around it. May lower Speed.',
  driftveil: 'Goes limp and drifts like a loose piece of weed. Raises Defence and Warding.'
});
const SEADRAGON_LEARN = () => L(1, 'bubblejet', 1, 'grin', 6, 'leafflick', 11, 'gumleaf', 16, 'sapdrain', 21, 'driftveil', 26, 'riptide',
  30, 'kelpsurge', 36, 'scald', 42, 'flowerspike', 48, 'kingtide');
addSpecies([
  ['driftlet', { name: 'Driftlet', types: ['Reef'], base: { hp: 46, atk: 44, def: 48, spd: 52, mag: 64, wrd: 58 }, evo: [30, 'frondrake'], art: ['leafydragon', 0],
    catch: 45, xp: 60, pseudo: true, learn: SEADRAGON_LEARN(),
    dex: 'It hides in rock pools by curling its tail around a strand of weed and going perfectly still. Even the crabs walk straight past it.' }],
  ['frondrake', { name: 'Frondrake', types: ['Reef', 'Bush'], base: { hp: 64, atk: 62, def: 68, spd: 72, mag: 90, wrd: 81 }, evo: [50, 'kelpwyrm'], art: ['leafydragon', 1],
    catch: 45, xp: 145, pseudo: true, learn: SEADRAGON_LEARN(),
    dex: 'Leafy fronds have sprouted all over its body. It drifts along the kelp beds so gently that divers mistake it for a loose piece of weed until it looks back at them.' }],
  ['kelpwyrm', { name: 'Kelpwyrm', types: ['Reef', 'Bush'], base: { hp: 90, atk: 85, def: 95, spd: 100, mag: 130, wrd: 125 }, art: ['leafydragon', 2],
    catch: 45, xp: 270, pseudo: true, learn: SEADRAGON_LEARN(),
    dex: 'The dragon of the southern sea. A whole kelp forest streams from its body, and when it rises the swell rises with it. Fishers say a calm sea means a Kelpwyrm is sleeping.' }]
]);
// pseudoart.js draws every stage; this stands in until it loads
ART.leafydragon = () => {};

