'use strict';
/* =========================================================
   WILDBOUND — battle.js
   Turn-based battles, catching, experience, evolution.
   ========================================================= */
const STAT_NAME = { atk: 'Attack', def: 'Defence', spd: 'Speed', acc: 'accuracy' };
const STATUS_TAG = { psn: ['PSN', '#9a58c0'], brn: ['BRN', '#e86a30'], par: ['PAR', '#d8b020'], slp: ['SLP', '#6a7ab8'] };
const freshStages = () => ({ atk: 0, def: 0, spd: 0, acc: 0 });
const stageMul = s => s >= 0 ? (2 + s) / 2 : 2 / (2 - s);
const accMul = s => s >= 0 ? (3 + s) / 3 : 3 / (3 - s);
function xpFrac(m) { const a = xpFor(m.lvl), b = xpFor(m.lvl + 1); return clamp((m.xp - a) / (b - a), 0, 1); }

/* ---------------- backgrounds ---------------- */
const BG_CACHE = {};
function battleBg(kind) {
  if (BG_CACHE[kind]) return BG_CACHE[kind];
  const c = mkCanvas(W, 146), g = c.getContext('2d');
  const R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  const grad = (y0, y1, a, b) => { for (let y = y0; y < y1; y++) { const t = (y - y0) / (y1 - y0), A = hex2rgb(a), B = hex2rgb(b); R(0, y, W, 1, rgb2hex(...A.map((v, i) => Math.round(lerp(v, B[i], t))))); } };
  const P = {
    grass: { sky: ['#a6dcf4', '#e6f6ee'], far: '#9fd07c', ground: '#b6e08c', stripe: '#acd884', plat: '#8cc562', rim: '#6aa448', hi: '#a6da7c' },
    forest: { sky: ['#8cc4a0', '#d4ecc8'], far: '#4e8e5a', ground: '#94c470', stripe: '#88b866', plat: '#76ae56', rim: '#5a9042', hi: '#92c86e' },
    dry: { sky: ['#f4b070', '#fbe2bc'], far: '#c8704a', ground: '#e6b07a', stripe: '#dca46e', plat: '#d08a56', rim: '#b06e40', hi: '#e4a470' },
    lodge: { sky: ['#cfe6f6', '#eaf6fc'], far: '#b0d6ee', ground: '#b4dcf2', stripe: '#a6d0ea', plat: '#8cc0e4', rim: '#6aa2cc', hi: '#a8d4f0' },
    indoor: { sky: ['#efe0c0', '#f6ead2'], far: '#b08860', ground: '#d4a46a', stripe: '#c69658', plat: '#b8844c', rim: '#946a3a', hi: '#d0a06a' },
    beach: { sky: ['#9ad8f8', '#e2f4fa'], far: '#4a9ee0', ground: '#f0dca0', stripe: '#e6d090', plat: '#e2c47e', rim: '#c8a866', hi: '#f4dc9c' },
    tide: { sky: ['#cdeaf4', '#e8f6fa'], far: '#5ab0e0', ground: '#7ac2e8', stripe: '#6ab4de', plat: '#d6eef2', rim: '#a8ccd8', hi: '#ecf8fa' },
    mine: { sky: ['#2e2228', '#5a3e34'], far: '#8a5a3a', ground: '#b88a5e', stripe: '#a87a50', plat: '#d0a070', rim: '#a87a50', hi: '#e0b888' }
  }[kind] || (typeof BG_EXTRA !== 'undefined' && BG_EXTRA[kind]) || {};
  grad(0, 72, P.sky[0], P.sky[1]);
  if (P.deco) P.deco(R, g);
  if (kind === 'beach') { R(0, 54, W, 18, '#4a9ee0'); for (let x = 4; x < W; x += 22) R(x, 58 + (x % 3) * 4, 8, 1, '#a8e0fa'); R(0, 70, W, 2, '#f8f0d0'); }
  if (kind === 'tide') { for (let x = 0; x < W; x += 16) R(x, 0, 1, 66, '#b8dce8'); for (let y = 0; y < 66; y += 16) R(0, y, W, 1, '#b8dce8'); R(0, 66, W, 6, '#9ccde0'); }
  if (kind === 'mine') { for (let i = 0; i < 28; i++) { const x = (i * 53) % W, y = 6 + (i * 29) % 58; R(x, y, 2, 2, OPAL[i % 5]); R(x + 1, y - 1, 1, 1, '#ffffff'); } R(0, 66, W, 6, '#5a3a2a'); }
  if (kind === 'grass' || kind === 'dry' || kind === 'beach') { g.fillStyle = 'rgba(255,255,255,.85)'; for (const [x, y, w] of [[30, 14, 30], [150, 22, 40], [220, 10, 24]]) { g.beginPath(); g.ellipse(x, y, w / 2, 5, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(x + w / 4, y - 3, w / 4, 4, 0, 0, 7); g.fill(); } }
  if (kind === 'grass') { for (let x = 0; x < W; x++) { const y = 58 + Math.round(Math.sin(x / 22) * 4 + Math.sin(x / 9) * 2); R(x, y, 1, 72 - y, P.far); } }
  if (kind === 'forest') { for (let i = 0; i < 14; i++) { const x = i * 20 - 6 + (i % 2) * 6, r = 14 + (i % 3) * 3; g.fillStyle = P.far; g.beginPath(); g.arc(x, 64 - r * 0.6, r, 0, 7); g.fill(); R(x - 2, 60, 4, 12, '#3a5a3a'); } }
  if (kind === 'dry') { g.fillStyle = P.far; g.beginPath(); g.moveTo(40, 72); g.lineTo(62, 44); g.lineTo(150, 42); g.lineTo(170, 72); g.fill(); g.fillStyle = '#a85a3a'; g.fillRect(62, 52, 90, 2); g.fillRect(56, 60, 104, 2); }
  if (kind === 'lodge') { for (let x = 8; x < W; x += 48) { R(x, 10, 20, 6, '#ffffff'); R(x + 4, 6, 12, 4, '#ffffff'); } R(0, 66, W, 6, '#9cc6e2'); }
  if (kind === 'indoor') { R(0, 56, W, 16, '#b08860'); R(0, 56, W, 2, '#c9a27a'); R(0, 70, W, 2, '#7a5a3a'); }
  R(0, 72, W, 74, P.ground);
  for (let y = 78; y < 146; y += 7) R(0, y, W, 1, P.stripe);
  const plat = (cx, cy, rx, ry) => { g.fillStyle = P.rim; g.beginPath(); g.ellipse(cx, cy + 2, rx, ry, 0, 0, 7); g.fill(); g.fillStyle = P.plat; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, 7); g.fill(); g.fillStyle = P.hi; g.beginPath(); g.ellipse(cx - rx * 0.2, cy - ry * 0.25, rx * 0.55, ry * 0.4, 0, 0, 7); g.fill(); };
  plat(184, 74, 50, 11); plat(70, 140, 62, 13);
  return BG_CACHE[kind] = pixelize(c, null, false);
}

/* ---------------- battle intro wipe ---------------- */
async function battleIntroFx(trainer) {
  sfx('encounter');
  for (let i = 0; i < 2; i++) { Game.fadeCol = '#ffffff'; await tween(5, t => Game.fadeA = t * 0.85); await tween(5, t => Game.fadeA = 0.85 * (1 - t)); }
  Game.fadeA = 0; Game.fadeCol = '#000';
  let p = 0;
  Game.overlay = () => {
    ctx.fillStyle = '#000';
    if (trainer) { ctx.beginPath(); ctx.moveTo(W / 2, H / 2); ctx.arc(W / 2, H / 2, 200, -Math.PI / 2, -Math.PI / 2 + p * Math.PI * 2); ctx.closePath(); ctx.fill(); }
    else { const n = 8, h = H / n, w = Math.ceil(W * p); for (let i = 0; i < n; i++) { if (i % 2) ctx.fillRect(0, i * h, w, h); else ctx.fillRect(W - w, i * h, w, h); } }
  };
  await tween(28, t => p = t);
  Game.fadeA = 1; Game.overlay = null;
}

/* ---------------- start / end ---------------- */
async function startBattle(o) {
  const prevScene = Game.scene;
  Game.lock++;
  const T = o.trainer ? TRAINERS[o.trainer] : null;
  Sound.play(o.music || (T && T.music ? T.music : T && /^Snare/.test(T.cls) ? 'snare' : T && T.cls === 'Rival' ? 'rival' : T && T.leader ? 'leader' : T ? 'trainer' : o.wild && SPECIES[o.wild.sp].legendary ? (TRACKS[o.wild.sp] ? o.wild.sp : 'legend') : 'battle'));
  await battleIntroFx(!!T);
  const b = new Battle(o);
  Game.scene = b;
  await fadeIn(14);
  let res;
  try { res = await b.run(); } catch (e) { console.error(e); res = 'run'; }
  await fadeOut(18);
  if (res !== 'lose') for (const m of G.party) if (canEvolve(m)) await evolveScene(m);
  // after the dust settles, everyone gets a little Grit back (a tenth, at least 1)
  for (const m of G.party) if (m.hp > 0) gainGrit(m, 10);
  Game.scene = prevScene;
  const whiteout = !o.noWhiteout && (res === 'lose' || !hasHealthy());
  if (whiteout) { const h = G.lastHeal; healParty(); World.load(h.map, h.x, h.y, h.dir); }
  if (o.noWhiteout && res === 'lose') healParty();
  Sound.play(MAPS[World.id].music);
  await fadeIn(18);
  Game.lock = Math.max(0, Game.lock - 1);
  if (whiteout) {
    if (G.lastHeal.map === 'home') await say('Mum: Oh, love, you look exhausted! Have a rest. Your Wildlings are all patched up.');
    else await say('Ranger: We found you out on the track and patched up your Wildlings. Take it easy, OK?');
    return 'lose';
  }
  return res;
}

/* ---------------- command menus ---------------- */
// top row FIGHT BAG REST, bottom row PARTY RUN
const CMDS = ['FIGHT', 'BAG', 'REST', 'PARTY', 'RUN'];
class CmdUI {
  constructor(b, i) { this.b = b; this.i = i || 0; }
  update() {
    let i = this.i; const row = i < 3 ? 0 : 1, col = row ? i - 3 : i;
    if (inp.rep('left') && col > 0) i--;
    if (inp.rep('right') && col < (row ? 1 : 2)) i++;
    if (inp.rep('up') && row) i = col;
    if (inp.rep('down') && !row) i = 3 + Math.min(1, col);
    if (i !== this.i) { this.i = i; sfx('move'); }
    if (inp.ok()) { sfx('blip'); closeUI(this, this.i); }
  }
  draw() {
    drawBox(2, 146, 116, 44);
    const q = monName(this.b.me) + ' do?';
    drawText('What will', 11, 157, C.ink, C.shadow); drawText(q, 11, 172, C.ink, C.shadow, textW(q) > 100 ? FONT_SM : FONT);
    drawBox(118, 146, 136, 44);
    CMDS.forEach((s, k) => { const x = [130, 178, 216][k < 3 ? k : k - 3], y = 157 + (k < 3 ? 0 : 15); drawText(s, x, y, C.ink, C.shadow); if (k === this.i) drawCursor(x - 9, y); });
  }
}
class MoveUI {
  constructor(m, i) { this.m = m; this.i = Math.min(i || 0, m.moves.length - 1); }
  update() {
    const n = this.m.moves.length; let i = this.i;
    if (inp.rep('left') && (i & 1)) i--;
    if (inp.rep('right') && !(i & 1) && i + 1 < n) i++;
    if (inp.rep('up') && i >= 2) i -= 2;
    if (inp.rep('down') && i + 2 < n) i += 2;
    if (i !== this.i) { this.i = i; sfx('move'); }
    if (inp.ok()) { sfx('blip'); closeUI(this, this.i); } else if (inp.back()) { sfx('back'); closeUI(this, -1); }
  }
  draw() {
    drawBox(2, 146, 252, 44);
    // names longer than 10 letters overflow their column in the 8px font, so the whole set drops to the 6px font
    const small = this.m.moves.some(s => MOVES[s.id].name.length > 10);
    this.m.moves.forEach((s, k) => { const x = 18 + (k & 1) * 90, y = 157 + (k >> 1) * 15; drawText(MOVES[s.id].name, x, y + (small ? 1 : 0), canAfford(this.m, s.id) ? C.ink : C.soft, C.shadow, small ? FONT_SM : FONT); if (k === this.i) drawCursor(x - 9, y); });
    ctx.fillStyle = '#e2d6c0'; ctx.fillRect(196, 151, 1, 35);
    const s = this.m.moves[this.i], mv = MOVES[s.id], cost = moveCost(this.m, s.id);
    drawText('GRIT', 202, 151, C.soft, null, FONT_SM);
    drawTextR(String(cost), 248, 151, cost > gritOf(this.m) ? C.hpR : '#c07a18', null, FONT_SM);
    drawText('POW', 202, 159, C.soft, null, FONT_SM); drawTextR(mv.pow ? String(mv.pow) : '--', 248, 159, C.ink, null, FONT_SM);
    drawText('ACC', 202, 167, C.soft, null, FONT_SM); drawTextR(mv.acc ? String(mv.acc) : '--', 248, 167, C.ink, null, FONT_SM);
    typePill(mv.type, 202, 176, 46, 10);
  }
}
function typePill(type, x, y, w = 40, h = 11) {
  ctx.fillStyle = shade(TYPE_COL[type], -0.35); ctx.fillRect(x, y, w, h);
  ctx.fillStyle = TYPE_COL[type]; ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
  drawTextC(type.toUpperCase(), x + w / 2, y + Math.round((h - 6) / 2), '#ffffff', shade(TYPE_COL[type], -0.45), FONT_SM);
}
/* a panel describing one move: name, type, power, accuracy, Grit cost and what it does */
function drawMoveInfo(id, label, x = 2, y = 2, w = 252, h = 56) {
  const mv = MOVES[id];
  drawBox(x, y, w, h);
  drawText(label, x + 10, y + 8, C.sel, null, FONT_SM);
  drawText(mv.name, x + 10, y + 16, C.ink, C.shadow);
  typePill(mv.type, x + w - 58, y + 8, 48);
  drawTextR(`POW ${mv.pow || '--'}  ACC ${mv.acc || '--'}  GRIT ${moveCostPts(id)}`, x + w - 10, y + 21, C.soft, null, FONT_SM);
  wrapText(moveDesc(id), w - 20, FONT_SM).slice(0, 3).forEach((l, k) => drawText(l, x + 10, y + 29 + k * 8, C.ink, null, FONT_SM));
}
function statusPill(st, x, y) {
  const [t, col] = STATUS_TAG[st];
  ctx.fillStyle = shade(col, -0.35); ctx.fillRect(x, y, 24, 10); ctx.fillStyle = col; ctx.fillRect(x + 1, y + 1, 22, 8);
  drawTextC(t, x + 12, y + 2, '#ffffff', null, FONT_SM);
}

/* ---------------- the battle ---------------- */
class Battle {
  constructor(o) {
    this.o = o; this.wild = !!o.wild;
    this.T = o.trainer ? TRAINERS[o.trainer] : null;
    this.foeParty = this.wild ? [o.wild] : trainerTeam(o.trainer).map(([sp, l, mv]) => makeMon(sp, l, mv));
    this.foeItems = this.T && this.T.items ? this.T.items.slice() : [];
    this.bgImg = battleBg(o.bg || MAPS[World.id].bg || 'grass');
    this.foeI = 0; this.meI = Math.max(0, firstHealthy());
    this.st = { me: freshStages(), foe: freshStages() };
    this.part = new Set([this.meI]);
    const sv = () => ({ sc: 1, ox: 0, oy: 0, white: 0, show: false, blink: false, clip: false });
    this.vis = { me: sv(), foe: sv(), meTr: { show: true, ox: 0 }, foeTr: { show: false, ox: 0 }, infoMe: false, infoFoe: false };
    this.hpd = { me: 0, foe: 0 }; this.xpd = 0; this.fx = []; this.charm = null; this.proj = null;
    this.runs = 0; this.turnN = 0; this.cmdI = 0; this.moveI = 0; this.broke = false;
    this.rangs = []; // boomerangs in flight: { side, user, mv, turn }
  }
  get me() { return G.party[this.meI]; }
  get foe() { return this.foeParty[this.foeI]; }
  nm(side) { return side === 'me' ? monName(this.me) : (this.wild ? 'Wild ' : 'Foe ') + monName(this.foe); }
  say(t, auto) { return say(t, auto ? { auto } : {}); }
  center(side) { return side === 'me' ? { x: 70 + this.vis.me.ox, y: 112 } : { x: 184 + this.vis.foe.ox, y: 48 }; }

  update() {
    for (let i = 0; i < this.fx.length; i++) { const f = this.fx[i]; f.x += f.vx; f.y += f.vy; f.vy += f.g || 0; if (--f.life <= 0) this.fx.splice(i--, 1); }
    if (Game.frame % 7 === 0) for (const side of ['me', 'foe']) {
      const v = this.vis[side], m = side === 'me' ? this.me : this.foe;
      if (!m || !v.show || v.sc < 1 || v.clip) continue;
      const my = SPECIES[m.sp].mystic; if (!my) continue;
      const ax = side === 'me' ? 70 : 184, ay = side === 'me' ? 144 : 80;
      this.fx.push({ x: ax - 28 + rnd(56) + v.ox, y: ay - 58 + rnd(50), vx: 0, vy: -0.3, life: 30 + rnd(20), col: chance(0.4) ? '#ffffff' : my, s: 1 + rnd(2) });
    }
  }
  draw() {
    ctx.drawImage(this.bgImg, 0, 0);
    const v = this.vis;
    if (v.foeTr.show && this.T) ctx.drawImage(trainerSprite(this.T.look), 160 + v.foeTr.ox, 12);
    this.drawMon('foe');
    if (v.meTr.show) ctx.drawImage(trainerSprite('player', true), 46 + v.meTr.ox, 80);
    this.drawMon('me');
    if (this.charm && this.charm.show) {
      const c = this.charm; ctx.save(); ctx.translate(Math.round(c.x), Math.round(c.y)); ctx.rotate(c.r || 0); ctx.drawImage(itemIcon('charm'), -8, -8); ctx.restore();
      if (c.stars) for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + (i - 1) * 0.7, d = 10 + (Game.frame % 30) / 2; ctx.fillStyle = '#f8e070'; ctx.fillRect(Math.round(c.x + Math.cos(a) * d) - 1, Math.round(c.y + Math.sin(a) * d) - 1, 3, 3); }
    }
    if (this.proj) { const p = this.proj; ctx.fillStyle = shade(p.col, -0.3); ctx.fillRect(Math.round(p.x) - 4, Math.round(p.y) - 4, 8, 8); ctx.fillStyle = p.col; ctx.fillRect(Math.round(p.x) - 3, Math.round(p.y) - 3, 6, 6); ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(p.x) - 2, Math.round(p.y) - 2, 2, 2); }
    for (const f of this.fx) { ctx.fillStyle = f.col; ctx.fillRect(Math.round(f.x), Math.round(f.y), f.s, f.s); }
    if (v.infoFoe) this.drawFoeBox();
    if (v.infoMe) this.drawMeBox();
    if (!this.wild && this.T && v.foeTr.show && this.showBalls) this.drawBalls();
    if (!UIs.length) drawBox(2, 146, 252, 44);
  }
  drawMon(side) {
    const v = this.vis[side]; if (!v.show || v.sc <= 0) return;
    const m = side === 'me' ? this.me : this.foe; if (!m) return;
    if (v.blink && ((Game.frame >> 2) & 1)) return;
    const img = side === 'me' ? monBack(m.sp) : monSprite(m.sp);
    const ax = side === 'me' ? 70 : 184, ay = side === 'me' ? 144 : 80;
    const bob = (!v.clip && v.sc >= 1 && ((Game.frame >> 5) & 1)) ? 1 : 0;
    const w = Math.round(img.width * v.sc), h = Math.round(img.height * v.sc);
    const x = Math.round(ax - w / 2 + v.ox), y = Math.round(ay - h + v.oy + bob);
    // a soft contact shadow on the platform, as wide as the Wildling's feet (it stays put while the sprite bobs)
    if (!v.clip && v.sc >= 1) {
      if (!img._foot) {
        const d = img.getContext('2d').getImageData(0, 0, img.width, img.height).data; let x0 = img.width, x1 = -1;
        for (let yy = img.height - 1; yy >= img.height * 0.72 && x1 < 0; yy--) for (let xx = 0; xx < img.width; xx++) if (d[(yy * img.width + xx) * 4 + 3]) { x0 = Math.min(x0, xx); x1 = Math.max(x1, xx); }
        img._foot = x1 < 0 ? [img.width * 0.3, img.width * 0.7] : [x0, x1];
      }
      const fx0 = x + img._foot[0] * v.sc, fw = Math.max(16, (img._foot[1] - img._foot[0]) * v.sc + 8), cx = fx0 + fw / 2 - 4;
      ctx.fillStyle = 'rgba(20,24,30,0.2)';
      ctx.fillRect(Math.round(cx - fw * 0.36), ay - 3, Math.round(fw * 0.72), 1); ctx.fillRect(Math.round(cx - fw / 2), ay - 2, Math.round(fw), 3); ctx.fillRect(Math.round(cx - fw * 0.36), ay + 1, Math.round(fw * 0.72), 1);
    }
    ctx.save();
    if (v.clip) { ctx.beginPath(); ctx.rect(0, 0, W, ay); ctx.clip(); }
    // Spirit-type Wildlings shimmer in and out, never quite all there
    if (SPECIES[m.sp].types.includes('Spirit')) ctx.globalAlpha = 0.72 + 0.22 * Math.sin(Game.frame / 14);
    ctx.drawImage(img, x, y, w, h);
    ctx.globalAlpha = 1;
    if (v.white > 0) { ctx.globalAlpha = clamp(v.white, 0, 1); ctx.drawImage(monWhite(m.sp, side === 'me'), x, y, w, h); ctx.globalAlpha = 1; }
    ctx.restore();
  }
  drawFoeBox() {
    const m = this.foe, x = 6 + Math.min(0, this.vis.foe.ox), y = 8;
    drawBox(x, y, 122, 34);
    drawText(monName(m), x + 10, y + 9, C.ink, C.shadow);
    if (this.wild && G.caught[m.sp]) ctx.drawImage(itemIcon('ball'), 0, 0, 16, 16, x + 108, y + 7, 10, 10);
    if (m.status) statusPill(m.status, x + 9, y + 21); else drawText('Lv' + m.lvl, x + 10, y + 21, C.ink, null, FONT_SM);
    this.hpBar(x + 50, y + 22, 64, this.hpd.foe / maxHP(m));
    this.gritBar(x + 50, y + 28, 64, m);
  }
  // the Grit bar is gold when Fired up, orange when steady and red when Winded
  gritBar(x, y, w, m) {
    ctx.fillStyle = '#3a302a'; ctx.fillRect(x, y, w, 3);
    ctx.fillStyle = GRIT_STATE[gritState(m)][1]; ctx.fillRect(x + 1, y + 1, Math.round((w - 2) * clamp(gritOf(m) / gritMax(m), 0, 1)), 1);
  }
  drawMeBox() {
    const m = this.me, x = 130, y = 96;
    drawBox(x, y, 124, 48);
    drawText(monName(m), x + 10, y + 9, C.ink, C.shadow);
    if (m.status) statusPill(m.status, x + 9, y + 21); else drawText('Lv' + m.lvl, x + 10, y + 21, C.ink, null, FONT_SM);
    this.hpBar(x + 50, y + 22, 66, this.hpd.me / maxHP(m));
    drawTextR(Math.ceil(this.hpd.me) + '/' + maxHP(m), x + 116, y + 30, C.ink, null, FONT_SM);
    const gs = gritState(m);
    drawText('GRIT ' + gritOf(m) + '/' + gritMax(m), x + 10, y + 30, GRIT_STATE[gs][2], null, FONT_SM);
    this.gritBar(x + 9, y + 37, 107, m);
    ctx.fillStyle = '#3a302a'; ctx.fillRect(x + 9, y + 40, 107, 3);
    ctx.fillStyle = '#5aa8e8'; ctx.fillRect(x + 10, y + 41, Math.round(105 * this.xpd), 1);
  }
  hpBar(x, y, w, fr) {
    ctx.fillStyle = '#3a302a'; ctx.fillRect(x - 12, y - 1, w + 13, 6);
    drawText('HP', x - 11, y, '#f8d040', null, FONT_SM);
    ctx.fillStyle = '#6a5c50'; ctx.fillRect(x, y, w, 4);
    const f = Math.round(w * clamp(fr, 0, 1));
    if (f > 0) { ctx.fillStyle = hpColor(fr); ctx.fillRect(x, y, f, 4); ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.fillRect(x, y, f, 1); }
  }
  drawBalls() {
    const n = this.foeParty.length;
    drawBox(130, 40, 16 + n * 12, 20);
    this.foeParty.forEach((m, i) => { const img = itemIcon('ball'); ctx.globalAlpha = m.hp > 0 ? 1 : 0.35; ctx.drawImage(img, 0, 0, 16, 16, 138 + i * 12, 45, 10, 10); ctx.globalAlpha = 1; });
  }

  /* ----- effects ----- */
  burst(side, col, n = 10) { const c = this.center(side); for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, s = 0.8 + Math.random() * 1.8; this.fx.push({ x: c.x, y: c.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 16 + rnd(10), col, s: 2 + rnd(2) }); } }
  async statFx(side, up) {
    const c = this.center(side);
    for (let i = 0; i < 14; i++) this.fx.push({ x: c.x - 24 + rnd(48), y: up ? c.y + 24 : c.y - 28, vx: 0, vy: up ? -1.4 - Math.random() : 1.4 + Math.random(), life: 22 + rnd(10), col: up ? '#ff8a5a' : '#5a9ae8', s: 2 });
    sfx(up ? 'statup' : 'statdown');
    await wait(30);
  }
  async blink(side) { const v = this.vis[side]; v.blink = true; await wait(22); v.blink = false; }
  async animHP(side, to) {
    const from = this.hpd[side], n = clamp(Math.abs(to - from) * 2, 10, 50);
    await tween(n, t => this.hpd[side] = lerp(from, to, t));
    this.hpd[side] = to;
  }
  async animAttack(side, mv) {
    const v = this.vis[side], ts = side === 'me' ? 'foe' : 'me', dir = side === 'me' ? 1 : -1, col = TYPE_COL[mv.type];
    if (mv.fx === 'proj') {
      await tween(6, t => v.ox = -dir * 4 * t);
      const a = this.center(side), b = this.center(ts), pr = this.proj = { x: a.x, y: a.y, col };
      v.ox = 0;
      await tween(16, t => { pr.x = lerp(a.x, b.x, t); pr.y = lerp(a.y, b.y, t) - Math.sin(t * Math.PI) * 14; });
      this.proj = null;
    } else {
      await tween(7, t => v.ox = dir * 20 * easeOut(t));
      await tween(9, t => v.ox = dir * 20 * (1 - t));
    }
    this.burst(ts, col, 12);
  }

  /* ----- send outs ----- */
  async meSendOut(first) {
    const v = this.vis, m = this.me;
    this.part.add(this.meI); this.st.me = freshStages(); this.hpd.me = m.hp; this.xpd = xpFrac(m);
    if (first) { await tween(18, t => v.meTr.ox = -110 * t); v.meTr.show = false; }
    const tb = await holdText(`Let's go, ${monName(m)}!`);
    sfx('throw');
    v.me.show = true; v.me.white = 1; v.me.ox = 0; v.me.oy = 0;
    await tween(14, t => v.me.sc = t);
    this.burst('me', '#ffffff', 12); cry(m.sp);
    await tween(12, t => v.me.white = 1 - t);
    v.infoMe = true;
    await wait(12); removeUI(tb);
    if (gritState(m) === 'winded') await this.say(`${monName(m)} is winded. It needs to catch its breath!`, 50);
  }
  async foeSendOut() {
    const v = this.vis, m = this.foe;
    this.st.foe = freshStages(); this.hpd.foe = m.hp; markSeen(m.sp);
    this.showBalls = true;
    if (v.foeTr.show) { await wait(10); this.showBalls = false; await tween(18, t => v.foeTr.ox = 110 * t); v.foeTr.show = false; }
    const tb = await holdText(`${this.T.cls} ${this.T.name} sent out ${monName(m)}!`);
    sfx('throw');
    v.foe.show = true; v.foe.white = 1; v.foe.ox = 0; v.foe.oy = 0;
    await tween(14, t => v.foe.sc = t);
    this.burst('foe', '#ffffff', 12); cry(m.sp);
    await tween(12, t => v.foe.white = 1 - t);
    v.infoFoe = true;
    await wait(12); removeUI(tb);
  }
  async recall() {
    const v = this.vis.me;
    await this.say(`${monName(this.me)}, come back!`, 40);
    await tween(12, t => { v.white = t; v.sc = 1 - t; });
    v.show = false; v.white = 0; this.vis.infoMe = false;
  }
  async faintAnim(side) {
    const v = this.vis[side], m = side === 'me' ? this.me : this.foe;
    cry(m.sp); await wait(20); sfx('faint');
    v.clip = true; await tween(22, t => v.oy = 66 * t);
    v.show = false; v.clip = false; v.oy = 0;
    if (side === 'foe') this.vis.infoFoe = false; else this.vis.infoMe = false;
  }

  /* ----- main loop ----- */
  async run() {
    const v = this.vis;
    v.foeTr.show = !this.wild; v.foe.show = this.wild; v.foe.sc = 1;
    v.foeTr.ox = -200; v.foe.ox = -200; v.meTr.ox = 200;
    await tween(40, t => { const e = easeOut(t); v.foeTr.ox = v.foe.ox = -200 * (1 - e); v.meTr.ox = 200 * (1 - e); });
    v.foe.ox = 0;
    if (this.wild) {
      markSeen(this.foe.sp); this.hpd.foe = this.foe.hp; cry(this.foe.sp); v.infoFoe = true;
      await this.say(SPECIES[this.foe.sp].legendary ? `The legendary ${monName(this.foe)} stands its ground!` : `A wild ${monName(this.foe)} jumped out!`);
    } else {
      this.showBalls = true;
      await this.say(`${this.T.cls} ${this.T.name} wants to battle!`);
      await this.foeSendOut();
    }
    await this.meSendOut(true);
    for (;;) {
      const act = await this.chooseAction();
      const r = await this.turn(act);
      if (r) return await this.finish(r);
    }
  }
  async chooseAction() {
    for (;;) {
      this.cmdI = await openUI(new CmdUI(this, this.cmdI));
      const c = ['FIGHT', 'BAG', 'PARTY', 'RUN'].indexOf(CMDS[this.cmdI]);
      if (CMDS[this.cmdI] === 'REST') {
        if (gritOf(this.me) >= gritMax(this.me)) { await this.say(`${monName(this.me)} is already full of ${GRIT}!`); continue; }
        return { kind: 'rest' };
      }
      if (c === 0) {
        if (this.me.moves.every(s => !canAfford(this.me, s.id))) { await this.say(`${monName(this.me)} is out of ${GRIT}! It has to catch its breath.`); return { kind: 'rest' }; }
        const mi = await openUI(new MoveUI(this.me, this.moveI));
        if (mi < 0) continue;
        this.moveI = mi;
        const slot = this.me.moves[mi];
        if (!slot) continue;
        if (!canAfford(this.me, slot.id)) {
          if (await ask(`Not enough ${GRIT} for ${MOVES[slot.id].name}! Catch a breath instead?`) === 0) return { kind: 'rest' };
          continue;
        }
        return { kind: 'move', slot };
      }
      if (c === 1) {
        const r = await bagScreen('battle', this);
        if (!r) continue;
        if (ITEMS[r.item].kind === 'charm') {
          if (!this.wild) { await this.say('You can\'t bond with another trainer\'s Wildling!'); continue; }
          return { kind: 'catch', item: r.item };
        }
        return { kind: 'heal', item: r.item, target: r.target };
      }
      if (c === 2) {
        const idx = await partyScreen('battle', this.meI);
        if (idx == null || idx < 0) continue;
        return { kind: 'switch', idx };
      }
      if (c === 3) {
        if (!this.wild) { await this.say('There\'s no running from a trainer battle!'); continue; }
        return { kind: 'run' };
      }
    }
  }
  speed(side) { const m = side === 'me' ? this.me : this.foe; return stat(m, 'spd') * stageMul(this.st[side].spd) * (m.status === 'par' ? 0.5 : 1); }
  // a side's current types: its species' types, unless Opal Shift changed them this battle
  typesOf(side) { const m = side === 'me' ? this.me : this.foe; return this.st[side].types || SPECIES[m.sp].types; }
  foeChoose() {
    const f = this.foe, usable = f.moves.filter(s => canAfford(f, s.id));
    if (!usable.length) return 'rest';
    if (this.wild) return usable[rnd(usable.length)];
    let best = usable[0], bs = -1;
    for (const s of usable) {
      const mv = MOVES[s.id]; let sc;
      if (mv.pow) sc = mv.pow * typeEff(mv.type, this.typesOf('me')) * (SPECIES[f.sp].opalShift || this.typesOf('foe').includes(mv.type) ? 1.5 : 1) * (mv.acc || 100) / 100 * (mv.rang ? 1.8 : 1);
      else { sc = this.turnN <= 1 ? 50 : 18; if (mv.eff.status && this.me.status) sc = 0; if (mv.eff.stat && !mv.eff.self && this.st.me[mv.eff.stat] <= -2) sc = 5; }
      sc *= 0.7 + Math.random() * 0.6;
      if (sc > bs) { bs = sc; best = s; }
    }
    return best;
  }
  foeAction() {
    const f = this.foe;
    if (this.foeItems.length && f.hp > 0 && f.hp < maxHP(f) * 0.3 && chance(0.75)) return { kind: 'item', item: this.foeItems.shift() };
    const s = this.foeChoose();
    return s === 'rest' ? { kind: 'rest' } : { kind: 'move', slot: s };
  }
  // skip a turn to win back half of its Grit
  async rest(side) {
    const m = side === 'me' ? this.me : this.foe;
    if (!m || m.hp <= 0) return;
    const g = gainGrit(m, 50);
    sfx('heal'); this.burst(side, '#f0a830', 10);
    await this.say(`${this.nm(side)} caught its breath! (+${g} ${GRIT})${gritState(m) === 'fired' ? ' It\'s fired up!' : ''}`, 50);
  }
  async turn(act) {
    this.turnN++; this.broke = false;
    const fa = this.foeAction();
    const steps = [];
    if (act.kind !== 'move') { steps.push(['me', act], ['foe', fa]); }
    else {
      let first = 'me';
      if (fa.kind !== 'move') first = 'foe';
      else {
        const pm = act.slot === 'struggle' ? 0 : (MOVES[act.slot.id].prio || 0);
        const pf = fa.slot === 'struggle' ? 0 : (MOVES[fa.slot.id].prio || 0);
        if (pf > pm) first = 'foe';
        else if (pf === pm) { const a = this.speed('me'), b = this.speed('foe'); if (b > a || (b === a && chance(0.5))) first = 'foe'; }
      }
      if (first === 'me') steps.push(['me', act], ['foe', fa]); else steps.push(['foe', fa], ['me', act]);
    }
    for (const [side, a] of steps) {
      if (side === 'me') {
        if (a.kind === 'run') {
          if (this.tryRun()) { sfx('run'); await this.say('You got away safely!'); return 'run'; }
          await this.say('Couldn\'t get away!');
        } else if (a.kind === 'catch') { if (await this.catchSeq(a.item)) return 'caught'; }
        else if (a.kind === 'heal') await this.useHeal(a.item, a.target);
        else if (a.kind === 'switch') { await this.recall(); this.meI = a.idx; await this.meSendOut(false); }
        else if (a.kind === 'rest') await this.rest('me');
        else if (a.kind === 'move') await this.doMove('me', a.slot);
      } else {
        if (a.kind === 'item') await this.foeUseItem(a.item);
        else if (a.kind === 'rest') await this.rest('foe');
        else await this.doMove('foe', a.slot);
      }
      const r = await this.checkFaint();
      if (r) return r;
      if (this.broke) break;
    }
    if (!this.broke) { const r = await this.endTurn(); if (r) return r; }
    return null;
  }
  tryRun() {
    const a = this.speed('me'), b = this.speed('foe'); this.runs++;
    if (a >= b) return true;
    return rnd(256) < Math.floor(a * 128 / Math.max(1, b)) + 30 * this.runs;
  }
  // gs is the attacker's Grit state when it made the move: a Winded Wildling aims worse
  hits(side, mv, gs) { if (!mv.acc) return true; return rnd(100) < mv.acc * accMul(this.st[side].acc) * (gs === 'winded' ? 0.9 : 1); }
  calc(att, def, mv, as, ds, gs = 'steady') {
    let A = stat(att, 'atk') * stageMul(as.atk), D = stat(def, 'def') * stageMul(ds.def);
    if (att.status === 'brn') A *= 0.5;
    const base = Math.floor(Math.floor(Math.floor(2 * att.lvl / 5 + 2) * mv.pow * A / Math.max(1, D)) / 50) + 2;
    const stab = (as.types || SPECIES[att.sp].types).includes(mv.type) && mv !== MOVES.thrash ? 1.5 : 1;
    const eff = typeEff(mv.type, ds.types || SPECIES[def.sp].types);
    // Fired up: 10% harder and twice as many critical hits. Winded: 25% softer and no critical hits
    const crit = gs !== 'winded' && rnd(gs === 'fired' ? 8 : 16) === 0, gm = gs === 'fired' ? 1.1 : gs === 'winded' ? 0.75 : 1;
    const dmg = eff === 0 ? 0 : Math.max(1, Math.floor(base * stab * eff * gm * (crit ? 1.5 : 1) * (85 + rnd(16)) / 100));
    return { dmg, eff, crit };
  }
  // a move, then a warning the moment its Grit cost tips the attacker into being Winded
  async doMove(side, slot) {
    const att = side === 'me' ? this.me : this.foe, before = att && gritState(att);
    await this.moveBody(side, slot);
    if (att && att.hp > 0 && before !== 'winded' && gritState(att) === 'winded') await this.say(`${this.nm(side)} is getting winded! Its attacks are losing power.`, 50);
  }
  async moveBody(side, slot) {
    const att = side === 'me' ? this.me : this.foe, ds = side === 'me' ? 'foe' : 'me', def = ds === 'me' ? this.me : this.foe;
    if (!att || att.hp <= 0) return;
    if (att.status === 'slp') {
      if ((att.slpT || 0) > 0) { att.slpT--; sfx('status'); this.burst(side, STATUS_TAG.slp[1], 6); await this.say(`${this.nm(side)} is fast asleep.`, 50); return; }
      att.status = null; await this.say(`${this.nm(side)} woke up!`, 45);
    }
    if (att.status === 'par' && rnd(4) === 0) { sfx('status'); await this.say(`${this.nm(side)} is paralysed! It can't move!`); return; }
    const mv = slot === 'struggle' ? MOVES.thrash : MOVES[slot.id];
    // how much fight it has left when it launches the move decides how hard the move lands
    const gs = slot === 'struggle' ? 'steady' : gritState(att);
    if (slot !== 'struggle') att.grit = Math.max(0, gritOf(att) - moveCost(att, slot.id));
    // Opal Shift: the opal gecko line takes on the type of the move it is about to use
    if (slot !== 'struggle' && SPECIES[att.sp].opalShift) {
      const cur = this.typesOf(side);
      if (cur.length !== 1 || cur[0] !== mv.type) {
        this.st[side].types = [mv.type];
        sfx('status'); this.burst(side, TYPE_COL[mv.type], 14);
        await this.say(`${this.nm(side)}'s opal back flashed! It became the ${mv.type} type!`, 50);
      }
    }
    const tb = await holdText(`${this.nm(side)} used ${mv.name}!`);
    await wait(8);
    // Rangback: once thrown, it comes back at the end of the next turn whether or not it hit
    if (mv.rang) this.rangs.push({ side, user: att, mv, turn: this.turnN + 1 });
    if (!this.hits(side, mv, gs)) { removeUI(tb); await this.say(`${this.nm(side)}'s attack missed!`, 50); return; }
    if (mv.pow) {
      const r = this.calc(att, def, mv, this.st[side], this.st[ds], gs);
      await this.animAttack(side, mv);
      removeUI(tb);
      if (r.eff === 0) { await this.say(`It doesn't affect ${this.nm(ds)}...`); return; }
      sfx(r.eff > 1 ? 'super' : r.eff < 1 ? 'weak' : 'hit');
      if (r.eff > 1) Game.shake = 12;
      const dmg = Math.min(def.hp, r.dmg);
      this.blink(ds);
      def.hp -= dmg; await this.animHP(ds, def.hp);
      if (r.crit) await this.say('A critical hit!', 45);
      if (r.eff > 1) await this.say('It\'s super effective!', 45);
      else if (r.eff < 1) await this.say('It\'s not very effective...', 45);
      if (mv.drain && dmg > 0 && att.hp < maxHP(att)) {
        const h = Math.min(maxHP(att) - att.hp, Math.max(1, dmg >> 1)); att.hp += h; sfx('heal'); await this.animHP(side, att.hp);
        await this.say(`${this.nm(ds)} had its energy drained!`, 45);
      }
      if (mv.recoil && att.hp > 0) { const rc = Math.min(att.hp, Math.max(1, dmg >> 2)); att.hp -= rc; await this.animHP(side, att.hp); await this.say(`${this.nm(side)} is hurt by recoil!`, 45); }
      if (mv.sec && def.hp > 0 && chance(mv.sec.p)) await this.applyEffect(side, ds, mv.sec, true);
    } else {
      removeUI(tb);
      await this.applyEffect(side, ds, mv.eff, false);
    }
  }
  async applyEffect(src, tgt, e, secondary) {
    const target = e.self ? src : tgt, mon = target === 'me' ? this.me : this.foe;
    if (e.stat) {
      const st = this.st[target], old = st[e.stat], nw = clamp(old + e.n, -6, 6);
      if (nw === old) { if (!secondary) await this.say(`${this.nm(target)}'s ${STAT_NAME[e.stat]} won't go any ${e.n > 0 ? 'higher' : 'lower'}!`); return; }
      st[e.stat] = nw;
      await this.statFx(target, e.n > 0);
      const verb = e.n > 1 ? 'rose sharply' : e.n > 0 ? 'rose' : e.n < -1 ? 'harshly fell' : 'fell';
      await this.say(`${this.nm(target)}'s ${STAT_NAME[e.stat]} ${verb}!`, 50);
    }
    if (e.status) {
      const types = this.typesOf(target);
      const immune = (e.status === 'psn' && types.includes('Venom')) || (e.status === 'brn' && types.includes('Blaze')) || (e.status === 'par' && types.includes('Volt'));
      if (mon.status || immune || mon.hp <= 0) { if (!secondary) await this.say('But it failed!'); return; }
      mon.status = e.status; sfx('status'); this.burst(target, STATUS_TAG[e.status][1], 14);
      if (e.status === 'slp') mon.slpT = 1 + rnd(3);
      await wait(16);
      const msg = { psn: 'was poisoned!', brn: 'was burned!', par: 'is paralysed! It may be unable to move!', slp: 'fell asleep!' }[e.status];
      await this.say(`${this.nm(target)} ${msg}`, 60);
    }
  }
  // a thrown Rangback swings back around and hits whoever is now facing the thrower
  async rangReturn(p) {
    const side = p.side, ds = side === 'me' ? 'foe' : 'me';
    const att = side === 'me' ? this.me : this.foe, def = ds === 'me' ? this.me : this.foe;
    if (att !== p.user || !att || att.hp <= 0 || !def || def.hp <= 0) return;
    await this.say(`${this.nm(side)}'s ${p.mv.name} came back around!`, 40);
    const r = this.calc(att, def, p.mv, this.st[side], this.st[ds]);
    if (r.eff === 0) { await this.say(`It doesn't affect ${this.nm(ds)}...`); return; }
    sfx(r.eff > 1 ? 'super' : r.eff < 1 ? 'weak' : 'hit');
    if (r.eff > 1) Game.shake = 12;
    this.blink(ds);
    def.hp -= Math.min(def.hp, r.dmg); await this.animHP(ds, def.hp);
    if (r.eff > 1) await this.say('It\'s super effective!', 45);
    else if (r.eff < 1) await this.say('It\'s not very effective...', 45);
  }
  async endTurn() {
    const due = this.rangs.filter(p => p.turn === this.turnN);
    this.rangs = this.rangs.filter(p => p.turn > this.turnN);
    for (const p of due) {
      await this.rangReturn(p);
      const r = await this.checkFaint(); if (r) return r;
      if (this.broke) return null;
    }
    for (const side of ['me', 'foe']) {
      const m = side === 'me' ? this.me : this.foe;
      if (!m || m.hp <= 0 || !m.status || m.status === 'par' || m.status === 'slp') continue;
      const d = Math.min(m.hp, Math.max(1, Math.floor(maxHP(m) / (m.status === 'psn' ? 8 : 16))));
      sfx('status'); this.burst(side, STATUS_TAG[m.status][1], 8);
      m.hp -= d; await this.animHP(side, m.hp);
      await this.say(`${this.nm(side)} is hurt by its ${m.status === 'psn' ? 'poison' : 'burn'}!`, 50);
      const r = await this.checkFaint(); if (r) return r;
      if (this.broke) return null;
    }
    return null;
  }
  async checkFaint() {
    if (this.foe.hp <= 0 && this.vis.foe.show) {
      this.broke = true;
      await this.faintAnim('foe');
      await this.say(`${this.nm('foe')} fainted!`);
      const more = this.foeParty.some(m => m.hp > 0);
      if (!more) Sound.play('victory');
      await this.giveXP();
      if (!more) return 'win';
      const next = this.foeParty.findIndex(m => m.hp > 0);
      if (this.me.hp > 0) await this.say(`${this.T.cls} ${this.T.name} is about to send out ${monName(this.foeParty[next])}.`);
      this.foeI = next; this.part = new Set();
      await this.foeSendOut();
      if (this.me.hp > 0) this.part.add(this.meI);
    }
    if (this.me.hp <= 0 && this.vis.me.show) {
      this.broke = true;
      await this.faintAnim('me');
      await this.say(`${monName(this.me)} fainted!`);
      this.part.delete(this.meI);
      if (!hasHealthy()) return 'lose';
      const idx = await partyScreen('forced', this.meI);
      this.meI = idx; await this.meSendOut(false);
    }
    return null;
  }
  async giveXP() {
    const foe = this.foe, base = Math.floor(SPECIES[foe.sp].xp * foe.lvl / 7 * (this.wild ? 1 : 1.5));
    const parts = [...this.part].filter(i => G.party[i] && G.party[i].hp > 0);
    if (!parts.length) return;
    const each = Math.max(1, Math.floor(base / parts.length));
    for (const i of parts) {
      const m = G.party[i]; if (m.lvl >= 100) continue;
      await this.say(`${monName(m)} gained ${each} Exp. Points!`, 70);
      let left = each;
      while (left > 0 && m.lvl < 100) {
        const need = xpFor(m.lvl + 1) - m.xp, gain = Math.min(left, need);
        const f0 = xpFrac(m); m.xp += gain; left -= gain;
        if (i === this.meI) { const f1 = m.xp >= xpFor(m.lvl + 1) ? 1 : xpFrac(m); await tween(clamp(Math.round((f1 - f0) * 50), 4, 50), t => this.xpd = lerp(f0, f1, t)); }
        if (m.xp >= xpFor(m.lvl + 1)) {
          const oldMax = maxHP(m), oldGrit = gritMax(m); m.lvl++; m.hp = Math.min(maxHP(m), m.hp + maxHP(m) - oldMax);
          m.grit = Math.min(gritMax(m), gritOf(m) + gritMax(m) - oldGrit);
          if (i === this.meI) { this.hpd.me = m.hp; this.xpd = 0; }
          sfx('level');
          await this.say(`${monName(m)} grew to Lv. ${m.lvl}!`);
          await learnMovesAt(m, m.lvl);
        }
      }
    }
  }
  async foeUseItem(id) {
    const m = this.foe, it = ITEMS[id];
    await this.say(`${this.T.cls} ${this.T.name} used a ${it.name}!`, 50);
    const amt = Math.min(it.heal || 0, maxHP(m) - m.hp); m.hp += amt; sfx('heal');
    await this.animHP('foe', m.hp);
    await this.say(`${this.nm('foe')} recovered some HP!`, 45);
  }
  async useHeal(id, ti) {
    const it = ITEMS[id], m = G.party[ti];
    useItem(id);
    await this.say(`{P} used a ${it.name}!`, 40);
    sfx('heal');
    if (it.kind === 'heal') {
      const amt = Math.min(it.heal, maxHP(m) - m.hp); m.hp += amt;
      if (ti === this.meI) await this.animHP('me', m.hp);
      await this.say(`${monName(m)} recovered ${amt} HP!`);
    } else if (it.kind === 'grit') { const g = gainGrit(m, it.grit); await this.say(`${monName(m)} got its ${GRIT} back! (+${g})`); }
    else { m.status = null; await this.say(`${monName(m)} feels much better!`); }
  }
  shakeCount(bonus) {
    const m = this.foe, mx = maxHP(m), rate = SPECIES[m.sp].catch, st = m.status ? 1.5 : 1;
    const a = Math.floor(((3 * mx - 2 * m.hp) * rate * bonus) / (3 * mx) * st);
    if (a >= 255) return 4;
    const b = 1048560 / Math.sqrt(Math.sqrt(16711680 / Math.max(1, a)));
    let n = 0; for (let i = 0; i < 4; i++) { if (rnd(65536) < b) n++; else break; }
    return n;
  }
  async catchSeq(id) {
    const it = ITEMS[id], v = this.vis.foe, m = this.foe;
    useItem(id);
    const tb = await holdText(`{P} threw a ${it.name}!`);
    sfx('throw');
    const c = this.charm = { x: 40, y: 130, r: 0, show: true };
    await tween(30, t => { c.x = lerp(40, 184, t); c.y = lerp(130, 44, t) - Math.sin(t * Math.PI) * 44; c.r = t * 12; });
    c.r = 0; sfx('absorb');
    await tween(18, t => { v.white = t; v.sc = 1 - t; });
    v.show = false; v.white = 0;
    await tween(14, t => { c.y = 44 + 30 * t - Math.sin(t * Math.PI) * 6; });
    removeUI(tb);
    const shakes = this.shakeCount(it.bonus);
    for (let i = 0; i < Math.min(3, shakes); i++) { await wait(22); sfx('shake'); await tween(20, t => c.r = Math.sin(t * Math.PI * 2) * 0.5); c.r = 0; }
    await wait(18);
    if (shakes >= 4) {
      c.stars = true; sfx('sparkle'); Sound.jingle('j_catch');
      await wait(50);
      await this.say(`Gotcha! ${monName(m)} bonded with you!`);
      // catching earns the same Exp. as a knockout, shared between the Wildlings that fought
      this.part.add(this.meI);
      await this.giveXP();
      const where = giveMon(m);
      if (where === 'box') { await this.say(`Your party is full, so ${monName(m)} was sent to the Sanctuary.`); await sanctuaryHint(t => this.say(t)); }
      else await this.say(`${monName(m)} joined your party! Its details were added to your Field Journal.`);
      return true;
    }
    c.show = false; sfx('pop');
    v.show = true; v.sc = 0; v.white = 1;
    await tween(14, t => { v.sc = t; v.white = 1 - t; });
    this.charm = null;
    await this.say(['It wriggled straight back out!', 'Argh! It slipped free!', 'So close! It broke loose!', 'Nooo! It almost stayed!'][Math.min(3, shakes)]);
    return false;
  }
  async finish(r) {
    if (r === 'win' && this.T) {
      const v = this.vis.foeTr; v.show = true; v.ox = 120;
      await tween(20, t => v.ox = 120 * (1 - t));
      await this.say(`You beat ${this.T.cls} ${this.T.name}!`);
      if (this.T.win) await this.say(this.T.win);
      const lv = this.foeParty[this.foeParty.length - 1].lvl, money = this.T.money * lv;
      G.money += money; sfx('buy');
      await this.say(`You got $${money} for winning!`);
    }
    if (r === 'lose') {
      if (this.o.noWhiteout) { if (this.T && this.T.lose) await this.say(this.T.lose); }
      else {
        await this.say('{P} has no Wildlings left that can battle!');
        const lost = Math.floor(G.money / 2);
        if (lost > 0) { G.money -= lost; await this.say(`{P} dropped $${lost} in the scramble...`); }
        await this.say('{P} hurried back to safety!');
      }
    }
    return r;
  }
}

/* ---------------- moves & evolution ---------------- */
async function learnMovesAt(m, lvl) { for (const [l, id] of SPECIES[m.sp].learn) if (l === lvl) await learnMove(m, id); }
async function learnMove(m, id) {
  const mv = MOVES[id], n = monName(m);
  if (m.moves.some(s => s.id === id)) return;
  const info = { id, label: 'NEW MOVE', y: 2, draw() { if (this.id) drawMoveInfo(this.id, this.label, 2, this.y); } };
  const newInfo = { id: null, label: 'NEW MOVE', y: 134, draw: info.draw };
  UIs.push(info, newInfo);
  try {
    if (m.moves.length < 4) { m.moves.push({ id, pp: mv.pp }); sfx('level'); await say(`${n} learned ${mv.name}!`); return; }
    for (;;) {
      info.id = id; info.label = 'NEW MOVE';
      await say(`${n} wants to learn ${mv.name}, but it already knows four moves.`);
      const r = await ask(`Forget a move to make room for ${mv.name}?`);
      if (r === 0) {
        info.id = m.moves[0].id; info.label = 'FORGET THIS MOVE?'; newInfo.id = id;
        const k = await choose(m.moves.map(s => MOVES[s.id].name).concat(['Keep all']), {
          cancel: 4, cols: 2, y: 66,
          onMove: i => { info.id = i < 4 ? m.moves[i].id : null; }
        });
        newInfo.id = null;
        if (k < 4) {
          const old = MOVES[m.moves[k].id].name;
          m.moves[k] = { id, pp: mv.pp };
          info.id = id; info.label = 'NEW MOVE';
          await say(`Out with the old... ${n} forgot ${old}.`);
          sfx('level'); await say(`...and ${n} learned ${mv.name}!`);
          return;
        }
        info.id = id; info.label = 'NEW MOVE';
      }
      const s = await ask(`Give up on learning ${mv.name}?`);
      if (s === 0) { await say(`${n} did not learn ${mv.name}.`); return; }
    }
  } finally { removeUI(info); removeUI(newInfo); }
}

const EvoScene = {
  a: null, b: null, showB: false, flash: 0, started: false, done: false, t: 0,
  update() { this.t++; },
  draw() {
    ctx.fillStyle = '#141a26'; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + this.t / 120; ctx.fillStyle = i % 2 ? '#1e2a3c' : '#243450'; ctx.beginPath(); ctx.moveTo(128, 80); ctx.arc(128, 80, 220, a, a + Math.PI / 12); ctx.fill(); }
    const sp = this.done ? this.b : (this.showB ? this.b : this.a);
    const img = !this.started || this.done ? monSprite(sp) : monWhite(sp);
    ctx.drawImage(img, 88, 38);
    if (this.flash > 0) { ctx.globalAlpha = this.flash; ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  }
};
async function evolveScene(m) {
  const from = m.sp, to = SPECIES[from].evo[1];
  Object.assign(EvoScene, { a: from, b: to, showB: false, flash: 0, started: false, done: false, t: 0 });
  Game.scene = EvoScene; Sound.stop();
  await fadeIn(16);
  cry(from);
  await say(`What? ${SPECIES[from].name} is evolving!`);
  EvoScene.started = true;
  for (const f of [34, 30, 26, 22, 19, 16, 14, 12, 10, 9, 8, 7, 6, 5, 4, 4, 3, 3, 3, 2, 2, 2, 2, 2]) { EvoScene.showB = !EvoScene.showB; sfx('move'); await wait(f); }
  await tween(20, t => EvoScene.flash = t);
  const oldMax = maxHP(m); m.sp = to; m.hp = Math.min(maxHP(m), m.hp + maxHP(m) - oldMax);
  EvoScene.done = true; markCaught(to);
  await tween(30, t => EvoScene.flash = 1 - t);
  cry(to); Sound.jingle('j_evolve');
  await say(`Congratulations! ${SPECIES[from].name} evolved into ${SPECIES[to].name}!`);
  await learnMovesAt(m, m.lvl);
  await fadeOut(16);
}
