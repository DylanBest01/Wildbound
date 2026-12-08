'use strict';
/* =========================================================
   WILDBOUND — world.js
   Overworld: grid movement, collisions, warps, NPCs,
   trainers' line of sight, tall-grass encounters, drawing.
   ========================================================= */
function makeEnt(o) {
  const e = Object.assign({ dir: 'down', moving: false, mp: 0, spd: 1, alt: 0, frame: 0, hop: 0 }, o);
  e.px = e.x * 16; e.py = e.y * 16; e.hx = e.x; e.hy = e.y; e.hdir = e.dir;
  return e;
}
function startMove(e, dir, spd, jump, scripted) {
  const [dx, dy] = DIRS[dir], d = jump ? 2 : 1;
  e.dir = dir; e.fx = e.x; e.fy = e.y; e.x += dx * d; e.y += dy * d;
  e.moving = true; e.mp = 0; e.spd = spd; e.jump = !!jump; e.scripted = !!scripted; e.alt ^= 1;
}
function stepEnt(e) {
  if (!e.moving) return false;
  e.mp = Math.min(1, e.mp + (e.jump ? 1 / 26 : e.spd / 16));
  e.px = lerp(e.fx * 16, e.x * 16, e.mp); e.py = lerp(e.fy * 16, e.y * 16, e.mp);
  e.hop = e.jump ? Math.sin(e.mp * Math.PI) * 10 : 0;
  e.frame = e.jump ? 0 : (e.mp < 0.5 ? (e.alt ? 1 : 2) : 0);
  if (e.mp >= 1) {
    e.moving = false; e.jump = false; e.hop = 0; e.frame = 0;
    const cb = e.onArrive; e.onArrive = null; if (cb) cb();
    return true;
  }
  return false;
}

// trainer patrols (see planPatrol): nobody paces on Bushwalk Track, only Jo in the middle of Ironbark Woods
// paces there (to show you what pacing looks like), and everywhere else a third to two thirds of each map's trainers do
const CALM_MAPS = ['route1'];
const PACE_ONLY = { woods: { w2: 'line' } };
const PACE_STYLES = ['square', 'line', 'lookout'];
function paceHash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0; return h; }

const World = {
  id: null, def: null, w: 0, h: 0, grid: null, ents: [], player: null, warps: [], t: 0, bannerT: 0, camX: 0, camY: 0,
  load(id, x, y, dir) {
    const d = MAPS[id];
    this.id = id; this.def = d; this.w = d.rows[0].length; this.h = d.rows.length;
    this.grid = d.rows.map(r => r.split(''));
    this.warps = (d.warps || []).map(w => Object.assign({}, w));
    for (const b of d.buildings || []) {
      const bd = BUILDINGS[b.type];
      for (let yy = 0; yy < bd.h; yy++) for (let xx = 0; xx < bd.w; xx++) this.grid[b.y + yy][b.x + xx] = '#';
      for (const dx of bd.doors) {
        const tx = b.x + dx, ty = b.y + bd.h - 1;
        this.grid[ty][tx] = '+';
        this.warps.push({ x: tx, y: ty, to: b.to[0], tx: b.to[1], ty: b.to[2], dir: 'up', door: true });
      }
    }
    this.ents = []; this.pacers = null;
    for (const n of d.npcs || []) if (!n.cond || n.cond()) this.ents.push(makeEnt(Object.assign({}, n)));
    for (const it of d.items || []) {
      const key = id + ':' + it.id;
      if (!G.picked[key]) this.ents.push(makeEnt({ id: 'item_' + it.id, x: it.x, y: it.y, kind: 'item', item: it.item, n: it.n || 1, key }));
    }
    this.player = makeEnt({ id: 'player', x, y, dir: dir || 'down', look: 'player', isPlayer: true });
    this.ents.push(this.player);
    G.map = id; G.x = x; G.y = y; G.dir = this.player.dir;
    Game.playing = true; Game.dirty = true;   // autosave once things settle (engine.js)
    Sound.play(d.music);
    if (!d.indoor) this.bannerT = 150; else this.bannerT = 0;
  },
  tile(x, y) {
    if (y >= this.h && this.def.borderBelow) return this.def.borderBelow;
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return this.def.border || 'x';
    return this.grid[y][x];
  },
  addEnt(o) { const e = makeEnt(o); this.ents.push(e); return e; },
  walkTile(x, y) { const t = TILE[this.tile(x, y)]; return !!(t && t.walk); },
  entAt(x, y, except) { return this.ents.find(e => e !== except && e.x === x && e.y === y); },
  passable(x, y, e) { return this.walkTile(x, y) && !this.entAt(x, y, e); },
  ent(id) { return this.ents.find(e => e.id === id); },
  removeEnt(id) { this.ents = this.ents.filter(e => e.id !== id); },

  update(canInput) {
    this.t++;
    const p = this.player;
    for (const e of this.ents) {
      if (e === p) continue;
      if (e.moving) stepEnt(e); else this.updateNPC(e, canInput);
    }
    if (p.moving) {
      const scripted = p.scripted;
      if (stepEnt(p) && !scripted) { this.afterStep(); if (Game.lock === 0 && canInput) this.updatePlayer(true); }
    } else this.updatePlayer(canInput);
    if (this.bannerT > 0) this.bannerT--;
  },
  updatePlayer(canInput) {
    const p = this.player;
    if (p.moving || !canInput) return;
    if (inp.pressed('menu')) { p.walking = false; p.frame = 0; runScript(openFieldMenu); return; }
    if (inp.ok()) { p.walking = false; p.frame = 0; this.interact(); return; }
    const d = inp.dir();
    if (!d) { p.walking = false; p.bumpT = 0; p.frame = 0; p.turnT = 0; return; }
    if (d !== p.dir && !p.walking) { p.dir = d; p.turnT = 5; return; }
    if (p.turnT > 0) { p.turnT--; return; }
    // run when running is switched on, or while B is held; holding B while it's on walks instead
    this.tryMove(p, d, inp.runOn !== inp.down('b') ? 2 : 1);
  },
  tryMove(e, d, spd) {
    e.dir = d;
    const [dx, dy] = DIRS[d], nx = e.x + dx, ny = e.y + dy, t = this.tile(nx, ny);
    if (t === 'L') {
      if (d === 'down' && this.passable(nx, ny + 1, e)) { sfx('ledge'); startMove(e, d, 1, true); e.walking = true; return true; }
    } else if (this.passable(nx, ny, e)) { startMove(e, d, spd); e.walking = true; e.bumpT = 0; return true; }
    if (e.isPlayer) {
      if (!e.bumpT) sfx('bump');
      e.bumpT = ((e.bumpT || 0) + 1) % 28;
      e.walking = true;
      e.frame = ((e.bumpT >> 3) & 1) ? (e.alt ? 1 : 2) : 0;
      if (e.bumpT === 0) e.alt ^= 1;
    }
    return false;
  },
  updateNPC(e, canWander) {
    if (!canWander) return;
    if (e.trainer && e.patrol === undefined) e.patrol = this.planPatrol(e);
    if (e.patrol) { this.patrolNPC(e, e.patrol); return; }
    if (!e.wander) return;
    if (e.wt === undefined) e.wt = 60 + rnd(120);
    if (--e.wt > 0) return;
    e.wt = 80 + rnd(160);
    const d = ['up', 'down', 'left', 'right'][rnd(4)], [dx, dy] = DIRS[d], nx = e.x + dx, ny = e.y + dy;
    const ok = Math.abs(nx - e.hx) <= 2 && Math.abs(ny - e.hy) <= 2 && this.passable(nx, ny, e) && this.tile(nx, ny) !== ',' &&
      !this.warps.some(w => w.x === nx && w.y === ny) && !(this.def.triggers || []).some(t => nx >= t.x && nx < t.x + t.w && ny >= t.y && ny < t.y + t.h);
    if (ok && chance(0.6)) startMove(e, d, 1); else e.dir = d;
  },

  /* ----- trainer patrols -----
     Out on the routes and in caves, a third to two thirds of each map's trainers keep on the move so
     they're harder to sneak past. How many and which ones is fixed by the map's and trainers' names, so
     it's the same every visit, beaten or not. Each one has one of three patterns (picked by name, falling
     back to the next one when there's no room):
       square   walks a loop round a little block (3x3, or 2x2 where it's tight), pausing at the corners
       line     paces up to two tiles each way across its line of sight, stopping after every step to
                look out the way it was first facing; with no room for that it paces along its line of
                sight, turning round at each end
       lookout  stays put and turns to look around every couple of seconds
     Nobody moves on Bushwalk Track, and only Jo does in Ironbark Woods (pacing in a line, to show you
     what it looks like). Leaders and other bosses, the rival, the Snare Gang, anyone indoors and anyone
     set `still` never move. Once beaten, a trainer walks back to where it started and stays there. */
  canPace(e) {
    const T = TRAINERS[e.trainer];
    return !!T && !e.still && !this.def.indoor && !T.leader && T.cls !== 'Rival' && !/^(Snare|Ex-Boss)/.test(T.cls || '');
  },
  // which of this map's trainers move, worked out once per visit
  pickPacers() {
    if (CALM_MAPS.includes(this.id)) return new Set();
    if (PACE_ONLY[this.id]) return new Set(Object.keys(PACE_ONLY[this.id]));
    const c = this.ents.filter(e => e.trainer && this.canPace(e)).map(e => e.trainer).sort((a, b) => paceHash(a) - paceHash(b));
    const n = c.length, lo = Math.ceil(n / 3), hi = Math.floor(n * 2 / 3);
    const k = n === 1 ? paceHash(this.id) % 2 : lo + paceHash(this.id) % (hi - lo + 1);
    return new Set(c.slice(0, k));
  },
  patrolOK(e, x, y) {
    const t = this.tile(x, y);
    return this.walkTile(x, y) && t !== ',' && t !== 'L' && !this.warps.some(w => w.x === x && w.y === y) &&
      !(this.def.triggers || []).some(r => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) &&
      !this.ents.some(o => o !== e && !o.isPlayer && o.hx === x && o.hy === y);
  },
  planPatrol(e) {
    if (!this.canPace(e) || G.trainers[e.trainer]) return null;
    if (!this.pacers) this.pacers = this.pickPacers();
    return this.pacers.has(e.trainer) ? this.beatFor(e, this.paceStyle(e)) : null;
  },
  paceStyle(e) { return (PACE_ONLY[this.id] || {})[e.trainer] || PACE_STYLES[paceHash(e.trainer + '#') % PACE_STYLES.length]; },
  // the pattern a trainer walks from where it starts: the one it wants, or the next one there's room for
  beatFor(e, want) {
    for (const s of [want].concat(PACE_STYLES.filter(s => s !== want))) {
      const b = s === 'square' ? this.squareBeat(e) : s === 'line' ? this.lineBeat(e) : { kind: 'lookout', watch: e.hdir || e.dir };
      if (b) return b;
    }
    return null;
  },
  lineBeat(e) {
    const reach = d => { const [dx, dy] = DIRS[d]; let n = 0; while (n < 2 && this.patrolOK(e, e.hx + dx * (n + 1), e.hy + dy * (n + 1))) n++; return n; };
    const w = e.hdir || e.dir, side = w === 'up' || w === 'down' ? ['right', 'left'] : ['down', 'up'];
    for (const [plus, minus, across] of [[side[0], side[1], true], [w, OPP[w], false]]) {
      const hi = reach(plus), lo = reach(minus);
      if (hi + lo >= 2) return { kind: 'line', plus, minus, hi, lo, across, watch: w, sgn: chance(0.5) ? 1 : -1, walked: false };
    }
    return null;
  },
  // a loop round a 3x3 block (or a 2x2 one where it's tight) that starts and ends where the trainer stands;
  // each trainer tries the eight ways round in its own order, so they don't all turn the same way
  squareBeat(e) {
    const h = paceHash(e.trainer + 'sq'), turns = [['right', 'down'], ['down', 'left'], ['left', 'up'], ['up', 'right'], ['left', 'down'], ['down', 'right'], ['right', 'up'], ['up', 'left']];
    for (const n of [2, 1]) for (let j = 0; j < 8; j++) {
      const [a, b] = turns[(j + h) % 8], dirs = [];
      for (const d of [a, b, OPP[a], OPP[b]]) for (let i = 0; i < n; i++) dirs.push(d);
      let x = e.hx, y = e.hy, ok = true;
      for (const d of dirs.slice(0, -1)) { x += DIRS[d][0]; y += DIRS[d][1]; if (!this.patrolOK(e, x, y)) { ok = false; break; } }
      if (ok) return { kind: 'square', dirs, i: 0, watch: e.hdir || e.dir, walked: false };
    }
    return null;
  },
  patrolNPC(e, P) {
    if (P.kind === 'square') return this.squareStep(e, P);
    if (P.kind === 'lookout') return this.lookoutStep(e, P);
    const [ux, uy] = DIRS[P.plus], k = (e.x - e.hx) * ux + (e.y - e.hy) * uy;
    // moved off its beat by a script, or by walking up to the player: it stays where it is
    if (e.x - e.hx !== k * ux || e.y - e.hy !== k * uy) { e.patrol = null; return; }
    const beaten = G.trainers[e.trainer];
    if (P.walked) {
      // just finished a step: stop and look out
      P.walked = false; e.pt = beaten ? 4 : 24 + rnd(36);
      if (P.across && !beaten) e.dir = P.watch;
      this.watchFor(e);
      return;
    }
    if (e.pt === undefined) e.pt = 10 + rnd(40);
    if (--e.pt > 0) return;
    if (beaten && k === 0) { e.dir = P.watch; e.patrol = null; return; }
    let s = beaten ? -Math.sign(k) : P.sgn;
    if (!beaten && (k + s > P.hi || k + s < -P.lo)) s = P.sgn = -P.sgn;
    const d = s > 0 ? P.plus : P.minus, [dx, dy] = DIRS[d];
    if (this.passable(e.x + dx, e.y + dy, e)) { startMove(e, d, 1); P.walked = true; }
    else { e.dir = d; e.pt = 30; this.watchFor(e); }
  },
  squareStep(e, P) {
    // where it should be: home plus the steps taken so far round the loop (a script may have moved it off)
    let x = e.hx, y = e.hy;
    for (let j = 0; j < P.i; j++) { x += DIRS[P.dirs[j]][0]; y += DIRS[P.dirs[j]][1]; }
    if (e.x !== x || e.y !== y) { e.patrol = null; return; }
    const beaten = G.trainers[e.trainer], L = P.dirs.length;
    if (P.walked) {
      // a short pause after each step, and a longer one at a corner, turning to look down the next side
      P.walked = false;
      const next = P.dirs[P.i], corner = next !== P.dirs[(P.i + L - 1) % L];
      if (beaten) e.pt = 4; else { e.pt = corner ? 26 + rnd(30) : 6 + rnd(12); if (corner) e.dir = next; }
      this.watchFor(e);
      return;
    }
    if (e.pt === undefined) e.pt = 10 + rnd(40);
    if (--e.pt > 0) return;
    // beaten: it finishes the loop back to where it started, then stays there
    if (beaten && P.i === 0) { e.dir = P.watch; e.patrol = null; return; }
    const d = P.dirs[P.i], [dx, dy] = DIRS[d];
    if (this.passable(e.x + dx, e.y + dy, e)) { startMove(e, d, 1); P.i = (P.i + 1) % L; P.walked = true; }
    else { e.dir = d; e.pt = 30; this.watchFor(e); }
  },
  // stays put and looks around every second or so, turning back to its own direction about half the time
  lookoutStep(e, P) {
    if (e.x !== e.hx || e.y !== e.hy) { e.patrol = null; return; }
    if (G.trainers[e.trainer]) { e.dir = P.watch; e.patrol = null; return; }
    if (e.pt === undefined) e.pt = 20 + rnd(50);
    if (--e.pt > 0) return;
    const others = ['up', 'down', 'left', 'right'].filter(d => d !== e.dir && d !== P.watch);
    e.dir = e.dir !== P.watch && chance(0.5) ? P.watch : others[rnd(others.length)];
    e.pt = 40 + rnd(60);
    this.watchFor(e);
  },
  // a pacing trainer that turns and catches sight of the player comes over for a battle
  watchFor(e) {
    const p = this.player;
    if (Game.lock || p.moving || !e.trainer || G.trainers[e.trainer] || !this.canSee(e, p)) return false;
    runScript(() => trainerSpotted(e));
    return true;
  },
  afterStep() {
    const p = this.player;
    G.x = p.x; G.y = p.y; G.dir = p.dir;
    // Citronella Spray counts down one step at a time and says so when it wears off
    if (G.repel > 0 && --G.repel === 0) { runScript(repelWoreOff); return; }
    const w = this.warps.find(w => w.x === p.x && w.y === p.y);
    if (w) { runScript(() => warpTo(w.to, w.tx, w.ty, w.dir || p.dir, w.door)); return; }
    for (const tr of this.def.triggers || []) {
      if (p.x >= tr.x && p.x < tr.x + tr.w && p.y >= tr.y && p.y < tr.y + tr.h && (!tr.cond || tr.cond())) { runScript(tr.run); return; }
    }
    // a trainer that's mid-step checks for the player when it arrives (watchFor)
    for (const e of this.ents) if (e.trainer && !G.trainers[e.trainer] && !e.moving && this.canSee(e, p)) { runScript(() => trainerSpotted(e)); return; }
    if (this.tile(p.x, p.y) === ',' && this.def.encounters && hasHealthy() && chance(0.09)) runScript(wildEncounter);
  },
  canSee(e, p) {
    const [dx, dy] = DIRS[e.dir], n = e.sight || 4;
    for (let i = 1; i <= n; i++) {
      const x = e.x + dx * i, y = e.y + dy * i;
      if (x === p.x && y === p.y) return true;
      if (!this.walkTile(x, y) || this.entAt(x, y, p)) return false;
    }
    return false;
  },
  interact() {
    const p = this.player, [dx, dy] = DIRS[p.dir], fx = p.x + dx, fy = p.y + dy, t = this.tile(fx, fy);
    let e = this.entAt(fx, fy, p);
    if (!e && TILE[t] && TILE[t].counter) e = this.entAt(fx + dx, fy + dy, p);
    if (e && !e.moving) { runScript(() => talkTo(e)); return; }
    const key = fx + ',' + fy;
    if (this.def.signs && this.def.signs[key]) { const s = this.def.signs[key]; runScript(() => say(s)); return; }
    if (this.def.interact && this.def.interact[key]) { runScript(this.def.interact[key]); return; }
    if (t === '~') runScript(() => say('The water is cool and clear. Something splashes in the reeds.'));
    else if (t === 'H') runScript(() => say('A healing machine. It hums quietly.'));
  },

  draw() {
    const p = this.player, th = this.def.theme || 'lush';
    const camX = Math.round(p.px + 8 - W / 2), camY = Math.round(p.py + 8 - H / 2);
    this.camX = camX; this.camY = camY;
    const x0 = Math.floor(camX / 16), y0 = Math.floor(camY / 16);
    const wf = (this.t >> 4) & 3, ff = (this.t >> 5) & 1;
    // outdoors, trees are drawn as overlapping canopies after the ground, paths get ragged grass edges, tall
    // grass pokes over the top of its patch and water gets banks with foam and rounded corners
    const out = !this.def.indoor && !this.def.cave, trees = [];
    const grassy = c => c === '.' || c === ',' || c === '*' || c === 'T' || c === 'L' || c === 'o' || c === 'S' || c === 'f' || c === 'v';
    const pathy = c => c === '=' || c === 'd' || c === 'n';
    for (let ty = y0; ty <= y0 + 13; ty++) for (let tx = x0; tx <= x0 + 16; tx++) {
      const ch = this.tile(tx, ty), sx = tx * 16 - camX, sy = ty * 16 - camY, hash = (tx * 7 + ty * 13) & 7;
      let v = 0;
      if (ch === '.' || ch === '#' || ch === '+') v = hash;
      else if (ch === '=' || ch === 'd') v = (((tx * 5 + ty * 3) % 5) + 5) % 5;
      else if (ch === 'g' || ch === 'q' || ch === 'u') v = ((tx * 5 + ty * 3) % 3 === 0) ? 1 : 0;
      else if (ch === ',') v = (tx + ty * 3) & 1;
      else if (ch === '*') v = (((tx * 3 + ty * 5) % 3) + 3) % 3;
      if (ch === 'T' && out) { ctx.drawImage(tileImg('.', th, 0, hash & 3), sx, sy); trees.push([tx, ty]); continue; }
      // the burrow's watching eyes blink every few seconds
      const fr = ch === '~' ? wf : (ch === '*' || ch === 'a') ? ff : ch === '&' ? (((this.t >> 3) % 24 === 0) ? 1 : 0) : 0;
      const img = ((ch === '#' || ch === '+') && this.def.indoor) ? tileImg('x', th) : tileImg(ch, th, fr, v);
      ctx.drawImage(img, sx, sy);
      if (ch === '~') {
        const up = this.tile(tx, ty - 1) !== '~', dn = this.tile(tx, ty + 1) !== '~', lf = this.tile(tx - 1, ty) !== '~', rt = this.tile(tx + 1, ty) !== '~';
        if (up) { ctx.fillStyle = '#2f6fa8'; ctx.fillRect(sx, sy, 16, 2); ctx.fillStyle = '#c4ecfc'; ctx.fillRect(sx, sy + 2, 16, 1); }
        if (lf) { ctx.fillStyle = '#3a80c0'; ctx.fillRect(sx, sy, 1, 16); ctx.fillStyle = '#a8def8'; ctx.fillRect(sx + 1, sy + 2, 1, 13); }
        if (rt) { ctx.fillStyle = '#3a80c0'; ctx.fillRect(sx + 15, sy, 1, 16); ctx.fillStyle = '#a8def8'; ctx.fillRect(sx + 14, sy + 2, 1, 13); }
        if (dn) { ctx.fillStyle = '#c4ecfc'; ctx.fillRect(sx, sy + 14, 16, 1); ctx.fillStyle = '#3a80c0'; ctx.fillRect(sx, sy + 15, 16, 1); }
        if (out) {
          // round off the corners where two banks meet, in the colour of the land beside them
          const land = (x, y) => { const c = this.tile(x, y); return grassy(c) ? (THEMES[th] || THEMES.lush).g : pathy(c) ? (THEMES[th] || THEMES.lush).path : null; };
          for (const [a, b, cx, cy, lx, ly] of [[up, lf, 0, 0, tx - 1, ty - 1], [up, rt, 14, 0, tx + 1, ty - 1], [dn, lf, 0, 14, tx - 1, ty + 1], [dn, rt, 14, 14, tx + 1, ty + 1]]) {
            if (!a || !b) continue;
            const col = land(lx, ly) || land(tx, ty + (cy ? 1 : -1)); if (!col) continue;
            ctx.fillStyle = col; ctx.fillRect(sx + cx, sy + cy + (cy ? 1 : 0), 2, 1); ctx.fillRect(sx + cx + (cx ? 1 : 0), sy + cy + (cy ? 0 : 1), 1, 1);
          }
        }
      }
      if (out && pathy(ch)) {
        if (grassy(this.tile(tx, ty - 1))) ctx.drawImage(fringeImg(th, 0), sx, sy);
        if (grassy(this.tile(tx + 1, ty))) ctx.drawImage(fringeImg(th, 1), sx, sy);
        if (grassy(this.tile(tx, ty + 1))) ctx.drawImage(fringeImg(th, 2), sx, sy);
        if (grassy(this.tile(tx - 1, ty))) ctx.drawImage(fringeImg(th, 3), sx, sy);
      }
      if (out && ch === ',' && this.tile(tx, ty - 1) !== ',') ctx.drawImage(tipsImg(th), sx, sy - 4);
      if (ch === 'O') { const sp = STARTERS[tx - 4]; if (sp && !G.taken[sp]) ctx.drawImage(itemIcon('charm'), sx, sy - 1); }
    }
    // buildings cast a soft shadow down and to the right
    for (const b of this.def.buildings || []) {
      const bd = BUILDINGS[b.type]; if (!out || !bd) continue;
      ctx.fillStyle = 'rgba(16,24,16,0.2)';
      ctx.fillRect(b.x * 16 - camX + 6, (b.y + bd.h) * 16 - camY - 2, bd.w * 16 - 4, 3); ctx.fillRect((b.x + bd.w) * 16 - camX - 1, b.y * 16 - camY + 14, 3, bd.h * 16 - 13);
    }
    // trees, buildings and everyone on the map, back to front by the row they stand on. A tree's canopy rises
    // into the row above it, so someone standing there is behind it, not on top of it. On the same row a tree
    // goes first, then a building (so the trees beside it stay behind its walls), then people (so anyone in a
    // doorway stays in front of the building).
    if (typeof lightShadows === 'function') lightShadows(this, camX, camY, trees);   // lighting.js
    const list = [];
    for (const [tx, ty] of trees) list.push({ k: ty * 16, tree: [tx, ty] });
    for (const b of this.def.buildings || []) { const bd = BUILDINGS[b.type]; list.push({ k: (b.y + (bd ? bd.h : 1) - 1) * 16 + 0.25, b }); }
    // items lying on the ground stay in view: they go over the tree on the row below rather than under its canopy
    for (const e of this.ents) list.push({ k: e.py + (e.kind === 'item' ? 16.25 : 0.5), e });
    list.sort((a, b) => (a.k - b.k) || (a.e && b.e ? (a.e.isPlayer ? 1 : b.e.isPlayer ? -1 : 0) : 0));
    for (const it of list) {
      if (it.e) this.drawEnt(it.e, camX, camY, th);
      else if (it.b) ctx.drawImage(buildingImg(it.b.type, it.b.roof, it.b.emblem), it.b.x * 16 - camX, it.b.y * 16 - camY);
      else {
        // a tree canopy with a shadow at its foot (trees on one row overlap left to right, rows overlap top down)
        const [tx, ty] = it.tree, sx = tx * 16 - camX - 3, sy = ty * 16 - camY - 10;
        ctx.fillStyle = 'rgba(16,40,16,0.25)'; ctx.fillRect(sx + 5, sy + 23, 12, 2); ctx.fillRect(sx + 7, sy + 25, 8, 1);
        ctx.drawImage(treeImg(th, (((tx * 3 + ty * 7) % 3) + 3) % 3), sx, sy);
      }
    }
    if (typeof lightOverlay === 'function') lightOverlay(this, camX, camY);   // lighting.js
    if (this.bannerT > 0) {
      const name = this.def.name, off = this.bannerT > 130 ? (this.bannerT - 130) * 2 : this.bannerT < 20 ? (20 - this.bannerT) * 2 : 0;
      const w = textW(name) + 24;
      drawBox(4, 4 - off, w, 24, { fill: '#f4e4c4' });
      drawText(name, 16, 12 - off, C.ink, C.shadow);
    }
  },
  drawEnt(e, camX, camY, th) {
    const sx = Math.round(e.px - camX), sy = Math.round(e.py - camY);
    if (sx < -24 || sy < -32 || sx > W + 8 || sy > H + 24) return;
    if (e.kind === 'item') { ctx.drawImage(itemIcon('ball'), sx, sy); return; }
    if (e.mon) {
      const im = monArt(e.mon, 'icon'), iw = im.width / (im._hd || 1), ih = im.height / (im._hd || 1), bob = e.still ? 0 : ((Game.frame >> 5) & 1);
      ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(sx - 2, sy + 12, 20, 4);
      drawMonNoStage(im, e.mon, sx + 8 - (iw >> 1), sy + 15 - ih - bob);
      return;
    }
    // a soft shadow at everyone's feet, and a one-pixel bob on each step
    ctx.fillStyle = e.hop ? 'rgba(0,0,0,.25)' : 'rgba(0,0,0,.18)'; ctx.fillRect(sx + 3, sy + 13, 10, 2); ctx.fillRect(sx + 4, sy + 15, 8, 1);
    const bob = !e.hop && (e.frame === 1 || e.frame === 2) ? 1 : 0;
    ctx.drawImage(personSprite(e.look, e.dir, e.frame || 0), sx, sy - 9 - Math.round(e.hop || 0) - bob);
    const gx = Math.round(e.px / 16), gy = Math.round(e.py / 16);
    if (!e.hop && this.tile(gx, gy) === ',') ctx.drawImage(grassOverlay(th), gx * 16 - camX, gy * 16 - camY);
    if (e.emote) {
      const bx = sx + 2, by = sy - 24;
      ctx.fillStyle = '#2b1f22'; ctx.fillRect(bx, by, 12, 12); ctx.fillRect(bx + 3, by + 12, 3, 2);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(bx + 1, by + 1, 10, 10); ctx.fillRect(bx + 4, by + 11, 1, 1);
      ctx.fillStyle = '#e0483a'; ctx.fillRect(bx + 5, by + 2, 2, 5); ctx.fillRect(bx + 5, by + 8, 2, 2);
    }
  }
};

/* ---------------- scripting helpers ---------------- */
function moveEnt(e, dir, spd = 1) {
  return new Promise(res => {
    const [dx, dy] = DIRS[dir];
    e.dir = dir;
    if (!World.passable(e.x + dx, e.y + dy, e)) { res(false); return; }
    startMove(e, dir, spd, false, true);
    e.onArrive = () => res(true);
  });
}
async function walkPath(e, dirs, spd = 1) { for (const d of dirs) await moveEnt(e, d, spd); }
async function walkTo(e, tx, ty, spd = 1, vFirst = false) {
  const h = async () => { let g = 30; while (e.x !== tx && g--) { if (!await moveEnt(e, tx > e.x ? 'right' : 'left', spd)) break; } };
  const v = async () => { let g = 30; while (e.y !== ty && g--) { if (!await moveEnt(e, ty > e.y ? 'down' : 'up', spd)) break; } };
  if (vFirst) { await v(); await h(); } else { await h(); await v(); }
}
async function emote(e) { e.emote = 1; sfx('alert'); await wait(36); e.emote = 0; }
async function warpTo(id, x, y, dir, door) {
  if (door) sfx('door');
  await fadeOut(10);
  World.load(id, x, y, dir);
  await wait(3);
  await fadeIn(10);
  const d = MAPS[id];
  if (d.onEnter) await d.onEnter();
}
async function talkTo(e) {
  const p = World.player;
  if (e.kind === 'item') {
    World.removeEnt(e.id); G.picked[e.key] = true; addItem(e.item, e.n);
    Sound.jingle('j_item');
    await say(`{P} found ${e.n > 1 ? e.n + ' ' + ITEMS[e.item].name + 's' : 'a ' + ITEMS[e.item].name}!`);
    return;
  }
  e.dir = OPP[p.dir];
  if (e.trainer && !G.trainers[e.trainer]) { await trainerBattle(e); return; }
  if (e.trainer) { await say(TRAINERS[e.trainer].post || '...'); return; }
  if (e.talk) { await e.talk(e); return; }
  if (e.text) { const t = typeof e.text === 'function' ? e.text() : e.text; for (const s of t) await say(s); }
}
async function trainerSpotted(e) {
  const p = World.player;
  p.walking = false; p.frame = 0;
  await emote(e);
  let guard = 12;
  while (Math.abs(p.x - e.x) + Math.abs(p.y - e.y) > 1 && guard-- > 0) { if (!await moveEnt(e, e.dir)) break; }
  p.dir = OPP[e.dir];
  await trainerBattle(e);
}
async function trainerBattle(e) {
  const T = TRAINERS[e.trainer];
  if (T.before) await say(T.before);
  const res = await startBattle({ trainer: e.trainer });
  if (res === 'win') G.trainers[e.trainer] = true;
}
// when the spray runs out, offer another straight away if there's one in the Bag
async function repelWoreOff() {
  if (!(G.bag.spray > 0)) { await say('The Citronella Spray wore off.'); return; }
  if (await ask('The Citronella Spray wore off. Use another?') !== 0) return;
  useItem('spray'); G.repel = ITEMS.spray.steps; sfx('heal');
  await say('You sprayed on the Citronella. Weaker wild Wildlings will keep away for a while.');
}
async function wildEncounter() {
  const tbl = World.def.encounters;
  let r = rnd(100), pick = tbl[0];
  for (const e of tbl) { if (r < e.p) { pick = e; break; } r -= e.p; }
  const lvl = pick.min + rnd(pick.max - pick.min + 1);
  // Citronella Spray: wild Wildlings weaker than the lead healthy one keep away
  const lead = G.party.find(m => m.hp > 0);
  if (G.repel > 0 && lead && lvl < lead.lvl) return;
  World.player.walking = false; World.player.frame = 0;
  await startBattle({ wild: makeMon(pick.sp, lvl) });
}

