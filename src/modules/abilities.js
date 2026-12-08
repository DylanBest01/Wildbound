'use strict';
/* =========================================================
   WILDBOUND — abilities.js
   Every Wildling has one ability that works by itself in battle.
   - ABILITY_FAM gives each line (by art family) its ability; ABILITY_SP overrides single
     species; any line not listed falls back on its first type (ABILITY_TYPE).
   - `hint` is the short, vague line on the summary screen.
   - The battle hooks are added to Battle.prototype at the bottom; battle.js calls them.
   Night means the device clock reads 7pm to 6am (the game has no clock of its own).
   ========================================================= */
const ABILITIES = {
  thickhide: { name: 'Thick Hide', hint: 'Its hide dulls blows.' },            // physical damage taken x0.85
  quillguard: { name: 'Quill Guard', hint: 'Touching it stings.' },            // physical attackers lose 1/12 of their HP
  pouchsnack: { name: 'Pouch Snack', hint: 'Snacks now and then.' },           // heals 1/8 at the end of every third turn
  burrower: { name: 'Burrower', hint: 'At home in the dirt.' },                // Earth moves never miss; first hit taken each battle halved
  venomgland: { name: 'Venom Gland', hint: 'Its venom runs strong.' },         // Venom moves poison twice as often (20% if they never did)
  warningcolours: { name: 'Warning Colours', hint: 'Its colours scare foes.' }, // foe's Attack -1 when it comes out
  camouflage: { name: 'Camouflage', hint: 'Hard to see clearly.' },            // foe's moves x0.9 accuracy
  nighteyes: { name: 'Night Eyes', hint: 'Sharp in the dark.' },               // never misses in caves or at night
  swooper: { name: 'Swooper', hint: 'Quick to strike first.' },                // moves first on the battle's first turn
  packhunter: { name: 'Pack Hunter', hint: 'Braver with friends.' },           // x1.2 damage while another ally can fight
  dropbear: { name: 'Drop Bear', hint: 'Strikes from above.' },                // its first attack after coming out is a critical hit
  firestarter: { name: 'Fire Starter', hint: 'Fire fuels its spirit.' },       // +15% Grit when hit by a Blaze move
  bushfireborn: { name: 'Bushfire Born', hint: 'Burns hotter when hurt.' },    // Blaze moves x1.3 below half HP
  salthardy: { name: 'Salt Hardy', hint: 'Weathers sea and ice.' },            // Reef and Frost damage taken x0.5
  stormrider: { name: 'Storm Rider', hint: 'Storms don\'t faze it.' },         // Volt moves can't paralyse it, and a Volt hit raises its Speed
  coldblooded: { name: 'Coldblooded', hint: 'Loves a warm day.' },             // Speed +1 after each turn in the sun or on sand
  hivemind: { name: 'Hive Mind', hint: 'Toughens as it\'s hit.' },             // Defence +1 each time it's hit
  drone: { name: 'Drone', hint: 'Its hum makes you sleepy.' },                 // its sound moves may put the foe to sleep (25%)
  dreaming: { name: 'Dreaming', hint: 'Spirit moves soothe it.' },             // using a Spirit move heals 1/10
  // signatures
  opalshift: { name: 'Opal Shift', hint: 'Its opal back changes.' },           // becomes the type of the move it uses (battle.js)
  boomerang: { name: 'Boomerang Return', hint: 'Its throws come back.' },      // Rangback hits again at the end of the next turn
  eskychill: { name: 'Esky Chill', hint: 'Stays cold inside.' },               // can't be burned; physical attackers may be frostbitten (Speed -1)
  billyboil: { name: 'Billy Boil-Over', hint: 'Boils over when low.' },        // the first time it drops below 1/3 HP, heals 1/3
  minmin: { name: 'Min Min Lure', hint: 'Hard to get away from.' },            // you can't run from it
  billabongdread: { name: 'Billabong Dread', hint: 'Its boom chills foes.' },  // Bunyawl: foe's Attack, Magic and Speed -1 when it comes out
  apexfury: { name: 'Apex Fury', hint: 'Wounds only anger it.' }               // Thylarion: below half HP, all its stats +1 (once a battle)
};
const ABILITY_FAM = {
  // Thick Hide
  croc: 'thickhide', turtle: 'thickhide', diprotodon: 'thickhide', whaleshark: 'thickhide', cassowary: 'thickhide', berg: 'thickhide', snowgum: 'thickhide',
  // Quill Guard
  echidna: 'quillguard', devil: 'quillguard',
  // Pouch Snack
  roo: 'pouchsnack', quokka: 'pouchsnack', koala: 'pouchsnack', pygmypossum: 'pouchsnack',
  // Burrower
  marsupialmole: 'burrower', earthworm: 'burrower', wombat: 'burrower', longneck: 'burrower', soak: 'burrower',
  // Venom Gland
  taipan: 'venomgland', funnelweb: 'venomgland', jelly: 'venomgland', seakrait: 'venomgland', platy: 'venomgland', bombardier: 'venomgland',
  // Warning Colours
  octopus: 'warningcolours', toad: 'warningcolours', clownfish: 'warningcolours', nudibranch: 'warningcolours', peacockspider: 'warningcolours',
  // Camouflage
  leafinsect: 'camouflage', frogmouth: 'camouflage', python: 'camouflage', cuttlefish: 'camouflage', seadragon: 'camouflage', butterfly: 'camouflage',
  frog: 'camouflage', ghostgum: 'camouflage', numbat: 'camouflage',
  // Night Eyes
  tasdevil: 'nighteyes', bilby: 'nighteyes', ghostbat: 'nighteyes', flyingfox: 'nighteyes', glowworm: 'nighteyes', firefly: 'nighteyes', bogong: 'nighteyes',
  aurora: 'nighteyes', hoist: 'nighteyes', blackswan: 'nighteyes',
  // Swooper
  magpie: 'swooper', eagle: 'swooper', kooka: 'swooper', dragonfly: 'swooper', emu: 'swooper', dustdevil: 'swooper',
  // Pack Hunter, Drop Bear
  dingo: 'packhunter', thylacine: 'packhunter', dropbear: 'dropbear',
  // Fire Starter, Bushfire Born
  grasstree: 'firestarter', beetle: 'firestarter', firehawk: 'bushfireborn', frill: 'bushfireborn',
  // Salt Hardy
  sealion: 'salthardy', mudcrab: 'salthardy', seastar: 'salthardy', dugong: 'salthardy', penguin: 'salthardy', manta: 'salthardy', pelican: 'salthardy',
  barramundi: 'salthardy', icypole: 'salthardy',
  // Storm Rider, Coldblooded, Hive Mind, Drone, Dreaming
  stormcloud: 'stormrider', windmill: 'stormrider', glider: 'stormrider',
  goanna: 'coldblooded', dragon: 'coldblooded', skink: 'coldblooded',
  termites: 'hivemind', bullant: 'hivemind',
  didgeridoo: 'drone', cicada: 'drone', humpback: 'drone',
  yowie: 'dreaming', fallenstar: 'dreaming', ochre: 'dreaming',
  // signatures
  opalgecko: 'opalshift', boomerang: 'boomerang', esky: 'eskychill', billy: 'billyboil', minmin: 'minmin', bunyip: 'billabongdread', thylarion: 'apexfury'
};
const ABILITY_SP = { moonhowl: 'dreaming', bunyawl: 'billabongdread', thylarion: 'apexfury', scoriath: 'bushfireborn' };
const ABILITY_TYPE = {
  Plain: 'pouchsnack', Bush: 'camouflage', Blaze: 'bushfireborn', Reef: 'salthardy', Sky: 'swooper', Earth: 'burrower',
  Volt: 'stormrider', Venom: 'venomgland', Brawl: 'thickhide', Spirit: 'nighteyes', Frost: 'salthardy', Apex: 'thickhide'
};
function abilityOf(m) {
  const id = typeof m === 'string' ? m : m && m.sp, S = SPECIES[id];
  if (!S) return null;
  if (S.ability) return S.ability;
  if (S.opalShift) return 'opalshift';
  return ABILITY_SP[id] || ABILITY_FAM[S.art && S.art[0]] || ABILITY_TYPE[S.types[0]] || null;
}
// songs, hums, howls, drones and the like
const SOUND_MOVE = /\b(Song|Hum|Howl|Drone|Wail|Echo|Roar|Cackle|Chorus|Croak|Call|Screech|Chirp)\b/;
const isSoundMove = mv => SOUND_MOVE.test(mv.name);
const INDOOR_BG = ['indoor', 'lodge', 'dojo', 'council', 'cinema'], CAVE_BG = ['grotto', 'icecave', 'mine'], SAND_BG = ['dry', 'beach'];
const nightNow = () => { const h = new Date().getHours(); return h >= 19 || h < 6; };

Object.assign(Battle.prototype, {
  ab(side) { const m = side === 'me' ? this.me : this.foe; return m ? abilityOf(m) : null; },
  monOf(side) { return side === 'me' ? this.me : this.foe; },
  isCave() { return CAVE_BG.includes(this.bgKind) || !!(MAPS[World.id] && MAPS[World.id].cave); },
  isDark() { return this.isCave() || this.bgKind === 'night' || nightNow(); },
  isSunny() { if (INDOOR_BG.includes(this.bgKind) || this.isCave()) return false; return SAND_BG.includes(this.bgKind) || (this.bgKind !== 'night' && !nightNow()); },
  // true the first time it's asked for this Wildling and key in this battle
  oncePer(m, key) {
    this.abOnce = this.abOnce || new Map();
    let s = this.abOnce.get(m); if (!s) this.abOnce.set(m, s = new Set());
    if (s.has(key)) return false; s.add(key); return true;
  },
  // raise or lower one or more stats; one message for the lot unless msg is false
  async abStat(target, keys, n, msg = true) {
    const st = this.st[target], changed = [];
    for (const k of [].concat(keys)) { const old = st[k] || 0, nw = clamp(old + n, -6, 6); if (nw !== old) { st[k] = nw; changed.push(STAT_NAME[k]); } }
    if (!changed.length) return false;
    await this.statFx(target, n > 0);
    if (msg) {
      const list = changed.length > 1 ? changed.slice(0, -1).join(', ') + ' and ' + changed[changed.length - 1] : changed[0];
      await this.say(`${this.nm(target)}'s ${list} ${n > 0 ? 'rose' : 'fell'}!`, 50);
    }
    return true;
  },
  // when a Wildling comes out (battle.js calls this once both sides are on the field)
  async onEnter(side) {
    const m = this.monOf(side), other = side === 'me' ? 'foe' : 'me', o = this.monOf(other);
    if (!m || m.hp <= 0) return;
    (this.fresh = this.fresh || {})[side] = true;
    if (!o || o.hp <= 0) return;
    const a = abilityOf(m);
    if (a === 'warningcolours') {
      this.burst(side, '#f8d040', 12);
      await this.say(`${this.nm(side)} flashed its warning colours!`, 50);
      await this.abStat(other, 'atk', -1);
    } else if (a === 'billabongdread') {
      Game.shake = 10; sfx('status');
      await this.say(`A deep boom rolled out of the billabong! ${this.nm(other)} is filled with dread!`, 60);
      await this.abStat(other, ['atk', 'mag', 'spd'], -1);
    }
  },
  // damage multiplier from both sides' abilities, plus Drop Bear's pounce and Burrower's first-hit shield
  abMul(side, ds, mv) {
    const att = this.monOf(side), def = this.monOf(ds), a = abilityOf(att), d = abilityOf(def), phys = moveCat(mv) === 'phys';
    let mul = 1, burrow = false;
    if (a === 'packhunter' && (side === 'me' ? G.party : this.foeParty).some(x => x !== att && x.hp > 0)) mul *= 1.2;
    if (a === 'bushfireborn' && mv.type === 'Blaze' && att.hp < maxHP(att) / 2) mul *= 1.3;
    if (d === 'thickhide' && phys) mul *= 0.85;
    if (d === 'salthardy' && (mv.type === 'Reef' || mv.type === 'Frost')) mul *= 0.5;
    if (d === 'burrower' && this.oncePer(def, 'burrow')) { mul *= 0.5; burrow = true; }
    return { mul, crit: a === 'dropbear' && !!(this.fresh && this.fresh[side]), burrow };
  },
  // accuracy: Infinity means it can't miss
  abAim(side, mv) {
    const a = this.ab(side), d = this.ab(side === 'me' ? 'foe' : 'me');
    if (a === 'nighteyes' && this.isDark()) return Infinity;
    if (a === 'burrower' && mv.type === 'Earth') return Infinity;
    return d === 'camouflage' ? 0.9 : 1;
  },
  // Venom Gland: Venom moves poison twice as often, and ones that never could get a 20% chance
  abSec(side, mv) {
    if (this.ab(side) !== 'venomgland' || mv.type !== 'Venom') return mv.sec;
    if (!mv.sec) return { status: 'psn', p: 0.2 };
    return mv.sec.status === 'psn' ? Object.assign({}, mv.sec, { p: Math.min(1, mv.sec.p * 2) }) : mv.sec;
  },
  // after a damaging hit lands: the target's Hive Mind, Fire Starter, Quill Guard and Esky Chill
  async afterHit(side, ds, mv, dmg) {
    const att = this.monOf(side), def = this.monOf(ds), d = abilityOf(def), phys = moveCat(mv) === 'phys';
    if (this.fresh) this.fresh[side] = false;
    if (dmg <= 0) return;
    if (def.hp > 0) {
      if (d === 'hivemind' && (this.st[ds].def || 0) < 6) { await this.say(`The hive rallied around ${this.nm(ds)}!`, 40); await this.abStat(ds, 'def', 1); }
      // Volt types can't be paralysed anyway, so Storm Rider also rides the lightning to more Speed
      if (d === 'stormrider' && mv.type === 'Volt' && (this.st[ds].spd || 0) < 6) { await this.say(`${this.nm(ds)} rode the storm!`, 40); await this.abStat(ds, 'spd', 1); }
      if (d === 'firestarter' && mv.type === 'Blaze' && gritOf(def) < gritMax(def)) {
        const g = gainGrit(def, 15); this.burst(ds, '#f0a830', 8);
        await this.say(`The flames fired ${this.nm(ds)} up! (+${g} ${GRIT})`, 50);
      }
    }
    if (phys && att.hp > 0) {
      if (d === 'quillguard') {
        const h = Math.min(att.hp, Math.max(1, Math.floor(maxHP(att) / 12)));
        att.hp -= h; this.blink(side); await this.animHP(side, att.hp);
        await this.say(`${this.nm(side)} got a faceful of ${this.nm(ds)}'s spines!`, 50);
        await this.lowHP(side);
      } else if (d === 'eskychill' && chance(0.3)) {
        this.burst(side, '#c8f0ff', 10);
        await this.say(`${this.nm(side)} got frostbitten on ${this.nm(ds)}'s icy lid!`, 50);
        await this.abStat(side, 'spd', -1);
      }
    }
    await this.lowHP(ds);
  },
  // after the attacker's move has landed: Drone and Dreaming
  async afterMove(side, ds, mv) {
    const att = this.monOf(side), def = this.monOf(ds), a = abilityOf(att);
    if (!att || att.hp <= 0) return;
    if (a === 'drone' && isSoundMove(mv) && def && def.hp > 0 && !def.status && chance(0.25)) {
      await this.say(`${this.nm(side)}'s low drone is making ${this.nm(ds)} drowsy...`, 50);
      await this.applyEffect(side, ds, { status: 'slp' }, true);
    }
    if (a === 'dreaming' && mv.type === 'Spirit' && att.hp < maxHP(att)) {
      const h = Math.min(maxHP(att) - att.hp, Math.max(1, Math.floor(maxHP(att) / 10)));
      att.hp += h; sfx('heal'); this.burst(side, '#e8dcff', 8); await this.animHP(side, att.hp);
      await this.say(`${this.nm(side)}'s spirit settled. It recovered a little HP!`, 50);
    }
  },
  // whenever it loses HP: Billy Boil-Over and Thylarion's Apex Fury (each once a battle)
  async lowHP(side) {
    const m = this.monOf(side); if (!m || m.hp <= 0) return;
    const a = abilityOf(m), mx = maxHP(m);
    if (a === 'billyboil' && m.hp < mx / 3 && this.oncePer(m, 'boil')) {
      m.hp += Math.min(mx - m.hp, Math.floor(mx / 3)); sfx('heal'); this.burst(side, '#f0f0f8', 14); await this.animHP(side, m.hp);
      await this.say(`${this.nm(side)} boiled over and got its strength back!`, 50);
    }
    if (a === 'apexfury' && m.hp < mx / 2 && this.oncePer(m, 'fury')) {
      Game.shake = 12;
      await this.say(`${this.nm(side)} let out an ancient roar! Its fury is rising!`, 50);
      await this.abStat(side, ['atk', 'def', 'mag', 'wrd', 'spd'], 1, false);
      await this.say(`All of ${this.nm(side)}'s stats rose!`, 50);
    }
  },
  // end of each turn: Pouch Snack and Coldblooded
  async abEndTurn() {
    for (const side of ['me', 'foe']) {
      const m = this.monOf(side); if (!m || m.hp <= 0) continue;
      const a = abilityOf(m);
      if (a === 'pouchsnack' && this.turnN % 3 === 0 && m.hp < maxHP(m)) {
        m.hp += Math.min(maxHP(m) - m.hp, Math.max(1, Math.floor(maxHP(m) / 8))); sfx('heal'); await this.animHP(side, m.hp);
        await this.say(`${this.nm(side)} nibbled a snack it had tucked away!`, 50);
      }
      if (a === 'coldblooded' && this.isSunny() && (this.st[side].spd || 0) < 6) {
        await this.say(`${this.nm(side)} soaked up the warmth!`, 40);
        await this.abStat(side, 'spd', 1);
      }
    }
  }
});

