'use strict';
/* =========================================================
   WILDBOUND — lighting.js
   Light and atmosphere over the pixel art. Nothing underneath is redrawn: this paints on top.
   Outdoors:  the sun moves with the real clock (the same clock nightNow uses). Shadows fall south,
              as they do in the Reach, swinging west in the morning and east in the afternoon and
              stretching as the sun gets low. Cloud shadows drift across the ground, the light warms
              at either end of the day, water glints, pollen drifts by day and fireflies come out at
              night, when doorways glow.
   Indoors:   warm light, and daylight falling in through the windows.
   Battles:   a painted landscape behind the grass battles (sky, sun or moon, clouds, hazy ranges, a
              gum-tree line, a field), drifting clouds, and the same light over the scene.
   The hooks are in World.draw (lightShadows, lightOverlay) and Battle.draw (lightBattleBg,
   lightBattle). ATMOS.on switches all of it off; ATMOS.hour pins the time of day (for testing).
   ========================================================= */
/* The time of day runs on its own cycle rather than the player's wall clock: one in-game day passes
   every DAY_MINS minutes of play. It rides G.time, the frame counter that already only ticks while
   you're actually playing and is already part of the save, so the hour survives a reload and doesn't
   run on while the game sits closed.
   The hour is stepped to CLOCK_STEP of an hour rather than left continuous: the grade, the shadows and
   the battle skies all cache on it, and a value that moved every frame would rebuild those every frame.
   At five in-game minutes a step the light still reads as a smooth drift.
   ATMOS.hour pins the clock outright (for testing); ATMOS.realClock puts it back on the wall clock. */
const DAY_MINS = 48;                                 // real minutes in one in-game day
const DAY_FRAMES = DAY_MINS * 60 * 60;               // at sixty steps a second
const DAY_START = 8;                                 // a new game opens at eight in the morning
const CLOCK_STEP = 1 / 12;                           // five in-game minutes
const ATMOS = { on: OPTS.gfx !== 'classic', hour: null, realClock: false };
const lightHour = () => {
  if (ATMOS.hour != null) return ATMOS.hour;
  if (ATMOS.realClock) { const d = new Date(); return d.getHours() + d.getMinutes() / 60; }
  const t = (typeof G !== 'undefined' && G && G.time) || 0;
  const h = (DAY_START + (t % DAY_FRAMES) / DAY_FRAMES * 24) % 24;
  return Math.round(h / CLOCK_STEP) * CLOCK_STEP % 24;
};
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
// 1 in full day, 0 at night, easing through dawn (5:30-8) and dusk (17:30-20)
const daylight = h => smooth(5.5, 8, h) * (1 - smooth(17.5, 20, h));
function lightMix(a, b, t) { const A = hex2rgb(a), B = hex2rgb(b); return rgb2hex(...A.map((v, i) => Math.round(lerp(v, B[i], t)))); }
// the colour of the light through the day: [hour, multiply tint, its strength, key light, its strength]
const DAY_KEYS = [
  [0, '#1a2660', 0.68, '#6a88d8', 0.10], [5, '#2c3468', 0.46, '#ff9a72', 0.10], [6.5, '#ffb48a', 0.22, '#ffcf9a', 0.22],
  [8.5, '#fff2e0', 0.06, '#fff4dc', 0.14], [14.5, '#fff0dc', 0.07, '#fff2d6', 0.15], [16.5, '#ffcf96', 0.16, '#ffd690', 0.24], [17.6, '#ffb070', 0.24, '#ffc87a', 0.30],
  [18.8, '#b46a78', 0.30, '#ff8a52', 0.18], [20.2, '#1a2660', 0.66, '#6a88d8', 0.10], [24, '#1a2660', 0.68, '#6a88d8', 0.10]
];
function dayLight(h) {
  let i = 0; while (i < DAY_KEYS.length - 2 && h >= DAY_KEYS[i + 1][0]) i++;
  const a = DAY_KEYS[i], b = DAY_KEYS[i + 1], t = (h - a[0]) / (b[0] - a[0]);
  return { tint: lightMix(a[1], b[1], t), tintA: lerp(a[2], b[2], t), key: lightMix(a[3], b[3], t), keyA: lerp(a[4], b[4], t) };
}
// where shadows point (screen pixels per pixel of height): always south, west in the morning, east in the afternoon
function sunShadow(h) {
  const k = clamp((h - 12.5) / 6, -1, 1), low = Math.abs(k);
  return { dx: k * (0.45 + low * 0.9), dy: 0.35 + low * 0.35, a: 0.34 * daylight(h) };
}
const rng = s => () => { s |= 0; s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/* --- soft textures, made once --------------------------------------------------- */
let _shadowCv = null, _cloudTex = null;
function cloudTex() {
  if (_cloudTex) return _cloudTex;
  const c = mkCanvas(256, 256), g = c.getContext('2d'), r = rng(7);
  for (let i = 0; i < 9; i++) {
    const cx = r() * 256, cy = r() * 256, rad = 30 + r() * 46;
    for (const [ox, oy] of [[0, 0], [256, 0], [-256, 0], [0, 256], [0, -256], [256, 256], [-256, -256], [256, -256], [-256, 256]]) {
      const gr = g.createRadialGradient(cx + ox, cy + oy, 0, cx + ox, cy + oy, rad);
      gr.addColorStop(0, 'rgba(0,0,0,0.9)'); gr.addColorStop(0.6, 'rgba(0,0,0,0.5)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.beginPath(); g.ellipse(cx + ox, cy + oy, rad * 1.4, rad, 0, 0, 7); g.fill();
    }
  }
  return _cloudTex = c;
}
const outdoorsNow = w => !w.def.indoor && !w.def.cave && !w.def.dark;

/* --- world: shadows, drawn on the ground before trees, buildings and people -------- */
let _shadowSig = '';
function lightShadows(w, camX, camY, trees) {
  if (!ATMOS.on || !outdoorsNow(w)) return;
  const s = sunShadow(lightHour()); if (s.a < 0.02) return;
  if (!_shadowCv) _shadowCv = mkCanvas(W / 2, H / 2);
  // while the camera, the people and the sun stay put, the shadows are the same as last frame
  let sig = camX + ',' + camY + ',' + s.dx.toFixed(2) + ',' + s.dy.toFixed(2) + ',' + w.id + ',' + trees.length;
  for (const e of w.ents) sig += ',' + e.px + ':' + e.py;
  if (sig === _shadowSig) { ctx.save(); ctx.imageSmoothingEnabled = true; ctx.globalAlpha = s.a; ctx.drawImage(_shadowCv, 0, 0, W, H); ctx.restore(); return; }
  _shadowSig = sig;
  const g = _shadowCv.getContext('2d');
  g.setTransform(0.5, 0, 0, 0.5, 0, 0); g.clearRect(0, 0, W, H); g.fillStyle = '#10202a';
  // trees: the canopy's shadow, thrown along the ground
  for (const [tx, ty] of trees) {
    const x = tx * 16 - camX + 8, y = ty * 16 - camY + 12, L = 14;
    g.beginPath(); g.ellipse(x + s.dx * L, y + s.dy * L - 2, 9 + Math.abs(s.dx) * 4, 5 + s.dy * 3, 0, 0, 7); g.fill();
    g.fillRect(Math.min(x, x + s.dx * L) - 1, y - 1, Math.abs(s.dx * L) + 2, 3);
  }
  // buildings: the footprint pushed along the shadow, joined back to the walls
  for (const b of w.def.buildings || []) {
    const bd = BUILDINGS[b.type]; if (!bd) continue;
    const x0 = b.x * 16 - camX, y0 = b.y * 16 - camY + 8, x1 = x0 + bd.w * 16, y1 = y0 + bd.h * 16 - 8, L = bd.h * 9;
    const ox = s.dx * L, oy = s.dy * L;
    g.beginPath(); g.moveTo(x0, y1); g.lineTo(x0 + ox, y1 + oy); g.lineTo(x1 + ox, y1 + oy); g.lineTo(x1 + ox, y0 + oy); g.lineTo(x1, y0); g.lineTo(x1, y1); g.closePath(); g.fill();
    if (ox < 0) { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + ox, y0 + oy); g.lineTo(x0 + ox, y1 + oy); g.lineTo(x0, y1); g.closePath(); g.fill(); }
  }
  // people and Wildlings on the map: a short shadow from the feet
  for (const e of w.ents) {
    if (e.kind === 'item' || e.camp) continue;
    const x = Math.round(e.px - camX) + 8, y = Math.round(e.py - camY) + 14;
    g.beginPath(); g.ellipse(x + s.dx * 7, y + s.dy * 5, 4 + Math.abs(s.dx) * 3, 2, 0, 0, 7); g.fill();
  }
  ctx.save(); ctx.imageSmoothingEnabled = true; ctx.globalAlpha = s.a; ctx.drawImage(_shadowCv, 0, 0, W, H); ctx.restore();
}

/* --- world: the light itself, over everything but the place-name banner ------------- */
const _motes = [];
// the tint and the vignette multiply together into one layer, built at game resolution and only when the light
// changes (multiply by a tint at alpha a is a factor of 1 - a(1 - tint) per channel; the dark vignette is a factor
// of 1 - its alpha)
let _grade = null, _gradeKey = '';
function gradeLayer(tint, tintA, day) {
  const vigA = 0.28 + 0.2 * (1 - day), key = tint + tintA.toFixed(3) + vigA.toFixed(3);
  if (_grade && _gradeKey === key) return _grade;
  _gradeKey = key; _grade = _grade || mkCanvas(W, H);
  const g = _grade.getContext('2d'), id = g.createImageData(W, H), d = id.data, [tr, tg, tb] = hex2rgb(tint);
  const fr = 1 - tintA * (1 - tr / 255), fg = 1 - tintA * (1 - tg / 255), fb = 1 - tintA * (1 - tb / 255);
  const r0 = H * 0.42, r1 = W * 0.75;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const r = Math.hypot(x + 0.5 - W / 2, y + 0.5 - H / 2), v = 1 - vigA * clamp((r - r0) / (r1 - r0), 0, 1), i = (y * W + x) * 4;
    d[i] = 255 * fr * v; d[i + 1] = 255 * fg * v; d[i + 2] = 255 * fb * v; d[i + 3] = 255;
  }
  g.putImageData(id, 0, 0);
  return _grade;
}
const _atmos = { mul: null, scr: null, key: '' };
function atmosLayers() { if (!_atmos.mul) { _atmos.mul = mkCanvas(W, H); _atmos.scr = mkCanvas(W, H); } return _atmos; }
function lightOverlay(w, camX, camY) {
  if (!ATMOS.on) return;
  const h = lightHour(), day = daylight(h), L = dayLight(h), t = Game.frame;
  ctx.save(); ctx.imageSmoothingEnabled = true;
  if (outdoorsNow(w)) {
    // Everything that darkens (cloud shadows drifting north-east, the time-of-day tint, the vignette) goes into one
    // small multiply layer, and everything that brightens (the warm key light from the sun's side, slanting sun
    // shafts in the low light of morning and afternoon) into one small screen layer. Both are built at game
    // resolution every other frame and stretched over the screen in one pass each, which is far cheaper on a
    // phone than half a dozen full-screen blends.
    const lay = atmosLayers(); const fresh = (t & 1) === 0 || lay.key !== w.id;
    if (fresh) {
      lay.key = w.id;
      const m = lay.mul.getContext('2d');
      m.globalCompositeOperation = 'copy'; m.globalAlpha = 1; m.drawImage(gradeLayer(L.tint, L.tintA, day), 0, 0);
      if (day > 0.05) {
        const tex = cloudTex(), ox = ((camX * 0.9 - t * 0.12) % 256 + 256) % 256, oy = ((camY * 0.9 + t * 0.05) % 256 + 256) % 256;
        m.globalCompositeOperation = 'multiply'; m.globalAlpha = 0.17 * day;
        for (const dx of [0, 256]) for (const dy of [0, 256]) m.drawImage(tex, dx - ox, dy - oy);
      }
      const sc = lay.scr.getContext('2d');
      sc.globalCompositeOperation = 'copy'; sc.globalAlpha = 1; sc.fillStyle = '#000'; sc.fillRect(0, 0, W, H);
      sc.globalCompositeOperation = 'screen';
      const sx = h < 12.5 ? W * 1.1 : -W * 0.1, kg = sc.createRadialGradient(sx, -20, 10, sx, -20, W * 1.3);
      kg.addColorStop(0, L.key); kg.addColorStop(1, 'rgba(0,0,0,0)');
      sc.globalAlpha = Math.min(1, L.keyA * 2); sc.fillStyle = kg; sc.fillRect(0, 0, W, H);
      const low = day * smooth(1.5, 4.5, Math.abs(h - 12.5));
      if (low > 0.05) for (let i = 0; i < 4; i++) {
        const x = ((i * 83 + t * 0.06) % (W + 120)) - 60, wdt = 14 + (i * 7) % 20, sl = h < 12.5 ? -60 : 60;
        const gr = sc.createLinearGradient(x, 0, x + wdt, 0); gr.addColorStop(0, 'rgba(255,230,170,0)'); gr.addColorStop(0.5, 'rgba(255,230,170,0.9)'); gr.addColorStop(1, 'rgba(255,230,170,0)');
        sc.globalAlpha = 0.07 * low; sc.fillStyle = gr;
        sc.beginPath(); sc.moveTo(x, 0); sc.lineTo(x + wdt, 0); sc.lineTo(x + wdt + sl, H); sc.lineTo(x + sl, H); sc.closePath(); sc.fill();
      }
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'multiply'; ctx.drawImage(lay.mul, 0, 0, W, H);
    ctx.globalCompositeOperation = 'screen'; ctx.drawImage(lay.scr, 0, 0, W, H);
    // water: glints by day, moonlight by night
    ctx.globalCompositeOperation = 'source-over';
    const x0 = Math.floor(camX / 16), y0 = Math.floor(camY / 16);
    for (let ty = y0; ty <= y0 + 13; ty++) for (let tx = x0; tx <= x0 + 16; tx++) {
      if (w.tile(tx, ty) !== '~') continue;
      for (let k = 0; k < 2; k++) {
        const hsh = ((tx * 73856093) ^ (ty * 19349663) ^ (k * 83492791)) >>> 0, ph = ((t >> 3) + hsh) % 24;
        if (ph > 3) continue;
        ctx.globalAlpha = (ph === 1 || ph === 2 ? 0.95 : 0.5) * (day > 0.2 ? 1 : 0.6);
        ctx.fillStyle = day > 0.2 ? '#ffffff' : '#c8d8ff';
        const gx = tx * 16 - camX + 2 + hsh % 12, gy = ty * 16 - camY + 3 + (hsh >> 5) % 10;
        ctx.fillRect(gx, gy, 2, 1); if (ph === 1 || ph === 2) ctx.fillRect(gx + 2, gy, 1, 1);
      }
    }
    // at night, light spills out of every doorway
    if (day < 0.6) {
      ctx.globalCompositeOperation = 'screen';
      for (const wp of w.warps) {
        if (!wp.door) continue;
        const x = wp.x * 16 - camX + 8, y = wp.y * 16 - camY + 12, gr = ctx.createRadialGradient(x, y, 2, x, y, 30);
        gr.addColorStop(0, 'rgba(255,196,110,0.9)'); gr.addColorStop(1, 'rgba(255,170,80,0)');
        ctx.globalAlpha = 0.55 * (1 - day / 0.6); ctx.fillStyle = gr; ctx.fillRect(x - 32, y - 32, 64, 64);
      }
    }
    // drifting motes: pollen and seeds by day, fireflies at night
    if (_motes.length === 0) { const r = rng(3); for (let i = 0; i < 22; i++) _motes.push({ x: r() * W, y: r() * H, v: 0.12 + r() * 0.2, p: r() * 6.28 }); }
    for (const m of _motes) {
      m.x += m.v * (day > 0.3 ? 1 : 0.3); m.y += Math.sin(t / 40 + m.p) * 0.15;
      if (m.x > W + 4) { m.x = -4; m.y = Math.random() * H; }
      const sx2 = ((m.x - camX * 0.3) % (W + 8) + W + 8) % (W + 8) - 4, sy2 = ((m.y - camY * 0.3) % H + H) % H;
      if (day > 0.3) { ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 0.55 * day; ctx.fillStyle = '#fff4c8'; ctx.fillRect(sx2, sy2, 1, 1); }
      else {
        const pulse = 0.5 + 0.5 * Math.sin(t / 18 + m.p * 3); if (pulse < 0.3) continue;
        if (m.p > 3.5) continue;   // about half of them are out at once
        ctx.globalCompositeOperation = 'screen'; const gr = ctx.createRadialGradient(sx2, sy2, 0, sx2, sy2, 3);
        gr.addColorStop(0, 'rgba(240,255,170,1)'); gr.addColorStop(0.35, 'rgba(200,255,110,0.6)'); gr.addColorStop(1, 'rgba(160,255,80,0)');
        ctx.globalAlpha = pulse * (1 - day); ctx.fillStyle = gr; ctx.fillRect(sx2 - 3, sy2 - 3, 6, 6);
      }
    }
  } else if (w.def.indoor) {
    // indoors: warm lamplight, and daylight through the windows on the top wall
    ctx.globalAlpha = 0.10; ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = '#ffe2bc'; ctx.fillRect(0, 0, W, H);
    if (day > 0.1) {
      ctx.globalCompositeOperation = 'screen';
      for (let tx = 0; tx < w.w; tx++) {
        if (w.tile(tx, 0) !== 'W') continue;
        const x = tx * 16 - camX, y = 16 - camY, gr = ctx.createLinearGradient(0, y, 0, y + 64);
        gr.addColorStop(0, 'rgba(255,240,200,0.8)'); gr.addColorStop(1, 'rgba(255,240,200,0)');
        ctx.globalAlpha = 0.22 * day; ctx.fillStyle = gr;
        ctx.beginPath(); ctx.moveTo(x + 2, y); ctx.lineTo(x + 14, y); ctx.lineTo(x + 26, y + 64); ctx.lineTo(x - 6, y + 64); ctx.closePath(); ctx.fill();
      }
    } else { ctx.globalAlpha = 0.25; ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = '#6a70a8'; ctx.fillRect(0, 0, W, H); }
  }
  // a soft vignette pulls the eye to the middle, deeper at night (outdoors it's already in the grade layer)
  if (!w.def.dark && !outdoorsNow(w)) {
    const vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, W * 0.75);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(10,8,20,${0.28 + 0.2 * (1 - day)})`);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  }
  ctx.restore();
}

/* --- battles: painted backdrops (battlebgs.js), by the half hour so the sky keeps up with the clock --- */
const _realBgCache = {};
const _baseBattleBg = battleBg;
battleBg = function (kind) {
  if (!ATMOS.on || typeof BG_RECIPE === 'undefined' || !BG_RECIPE[kind]) return _baseBattleBg(kind);
  const R = BG_RECIPE[kind], bucket = R.fam === 'cave' ? 12 : Math.floor(lightHour() * 2) / 2, key = kind + bucket;
  return _realBgCache[key] || (_realBgCache[key] = modernBattleBg(kind, bucket));
};
const bgFamily = kind => (typeof BG_RECIPE !== 'undefined' && BG_RECIPE[kind] ? BG_RECIPE[kind].fam : null);
function lightBattleBg(b) {
  if (!ATMOS.on || bgFamily(b.bgKind) !== 'out' || BG_RECIPE[b.bgKind].sky) return;
  // clouds sliding slowly across the sky
  const day = daylight(lightHour()); ctx.save(); ctx.imageSmoothingEnabled = true; ctx.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 3; i++) {
    const x = ((i * 97 + Game.frame * (0.05 + i * 0.02)) % (W + 80)) - 40, y = 12 + i * 11;
    ctx.globalAlpha = 0.35 * (day > 0.15 ? 1 : 0.35); ctx.fillStyle = day > 0.15 ? '#ffffff' : '#7080b0';
    for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.ellipse(x + k * 8, y - Math.sin(k / 3 * Math.PI) * 3, 7, 3.5, 0, 0, 7); ctx.fill(); }
  }
  ctx.restore();
}
function lightBattle(b) {
  if (!ATMOS.on) return;
  const h = lightHour(), L = dayLight(h), day = daylight(h), fam = bgFamily(b.bgKind), indoor = fam ? fam === 'in' || fam === 'cave' || !!BG_RECIPE[b.bgKind].sky : true;
  ctx.save(); ctx.imageSmoothingEnabled = true;
  if (!indoor) {
    ctx.globalAlpha = L.tintA * 0.8; ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = L.tint; ctx.fillRect(0, 0, W, 146);
    const sx = h < 12.5 ? W : 0, kg = ctx.createRadialGradient(sx, 0, 8, sx, 0, W);
    kg.addColorStop(0, L.key); kg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = L.keyA * 1.6; ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = kg; ctx.fillRect(0, 0, W, 146);
  }
  const vg = ctx.createRadialGradient(W / 2, 80, 60, W / 2, 80, 170);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(10,8,20,${0.3 + 0.15 * (1 - day)})`);
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = vg; ctx.fillRect(0, 0, W, 146);
  ctx.restore();
}
