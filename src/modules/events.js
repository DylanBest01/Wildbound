'use strict';
/* =========================================================
   WILDBOUND — events.js
   More story between the Lodges. With these, every stretch
   from one badge to the next has three story events:
     Galah > Coral       Kestrel's test (Saltbush Trail)
     Coral > Opal        Old Nell's campfire yarn (Red Sand Track)
     Opal > Thunderhead  Storm rescue (Monsoon Track)
     Thunderhead > Fern  Logging camp (Rainforest Walk), Banksia's visit (Fernvale)
     Fernvale > Mangrove Old Saltjaw (Mangrove Boardwalk)
     Mangrove > Cinder   Kestrel's second test (Ashfall Road)
     Cinder > Harbour    Dusk's tip-off (Coastline Highway), the dock raid (Harbour Heights)
   ========================================================= */
Object.assign(LOOKS, {
  kestrel: { skin: '#e0b088', hair: '#4a4a52', shirt: '#6a7a8a', pants: '#3a4250', shoes: '#2a2a30', hat: '#5a6470', band: '#c8a040', scarf: '#c8a040', long: true },
  drover: { skin: '#d8a078', hair: '#e8e8e8', shirt: '#a85a3a', pants: '#6a5a40', shoes: '#4a3424', hat: '#8a6a44', band: '#4a3424', long: true },
  foreman: { skin: '#e0a880', hair: '#3a2a20', shirt: '#f0a020', pants: '#3a3a4c', shoes: '#2a2a2a', cap: '#f0d020' },
  quarter: { skin: '#c89070', hair: '#1a1a1a', shirt: '#2a2a34', pants: '#2a2a34', shoes: '#1a1a20', cap: '#3a3a48', scarf: '#c83a3a' }
});

/* --- helpers --------------------------------------------------------------- */
function addTrigger(mapId, t) { const m = MAPS[mapId]; m.triggers = (m.triggers || []).concat([t]); }
// a full-width trigger row on a north-south route built from ROUTE_T
const routeRow = (y, flag, run, cond) => ({ x: 2, y, w: 18, h: 1, cond: () => !G.flags[flag] && (!cond || cond()), run });
async function giftMon(sp, lvl, msg) {
  const m = makeMon(sp, lvl);
  cry(sp); await Sound.jingle('j_catch');
  await say(msg);
  const where = giveMon(m);
  await say(where === 'box' ? `Your party is full, so ${monName(m)} was sent to the Sanctuary.` : `${monName(m)} joined your party!`);
  if (where === 'box') await sanctuaryHint(say);
}

/* --- trainers -------------------------------------------------------------- */
TRAINERS.kestrelA = { cls: 'Ace Ranger', name: 'Kestrel', look: 'kestrel', money: 40, team: [['wedgling', 15], ['dinglet', 16]], win: 'Kestrel: Ha! Now that\'s a ranger.' };
TRAINERS.kestrelB = { cls: 'Ace Ranger', name: 'Kestrel', look: 'kestrel', money: 70, items: ['super'], team: [['dingorra', 39], ['crescentail', 40], ['wedgetalon', 41]], win: 'Kestrel: You\'ve been busy since the coast road.' };
TRAINERS.stormGrunt = { cls: 'Snare Gang', name: 'Grunt', look: 'grunt', money: 50, team: [['vanelet', 26], ['canebrute', 27]], win: 'Grunt: Lightning AND a ranger. Worst. Shift. Ever.' };
TRAINERS.foreman = { cls: 'Snare Foreman', name: 'Gus', look: 'foreman', money: 60, items: ['super'], team: [['canebrute', 30], ['redfang', 30], ['saltjaw', 31]], win: 'Foreman: Timber... for real this time.' };
TRAINERS.banksiaB = { cls: 'Ranger', name: 'Banksia', look: 'banksia', money: 50, leader: true, items: ['super'], team: [['thornmoloch', 32], ['echidrill', 33], ['cackaburra', 34]],
  win: 'Banksia: My word, you\'ve grown strong!', lose: 'Banksia: Ha! The old ranger\'s still got it. Come and try again!' };
TRAINERS.qmaster = { cls: 'Snare Gang', name: 'Quartermaster', look: 'quarter', money: 90, items: ['super'], team: [['canebrute', 43], ['devilash', 44], ['saltjaw', 45]], win: 'Quartermaster: The ship can sail without me!' };

/* --- Galah > Coral: Kestrel's test on the Saltbush Trail ------------------- */
async function kestrelLookout() {
  const k = spawnNear('kestrel1', { look: 'kestrel', dir: 'right' }, [[2, -2], [2, 2], [3, -1], [3, 1], [-2, -2]]);
  await say('A ranger in a grey coat is staring out to sea through a pair of binoculars.');
  await emote(k); await approach(k);
  // met already? Kestrel turned up when you caught this save's hidden Apex Wildling (apexspawn.js)
  if (G.flags.kestrelApex) {
    const nm = SPECIES[(G.apexSpawn && G.apexSpawn.sp) || 'relicub'].name;
    await say(`Kestrel: Well, if it isn't {P}! The junior ranger with the ${nm}. Told you I'd remember the name.`);
    await say('Kestrel: We only had a quick chat last time. And now I hear you sent a grunt packing in Ironbark Woods too.');
    await say('Kestrel: I\'m tracking a dinghy that\'s been creeping up and down this coast all week. Snare Gang, I\'d bet my hat on it.');
    await say('Kestrel: But first, I want to test you. I\'ve been wondering ever since whether catching that giant was more than beginner\'s luck.');
  } else {
    await say('???: Easy there, you\'ll spook my birds. ...Hang on. You\'re the kid who sent that grunt packing in Ironbark Woods.');
    await say('Kestrel: Name\'s Kestrel. Ace Ranger. I\'m tracking a dinghy that\'s been creeping up and down this coast all week.');
    await say('Kestrel: Snare Gang, I\'d bet my hat on it. But before I tell you any more, let\'s see what you\'re made of.');
  }
  if (!await beatBattle('kestrelA', ['kestrel1'])) return;
  await say('Kestrel: Not bad at all. You battle like you mean it.');
  await say('Kestrel: That dinghy keeps putting in at Coral Cove. If you\'re heading that way, keep your eyes open.');
  await gift('charm', 3, 'Kestrel: Here. Rangers look after each other. {P} received 3 Bond Charms!');
  await say(G.flags.kestrelApex ? 'Kestrel: Not beginner\'s luck, then. We\'ll cross paths again, {P}.' : 'Kestrel: We\'ll cross paths again. I\'ve got a feeling about you.');
  await vanish('kestrel1');
  G.flags.evKestrel1 = true;
}
addTrigger('route3', { x: 22, y: 2, w: 1, h: 10, cond: () => !G.flags.evKestrel1, run: () => kestrelLookout() });
// she's already out on the sand below the track, binoculars on the sea, as you come along
standFor('route3', { id: 'kestrel1', x: 24, y: 10, dir: 'down', look: 'kestrel', cond: () => !G.flags.evKestrel1, talk: () => kestrelLookout() });

/* --- Coral > Opal: Old Nell's campfire on the Red Sand Track --------------- */
// Nell and her fire sit in a clearing just west of the track (camps.js builds the campsite);
// crossing row 8, or walking up to her, starts the yarn and you sit down across the fire from her
async function droverYarn() {
  if (G.flags.evDrover) return;
  const n = World.ent('drover'), p = World.player;
  await say('The sun is sinking behind the dunes. Someone has lit a campfire beside the track.');
  if (n) { faceTo(n, p); await emote(n); }
  await say('Old Nell: Evening, young ranger! Come over here and sit yourself down. The billy\'s just boiled.');
  await walkPlayerTo(13, 9, 'left');
  if (n) n.dir = 'right';
  await say('Old Nell: I\'ve droved cattle across this country for sixty years. You hear all sorts round a fire.');
  await fadeOut(20); await wait(30); await fadeIn(20);
  await say('Old Nell: My nan used to tell me about the Thylarion. Not a tiger, mind. Spotted like a quoll and heavy as a wombat.');
  await say('Old Nell: And on each front paw, a thumb claw like a sickle. She reckoned it could split a gum tree in one swipe.');
  await say('Old Nell: It sleeps under a red gorge, way up north, and only wakes when the land needs it.');
  await say('Old Nell: Folk see the stripes on a Thylakit and think it must be the old lion\'s baby. Nah. Different mob altogether.');
  await say('Old Nell: Anyone who goes digging for that lion wants to be careful what they wake.');
  healParty(); await Sound.jingle('j_heal');
  await say('Your Wildlings dozed off by the fire. They look completely rested!');
  await gift('super', 2, 'Old Nell: Take these for the road. {P} received 2 Super Tonics!');
  await say('Old Nell: Go on, then. Opal Ridge is just up the track. I\'ll keep the fire going for anyone passing through.');
  G.flags.evDrover = true;
}
addTrigger('route4', { x: 2, y: 8, w: 18, h: 1, cond: () => !G.flags.evDrover, run: () => droverYarn() });

/* --- Opal > Thunderhead: storm rescue on the Monsoon Track ----------------- */
async function stormRescue() {
  Game.shake = 16; sfx('super');
  await say('CRACK! Lightning splits a gum tree beside the track, and half of it comes crashing down!');
  const s = spawnNear('stormSpark', { mon: 'sugaspark', still: true }, [[2, -2], [-2, -2], [2, -1], [-2, -1]]);
  cry('sugaspark');
  await say('A family of Sugasparks tumbles out of the broken branches, squeaking in fright.');
  const g = spawnNear('stormGrunt', { look: 'grunt' }, [[0, -3], [3, -3], [-3, -3], [3, 0], [-3, 0]]);
  await say('Grunt: Ha! Free Wildlings, delivered by the storm! Into the sack you go!');
  await emote(g); await approach(g);
  await say('Grunt: Oi! This is official Snare Gang salvage, kid. Hop it!');
  if (!await beatBattle('stormGrunt', ['stormGrunt', 'stormSpark'])) return;
  sfx('run'); await vanish('stormGrunt');
  faceTo(World.player, s);
  await say('The Sugasparks glide up into a tree that\'s still standing. One of them stays behind...');
  await approach(s);
  await say('It scampers up your arm and curls round your neck, crackling happily.');
  World.removeEnt('stormSpark');
  if (await ask('The little Sugaspark wants to come with you. Take it along?') === 0) await giftMon('sugaspark', 25, 'The Sugaspark chirps and snuggles into your collar!');
  else await say('You lift it gently back into the tree. It waves a tiny paw goodbye.');
  G.flags.evStorm = true;
}
addTrigger('route5', routeRow(22, 'evStorm', () => stormRescue()));

/* --- Thunderhead > Fernvale: logging camp on the Rainforest Walk ----------- */
async function loggingCamp() {
  sfx('bump'); await wait(10); sfx('bump');
  await say('The whine of a chainsaw is echoing through the rainforest...');
  const f = spawnNear('foreman', { look: 'foreman' }, [[0, -3], [2, -3], [-2, -3], [3, 0], [-3, 0]]);
  spawnNear('logGrunt', { look: 'grunt', dir: 'up' }, [[2, -3], [-2, -3], [3, -2], [-3, -2], [3, 0]]);
  await say('Snare Gang loggers are sawing into a giant strangler fig. Wildlings are fleeing from its branches!');
  await emote(f); await approach(f);
  await say('Foreman: Keep cutting, you lot! The boss wants a hundred new cages by Friday, and cages need timber!');
  await say('Foreman: And who are YOU meant to be? The fig fairy? Clear off!');
  if (!await beatBattle('foreman', ['foreman', 'logGrunt'])) return;
  await say('Foreman: Fine! FINE! Pack it up, lads. This fig\'s more trouble than it\'s worth.');
  sfx('run'); await vanish('foreman', 'logGrunt');
  await say('The loggers flee. One by one, the Wildlings creep back into the old fig\'s branches.');
  cry('cassowlet'); await wait(20); cry('fronglet');
  await gift('swift', 3, 'The loggers left a box behind. {P} found 3 Swift Charms!');
  G.flags.evLogging = true;
}
addTrigger('route6', routeRow(22, 'evLogging', () => loggingCamp()));
// (routes 5 to 9 grow 28 rows longer in dungeons.js, which moves people placed here along with the triggers)
// the loggers are already at work when you hear the saw: one cutting into the tree at the edge of the track, the foreman watching
standFor('route6', { id: 'logGrunt', x: 5, y: 19, dir: 'up', look: 'grunt', cond: () => !G.flags.evLogging, text: ['The grunt is too busy sawing to hear you.'] });
standFor('route6', { id: 'foreman', x: 8, y: 19, dir: 'left', look: 'foreman', cond: () => !G.flags.evLogging, talk: () => loggingCamp() });

/* --- Thunderhead > Fernvale: Banksia visits Fernvale ----------------------- */
async function banksiaVisit() {
  const b = spawnNear('banksiaF', { look: 'banksia' }, [[0, -3], [2, -3], [-2, -3], [0, -2]]);
  await emote(b); await approach(b);
  await say('Banksia: {P}! There you are! I came up to Fernvale to search the old ranger archives.');
  await say('Banksia: I found a ranger\'s journal from a hundred years ago. It describes the Thylarion: a spotted coat, heavy shoulders, and a great hooked thumb claw.');
  await say('Banksia: That\'s nothing like a Thylakit. Whatever Crake believes, those little stripes aren\'t its descendants.');
  await say('Banksia: But enough reading! I gave you your very first Wildling. Let me see how far you\'ve both come!');
  const res = await startBattle({ trainer: 'banksiaB', noWhiteout: true });
  if (res !== 'win') { await vanish('banksiaF'); return; }
  await say('Banksia: Oh, well done! You\'ve become a real ranger, {P}.');
  const third = STARTERS.find(s => s !== G.starter && s !== G.rivalStarter);
  if (third) {
    await say('Banksia: I brought someone with me. Of the three Wildlings at my Sanctuary, this one never found a trainer.');
    await say('Banksia: I think it\'s been waiting for you.');
    await giftMon(evolvedFor(third, 30), 30, `{P} received ${SPECIES[evolvedFor(third, 30)].name} from Banksia!`);
  }
  await say('Banksia: Corella\'s Lodge is just up the hill. Give her my best!');
  await vanish('banksiaF');
  G.flags.evBanksia = true;
}
addTrigger('fernvale', { x: 2, y: 17, w: 20, h: 1, cond: () => !G.flags.evBanksia, run: () => banksiaVisit() });

/* --- Fernvale > Mangrove: Old Saltjaw on the Mangrove Boardwalk ------------ */
async function oldSaltjaw() {
  spawnNear('oldCroc', { mon: 'saltjaw', still: true }, [[0, -2], [0, -3], [2, -2], [-2, -2], [2, 0]]);
  await say('Something enormous is lying across the boardwalk up ahead...');
  cry('saltjaw'); Game.shake = 10;
  await say('It\'s a gigantic old Saltjaw, crusted with barnacles and river weed! The locals call it Old Mossback.');
  await say('Old Mossback opens one golden eye... and lunges!');
  const res = await startBattle({ wild: makeMon('saltjaw', 38, ['riptide', 'burrowbash', 'billsplash', 'stare']), music: 'leader' });
  if (res === 'lose') { World.removeEnt('oldCroc'); return; }
  if (res === 'caught') { World.removeEnt('oldCroc'); await say('Bazza the croc spotter will never believe this. You bonded with Old Mossback!'); }
  else { await say('Old Mossback slides off the boardwalk and sinks into the mangroves with a mighty splash.'); sfx('run'); await vanish('oldCroc'); }
  G.flags.evSaltjaw = true;
}
addTrigger('route7', routeRow(22, 'evSaltjaw', () => oldSaltjaw()));
// Old Mossback is already sprawled across the track up ahead
standFor('route7', { id: 'oldCroc', x: 11, y: 19, dir: 'down', mon: 'saltjaw', still: true, cond: () => !G.flags.evSaltjaw, talk: () => oldSaltjaw() });

/* --- Mangrove > Cinder: Kestrel's second test on Ashfall Road -------------- */
async function kestrelAsh() {
  Game.shake = 12; sfx('super');
  await say('The ground shudders. Far off, the volcano coughs a plume of ash into the sky.');
  const k = spawnNear('kestrel2', { look: 'kestrel' }, [[0, -3], [2, -3], [-2, -3], [3, 0], [-3, 0]]);
  await emote(k); await approach(k);
  await say('Kestrel: {P}! Good timing. I\'ve been helping the fire rangers move Wildlings away from the lava flows.');
  await say('Kestrel: You\'ve picked up a few badges since the coast road. Let\'s see if you\'ve kept up the hard work.');
  if (!await beatBattle('kestrelB', ['kestrel2'])) return;
  await say('Kestrel: Ha! You\'re getting dangerous.');
  await say('Kestrel: Listen. I\'ve been tracking Crake for a year. He has the whole Snare Gang hunting stripes for some legend.');
  await say('Kestrel: But his Admin, Dusk, has been letting the odd Thylakit go. I don\'t think Dusk\'s heart is in it any more.');
  await gift('super', 3, 'Kestrel: Take these. Cinder Plains is just up the road. {P} received 3 Super Tonics!');
  await vanish('kestrel2');
  G.flags.evKestrel2 = true;
}
addTrigger('route8', routeRow(22, 'evKestrel2', () => kestrelAsh()));

/* --- Cinder > Harbour: Dusk's tip-off on the Coastline Highway ------------- */
async function duskTip() {
  const d = spawnNear('duskT', { look: 'admin' }, [[0, -3], [2, -3], [-2, -3], [3, 0], [-3, 0]]);
  await emote(d); await approach(d);
  await say('Dusk: Ranger. I was hoping you\'d come this way.');
  await say('Dusk: I meant it when I said I was done with the Snare Gang. So here\'s something useful.');
  await say('Dusk: Crake\'s last crew is at the Harbour Heights docks, loading crates of snared Thylakits onto a ship.');
  await say('Dusk: This is the master key for the cages. I... borrowed it on my way out.');
  G.flags.cageKey = true; await Sound.jingle('j_item');
  await say('{P} received the Cage Key!');
  await say('Dusk: I can\'t be seen down there. Half the gang would love to get their hands on a traitor.');
  await say('Dusk: Set them free, ranger. Every last one.');
  await vanish('duskT');
  G.flags.evDuskTip = true;
}
addTrigger('route9', routeRow(22, 'evDuskTip', () => duskTip()));
// Dusk is waiting beside the road for you
standFor('route9', { id: 'duskT', x: 12, y: 19, dir: 'down', look: 'admin', cond: () => !G.flags.evDuskTip, talk: () => duskTip() });

/* --- Cinder > Harbour: the dock raid in Harbour Heights -------------------- */
async function dockRaid() {
  await say('Down by the wharf, Snare Gang grunts are hauling crates towards a waiting ship...');
  const q = spawnNear('qmaster', { look: 'quarter' }, [[0, -3], [1, -3], [-1, -3]]);
  const kits = [];   // the crates (they're already stacked on the wharf, see below)
  for (const [i, offs] of [[0, [[-3, -4], [-4, -4], [-3, -5]]], [1, [[3, -4], [4, -4], [3, -5]]], [2, [[0, -5], [1, -5], [-1, -5]]]]) {
    kits.push(spawnNear('cageKit' + i, { mon: 'thylakit', still: true, caged: true }, offs).id);
  }
  await say('Every crate has bars on the front. Small striped faces peer out from inside.');
  await emote(q); await approach(q);
  await say('Quartermaster: The ranger brat! The boss said you\'d turn up. Last crew, last shipment, and you are NOT ruining it!');
  if (!await beatBattle('qmaster', ['qmaster', 'dockGrunt'].concat(kits))) return;
  if (G.flags.raidAsh) await say('Quartermaster: Ha! Too late anyway. The special cargo went up the Alpine Way hours ago. The boss is waiting at Divide Peak!');
  sfx('run'); await vanish('qmaster', 'dockGrunt');
  await say('{P} took out the Cage Key and went from crate to crate...');
  // walk up to each crate in turn and open it; the last little one stays put
  const lastKit = kits[kits.length - 1];
  for (const id of kits) {
    const k = World.ent(id); if (!k) continue;
    await walkUpTo(k); sfx('door'); cry('thylakit'); await wait(18);
    if (id !== lastKit) World.removeEnt(id); else k.caged = false;
  }
  await say('The crate doors swing open one by one. The Thylakits scramble out and scatter through the streets towards the bush.');
  await say('All except one. It sits at your feet, its striped tail thumping on the boards.');
  const take = await ask('The Thylakit doesn\'t want to leave you. Take it along?') === 0;
  World.removeEnt(lastKit);
  if (take) await giftMon('thylakit', 38, 'The Thylakit yips and bounds to your side!');
  else await say('You point it towards the bush. It looks back once, then trots away.');
  const r = spawnNear('dockRanger', { look: 'ranger' }, [[0, -3], [2, -3], [-2, -3], [3, 0], [-3, 0]]);
  await say('A ranger comes running down the wharf.');
  await emote(r); await approach(r);
  await say(G.flags.raidAsh && !G.flags.crakeFinal
    ? 'Ranger: Good work, {P}! We\'ll impound that ship. Rocco went up the Alpine Way after the Keeper truck. The west road is open now. Go and help him!'
    : 'Ranger: Good work, {P}! We\'ll impound that ship. Rocco will want to hear about this. His Lodge is just up the street.');
  await vanish('dockRanger');
  G.flags.evDocks = true;
}
// the gang is on the wharf in the south-west corner of town, loading crates for the ship at the jetty. You walk in
// past it from Lighthouse Road, so the raid starts a few steps into town (or on the way down from the north).
// The docks are only dug in townlife.js, after this file, so the scene is put in place when the first map loads
{
  const on = () => !G.flags.evDocks && !!G.flags.evDuskTip;
  let set = false;
  const _load = World.load;
  World.load = function (...a) { if (!set) { set = true; dockScene(on); } return _load.apply(this, a); };
}
function dockScene(on) {
  addTrigger('harbour', { x: 2, y: 19, w: 20, h: 7, cond: on, run: () => dockRaid() });
  standFor('harbour', { id: 'qmaster', x: 10, y: 21, dir: 'left', look: 'quarter', cond: on, talk: () => dockRaid() });
  standFor('harbour', { id: 'dockGrunt', x: 10, y: 24, dir: 'left', look: 'grunt', cond: on, text: ['Grunt: Can\'t stop, kid. These crates won\'t load themselves.'] });
  for (const [i, y] of [[0, 21], [1, 22], [2, 23]]) standFor('harbour', { id: 'cageKit' + i, x: 9, y, dir: 'right', mon: 'thylakit', still: true, caged: true, cond: on,
    text: ['A crate with bars on the front. A small striped face peers out from inside.'] });
}

