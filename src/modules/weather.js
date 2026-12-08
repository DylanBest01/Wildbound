'use strict';
/* =========================================================
   WILDBOUND — weather.js   (Modern graphics only)
   Rain over the rainforest and the mangroves, and storms over the Thunderhead country.
   The rain itself is drawn on the pixel grid: whole-pixel streaks one pixel wide, because the player
   is meant to read its edges. The tint and the lightning flash are light, so they stay smooth, and
   the tint goes under the atmosphere pass while the streaks go over it. Classic gets no weather.
   ========================================================= */
// per map theme: how hard it rains, how it falls, what it does to the colour, and whether it storms
const WEATHER = {
  tropic: { n: 160, len: 8, spd: 7.6, slant: 3.4, tint: '#5f6c98', tintA: 0.80, btlA: 0.34, sky: '#49536e', skyLo: '#7e879c', storm: 1 },  // Thunderhead and the storm country
  jungle: { n: 112, len: 6, spd: 5.6, slant: 1.4, tint: '#6e8a78', tintA: 0.66, btlA: 0.40, sky: '#93a596', skyLo: '#c2c9bf', storm: 0 },  // Fernvale rainforest: it always rains
  swamp:  { n: 54,  len: 4, spd: 4.2, slant: 1.0, tint: '#869c8c', tintA: 0.50, btlA: 0.30, sky: '#9caa9f', skyLo: '#c8cec5', storm: 0 }   // mangroves: a thin drizzle
};
const WX = { t: 0, flash: 0, next: 240, boom: -1, bolt: null };
const RAIN_C = ['rgba(186,212,238,0.42)', 'rgba(210,232,250,0.60)', 'rgba(236,248,255,0.80)'];

// the weather on this map, or null: indoors and in Classic there is none
function weatherOf(w) {
  if (typeof ATMOS === 'undefined' || !ATMOS.on || !w || !w.def || w.def.indoor) return null;
  return WEATHER[w.def.theme] || null;
}
// the colour the weather pulls the scene towards: a multiply over the graded scene, so an overcast sky
// drains the warmth out of it rather than just laying a blue film on top
function weatherTint(P, a) {
  ctx.save();
  ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = a === undefined ? P.tintA : a;
  ctx.fillStyle = P.tint; ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

/* The battle sky is a painted backdrop, so a storm there wants real weather in it rather than a wash over
   a blue one: a bank of dark cumulus rolling across the top, lit along their upper edges, and a fork of
   lightning when a strike goes off. This stands in for the fair-weather cloud layer. */
function weatherClouds(P, b) {
  if (typeof bgFamily !== 'function' || !b || bgFamily(b.bgKind) !== 'out') return;
  const t = WX.t, g = ctx;
  g.save(); g.imageSmoothingEnabled = true;
  // an overcast base first, so none of the backdrop's blue shows through the bank
  const base = g.createLinearGradient(0, 0, 0, 74);
  base.addColorStop(0, '#39415a'); base.addColorStop(0.6, '#5b6479'); base.addColorStop(1, '#9aa1ac');
  g.fillStyle = base; g.fillRect(0, 0, W, 74);
  // rolling cumulus: many overlapping lobes per row, close in tone so they read as one mass rather
  // than a line of bubbles, each row drifting at its own speed for depth
  const bank = (yBase, rad, drift, dark, lit, n) => {
    for (let i = 0; i < n; i++) {
      const sp = i * 29, x = ((sp * 11 + t * drift) % (W + 140)) - 70;
      const y = yBase + ((sp * 17) % 11) - 5, rr = rad * (0.6 + ((sp * 13) % 12) / 16);
      g.fillStyle = dark; g.beginPath(); g.arc(x, y + rr * 0.26, rr, 0, 7); g.fill();
      g.fillStyle = lit; g.beginPath(); g.arc(x - rr * 0.18, y - rr * 0.22, rr * 0.7, 0, 7); g.fill();
    }
  };
  bank(26, 19, 0.05, '#454d66', '#525a73', 26);
  bank(14, 17, 0.09, '#363d54', '#434b62', 26);
  bank(3, 14, 0.14, '#2a3146', '#353c51', 24);
  // the underside, hanging low and heavy over the horizon. It has to fade in from nothing at the top as
  // well as out at the bottom: starting it part-way down at full strength draws a hard line across the sky
  const low = g.createLinearGradient(0, 0, 0, 76);
  low.addColorStop(0, 'rgba(30,36,50,0)'); low.addColorStop(0.46, 'rgba(30,36,50,0.55)'); low.addColorStop(1, 'rgba(30,36,50,0)');
  g.fillStyle = low; g.fillRect(0, 0, W, 76);
  g.restore();
}
// a fork of lightning, worked out once per strike so it holds still while it is on screen
function weatherMakeBolt(seed) {
  const r = srand(seed >>> 0), pts = []; let x = 34 + r() * (W - 68), y = -4;
  // short steps with a hard sideways kick each time, so it zig-zags rather than drifting
  while (y < 64) { pts.push([Math.round(x), Math.round(y)]); y += 5 + r() * 6; x += (r() < 0.5 ? -1 : 1) * (7 + r() * 11); }
  pts.push([Math.round(x), Math.round(y)]);
  const fork = []; const k = 2 + ((seed >>> 3) % 2);
  if (pts[k]) { let fx = pts[k][0], fy = pts[k][1]; for (let i = 0; i < 3; i++) { fork.push([Math.round(fx), Math.round(fy)]); fy += 6 + r() * 8; fx += (r() < 0.5 ? -1 : 1) * (8 + r() * 10); } }
  return { pts, fork };
}
// drawn after the flash, or the flash washes it off the screen
function weatherDrawBolt() {
  const g = ctx, { pts, fork } = WX.bolt;
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  const line = (P2, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(P2[0][0], P2[0][1]); for (let i = 1; i < P2.length; i++) g.lineTo(P2[i][0], P2[i][1]); g.stroke(); };
  line(pts, 9, 'rgba(150,190,255,0.30)'); line(pts, 4.5, 'rgba(190,220,255,0.75)'); line(pts, 2.2, '#f2f7ff');
  if (fork.length > 1) { line(fork, 5, 'rgba(150,190,255,0.28)'); line(fork, 2.4, 'rgba(200,226,255,0.8)'); line(fork, 1.2, '#f2f7ff'); }
  g.restore();
}
/* Battles are fought in front of a painted sky, and a blue one under a downpour looks wrong. This pulls
   the sky down to an overcast grey, heaviest at the top and gone by the horizon, so the backdrop's own
   clouds darken into storm cloud instead of being painted over. Outdoor backdrops only. */
function weatherSky(P, b) {
  if (P.storm) return;                 // a storm paints its own bank in weatherClouds instead
  if (typeof bgFamily !== 'function' || !b || bgFamily(b.bgKind) !== 'out') return;
  const g = ctx.createLinearGradient(0, 0, 0, 104);
  g.addColorStop(0, P.sky); g.addColorStop(0.68, P.skyLo); g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = g; ctx.fillRect(0, 0, W, 104); ctx.restore();
}
/* the rain, and over the storm country the flash of a strike. Each drop keeps its own column and
   falls at its band's speed, so the screen reads as three depths rather than one flat sheet. */
function weatherDraw(P) {
  WX.t++;
  const t = WX.t;
  ctx.save();
  for (let i = 0; i < P.n; i++) {
    const band = i % 3, k = 0.6 + band * 0.32;
    const span = H + 24, y = ((i * 71 + t * P.spd * k) % span) - 12;
    const sway = Math.sin((t + i * 17) / 46) * 1.4;
    const x = ((i * 53 + ((i * 29) % 7)) % (W + 24)) - 12 + y * P.slant * 0.06 + sway;
    ctx.fillStyle = RAIN_C[band];
    ctx.fillRect(Math.round(x), Math.round(y), 1, Math.round(P.len * k));
  }
  // a drop breaking on the ground: a one-pixel tick, a few at a time
  ctx.fillStyle = 'rgba(226,242,255,0.5)';
  for (let i = 0; i < (P.n >> 3); i++) {
    const p = (t / 9 + i * 13) | 0, x = (p * 97 + i * 41) % W, y = (p * 59 + i * 23) % H;
    if ((t + i * 5) % 18 < 3) { ctx.fillRect(x, y, 2, 1); ctx.fillRect(x - 1, y - 1, 1, 1); ctx.fillRect(x + 2, y - 1, 1, 1); }
  }
  ctx.restore();
  if (!P.storm) return;
  // lightning: the sky lights the whole scene for a frame or two, and the thunder follows it
  if (t >= WX.next) {
    WX.flash = 1; WX.next = t + 420 + Math.floor(Math.random() * 720);
    WX.boom = t + 14 + Math.floor(Math.random() * 46);
    WX.bolt = weatherMakeBolt(t * 2654435761);
  }
  if (WX.boom === t) { if (typeof sfx === 'function') sfx('thunder'); WX.boom = -1; }
  if (WX.flash > 0) {
    const age = WX.flash++, a = age < 2 ? 0.5 : age < 4 ? 0.12 : age < 7 ? 0.34 : age < 11 ? 0.1 : 0;
    if (a > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(228,238,255,' + a + ')'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
    else WX.flash = 0;
  }
}
{
  // the overcast tint and the rain both go over the atmosphere pass, under the UI
  const _lightOverlay = lightOverlay;
  lightOverlay = function (w, camX, camY) {
    const P = weatherOf(w);
    _lightOverlay(w, camX, camY);
    if (P) { weatherTint(P); weatherDraw(P); }
  };
  // a fight in the rain is still in the rain: the map you were standing on decides it, and it lands over
  // the combatants but under the move effects and the boxes
  const _lightBattle = lightBattle;
  lightBattle = function (b) {
    _lightBattle(b);
    const P = weatherOf(World);
    if (P) {
      weatherSky(P, b); weatherTint(P, P.btlA); weatherDraw(P);
      if (P.storm && WX.bolt && WX.flash > 0 && WX.flash < 9) weatherDrawBolt();
    }
  };
  // a storm paints its own sky instead of the fair-weather clouds; lighter rain keeps them, darkened
  const _lightBattleBg = lightBattleBg;
  lightBattleBg = function (b) {
    const P = weatherOf(World);
    if (!P || !P.storm) return _lightBattleBg(b);
    weatherClouds(P, b);
  };
}
