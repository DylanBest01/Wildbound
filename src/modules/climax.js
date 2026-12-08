'use strict';
/* =========================================================
   THE CLIMAX: the Platinum-style expansion, phase D (v83)
   The late game, Lodges 7 and 8. All hand-built:
     Burnt Country     Obsidian Pass > Cinder Plains (Lv. 39-42); a ranger's stake climbs a
                       ridge to the track east to Ashen Heart
     Ashen Heart       the Burn Keeper's site: a warm crater and the Burn Stone
     Shell Beach       Clifftop Way > Gannet Point (Lv. 43-46)
     Gannet Point      a lighthouse fishing village with a jetty (our Canalave)
     Lighthouse Road   Gannet Point > Harbour Heights (Lv. 44-47)
     Alpine Way        Harbour Heights > Snowy Mountains (Lv. 45-48), with a spur west to
                       the Peak Climb
     Peak Climb        three floors up the Great Divide (Lv. 46-49): a boulder, a rope stake
     Divide Peak       the roof of the Reach (our Spear Pillar)
   Story: after the seventh badge the Snare Gang raid all three Keeper sites at once. You
   race to Ashen Heart while Jarrah takes Billabong Lagoon and Kestrel Dry Lake, and all
   three Keepers are taken. At Gannet Point they're shipped to Harbour Heights, and from
   the docks they go up the Alpine Way. Rocco shuts the Iron Lodge to guard the peak.
   On Divide Peak Crake chains the Three together (the Snare Chain) to wake the sleeper;
   you beat Admin Raven and Crake, the Three are freed, and Crake flees for Ancient Gorge.
   Then Rocco opens the Lodge, and the eighth badge makes you a Grand Ranger.
   Old saves: every new gate also opens on flags a finished save already has (crakeFinal,
   badge8), so nobody is shut out.
   New tile: 5 burnt tree with green shoots.   New building: lighthouse.
   ========================================================= */

/* --- the burnt tree tile and the lighthouse ----------------------------------- */
Object.assign(TILE, { '5': {} });
Object.assign(TOWN2_DRAW, {
  // a fire-blackened gum, already sprouting new leaves straight out of its trunk
  '5': ['.', R => {
    R(3, 13, 10, 2, 'rgba(0,0,0,0.25)');
    R(6, 1, 4, 13, '#2a2420'); R(6, 1, 1, 13, '#4a3e36'); R(9, 3, 1, 11, '#1a1614');
    R(2, 4, 4, 1, '#2a2420'); R(10, 6, 4, 1, '#2a2420'); R(2, 2, 1, 2, '#2a2420'); R(13, 4, 1, 2, '#2a2420');
    for (const [x, y] of [[5, 5], [10, 8], [4, 10], [10, 12], [7, 2], [1, 3], [13, 5]]) { R(x, y, 2, 2, '#4aa040'); R(x, y, 1, 1, '#8ad070'); }
  }]
});
Object.assign(BUILDINGS, { lighthouse: { w: 3, h: 7, doors: [] } });
// Gannet Light: a white tower with red bands, a railing and a glowing lamp room
TOWN2_BUILD.lighthouse = (R) => {
  R(4, 104, 40, 8, 'rgba(0,0,0,0.25)');
  R(10, 30, 28, 78, '#f2efe8'); R(10, 30, 4, 78, '#ffffff'); R(32, 30, 6, 78, '#cfcac0');
  for (const y of [46, 76]) { R(10, y, 28, 10, '#c83a3a'); R(32, y, 6, 10, '#a02a2a'); }
  R(20, 62, 8, 8, '#5a7a9a'); R(20, 62, 8, 1, '#3a3a44'); R(20, 92, 8, 8, '#5a7a9a'); R(20, 92, 8, 1, '#3a3a44');
  R(6, 26, 36, 4, '#3a3a44'); R(6, 20, 36, 1, '#3a3a44'); for (let x = 6; x < 42; x += 5) R(x, 20, 1, 6, '#3a3a44');
  R(14, 10, 20, 16, '#fff2a0'); R(14, 10, 20, 2, '#3a3a44'); R(23, 10, 2, 16, '#3a3a44'); R(17, 14, 4, 7, '#ffffff');
  R(12, 4, 24, 6, '#c83a3a'); R(16, 1, 16, 3, '#a02a2a'); R(23, 0, 2, 1, '#3a3a44');
};

/* --- trainers ------------------------------------------------------------------ */
TRAINERS.ahGrunt1 = { cls: 'Snare Gang', name: 'Grunt', look: 'grunt', money: 90, team: [['canebrute', 41], ['millstorm', 42]], win: 'Grunt: Ow! Hot, hot, HOT!' };
TRAINERS.ahGrunt2 = { cls: 'Snare Gang', name: 'Grunt', look: 'grunt', money: 90, team: [['fiercoil', 42], ['thornmoloch', 42]], win: 'Grunt: Burnt to a crisp.' };
TRAINERS.shrike2 = { cls: 'Snare Admin', name: 'Shrike', look: 'shrike', money: 150, items: ['super', 'super'],
  team: [['redfang', 43], ['canebrute', 43], ['devilash', 44], ['gibberfang', 45]], win: 'Shrike: Beaten by a junior ranger. Again.' };
TRAINERS.gpGrunt = { cls: 'Snare Gang', name: 'Grunt', look: 'grunt', money: 96, team: [['octavenom', 44], ['canebrute', 44], ['gibberfang', 45]], win: 'Grunt: Man overboard!' };
TRAINERS.raven3 = { cls: 'Snare Admin', name: 'Raven', look: 'raven', money: 170, items: ['super', 'super'],
  team: [['millstorm', 46], ['octavenom', 46], ['gibberfang', 47], ['nightgnash', 48]], win: 'Raven: Three times. Maybe you really are the real thing.' };

/* --- gates ----------------------------------------------------------------------- */
// the Alpine Way opens once the Keepers have been taken up it (or on any save past the climax)
const alpineOpen = () => !!(G.flags.crakeFinal || G.flags.badge8 || (G.flags.evDocks && G.flags.raidAsh));
// while the raid is on, the Coastline Highway waits until Ashen Heart has been checked
const raidOn = () => !!(G.flags.raidCall && !G.flags.raidAsh && !G.flags.crakeFinal);

/* --- the raid --------------------------------------------------------------------- */
async function raidCall() {
  G.flags.raidCall = true;
  await wait(20); sfx('radio'); await wait(40);
  await say('Bzzt... Your Field Radio crackles to life!');
  await say('Banksia: {P}! Are you there? It\'s happening. The Snare Gang have hit all three Keeper sites at once!');
  await say('Banksia: Jarrah is racing to Billabong Lagoon, and Kestrel has flown out to Dry Lake.');
  await say('Banksia: You\'re closest to Ashen Heart. Go back to Burnt Country, just south of Cinder Plains, and climb the ranger\'s stake. Hurry!');
}
// saves that already have the seventh badge get the call the next time they arrive somewhere
async function raidCheck() { if (G.flags.badge7 && !G.flags.raidCall && !G.flags.crakeFinal && !G.flags.badge8) await raidCall(); }

async function ashGlimpse() {
  G.flags.ashGlimpse = true;
  await say('Heat shimmers off the crater floor. Ash drifts down like grey snow.');
  Sound.play('legend');
  const k = World.ent('burnKeeper') || World.addEnt({ id: 'burnKeeper', x: 9, y: 6, mon: 'ashbloom', still: true });
  await wait(30);
  await say('Beside the old plinth sits a small possum, no bigger than a cat, wearing a crown like a banksia cone.');
  cry('ashbloom'); Game.shake = 4;
  await say('The cone on its head crackles open, and little flames tumble out of the pods like seeds.');
  await say('Where the sparks land, green shoots push up through the ash. It looks at you once... and is gone in a puff of smoke.');
  await vanish(k.id);
  Sound.play(MAPS[World.id].music);
}
// the cast of a scene that's already there when you arrive, as map npcs: staged() takes one where it stands, or
// adds it now if it isn't on the map (a save that got the scene's flags after the map loaded)
function staged(cast, id) { return World.ent(id) || World.addEnt(Object.assign({}, cast.find(n => n.id === id))); }
const ASHEN_RAID = [
  { id: 'ahCage', x: 9, y: 6, mon: 'ashbloom', still: true, caged: true, text: ['The cage is too hot to touch. The little possum inside glares at you through the bars.'] },
  { id: 'ahShrike', x: 9, y: 8, dir: 'up', look: 'shrike' },
  { id: 'ahG1', x: 6, y: 7, dir: 'left', look: 'grunt' },
  { id: 'ahG2', x: 6, y: 9, dir: 'left', look: 'grunt' }
];
const GANNET_DOCK = [
  { id: 'gpCageW', x: 9, y: 16, mon: 'monsoona', still: true, caged: true, text: ['Rain drips steadily from the bars of this cage.'] },
  { id: 'gpCageD', x: 10, y: 16, mon: 'arridune', still: true, caged: true, text: ['The air above this cage shimmers with heat.'] },
  { id: 'gpCageB', x: 10, y: 15, mon: 'ashbloom', still: true, caged: true, text: ['This cage smoulders. Little sparks hop out between the bars.'] },
  { id: 'gpG', x: 9, y: 12, dir: 'up', look: 'grunt' }
];
const PEAK_CAST = [
  { id: 'pkW', x: 8, y: 4, mon: 'monsoona', still: true, caged: true },
  { id: 'pkB', x: 11, y: 3, mon: 'ashbloom', still: true, caged: true },
  { id: 'pkD', x: 14, y: 4, mon: 'arridune', still: true, caged: true },
  { id: 'crakeP', x: 11, y: 5, dir: 'up', look: 'boss' },
  { id: 'ravenP', x: 11, y: 7, dir: 'down', look: 'raven' }
];
async function ashRaid() {
  const p = World.player;
  await say('Shouts ring around the crater! Snare Gang grunts are heaving a glowing cage onto a stretcher.');
  Sound.play('boss');
  // they're already at work in the crater as you climb in (see ASHEN_RAID below)
  const s = staged(ASHEN_RAID, 'ahShrike'), a = staged(ASHEN_RAID, 'ahG1'), b = staged(ASHEN_RAID, 'ahG2');
  staged(ASHEN_RAID, 'ahCage');
  cry('ashbloom'); await wait(20);
  await say('Inside the cage, a little possum with a banksia-cone crown throws itself at the bars in a shower of sparks.');
  await emote(a); await approach(a);
  await say('Grunt: The ranger brat! Hold the cage, I\'ll cool this one off!');
  if (!await beatBattle('ahGrunt1', ['ahCage', 'ahShrike', 'ahG1', 'ahG2'])) return;
  await vanish('ahG1');
  await emote(b); await approach(b);
  await say('Grunt: You won\'t get past me! ...Probably!');
  if (!await beatBattle('ahGrunt2', ['ahCage', 'ahShrike', 'ahG2'])) return;
  await vanish('ahG2');
  faceTo(s, p); await emote(s); await approach(s);
  await say('Shrike: Well, well. The kid who wrecked my hideout in Jacaranda City.');
  await say('Shrike: You\'re too late. The boss has two Keepers already, and this little firebrand makes three.');
  if (!await beatBattle('shrike2', ['ahCage', 'ahShrike'])) return;
  G.trainers.shrike2 = true;
  await say('Shrike: ...Doesn\'t matter. Listen.');
  sfx('run'); Game.shake = 16; await wait(30);
  await say('A Snare Gang helicopter thunders over the crater rim! A hook drops, snatches up the cage and swings it away into the smoke.');
  World.removeEnt('ahCage'); Game.shake = 8; await wait(30);
  await say('Shrike: Off to the coast it goes, with the other two. Next time you see the Three, they\'ll be singing for the boss.');
  await vanish('ahShrike');
  Sound.play(MAPS[World.id].music);
  sfx('radio'); await wait(40);
  await say('Bzzt... Your Field Radio crackles to life!');
  await say('Jarrah: {P}! I got to Billabong Lagoon, but I was too late. They netted something huge and blue right out of the water!');
  await say('Kestrel: Same story at Dry Lake. A thorny, sand-coloured Keeper, chained up and thrown on a truck. Every truck went east, to the coast.');
  await say('Kestrel: They took the Burn too? Then Crake has all three. Meet us at Gannet Point, past Clifftop Way. That\'s where the trucks were heading.');
  G.flags.raidAsh = true;
}

/* --- Gannet Point: the Keepers shipped out ---------------------------------------- */
async function gannetDock() {
  await say('Down at the jetty, Snare Gang grunts are heaving three big cages onto a boat.');
  for (const id of ['gpCageW', 'gpCageD', 'gpCageB']) staged(GANNET_DOCK, id);
  const g = staged(GANNET_DOCK, 'gpG');
  cry('monsoona'); await wait(16); cry('arridune'); await wait(16); cry('ashbloom'); await wait(20);
  await say('One cage drips with rain. One shimmers with heat. One smoulders. All three Keepers!');
  await emote(g); await approach(g);
  await say('Grunt: Hey! Nobody comes near the cargo! Cast off, cast off!');
  if (!await beatBattle('gpGrunt', ['gpCageW', 'gpCageD', 'gpCageB', 'gpG'])) return;
  await say('Grunt: Too late, kid! Next stop, Harbour Heights!');
  sfx('run'); await vanish('gpG', 'gpCageW', 'gpCageD', 'gpCageB');
  await say('The boat roars away from the jetty and swings south, towards Harbour Heights.');
  const j = spawnNear('gpJarrah', { look: 'rival' }, [[0, -2], [1, -2], [-1, -2], [2, 0]]);
  const k = spawnNear('gpKestrel', { look: 'kestrel' }, [[2, -1], [1, -1], [-2, 0], [0, 1]]);
  await approach(j);
  await say('Jarrah: {P}! Was that them? Argh! We missed them by a minute!');
  faceTo(World.player, k);
  await say('Kestrel: Easy, Jarrah. At least we know where they\'re going now.');
  await say('Kestrel: Remember the Old Telling? "When the Three sing as one, the sleeper wakes." Crake needs all three Keepers together, somewhere high.');
  await say('Kestrel: The highest place in the Reach is Divide Peak, at the top of the Alpine Way, west of Harbour Heights.');
  await say('Kestrel: Rocco has shut the Iron Lodge and taken the Harbour rangers up the Alpine Way to guard the peak. I\'ll fly ahead and help.');
  faceTo(World.player, j);
  await say('Jarrah: And I\'m going to train like mad all the way there. See you at the top, {P}!');
  await vanish('gpJarrah', 'gpKestrel');
  G.flags.gannetDock = true;
}
async function lhRanger() {
  const r = spawnNear('lhR', { look: 'ranger' }, [[0, -3], [1, -3], [-1, -3], [2, 0], [-2, 0]]);
  await emote(r); await approach(r);
  await say('Ranger: {P}? Rocco said you\'d be coming this way. The Gang\'s boat came into Harbour Heights an hour ago.');
  await say('Ranger: They loaded three glowing cages onto a truck and roared off up the Alpine Way. Rocco went after them with every ranger in town.');
  await say('Ranger: The rest of their crew is still down on the wharf. Clear them out, then go after Rocco. Take these for the climb.');
  await gift('super', 3, '{P} received 3 Super Tonics!');
  await vanish('lhR');
  G.flags.lhRanger = true;
}

/* --- Divide Peak ------------------------------------------------------------------ */
async function peakRocco() {
  G.flags.peakRocco = true;
  // Rocco is already squaring off with a grunt beside the path when you come up onto the peak
  const r = World.ent('roccoPk') || World.addEnt({ id: 'roccoPk', x: 7, y: 15, dir: 'right', look: 'rocco' });
  if (!World.ent('pkGrunt')) World.addEnt({ id: 'pkGrunt', x: 8, y: 15, dir: 'left', look: 'grunt' });
  await say('Rocco: Hyah! Is that all you\'ve got?!');
  sfx('hit'); Game.shake = 8; await wait(20);
  await say('The grunt goes sprawling into the snow, then scrambles off down the mountain.');
  await vanish('pkGrunt');
  faceTo(r, World.player); await emote(r); await approach(r);
  await say('Rocco: Ha! The famous junior ranger! Kestrel said you\'d come. I\'m Rocco, Leader of the Iron Lodge.');
  await say('Rocco: Sorry about the shut Lodge. Can\'t hand out badges while some crook is chaining up the seasons, eh?');
  await say('Rocco: Crake\'s up top with the cages, and his Admin is guarding him. I\'ll stop any more grunts getting up here. Go!');
}
async function peakClimax() {
  const p = World.player;
  Sound.play('boss');
  // Crake, the cages and Raven are already in the ring of stones as you climb up the path
  for (const id of ['pkW', 'pkB', 'pkD']) staged(PEAK_CAST, id);
  const c = staged(PEAK_CAST, 'crakeP');
  const cast = ['pkW', 'pkB', 'pkD', 'crakeP'];
  await wait(20);
  await say('Three cages stand in the ring of old stones at the top of the mountain. Crake stands in the middle with his arms raised.');
  if (!G.trainers.raven3) {
    const r = staged(PEAK_CAST, 'ravenP');
    await emote(r); await approach(r);
    await say('Raven: You again. Three times now. You\'re like a bad smell.');
    await say('Raven: The boss is about to make history, and nobody interrupts him. Least of all you.');
    if (!await beatBattle('raven3', ['ravenP'].concat(cast))) return;
    G.trainers.raven3 = true;
    await say('Raven: ...Fine. Go on, then. It\'s already started.');
    await vanish('ravenP');
  }
  await say('Crake: Listen, ranger. Can you hear them?');
  cry('monsoona'); await wait(24); cry('arridune'); await wait(24); cry('ashbloom'); await wait(24);
  await say('Crake: The Wet. The Dry. The Burn. Each one answers to its stone, and every stone answers to ME.');
  sfx('super'); Game.shake = 20; await wait(30);
  await say('Chains of light snap tight between the three cages and twist together into one blazing chain. The Snare Chain!');
  await say('The Keepers cry out as one. Rain lashes the peak, then a hot dry wind, then a storm of sparks. The seasons are tumbling over each other!');
  cry('thylarion'); Game.shake = 40; await wait(50);
  await say('Far away, past the Red Centre, something huge answers with a roar that shakes the snow off the stones.');
  await say('Crake: THERE! The sleeper stirs! One more verse, and the Thylarion wakes. And it wakes for ME!');
  const j = spawnNear('pkJarrah', { look: 'rival', dir: 'up' }, [[-1, 1], [1, 1], [-2, 0], [2, 0]]);
  const k = spawnNear('pkKestrel', { look: 'kestrel', dir: 'up' }, [[1, 1], [2, 0], [-1, 1], [-2, 0]]);
  cast.push('pkJarrah', 'pkKestrel');
  await World.arrivals();   // they come running up the path; Jarrah speaks once they're here
  await say('Jarrah: {P}! We made it! Kestrel\'s Aquilarch flew me up the last bit!');
  await say('Kestrel: Look at the Keepers. That chain is tearing the seasons apart: snow on the beaches, floods in the desert...');
  await say('Kestrel: Jarrah and I will work on the cages. Crake is yours. Go!');
  faceTo(c, p); await emote(c); await approach(c);
  await say('Crake: The Champion, the kid from Wattle Creek, and YOU. Again.');
  await say('Crake: Ironbark Woods. Coral Cove. Opal Ridge. Elderwood. Every time I reach for the legend, there you are!');
  await say('Crake: Not today. Today the Reach gets a new master. Come on, then, ranger!');
  if (!await beatBattle('crake2', cast)) return;
  G.flags.crakeFinal = true; G.trainers.crake2 = true;
  await say('Crake: No... NO! The chain! It\'s slipping!');
  await say('Kestrel and Jarrah heave the cage doors open, one after another!');
  for (const id of ['pkW', 'pkD', 'pkB']) { const k = World.ent(id); if (k) k.caged = false; }
  Game.shake = 16; sfx('super'); await wait(20);
  await say('The Snare Chain bursts into a thousand sparks and blows away on the wind.');
  cry('monsoona'); await wait(20); World.removeEnt('pkW');
  await say('Monsoona spreads its storm-cloud plumes and rises into the sky, trailing soft rain back towards Billabong Lagoon.');
  cry('arridune'); await wait(20); World.removeEnt('pkD');
  await say('Arridune shakes the snow off its armour and melts into a shimmer of heat, heading west for Dry Lake.');
  cry('ashbloom'); await wait(20); World.removeEnt('pkB');
  await say('Ashbloom bursts into a little ball of flame and streaks away south, home to Ashen Heart.');
  faceTo(c, p);
  await say('Crake: You fools! Didn\'t you hear it? The sleeper HEARD me. It\'s waking, out past the Red Centre.');
  await say('Crake: I don\'t need the Three any more. I know where its den is now. I\'ll go to Ancient Gorge and wake it myself!');
  Game.shake = 10; sfx('run');
  await vanish('crakeP');
  await say('Crake threw a smoke bomb and vanished down the far side of the mountain!');
  Sound.play(MAPS[World.id].music);
  // Rocco comes running up from where he was holding the path
  const r = World.ent('roccoPk') || spawnNear('pkRocco', { look: 'rocco' }, [[0, 2], [1, 2], [-1, 2], [2, 1], [-2, 1]]);
  if (Math.abs(r.x - p.x) + Math.abs(r.y - p.y) > 3) await walkTo(r, p.x, p.y + 2, 2, true);
  await approach(r);
  await say('Rocco: He got away? Blast it. My rangers were watching the climb, not the cliffs.');
  await say('Rocco: Still. I\'ve never seen anything braver than what you just did, kid.');
  faceTo(p, k);
  await say('Kestrel: The Three have gone home, and the seasons will settle now. You did that, {P}.');
  await say('Kestrel: Crake is making for the Red Centre. Only Grand Rangers may take the north road out of Harbour Heights, so...');
  faceTo(p, r);
  await say(G.flags.badge8 ? 'Rocco: So it\'s a good thing you\'ve already got my badge, eh, Grand Ranger? The north road is yours.'
    : 'Rocco: So you\'d better come and win your eighth badge! I\'m heading down to open the Iron Lodge. Don\'t keep me waiting!');
  faceTo(p, j);
  await say('Jarrah: We did it, {P}! ...Okay, YOU did it. But I helped!');
  await vanish(r.id, 'pkKestrel', 'pkJarrah');
  await say('The wind drops. Far below, the clouds over the Reach begin to clear.');
  // an old save that already had eight badges gets the Grand Ranger call now instead
  if (G.flags.badge8) await finalShowdown();
}

/* =========================================================
   BURNT COUNTRY (Obsidian Pass > Cinder Plains) and ASHEN HEART
   Last summer's fire swept through here, and the grass and grass trees are already
   back. A ranger's stake climbs the ridge; the track along the top runs east.
   ========================================================= */
{
  const g = trGrid(24, 40, 'R');
  trBox(g, 1, 1, 22, 38, '}');
  trBox(g, 2, 33, 8, 38, ','); trBox(g, 15, 29, 21, 37, ','); trBox(g, 1, 13, 6, 19, ','); trBox(g, 7, 3, 10, 8, ','); trBox(g, 16, 15, 21, 18, ',');
  trBox(g, 14, 11, 14, 21, 'R'); trBox(g, 14, 11, 22, 11, 'R'); trBox(g, 15, 20, 22, 21, 'R');     // the ridge
  g[20][18] = '?'; g[21][18] = '?';                                                                // the ranger's stake
  trBox(g, 15, 14, 23, 15, '=');                                                                   // the track east to Ashen Heart
  trBox(g, 11, 33, 12, 39, '='); trBox(g, 5, 32, 12, 33, '='); trBox(g, 5, 24, 6, 33, '='); trBox(g, 5, 23, 12, 24, '='); trBox(g, 11, 0, 12, 24, '=');
  trPut(g, [[3, 27], [8, 28], [16, 25], [20, 26], [3, 10], [9, 15], [17, 8], [20, 5], [4, 3], [21, 33], [8, 20], [2, 22], [18, 12], [21, 17]], '5');
  trPut(g, [[13, 37], [20, 22]], 'S');
  MAPS.burntcountry = trailMap(g, {
    id: 'burntcountry', name: 'Burnt Country', music: 'desert', theme: 'ash', bg: 'dry', border: 'R',
    signs: { '13,37': 'BURNT COUNTRY\nNorth: Cinder Plains\nSouth: Obsidian Pass', '20,22': 'RANGER\'S STAKE\nUp the ridge to Ashen Heart. Fire crews only!' },
    ropes: { '18,21': [18, 19, 'up'], '18,20': [18, 22, 'down'] },
    items: [{ id: 'a', x: 1, y: 1, item: 'super', n: 1 }, { id: 'b', x: 22, y: 38, item: 'balm', n: 2 }, { id: 'c', x: 21, y: 12, item: 'charm', n: 2 }, { id: 'd', x: 1, y: 22, item: 'swift', n: 2 }],
    npcs: [
      ...trailTrainers('bc', [
        [9, 35, 'left', 3, 'Fire Ranger', 'Kerry', 'chaser', [['billyblaze', 40], ['torchgrass', 40]], 'Kerry: This whole hillside burnt last summer. Look how fast it\'s coming back! Battle?', 'Kerry: Burnt out.', 'Kerry: Grass trees flower straight after a fire. Give it a month and this slope will be gold.'],
        [4, 26, 'right', 3, 'Bushwalker', 'Rhys', 'hiker2', [['thornphasm', 40], ['dronewood', 41]], 'Rhys: Mind the ash, it gets into everything. Even battles!', 'Rhys: Smoked.', 'Rhys: Termites hollow out the old trees. After a fire, the wind makes them hum like didgeridoos.'],
        [17, 28, 'left', 3, 'Botanist', 'Hazel', 'botanist', [['glacimanita', 41], ['torchgrass', 42]], 'Hazel: Some seeds only open in a fire. Isn\'t that wonderful? Let\'s battle!', 'Hazel: Gone to seed.', 'Hazel: Banksia cones crack open in the heat. The old rangers said a Keeper of fire looks after that.'],
        [8, 6, 'down', 4, 'Snare Gang', 'Grunt', 'grunt', [['canebrute', 40], ['fiercoil', 41]], 'Grunt: The boss wants to know where that ranger\'s stake goes. Scram!', 'Grunt: Scorched.', 'Grunt: There\'s an old crater up the ridge. Something lives up there that the boss wants very, very badly.']
      ]),
      { id: 'bcRanger', x: 15, y: 23, dir: 'right', look: 'ranger', text: () => G.flags.raidAsh
        ? ['Fire Ranger: A helicopter came over the ridge with a cage swinging under it. I\'ve never felt so useless.']
        : ['Fire Ranger: That stake climbs the ridge to Ashen Heart, an old crater. The rangers keep the Burn Stone up there.', 'Fire Ranger: You\'ll need a ranger\'s rope to get up. Folk say something small and fiery lives in the ash.'] }
    ]
  });
}
{
  const g = trGrid(20, 16, '^');
  trBox(g, 6, 1, 12, 1, ':'); trBox(g, 4, 2, 15, 2, ':'); trBox(g, 3, 3, 16, 3, ':'); trBox(g, 2, 4, 17, 5, ':'); trBox(g, 1, 6, 18, 9, ':');
  trBox(g, 2, 10, 17, 11, ':'); trBox(g, 3, 12, 16, 12, ':'); trBox(g, 4, 13, 15, 13, ':'); trBox(g, 6, 14, 12, 14, ':');
  g[7][0] = g[8][0] = 'e';
  trBox(g, 7, 3, 8, 4, '%'); g[5][7] = '%'; trBox(g, 13, 4, 14, 5, '%'); trBox(g, 4, 10, 5, 11, '%'); trBox(g, 14, 10, 15, 11, '%');   // pools of lava
  g[7][10] = 'Y';                                                                                  // the plinth of the Burn Stone
  trPut(g, [[16, 8], [5, 13], [13, 2]], 'I');
  MAPS.ashenheart = caveMap({
    id: 'ashenheart', name: 'Ashen Heart', theme: 'lava', bg: 'lava', music: 'legend', caveRate: 0, rows: g.map(r => r.join('')),
    interact: { '10,7': () => say(G.flags.raidAsh ? 'The basalt plinth is bare, but still warm. The Snare Gang took the Burn Stone.' : 'A black stone sits on a basalt plinth, glowing like a coal. The Burn Stone.') },
    triggers: [
      { x: 2, y: 6, w: 1, h: 4, cond: () => raidOn(), run: () => ashRaid() },
      { x: 2, y: 6, w: 1, h: 4, cond: () => !G.flags.raidCall && !G.flags.ashGlimpse && !G.flags.crakeFinal, run: () => ashGlimpse() }
    ]
  });
}

/* =========================================================
   SHELL BEACH, GANNET POINT and LIGHTHOUSE ROAD (Clifftop Way > Harbour Heights)
   ========================================================= */
{
  const g = trGrid(36, 16, 'T');
  trBox(g, 1, 1, 34, 10, '.');
  trBox(g, 0, 11, 35, 15, '~');                                                                    // the sea
  trBox(g, 2, 1, 8, 4, ','); trBox(g, 22, 1, 30, 3, ','); trBox(g, 10, 2, 13, 4, ',');           // dune grass
  trBox(g, 17, 1, 18, 10, '~');                                                                   // a creek runs down to the sea
  trBox(g, 0, 7, 35, 8, '=');                                                                     // the track along the beach
  trBox(g, 17, 7, 18, 8, 'y');                                                                    // a footbridge over the creek
  trBox(g, 6, 10, 8, 10, '~'); trBox(g, 26, 9, 28, 10, '~');                                       // rock pools
  trPut(g, [[4, 5], [11, 10], [14, 5], [23, 10], [30, 5], [33, 2], [21, 4]], 'o');
  trPut(g, [[2, 6]], 'S');
  MAPS.shellbeach = trailMap(g, {
    id: 'shellbeach', name: 'Shell Beach', music: 'coast', theme: 'coast', bg: 'beach', border: 'T',
    signs: { '2,6': 'SHELL BEACH\nEast: Gannet Point\nWest: Clifftop Way' },
    items: [{ id: 'a', x: 34, y: 1, item: 'super', n: 1 }, { id: 'b', x: 1, y: 10, item: 'swift', n: 2 }, { id: 'c', x: 16, y: 1, item: 'tonic', n: 2 }],
    npcs: [
      ...trailTrainers('sb', [
        [9, 4, 'down', 3, 'Surfer', 'Shaz', 'surfer', [['frondrake', 44], ['coralback', 44]], 'Shaz: Surf\'s flat today. Wanna battle instead?', 'Shaz: Dumped!', 'Shaz: I found my Frondrake as a tiny Driftlet in a rock pool. Took forever to grow, but look at it now!'],
        [21, 9, 'left', 3, 'Angler', 'Merv', 'angler', [['octavenom', 44], ['breachorus', 45]], 'Merv: Something\'s been nicking my bait. Was it your Wildlings?', 'Merv: Hook, line and sinker.', 'Merv: A Breachorus will zap you right up the fishing line when it\'s cranky. Mine\'s always cranky.'],
        [28, 5, 'down', 3, 'Birdwatcher', 'Lou', 'birder', [['swanoir', 45], ['tidemane', 45], ['coralback', 45]], 'Lou: Shh! There\'s a black swan on the water... Oh, never mind. Battle!', 'Lou: Flown off.', 'Lou: The gannets nest out on the point. The village is named after them.']
      ]),
      { id: 'sbComber', x: 31, y: 9, dir: 'left', look: 'oldlady', text: () => G.flags.raidAsh && !G.flags.gannetDock
        ? ['A Snare Gang boat tied up at the Gannet Point jetty this morning. Big cages on the deck. I didn\'t like the look of it one bit.']
        : ['I comb this beach every morning. Shells, sea glass, and once a whole esky! It got up and walked off.'] }
    ]
  });
}
{
  const g = trGrid(28, 22, 'T');
  trBox(g, 1, 1, 26, 20, '.');
  trBox(g, 0, 17, 27, 21, '~'); trBox(g, 22, 12, 27, 16, '~');                                     // the sea and the bay
  trBox(g, 0, 10, 14, 11, '='); trBox(g, 13, 0, 14, 11, '='); trBox(g, 9, 12, 10, 14, '=');
  trBox(g, 4, 7, 5, 9, '='); trBox(g, 10, 7, 10, 9, '='); trBox(g, 18, 7, 18, 9, '='); trBox(g, 15, 11, 24, 11, '=');
  trBox(g, 9, 15, 10, 20, 'y');                                                                    // the jetty
  trPut(g, [[1, 14], [1, 15], [7, 14], [17, 14], [20, 14], [26, 1], [21, 1], [1, 1], [26, 10]], 'T');
  trPut(g, [[12, 12], [22, 9]], 'S');
  MAPS.gannet = trailMap(g, {
    id: 'gannet', name: 'Gannet Point', music: 'town', theme: 'coast', bg: 'beach', border: 'T',
    buildings: [
      { type: 'station', x: 2, y: 2, to: ['stationGP', 5, 7] },
      { type: 'house', x: 8, y: 3, roof: '#3a6a8a', to: ['gphouse', 4, 5] },
      { type: 'house', x: 16, y: 3, roof: '#8a4a3a', to: ['gphouse2', 4, 5] },
      { type: 'lighthouse', x: 23, y: 4, to: [] }
    ],
    signs: { '12,12': 'GANNET POINT\nA light on the edge of the Reach.', '22,9': 'GANNET LIGHT\nKept by the same family for a hundred years.' },
    npcs: [
      { id: 'gpKeeper', x: 22, y: 10, dir: 'down', look: 'old', text: () => G.flags.gannetDock && !G.flags.crakeFinal
        ? ['Lighthouse Keeper: I watched that boat from the lamp room. It went straight into Harbour Heights, bold as you like.']
        : ['Lighthouse Keeper: My great-great-grandad lit this lamp. Every night since, a ship has come home safe because of it.', 'Lighthouse Keeper: From the top you can see all the way to Harbour Heights. On a clear day, even Divide Peak.'] },
      { id: 'gpAngler', x: 11, y: 16, dir: 'down', look: 'angler', text: ['Best fishing in the Reach, off the end of this jetty. The gannets agree with me.'] },
      { id: 'gpKid', x: 16, y: 8, dir: 'down', look: 'kid', wander: true, text: ['Gannets dive into the sea from way up high, like arrows! I wanna learn to do that.'] },
      { id: 'gpOld', x: 6, y: 13, dir: 'right', look: 'oldlady', text: ['Harbour Heights is just up Lighthouse Road. Too big and too noisy, if you ask me.'] }
    ],
    triggers: [{ x: 3, y: 1, w: 1, h: 16, cond: () => !!G.flags.raidAsh && !G.flags.gannetDock && !G.flags.crakeFinal, run: () => gannetDock() }]
  });
  MAPS.stationGP = stationMap('gannet', 4, 7, LATE_STOCK, { look: 'surfer', text: ['I came for the surf and stayed for the fish and chips.'] });
  MAPS.gphouse = houseMap('gannet', 10, 7, { id: 'gpmara', look: 'oldlady', talk: giftTalk('giftGP',
    'Mara: A ranger, at my door! Here, love, take some Billy Tea for the road. Nothing beats a cuppa on a cold climb.', 'tea', 3,
    'Mara: My husband keeps the light. I keep him. It\'s a full-time job, believe me.') });
  MAPS.gphouse2 = houseMap('gannet', 18, 7, { id: 'gpdeck', look: 'man', text: ['I work the boats out of Harbour Heights. Lately the Snare Gang have been hiring them. Cash up front, no questions.', 'Not any more. Not after what I saw them load.'] });
}
{
  const g = trGrid(24, 36, 'T');
  trBox(g, 1, 1, 22, 34, '.');
  trBox(g, 18, 0, 23, 35, '~'); trBox(g, 16, 6, 17, 12, '~'); trBox(g, 16, 22, 17, 27, '~');     // the sea, and two coves
  trBox(g, 2, 28, 8, 33, ','); trBox(g, 11, 20, 15, 25, ','); trBox(g, 2, 8, 7, 14, ','); trBox(g, 9, 2, 14, 5, ',');
  trBox(g, 1, 16, 9, 16, 'L');                                                                     // a low bank to hop down
  trBox(g, 11, 30, 12, 35, '='); trBox(g, 4, 29, 12, 30, '='); trBox(g, 4, 18, 5, 30, '='); trBox(g, 4, 18, 12, 19, '='); trBox(g, 11, 0, 12, 19, '=');
  trPut(g, [[3, 3], [8, 9], [14, 14], [3, 22], [9, 26], [15, 31], [13, 8], [7, 24]], 'o');
  trPut(g, [[13, 33]], 'S');
  MAPS.lighthouseroad = trailMap(g, {
    id: 'lighthouseroad', name: 'Lighthouse Road', music: 'coast', theme: 'coast', bg: 'beach', border: 'T',
    signs: { '13,33': 'LIGHTHOUSE ROAD\nNorth: Harbour Heights\nSouth: Gannet Point' },
    items: [{ id: 'a', x: 1, y: 1, item: 'super', n: 1 }, { id: 'b', x: 15, y: 34, item: 'tonic', n: 2 }, { id: 'c', x: 1, y: 20, item: 'balm', n: 2 }],
    npcs: trailTrainers('lh', [
      [7, 27, 'right', 3, 'Surfer', 'Kai', 'surfer', [['mantaurora', 45], ['dugaia', 45]], 'Kai: The point break here is legendary. So am I. Battle!', 'Kai: Wiped out.', 'Kai: Dugaias graze the seagrass in the coves. Gentle as anything.'],
      [14, 17, 'left', 3, 'Angler', 'Wal', 'angler', [['breachorus', 46], ['stingulus', 46]], 'Wal: Whale season! Well, nearly. Battle while we wait?', 'Wal: Breached.', 'Wal: Breachorus sing to each other across the whole bay. You can hear it through the hull of a boat.'],
      [8, 11, 'right', 3, 'Birdwatcher', 'Nell', 'birder', [['faerguin', 46], ['swanoir', 46], ['hoistergeist', 47]], 'Nell: Ooh, a ranger! Let\'s see your birds. And your not-birds.', 'Nell: Plucked.', 'Nell: Something white flaps on the old clothes lines along this road at night. It is NOT a bird.'],
      [13, 4, 'down', 3, 'Hiker', 'Ted', 'hiker', [['hoistergeist', 46], ['grinokka', 46]], 'Ted: Last hill before Harbour Heights. Then it\'s fish and chips. Battle first!', 'Ted: Battered.', 'Ted: The Iron Lodge has been shut for days. Rocco\'s never done that before.']
    ]),
    triggers: [{ x: 1, y: 24, w: 15, h: 1, cond: () => !!G.flags.gannetDock && !G.flags.lhRanger && !G.flags.crakeFinal, run: () => lhRanger() }]
  });
}

/* =========================================================
   ALPINE WAY (Harbour Heights > Snowy Mountains), the PEAK CLIMB and DIVIDE PEAK
   The way north is for Grand Rangers; the spur west climbs the Great Divide for the
   last time, three floors up to the ring of stones on the peak.
   ========================================================= */
{
  const g = trGrid(24, 40, 'T');
  trBox(g, 1, 1, 22, 38, '.');
  trBox(g, 2, 31, 9, 37, ','); trBox(g, 14, 31, 21, 37, ','); trBox(g, 2, 13, 8, 20, ','); trBox(g, 14, 2, 21, 8, ','); trBox(g, 19, 11, 21, 16, ',');
  trBox(g, 1, 24, 22, 25, '~');                                                                    // an icy creek
  trBox(g, 11, 30, 12, 39, '='); trBox(g, 11, 29, 18, 30, '='); trBox(g, 17, 18, 18, 30, '='); trBox(g, 11, 17, 18, 18, '='); trBox(g, 11, 0, 12, 17, '=');
  trBox(g, 17, 24, 18, 25, 'y');                                                                   // a footbridge
  trBox(g, 0, 9, 10, 10, '=');                                                                     // the spur west to the Peak Climb
  trPut(g, [[4, 27], [8, 28], [15, 27], [3, 22], [20, 21], [6, 4], [9, 6], [16, 12], [21, 29]], 'T');
  trPut(g, [[13, 37], [8, 11]], 'S');
  MAPS.alpineway = trailMap(g, {
    id: 'alpineway', name: 'Alpine Way', music: 'route', theme: 'snow', bg: 'snow', border: 'T',
    signs: { '13,37': 'ALPINE WAY\nNorth: Snowy Mountains\nSouth: Harbour Heights', '8,11': 'WEST: PEAK CLIMB\nUp the Great Divide to Divide Peak. Climbers only!' },
    items: [{ id: 'a', x: 1, y: 38, item: 'tonic', n: 2 }, { id: 'b', x: 22, y: 1, item: 'super', n: 2 }, { id: 'c', x: 1, y: 23, item: 'swift', n: 2 }, { id: 'd', x: 22, y: 12, item: 'balm', n: 2 }],
    npcs: [
      ...trailTrainers('aw', [
        [8, 34, 'right', 3, 'Skier', 'Mitzi', 'skier', [['coolabox', 46], ['blizzhare', 46]], 'Mitzi: First snow of the season! Let\'s celebrate with a battle!', 'Mitzi: Snowed under.', 'Mitzi: Coolaboxes sit in the snow banks to keep their insides cold. Don\'t ask what\'s inside.'],
        [15, 21, 'right', 3, 'Hiker', 'Gus', 'hiker', [['dreadrop', 46], ['thylaspectre', 47]], 'Gus: Watch the snow gums. Drop bears love a high branch.', 'Gus: Dropped.', 'Gus: Bogong moths fly all the way up here every summer. The Azurelles follow them.'],
        [16, 9, 'left', 4, 'Ace Ranger', 'Yara', 'ranger', [['azurelle', 47], ['grinokka', 47], ['dreadrop', 47]], 'Yara: Rocco left me to watch the road. Nobody said I couldn\'t battle!', 'Yara: Fair enough. Up you go.', 'Yara: The Peak Climb is three floors of ice. There\'s a ranger at the top who can patch up your team.']
      ]),
      ...trailTrainers('awg', [
        [5, 8, 'down', 2, 'Snare Gang', 'Grunt', 'grunt', [['canebrute', 45], ['millstorm', 46]], 'Grunt: The Peak Climb is closed! By order of... um... the Snare Gang!', 'Grunt: Frozen out.', 'Grunt: The boss went up with the cages hours ago. You\'ll never catch him.'],
        [3, 11, 'up', 2, 'Snare Gang', 'Grunt', 'grunt', [['octavenom', 45], ['fiercoil', 46]], 'Grunt: Nobody goes up the mountain today!', 'Grunt: Brr. I hate the cold.', 'Grunt: Admin Raven is up at the top. Raven doesn\'t lose. Well. Hardly ever.']
      ]).map(n => Object.assign(n, { cond: () => !G.flags.crakeFinal })),
      { id: 'awGuard', x: 13, y: 1, dir: 'down', look: 'ranger', text: () => awGuardLine() }
    ],
    triggers: [{ x: 11, y: 1, w: 2, h: 1, cond: () => !(G.flags.badge8 && snowyOpen()),
      run: () => gateBlock('awGuard', awGuardLine()[0].replace('Ranger: ', 'Ranger: Sorry. '), 'down') }]
  });
}
{
  const g = trGrid(26, 22, '^');
  trBox(g, 13, 13, 24, 20, ':'); g[17][25] = g[18][25] = 'e';
  trBox(g, 2, 13, 9, 20, ':'); trBox(g, 10, 15, 12, 16, ':'); trBox(g, 4, 10, 5, 12, ':'); trBox(g, 2, 2, 23, 9, ':');
  trBox(g, 15, 15, 17, 17, '^'); trBox(g, 7, 5, 9, 6, '^'); trBox(g, 14, 4, 16, 7, '^');
  trBox(g, 4, 2, 4, 3, '~'); trBox(g, 2, 4, 4, 4, '^');                                           // an icy stream cuts off a nook
  trPut(g, [[20, 19], [3, 19], [12, 3], [22, 8], [8, 15], [18, 14]], 'I');
  trPut(g, [[6, 0], [25, 10], [0, 15], [18, 21], [10, 11]], 'Y');
  g[3][21] = 'U';
  MAPS.peak1 = caveMap({
    id: 'peak1', name: 'Great Divide: Peak Climb', theme: 'ice', bg: 'icecave', rows: g.map(r => r.join('')),
    warps: [ladder(21, 3, 'peak2', 20, 14)],
    boulders: [[6, 3]],
    items: [{ id: 'a', x: 2, y: 2, item: 'super', n: 2 }, { id: 'b', x: 23, y: 20, item: 'tonic', n: 2 }, { id: 'c', x: 2, y: 20, item: 'swift', n: 2 }],
    npcs: [
      ...caveTrainers('pc', [
        [19, 18, 'left', 4, 'Climber', 'Skye', 'hiker', [['coolabox', 46], ['millstorm', 47]], 'Skye: Climbing the Divide in one day? Let\'s see if your team has the legs for it!', 'Skye: Fell off the wall.', 'Skye: The ice up here never melts. Not even in summer.'],
        [16, 3, 'left', 4, 'Climber', 'Dale', 'hiker2', [['barrascald', 46], ['thylaspectre', 46], ['redfang', 47]], 'Dale: Made it this far? Respect. Now battle!', 'Dale: Rope burn.', 'Dale: Push the boulder over there into the stream, and you can reach the nook behind it.']
      ]),
      ...caveTrainers('pcg', [
        [6, 8, 'right', 4, 'Snare Gang', 'Grunt', 'grunt', [['gibberfang', 46], ['canebrute', 46]], 'Grunt: Nobody follows the boss up the mountain! Nobody!', 'Grunt: Iced.', 'Grunt: Those cages were so heavy. And so LOUD. The singing never stopped.']
      ]).map(n => Object.assign(n, { cond: () => !G.flags.crakeFinal }))
    ]
  });
  const h = trGrid(24, 18, '^');
  trBox(h, 2, 10, 22, 16, ':'); trBox(h, 2, 1, 22, 5, ':');
  h[9][11] = '?'; h[6][11] = '?';                                                                 // a ranger's stake up the ice wall
  trBox(h, 6, 12, 8, 14, '^'); trBox(h, 14, 11, 16, 12, '^'); trBox(h, 15, 2, 17, 4, '^');
  trPut(h, [[3, 15], [21, 11], [8, 1], [20, 4]], 'I');
  trPut(h, [[0, 8], [23, 3], [12, 17], [5, 0]], 'Y');
  h[14][20] = 'N'; h[2][3] = 'U';
  MAPS.peak2 = caveMap({
    id: 'peak2', name: 'Great Divide: Peak Climb 2F', theme: 'ice', bg: 'icecave', rows: h.map(r => r.join('')),
    warps: [ladder(20, 14, 'peak1', 21, 3), ladder(3, 2, 'peak3', 3, 13)],
    ropes: { '11,9': [11, 5, 'up'], '11,6': [11, 10, 'down'] },
    items: [{ id: 'a', x: 2, y: 16, item: 'tonic', n: 2 }, { id: 'b', x: 22, y: 1, item: 'charm', n: 2 }],
    npcs: [
      ...caveTrainers('pc2', [
        [18, 15, 'left', 4, 'Skier', 'Mitch', 'skier', [['coolabox', 47], ['azurelle', 47]], 'Mitch: I came up here to ski down the other side. Battle while I wax my board?', 'Mitch: Wiped out.', 'Mitch: There\'s a ranger\'s stake at the ice wall. Your rope will get you up.']
      ]),
      ...caveTrainers('pc2g', [
        [7, 3, 'right', 4, 'Snare Gang', 'Grunt', 'grunt', [['stingulus', 47], ['millstorm', 47]], 'Grunt: You climbed the ice wall?! That\'s cheating!', 'Grunt: Snowed under.', 'Grunt: One more floor and you\'re at the top. Not that it\'ll help you.']
      ]).map(n => Object.assign(n, { cond: () => !G.flags.crakeFinal }))
    ]
  });
  const k = trGrid(22, 16, '^');
  trBox(k, 2, 3, 19, 13, ':'); trBox(k, 10, 0, 11, 2, ':'); k[0][10] = k[0][11] = 'e';
  trBox(k, 6, 6, 8, 9, '^'); trBox(k, 13, 8, 15, 11, '^'); trBox(k, 13, 4, 14, 5, '^');
  trPut(k, [[17, 4], [4, 11], [18, 12], [9, 12]], 'I');
  trPut(k, [[0, 6], [21, 9], [15, 0], [6, 15]], 'Y');
  k[13][3] = 'N';
  MAPS.peak3 = caveMap({
    id: 'peak3', name: 'Great Divide: Peak Climb 3F', theme: 'ice', bg: 'icecave', rows: k.map(r => r.join('')),
    warps: [ladder(3, 13, 'peak2', 3, 2)],
    items: [{ id: 'a', x: 19, y: 13, item: 'super', n: 2 }],
    npcs: [
      { id: 'pcMedic', x: 17, y: 7, dir: 'left', look: 'ranger', talk: async () => {
        await say(G.flags.crakeFinal ? 'Ranger: Climbing for fun now? Fair enough. Let me patch your team up.' : 'Ranger: You\'re going up to face Crake? Not with a tired team, you\'re not. Hold still.');
        await fadeOut(16); healParty(); await Sound.jingle('j_heal'); await fadeIn(16);
        await say('Your Wildlings were fully healed!');
      } },
      ...caveTrainers('pc3g', [
        [5, 4, 'right', 4, 'Snare Gang', 'Grunt', 'grunt', [['nightgnash', 47], ['canebrute', 47]], 'Grunt: Last guard before the top. That\'s me. I\'m the last guard!', 'Grunt: Last and least.', 'Grunt: Hear that singing? That\'s the Keepers. Gives me the creeps.']
      ]).map(n => Object.assign(n, { cond: () => !G.flags.crakeFinal }))
    ]
  });
}
{
  const g = trGrid(24, 20, 'R');
  trBox(g, 1, 1, 22, 18, '.');
  trBox(g, 7, 2, 16, 8, '='); trBox(g, 11, 9, 12, 19, '=');                                      // the old paving, and the path up
  const ring = [[6, 3], [17, 3], [4, 7], [19, 7], [6, 11], [17, 11]];
  trPut(g, ring, '2');                                                                             // the ring of stones
  trPut(g, [[2, 2], [21, 2], [1, 15], [22, 16], [3, 17], [20, 13], [8, 16], [15, 17]], 'o');
  trPut(g, [[13, 17]], 'S');
  const stones = {};
  for (const [x, y] of ring) stones[x + ',' + y] = () => say(G.flags.crakeFinal
    ? 'An old standing stone, crusted with ice. A thin crack runs through it where the Snare Chain was fastened.'
    : 'An old standing stone, crusted with ice. It hums very faintly, like a song from far away.');
  MAPS.dividepeak = trailMap(g, {
    id: 'dividepeak', name: 'Divide Peak', music: 'legend', theme: 'snow', bg: 'snow', border: 'R',
    signs: { '13,17': 'DIVIDE PEAK\nThe roof of the Southern Reach.' },
    interact: stones,
    npcs: [
      { id: 'roccoPk', x: 7, y: 15, dir: 'right', look: 'rocco', cond: () => !G.flags.crakeFinal,
        talk: async () => { if (!G.flags.peakRocco) await peakRocco(); else await say('Rocco: Go on, kid! I\'ll keep the grunts off your back!'); } },
      { id: 'pkGrunt', x: 8, y: 15, dir: 'left', look: 'grunt', cond: () => !G.flags.peakRocco && !G.flags.crakeFinal, talk: () => peakRocco() },
      ...PEAK_CAST.map(n => Object.assign({}, n, { cond: () => !G.flags.crakeFinal && (n.id !== 'ravenP' || !G.trainers.raven3), talk: () => peakClimax() })),
      { id: 'pkRanger', x: 14, y: 12, dir: 'left', look: 'ranger', cond: () => !!G.flags.crakeFinal, text: ['Ranger: We keep watch up here now. Nobody is chaining anything to these stones again.', 'Ranger: On a still night you can hear the Three, far off. The Wet, the Dry and the Burn, each in its own country.'] }
    ],
    triggers: [
      { x: 1, y: 16, w: 22, h: 1, cond: () => !G.flags.peakRocco && !G.flags.crakeFinal, run: () => peakRocco() },
      { x: 1, y: 9, w: 22, h: 1, cond: () => !G.flags.crakeFinal, run: () => peakClimax() }
    ]
  });
}

/* --- scenes already under way when you arrive -------------------------------------- */
// the Burn sitting by its plinth, the raid on Ashen Heart, the cages on the Gannet Point jetty and the ranger posted on
// Lighthouse Road are all there as you come in, so the events take them where they stand
standFor('ashenheart', { id: 'burnKeeper', x: 9, y: 6, dir: 'down', mon: 'ashbloom', still: true,
  cond: () => !G.flags.raidCall && !G.flags.ashGlimpse && !G.flags.crakeFinal, talk: () => ashGlimpse() });
for (const n of ASHEN_RAID) standFor('ashenheart', Object.assign({ cond: () => raidOn() }, n, n.text ? {} : { talk: () => ashRaid() }));
for (const n of GANNET_DOCK) standFor('gannet', Object.assign({ cond: () => !!G.flags.raidAsh && !G.flags.gannetDock && !G.flags.crakeFinal }, n, n.text ? {} : { talk: () => gannetDock() }));
standFor('lighthouseroad', { id: 'lhR', x: 6, y: 21, dir: 'down', look: 'ranger', cond: () => !!G.flags.gannetDock && !G.flags.lhRanger && !G.flags.crakeFinal, talk: () => lhRanger() });

/* --- joining everything up ------------------------------------------------------ */
spliceChain('obsidianpass', 'cinder', [
  { id: 'burntcountry', a: { warp: [[11, 39], [12, 39]], arrive: [[11, 38], [12, 38]], dir: 'up' }, b: { warp: [[11, 0], [12, 0]], arrive: [[11, 1], [12, 1]], dir: 'down' } }
]);
joinEdges({ id: 'burntcountry', warp: [[23, 14], [23, 15]], arrive: [[22, 14], [22, 15]], dir: 'left' },
  { id: 'ashenheart', warp: [[0, 7], [0, 8]], arrive: [[1, 7], [1, 8]], dir: 'right' });
spliceChain('clifftop', 'harbour', [
  { id: 'shellbeach', a: { warp: [[0, 7], [0, 8]], arrive: [[1, 7], [1, 8]], dir: 'right' }, b: { warp: [[35, 7], [35, 8]], arrive: [[34, 7], [34, 8]], dir: 'left' } },
  { id: 'gannet', a: { warp: [[0, 10], [0, 11]], arrive: [[1, 10], [1, 11]], dir: 'right' }, b: { warp: [[13, 0], [14, 0]], arrive: [[13, 1], [14, 1]], dir: 'down' } },
  { id: 'lighthouseroad', a: { warp: [[11, 35], [12, 35]], arrive: [[11, 34], [12, 34]], dir: 'up' }, b: { warp: [[11, 0], [12, 0]], arrive: [[11, 1], [12, 1]], dir: 'down' } }
]);
spliceChain('harbour', 'route12', [
  { id: 'alpineway', a: { warp: [[11, 39], [12, 39]], arrive: [[11, 38], [12, 38]], dir: 'up' }, b: { warp: [[11, 0], [12, 0]], arrive: [[11, 1], [12, 1]], dir: 'down' } }
]);
joinEdges({ id: 'alpineway', warp: [[0, 9], [0, 10]], arrive: [[1, 9], [1, 10]], dir: 'right' },
  { id: 'peak1', warp: [[25, 17], [25, 18]], arrive: [[24, 17], [24, 18]], dir: 'left' });
joinEdges({ id: 'peak3', warp: [[10, 0], [11, 0]], arrive: [[10, 1], [11, 1]], dir: 'down' },
  { id: 'dividepeak', warp: [[11, 19], [12, 19]], arrive: [[11, 18], [12, 18]], dir: 'up' });
// the wild Wildlings for these maps live in encounters.js; apply them now the maps exist
applyEncTables();

/* --- the raid call, the shut Lodge and the roads out of Harbour Heights -------------- */
{
  const fl = REGIONS.find(R => R.badge === 'badge7');
  if (fl) {
    fl.leader.onWin = () => raidCall();
    fl.leader.post = ['Flint: One Lodge left. Leader Rocco runs the Iron Lodge at Harbour Heights, back on the coast.', 'Flint: Keep your Field Radio switched on, eh? Something big is brewing out there.'];
  }
  MAPS.cinder.triggers = (MAPS.cinder.triggers || []).concat([{ x: 11, y: 1, w: 2, h: 1, cond: () => raidOn(),
    run: () => gateBlock(null, 'A fire ranger waves you back: "Banksia\'s orders! Ashen Heart first. Take the ranger\'s stake on Burnt Country, just south of town!"', 'down') }]);
  for (const id of ['cinder', 'burntcountry', 'route9', 'clifftop', 'shellbeach', 'gannet', 'lighthouseroad', 'harbour']) {
    const m = MAPS[id], prev = m.onEnter;
    m.onEnter = async () => { if (prev) await prev(); await raidCheck(); };
  }
  const H = MAPS.harbour;
  // Rocco's Lodge is shut until the climax: a Lodge trainer stands in the doorway
  H.npcs.push({ id: 'ironshut', x: 18, y: 7, dir: 'down', look: 'boxer', cond: () => !G.flags.crakeFinal && !G.flags.badge8, text: () => G.flags.raidAsh
    ? ['Lodge Trainer: The Iron Lodge is shut. Rocco took the rangers up the Alpine Way to Divide Peak, after the Snare Gang.', 'Lodge Trainer: Rocco said if a kid in a bush hat turned up, to send them straight up after him!']
    : ['Lodge Trainer: Sorry, the Iron Lodge is shut. Rocco\'s been called away on ranger business.', 'Lodge Trainer: Something big is going on up in the mountains. The Lodge opens again once it\'s sorted.'] });
  for (const t of H.triggers || []) {
    if (t.x === 1 && t.y === 12) {
      t.cond = () => !alpineOpen();
      t.run = () => gateBlock('snowguard', 'Ranger: Sorry, the Alpine Way is closed. Snare Gang trucks have been tearing up and down it all week.', 'right');
    }
    if (t.x === 11 && t.y === 1) {
      t.cond = () => !redCentreOpen();
      t.run = () => gateBlock('harbourguard', postGame()
        ? `Ranger: Sorry, nobody can get through that red dust storm. Banksia says only the Three can settle it. (${keepersAnswered()} of 3 Keepers)`
        : 'Ranger: Sorry, the road north is only open to Grand Rangers.', 'down');
    }
  }
  const sg = H.npcs.find(n => n.id === 'snowguard');
  if (sg) sg.text = () => G.flags.badge8 ? ['Ranger: The Alpine Way climbs west into the Snowy Mountains. Rug up, Grand Ranger!']
    : alpineOpen() ? ['Ranger: The Alpine Way is open. Rocco and the rangers went up after the Gang\'s truck. Be careful up there!']
    : ['Ranger: The Alpine Way is closed. Snare Gang trucks have been tearing up and down it all week.'];
  const hg = H.npcs.find(n => n.id === 'harbourguard');
  if (hg) { const old = hg.text; hg.text = () => redCentreOpen() ? (typeof old === 'function' ? old() : old)
    : postGame() ? ['Ranger: A red dust storm has swallowed the Red Centre Track. Crake ran straight into it, and nobody can follow.', `Ranger: Banksia says the Three can settle it. Visit them at Billabong Lagoon, Dry Lake and Ashen Heart. (${keepersAnswered()} of 3 so far)`]
    : ['Ranger: The road north to the Red Centre is only open to Grand Rangers.']; }
  if (MAPS.route12.signs) MAPS.route12.signs['12,27'] = 'SNOWY MOUNTAINS\nSouth: Alpine Way';
}

/* --- the region map ------------------------------------------------------------- */
REACH_TOWNS.gannet = [228, 88];
{
  const k = REACH_ROADS.findIndex(([a, b]) => a === 'cinder' && b === 'harbour');
  if (k >= 0) REACH_ROADS.splice(k, 1, ['cinder', 'gannet'], ['gannet', 'harbour']);
  const ch = REACH_PLACES.find(p => p.name === 'Coastline Highway');
  if (ch) ch.r = ['cinder', 'gannet'];
  const pr = REACH_POST_ROADS.findIndex(([a, b]) => a === 'harbour' && Array.isArray(b) && b[0] === 206);
  if (pr >= 0) REACH_POST_ROADS[pr] = [[202, 116], [206, 124]];
  REACH_ROADS.push([[211, 60], [228, 56]], ['harbour', [202, 116]], [[202, 116], [188, 112]]);
}
for (const [after, places] of [
  ['Ashfall Road', [
    { at: [211, 60], name: 'Burnt Country', maps: ['burntcountry'], blurb: 'Last summer\'s fire country, already turning green.' },
    { at: [228, 56], name: 'Ashen Heart', maps: ['ashenheart'], blurb: 'A warm crater, and the plinth of the Burn Stone.' }
  ]],
  ['Coastline Highway', [
    { at: [226, 80], name: 'Shell Beach', maps: ['shellbeach'], blurb: 'Dunes, rock pools and a creek running down to the sea.' },
    { t: 'gannet', name: 'Gannet Point', maps: ['stationGP', 'gphouse', 'gphouse2'], blurb: 'A fishing village under the old Gannet Light.' },
    { r: ['gannet', 'harbour'], name: 'Lighthouse Road', maps: ['lighthouseroad'], blurb: 'The coast road from the lighthouse to the big port.' }
  ]],
  ['Harbour Heights', [
    { at: [202, 116], name: 'Alpine Way', maps: ['alpineway'], blurb: 'Snow gums and icy creeks, up to the Snowy Mountains.' },
    { at: [188, 112], name: 'Divide Peak', maps: ['peak1', 'peak2', 'peak3', 'dividepeak'], blurb: 'The roof of the Reach, ringed with ancient stones.' }
  ]]
]) {
  const i = REACH_PLACES.findIndex(p => p.name === after);
  REACH_PLACES.splice(i < 0 ? REACH_PLACES.length : i + 1, 0, ...places);
}

/* =========================================================
   CHAPTER 3: THE THREE AT HOME
   Once Crake is beaten on Divide Peak and you're a Grand Ranger, each Keeper waits at its
   own place: Monsoona over Billabong Lagoon, Arridune by the marker on Dry Lake and Ashbloom
   on the Burn Stone's plinth in Ashen Heart. Each one tests you: beat it or bond with it and it
   has answered you (keeperCalm_*). When all three have answered, the red dust storm on the Red
   Centre Track settles and the road to Ancient Gorge opens. The story is fixed from here: the
   Three, then Crake and the Thylarion in the gorge, then the Snowy Mountains and the Council.
   Knock a Keeper out and it comes back, so it can still be bonded with later.
   ========================================================= */
const postGame = () => !!(G.flags.crakeFinal && G.flags.badge8);
const KEEPERS = ['monsoona', 'arridune', 'ashbloom'];
const keepersAnswered = () => KEEPERS.filter(sp => G.flags['keeper_' + sp] || G.flags['keeperCalm_' + sp]).length;
// the Red Centre Track opens once all three have answered (or for saves already past the gorge)
const redCentreOpen = () => !!(postGame() && (keepersAnswered() === 3 || G.flags.gorgeCrake || G.flags.thylarion || G.flags.champion));
// the Snowy Mountains and the Council wait until the Thylarion is safe with you
const snowyOpen = () => !!(G.flags.thylarion || G.flags.champion || G.flags.rival5);
// the ranger at the foot of the Snowy Mountains
function awGuardLine() {
  if (!G.flags.badge8) return ['Ranger: Only Grand Rangers may go up into the Snowy Mountains. Come back with eight badges!'];
  if (snowyOpen()) return ['Ranger: The Snowy Mountains are just ahead, Grand Ranger. Rug up!'];
  if (G.flags.gorgeCrake) return ['Ranger: The Thylarion is still waiting for you in Ancient Gorge. Banksia wants it safe with a ranger before anyone goes up to the Council.'];
  return ['Ranger: Banksia\'s orders: nobody goes up to the Council while Crake is loose. Settle the storm with the Three, then stop him at Ancient Gorge!'];
}
async function keeperTalk(sp, lvl, bg, intro, bonded) {
  for (const s of intro) await say(s);
  cry(sp); Game.shake = 12; await wait(30);
  const res = await startBattle({ wild: makeMon(sp, lvl), music: 'legend', bg });
  const had = keepersAnswered();
  if (res === 'caught') { G.flags['keeper_' + sp] = true; World.removeEnt('pg_' + sp); await say(bonded); }
  else if (res === 'win') await say(`${SPECIES[sp].name} fades away... but the old rangers' tellings say a Keeper never leaves its place for long.`);
  else if (res === 'run') await say(`${SPECIES[sp].name} watches you go.`);
  if (res !== 'caught' && res !== 'win') return;
  G.flags['keeperCalm_' + sp] = true;
  const n = keepersAnswered();
  if (n === had) return;
  if (n < 3) {
    await say(`The Keeper has tested you and found you worthy. (${n} of 3)`);
    await say(`Far to the north, the red dust storm over the Red Centre Track thins a little. ${n === 2 ? 'One Keeper is' : 'Two Keepers are'} still waiting for you.`);
  } else {
    Game.shake = 16; await wait(20);
    await say('Three cries ring out across the Reach at once: rain, a hot wind, a crackle of fire.');
    await say('Far to the north, the red dust storm over the Red Centre Track settles at last. The road to Ancient Gorge is open!');
    await say('Head north from Harbour Heights and stop Crake before he reaches the Thylarion!');
  }
}
MAPS.lagoon.npcs.push({ id: 'pg_monsoona', x: 12, y: 10, dir: 'down', mon: 'monsoona', cond: () => postGame() && !G.flags.keeper_monsoona,
  talk: () => keeperTalk('monsoona', 52, 'swamp', [
    'Rain begins to patter on the still water of the lagoon, though there isn\'t a cloud in the sky.',
    'Monsoona stands in the shallows, its storm-cloud plumes dripping. It remembers you from Divide Peak, and before it settles the storm, it wants to see how strong you\'ve grown.'],
  'Monsoona folds its plumes around you like the first cool rain of the Wet. The Keeper of the Wet is travelling with you now.') });
MAPS.drylake.npcs.push({ id: 'pg_arridune', x: 14, y: 9, dir: 'left', mon: 'arridune', cond: () => postGame() && !G.flags.keeper_arridune,
  talk: () => keeperTalk('arridune', 52, 'dry', [
    'The heat haze over the salt thickens into a great armoured shape beside the old stone marker, its tail curled high.',
    'Arridune raises the blazing sun in its tail. It remembers you from Divide Peak, and before it settles the storm, it wants to see how strong you\'ve grown.'],
  'The heat haze settles over the salt. The Keeper of the Dry has chosen to walk with you.') });
MAPS.ashenheart.npcs.push({ id: 'pg_ashbloom', x: 10, y: 7, dir: 'down', mon: 'ashbloom', cond: () => postGame() && !G.flags.keeper_ashbloom,
  talk: () => keeperTalk('ashbloom', 52, 'lava', [
    'A little ball of flame is dancing on the basalt plinth where the Burn Stone used to sit.',
    'Ashbloom\'s banksia-cone crown cracks open and sparks spill out. It remembers you from Divide Peak, and before it settles the storm, it wants to see how strong you\'ve grown!'],
  'Ashbloom curls up in your hands, warm as a campfire coal. The Keeper of the Burn is travelling with you now.') });
// Kestrel only waits at Dry Lake until the climax; after that the Champion is back at the Council
{ const k = MAPS.drylake.npcs.find(n => n.id === 'kestrelDL'); if (k) { const c = k.cond; k.cond = () => (!c || c()) && !postGame(); } }

