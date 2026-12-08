'use strict';
/* =========================================================
   WILDBOUND — battlebgs.js   (Modern graphics; Classic keeps battle.js's flat backdrops)
   A painted backdrop for every kind of battle, in four families:
     outdoor   sky (following the real clock), sun or moon, clouds, ranges fading into haze, a line of
               trees or a landmark, a textured field and worn patches where the Wildlings stand
     indoor    a room: back wall, light from windows or lamps, a floor in perspective, props
     cave      rock walls lit from within: crystals, glow-worms, opal seams
     city      a skyline at the hour, lit windows after dark, a street
   Each kind is a little recipe (BG_RECIPE) for its family. The two standing spots are always at
   the same places as the classic backdrops, (184, 74) and (70, 140).
   ========================================================= */
const BG_RECIPE = {
  grass: { fam: 'out', far: ['#7f9cc0', '#6f9a7a'], trees: 'gum', tcol: '#3d6a3c', field: ['#a8cf78', '#6e9e46'], dirt: '#b89a6a', tuft: '#4e8236' },
  forest: { fam: 'out', far: ['#6f8ea0', '#4e7a58'], trees: 'dense', tcol: '#2e5a34', field: ['#8cbc64', '#4e8236'], dirt: '#9a7e56', tuft: '#3a6e2e', mist: true },
  jungle: { fam: 'out', far: ['#5e8a8a', '#3e7050'], trees: 'rainforest', tcol: '#245a30', field: ['#7ab45a', '#3e7a32'], dirt: '#7a6a48', tuft: '#2e6a2a', mist: true },
  scrub: { fam: 'out', far: ['#a08a80', '#8a9a6a'], trees: 'mallee', tcol: '#5a7a42', field: ['#c8bc7a', '#9a9452'], dirt: '#c49a6a', tuft: '#6a8a44' },
  dry: { fam: 'out', far: ['#c88a6a', '#b8603e'], trees: 'desert', tcol: '#5a6a3a', field: ['#e8a868', '#b8683a'], dirt: '#d89458', tuft: '#9a8a3a', mesa: true },
  beach: { fam: 'out', far: ['#8ab0c8', '#6aa0c0'], trees: 'palm', tcol: '#3a7a4a', field: ['#f2dca4', '#d8b878'], dirt: '#e8cc90', tuft: '#8aa858', sea: '#3a8ed8' },
  swamp: { fam: 'out', far: ['#7a8a80', '#5a6e5a'], trees: 'mangrove', tcol: '#3a5232', field: ['#8a9a62', '#5a6a3a'], dirt: '#7a6e4e', tuft: '#4a5e32', sea: '#4a6a62', mist: true },
  snow: { fam: 'out', far: ['#b8c8e0', '#a0b4d0'], trees: 'snowgum', tcol: '#4a6a5a', field: ['#f4f8fc', '#cad8ea'], dirt: '#dfe8f2', tuft: '#9ab0c8', peaks: true },
  lava: { fam: 'out', far: ['#5a3a3a', '#3a2626'], trees: 'dead', tcol: '#2a1e1a', field: ['#6a5a52', '#3e322e'], dirt: '#5a4a42', tuft: '#3a2a26', volcano: true, sky: 'ash' },
  volt: { fam: 'out', far: ['#4a5a8a', '#3a4a6a'], trees: 'gum', tcol: '#2a3e3a', field: ['#5a7a6a', '#2e4a3e'], dirt: '#5a5a5a', tuft: '#2a4a3a', sky: 'storm' },
  night: { fam: 'out', far: ['#3a4a78', '#2a3858'], trees: 'snowgum', tcol: '#1e2a3a', field: ['#6a7a9a', '#3a4868'], dirt: '#5a6080', tuft: '#2a3450', sky: 'night', peaks: true },
  indoor: { fam: 'in', wall: '#e8d4b0', trim: '#a8784a', floor: ['#c89660', '#8a5e34'], planks: true, window: true, props: 'home' },
  lodge: { fam: 'in', wall: '#cfe2ee', trim: '#6a8eaa', floor: ['#b8d0e0', '#7a98b0'], tiles: true, window: true, props: 'lodge' },
  dojo: { fam: 'in', wall: '#d8c09a', trim: '#6a4a2a', floor: ['#d8c48a', '#a8904e'], mats: true, window: true, props: 'dojo' },
  council: { fam: 'in', wall: '#c8bca8', trim: '#8a6a3a', floor: ['#b8aa90', '#6e6250'], tiles: true, props: 'hall', grand: true },
  cinema: { fam: 'in', wall: '#3a2a3a', trim: '#8a2a3a', floor: ['#5a2a3a', '#2a141e'], props: 'cinema', dark: true },
  tide: { fam: 'in', wall: '#d8eef4', trim: '#5aa0c8', floor: ['#7ac2e8', '#3a8ec0'], pool: true, window: true, props: 'pool' },
  icecave: { fam: 'cave', rock: '#4a6a8a', glow: '#a8e8ff', floor: ['#c8e0f0', '#7a9ab8'], crystals: '#b8f0ff' },
  grotto: { fam: 'cave', rock: '#2a3438', glow: '#7af0d8', floor: ['#4a5a52', '#24302c'], worms: true },
  mine: { fam: 'cave', rock: '#5a3e34', glow: '#ffb070', floor: ['#b88a5e', '#7a5438'], opals: true },
  city: { fam: 'city' }
};
function modernBattleBg(kind, h) {
  const R = BG_RECIPE[kind]; if (!R) return null;
  const c = mkCanvas(W, 146), g = c.getContext('2d'), r = rng(kind.length * 977 + 13);
  ({ out: paintOutdoor, in: paintIndoor, cave: paintCave, city: paintCity })[R.fam](g, R, h, r);
  return c;
}

/* --- shared pieces ------------------------------------------------------------------ */
function bgSky(g, R, h, r) {
  const night = R.sky === 'night', day = night ? 0 : daylight(h), golden = day * smooth(2, 5, Math.abs(h - 12.5));
  let top, hor;
  if (R.sky === 'ash') { top = '#2a1414'; hor = '#a8482a'; }
  else if (R.sky === 'storm') { top = '#1e2438'; hor = '#5a6a8a'; }
  else if (day > 0.15) { top = lightMix('#4f8ed6', '#e08a5a', golden * 0.6); hor = lightMix('#cfe6f2', '#ffd59a', golden); }
  else { top = '#0a1230'; hor = '#2a3a6a'; }
  const nightK = R.sky ? 0 : 1 - Math.min(1, day * 1.4);
  const sk = g.createLinearGradient(0, 0, 0, 78);
  sk.addColorStop(0, lightMix(top, '#0a1230', nightK)); sk.addColorStop(1, lightMix(hor, '#2a3a6a', nightK));
  g.fillStyle = sk; g.fillRect(0, 0, W, 80);
  const dark = night || (!R.sky && day < 0.4);
  if (dark) for (let i = 0; i < 80; i++) { g.globalAlpha = 0.3 + r() * 0.7; g.fillStyle = '#ffffff'; g.fillRect(Math.floor(r() * W), Math.floor(r() * 62), 1, 1); }
  g.globalAlpha = 1;
  if (!R.sky || night) {
    const sx = h < 12.5 && !night ? 196 : 52, sy = 18 + smooth(0, 1, golden) * 30;
    const glow = g.createRadialGradient(sx, sy, 2, sx, sy, 70);
    glow.addColorStop(0, !dark ? 'rgba(255,246,214,0.9)' : 'rgba(220,230,255,0.45)'); glow.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = glow; g.fillRect(0, 0, W, 90);
    g.fillStyle = !dark ? '#fffbe8' : '#eef2ff'; g.beginPath(); g.arc(sx, sy, !dark ? 7 : 5, 0, 7); g.fill();
    if (dark) { g.fillStyle = 'rgba(160,170,200,0.5)'; g.beginPath(); g.arc(sx + 1.5, sy - 1, 1.4, 0, 7); g.arc(sx - 2, sy + 1.5, 1, 0, 7); g.fill(); }
  }
  // clouds: cumulus by day, heavy grey for a storm, smoke for ash
  const n = R.sky === 'storm' ? 9 : R.sky === 'ash' ? 6 : 5;
  for (let i = 0; i < n; i++) {
    const cx = 10 + r() * 236, cy = 6 + r() * (R.sky ? 34 : 26), s = 0.6 + r() * (R.sky ? 1.3 : 0.8);
    const lo = R.sky === 'storm' ? '#2a3048' : R.sky === 'ash' ? '#3a2422' : dark ? '#3a4a78' : lightMix('#c8d2e0', '#e0b8a0', golden * 0.5);
    const hi = R.sky === 'storm' ? '#4a5470' : R.sky === 'ash' ? '#5a3a34' : dark ? '#56689a' : lightMix('#ffffff', '#ffe6c4', golden);
    for (let k = 0; k < 7; k++) {
      const bx = cx + (k - 3) * 7 * s + r() * 4, by = cy - Math.sin(k / 6 * Math.PI) * 5 * s, br = (5 + r() * 4) * s;
      g.fillStyle = lo; g.beginPath(); g.arc(bx, by + 1.5, br, 0, 7); g.fill();
      g.fillStyle = hi; g.beginPath(); g.arc(bx - 0.5, by - 0.5, br * 0.85, 0, 7); g.fill();
    }
  }
  if (R.sky === 'storm') { g.strokeStyle = '#fff6b0'; g.lineWidth = 1; g.beginPath(); let x = 40 + r() * 170, y = 14; g.moveTo(x, y); while (y < 66) { x += (r() - 0.5) * 10; y += 5 + r() * 5; g.lineTo(x, y); } g.stroke(); }
  return { day: night ? 0 : R.sky ? 0.6 : day, hor: lightMix(hor, '#2a3a6a', nightK), golden, dark };
}
function bgGrade(R, h) {
  if (R.sky === 'night') { return col => lightMix(col, '#1a2660', 0.55); }
  if (R.sky) return col => col;
  const L = dayLight(h); return col => lightMix(col, L.tint, L.tintA * 0.9);
}
function bgRidge(g, base, amp, f1, f2, col, seed, sharp) {
  const rr = rng(seed); g.fillStyle = col; g.beginPath(); g.moveTo(0, 90);
  const p1 = rr() * 6, p2 = rr() * 6;
  for (let x = 0; x <= W; x += 2) {
    let y = 0.6 * Math.sin(x / f1 + p1) + 0.4 * Math.sin(x / f2 + p2);
    if (sharp) y = 1 - Math.abs(y) * 1.4;
    g.lineTo(x, base - amp * y - amp * 0.3);
  }
  g.lineTo(W, 90); g.closePath(); g.fill();
}
function bgPatch(g, cx, cy, rx, ry, dirt, edge, grass, r) {
  const sg = g.createRadialGradient(cx + 6, cy + 4, 2, cx + 6, cy + 4, rx * 1.2); sg.addColorStop(0, 'rgba(20,24,20,0.35)'); sg.addColorStop(1, 'rgba(20,24,20,0)');
  g.fillStyle = sg; g.beginPath(); g.ellipse(cx + 6, cy + 4, rx * 1.2, ry * 1.4, 0, 0, 7); g.fill();
  const pg = g.createRadialGradient(cx - rx * 0.2, cy - ry * 0.3, 1, cx, cy, rx);
  pg.addColorStop(0, lightMix(dirt, '#ffffff', 0.22)); pg.addColorStop(0.7, dirt); pg.addColorStop(1, lightMix(dirt, edge, 0.6));
  g.fillStyle = pg; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, 7); g.fill();
  if (grass) for (let i = 0; i < rx * 3; i++) { const a = r() * 6.28, x = cx + Math.cos(a) * rx * (0.85 + r() * 0.2), y = cy + Math.sin(a) * ry * (0.85 + r() * 0.2); g.fillStyle = r() < 0.5 ? edge : grass; g.fillRect(x, y - 2, 1, 3); }
}

/* --- outdoor ------------------------------------------------------------------------ */
function paintOutdoor(g, R, h, r) {
  const S = bgSky(g, R, h, r), grade = bgGrade(R, h), hor = S.hor;
  // landmarks behind the ranges: snowy peaks, a red mesa, a smoking volcano
  if (R.peaks) {
    // jagged peaks, then snow on everything above a wavy snow line
    const peakPath = () => { const rr = rng(31), p1 = rr() * 6, p2 = rr() * 6; g.beginPath(); g.moveTo(0, 90); for (let x = 0; x <= W; x += 2) { const y = 1 - Math.abs(0.6 * Math.sin(x / 23 + p1) + 0.4 * Math.sin(x / 9 + p2)) * 1.4; g.lineTo(x, 50 - 16 * y - 5); } g.lineTo(W, 90); g.closePath(); };
    peakPath(); g.fillStyle = grade(lightMix('#7a8ab0', hor, 0.35)); g.fill();
    g.save(); g.beginPath(); g.moveTo(0, 0); for (let x = 0; x <= W; x += 4) g.lineTo(x, 38 + Math.sin(x / 13) * 3 + Math.sin(x / 5) * 1.5); g.lineTo(W, 0); g.closePath(); g.clip();
    peakPath(); g.fillStyle = grade(lightMix('#f4f8ff', hor, 0.15)); g.fill(); g.restore();
  }
  if (R.mesa) { g.fillStyle = grade(lightMix('#b4502e', hor, 0.3)); g.beginPath(); g.moveTo(150, 72); g.lineTo(160, 50); g.quadraticCurveTo(190, 44, 222, 50); g.lineTo(234, 72); g.closePath(); g.fill(); g.fillStyle = grade('#d8784a'); g.fillRect(162, 50, 56, 2); for (let i = 0; i < 6; i++) { g.fillStyle = grade('#8a3a22'); g.fillRect(166 + i * 9, 53, 1, 16); } }
  if (R.volcano) {
    g.fillStyle = '#2a1a1a'; g.beginPath(); g.moveTo(130, 72); g.lineTo(176, 26); g.lineTo(190, 26); g.lineTo(240, 72); g.closePath(); g.fill();
    const lg = g.createRadialGradient(183, 26, 1, 183, 26, 26); lg.addColorStop(0, 'rgba(255,170,60,0.9)'); lg.addColorStop(1, 'rgba(255,90,30,0)'); g.fillStyle = lg; g.fillRect(150, 0, 70, 60);
    g.strokeStyle = '#ff7a2a'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(182, 27); g.quadraticCurveTo(178, 44, 168, 60); g.stroke();
    for (let i = 0; i < 10; i++) { g.fillStyle = `rgba(60,40,40,${0.3 + r() * 0.3})`; g.beginPath(); g.arc(180 + (r() - 0.3) * 30, 20 - i * 3, 4 + i, 0, 7); g.fill(); }
  }
  bgRidge(g, 60, 9, 37, 13, grade(lightMix(R.far[0], hor, 0.45)), 21);
  if (R.sea) { const sg = g.createLinearGradient(0, 62, 0, 74); sg.addColorStop(0, grade(lightMix(R.sea, hor, 0.3))); sg.addColorStop(1, grade(R.sea)); g.fillStyle = sg; g.fillRect(0, 62, W, 12); for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(255,255,255,0.6)'; g.fillRect(r() * W, 63 + r() * 10, 2 + r() * 3, 1); } }
  else bgRidge(g, 68, 6, 29, 9, grade(lightMix(R.far[1], hor, 0.25)), 22);
  // the tree line along the horizon, its kind set by the recipe
  bgTrees(g, R, grade, hor, r);
  if (R.mist) { const mg = g.createLinearGradient(0, 56, 0, 80); mg.addColorStop(0, 'rgba(255,255,255,0)'); mg.addColorStop(0.6, 'rgba(235,245,240,0.35)'); mg.addColorStop(1, 'rgba(235,245,240,0)'); g.fillStyle = mg; g.fillRect(0, 56, W, 24); }
  // the field, finer textured with distance
  const fg = g.createLinearGradient(0, 72, 0, 146); fg.addColorStop(0, grade(lightMix(R.field[0], hor, 0.2))); fg.addColorStop(1, grade(R.field[1]));
  g.fillStyle = fg; g.fillRect(0, 72, W, 74);
  for (let i = 0; i < 1400; i++) {
    const y = 72 + Math.pow(r(), 0.7) * 74, x = r() * W, near = (y - 72) / 74;
    g.globalAlpha = 0.18 + near * 0.25; g.fillStyle = r() < 0.5 ? grade(R.tuft) : grade(lightMix(R.field[0], '#ffffff', 0.3));
    g.fillRect(x, y, 1, 1 + Math.floor(near * 2.5));
  }
  g.globalAlpha = 1;
  if (R.volcano) for (let i = 0; i < 6; i++) { g.strokeStyle = '#ff6a2a'; g.globalAlpha = 0.8; g.lineWidth = 1; g.beginPath(); let x = r() * W, y = 80 + r() * 60; g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += 6 + r() * 8; y += (r() - 0.5) * 4; g.lineTo(x, y); } g.stroke(); g.globalAlpha = 1; }
  bgPatch(g, 184, 74, 46, 9, grade(R.dirt), grade(R.tuft), grade(R.field[0]), r);
  bgPatch(g, 70, 140, 58, 11, grade(R.dirt), grade(R.tuft), grade(R.field[0]), r);
  for (let x = 0; x < W; x += 2) { const ht = 3 + r() * 7; g.fillStyle = grade(r() < 0.6 ? R.tuft : R.field[1]); g.fillRect(x, 146 - ht, 1, ht); }
  if (R.sky === 'storm') for (let i = 0; i < 160; i++) { g.fillStyle = 'rgba(200,210,240,0.35)'; const x = r() * W, y = r() * 146; g.fillRect(x, y, 1, 3); }
}
function bgTrees(g, R, grade, hor, r) {
  const base = 74, col = () => grade(lightMix(R.tcol, hor, 0.12 + r() * 0.18));
  const blob = (x, y, rx, ry, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); };
  const T = R.trees;
  for (let x = -4; x < W + 8;) {
    const c = col();
    if (T === 'gum' || T === 'snowgum' || T === 'mallee') {
      const ht = (T === 'mallee' ? 5 : 6) + r() * (T === 'mallee' ? 6 : 12), cr = 3 + r() * 4;
      if (r() < 0.45) { g.globalAlpha = 0.55; g.fillStyle = grade(lightMix(T === 'snowgum' ? '#e8e8f0' : '#bfb4a0', hor, 0.35)); g.fillRect(x, base - ht * 0.45, 1, ht * 0.45); g.globalAlpha = 1; }
      for (let k = 0; k < 3; k++) blob(x + (r() - 0.5) * cr, base - ht + r() * 4, cr, cr * 0.7, c);
      if (T === 'snowgum') blob(x - 1, base - ht - 1, cr * 0.8, cr * 0.3, grade('#f4f8ff'));
      x += 5 + Math.floor(r() * 9);
    } else if (T === 'dense' || T === 'rainforest') {
      const ht = 12 + r() * (T === 'rainforest' ? 22 : 14), cr = 5 + r() * 5;
      for (let k = 0; k < 4; k++) blob(x + (r() - 0.5) * cr, base - ht + k * 3 + r() * 3, cr, cr * 0.8, c);
      if (T === 'rainforest' && r() < 0.3) { g.strokeStyle = grade('#2a4a28'); g.lineWidth = 0.6; g.beginPath(); g.moveTo(x, base - ht); g.quadraticCurveTo(x + 3, base - ht / 2, x + 1, base - 4); g.stroke(); }
      x += 4 + Math.floor(r() * 6);
    } else if (T === 'palm') {
      if (r() < 0.25) { const ht = 14 + r() * 8; g.strokeStyle = grade('#7a6040'); g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, base); g.quadraticCurveTo(x + 3, base - ht / 2, x + 1, base - ht); g.stroke(); for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; g.strokeStyle = c; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x + 1, base - ht); g.quadraticCurveTo(x + 1 + Math.cos(a) * 5, base - ht - 3, x + 1 + Math.cos(a) * 9, base - ht + 3 + Math.abs(Math.sin(a)) * 2); g.stroke(); } }
      x += 12 + Math.floor(r() * 26);
    } else if (T === 'mangrove') {
      const ht = 8 + r() * 6, cr = 5 + r() * 3;
      g.strokeStyle = grade('#4a3a2a'); g.lineWidth = 0.6; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(x, base - 4); g.lineTo(x + k * 2, base + 1); g.stroke(); }
      blob(x, base - ht, cr, cr * 0.6, c); x += 6 + Math.floor(r() * 8);
    } else if (T === 'desert') {
      if (r() < 0.4) { const ht = 7 + r() * 6; g.fillStyle = grade('#5a4a3a'); g.fillRect(x, base - ht * 0.5, 1, ht * 0.5); blob(x, base - ht, 3 + r() * 2, 2, c); }
      else { blob(x, base - 1.5, 2.5, 1.5, grade('#9a8a3a')); }
      x += 8 + Math.floor(r() * 18);
    } else if (T === 'dead') {
      if (r() < 0.35) { const ht = 10 + r() * 8; g.strokeStyle = c; g.lineWidth = 1; g.beginPath(); g.moveTo(x, base); g.lineTo(x, base - ht); g.moveTo(x, base - ht * 0.6); g.lineTo(x - 4, base - ht * 0.9); g.moveTo(x, base - ht * 0.7); g.lineTo(x + 4, base - ht); g.stroke(); }
      x += 10 + Math.floor(r() * 20);
    } else x += 20;
  }
}

/* --- indoor ------------------------------------------------------------------------- */
function paintIndoor(g, R, h, r) {
  const day = daylight(h), dark = !!R.dark;
  // back wall with a little texture, a skirting rail and soft light from above
  const wg = g.createLinearGradient(0, 0, 0, 72); wg.addColorStop(0, shade(R.wall, dark ? -0.2 : -0.12)); wg.addColorStop(1, R.wall);
  g.fillStyle = wg; g.fillRect(0, 0, W, 72);
  for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(0,0,0,${0.03 + r() * 0.04})`; g.fillRect(r() * W, r() * 70, 1, 1); }
  if (R.grand) for (let x = 14; x < W; x += 58) { const pg = g.createLinearGradient(x, 0, x + 16, 0); pg.addColorStop(0, shade(R.wall, 0.18)); pg.addColorStop(1, shade(R.wall, -0.25)); g.fillStyle = pg; g.fillRect(x, 0, 16, 72); g.fillStyle = shade(R.trim, 0.1); g.fillRect(x - 2, 0, 20, 4); g.fillRect(x - 2, 66, 20, 6); }
  if (R.window) {
    for (const wx of [34, 122, 210]) {
      if (R.props === 'pool' && wx === 122) continue;
      const sky = g.createLinearGradient(0, 12, 0, 44); sky.addColorStop(0, day > 0.3 ? '#8ec4ee' : '#14203e'); sky.addColorStop(1, day > 0.3 ? '#dff0fa' : '#2a3a68');
      g.fillStyle = R.trim; g.fillRect(wx - 16, 10, 32, 36); g.fillStyle = sky; g.fillRect(wx - 14, 12, 28, 32); g.fillStyle = R.trim; g.fillRect(wx - 1, 12, 2, 32); g.fillRect(wx - 14, 27, 28, 2);
      if (day > 0.3) { g.save(); g.globalAlpha = 0.16 * day; g.fillStyle = '#fff6dc'; g.beginPath(); g.moveTo(wx - 14, 44); g.lineTo(wx + 14, 44); g.lineTo(wx + 34, 146); g.lineTo(wx - 4, 146); g.closePath(); g.fill(); g.restore(); }
    }
  }
  if (R.props === 'cinema') { const sg = g.createLinearGradient(0, 6, 0, 50); sg.addColorStop(0, '#e8f0ff'); sg.addColorStop(1, '#9ab0d8'); g.fillStyle = '#1a0e14'; g.fillRect(40, 4, 176, 50); g.fillStyle = sg; g.fillRect(44, 8, 168, 42); const gl = g.createRadialGradient(128, 30, 10, 128, 90, 140); gl.addColorStop(0, 'rgba(200,220,255,0.25)'); gl.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gl; g.fillRect(0, 0, W, 146); for (let x = 0; x < W; x += 3) { g.fillStyle = '#4a1a2a'; g.fillRect(x, 56 + (x % 2), 3, 16); } }
  if (R.props === 'hall') for (const bx of [58, 182]) { g.fillStyle = '#8a2a2a'; g.fillRect(bx - 8, 6, 16, 40); g.beginPath(); g.moveTo(bx - 8, 46); g.lineTo(bx, 52); g.lineTo(bx + 8, 46); g.fill(); g.fillStyle = '#e8c048'; g.beginPath(); g.arc(bx, 24, 4, 0, 7); g.fill(); }
  g.fillStyle = R.trim; g.fillRect(0, 66, W, 6); g.fillStyle = shade(R.trim, -0.3); g.fillRect(0, 71, W, 1);
  // the floor in perspective
  const fg = g.createLinearGradient(0, 72, 0, 146); fg.addColorStop(0, R.floor[0]); fg.addColorStop(1, R.floor[1]);
  g.fillStyle = fg; g.fillRect(0, 72, W, 74);
  const vx = 128, vy = 20;
  if (R.planks || R.tiles || R.mats) {
    g.strokeStyle = 'rgba(0,0,0,0.18)'; g.lineWidth = 0.8;
    for (let x = -200; x <= W + 200; x += R.mats ? 40 : 18) { g.beginPath(); g.moveTo(vx + (x - vx) * 0.25, 72); g.lineTo(x, 146); g.stroke(); }
    if (R.tiles || R.mats) for (let k = 0; k < 6; k++) { const y = 72 + Math.pow(k / 6, 1.6) * 74; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    if (R.planks) for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(0,0,0,0.1)'; g.fillRect(r() * W, 74 + r() * 70, 6 + r() * 10, 1); }
  }
  if (R.pool) {
    const pg = g.createLinearGradient(0, 96, 0, 128); pg.addColorStop(0, '#5ab4e8'); pg.addColorStop(1, '#2a7ab8');
    g.fillStyle = '#e8f4f8'; g.fillRect(0, 94, W, 36); g.fillStyle = pg; g.fillRect(0, 97, W, 30);
    for (let i = 0; i < 60; i++) { g.fillStyle = 'rgba(255,255,255,0.55)'; g.fillRect(r() * W, 98 + r() * 28, 3 + r() * 4, 1); }
  }
  // a pool of light on the floor, darker towards the edges
  const lg = g.createRadialGradient(128, 110, 10, 128, 110, 150); lg.addColorStop(0, 'rgba(255,240,210,0.18)'); lg.addColorStop(1, `rgba(0,0,0,${dark ? 0.45 : 0.22})`);
  g.fillStyle = lg; g.fillRect(0, 72, W, 74);
  // props along the back wall
  const pot = (x, leaf) => { g.fillStyle = '#a8603a'; g.fillRect(x - 5, 62, 10, 9); g.fillStyle = '#c8784a'; g.fillRect(x - 6, 61, 12, 2); for (let k = 0; k < 6; k++) { g.fillStyle = shade(leaf, (k % 3 - 1) * 0.15); g.beginPath(); g.ellipse(x + (k - 2.5) * 2.4, 54 - (k % 2) * 4, 3, 5, (k - 2.5) * 0.3, 0, 7); g.fill(); } };
  if (R.props === 'home') { pot(12, '#4a8a3a'); pot(244, '#4a8a3a'); g.fillStyle = '#7a5030'; g.fillRect(70, 50, 30, 20); g.fillStyle = '#a8784a'; g.fillRect(70, 48, 30, 3); for (let i = 0; i < 6; i++) { g.fillStyle = ['#c84a3a', '#4a7ab8', '#e8c048', '#5a9a4a'][i % 4]; g.fillRect(73 + i * 4, 52, 3, 7); } }
  if (R.props === 'lodge' || R.props === 'dojo') { pot(10, R.props === 'dojo' ? '#6a8a4a' : '#5a9ab8'); pot(246, R.props === 'dojo' ? '#6a8a4a' : '#5a9ab8'); }
  bgPatch(g, 184, 74, 46, 9, shade(R.floor[0], -0.08), shade(R.floor[0], -0.25), null, r);
  bgPatch(g, 70, 140, 58, 11, shade(R.floor[1], 0.08), shade(R.floor[1], -0.2), null, r);
}

/* --- caves -------------------------------------------------------------------------- */
function paintCave(g, R, h, r) {
  const bg = g.createLinearGradient(0, 0, 0, 80); bg.addColorStop(0, shade(R.rock, -0.55)); bg.addColorStop(1, shade(R.rock, -0.2));
  g.fillStyle = bg; g.fillRect(0, 0, W, 80);
  // layered rock walls with lit edges, and stalactites hanging from the roof
  for (let layer = 0; layer < 3; layer++) {
    const col = shade(R.rock, -0.4 + layer * 0.15); g.fillStyle = col; g.beginPath(); g.moveTo(0, 80);
    for (let x = 0; x <= W; x += 6) g.lineTo(x, 30 + layer * 12 + Math.sin(x / (11 + layer * 5) + layer) * 8 + r() * 4);
    g.lineTo(W, 80); g.closePath(); g.fill();
  }
  for (let x = 4; x < W; x += 9 + Math.floor(r() * 10)) { const ln = 6 + r() * 16; g.fillStyle = shade(R.rock, -0.35); g.beginPath(); g.moveTo(x - 3, 0); g.lineTo(x + 3, 0); g.lineTo(x, ln); g.closePath(); g.fill(); g.fillStyle = shade(R.rock, 0.1); g.fillRect(x - 1, 0, 1, ln * 0.6); }
  // what lights the cave: ice crystals, glow-worms, opal seams
  if (R.crystals) for (let i = 0; i < 14; i++) { const x = r() * W, y = 30 + r() * 44, s = 2 + r() * 4; const gl = g.createRadialGradient(x, y, 0, x, y, s * 4); gl.addColorStop(0, 'rgba(180,240,255,0.5)'); gl.addColorStop(1, 'rgba(180,240,255,0)'); g.fillStyle = gl; g.fillRect(x - s * 4, y - s * 4, s * 8, s * 8); g.fillStyle = R.crystals; g.beginPath(); g.moveTo(x, y - s * 2); g.lineTo(x + s * 0.7, y); g.lineTo(x, y + s * 0.6); g.lineTo(x - s * 0.7, y); g.closePath(); g.fill(); }
  if (R.worms) for (let i = 0; i < 120; i++) { const x = r() * W, y = r() * 60; g.globalAlpha = 0.4 + r() * 0.6; g.fillStyle = r() < 0.7 ? R.glow : '#d8fff4'; g.fillRect(x, y, 1, 1); if (r() < 0.2) { g.globalAlpha *= 0.3; g.fillRect(x, y + 1, 1, 3 + r() * 4); } }
  g.globalAlpha = 1;
  if (R.opals) for (let i = 0; i < 26; i++) { const x = r() * W, y = 20 + r() * 50; g.fillStyle = ['#5ad8a0', '#3a7ad8', '#ff6a4a', '#ffe07a', '#c88af0'][i % 5]; g.fillRect(x, y, 2, 2); g.fillStyle = '#ffffff'; g.fillRect(x, y, 1, 1); }
  // the floor, lit from the middle
  const fg = g.createLinearGradient(0, 72, 0, 146); fg.addColorStop(0, R.floor[0]); fg.addColorStop(1, R.floor[1]);
  g.fillStyle = fg; g.fillRect(0, 72, W, 74);
  for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(0,0,0,${0.08 + r() * 0.12})`; g.fillRect(r() * W, 74 + r() * 72, 1 + r() * 2, 1); }
  const lg = g.createRadialGradient(128, 100, 10, 128, 100, 160); lg.addColorStop(0, 'rgba(0,0,0,0)'); lg.addColorStop(1, 'rgba(0,0,0,0.55)');
  g.fillStyle = lg; g.fillRect(0, 0, W, 146);
  const gl = g.createRadialGradient(128, 60, 5, 128, 60, 120); gl.addColorStop(0, R.glow + '30'); gl.addColorStop(1, R.glow + '00'); g.fillStyle = gl; g.fillRect(0, 0, W, 146);
  bgPatch(g, 184, 74, 46, 9, shade(R.floor[0], -0.05), shade(R.floor[0], -0.3), null, r);
  bgPatch(g, 70, 140, 58, 11, shade(R.floor[1], 0.1), shade(R.floor[1], -0.25), null, r);
}

/* --- city --------------------------------------------------------------------------- */
function paintCity(g, R, h, r) {
  const S = bgSky(g, { sky: null }, h, r), grade = bgGrade({}, h);
  // two rows of buildings, the far one hazier; windows light up after dark
  for (const [base, hmax, haze, wmin] of [[64, 40, 0.5, 10], [72, 30, 0.15, 14]]) {
    for (let x = -6; x < W;) {
      const bw = wmin + Math.floor(r() * 16), bh = 12 + r() * hmax, col = grade(lightMix(['#6a7a8a', '#8a7a6a', '#5a6a7a', '#9a8a7a'][Math.floor(r() * 4)], S.hor, haze));
      g.fillStyle = col; g.fillRect(x, base - bh, bw, bh);
      g.fillStyle = shade(col, 0.15); g.fillRect(x, base - bh, 1, bh);
      for (let wy = base - bh + 3; wy < base - 3; wy += 4) for (let wx = x + 2; wx < x + bw - 2; wx += 3) {
        const lit = S.dark ? r() < 0.55 : r() < 0.1; g.fillStyle = lit ? '#ffd890' : grade(shade(col, -0.25)); g.fillRect(wx, wy, 1, 2);
      }
      x += bw + 1 + Math.floor(r() * 3);
    }
  }
  // a street: footpath, road and a kerb
  g.fillStyle = grade('#9a9a92'); g.fillRect(0, 72, W, 8); g.fillStyle = grade('#5a5a62'); g.fillRect(0, 80, W, 66);
  for (let x = 0; x < W; x += 24) { g.fillStyle = grade('#e8e0b0'); g.fillRect(x, 112, 12, 2); }
  for (let i = 0; i < 600; i++) { g.fillStyle = `rgba(0,0,0,${0.06 + r() * 0.08})`; g.fillRect(r() * W, 80 + r() * 66, 1, 1); }
  if (S.dark) for (const lx of [30, 128, 226]) { g.fillStyle = '#3a3a40'; g.fillRect(lx, 44, 1, 30); const lg = g.createRadialGradient(lx, 46, 1, lx, 76, 40); lg.addColorStop(0, 'rgba(255,220,150,0.6)'); lg.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = lg; g.fillRect(lx - 40, 40, 80, 60); }
  bgPatch(g, 184, 74, 46, 9, grade('#8a8a86'), grade('#6a6a6e'), null, r);
  bgPatch(g, 70, 140, 58, 11, grade('#6e6e74'), grade('#4a4a52'), null, r);
}
