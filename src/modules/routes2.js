'use strict';
/* =========================================================
   ROUTES 2: the Platinum-style expansion, phase B (v81)
   Four new routes and a quiet lagoon, all hand-built:
     Lagoon Walk       a side route west of Billabong Bend (Lv. 6-9)
     Billabong Lagoon  the Wet Keeper's lagoon; a ripple, and a stranger in a black hat
     Windmill Rise     Wildflower Flat > Banksia Heath (Lv. 13-15), with the bore pump
                       station the Snare Gang have seized (Admin Raven)
     Banksia Heath     Windmill Rise > Saltpan Flats (Lv. 14-17): ledges, a cool burn,
                       Ranger Mallee's telling of the Keepers, and a battle with Jarrah
     Dingo Fence       Willy-Willy Flats > Opal Ridge (Lv. 22-25): linked boundary gates,
                       and a Snare Gang surveyor's map of the three Keepers' sites
   The coast road is now: Saltbush Trail > Wildflower Flat > Windmill Rise >
   Banksia Heath > Saltpan Flats > Coral Cove.
   ========================================================= */

/* --- trainers and story ------------------------------------------------------- */
TRAINERS.raven = { cls: 'Snare Admin', name: 'Raven', look: 'raven', money: 100, items: ['super'], team: [['toxoad', 15], ['hisslet', 16], ['vanelet', 17]],
  win: 'Raven: Hmph. The boss is not going to like this.' };
TRAINERS.rivalHeath = { cls: 'Rival', name: 'Jarrah', look: 'rival', money: 32, team: () => [['quokkit', 16], ['sugaspark', 15], [SPECIES[G.rivalStarter].evo[1], 18]],
  win: 'Jarrah: Argh! Not again!' };
TRAINERS.beatFenceGrunt = { cls: 'Snare Gang', name: 'Surveyor', look: 'grunt', money: 70, team: [['hisslet', 24], ['dinglet', 24], ['canebrute', 25]],
  win: 'Surveyor: My maps! My beautiful maps!' };

async function lagoonRipple() {
  await say('The lagoon is perfectly still. Not a breath of wind stirs the reeds.');
  await wait(20); Game.shake = 4; sfx('status');
  await say('Then, out in the middle, rings of ripples start to spread across the water, wider and wider...');
  await say('For a heartbeat you glimpse a shape in the spray: tall and grey like a heron, with plumes like storm clouds. Then it melts back into the lagoon.');
  const s = spawnNear('lagoonStranger', { look: 'boss', dir: 'up' }, [[0, 3], [1, 3], [0, 2], [-1, 3]]);
  await wait(20); await approach(s);
  await say('???: You saw it too. Most people walk straight past this place and see nothing but a pond.');
  await say('???: The old rangers had a telling about three Keepers. The Wet fills the billabongs, the Dry bakes the gibber plains, and the Burn clears the old scrub so new growth can come.');
  await say('???: Three Wildlings older than the Reach itself, answering to no one. Imagine what someone could do with all three on a leash.');
  await say('???: ...Never mind me. Enjoy your walk, little ranger.');
  await vanish('lagoonStranger');
  await say('The stranger in the black hat is gone. Something about that voice leaves you uneasy.');
  G.flags.lagoonRipple = true;
}
async function pumpLocked() {
  await say('The pump station door is shut tight with a brand-new padlock.');
  await say('Inside, an engine is thumping away flat out, and somebody is laughing.');
  if (!G.flags.wfG1) await say('Maybe someone back in Wildflower Flat knows where the key went.');
  await moveEnt(World.player, 'down');
}
async function ravenEvent() {
  const r = World.ent('raven');
  if (!r || G.flags.pumpFree) return;
  await emote(r); await approach(r);
  await say('Raven: Well, well. A junior ranger, all the way out here. Did the bees let you in?');
  await say('Raven: I\'m Raven, an Admin of the Snare Gang. Dusk can keep the penguins. The boss gave me the real job.');
  await say('Raven: This bore taps the same water that feeds Billabong Lagoon. Run the pump flat out, and the lagoon drops a little more every day.');
  await say('Raven: The boss wants to see what comes up for air when the water\'s gone. Shame about the farm. Shame about you, too.');
  if (!await beatBattle('raven', [])) return;
  G.trainers.raven = true;
  await say('Raven: ...Fine. Keep your soggy little lagoon. We\'ve already seen the ripples, and that\'s all the boss needed to know.');
  await say('Raven: Snare Gang, pack it up! We\'re leaving.');
  await fadeOut(14);
  for (const id of ['raven', 'wmpn0', 'wmpn1']) World.removeEnt(id);
  G.flags.pumpFree = true;
  await fadeIn(14);
  // walk over to the farmer before untying him
  const h = World.ent('hollisP');
  if (h) await walkUpTo(h);
  await say('{P} untied the farmer from the pipes.');
  await say('Hollis: Strewth, thank you! I\'m Hollis. I run the honey farm in Wildflower Flat.');
  await say('Hollis: That lot had the bore pumping flat out for days, with the water just running off into the dirt. The whole flat has been going dry.');
  await say('Hollis: I\'ll set the pump right, then I\'m off home. Drop by the farm, ranger. I owe you one.');
  await vanish('hollisP');
  await say('The bore pump\'s engine slows to a steady, gentle thump.');
}
async function storyMallee() {
  if (G.flags.beatMallee) { await say('Ranger Mallee: Come back after the next rain. This whole patch will be green again.'); return; }
  await say('Ranger Mallee: Careful, the ground\'s still warm. We burnt this patch last week: a cool burn, small and slow, early in the season.');
  await say('Ranger Mallee: See the banksia cones? Lots of them stay shut tight until a fire passes. The heat cracks them open, and the seeds drop onto fresh ash.');
  await say('Ranger Mallee: The old rangers told of the Burn, a Keeper that walks the country every few years, clearing the old so the new can grow.');
  await say('Ranger Mallee: The Burn, the Wet and the Dry. Three Keepers for three seasons. My gran swore they were real Wildlings.');
  await gift('balm', 2, 'Ranger Mallee: Here, take these. Burns sting. {P} received 2 Tea Tree Balms!');
  G.flags.beatMallee = true;
}
async function heathRival() {
  const j = spawnNear('jarrahH', { look: 'rival' }, [[3, 0], [-3, 0], [0, -3], [0, 3], [2, -2]]);
  await emote(j); await approach(j);
  if (G.flags.pumpFree) await say('Jarrah: {P}! Is it true? You took on a Snare Gang ADMIN at the pump station? All of Wildflower Flat is talking about it!');
  else await say('Jarrah: {P}! Did you see the pump station back on Windmill Rise? The Snare Gang are holed up in there!');
  await say('Jarrah: I\'ve been catching heaps of Wildlings out here on the heath. Let\'s see whose team is tougher now!');
  if (!await beatBattle('rivalHeath', ['jarrahH'])) return;
  G.flags.rivalHeath = true;
  await say('Jarrah: You\'re getting way too good at this, {P}.');
  await say('Jarrah: A ranger on the coast road told me the Snare Gang are buying up every fishing net they can find. Something\'s going on at Coral Cove.');
  await say('Jarrah: I\'m going to scout ahead. See you there!');
  sfx('run'); await vanish('jarrahH');
}
async function fenceSurvey() {
  const s = spawnNear('fenceGrunt', { look: 'grunt' }, [[2, -1], [-2, -1], [0, -2], [3, 0], [-3, 0]]);
  await say('A Snare Gang grunt is squinting through a surveyor\'s level and scribbling on a map.');
  await emote(s); await approach(s);
  await say('Surveyor: Oi! No peeking! These are Admin Raven\'s maps. Top secret!');
  if (!await beatBattle('beatFenceGrunt', ['fenceGrunt'])) return;
  await say('Surveyor: Raven\'s going to have my hide. It\'s just a map of the Great Divide, all right? Take it!');
  sfx('run'); await vanish('fenceGrunt');
  await say('The map is criss-crossed with survey lines. Three places are circled in red ink:');
  await say('"BILLABONG LAGOON: the Wet. DRY LAKE, past the gibber: the Dry. ASHEN HEART, near Cinder: the Burn."');
  await say('Underneath, in sharp, slanting handwriting: "Find the Keepers. Find a way through the Divide. -C."');
  await gift('super', 2, 'Rolled up inside the map were 2 Super Tonics. {P} took them.');
  G.flags.beatFence = true;
}

/* =========================================================
   LAGOON WALK and BILLABONG LAGOON (west of Billabong Bend)
   ========================================================= */
{
  // open the west side of Billabong Bend
  const B = MAPS.billabong, g = B.rows.map(r => r.split(''));
  trBox(g, 0, 8, 4, 9, '='); g[7][2] = 'S';
  B.rows = g.map(r => r.join(''));
  B.signs['2,7'] = 'WEST: Lagoon Walk\nto Billabong Lagoon';
}
{
  const g = trGrid(32, 18, 'T');
  trBox(g, 1, 1, 30, 16, '.');
  trBox(g, 2, 2, 6, 8, ','); trBox(g, 11, 1, 18, 2, ','); trBox(g, 23, 2, 29, 6, ','); trBox(g, 23, 11, 29, 15, ','); trBox(g, 2, 14, 8, 16, ',');
  trBox(g, 20, 8, 31, 9, '='); trBox(g, 20, 3, 21, 9, '='); trBox(g, 8, 3, 21, 4, '='); trBox(g, 8, 3, 9, 12, '='); trBox(g, 0, 11, 9, 12, '=');
  trBox(g, 11, 7, 18, 14, '~'); trPut(g, [[11, 7], [18, 7], [11, 14], [18, 14]], '.');   // a reedy pond
  trBox(g, 10, 9, 19, 10, 'y');                                                        // the boardwalk across it
  trPut(g, [[12, 5], [16, 5], [1, 10], [25, 10], [10, 15], [19, 15], [22, 15], [1, 1], [10, 1], [19, 1], [30, 1], [30, 16], [1, 16]], 'T');
  trPut(g, [[3, 10], [5, 10], [28, 7], [14, 15]], '*');
  trPut(g, [[21, 13], [6, 13]], 'o');
  trPut(g, [[27, 7]], 'S');
  MAPS.lagoonwalk = trailMap(g, {
    id: 'lagoonwalk', name: 'Lagoon Walk', music: 'route', theme: 'lush', bg: 'grass', border: 'T',
    signs: { '27,7': 'LAGOON WALK\nWest: Billabong Lagoon\nEast: Billabong Bend' },
    items: [{ id: 'a', x: 2, y: 2, item: 'tonic', n: 2 }, { id: 'b', x: 29, y: 15, item: 'charm', n: 2 }, { id: 'c', x: 3, y: 16, item: 'balm', n: 1 }],
    npcs: trailTrainers('lw', [
      [14, 6, 'up', 2, 'Birdwatcher', 'Darcy', 'birder', [['swooplet', 8], ['kookit', 8]], 'Darcy: Shh! A Swooplet is nesting up there. ...Oh, fine. Battle!', 'Darcy: Flushed out.', 'Darcy: Swooplets swoop anyone who walks under their nest in spring. Wear a hat with eyes drawn on the back!'],
      [6, 10, 'right', 2, 'Young Ranger', 'Tilly', 'kid', [['larvel', 7], ['toxoad', 8]], 'Tilly: I\'m a ranger too! Well, nearly. Battle me!', 'Tilly: I\'ll be a real ranger one day.', 'Tilly: Toxoads lay their eggs in the reeds round here. Hundreds of them!'],
      [15, 10, 'up', 1, 'Angler', 'Cobb', 'angler', [['nymphlet', 9], ['squirmlet', 9]], 'Cobb: You scared off my fish! The least you can do is battle me.', 'Cobb: The one that got away...', 'Cobb: The lagoon past here is the best fishing spot in the Reach. I\'ve never caught a thing in it, mind.']
    ])
  });
}
{
  const g = trGrid(26, 20, 'T');
  trBox(g, 2, 2, 23, 17, '.');
  trBox(g, 6, 4, 19, 12, '~'); trBox(g, 8, 3, 17, 3, '~'); trBox(g, 5, 6, 5, 10, '~'); trBox(g, 20, 6, 20, 10, '~'); trBox(g, 8, 13, 17, 13, '~');
  trBox(g, 11, 7, 14, 9, '.'); trPut(g, [[12, 8]], 'o'); trPut(g, [[13, 7]], 'T');   // a little island with one old red gum
  trBox(g, 12, 15, 25, 16, '='); trBox(g, 12, 11, 13, 14, 'y');                      // the track in, and a jetty
  trPut(g, [[3, 3], [4, 15], [8, 16], [21, 3], [22, 8], [3, 9], [9, 2], [18, 2], [21, 12]], '*');
  trPut(g, [[2, 2], [23, 2], [2, 12], [23, 11], [7, 16], [16, 17], [4, 5]], 'T');
  trPut(g, [[19, 14]], 'S');
  MAPS.lagoon = trailMap(g, {
    id: 'lagoon', name: 'Billabong Lagoon', music: 'forest', theme: 'lush', bg: 'grass', border: 'T',
    signs: { '19,14': 'BILLABONG LAGOON\nPlease leave the water as you found it.' },
    items: [{ id: 'a', x: 3, y: 16, item: 'charm', n: 3 }, { id: 'b', x: 22, y: 3, item: 'tonic', n: 2 }],
    npcs: [{ id: 'oldfisher', x: 22, y: 14, dir: 'left', look: 'old', text: () => G.flags.pumpFree
      ? ['Old Fisher: The water\'s creeping back up again. Funny, that. The lagoon seems happier for it.']
      : G.flags.lagoonRipple
        ? ['Old Fisher: You felt it too, eh? The lagoon\'s been restless lately. The water keeps dropping, and nobody knows why.']
        : ['Old Fisher: Fifty years I\'ve fished this lagoon. Never caught a thing. Not once.', 'Old Fisher: Walk out on the jetty if you like. It\'s the best spot in the Reach for a good think.'] }],
    triggers: [{ x: 12, y: 11, w: 2, h: 1, cond: () => !G.flags.lagoonRipple, run: () => lagoonRipple() }]
  });
}

/* =========================================================
   WINDMILL RISE and the bore pump station
   ========================================================= */
{
  const g = trGrid(40, 20, 'T');
  trBox(g, 1, 1, 38, 18, '.');
  trBox(g, 2, 2, 3, 7, ','); trBox(g, 7, 2, 14, 6, ','); trBox(g, 24, 2, 29, 6, ','); trBox(g, 33, 6, 37, 7, ',');
  trBox(g, 2, 14, 7, 17, ','); trBox(g, 14, 14, 24, 17, ','); trBox(g, 31, 14, 37, 17, ',');
  trBox(g, 0, 10, 39, 11, '='); trBox(g, 19, 7, 19, 9, '=');            // the road over the rise, and the track to the pump
  trBox(g, 1, 8, 14, 8, 'f'); trBox(g, 24, 8, 38, 8, 'f');              // paddock fences
  trBox(g, 2, 12, 8, 12, 'L'); trBox(g, 30, 12, 37, 12, 'L');           // the road runs along the top of a bank
  trBox(g, 34, 3, 36, 4, '~'); trBox(g, 12, 16, 13, 17, '~');           // stock dams
  trPut(g, [[2, 9], [21, 8]], 'S');
  trPut(g, [[16, 2], [22, 2], [15, 6], [23, 6], [1, 1], [38, 1], [1, 18], [38, 18], [26, 18]], 'T');
  trPut(g, [[17, 7], [21, 7], [16, 12], [22, 12], [3, 13], [36, 13]], '*');
  const mills = [[4, 2], [30, 2], [9, 13], [27, 13]];
  const millTalk = () => say(G.flags.pumpFree
    ? 'A windpump creaks round in the breeze, lifting bore water into a trough.'
    : 'A windpump creaks round in the breeze. Its trough is overflowing, and the water is soaking away into the dirt.');
  MAPS.windmill = trailMap(g, {
    id: 'windmill', name: 'Windmill Rise', music: 'route', theme: 'coast', bg: 'grass', border: 'T',
    buildings: [...mills.map(([x, y]) => ({ type: 'windmill', x, y })), { type: 'pump', x: 17, y: 3, to: ['pumphouse', 6, 8] }],
    locks: [{ x: 19, y: 6, tile: '#', open: () => G.flags.pumpKey }],
    signs: { '2,9': 'WINDMILL RISE\nWest: Wildflower Flat\nEast: Banksia Heath', '21,8': 'BORE PUMP STATION No. 7\nWater for Wildflower Flat. No entry!' },
    interact: Object.fromEntries(mills.flatMap(([x, y]) => [0, 1, 2].map(i => [(x + i) + ',' + (y + 3), millTalk]))),
    items: [{ id: 'a', x: 14, y: 2, item: 'swift', n: 1 }, { id: 'b', x: 37, y: 2, item: 'super', n: 1 }, { id: 'c', x: 2, y: 17, item: 'tonic', n: 2 }, { id: 'd', x: 37, y: 17, item: 'charm', n: 3 }],
    npcs: trailTrainers('wr', [
      [6, 9, 'down', 2, 'Jackaroo', 'Clancy', 'jackaroo', [['emulet', 14], ['swooplet', 14]], 'Clancy: Mustering season! I\'ll round up a win while I\'m at it.', 'Clancy: Out-mustered.', 'Clancy: The troughs have been overflowing for days. Someone\'s been mucking about with the bore.'],
      [24, 12, 'up', 2, 'Jillaroo', 'Matilda', 'jillaroo', [['vanelet', 14], ['bilbit', 15]], 'Matilda: Vanelets love the windmills up here. So do I! Battle?', 'Matilda: Blown away.', 'Matilda: Vanelets spin with the wind. A storm can charge one right up.'],
      [34, 9, 'down', 2, 'Picnicker', 'Daisy', 'girl', [['sugaspark', 13], ['quokkit', 14], ['kookit', 14]], 'Daisy: You\'re just in time for a picnic battle!', 'Daisy: Ants in my sandwiches, AND I lost.', 'Daisy: Banksia Heath is just east. The banksias out there look like bottlebrushes on fire!']
    ]),
    triggers: [{ x: 19, y: 7, w: 1, h: 1, cond: () => !G.flags.pumpKey, run: () => pumpLocked() }]
  });
}
{
  const engine = () => say(G.flags.pumpFree ? 'The bore pump ticks over slowly and steadily.' : 'The bore pump is thumping away flat out. Its gauge needle is stuck deep in the red.');
  MAPS.pumphouse = caveMap({
    name: 'Pump Station', theme: 'base2', bg: 'mine', music: 'sneak', border: 'C',
    rows: [
      'CCCCCCCCCCCCCCCC', 'C:@@@:::::jj:::C', 'C::::::::::::::C', 'C::::::::::::::C', 'C:jj:::::::::t:C',
      'C::::::::::::::C', 'CCCCCC::CCCCCCCC', 'C:::::::::::::jC', 'Cj:::::::::::::C', 'CCCCCC::CCCCCCCC'
    ],
    warps: [{ x: 6, y: 9, to: 'windmill', tx: 19, ty: 7, dir: 'down' }, { x: 7, y: 9, to: 'windmill', tx: 19, ty: 7, dir: 'down' }],
    items: [{ id: 'a', x: 14, y: 1, item: 'super', n: 1 }, { id: 'b', x: 1, y: 7, item: 'tea', n: 1 }],
    interact: { '2,1': engine, '3,1': engine, '4,1': engine,
      '13,4': () => say(G.flags.pumpFree ? 'An empty cage.' : 'An empty cage, big enough for something the size of a heron. A tag on it reads: "LAGOON. HANDLE WITH CARE."') },
    npcs: [
      ...trailTrainers('wmp', [
        [12, 7, 'left', 6, 'Snare Gang', 'Grunt', 'grunt', [['toxoad', 14], ['redbit', 14]], 'Grunt: Who let a kid in here?! This pump station is Snare Gang property now!', 'Grunt: Pumped and dumped...', 'Grunt: Admin Raven\'s in the back room. Raven doesn\'t like visitors.'],
        [11, 3, 'left', 4, 'Snare Gang', 'Grunt', 'grunt', [['hisslet', 14], ['emulet', 15]], 'Grunt: Keep it down! The Admin is working!', 'Grunt: Drained...', 'Grunt: Why are we pumping water into the dirt? Don\'t ask me. Raven says the boss wants it that way.']
      ]).map(n => Object.assign(n, { cond: () => !G.flags.pumpFree })),
      { id: 'raven', x: 3, y: 2, dir: 'down', look: 'raven', cond: () => !G.flags.pumpFree, talk: () => ravenEvent() },
      { id: 'hollisP', x: 1, y: 2, dir: 'right', look: 'beekeeper', cond: () => !G.flags.pumpFree, text: ['Mmmph! Mmmph! (A farmer in white overalls is tied to the pipes.)'] }
    ],
    triggers: [{ x: 1, y: 3, w: 5, h: 3, cond: () => !G.flags.pumpFree, run: () => ravenEvent() }]
  });
}

/* =========================================================
   BANKSIA HEATH
   ========================================================= */
{
  const g = trGrid(40, 20, 'T');
  trBox(g, 1, 1, 38, 18, '.');
  trBox(g, 2, 1, 9, 2, ','); trBox(g, 15, 1, 23, 4, ','); trBox(g, 30, 1, 37, 4, ',');
  trBox(g, 2, 13, 10, 17, ','); trBox(g, 14, 15, 22, 18, ','); trBox(g, 29, 16, 37, 18, ',');
  trBox(g, 1, 11, 22, 11, 'L'); trBox(g, 14, 6, 38, 6, 'L');            // sandy banks you can hop down
  trBox(g, 29, 9, 36, 12, '}');                                          // last week's cool burn
  trBox(g, 0, 4, 12, 5, '='); trBox(g, 11, 4, 12, 9, '='); trBox(g, 11, 8, 26, 9, '='); trBox(g, 25, 8, 26, 15, '='); trBox(g, 25, 14, 39, 15, '=');
  trPut(g, [[13, 2], [27, 2], [28, 3], [5, 7], [8, 7], [18, 12], [37, 9], [37, 12], [3, 10], [20, 13], [12, 17], [24, 17], [38, 17], [6, 3], [33, 7]], '{');
  trPut(g, [[1, 1], [38, 1], [1, 18], [10, 1], [13, 12]], 'T');
  trPut(g, [[4, 8], [9, 9], [16, 13], [23, 2], [7, 10], [21, 10], [28, 12]], '*');
  trPut(g, [[2, 3]], 'S');
  MAPS.banksiaheath = trailMap(g, {
    id: 'banksiaheath', name: 'Banksia Heath', music: 'route', theme: 'coast', bg: 'grass', border: 'T',
    signs: { '2,3': 'BANKSIA HEATH\nWest: Windmill Rise\nEast: Saltpan Flats' },
    items: [{ id: 'a', x: 37, y: 1, item: 'super', n: 1 }, { id: 'b', x: 2, y: 18, item: 'tonic', n: 2 }, { id: 'c', x: 37, y: 18, item: 'charm', n: 3 }, { id: 'd', x: 1, y: 8, item: 'tea', n: 1 }],
    npcs: [
      { id: 'mallee', x: 33, y: 10, dir: 'left', look: 'ranger', talk: () => storyMallee() },
      ...trailTrainers('bh', [
        [8, 6, 'up', 2, 'Botanist', 'Rosa', 'botanist', [['numbling', 16], ['skinklet', 16]], 'Rosa: Over two hundred kinds of wildflower grow on this heath. Want to see my favourites?', 'Rosa: Wilted.', 'Rosa: Some banksia cones only open after a fire. The rangers burn little patches to help them along.'],
        [20, 10, 'up', 2, 'Birdwatcher', 'Finch', 'birder', [['swooplet', 15], ['kookit', 16], ['fluttle', 16]], 'Finch: The honeyeaters go mad for the banksias. So do I! Battle?', 'Finch: Plucked.', 'Finch: Hop down the sandy banks for a shortcut. Just don\'t expect to climb back up them.'],
        [28, 13, 'left', 3, 'Young Ranger', 'Billie', 'kid', [['quokkit', 16], ['spikidna', 17]], 'Billie: Ranger Mallee says I can help with the next burn if I beat you!', 'Billie: Maybe next season...', 'Billie: Quokkits nibble the new shoots after a fire. That\'s why they\'re always smiling.']
      ])
    ],
    triggers: [{ x: 25, y: 10, w: 2, h: 2, cond: () => !G.flags.rivalHeath, run: () => heathRival() }]
  });
}

/* =========================================================
   DINGO FENCE: Willy-Willy Flats > Opal Ridge
   Gate 0 is the south gate, gate 1 the north one. The south plate swings gate 0,
   the north plate gate 1; between the fences, the plate on the track swings both
   and the one in the far corner swings gate 1.
   ========================================================= */
{
  const g = trGrid(24, 34, 'R');
  trBox(g, 1, 1, 22, 32, '.');
  trBox(g, 2, 2, 9, 7, ','); trBox(g, 15, 2, 21, 6, ',');
  trBox(g, 8, 19, 15, 21, ','); trBox(g, 13, 14, 15, 16, ',');
  trBox(g, 14, 26, 21, 31, ','); trBox(g, 1, 28, 8, 31, ',');
  trBox(g, 1, 22, 22, 22, ';'); trBox(g, 1, 13, 22, 13, ';');            // the double dingo fence
  trBox(g, 11, 24, 12, 33, '='); trBox(g, 5, 24, 12, 25, '='); trBox(g, 5, 23, 6, 25, '=');
  trBox(g, 5, 17, 6, 21, '='); trBox(g, 5, 17, 18, 18, '='); trBox(g, 17, 14, 18, 18, '=');
  trBox(g, 17, 8, 18, 12, '='); trBox(g, 11, 8, 18, 9, '='); trBox(g, 11, 0, 12, 9, '=');
  trPut(g, [[9, 26], [11, 17], [3, 15], [20, 10]], '!');
  trPut(g, [[3, 25], [19, 24], [2, 18], [21, 20], [7, 10], [20, 3], [16, 29]], 'o');
  trPut(g, [[16, 24], [1, 24], [22, 27], [9, 14], [14, 11], [4, 11], [22, 9]], 'T');
  trPut(g, [[13, 31], [7, 26], [13, 2]], 'S');
  MAPS.dingofence = trailMap(g, {
    id: 'dingofence', name: 'Dingo Fence', music: 'desert', theme: 'dry', bg: 'dry', border: 'R',
    signs: {
      '13,31': 'THE DINGO FENCE\nIt runs for thousands of kilometres across the Reach. Please shut the gates!',
      '7,26': 'BOUNDARY GATES\nStep on a plate to swing a gate. The plate between the fences swings both!',
      '13,2': 'NORTH: Opal Ridge'
    },
    gates: [[5, 22], [17, 13]], gateInit: 0,
    plates: { '9,26': [0], '11,17': [0, 1], '3,15': [1], '20,10': [1] },
    items: [{ id: 'a', x: 1, y: 1, item: 'super', n: 1 }, { id: 'b', x: 22, y: 32, item: 'tonic', n: 2 }, { id: 'c', x: 2, y: 21, item: 'swift', n: 2 }, { id: 'd', x: 21, y: 14, item: 'balm', n: 2 }],
    npcs: trailTrainers('df', [
      [14, 24, 'left', 2, 'Boundary Rider', 'Smithy', 'jackaroo', [['dinglet', 23], ['emulet', 23]], 'Smithy: I ride this fence for a living. Mending holes, shutting gates. Battle?', 'Smithy: Fenced in.', 'Smithy: Never leave both gates open at once. That\'s the first rule of the fence.'],
      [9, 16, 'down', 1, 'Jillaroo', 'Nell', 'jillaroo', [['bilbit', 23], ['rangling', 24]], 'Nell: Stuck between the gates? Battle me while you work it out!', 'Nell: Gated.', 'Nell: The plate on the track swings both gates at once. The one in the far corner only swings the north gate.'],
      [14, 10, 'up', 2, 'Prospector', 'Wal', 'prospector', [['geckopal', 24], ['thornit', 24]], 'Wal: Opal Ridge is just up the track. Fancy a warm-up first?', 'Wal: Dug my own hole there.', 'Wal: Surveyors in black beanies have been pegging out lines all along the fence. Up to no good, I reckon.']
    ]),
    triggers: [{ x: 17, y: 10, w: 2, h: 2, cond: () => !G.flags.beatFence, run: () => fenceSurvey() }]
  });
  // the surveyor is already at work beside the track past the north gate
  standFor('dingofence', { id: 'fenceGrunt', x: 20, y: 8, dir: 'left', look: 'grunt', cond: () => !G.flags.beatFence, talk: () => fenceSurvey() });
}

/* --- joining everything up ------------------------------------------------------ */
joinEdges({ id: 'billabong', warp: [[0, 8], [0, 9]], arrive: [[1, 8], [1, 9]], dir: 'right' },
  { id: 'lagoonwalk', warp: [[31, 8], [31, 9]], arrive: [[30, 8], [30, 9]], dir: 'left' });
joinEdges({ id: 'lagoonwalk', warp: [[0, 11], [0, 12]], arrive: [[1, 11], [1, 12]], dir: 'right' },
  { id: 'lagoon', warp: [[25, 15], [25, 16]], arrive: [[24, 15], [24, 16]], dir: 'left' });
spliceChain('route3', 'saltpan', [
  { id: 'wildflower', a: { warp: [[0, 10], [0, 11]], arrive: [[1, 10], [1, 11]], dir: 'right' }, b: { warp: [[29, 10], [29, 11]], arrive: [[28, 10], [28, 11]], dir: 'left' } },
  { id: 'windmill', a: { warp: [[0, 10], [0, 11]], arrive: [[1, 10], [1, 11]], dir: 'right' }, b: { warp: [[39, 10], [39, 11]], arrive: [[38, 10], [38, 11]], dir: 'left' } },
  { id: 'banksiaheath', a: { warp: [[0, 4], [0, 5]], arrive: [[1, 4], [1, 5]], dir: 'right' }, b: { warp: [[39, 14], [39, 15]], arrive: [[38, 14], [38, 15]], dir: 'left' } }
]);
spliceChain('willyflats', 'opal', [
  { id: 'dingofence', a: { warp: [[11, 33], [12, 33]], arrive: [[11, 32], [12, 32]], dir: 'up' }, b: { warp: [[11, 0], [12, 0]], arrive: [[11, 1], [12, 1]], dir: 'down' } }
]);
// the wild Wildlings for these maps live in encounters.js; apply them now the maps exist
applyEncTables();

/* --- the region map ------------------------------------------------------------- */
REACH_TOWNS.wildflower = [64, 98];
{
  const st = REACH_PLACES.find(p => p.name === 'Saltbush Trail');
  if (st) Object.assign(st, { r: ['galah', 'wildflower'], maps: ['route3'], blurb: 'The coast road east from Galah Heights.' });
  const k = REACH_ROADS.findIndex(([a, b]) => a === 'galah' && b === 'coral');
  if (k >= 0) REACH_ROADS.splice(k, 1, ['galah', 'wildflower'], ['wildflower', 'coral']);
}
for (const [after, places, roads] of [
  ['Billabong Bend', [
    { at: [28, 104], name: 'Lagoon Walk', maps: ['lagoonwalk'], blurb: 'Reeds, a boardwalk and young Wildlings, west of Billabong Bend.' },
    { at: [21, 99], name: 'Billabong Lagoon', maps: ['lagoon'], blurb: 'A still lagoon. The old rangers said something sleeps beneath it.' }
  ], [['billabong', [28, 104]], [[28, 104], [21, 99]]]],
  ['Saltbush Trail', [
    { t: 'wildflower', name: 'Wildflower Flat', maps: ['stationWF', 'wfhouse', 'wffarm'], blurb: 'Hollis Honey Farm, and meadows full of wildflowers.' },
    { at: [73, 103], name: 'Windmill Rise', maps: ['windmill', 'pumphouse'], blurb: 'Windpumps, and the bore that waters Wildflower Flat.' },
    { at: [81, 108], name: 'Banksia Heath', maps: ['banksiaheath'], blurb: 'Coastal heath, where the banksias wait for fire.' },
    { at: [88, 112], name: 'Saltpan Flats', maps: ['saltpan'], blurb: 'Salt crust and rock pools on the way to Coral Cove.' }
  ], []],
  ['Redgum Downs', [
    { at: [104, 90], name: 'Dingo Fence', maps: ['dingofence'], blurb: 'A double fence across the desert, with linked boundary gates.' }
  ], []]
]) {
  const i = REACH_PLACES.findIndex(p => p.name === after);
  REACH_PLACES.splice(i < 0 ? REACH_PLACES.length : i + 1, 0, ...places);
  REACH_ROADS.push(...roads);
}

