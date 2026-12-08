'use strict';
/* =========================================================
   FAST TRAVEL: the Sky Whistle
   Leader Corella gives it with the Wing Badge (Lodge 5, Fernvale). Choose FLY from
   the field menu anywhere under the open sky, pick a town on the map, and an Aquilarch
   from the Canopy Lodge flock carries you there. You land outside the town's Ranger
   Station (outside the Sanctuary in Wattle Creek, which has no station).
   It never gets you past the story:
     - only towns you've already been to are on the map, so nothing that opens later
       can be reached early (the Jacaranda blockade, Elderwood's escarpment, the Summit)
     - it can't reach you indoors (houses, stations, Lodges) or underground
     - while Banksia's raid call is on ("Ashen Heart first") it only flies to Cinder Plains
     - while Crake has the Three on Divide Peak it only flies to Harbour Heights, and it
       won't come for you on the mountain itself
   A landing runs the town's arrival events, the same as walking in.
   Old saves: the fifth badge brings the whistle, and the towns behind your badges count
   as visited, along with the town you saved in and your last Ranger Station.
   ========================================================= */

/* --- the whistle ----------------------------------------------------------------------- */
ITEMS.whistle = { name: 'Sky Whistle', kind: 'tool',
  desc: 'Corella\'s gift. Blow it outdoors and an Aquilarch will fly you to a town.',
  use: 'Choose FLY from the menu when you\'re outdoors, then pick a town you\'ve visited.' };
TOOL_FLAGS.whistle = 'skyWhistle';
// a silver whistle on a green cord (itemIcon draws anything in BADGE_ART first)
BADGE_ART.whistle = (p) => {
  p.ln([2, 3, 4, 8, 6, 11], 1, '#3a8a4a'); p.ln([14, 3, 12, 7], 1, '#3a8a4a');
  p.b(9, 10, 5, 3.4, '#9aa4b0'); p.b(9, 9.5, 4.2, 2.6, '#d8dee6'); p.r(4, 8, 4, 3, '#b8c0ca'); p.r(4, 8, 4, 1, '#eef2f6');
  p.ci(10, 10, 1.4, '#5a6470'); p.r(8, 8, 2, 1, '#ffffff');
};
async function giveWhistle() {
  if (G.flags.skyWhistle) return;
  await say('Corella: And one more thing. This is a Sky Whistle. Blow it anywhere under the open sky and an Aquilarch from my flock will come for you.');
  G.flags.skyWhistle = true;
  await Sound.jingle('j_item');
  await say('{P} received the Sky Whistle!');
  await say('Corella: It\'ll fly you to any town you\'ve already been to, and set you down outside the Ranger Station. Choose FLY from your menu.');
  await say('Corella: It won\'t come into caves or buildings, mind. Too cramped for those wings!');
}
function whistleSound() {
  if (!Sound.ac || Sound.muted) return;
  Sound.tone(1568, 2093, 0.16, 'p25', 0.05); Sound.tone(2093, 1760, 0.24, 'p25', 0.05, 0.18);
}

/* --- where it can land ------------------------------------------------------------------ */
// each town's Ranger Station (the Sanctuary in Wattle Creek); you land on the tile its door lets out onto
const FLY_STATION = {
  wattle: 'lab', billabong: 'stationB', galah: 'stationG', wildflower: 'stationWF', coral: 'stationC', opal: 'stationO',
  gibbersprings: 'stationGS', jacaranda: 'jcS', thunder: 'thunderS', fernvale: 'fernvaleS', elderwood: 'stationEW',
  mangrove: 'mangroveS', cinder: 'cinderS', gannet: 'stationGP', harbour: 'harbourS', summit: 'summitS'
};
const FLY_TOWN_OF = {};
for (const t in FLY_STATION) { FLY_TOWN_OF[t] = t; FLY_TOWN_OF[FLY_STATION[t]] = t; }
function flySpot(town) {
  const st = MAPS[FLY_STATION[town]], w = st && (st.warps || []).find(w => w.to === town);
  return w && MAPS[town] ? { map: town, x: w.tx, y: w.ty } : null;
}
// the town a region-map place stands for (Ranger's Summit is a post-game place, not a 't' town)
const flyKey = pl => pl.t || (pl.town && FLY_STATION[pl.maps[0]] ? pl.maps[0] : null);
const flyVisited = () => G.visited || (G.visited = {});

/* --- the story gates ---------------------------------------------------------------------- */
// Crake has the Three on Divide Peak: from the dock raid until he's beaten
const climaxOn = () => !!(G.flags.evDocks && G.flags.raidAsh && !G.flags.crakeFinal && !G.flags.badge8);
const FLY_MOUNTAIN = ['alpineway', 'peak1', 'peak2', 'peak3', 'dividepeak'];
// when the story needs you somewhere, the one town the Aquilarch will still fly to
function flyOnly() {
  if (raidOn()) return { town: 'cinder', why: 'Banksia\'s orders: Ashen Heart first! Until you\'ve checked on the Burn Keeper, the Aquilarch will only fly you to Cinder Plains.' };
  if (climaxOn()) return { town: 'harbour', why: 'Crake has the Three on Divide Peak! Until he\'s stopped, the Aquilarch will only fly you to Harbour Heights, at the foot of the Alpine Way.' };
  return null;
}
// why the whistle can't be used right here, or null
function flyHereBlock() {
  const d = World.def;
  if (climaxOn() && FLY_MOUNTAIN.includes(World.id)) return 'Crake has the Three at the top of Divide Peak, and Rocco and Kestrel are counting on you. This is no time to fly away!';
  if (d.indoor) return 'There\'s no room for an Aquilarch in here. Go outside first.';
  if (d.cave || CAVE_BG.includes(d.bg)) return 'The whistle echoes off the rock, but no Aquilarch can reach you down here. Get back out under the sky first.';
  return null;
}

/* --- the map: pick a town ------------------------------------------------------------------- */
class FlyMapUI {
  constructor(start, only) {
    this.post = !!(G.flags.crakeFinal && G.flags.badge8);
    const all = REACH_PLACES.filter(pl => !pl.post || this.post);
    this.here = all[placeOfMap(all, World.id)] || null;
    this.only = only;
    // a town whose arrival event is still waiting (it plays as you walk in) can't be flown to,
    // or landing north of it would skip the story
    const pending = { mangrove: () => !G.flags.rival4, cinder: () => !G.flags.dusk2 };
    this.towns = all.filter(pl => { const k = flyKey(pl); return k && flyVisited()[k] && flySpot(k) && !(pending[k] && pending[k]()); });
    // the ring moves freely and picks up the visited towns; it starts on the town you're nearest
    const spots = this.towns.map(placePos);
    this.cur = new ReachPointer(spots, spots[Math.max(0, this.towns.findIndex(pl => flyKey(pl) === start))]);
  }
  // the town inside the ring (-1 for none)
  get i() { return this.cur.i; }
  set i(k) { this.cur.jump(k); }
  blocked(pl) { return !!this.only && flyKey(pl) !== this.only.town; }
  update() {
    this.cur.update();
    if (inp.ok()) {
      const pl = this.towns[this.i];
      // nowhere picked, a closed town or the one you're in: say why over the map and stay on it
      if (!pl) sfx('deny');
      else if (this.blocked(pl)) { sfx('deny'); say(this.only.why); }
      else if (World.id === flyKey(pl)) { sfx('deny'); say(`You're already in ${pl.name}!`); }
      else { sfx('blip'); closeUI(this, this.i); }
    } else if (inp.back()) { sfx('back'); closeUI(this, -1); }
  }
  draw() {
    paperBg('SKY WHISTLE: WHERE TO?');
    drawBox(2, 20, 252, 128, { fill: '#5a9ad0' });
    drawReachMap(this.post);
    const blink = (Game.frame >> 4) & 1;
    // visited towns, in their usual colours, or grey when the story says not now
    this.towns.forEach(pl => reachMarker(...placePos(pl), reachKind(pl), this.blocked(pl) ? '#a8a098' : null));
    // where you're standing now blinks white
    if (this.here && blink) reachMarker(...placePos(this.here), reachKind(this.here), '#ffffff');
    this.cur.draw();
    const pl = this.towns[this.i];
    drawBox(2, 150, 252, 40);
    if (!pl) {
      drawText('Arrows: move the ring', 12, 158, C.soft, null);
      drawText('Put it on a town you\'ve visited.', 12, 171, C.soft, null, FONT_SM);
      return;
    }
    drawText(pl.name, 12, 158, C.ink, C.shadow);
    const tag = World.id === flyKey(pl) ? 'YOU ARE HERE' : this.blocked(pl) ? 'NOT NOW' : 'A: FLY';
    drawTextR(tag, 244, 159, this.blocked(pl) ? '#b84a3a' : C.sel, null, FONT_SM);
    wrapText(pl.blurb, 232, FONT_SM).slice(0, 2).forEach((l, k) => drawText(l, 12, 171 + k * 8, C.soft, null, FONT_SM));
  }
}

/* --- FLY, from the field menu: true once you've flown (the menu closes) --------------------- */
async function flyWhistle() {
  const no = flyHereBlock();
  if (no) { await say(no); return false; }
  const only = flyOnly();
  if (only && World.id === only.town) { await say(only.why); return false; }
  const start = only ? only.town : FLY_TOWN_OF[World.id];
  const ui = new FlyMapUI(start, only);
  if (!ui.towns.length) { await say('The Aquilarch doesn\'t know any towns to take you to yet.'); return false; }
  if (only && !ui.towns.some(pl => flyKey(pl) === only.town)) { await say(only.why); return false; }
  const k = await openUI(ui);
  if (k < 0) return false;
  const pl = ui.towns[k];
  await flyTo(flyKey(pl), pl.name);
  return true;
}
async function flyTo(town, name) {
  const s = flySpot(town), p = World.player;
  p.walking = false; p.frame = 0;
  whistleSound();
  await say('{P} blew the Sky Whistle!');
  await wait(16);
  spawnNear('flyBird', { mon: 'aquilarch', still: true, dir: 'down' }, [[1, 0], [-1, 0], [0, -1], [1, -1], [-1, -1], [0, 1]]);
  cry('aquilarch'); Game.shake = 4; sfx('run');
  await wait(24);
  await say('An Aquilarch swooped down out of the sky! {P} climbed onto its back...');
  await fadeOut(16);
  World.load(s.map, s.x, s.y, 'down');
  spawnNear('flyBird', { mon: 'aquilarch', still: true, dir: 'down' }, [[1, 0], [-1, 0], [1, 1], [-1, 1], [0, 1]]);
  await wait(12);
  await fadeIn(16);
  cry('aquilarch');
  await say(`...and the Aquilarch set {P} down in ${name}.`);
  sfx('run'); World.removeEnt('flyBird');
  await say('With a gust of its great wings, it wheeled away into the sky.');
  const d = MAPS[s.map];
  if (d.onEnter) await d.onEnter();
}

/* --- visited towns ------------------------------------------------------------------------- */
// a town counts as visited once you've stood in it or its Ranger Station
const _flyLoad = World.load;
World.load = function (id, x, y, dir) {
  _flyLoad.call(this, id, x, y, dir);
  const t = FLY_TOWN_OF[id];
  if (t && G) flyVisited()[t] = true;
};

/* --- old saves -------------------------------------------------------------------------- */
// each badge means you've walked through these towns to earn it
const FLY_BY_BADGE = {
  badge1: ['wattle', 'billabong', 'galah'], badge2: ['wildflower', 'coral'], badge3: ['opal'],
  badge4: ['gibbersprings', 'jacaranda', 'thunder'], badge5: ['fernvale'], badge6: ['elderwood', 'mangrove'],
  badge7: ['cinder'], badge8: ['gannet', 'harbour']
};
function flyCatchUp(g) {
  const v = g.visited || (g.visited = {}), f = g.flags || {};
  for (const b in FLY_BY_BADGE) if (f[b]) for (const t of FLY_BY_BADGE[b]) v[t] = true;
  if (f.champion) v.summit = true;
  for (const id of [g.map, g.lastHeal && g.lastHeal.map]) { const t = FLY_TOWN_OF[id]; if (t) v[t] = true; }
  if (f.badge5) f.skyWhistle = true;
  // the Lodge swap: the Lodge 5 leader is Corella now (she was Myrtle), so carry the win across
  if (g.trainers && g.trainers.myrtle) { g.trainers.corella = true; delete g.trainers.myrtle; }
}
(function migrateFlight() {
  const load0 = loadSave;
  loadSave = function () {
    const g = load0();
    if (g) flyCatchUp(g);
    return g;
  };
})();

