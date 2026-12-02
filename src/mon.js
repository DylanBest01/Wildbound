'use strict';
/* =========================================================
   WILDBOUND — mon.js
   Wildling creation, stats, experience, healing, game state.
   ========================================================= */
const SAVE_KEY = 'wildbound.save.v1';

function newGameState() {
  return {
    v: 1, name: 'Rowan', rival: 'Jarrah', party: [], box: [], bag: {}, money: 1500,
    flags: {}, seen: {}, caught: {}, trainers: {}, picked: {}, taken: {},
    map: 'home', x: 1, y: 3, dir: 'down',
    lastHeal: { map: 'home', x: 6, y: 4, dir: 'right' },
    starter: null, rivalStarter: null, time: 0
  };
}

const xpFor = l => l <= 1 ? 0 : Math.floor(0.8 * l * l * l);
function makeMon(sp, lvl, fixedMoves) {
  const m = {
    sp, lvl, xp: xpFor(lvl), status: null, moves: [],
    dv: { hp: rnd(16), atk: rnd(16), def: rnd(16), spd: rnd(16) }
  };
  if (fixedMoves) m.moves = fixedMoves.map(id => ({ id, pp: MOVES[id].pp }));
  else {
    const known = [];
    for (const [l, id] of SPECIES[sp].learn) if (l <= lvl && !known.includes(id)) known.push(id);
    m.moves = known.slice(-4).map(id => ({ id, pp: MOVES[id].pp }));
  }
  m.hp = maxHP(m);
  m.grit = gritMax(m);
  return m;
}
/* ---------------- Grit ----------------
   A Wildling's fighting spirit, used instead of per-move PP. It is a small pool
   (9 at level 5, 20 at level 50) and every move spends a set number of points:
   1 for the weakest attacks, up to 5 for the biggest, 2 for status moves.
   Grit does not come back on its own during a fight. A Wildling has to stop and
   catch its breath (half its Grit back, but it loses the turn), only a little
   returns after each battle, and Billy Tea, levelling up and Ranger Stations top it up.
   How much is left changes how a Wildling fights:
     Fired up (3/4 or more)  hits 10% harder and lands critical hits twice as often
     Steady                  no change
     Winded (under 1/4)      hits 25% softer, aims worse and can't land critical hits */
const GRIT = 'Grit';
const gritMax = m => 8 + Math.floor(m.lvl / 4);
function gritOf(m) { const mx = gritMax(m); if (m.grit == null || m.grit > mx) m.grit = mx; return m.grit; }
function moveCostPts(id) {
  const mv = MOVES[id];
  if (mv.cost != null) return mv.cost;
  if (!mv.pow) return 2;
  return (mv.pow <= 40 ? 1 : mv.pow <= 60 ? 2 : mv.pow <= 80 ? 3 : mv.pow <= 95 ? 4 : 5) + (mv.rang ? 1 : 0);
}
const moveCost = (m, id) => moveCostPts(id);
const canAfford = (m, id) => moveCost(m, id) <= gritOf(m);
function gritState(m) { const g = gritOf(m), mx = gritMax(m); return g >= mx * 0.75 ? 'fired' : g < mx * 0.25 ? 'winded' : 'steady'; }
// label, bar colour and text colour for each Grit state
const GRIT_STATE = { fired: ['FIRED UP', '#f8c838', '#c08a00'], steady: ['', '#f0a830', '#c07a18'], winded: ['WINDED', '#e0483a', '#d0382a'] };
function gainGrit(m, pct) { const g = Math.max(1, Math.round(gritMax(m) * pct / 100)), before = gritOf(m); m.grit = Math.min(gritMax(m), before + g); return m.grit - before; }
function stat(m, k) {
  const b = SPECIES[m.sp].base[k] + m.dv[k];
  if (k === 'hp') return Math.floor(b * 2 * m.lvl / 100) + m.lvl + 10;
  return Math.floor(b * 2 * m.lvl / 100) + 5;
}
const maxHP = m => stat(m, 'hp');
const monName = m => SPECIES[m.sp].name;
function healMon(m) { m.hp = maxHP(m); m.status = null; m.grit = gritMax(m); for (const s of m.moves) s.pp = MOVES[s.id].pp; }
function healParty() { for (const m of G.party) healMon(m); }
function firstHealthy() { return G.party.findIndex(m => m.hp > 0); }
function hasHealthy() { return G.party.some(m => m.hp > 0); }
function markSeen(sp) { G.seen[sp] = true; }
function markCaught(sp) { G.seen[sp] = true; G.caught[sp] = true; }
function countFlags(o) { return Object.keys(o).filter(k => o[k]).length; }
function addItem(id, n = 1) { G.bag[id] = (G.bag[id] || 0) + n; }
function useItem(id) { if (G.bag[id] > 0) { G.bag[id]--; return true; } return false; }
function giveMon(m) {
  markCaught(m.sp);
  if (G.party.length < 6) { G.party.push(m); return 'party'; }
  G.box.push(m); return 'box';
}
function canEvolve(m) { const e = SPECIES[m.sp].evo; return e && m.lvl >= e[0] && m.hp > 0; }
function fmtTime(frames) { const s = Math.floor(frames / 60), h = Math.floor(s / 3600), mi = Math.floor((s % 3600) / 60); return h + ':' + String(mi).padStart(2, '0'); }

function saveGame() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(G)); return true; } catch (e) { return false; } }
function loadSave() {
  try { const s = localStorage.getItem(SAVE_KEY); if (!s) return null; const d = JSON.parse(s); return Object.assign(newGameState(), d); }
  catch (e) { return null; }
}
