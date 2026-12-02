'use strict';
/* =========================================================
   WILDBOUND — world.js
   Overworld: grid movement, collisions, warps, NPCs,
   trainers' line of sight, tall-grass encounters, drawing.
   ========================================================= */
function makeEnt(o) {
  const e = Object.assign({ dir: 'down', moving: false, mp: 0, spd: 1, alt: 0, frame: 0, hop: 0 }, o);
  e.px = e.x * 16; e.py = e.y * 16; e.hx = e.x; e.hy = e.y;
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
    this.ents = [];
    for (const n of d.npcs || []) if (!n.cond || n.cond()) this.ents.push(makeEnt(Object.assign({}, n)));
    for (const it of d.items || []) {
      const key = id + ':' + it.id;
      if (!G.picked[key]) this.ents.push(makeEnt({ id: 'item_' + it.id, x: it.x, y: it.y, kind: 'item', item: it.item, n: it.n || 1, key }));
    }
    this.player = makeEnt({ id: 'player', x, y, dir: dir || 'down', look: 'player', isPlayer: true });
    this.ents.push(this.player);
    G.map = id; G.x = x; G.y = y; G.dir = this.player.dir;
    Game.playing = true;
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
    if (!e.wander || !canWander) return;
    if (e.wt === undefined) e.wt = 60 + rnd(120);
    if (--e.wt > 0) return;
    e.wt = 80 + rnd(160);
    const d = ['up', 'down', 'left', 'right'][rnd(4)], [dx, dy] = DIRS[d], nx = e.x + dx, ny = e.y + dy;
    const ok = Math.abs(nx - e.hx) <= 2 && Math.abs(ny - e.hy) <= 2 && this.passable(nx, ny, e) && this.tile(nx, ny) !== ',' &&
      !this.warps.some(w => w.x === nx && w.y === ny) && !(this.def.triggers || []).some(t => nx >= t.x && nx < t.x + t.w && ny >= t.y && ny < t.y + t.h);
    if (ok && chance(0.6)) startMove(e, d, 1); else e.dir = d;
  },
  afterStep() {
    const p = this.player;
    G.x = p.x; G.y = p.y; G.dir = p.dir;
    const w = this.warps.find(w => w.x === p.x && w.y === p.y);
    if (w) { runScript(() => warpTo(w.to, w.tx, w.ty, w.dir || p.dir, w.door)); return; }
    for (const tr of this.def.triggers || []) {
      if (p.x >= tr.x && p.x < tr.x + tr.w && p.y >= tr.y && p.y < tr.y + tr.h && (!tr.cond || tr.cond())) { runScript(tr.run); return; }
    }
    for (const e of this.ents) if (e.trainer && !G.trainers[e.trainer] && this.canSee(e, p)) { runScript(() => trainerSpotted(e)); return; }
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
    // tree canopies, top row first so each row overlaps the one behind it, each with a shadow at its foot
    for (const [tx, ty] of trees) {
      const sx = tx * 16 - camX - 3, sy = ty * 16 - camY - 10;
      ctx.fillStyle = 'rgba(16,40,16,0.25)'; ctx.fillRect(sx + 5, sy + 23, 12, 2); ctx.fillRect(sx + 7, sy + 25, 8, 1);
      ctx.drawImage(treeImg(th, (((tx * 3 + ty * 7) % 3) + 3) % 3), sx, sy);
    }
    // buildings cast a soft shadow down and to the right
    for (const b of this.def.buildings || []) {
      const bd = BUILDINGS[b.type]; if (!out || !bd) continue;
      ctx.fillStyle = 'rgba(16,24,16,0.2)';
      ctx.fillRect(b.x * 16 - camX + 6, (b.y + bd.h) * 16 - camY - 2, bd.w * 16 - 4, 3); ctx.fillRect((b.x + bd.w) * 16 - camX - 1, b.y * 16 - camY + 14, 3, bd.h * 16 - 13);
    }
    for (const b of this.def.buildings || []) ctx.drawImage(buildingImg(b.type, b.roof, b.emblem), b.x * 16 - camX, b.y * 16 - camY);
    const list = this.ents.slice().sort((a, b) => (a.py - b.py) || (a.isPlayer ? 1 : -1));
    for (const e of list) this.drawEnt(e, camX, camY, th);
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
      const im = monIcon(e.mon), bob = e.still ? 0 : ((Game.frame >> 5) & 1);
      ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(sx - 2, sy + 12, 20, 4);
      ctx.drawImage(im, sx + 8 - (im.width >> 1), sy + 15 - im.height - bob);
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
async function wildEncounter() {
  const tbl = World.def.encounters;
  let r = rnd(100), pick = tbl[0];
  for (const e of tbl) { if (r < e.p) { pick = e; break; } r -= e.p; }
  const lvl = pick.min + rnd(pick.max - pick.min + 1);
  World.player.walking = false; World.player.frame = 0;
  await startBattle({ wild: makeMon(evolvedFor(pick.sp, lvl), lvl) });
}
