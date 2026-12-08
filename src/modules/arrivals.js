'use strict';
/* =========================================================
   WILDBOUND — arrivals.js
   People who turn up during an event no longer pop into existence beside you.
   - If someone with that id is already standing on the map (placed there because it suits the story), the
     event uses them where they stand.
   - Otherwise a person added during an event onto a tile you can see walks there from out of sight (or out of
     a nearby doorway), running if it's a long way. With no way in (a small closed room) they fade in instead.
   - Wildlings added during an event fade in.
   Anything that needs them in place (their alert, walking up to you, a battle, a scripted walk) waits until
   they've arrived. Entities set up while a map loads are left alone.
   ========================================================= */
const ARRIVALS = { loading: 0, pending: new Set(), reserved: new Map() };
{
  const _load = World.load;
  World.load = function (...a) { ARRIVALS.loading++; try { return _load.apply(this, a); } finally { ARRIVALS.loading--; ARRIVALS.pending.clear(); ARRIVALS.reserved.clear(); } };

  // a tile some other arrival is heading for counts as taken
  const _passable = World.passable;
  World.passable = function (x, y, e) {
    const r = ARRIVALS.reserved.get(x + ',' + y);
    if (r && r !== e) return false;
    return _passable.call(this, x, y, e);
  };

  // someone already standing on the map under this id is used where they stand
  const _spawnNear = spawnNear;
  spawnNear = function (id, props, offs) {
    const have = World.ent(id);
    if (have) { Object.assign(have, props); return have; }
    return _spawnNear(id, props, offs);
  };

  const view = () => {
    const x0 = Math.floor(World.camX / 16), y0 = Math.floor(World.camY / 16);
    return [x0, y0, Math.floor((World.camX + W - 1) / 16), Math.floor((World.camY + H - 1) / 16)];
  };
  // the nearest way in: a walkable tile out of sight, or a doorway, joined to (tx, ty) by a walkable path
  const wayIn = (tx, ty) => {
    const [x0, y0, x1, y1] = view(), key = (x, y) => x + ',' + y, prev = { [key(tx, ty)]: null }, q = [[tx, ty, 0]];
    const door = (x, y) => World.warps.some(w => w.x === x && w.y === y);
    while (q.length) {
      const [x, y, d] = q.shift();
      if ((x < x0 || x > x1 || y < y0 || y > y1 || door(x, y)) && !(x === tx && y === ty)) {
        const path = []; let k = key(x, y);
        while (prev[k]) { path.push(prev[k][2]); k = key(prev[k][0], prev[k][1]); }   // directions back towards the target
        return { x, y, path };
      }
      if (d >= 22) continue;
      for (const [dir, dx, dy] of [['up', 0, -1], ['down', 0, 1], ['left', -1, 0], ['right', 1, 0]]) {
        const nx = x + dx, ny = y + dy, k = key(nx, ny);
        if (k in prev || !World.walkTile(nx, ny) || World.entAt(nx, ny)) continue;
        // walking from (nx, ny) to (x, y) goes the opposite way to this step
        prev[k] = [x, y, OPP[dir]]; q.push([nx, ny, d + 1]);
      }
    }
    return null;
  };
  const alive = e => World.ents.includes(e);
  async function fadeEntIn(e) { e.fadeA = 0; for (let i = 1; i <= 14 && alive(e); i++) { e.fadeA = i / 14; await wait(1); } e.fadeA = 1; }
  async function walkIn(e, tx, ty, path) {
    const spd = path.length > 9 ? 2 : 1;
    for (const d of path) {
      if (!alive(e)) break;
      const [dx, dy] = DIRS[d];
      let g = 40; while (g-- > 0 && alive(e) && !_passable.call(World, e.x + dx, e.y + dy, e)) await wait(1);   // let anyone in the way move first
      if (!alive(e) || g <= 0) break;
      startMove(e, d, spd, false, true);
      while (alive(e) && e.moving) await wait(1);
    }
    // blocked for good on the way: finish with a fade rather than a jump
    if (alive(e) && (e.x !== tx || e.y !== ty)) { e.fadeA = 0; e.x = tx; e.y = ty; e.px = tx * 16; e.py = ty * 16; e.moving = false; await fadeEntIn(e); }
    if (alive(e)) faceTo(e, World.player);
  }

  const _addEnt = World.addEnt;
  World.addEnt = function (o) {
    const live = !ARRIVALS.loading && Game.scene === World && World.player && !o.kind;
    if (!live) return _addEnt.call(this, o);
    const [x0, y0, x1, y1] = view(), seen = o.x >= x0 && o.x <= x1 && o.y >= y0 && o.y <= y1;
    if (!seen) return _addEnt.call(this, o);
    if (o.mon) { const e = _addEnt.call(this, o); ARRIVALS.pending.add(e.enter = fadeEntIn(e).finally(() => ARRIVALS.pending.delete(e.enter))); return e; }
    if (!o.look) return _addEnt.call(this, o);
    const tx = o.x, ty = o.y, way = wayIn(tx, ty);
    let e;
    if (way && way.path.length) {
      e = _addEnt.call(this, Object.assign({}, o, { x: way.x, y: way.y }));
      const k = tx + ',' + ty; ARRIVALS.reserved.set(k, e);
      e.enter = walkIn(e, tx, ty, way.path).finally(() => { if (ARRIVALS.reserved.get(k) === e) ARRIVALS.reserved.delete(k); ARRIVALS.pending.delete(e.enter); });
    } else { e = _addEnt.call(this, o); e.enter = fadeEntIn(e).finally(() => ARRIVALS.pending.delete(e.enter)); }
    ARRIVALS.pending.add(e.enter);
    return e;
  };
  World.arrivals = () => Promise.all([...ARRIVALS.pending]);

  // wait for an arrival before anything that needs them in place
  const waitFor = e => (e && e.enter) ? e.enter : null;
  const _emote = emote; emote = async function (e) { const w = waitFor(e); if (w) await w; return _emote(e); };
  const _approach = approach; approach = async function (e) { const w = waitFor(e); if (w) await w; return _approach(e); };
  const _walkUpTo = walkUpTo; walkUpTo = async function (e) { const w = waitFor(e); if (w) await w; return _walkUpTo(e); };
  const _moveEnt = moveEnt; moveEnt = async function (e, ...a) { const w = waitFor(e); if (w && ARRIVALS.pending.has(w)) await w; return _moveEnt(e, ...a); };
  const _startBattle = startBattle; startBattle = async function (o) { if (ARRIVALS.pending.size) await World.arrivals(); return _startBattle(o); };

  // a fading-in entity is drawn see-through
  const _drawEnt = World.drawEnt;
  World.drawEnt = function (e, camX, camY, th) {
    if (e.fadeA === undefined || e.fadeA >= 1) return _drawEnt.call(this, e, camX, camY, th);
    ctx.save(); ctx.globalAlpha *= e.fadeA; _drawEnt.call(this, e, camX, camY, th); ctx.restore();
  };
}
