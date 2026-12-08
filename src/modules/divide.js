'use strict';
/* =========================================================
   THE GREAT DIVIDE: the Platinum-style expansion, phase C (v82)
   The middle of the game, between Lodges 3 and 6. All hand-built:
     Gibber Track        Opal Ridge > Gibber Springs (Lv. 24-26), with a side track east
     Salt Lake Track     a side route to Dry Lake (Lv. 25-27), Min Min lights on the salt
     Dry Lake            the Dry Keeper's site: an old stone marker in the heat haze
     Gibber Springs      hot springs and the old ruins, where the rangers kept the Dry Stone
     West Tunnel         the first crossing of the Great Divide (Lv. 25-29, two floors),
                         out onto the Monsoon Track; a rope stake makes a shortcut later
     Lyrebird Range      Canopy Gully > Fernvale (Lv. 31-34); a lyrebird repeats Crake's orders
     Divide Heart        the second crossing (Lv. 33-36, two floors), up from Fernvale
     Elderwood           a hidden town in the snow gums: the rangers' Archive and the Old Telling
     Escarpment Road     Elderwood > Mangrove Boardwalk (Lv. 34-37)
   Story: the Snare Gang steal the Dry Stone from Gibber Springs; Crake reads the Old
   Telling in Elderwood ("when the Three sing as one, the sleeper under the Divide
   wakes") while Admin Raven holds you off.
   New tiles:  0 hot spring   1 salt crust (walkable)   2 standing stone
               3 carved mural (indoors)   4 stone pillar (indoors)
   ========================================================= */

/* --- tiles and the ruin building ---------------------------------------------- */
Object.assign(TILE, { '0': {}, '1': { walk: 1 }, '2': {}, '3': {}, '4': {} });
Object.assign(TOWN2_DRAW, {
  // a steaming mineral spring
  '0': ['~', R => {
    R(0, 0, 16, 16, 'rgba(90,220,200,0.35)');
    R(2, 11, 5, 1, '#bff0e8'); R(9, 4, 5, 1, '#bff0e8');
    R(3, 3, 3, 2, '#eef8f6'); R(4, 2, 1, 1, '#ffffff'); R(10, 8, 3, 2, '#eef8f6'); R(11, 7, 2, 1, '#ffffff'); R(12, 13, 2, 1, '#e4f4f0');
  }],
  // white salt crust over red mud, cracked into plates
  '1': ['.', R => {
    R(0, 0, 16, 16, '#ece6d6');
    R(2, 5, 5, 1, '#c8bfa8'); R(6, 5, 1, 4, '#c8bfa8'); R(9, 11, 5, 1, '#c8bfa8'); R(12, 2, 1, 4, '#d4ccb6'); R(1, 12, 3, 1, '#d4ccb6');
    R(4, 12, 1, 1, '#ffffff'); R(13, 8, 1, 1, '#ffffff'); R(8, 2, 1, 1, '#ffffff');
  }],
  // a weathered sandstone standing stone
  '2': ['.', R => {
    R(3, 13, 11, 2, 'rgba(0,0,0,0.25)');
    R(4, 2, 8, 12, '#c89a6a'); R(4, 2, 8, 1, '#e8c08a'); R(4, 3, 2, 11, '#ddb07a'); R(10, 3, 2, 11, '#a87a4e');
    R(6, 6, 3, 1, '#8a5a3a'); R(6, 9, 4, 1, '#8a5a3a'); R(7, 11, 2, 1, '#8a5a3a');
  }],
  // a carved, ochre-painted rock face
  '3': [null, R => {
    R(0, 0, 16, 16, '#a8703e'); R(0, 0, 16, 2, '#c48a52'); R(0, 14, 16, 2, '#7a4c28');
    R(2, 4, 12, 9, '#c08452'); R(3, 5, 10, 7, '#d49a62');
    R(5, 7, 2, 2, '#f2e4c8'); R(9, 6, 3, 1, '#6a3a1e'); R(8, 9, 4, 1, '#6a3a1e'); R(4, 10, 2, 1, '#f2e4c8');
  }],
  // a stone pillar holding up the ruin's roof
  '4': [':', R => {
    R(3, 13, 11, 2, 'rgba(0,0,0,0.3)');
    R(4, 0, 8, 14, '#b08a62'); R(4, 0, 2, 14, '#c8a276'); R(10, 0, 2, 14, '#8a6a4a'); R(3, 12, 10, 2, '#9a7654'); R(3, 0, 10, 2, '#9a7654');
  }]
});
Object.assign(BUILDINGS, { ruin: { w: 6, h: 4, doors: [3] } });
// the old ruins at Gibber Springs: a sandstone front, half fallen in, with a dark doorway
TOWN2_BUILD.ruin = (R) => {
  R(0, 14, 96, 50, '#c8945e');
  for (let y = 14; y < 64; y += 8) { R(0, y, 96, 1, '#a87648'); for (let x = (y / 8) % 2 ? 0 : 8; x < 96; x += 16) R(x, y, 1, 8, '#a87648'); }
  R(0, 14, 96, 2, '#e4b47a');
  for (const [x, h] of [[0, 6], [10, 10], [22, 4], [60, 8], [74, 12], [86, 5]]) R(x, 14 - h, 10, h, '#c8945e');
  R(2, 18, 10, 46, '#b48250'); R(84, 18, 10, 46, '#b48250');
  R(40, 26, 32, 6, '#9a6a3e'); R(40, 26, 32, 1, '#d8a46a');
  for (const x of [46, 56, 66]) { R(x - 3, 28, 6, 2, '#f2e4c8'); }
  R(48, 36, 16, 28, '#2a1a12'); R(50, 34, 12, 2, '#2a1a12'); R(48, 36, 2, 28, '#5a3a22');
  R(8, 60, 30, 4, '#b08458'); R(70, 58, 18, 6, '#b08458');
};

/* --- looks ------------------------------------------------------------------- */
Object.assign(LOOKS, {
  // Archivist Wren: silver hair in a bun, a moss-green cardigan and reading glasses
  wren: { skin: '#f0c8a8', hair: '#d8d8e0', shirt: '#5a7a4a', pants: '#4a3a3a', shoes: '#3a2a2a', long: true }
});

/* --- trainers and story --------------------------------------------------------- */
TRAINERS.gtGrunt = { cls: 'Snare Gang', name: 'Grunt', look: 'grunt', money: 60, team: [['canebrute', 25], ['hisslet', 25]], win: 'Grunt: Dug myself into a hole there.' };
TRAINERS.gsGrunt = { cls: 'Snare Gang', name: 'Grunt', look: 'grunt', money: 64, team: [['thornphasm', 27], ['canebrute', 27]], win: 'Grunt: Argh! Stone the crows!' };
TRAINERS.raven2 = { cls: 'Snare Admin', name: 'Raven', look: 'raven', money: 130, items: ['super', 'super'], team: [['canebrute', 35], ['fiercoil', 36], ['millstorm', 38]],
  win: 'Raven: Twice. Unbelievable.' };

async function gibberDig() {
  const g = spawnNear('gtDigger', { look: 'grunt' }, [[0, -3], [0, -2], [1, -2], [-1, -2]]);
  await say('A Snare Gang grunt is dragging a crate of picks and shovels up the track.');
  await emote(g); await approach(g);
  await say('Grunt: You again?! Look, this is a perfectly normal crate of perfectly normal digging gear.');
  await say('Grunt: Admin Shrike wants the old tunnel through the Divide cleared out. The boss needs to get across in a hurry.');
  if (!await beatBattle('gtGrunt', ['gtDigger'])) return;
  await say('Grunt: Fine! Keep the crate! It was heavy anyway.');
  sfx('run'); await vanish('gtDigger');
  await gift('tonic', 2, 'Tucked in the crate were 2 Tonics. {P} took them.');
  G.flags.gibberDig = true;
}
async function gsBlock() {
  await say('Ranger: Hold up! The tunnel through the Divide is shut while we check it for rockfalls.');
  await say('Ranger: Ace Ranger Kestrel is over at the old ruins, east of the springs. Go and say g\'day.');
  await moveEnt(World.player, 'down');
}
// someone coming out of the old ruins' door at Gibber Springs: placed just outside it, so arrivals.js walks them out
// of the doorway rather than in from the edge of the screen
function outOfRuins(id, props) {
  for (const [x, y] of [[21, 18], [20, 18], [22, 18], [21, 19], [20, 19], [22, 19]]) if (World.passable(x, y, null)) return World.addEnt(Object.assign({ id, x, y, dir: 'down' }, props));
  return spawnNear(id, props);
}
async function gsTheft() {
  await say('Shouts echo out of the old ruins! Two Snare Gang grunts come running out with something heavy in a sack.');
  const a = outOfRuins('gsgA', { look: 'grunt', dir: 'down' });
  await emote(a); await approach(a);
  outOfRuins('gsgB', { look: 'grunt', dir: 'down' });   // the second one, with the sack, right behind
  await say('Grunt: Outta the way, kid! This rock belongs to the boss now!');
  if (!await beatBattle('gsGrunt', ['gsgA', 'gsgB'])) return;
  await say('Grunt: ...Right. New plan. RUN!');
  await say('Grunt 2: Through the tunnel! Admin Shrike is waiting on the other side of the Divide!');
  sfx('run'); await vanish('gsgA', 'gsgB');
  const k = outOfRuins('kestrelGS', { look: 'kestrel', dir: 'down' });
  await approach(k);
  await say('Kestrel: Well, if it isn\'t my favourite junior ranger. They got away with it, but you battled well.');
  await say('Kestrel: That was the Dry Stone. The rangers have kept it in these ruins for years, beside the old mural.');
  await say('Kestrel: The old rangers\' tellings say the Dry, one of the three Keepers, answers to that stone. And now the Snare Gang has it.');
  await say('Kestrel: Have a look at the mural inside, then follow them through the Divide. I\'ll ride out and check on Dry Lake.');
  await vanish('kestrelGS');
  G.flags.gsTheft = true;
}
async function dryGlimpse() {
  G.flags.dryGlimpse = true;
  await say('The dry lake stretches away, flat and white, shimmering in the heat.');
  Sound.play('legend');
  const k = World.ent('dryKeeper') || World.addEnt({ id: 'dryKeeper', x: 12, y: 9, mon: 'arridune', still: true });
  await wait(30);
  await say('Through the haze, something big is crouched beside the old stone marker. A ridge of red sandstone... with legs.');
  cry('arridune'); Game.shake = 4;
  await say('A great tail curls up over its back, and the tip blazes like a second sun, rippling the air like a road in summer.');
  await say('It turns slowly to look at you... and the shimmer swallows it whole.');
  await vanish(k.id);
  Sound.play(World.def.music);
  await say('There is nothing left but the old stone marker, and the heat haze.');
}
async function lyreMimic() {
  await say('Deep in the ferns, a voice you know rings out:');
  Sound.play('crake');
  await say('"Raven. The Old Telling is kept in Elderwood, past the heart of the Divide. Take it."');
  await say('"With the Telling and the stones, the Three will come when they are called. And then... the sleeper wakes."');
  await say('It\'s Crake! But there\'s nobody on the track...');
  Sound.play(World.def.music);
  await wait(20);
  await say('A lyrebird hops out of the ferns, its lacy tail fanned over its back.');
  await say('It finishes with a perfect kookaburra laugh, a camera shutter and a chainsaw, then scratches off into the undergrowth.');
  await say('It must have heard Crake on this track, and copied every word. Elderwood... past the heart of the Divide. That\'s beyond Fernvale!');
  G.flags.lyreMimic = true;
}
async function ewAlarm() {
  const r = spawnNear('ewRunner', { look: 'ranger' }, [[0, -3], [1, -3], [-1, -3], [0, -2]]);
  await emote(r); await approach(r);
  await say('Ranger: Through the Divide on your own? ...That bush hat! You\'re the junior ranger everyone\'s been talking about!');
  await say('Ranger: Please help us! The Snare Gang barged into the rangers\' Archive, and Archivist Wren is still inside!');
  await say('Ranger: The Archive is the big building up on the right. Hurry!');
  await vanish('ewRunner');
  G.flags.ewAlarm = true;
}
async function ewBlock() {
  const r = World.ent('ewGuard'), p = World.player;
  if (r) { faceTo(r, p); faceTo(p, r); }
  await say('Ranger: Sorry, the road down the escarpment is closed while the Snare Gang is in town!');
  await say('Ranger: The Archive is up on the right. Please, they need help in there!');
  await moveEnt(World.player, 'down');
}
async function ewArchive() {
  const c = World.ent('ewCrake'), r = World.ent('ewRaven');
  if (!c || G.flags.ewDone) return;
  Sound.play('crake');
  await say('Crake is bent over a table of old papers, reading by lantern light.');
  faceTo(c, World.player);
  await say('Crake: Ah. The junior ranger. You do turn up in the most interesting places.');
  await say('Crake: Do you know what this is? The Old Telling. Every ranger who ever crossed the Divide added a line to it.');
  await say('Crake: "Three Keepers turn the seasons: the Wet, the Dry and the Burn. Call each one with its stone, and it will come."');
  await say('Crake: "And when the Three sing as one, the sleeper under the Divide will wake."');
  await say('Crake: The sleeper. My Thylarion. I had the right legend all along. I just had the wrong key.');
  await say('Archivist Wren: You fool! The Three keep the seasons turning. Chain them up, and the whole Reach falls out of step!');
  await say('Crake: Then the Reach can learn a new rhythm. Mine. Raven, keep our young friend busy.');
  if (r) await approach(r);
  await say('Raven: The pump station was a fluke, kid. Let\'s see you do it twice.');
  if (!await beatBattle('raven2', [])) return;
  G.trainers.raven2 = true;
  await say('Crake: Enough. Keep your dusty scrolls, Archivist. I\'ve read every word I need.');
  await say('Crake: The Dry Stone is already mine, and the other two won\'t take long. Until next time, ranger.');
  await fadeOut(14);
  World.removeEnt('ewCrake'); World.removeEnt('ewRaven');
  G.flags.ewDone = true;
  Sound.play(World.def.music);
  await fadeIn(14);
  const w = World.ent('wren');
  if (w) await approach(w);
  await say('Archivist Wren: Thank you, young ranger. I\'m Wren. I\'ve kept the rangers\' Archive for fifty years.');
  await say('Archivist Wren: I\'m afraid he read it true. Each Keeper answers to a stone from its own country, and the stones were kept at their sites: Billabong Lagoon, Dry Lake and Ashen Heart.');
  await say('Archivist Wren: The Dry Stone went to Gibber Springs for safe keeping, long ago. If he finds the other two and calls all three... nobody knows what will wake.');
  await gift('super', 3, 'Archivist Wren: Take these, and take the road down the escarpment. The rangers at Mangrove Hollow must hear of this. {P} received 3 Super Tonics!');
}
async function wrenTalk() {
  if (!G.flags.ewDone) { await say('Archivist Wren: Mind yourself, young one. That man is dangerous.'); return; }
  await say('Archivist Wren: The Old Telling is the oldest thing in this Archive. The rangers who began it walked the Divide long before there were roads.');
  await say('Archivist Wren: The Wet fills the billabongs, the Dry bakes the gibber, and the Burn clears the old scrub. Every one of them is needed.');
}
const mural = (text) => () => say(text);

/* =========================================================
   GIBBER TRACK: Opal Ridge > Gibber Springs, with a side track east to Salt Lake Track
   ========================================================= */
{
  const g = trGrid(24, 40, 'R');
  trBox(g, 1, 1, 22, 38, '.');
  trBox(g, 2, 35, 8, 38, ','); trBox(g, 15, 34, 21, 38, ','); trBox(g, 8, 27, 15, 31, ','); trBox(g, 1, 14, 4, 18, ','); trBox(g, 20, 2, 22, 6, ','); trBox(g, 2, 2, 8, 5, ',');
  trBox(g, 8, 10, 13, 14, 'R'); trBox(g, 9, 9, 12, 9, 'R'); trBox(g, 19, 23, 22, 30, 'R'); trBox(g, 20, 31, 22, 32, 'R');
  trBox(g, 8, 24, 16, 24, 'L');                                                    // a low scarp to jump down
  trBox(g, 11, 33, 12, 39, '='); trBox(g, 5, 33, 12, 34, '='); trBox(g, 5, 20, 6, 34, '='); trBox(g, 5, 20, 18, 21, '=');
  trBox(g, 17, 7, 18, 21, '='); trBox(g, 11, 7, 18, 8, '='); trBox(g, 11, 0, 12, 8, '=');
  trBox(g, 18, 15, 23, 16, '=');                                                   // the side track east
  trPut(g, [[3, 8], [15, 3], [21, 12], [9, 18], [14, 17], [2, 25], [20, 21], [9, 37], [16, 30], [3, 30], [14, 37]], 'o');
  trPut(g, [[13, 36], [20, 14]], 'S');
  MAPS.gibbertrack = trailMap(g, {
    id: 'gibbertrack', name: 'Gibber Track', music: 'desert', theme: 'dry', bg: 'dry', border: 'R',
    signs: { '13,36': 'GIBBER TRACK\nNorth: Gibber Springs\nSouth: Opal Ridge', '20,14': 'EAST: Salt Lake Track\nto Dry Lake' },
    items: [{ id: 'a', x: 2, y: 2, item: 'super', n: 1 }, { id: 'b', x: 22, y: 38, item: 'tonic', n: 2 }, { id: 'c', x: 9, y: 23, item: 'swift', n: 2 }, { id: 'd', x: 22, y: 2, item: 'balm', n: 1 }],
    npcs: trailTrainers('gt', [
      [8, 30, 'left', 2, 'Prospector', 'Mack', 'prospector', [['geckopal', 25], ['dustling', 25]], 'Mack: Gibber stones, as far as the eye can see. And not one opal among \'em! Battle?', 'Mack: Cleaned out.', 'Mack: Gibber is just the old rock of the plains, polished smooth by the wind. Pretty, if you ask me.'],
      [9, 22, 'up', 1, 'Hiker', 'Joan', 'hiker', [['chirrup', 25], ['didgelet', 25], ['hisslet', 26]], 'Joan: Hot enough for you? Let\'s battle in the shade. ...There isn\'t any shade.', 'Joan: Melted.', 'Joan: Carry twice the water you think you need out here. Then a bit more.'],
      [16, 11, 'right', 1, 'Drover', 'Tex', 'drover', [['emulet', 26], ['dinglet', 25]], 'Tex: Moving a mob through to the springs. You\'re in the way, partner!', 'Tex: Stampeded.', 'Tex: The springs past here have been running warm since before anyone can remember.'],
      [13, 6, 'down', 1, 'Gem Hunter', 'Opie', 'gemhunter', [['geckopal', 26], ['ochrelet', 25]], 'Opie: My Geckopal sniffs out opal. Your team smells like a challenge!', 'Opie: Not a single sparkle.', 'Opie: Some fellas in black beanies were hauling picks up this way. Not real miners, I reckon.']
    ]),
    triggers: [{ x: 17, y: 12, w: 2, h: 1, cond: () => !G.flags.gibberDig, run: () => gibberDig() }]
  });
  // the grunt is already on the track ahead, dragging the crate north
  standFor('gibbertrack', { id: 'gtDigger', x: 18, y: 9, dir: 'up', look: 'grunt', cond: () => !G.flags.gibberDig, talk: () => gibberDig() });
}

/* =========================================================
   SALT LAKE TRACK and DRY LAKE (east of Gibber Track)
   ========================================================= */
{
  const g = trGrid(36, 16, 'R');
  trBox(g, 1, 1, 34, 14, '.');
  trBox(g, 6, 3, 29, 12, '1');                                                     // the salt pan
  trBox(g, 2, 2, 5, 5, ','); trBox(g, 30, 10, 34, 14, ','); trBox(g, 2, 11, 5, 14, ','); trBox(g, 30, 1, 34, 4, ',');
  trBox(g, 12, 4, 14, 5, '~'); trBox(g, 21, 10, 23, 11, '~');                       // brine pools after the last rain
  trBox(g, 0, 7, 6, 8, '='); trBox(g, 29, 7, 35, 8, '=');
  trPut(g, [[3, 9], [31, 6], [8, 13], [26, 2], [17, 13]], 'o');
  trPut(g, [[3, 6]], 'S');
  MAPS.saltlake = trailMap(g, {
    id: 'saltlake', name: 'Salt Lake Track', music: 'desert', theme: 'dry', bg: 'dry', border: 'R',
    signs: { '3,6': 'SALT LAKE TRACK\nEast: Dry Lake\nWest: Gibber Track' },
    items: [{ id: 'a', x: 34, y: 1, item: 'super', n: 1 }, { id: 'b', x: 7, y: 13, item: 'swift', n: 2 }, { id: 'c', x: 18, y: 7, item: 'tea', n: 1 }],
    npcs: trailTrainers('sl', [
      [10, 9, 'left', 3, 'Birdwatcher', 'Kip', 'birder', [['faerguin', 26], ['swooplet', 25]], 'Kip: Pelicans fly hundreds of kilometres to get here after rain. Battle while we wait for them?', 'Kip: Flown the coop.', 'Kip: When this lake fills, the whole desert turns up for a drink. Once in ten years, if you\'re lucky.'],
      [18, 5, 'down', 3, 'Salt Miner', 'Ruth', 'miner', [['dustling', 26], ['mindle', 26]], 'Ruth: Hands off my salt! ...Oh, you only want a battle. Fair enough!', 'Ruth: Rubbed salt in the wound.', 'Ruth: See the little lights drifting over the lake at night? Don\'t follow them. Trust me.'],
      [26, 9, 'left', 3, 'Hiker', 'Bo', 'hiker2', [['mindle', 26], ['tinkit', 27], ['swooplet', 27]], 'Bo: Nearly made it to Dry Lake. Just one more battle for the road!', 'Bo: Dried out.', 'Bo: Nobody camps at Dry Lake. They say the ground out there breathes.']
    ])
  });
}
{
  const g = trGrid(26, 20, 'R');
  trBox(g, 1, 1, 24, 18, '.');
  trBox(g, 4, 3, 21, 16, '1');
  trBox(g, 0, 9, 4, 10, '=');
  trPut(g, [[13, 5], [16, 6], [17, 9], [16, 12], [13, 13], [10, 12], [9, 9], [10, 6]], 'o');   // a ring of red rocks
  trPut(g, [[13, 9]], '2');
  trPut(g, [[2, 2], [23, 3], [22, 17], [2, 16]], ',');
  const marker = () => say(G.flags.gsTheft
    ? 'An old stone marker, carved with a thorny lizard. There\'s a stone-sized hollow at its heart. The Dry Stone sat here, once.'
    : 'An old stone marker, carved with a thorny lizard. There\'s a stone-sized hollow at its heart, long empty.');
  MAPS.drylake = trailMap(g, {
    id: 'drylake', name: 'Dry Lake', music: 'desert', theme: 'dry', bg: 'dry', border: 'R',
    interact: { '13,9': marker },
    items: [{ id: 'a', x: 23, y: 1, item: 'super', n: 2 }],
    npcs: [{ id: 'kestrelDL', x: 8, y: 9, dir: 'right', look: 'kestrel', cond: () => G.flags.gsTheft, text: [
      'Kestrel: The marker\'s hollow has been empty for years. The rangers moved the Dry Stone to Gibber Springs long ago.',
      'Kestrel: Funny thing, though. The heat haze out here never quite settles. As if something big is breathing under it.'] }],
    triggers: [{ x: 6, y: 1, w: 1, h: 18, cond: () => !G.flags.dryGlimpse, run: () => dryGlimpse() }]
  });
  // the Dry is already crouched beside the marker in the haze when you walk out onto the lake (after the story the
  // Keeper waiting there is climax.js's, so this one stays away)
  standFor('drylake', { id: 'dryKeeper', x: 12, y: 9, dir: 'down', mon: 'arridune', still: true, cond: () => !G.flags.dryGlimpse && !postGame(), talk: () => dryGlimpse() });
}

/* =========================================================
   GIBBER SPRINGS: hot springs and the old ruins (our Solaceon)
   ========================================================= */
{
  const g = trGrid(28, 22, 'R');
  trBox(g, 1, 1, 26, 20, '.');
  trBox(g, 13, 0, 14, 21, '='); trBox(g, 2, 10, 25, 11, '=');
  trBox(g, 5, 8, 6, 9, '='); trBox(g, 21, 7, 21, 9, '=');
  trBox(g, 16, 12, 16, 19, '='); trBox(g, 16, 18, 22, 19, '=');
  trBox(g, 3, 14, 7, 17, '0'); trBox(g, 9, 15, 10, 17, '0');                       // the springs
  trPut(g, [[17, 14], [24, 14], [24, 17], [25, 19], [17, 12]], '2');
  trPut(g, [[24, 1], [2, 20], [10, 3], [25, 7], [11, 19]], 'o');
  trPut(g, [[1, 1], [26, 1], [1, 20], [26, 20]], ',');
  trPut(g, [[11, 12], [15, 17]], 'S');
  const springs = {};
  for (let y = 14; y <= 17; y++) for (let x = 3; x <= 10; x++) if (g[y][x] === '0' && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => g[y + b][x + a] !== '0')) springs[x + ',' + y] = () => say('Steam curls off the spring. The water is hot enough to soak tired legs, and it smells faintly of eggs.');
  MAPS.gibbersprings = trailMap(g, {
    id: 'gibbersprings', name: 'Gibber Springs', music: 'town', theme: 'dry', bg: 'dry', border: 'R',
    buildings: [
      { type: 'station', x: 3, y: 3, to: ['stationGS', 5, 7] },
      { type: 'house', x: 19, y: 3, roof: '#b85a3a', to: ['gshouse', 4, 5] },
      { type: 'ruin', x: 18, y: 14, to: ['gsruins', 7, 8] }
    ],
    signs: { '11,12': 'GIBBER SPRINGS\nHot water in the middle of the desert.', '15,17': 'THE OLD RUINS\nThe rangers keep watch over the stones here.' },
    interact: springs,
    npcs: [
      { id: 'gsRanger', x: 12, y: 1, dir: 'down', look: 'ranger', cond: () => !G.flags.gsTheft && !G.flags.badge4, text: ['Ranger: The tunnel through the Divide is shut while we check it for rockfalls.'] },
      { id: 'gsman', x: 8, y: 12, dir: 'down', look: 'man', wander: true, text: ['The springs bubble up from deep under the Great Divide. Hot as a cuppa, all year round.'] },
      { id: 'gsold', x: 2, y: 13, dir: 'right', look: 'oldlady', text: ['Pop your feet in the spring, love. Best thing in the world after a day on the gibber.'] },
      { id: 'gskid', x: 19, y: 9, dir: 'down', look: 'kid', wander: true, text: () => G.flags.gsTheft
        ? ['The grunts ran into the tunnel! The Champion said not to follow them. ...You\'re going to follow them, aren\'t you?']
        : ['The old ruins have pictures painted on the walls. Some of them are older than the Reach!'] }
    ],
    triggers: [
      { x: 12, y: 1, w: 4, h: 1, cond: () => !G.flags.gsTheft && !G.flags.badge4, run: () => gsBlock() },
      { x: 15, y: 18, w: 9, h: 2, cond: () => !G.flags.gsTheft, run: () => gsTheft() }
    ]
  });
  MAPS.stationGS = stationMap('gibbersprings', 5, 8, LATE_STOCK, { look: 'hiker', text: ['I came for the hot springs and stayed a whole month. Don\'t tell my boss.'] });
  MAPS.gshouse = houseMap('gibbersprings', 21, 7, { id: 'gsmae', look: 'oldlady', talk: giftTalk('giftGS',
    'Old Mae: You came across the gibber in this heat? Take some damper, love. Fresh this morning.', 'damper', 3,
    'Old Mae: The springs have run warm since before the rangers came. Something deep under the Divide keeps them hot.') });
  MAPS.gsruins = caveMap({
    name: 'Old Ruins', theme: 'out', bg: 'mine', music: 'legend', border: '^', caveRate: 0,
    rows: [
      '^^^^^^^^^^^^^^^^', '^33^33^3333^33^^', '^::::::::::::::^', '^::::::::::::::^', '^:4::::::::::4:^',
      '^::::::2:::::::^', '^:4::::::::::4:^', '^::::::::::::::^', '^^^^^^^::^^^^^^^', '^^^^^^^::^^^^^^^'
    ],
    warps: [{ x: 7, y: 9, to: 'gibbersprings', tx: 21, ty: 18, dir: 'down' }, { x: 8, y: 9, to: 'gibbersprings', tx: 21, ty: 18, dir: 'down' }],
    items: [{ id: 'a', x: 14, y: 7, item: 'charm', n: 3 }],
    interact: {
      '1,1': mural('A painted heron, made of storm cloud. Rain pours from its feathers, and the billabongs below it are full.'),
      '2,1': mural('A painted heron, made of storm cloud. Rain pours from its feathers, and the billabongs below it are full.'),
      '4,1': mural('A thorny lizard, crowned with wavy lines of heat. The plains around it are cracked and dry.'),
      '5,1': mural('A thorny lizard, crowned with wavy lines of heat. The plains around it are cracked and dry.'),
      '7,1': mural('In the middle, a great pouched lion lies asleep under a range of mountains. The three Keepers circle around it.'),
      '8,1': mural('In the middle, a great pouched lion lies asleep under a range of mountains. The three Keepers circle around it.'),
      '9,1': mural('Underneath, in the old rangers\' hand: "When the Three sing as one, the sleeper wakes."'),
      '10,1': mural('Underneath, in the old rangers\' hand: "When the Three sing as one, the sleeper wakes."'),
      '12,1': mural('A small possum crowned with a banksia cone, its pods bursting into flame. New shoots spring up from the ash.'),
      '13,1': mural('A small possum crowned with a banksia cone, its pods bursting into flame. New shoots spring up from the ash.'),
      '7,5': () => say(G.flags.gsTheft ? 'A stone plinth with a stone-sized hollow on top. It\'s empty. The Snare Gang took the Dry Stone.' : 'A stone plinth. A heavy stone the colour of red sand sits on top, warm to the touch.')
    }
  });
}

/* =========================================================
   THE GREAT DIVIDE, WEST TUNNEL (Gibber Springs > Monsoon Track)
   The way through drops down to B1 and climbs back up. A ranger's stake at the
   wall in the south hall lets you climb straight up with the Ranger's Rope.
   ========================================================= */
{
  const g = trGrid(26, 24, '^');
  trBox(g, 2, 13, 23, 21, ':'); trBox(g, 12, 21, 13, 23, ':'); g[23][12] = g[23][13] = 'e';
  trBox(g, 2, 2, 23, 9, ':'); trBox(g, 12, 0, 13, 2, ':'); g[0][12] = g[0][13] = 'e';
  trBox(g, 7, 15, 9, 17, '^'); trBox(g, 16, 16, 18, 19, '^'); trBox(g, 5, 4, 7, 6, '^');
  trPut(g, [[4, 19], [21, 14], [11, 15], [16, 3], [9, 8], [3, 9]], 'I');
  trPut(g, [[5, 1], [20, 11], [1, 17], [24, 5], [8, 22]], 'Y');
  g[15][4] = 'N'; g[6][21] = 'N';
  g[12][19] = '?';
  MAPS.divwest1 = caveMap({
    id: 'divwest1', name: 'Great Divide: West Tunnel', theme: 'out', bg: 'mine', rows: g.map(r => r.join('')),
    warps: [ladder(4, 15, 'divwest2', 3, 3), ladder(21, 6, 'divwest2', 20, 14)],
    ropes: { '19,12': [19, 9, 'up'] },
    items: [{ id: 'a', x: 22, y: 20, item: 'tonic', n: 2 }, { id: 'b', x: 2, y: 2, item: 'super', n: 1 }],
    npcs: caveTrainers('dw', [
      [20, 18, 'left', 4, 'Caver', 'Moss', 'miner', [['geckopal', 26], ['squirmlet', 26]], 'Moss: First time through the Divide? Mind your head, and mind my Wildlings!', 'Moss: Caved in.', 'Moss: There\'s a ranger\'s stake by the wall back there. With a rope, you could climb straight up and skip the whole lower floor.'],
      [15, 5, 'down', 3, 'Gem Hunter', 'Pip', 'gemhunter', [['geckopal', 27], ['flitlet', 27], ['ochrelet', 27]], 'Pip: Two grunts with a sack ran past here, swearing their heads off. Battle me while you catch your breath!', 'Pip: Out of the rough.', 'Pip: The Monsoon Track is just up ahead. Smell that? Rain!']
    ])
  });
  const h = trGrid(24, 18, '^');
  trBox(h, 1, 1, 9, 8, ':'); trBox(h, 4, 8, 6, 15, ':'); trBox(h, 4, 13, 20, 15, ':'); trBox(h, 17, 9, 22, 16, ':');
  trBox(h, 11, 2, 14, 5, ':'); trBox(h, 10, 2, 10, 5, '~');                        // a nook behind a narrow stream
  trBox(h, 5, 6, 7, 7, '^');
  trPut(h, [[8, 12], [15, 14], [20, 11], [2, 7]], 'I');
  trPut(h, [[3, 0], [12, 1], [23, 12], [10, 16]], 'Y');
  h[3][3] = 'U'; h[14][20] = 'U';
  MAPS.divwest2 = caveMap({
    id: 'divwest2', name: 'Great Divide: West Tunnel B1', theme: 'out', bg: 'mine', rows: h.map(r => r.join('')),
    warps: [ladder(3, 3, 'divwest1', 4, 15), ladder(20, 14, 'divwest1', 21, 6)],
    boulders: [[8, 4]], fill: [[10, 4]],
    items: [{ id: 'a', x: 13, y: 3, item: 'swift', n: 3 }, { id: 'b', x: 21, y: 10, item: 'tea', n: 1 }],
    npcs: caveTrainers('dw2', [
      [12, 14, 'left', 4, 'Hiker', 'Ned', 'hiker', [['redbit', 27], ['flitlet', 28]], 'Ned: Lost? Me too! Let\'s battle until one of us remembers the way.', 'Ned: Still lost.', 'Ned: Push that boulder into the stream, and you can reach the nook behind it. I tried. I\'m not strong enough.']
    ])
  });
}

/* =========================================================
   LYREBIRD RANGE: Canopy Gully > Fernvale
   ========================================================= */
{
  const g = trGrid(24, 36, 'T');
  trBox(g, 1, 1, 22, 34, '.');
  trBox(g, 7, 20, 15, 27, ','); trBox(g, 14, 29, 21, 33, ','); trBox(g, 1, 8, 8, 14, ','); trBox(g, 19, 8, 22, 15, ','); trBox(g, 2, 31, 8, 34, ',');
  trBox(g, 9, 9, 13, 14, 'T'); trBox(g, 19, 20, 22, 22, 'T'); trBox(g, 1, 1, 3, 4, 'T');
  trBox(g, 11, 30, 12, 35, '='); trBox(g, 4, 29, 12, 30, '='); trBox(g, 4, 17, 5, 30, '='); trBox(g, 4, 17, 18, 18, '=');
  trBox(g, 17, 5, 18, 18, '='); trBox(g, 11, 5, 18, 6, '='); trBox(g, 11, 0, 12, 6, '=');
  trBox(g, 1, 24, 22, 24, '~'); trBox(g, 4, 24, 5, 24, 'y');                        // a creek and its footbridge
  trPut(g, [[7, 3], [16, 26], [2, 19], [21, 3], [20, 30]], 'o');
  trPut(g, [[13, 33]], 'S');
  MAPS.lyrebird = trailMap(g, {
    id: 'lyrebird', name: 'Lyrebird Range', music: 'forest', theme: 'forest', bg: 'forest', border: 'T',
    signs: { '13,33': 'LYREBIRD RANGE\nNorth: Fernvale\nSouth: Canopy Gully' },
    items: [{ id: 'a', x: 5, y: 2, item: 'super', n: 1 }, { id: 'b', x: 21, y: 33, item: 'tonic', n: 2 }, { id: 'c', x: 21, y: 9, item: 'charm', n: 3 }],
    npcs: trailTrainers('lr', [
      [8, 16, 'down', 1, 'Birdwatcher', 'Fay', 'birder', [['fanlet', 32], ['pteroo', 32]], 'Fay: Shh! I\'m listening for lyrebirds. They can copy any sound in the bush! ...Battle?', 'Fay: Out-sung.', 'Fay: A lyrebird near here does a perfect chainsaw. And lately, a very grumpy man giving orders.'],
      [16, 10, 'right', 1, 'Bushwalker', 'Grub', 'hiker2', [['dropcub', 33], ['stumplet', 32]], 'Grub: Watch the treetops round here. Drop bears!', 'Grub: Dropped.', 'Grub: Dropcubs don\'t really drop on people. Mostly. Wear a hat anyway.'],
      [13, 4, 'down', 1, 'Botanist', 'Iris', 'botanist', [['gumshade', 33], ['glintle', 33]], 'Iris: The tree ferns on this range are older than the Reach\'s oldest town!', 'Iris: Pressed flat.', 'Iris: Past Fernvale, the old track climbs into the heart of the Divide. Hardly anyone goes up there any more.']
    ]),
    triggers: [{ x: 1, y: 19, w: 22, h: 2, cond: () => !G.flags.lyreMimic, run: () => lyreMimic() }]
  });
}

/* =========================================================
   THE GREAT DIVIDE, HEART (Fernvale > Elderwood)
   ========================================================= */
{
  const g = trGrid(26, 26, '^');
  trBox(g, 2, 16, 23, 23, ':'); trBox(g, 12, 23, 13, 25, ':'); g[25][12] = g[25][13] = 'e';
  trBox(g, 2, 2, 23, 12, ':'); trBox(g, 12, 0, 13, 2, ':'); g[0][12] = g[0][13] = 'e';
  trBox(g, 6, 18, 8, 20, '^'); trBox(g, 15, 17, 17, 21, '^'); trBox(g, 4, 5, 8, 8, '^'); trBox(g, 15, 4, 17, 9, '^'); trBox(g, 19, 7, 21, 9, '^');
  trPut(g, [[4, 22], [20, 17], [10, 21], [10, 4], [22, 3], [7, 11]], 'I');
  trPut(g, [[1, 7], [24, 19], [9, 13], [18, 14], [5, 24]], 'Y');
  g[21][21] = 'N'; g[10][3] = 'N';
  MAPS.divheart1 = caveMap({
    id: 'divheart1', name: 'Great Divide: Heart', theme: 'ice', bg: 'icecave', rows: g.map(r => r.join('')),
    warps: [ladder(21, 21, 'divheart2', 21, 3), ladder(3, 10, 'divheart2', 3, 16)],
    items: [{ id: 'a', x: 22, y: 17, item: 'super', n: 1 }, { id: 'b', x: 2, y: 3, item: 'balm', n: 2 }],
    npcs: caveTrainers('dh', [
      [10, 19, 'right', 4, 'Climber', 'Hamish', 'hiker', [['floelet', 34], ['tazzle', 35]], 'Hamish: Cold enough in here to freeze your billy solid. Warm up with a battle!', 'Hamish: Frozen out.', 'Hamish: The way up is down. Take the ladder in the corner and come back up on the far side.'],
      [18, 11, 'left', 4, 'Ranger', 'Bree', 'ranger', [['mindle', 35], ['kookit', 35]], 'Bree: Nobody comes up here unless they\'re bound for Elderwood. Let\'s see if you\'re ready!', 'Bree: You\'re ready.', 'Bree: Elderwood is just above us. The rangers\' Archive there is older than any road in the Reach.']
    ])
  });
  const h = trGrid(24, 20, '^');
  trBox(h, 15, 1, 22, 6, ':'); trBox(h, 15, 6, 17, 12, ':'); trBox(h, 5, 10, 17, 12, ':'); trBox(h, 1, 12, 8, 18, ':');
  trBox(h, 10, 2, 13, 4, ':'); trBox(h, 14, 2, 14, 4, '~');                        // a nook behind an icy stream
  trPut(h, [[19, 5], [8, 10], [3, 14], [6, 17]], 'I');
  trPut(h, [[16, 0], [23, 3], [9, 13], [0, 15]], 'Y');
  h[3][21] = 'U'; h[16][3] = 'U';
  MAPS.divheart2 = caveMap({
    id: 'divheart2', name: 'Great Divide: Heart B1', theme: 'ice', bg: 'icecave', rows: h.map(r => r.join('')),
    warps: [ladder(21, 3, 'divheart1', 21, 21), ladder(3, 16, 'divheart1', 3, 10)],
    boulders: [[16, 3]], fill: [[14, 3]],
    items: [{ id: 'a', x: 11, y: 3, item: 'super', n: 2 }, { id: 'b', x: 2, y: 17, item: 'tea', n: 2 }],
    npcs: caveTrainers('dh2', [
      [11, 11, 'right', 4, 'Caver', 'Ferg', 'miner', [['thylakit', 35], ['floelet', 35], ['tazzle', 36]], 'Ferg: Found old bones down here. A big cat with a pouch! ...Battle?', 'Ferg: Fossilised.', 'Ferg: A bloke in a black hat paid me a fortune for my best fossil. Said he was "doing research". Hmph.']
    ])
  });
}

/* =========================================================
   ELDERWOOD: a hidden town in the snow gums (our Celestic)
   ========================================================= */
{
  const g = trGrid(28, 24, 'T');
  trBox(g, 1, 1, 26, 22, '.');
  trBox(g, 13, 0, 14, 23, '='); trBox(g, 2, 11, 25, 12, '=');
  trBox(g, 4, 7, 5, 10, '='); trBox(g, 10, 7, 10, 10, '='); trBox(g, 20, 8, 20, 10, '=');
  trBox(g, 4, 15, 7, 18, 'T'); trBox(g, 18, 15, 23, 18, '~');
  trPut(g, [[1, 1], [26, 1], [1, 22], [26, 22], [25, 13], [2, 13]], 'T');
  trPut(g, [[24, 20], [16, 21], [10, 19]], ',');
  trPut(g, [[8, 15], [11, 13]], 'S');
  const pond = {};
  for (let y = 15; y <= 18; y++) for (let x = 18; x <= 23; x++) if (x === 18 || x === 23 || y === 15 || y === 18) pond[x + ',' + y] = () => say('The pond is frozen solid. Something small has drawn a wobbly line across the ice.');
  MAPS.elderwood = trailMap(g, {
    id: 'elderwood', name: 'Elderwood', music: 'town', theme: 'snow', bg: 'snow', border: 'T',
    buildings: [
      { type: 'station', x: 2, y: 2, to: ['stationEW', 5, 7] },
      { type: 'house', x: 8, y: 3, roof: '#5a7a8a', to: ['ewhouse', 4, 5] },
      { type: 'museum', x: 16, y: 2, to: ['ewarchive', 6, 8] }
    ],
    signs: { '8,15': 'THE ELDER TREE\nThe oldest snow gum in the Great Divide.', '11,13': 'ELDERWOOD\nHome of the rangers\' Archive.' },
    interact: pond,
    npcs: [
      ...trailTrainers('ewg', [
        [19, 8, 'right', 1, 'Snare Gang', 'Grunt', 'grunt', [['canebrute', 34], ['redfang', 35]], 'Grunt: Nobody gets into the Archive while the boss is reading!', 'Grunt: Shelved.', 'Grunt: The boss is in there with Admin Raven. Good luck. You\'ll need it.'],
        [21, 9, 'left', 1, 'Snare Gang', 'Grunt', 'grunt', [['hisslet', 35], ['canebrute', 35]], 'Grunt: Shh! This is a library. Battle quietly!', 'Grunt: Overdue.', 'Grunt: Old scrolls, old stones, old legends. The boss is mad for anything old.']
      ]).map(n => Object.assign(n, { cond: () => !G.flags.ewDone })),
      // the ranger keeping the escarpment road shut (see ewBlock)
      { id: 'ewGuard', x: 12, y: 1, dir: 'down', look: 'ranger', cond: () => !G.flags.ewDone && !G.flags.badge6,
        talk: () => ewBlock() },
      { id: 'ewman', x: 10, y: 13, dir: 'down', look: 'man', wander: true, text: ['Elderwood was a rangers\' camp before it was a town. Some of the huts are older than the Reach\'s cities.'] },
      { id: 'ewkid', x: 20, y: 13, dir: 'down', look: 'kid', wander: true, text: ['It snows here even when it\'s hot down in Fernvale. That\'s what being up high does!'] },
      { id: 'ewold', x: 3, y: 10, dir: 'right', look: 'old', text: () => G.flags.ewDone
        ? ['That man in the black hat read the Old Telling like it was a treasure map. I don\'t like it one bit.']
        : ['The Snare Gang! In Elderwood! In all my years, nobody has ever dared.'] }
    ],
    triggers: [
      { x: 1, y: 19, w: 26, h: 2, cond: () => !G.flags.ewAlarm && !G.flags.ewDone, run: () => ewAlarm() },
      { x: 12, y: 1, w: 4, h: 1, cond: () => !G.flags.ewDone && !G.flags.badge6, run: () => ewBlock() }
    ]
  });
  MAPS.stationEW = stationMap('elderwood', 4, 7, LATE_STOCK, { look: 'skier', text: ['I skied all the way here from the Snowy Mountains. Took me a month. Worth it!'] });
  MAPS.ewhouse = houseMap('elderwood', 10, 7, { id: 'ewrowan', look: 'man', talk: giftTalk('giftEW',
    'Rowan: A visitor! Here, have some billy tea. Keeps the cold out up here.', 'tea', 3,
    'Rowan: I carve snow gum. The wood is so twisted it never splits the same way twice.') });
  MAPS.ewarchive = {
    name: 'Rangers\' Archive', indoor: true, music: 'indoor', bg: 'indoor',
    rows: ['wwWwwwwwwwWww', 'BBB_BBBBB_BBB', '_____________', '_BB__rrr__BB_', '_BB__rDr__BB_', '_____rrr_____', 'p___________p', '_BB_______BB_', '_____________', '______M______'],
    warps: [{ x: 6, y: 9, to: 'elderwood', tx: 20, ty: 8, dir: 'down' }],
    signs: {},
    npcs: [
      { id: 'ewCrake', x: 6, y: 2, dir: 'up', look: 'boss', cond: () => !G.flags.ewDone, talk: () => ewArchive() },
      { id: 'ewRaven', x: 4, y: 5, dir: 'down', look: 'raven', cond: () => !G.flags.ewDone, talk: () => ewArchive() },
      { id: 'wren', x: 9, y: 2, dir: 'left', look: 'wren', talk: () => wrenTalk() }
    ],
    triggers: [{ x: 3, y: 6, w: 7, h: 3, cond: () => !G.flags.ewDone, run: () => ewArchive() }]
  };
}

/* =========================================================
   ESCARPMENT ROAD: Elderwood > Mangrove Boardwalk
   ========================================================= */
{
  const g = trGrid(24, 36, 'T');
  trBox(g, 1, 1, 22, 34, '.');
  trBox(g, 13, 23, 17, 28, ','); trBox(g, 1, 25, 8, 33, ','); trBox(g, 8, 12, 16, 18, ','); trBox(g, 15, 2, 22, 8, ','); trBox(g, 1, 2, 4, 7, ',');
  trBox(g, 1, 15, 4, 16, 'R'); trBox(g, 20, 13, 22, 15, 'R'); trBox(g, 8, 14, 19, 14, '~');
  trBox(g, 1, 24, 10, 24, 'L');                                                    // a scarp you can jump down
  trBox(g, 11, 30, 12, 35, '='); trBox(g, 11, 29, 19, 30, '='); trBox(g, 18, 20, 19, 30, '='); trBox(g, 5, 20, 19, 21, '=');
  trBox(g, 5, 10, 6, 21, '='); trBox(g, 5, 9, 12, 10, '='); trBox(g, 11, 0, 12, 10, '=');
  trPut(g, [[3, 11], [16, 11], [21, 25], [8, 3], [20, 33]], 'o');
  trPut(g, [[13, 33]], 'S');
  MAPS.escarpment = trailMap(g, {
    id: 'escarpment', name: 'Escarpment Road', music: 'route', theme: 'tropic', bg: 'grass', border: 'T',
    signs: { '13,33': 'ESCARPMENT ROAD\nNorth: Mangrove Boardwalk\nSouth: Elderwood' },
    items: [{ id: 'a', x: 2, y: 2, item: 'super', n: 1 }, { id: 'b', x: 22, y: 34, item: 'tonic', n: 2 }, { id: 'c', x: 21, y: 16, item: 'damper', n: 2 }],
    npcs: trailTrainers('es', [
      [7, 15, 'left', 1, 'Hiker', 'Moe', 'hiker', [['cassowlet', 35], ['coilet', 35]], 'Moe: All downhill from here! Great for the knees. Terrible for battles. Let\'s fix that!', 'Moe: Rolled downhill.', 'Moe: From up here you can see right across the mangroves to the sea.'],
      [17, 25, 'right', 1, 'Jillaroo', 'Tess', 'jillaroo', [['kookit', 35], ['fronglet', 35], ['glintle', 36]], 'Tess: The escarpment\'s steep, but my team is steeper!', 'Tess: Over the edge.', 'Tess: That scarp back there? You can hop down it, but you\'ll never climb back up.'],
      [9, 8, 'down', 1, 'Birdwatcher', 'Lark', 'birder', [['swanoir', 36], ['kookit', 35]], 'Lark: The cassowaries come up from the coast to feed here. Battle me while we wait!', 'Lark: Flushed.', 'Lark: Mangrove Hollow is just down the boardwalk. Watch out for crocs!']
    ])
  });
}

/* --- joining everything up ------------------------------------------------------ */
spliceChain('opal', 'route5', [
  { id: 'gibbertrack', a: { warp: [[11, 39], [12, 39]], arrive: [[11, 38], [12, 38]], dir: 'up' }, b: { warp: [[11, 0], [12, 0]], arrive: [[11, 1], [12, 1]], dir: 'down' } },
  { id: 'gibbersprings', a: { warp: [[13, 21], [14, 21]], arrive: [[13, 20], [14, 20]], dir: 'up' }, b: { warp: [[13, 0], [14, 0]], arrive: [[13, 1], [14, 1]], dir: 'down' } },
  { id: 'divwest1', a: { warp: [[12, 23], [13, 23]], arrive: [[12, 22], [13, 22]], dir: 'up' }, b: { warp: [[12, 0], [13, 0]], arrive: [[12, 1], [13, 1]], dir: 'down' } }
]);
joinEdges({ id: 'gibbertrack', warp: [[23, 15], [23, 16]], arrive: [[22, 15], [22, 16]], dir: 'left' },
  { id: 'saltlake', warp: [[0, 7], [0, 8]], arrive: [[1, 7], [1, 8]], dir: 'right' });
joinEdges({ id: 'saltlake', warp: [[35, 7], [35, 8]], arrive: [[34, 7], [34, 8]], dir: 'left' },
  { id: 'drylake', warp: [[0, 9], [0, 10]], arrive: [[1, 9], [1, 10]], dir: 'right' });
spliceChain('canopygully', 'fernvale', [
  { id: 'lyrebird', a: { warp: [[11, 35], [12, 35]], arrive: [[11, 34], [12, 34]], dir: 'up' }, b: { warp: [[11, 0], [12, 0]], arrive: [[11, 1], [12, 1]], dir: 'down' } }
]);
spliceChain('fernvale', 'route7', [
  { id: 'divheart1', a: { warp: [[12, 25], [13, 25]], arrive: [[12, 24], [13, 24]], dir: 'up' }, b: { warp: [[12, 0], [13, 0]], arrive: [[12, 1], [13, 1]], dir: 'down' } },
  { id: 'elderwood', a: { warp: [[13, 23], [14, 23]], arrive: [[13, 22], [14, 22]], dir: 'up' }, b: { warp: [[13, 0], [14, 0]], arrive: [[13, 1], [14, 1]], dir: 'down' } },
  { id: 'escarpment', a: { warp: [[11, 35], [12, 35]], arrive: [[11, 34], [12, 34]], dir: 'up' }, b: { warp: [[11, 0], [12, 0]], arrive: [[11, 1], [12, 1]], dir: 'down' } }
]);
// the wild Wildlings for these maps live in encounters.js; apply them now the maps exist
applyEncTables();

/* --- the region map ------------------------------------------------------------- */
REACH_TOWNS.gibbersprings = [114, 72];
REACH_TOWNS.elderwood = [156, 22];
{
  const swap = (a, b, list) => { const k = REACH_ROADS.findIndex(([x, y]) => x === a && y === b); if (k >= 0) REACH_ROADS.splice(k, 1, ...list); };
  swap('opal', 'jacaranda', [['opal', 'gibbersprings'], ['gibbersprings', 'jacaranda']]);
  swap('fernvale', 'mangrove', [['fernvale', 'elderwood'], ['elderwood', 'mangrove']]);
  const mt = REACH_PLACES.find(p => p.name === 'Monsoon Track');
  if (mt) mt.r = ['gibbersprings', 'jacaranda'];
  const mb = REACH_PLACES.find(p => p.name === 'Mangrove Boardwalk');
  if (mb) mb.r = ['elderwood', 'mangrove'];
}
for (const [after, places, roads] of [
  ['Opal Ridge', [
    { r: ['opal', 'gibbersprings'], name: 'Gibber Track', maps: ['gibbertrack'], blurb: 'A stony track across the gibber plains toward the Great Divide.' },
    { at: [124, 80], name: 'Salt Lake Track', maps: ['saltlake'], blurb: 'A white salt pan where Min Min lights drift at night.' },
    { at: [134, 84], name: 'Dry Lake', maps: ['drylake'], blurb: 'An old stone marker in the heat haze. The ground here seems to breathe.' },
    { t: 'gibbersprings', name: 'Gibber Springs', maps: ['stationGS', 'gshouse', 'gsruins'], blurb: 'Hot springs, and old ruins with a painted mural.' },
    { at: [121, 68], name: 'Great Divide: West Tunnel', maps: ['divwest1', 'divwest2'], blurb: 'An old tunnel through the mountains to the Monsoon Track.' }
  ], [[[109, 77], [124, 80]], [[124, 80], [134, 84]]]],
  ['Rainforest Walk', [
    { at: [134, 38], name: 'Lyrebird Range', maps: ['lyrebird'], blurb: 'Tree ferns, and a lyrebird that copies everything it hears.' }
  ], []],
  ['Fernvale', [
    { r: ['fernvale', 'elderwood'], name: 'Great Divide: Heart', maps: ['divheart1', 'divheart2'], blurb: 'Icy caves in the heart of the mountains.' },
    { t: 'elderwood', name: 'Elderwood', maps: ['stationEW', 'ewhouse', 'ewarchive'], blurb: 'A hidden town in the snow gums, home of the rangers\' Archive.' },
    { at: [172, 29], name: 'Escarpment Road', maps: ['escarpment'], blurb: 'The road down from the Divide to the mangrove coast.' }
  ], []]
]) {
  const i = REACH_PLACES.findIndex(p => p.name === after);
  REACH_PLACES.splice(i < 0 ? REACH_PLACES.length : i + 1, 0, ...places);
  REACH_ROADS.push(...roads);
}

