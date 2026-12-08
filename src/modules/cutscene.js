'use strict';
/* =========================================================
   WILDBOUND — cutscene.js   (Modern graphics only)
   Story cutscenes: major characters speak from a close-up over a painted backdrop, and important places
   get a full-screen view the first time you arrive.
   - A story scene is one continuous shot. Letterbox bars ease in when a major character (CUT_SPEAKERS)
     starts talking in a scripted scene, and stay until the script lets go of the player.
   - When the close-up appears (the battle backdrop for the map, softened and dimmed, the speaker large
     on the right):
       * a scripted scene cuts to it on a major line, if the speaker is close by (within 4 tiles) or off
         the map (a radio call). Someone calling from across the map is heard on the map, so you see them.
       * a chat you start by talking to someone stays on the map for its first line, and cuts in on the
         second line from a major character, so one-liners ("Need a heal?") never get one. Fixed NPC chatter
         never does.
       * a stranger's "???" line does even in a chat (if they're close, or unseen): they show as a
         silhouette until they give their name.
   - Once up, it stays through narration, minor speakers, menus, cards and fanfares (the speaker dims or
     steps back to listen). It eases back to the map, with the bars kept, when the script moves on to
     something you need to see: a walk, a "!" over someone's head, a shake, someone appearing or going,
     or a pause of over 1.25 s. A fade to black (someone leaves, a heal, a warp) is a natural cut, so it
     all drops there. A battle started from the
     close-up keeps it under the battle's own wipe, and the scene picks up again after the battle.
   - In a scene the speaker's name sits on a little tab on the text box (and comes off the line), the text
     box doesn't blink off between lines, and the speaker breathes.
   - Reveals: the first arrival at one of CUT_PLACES shows a painted view of the place with a title card,
     held for about 2.5 s (A skips), then fades back to the map. Seen ones are kept in G.flags.
   Both can be switched off in Options (CUTSCENES), and neither happens in Classic.
   ========================================================= */

/* --- who gets a close-up, and in what look ------------------------------------------- */
const CUT_SPEAKERS = {
  Kestrel: 'kestrel', Jarrah: 'rival', Banksia: 'banksia', 'Archivist Wren': 'wren',
  // the Snare Gang: the boss and his admins
  Crake: 'boss', Dusk: 'admin', Shrike: 'shrike', Raven: 'raven',
  // Lodge Leaders
  Myrtle: 'myrtle', Marlin: 'marlin', Jasper: 'jasper', Volta: 'volta', Corella: 'corella', Adder: 'adder', Flint: 'flint', Rocco: 'rocco',
  // the Ranger Council
  Sleet: 'sleet', Vesper: 'vesper', Pearl: 'pearl', Ridge: 'ridge'
};
// "???" lines from people who haven't given their name yet: who it really is, by how the line starts.
// They're shown as a silhouette until the name comes out.
const CUT_MYSTERY = [
  [/^Easy there, you'll spook my birds/, 'kestrel'], [/^Easy, easy\./, 'kestrel'],
  [/^Give it up, Crake/, 'admin'], [/^So YOU'RE the junior ranger/, 'boss'], [/^You saw it too/, 'boss']
];
const cutOn = () => ATMOS.on && OPTS.cutscenes !== false;
if (OPTS.cutscenes === undefined) OPTS.cutscenes = true;

// timings, in frames
const CUT_IN = 18, CUT_OUT = 20, CUT_OUT_QUICK = 14, CUT_BARS = 20, CUT_ENTER = 22, CUT_LEAVE = 10, CUT_PAUSE = 75, CUT_NEAR = 4;
const CUT_BAR_H = 12;
const CUTS = {
  a: 0, want: false, quick: false,   // the close-up: how far in (0-1), whether it's wanted, and whether it's leaving for a walk
  bars: 0, conv: false,              // the letterbox: a story scene is going on
  idle: 0, t: 0, cur: null, out: null, battle: false, inBattle: false, lastMajor: null,
  chat: null,                        // a chat the player started: { fixed (plain NPC text), n (major lines so far) }
  plate: null, plateShown: null, plateA: 0, boxF: -9, jing: 0, mapEvent: false
};
const cutEase = t => t * t * (3 - 2 * t);
// a small overshoot and settle, for someone stepping into the shot
const cutBack = t => { const u = t - 1; return 1 + 2.2 * u * u * u + 1.2 * u * u; };

// is this major character close enough to be talking to you face to face (or not on the map at all: a radio call)?
function cutNear(look) {
  const p = World.player; if (!p) return true;
  let best = 1e9;
  for (const e of World.ents) if (e !== p && e.look === look) best = Math.min(best, Math.abs(e.x - p.x) + Math.abs(e.y - p.y));
  return best <= CUT_NEAR || best === 1e9;
}
// a line of dialogue is about to show: work out who's talking and what the shot should be.
// Returns the text to show: in a scene the speaker's name goes on the tab instead of at the front of the line
function cutLine(text, o) {
  if (!cutOn() || Game.scene !== World) return text;
  const s = fmt(text), m = /^([A-Z?][A-Za-z.' ?]{1,24}): /.exec(s);
  const name = m ? m[1] : null;
  let look = name ? CUT_SPEAKERS[name] : null, sil = false;
  if (name === '???') {
    const body = s.slice(5), hit = CUT_MYSTERY.find(([re]) => re.test(body));
    if (hit) look = hit[1];
    else if (CUTS.cur && CUTS.cur.sil && CUTS.want) look = CUTS.cur.look;   // still the same stranger
    else if (CUTS.lastMajor && Game.frame - CUTS.lastMajor.f < 600 && World.ents.includes(CUTS.lastMajor.e)) look = CUTS.lastMajor.e.look;
    sil = !!look;
  }
  CUTS.idle = 0;
  if (look) {
    let close;
    if (CUTS.want) close = true;
    else if (sil) close = cutNear(look);   // a stranger's voice: from the shadows, unless you can see them coming
    else if (CUTS.chat) close = !CUTS.chat.fixed && ++CUTS.chat.n >= 2;
    else close = cutNear(look);
    if (close || !CUTS.chat) CUTS.conv = true;
    if (close) { CUTS.want = true; CUTS.quick = false; cutSpeaker(look, sil); }
  }
  // who the figure on screen is doing: talking, or listening to someone else (narration, a minor speaker)
  if (CUTS.cur) CUTS.cur.speaking = !!look && CUTS.cur.look === look;
  const plain = !o || (o.x == null && o.y == null && o.w == null);
  CUTS.plate = CUTS.conv && name && plain ? name : null;
  return CUTS.plate ? s.slice(m[0].length) : text;
}
function cutSpeaker(look, sil) {
  const c = CUTS.cur;
  if (c && c.look === look) {
    if (c.sil && !sil) { c.sil = false; c.lit = 0; }   // the stranger gives a name: light them up
    return;
  }
  const showing = c && CUTS.a > 0.05;
  if (showing) { c.o = 0; CUTS.out = c; }
  // the new face steps in a moment after the old one starts to leave, or once the backdrop is part way in
  CUTS.cur = { look, sil, lit: 1, speaking: true, dim: 0, off: 0, t: showing ? -0.2 : CUTS.a < 0.3 ? -0.25 : 0 };
}
function cutReset() {
  CUTS.a = CUTS.bars = CUTS.plateA = 0; CUTS.want = CUTS.conv = CUTS.quick = false; CUTS.idle = 0;
  CUTS.cur = CUTS.out = CUTS.plate = CUTS.plateShown = null;
  if (CUTS.chat) CUTS.chat.n = 0;   // a chat that went to black (a heal) starts its count again
}
// the default dialogue box (not a custom-placed one)
const cutPlainBox = u => u instanceof TextBox && u.x === 2 && u.w === W - 4 && u.y === H - u.h - 2;
function cutTick() {
  if (!cutOn()) { if (CUTS.a || CUTS.bars || CUTS.cur || CUTS.conv) cutReset(); return; }
  if (Game.scene !== World) {
    // a battle (or an evolution after it) that a scene led into: hold the scene as it is for the way back
    if (CUTS.battle) { CUTS.inBattle = true; return; }
    if (CUTS.a || CUTS.bars || CUTS.cur || CUTS.conv) cutReset();
    return;
  }
  CUTS.t++;
  if (CUTS.inBattle) {
    // back from the battle: the screen fades up straight into the scene, the figure listening, ready for the next line
    CUTS.inBattle = false; CUTS.idle = 0; CUTS.out = null;
    if (CUTS.want) { CUTS.a = 1; if (CUTS.cur) { CUTS.cur.t = 1; CUTS.cur.speaking = false; } }
  }
  const busy = UIs.length > 0;
  // the screen has gone to black between lines (someone leaves, a heal, a warp): a natural cut, so drop it all there
  if (!busy && Game.fadeA >= 1 && !CUTS.battle) { if (CUTS.a || CUTS.bars || CUTS.cur || CUTS.conv) cutReset(); return; }
  // the script has let go of the player: the scene is over
  if (!busy && Game.lock === 0 && !CUTS.battle) { CUTS.conv = false; CUTS.want = false; CUTS.plate = null; }
  if (busy || Game.fadeA > 0 || CUTS.jing > 0) CUTS.idle = 0; else CUTS.idle++;
  if (CUTS.want && !busy && !CUTS.battle) {
    // the script moves on to something on the map you need to see: ease back to it (the bars stay)
    if (CUTS.mapEvent || Game.shake > 0 || World.ents.some(e => (e.moving && e.scripted) || e.emote)) { CUTS.want = false; CUTS.quick = true; }
    else if (CUTS.idle > CUT_PAUSE) { CUTS.want = false; CUTS.quick = false; }
  }
  CUTS.mapEvent = false;
  CUTS.a = CUTS.want ? Math.min(1, CUTS.a + 1 / CUT_IN) : Math.max(0, CUTS.a - 1 / (CUTS.quick ? CUT_OUT_QUICK : CUT_OUT));
  CUTS.bars = CUTS.conv ? Math.min(1, CUTS.bars + 1 / CUT_BARS) : Math.max(0, CUTS.bars - 1 / CUT_BARS);
  if (!CUTS.want && CUTS.a <= 0) CUTS.cur = CUTS.out = null;
  // the speaker: stepping in, listening (dimmed, a step back), or stepping aside for a menu or card
  const c = CUTS.cur, o = CUTS.out;
  if (c) {
    if (c.t < 1) c.t = Math.min(1, c.t + 1 / CUT_ENTER);
    if (c.lit < 1) c.lit = Math.min(1, c.lit + 1 / 18);
    const aside = UIs.some(u => !(u instanceof TextBox)), dim = aside ? 0.5 : c.speaking ? 0 : 0.32, off = aside ? 18 : c.speaking ? 0 : 6;
    c.dim += (dim - c.dim) * 0.16; c.off += (off - c.off) * 0.16;
  }
  if (o) { o.o += 1 / CUT_LEAVE; if (o.o >= 1) CUTS.out = null; }
  // the name tab: there while its box is; a new name fades the old one out first
  const boxUp = UIs.some(cutPlainBox) || (!busy && Game.lock > 0 && Game.frame - CUTS.boxF <= 2);
  const want = boxUp ? CUTS.plate : null;
  if (!boxUp) { CUTS.plateA = 0; CUTS.plateShown = null; }   // it goes with its box
  else if (CUTS.plateShown !== want) { CUTS.plateA = Math.max(0, CUTS.plateA - 1 / 4); if (CUTS.plateA <= 0) CUTS.plateShown = want; }
  else if (want) CUTS.plateA = Math.min(1, CUTS.plateA + 1 / 6);
}

/* --- painting the close-up ------------------------------------------------------------ */
// the battle backdrop for this map, softened (half size and back up again) and dimmed, at screen density.
// Only the last few are kept: each is a full-screen canvas, and the sky changes every half hour
const _cutBgCache = new Map();
function cutBackdrop() {
  const kind = (World.def && World.def.bg) || 'grass', src = battleBg(kind);
  let c = _cutBgCache.get(src);
  if (c) return c;
  const sw = src.width, sh = src.height, half = mkCanvas(Math.ceil(sw / 2), Math.ceil(sh / 2)), hg = half.getContext('2d');
  hg.imageSmoothingEnabled = true; hg.drawImage(src, 0, 0, half.width, half.height);
  // the full screen: the ground's lower strip is stretched on down past the bottom of the backdrop
  c = mkCanvas(W * 3, H * 3); const g = c.getContext('2d');
  g.imageSmoothingEnabled = true; g.drawImage(half, 0, 0, W * 3, sh * 3);
  const sy = Math.floor(half.height * 0.75); g.drawImage(half, 0, sy, half.width, half.height - sy, 0, sh * 3 - 1, W * 3, (H - sh) * 3 + 1);
  g.scale(3, 3);
  // dim and cool it a touch so the speaker stands out, deeper at the edges and towards the ground
  g.fillStyle = 'rgba(16,14,34,0.28)'; g.fillRect(0, 0, W, H);
  const vg = g.createRadialGradient(W * 0.68, H * 0.38, 20, W * 0.5, H * 0.5, W * 0.75);
  vg.addColorStop(0, 'rgba(255,240,210,0.10)'); vg.addColorStop(0.55, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(8,6,18,0.5)');
  g.fillStyle = vg; g.fillRect(0, 0, W, H);
  const fg = g.createLinearGradient(0, sh * 0.55, 0, H); fg.addColorStop(0, 'rgba(8,6,18,0)'); fg.addColorStop(1, 'rgba(8,6,18,0.6)');
  g.fillStyle = fg; g.fillRect(0, sh * 0.55, W, H - sh * 0.55);
  _cutBgCache.set(src, c);
  if (_cutBgCache.size > 3) _cutBgCache.delete(_cutBgCache.keys().next().value);
  return c;
}
// a stranger's figure: the same sprite in deep shadow with a faint cool rim
const _cutSilCache = {};
function cutSilhouette(look) {
  if (_cutSilCache[look]) return _cutSilCache[look];
  const s = personSprite2(look, false), c = mkCanvas(s.width, s.height), g = c.getContext('2d');
  g.drawImage(s, 0, 0);
  g.globalCompositeOperation = 'source-atop';
  g.fillStyle = '#7a86b8'; g.fillRect(0, 0, c.width, c.height);
  g.globalCompositeOperation = 'source-over';
  const body = mkCanvas(s.width, s.height), bg = body.getContext('2d');
  bg.drawImage(s, 0, 0); bg.globalCompositeOperation = 'source-atop'; bg.fillStyle = '#16121f'; bg.fillRect(0, 0, c.width, c.height);
  g.drawImage(body, 2, 1);   // the shadowed body, leaving a thin lit edge up and to the left
  g.globalCompositeOperation = 'destination-in'; g.drawImage(s, 0, 0);
  c._hd = s._hd;
  return _cutSilCache[look] = c;
}
// the figure in shade, laid over the lit one to dim it while someone else talks
const _cutDarkCache = {};
function cutDarkSprite(look) {
  if (_cutDarkCache[look]) return _cutDarkCache[look];
  const s = personSprite2(look, false), c = mkCanvas(s.width, s.height), g = c.getContext('2d');
  g.drawImage(s, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#0c0a1c'; g.fillRect(0, 0, c.width, c.height);
  return _cutDarkCache[look] = c;
}
// draw a figure sprite with its chest rising a pixel now and then: the top part is drawn a pixel higher,
// over the bottom part, so nothing tears at the join
function cutBreathe(img, x, y, w, h, b) {
  if (!b) { ctx.drawImage(img, x, y, w, h); return; }
  const seam = Math.round(img.height * 0.56), k = h / img.height;
  ctx.drawImage(img, 0, seam, img.width, img.height - seam, x, y + seam * k, w, (img.height - seam) * k);
  ctx.drawImage(img, 0, 0, img.width, seam + 1, x, y - b, w, (seam + 1) * k);
}
let _cutGlow = null;
function cutDrawFigure(f, slide, alpha, breath) {
  if (alpha <= 0.01) return;
  const s = personSprite2(f.look, false), k = s._hd || 1;
  // drawn at twice its battle size: one HD pixel to one game pixel, so it stays crisp
  const w = s.width / k * 2, h = s.height / k * 2, cx = 182 + Math.round(slide + f.off);
  const x = Math.round(cx - w / 2), y = 14;
  ctx.globalAlpha = alpha * (1 - f.dim * 0.6);
  if (!_cutGlow) { _cutGlow = ctx.createRadialGradient(0, 70, 4, 0, 70, 90); _cutGlow.addColorStop(0, 'rgba(255,236,200,0.22)'); _cutGlow.addColorStop(1, 'rgba(255,236,200,0)'); }
  ctx.save(); ctx.translate(cx, 0); ctx.fillStyle = _cutGlow; ctx.fillRect(-90, 0, 180, H); ctx.restore();
  ctx.globalAlpha = alpha;
  if (f.sil || f.lit < 1) { cutBreathe(cutSilhouette(f.look), x, y, w, h, breath); if (!f.sil) { ctx.globalAlpha = alpha * cutEase(f.lit); cutBreathe(s, x, y, w, h, breath); } }
  else cutBreathe(s, x, y, w, h, breath);
  if (f.dim > 0.01 && !f.sil) { ctx.globalAlpha = alpha * f.dim; cutBreathe(cutDarkSprite(f.look), x, y, w, h, breath); }
}
function cutDraw() {
  const a = cutEase(CUTS.a);
  ctx.save();
  if (a > 0) {
    ctx.globalAlpha = a;
    ctx.drawImage(cutBackdrop(), 0, 0, W, H);
    const o = CUTS.out, c = CUTS.cur;
    if (o) cutDrawFigure(o, cutEase(o.o) * 14, a * (1 - cutEase(o.o)), 0);
    if (c && c.t > 0) {
      // a slow breath, every two and a half seconds or so; held still while they step in
      const breath = c.t >= 1 && !c.sil && Math.sin(CUTS.t / 24) > 0.35 ? 1 : 0;
      // on the way out of the close-up they drift off to the right as it fades
      cutDrawFigure(c, (1 - cutBack(c.t)) * 40 + (CUTS.want ? 0 : (1 - a) * 18), a * Math.min(1, c.t * 2), breath);
    }
  }
  // the letterbox bars, top and bottom
  const bh = Math.round(CUT_BAR_H * cutEase(CUTS.bars));
  if (bh > 0) { ctx.globalAlpha = 1; ctx.fillStyle = '#07060c'; ctx.fillRect(0, 0, W, bh); ctx.fillRect(0, H - bh, W, bh); }
  // the speaker's name, on a tab tucked behind the top edge of the text box
  if (CUTS.plateShown && CUTS.plateA > 0) {
    const pa = cutEase(CUTS.plateA), nm = CUTS.plateShown, tw = textW(nm, FONT_SM), y = H - 48 - 14 + Math.round((1 - pa) * 4);
    ctx.globalAlpha = pa;
    drawBox(6, y, tw + 16, 18, { fill: '#f4e4c4' });
    drawText(nm, 14, y + 5, C.trim2, null, FONT_SM);
  }
  ctx.restore();
  resetCtx();
}
// between two lines the box would vanish for a frame: keep an empty one up instead. In a scene it also stays
// up through a fanfare between lines (an item, a heal), rather than going off and coming back
function cutGhostBox() {
  if (UIs.length || Game.lock <= 0 || Game.fadeA >= 1) return;
  const held = CUTS.jing > 0 && CUTS.conv && Game.frame - CUTS.boxF <= 3;
  if (!held && Game.frame - CUTS.boxF > 2) return;
  if (held) CUTS.boxF = Game.frame;
  drawBox(2, H - 48, W - 4, 46);
}

/* --- hooks ------------------------------------------------------------------------------ */
{
  const _say = say; say = function (text, o) { return _say(cutLine(text, o), o); };
  const _hold = holdText; holdText = function (text, o) { return _hold(cutLine(text, o), o); };
  const _tbDraw = TextBox.prototype.draw;
  TextBox.prototype.draw = function () { if (cutPlainBox(this)) CUTS.boxF = Game.frame; return _tbDraw.call(this); };
  // a chat the player starts (A on someone): plain NPC text never cuts in; a story chat cuts in on its second major line
  const _talk = talkTo;
  talkTo = async function (e) {
    const prev = CUTS.chat; CUTS.chat = { fixed: !e.talk && !!e.text, n: 0 };
    try { return await _talk.call(this, e); } finally { CUTS.chat = prev; }
  };
  // a fanfare between lines isn't a pause in the scene
  const _jingle = Sound.jingle;
  Sound.jingle = async function (...a) { CUTS.jing++; try { return await _jingle.apply(this, a); } finally { CUTS.jing = Math.max(0, CUTS.jing - 1); } };
  // remember the last major figure to turn up, for "???" lines we have no entry for
  // someone turning up or going (a Keeper flying off) between lines is something to see on the map
  const _addEnt = World.addEnt;
  World.addEnt = function (o) {
    const e = _addEnt.call(this, o);
    if (e && e.look && Object.values(CUT_SPEAKERS).includes(e.look)) CUTS.lastMajor = { e, f: Game.frame };
    if (e && (e.look || e.mon) && !UIs.length) CUTS.mapEvent = true;
    return e;
  };
  const _removeEnt = World.removeEnt;
  World.removeEnt = function (...a) { if (!UIs.length && Game.fadeA < 1) CUTS.mapEvent = true; return _removeEnt.apply(this, a); };
  const _sb = startBattle;
  startBattle = async function (o) { CUTS.battle = true; try { return await _sb(o); } finally { CUTS.battle = false; CUTS.inBattle = false; } };
  const _update = update;
  update = function () { _update(); cutTick(); vistaTick(); };
  // the close-up goes between the map and the text box: wrap whatever World.draw is at the time
  const _render = render;
  render = function () {
    if (Game.scene !== World || !cutOn() || !(CUTS.a > 0 || CUTS.bars > 0 || CUTS.plateA > 0 || Game.frame - CUTS.boxF <= 2)) return _render();
    const d = World.draw;
    World.draw = function (...a) { d.apply(this, a); resetCtx(); cutDraw(); cutGhostBox(); resetCtx(); };
    try { _render(); } finally { World.draw = d; }
  };
}

/* --- the option ---------------------------------------------------------------------------- */
// a CUTSCENES row under GRAPHICS, there only while Modern is on (Classic keeps its options screen as it was)
const CUT_ROW = { k: 'cutscenes', label: 'CUTSCENES', vals: [true, false], desc: 'Story close-ups of who is talking, and a painted view of each big place you reach.' };
function cutSyncRows() {
  const i = OPTION_ROWS.indexOf(CUT_ROW);
  if (ATMOS.on && i < 0) OPTION_ROWS.splice(OPTION_ROWS.findIndex(r => r.k === 'gfx') + 1, 0, CUT_ROW);
  else if (!ATMOS.on && i >= 0) OPTION_ROWS.splice(i, 1);
}
cutSyncRows();
{
  const _setOpt = setOpt;
  setOpt = function (k, v) { _setOpt(k, v); if (k === 'gfx') cutSyncRows(); };
  // nine rows don't fit at the usual spacing, so close them up a little when the extra row is there
  const _draw = OptionsUI.prototype.draw;
  OptionsUI.prototype.draw = function () {
    if (OPTION_ROWS.length <= 8) return _draw.call(this);
    paperBg('OPTIONS');
    drawBox(2, 20, 252, 124);
    OPTION_ROWS.forEach((r, k) => {
      const y = 28 + k * 12;
      drawText(r.label, 20, y, C.ink, C.shadow);
      if (r.vals) {
        const v = optText(optVal(r.k));
        drawTextR(v, 236, y, C.sel, C.shadow);
        if (k === this.i) { drawText('<', 246 - textW(v) - 22, y, C.soft); drawText('>', 238, y, C.soft); }
      }
      if (k === this.i) drawCursor(9, y);
    });
    drawBox(2, 146, 252, 44);
    const dl = wrapText(OPTION_ROWS[this.i].desc, 228); dl.slice(0, 3).forEach((l, k) => drawText(l, 12, (dl.length > 2 ? 152 : 157) + k * (dl.length > 2 ? 11 : 15), C.ink, C.shadow));
  };
}


/* =========================================================
   LOCATION REVEALS
   A painted view of the place, drawn once at twice the game's pixel density and cached, with a title card.
   ========================================================= */
const VISTA_HD = 2;   // painting density, like the HD people
const vsRgba = (hex, a) => { const [r, g, b] = hex2rgb(hex); return `rgba(${r},${g},${b},${a})`; };
function vsGrad(g, x0, y0, x1, y1, stops) { const lg = g.createLinearGradient(x0, y0, x1, y1); for (const [t, c] of stops) lg.addColorStop(t, c); return lg; }
function vsSky(g, stops, y0 = 0, y1 = H) { g.fillStyle = vsGrad(g, 0, y0, 0, y1, stops); g.fillRect(0, y0, W, y1 - y0); }
function vsGlow(g, x, y, r, col, a) {
  const rg = g.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, vsRgba(col, a)); rg.addColorStop(1, vsRgba(col, 0));
  g.fillStyle = rg; g.fillRect(x - r, y - r, r * 2, r * 2);
}
function vsSun(g, x, y, r, col, glow, gr) { vsGlow(g, x, y, gr, glow, 0.55); vsGlow(g, x, y, r * 2.2, col, 0.6); g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
function vsStars(g, r, n, yMax, a = 1) { for (let i = 0; i < n; i++) { g.globalAlpha = a * (0.25 + r() * 0.75); g.fillStyle = r() < 0.15 ? '#ffe8c8' : '#ffffff'; const s = r() < 0.1 ? 1 : 0.5; g.fillRect(r() * W, r() * yMax, s, s); } g.globalAlpha = 1; }
// a cumulus: a mound of lobes, biggest in the middle, on a flat base; shaded below and lit from above
function vsCloud(g, x, y, s, lo, hi, r) {
  const n = 5 + Math.floor(r() * 3), w = 34 * s, L = [];
  for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, rad = (4 + 7 * Math.sin(t * Math.PI) + r() * 3) * s; L.push([x - w / 2 + t * w + (r() - 0.5) * 3 * s, y - rad * 0.55 - r() * 2 * s, rad]); }
  for (let k = 0; k < 3; k++) L.push([x + (r() - 0.5) * w * 0.5, y - 9 * s - r() * 4 * s, (5 + r() * 3) * s]);
  g.save(); g.beginPath(); g.rect(x - w, y - 40 * s, w * 2, 40 * s + 1); g.clip();
  g.fillStyle = lo; for (const [cx, cy, rad] of L) { g.beginPath(); g.arc(cx, cy, rad, 0, 7); g.fill(); }
  g.fillStyle = hi; for (const [cx, cy, rad] of L) { g.beginPath(); g.arc(cx - rad * 0.18, cy - rad * 0.22, rad * 0.8, 0, 7); g.fill(); }
  g.restore();
}
// a ridge line: two sine waves (sharp folds them into peaks), filled down to `bottom`
function vsRidge(g, seed, base, amp, f1, f2, col, bottom = H, sharp = false) {
  const rr = rng(seed), p1 = rr() * 6, p2 = rr() * 6, p3 = rr() * 6;
  g.fillStyle = col; g.beginPath(); g.moveTo(-2, bottom);
  for (let x = -2; x <= W + 2; x += 1) {
    let y = 0.55 * Math.sin(x / f1 + p1) + 0.3 * Math.sin(x / f2 + p2) + 0.15 * Math.sin(x / 3.1 + p3);
    if (sharp) y = 1 - Math.abs(y) * 1.5;
    g.lineTo(x, base - amp * y);
  }
  g.lineTo(W + 2, bottom); g.closePath(); g.fill();
}
// a mountain range by midpoint displacement. Each peak's far flank (away from the sun, on the left) is in
// shade; with snow, everything above a ragged snow line is white, its shaded flanks a cool blue
function vsPeaks(g, seed, base, amp, rough, col, o = {}) {
  const rr = rng(seed), n = 128, Y = new Array(n + 1);
  Y[0] = base - amp * rr(); Y[n] = base - amp * rr();
  for (let step = n; step > 1; step /= 2) for (let i = step / 2; i < n; i += step) Y[i] = (Y[i - step / 2] + Y[i + step / 2]) / 2 + (rr() - 0.5) * amp * Math.pow(step / n, rough) * 2.2;
  const X = i => -4 + i * (W + 8) / n, path = () => { g.beginPath(); g.moveTo(-4, H); for (let i = 0; i <= n; i++) g.lineTo(X(i), Y[i]); g.lineTo(W + 4, H); g.closePath(); };
  // the shaded flanks: from each peak along the ridge down to the next dip, then straight down
  // (peaks are the high points within six samples either side, so the fine wiggles don't each get one)
  const peaks = []; for (let i = 1; i < n; i++) { let top = true; for (let k = Math.max(0, i - 6); k <= Math.min(n, i + 6); k++) if (Y[k] < Y[i]) { top = false; break; } if (top) peaks.push(i); }
  const flanks = () => { g.beginPath(); for (let p = 0; p < peaks.length; p++) { const i = peaks[p], e = p + 1 < peaks.length ? peaks[p + 1] : n; let j = i; for (let k = i; k <= e; k++) if (Y[k] > Y[j]) j = k; g.moveTo(X(i), Y[i]); for (let k = i + 1; k <= j; k++) g.lineTo(X(k), Y[k]); g.lineTo(lerp(X(i), X(j), 0.75), H); g.lineTo(lerp(X(i), X(j), 0.2), H); g.closePath(); } };
  path(); g.fillStyle = col; g.fill();
  g.save(); path(); g.clip();
  if (o.shadow) { flanks(); g.fillStyle = o.shadow; g.fill(); }
  if (o.snow) {
    g.beginPath(); g.moveTo(-4, -4); for (let x = -4; x <= W + 4; x += 3) g.lineTo(x, o.line + Math.sin(x / 9 + seed) * 2.5 + (rr() - 0.5) * 3); g.lineTo(W + 4, -4); g.closePath(); g.clip();
    g.fillStyle = o.snow; g.fillRect(-4, -4, W + 8, H);
    if (o.snowShade) { flanks(); g.fillStyle = o.snowShade; g.fill(); }
  }
  g.restore();
  if (o.mist) vsHaze(g, base + 2, 8, o.mist, 0.6);
}
function vsHaze(g, y, h, col, a) { g.fillStyle = vsGrad(g, 0, y - h, 0, y + h, [[0, vsRgba(col, 0)], [0.5, vsRgba(col, a)], [1, vsRgba(col, 0)]]); g.fillRect(0, y - h, W, h * 2); }
function vsGrain(g, r, n, y0, y1, cols, a = 0.35, w = 1, h = 1) { for (let i = 0; i < n; i++) { g.globalAlpha = a * (0.4 + r() * 0.6); g.fillStyle = cols[Math.floor(r() * cols.length)]; g.fillRect(r() * W, y0 + r() * (y1 - y0), w, h); } g.globalAlpha = 1; }
function vsVignette(g, a) { const vg = g.createRadialGradient(W / 2, H * 0.45, H * 0.35, W / 2, H * 0.5, W * 0.72); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(8,6,18,${a})`); g.fillStyle = vg; g.fillRect(0, 0, W, H); }
// open water: a gradient, ripples and a glittering path under the sun
function vsWater(g, r, y0, y1, top, bot, sunX, glint, n = 260) {
  g.fillStyle = vsGrad(g, 0, y0, 0, y1, [[0, top], [1, bot]]); g.fillRect(0, y0, W, y1 - y0);
  for (let i = 0; i < n; i++) {
    const t = Math.pow(r(), 1.4), y = y0 + t * (y1 - y0), w = 2 + t * 10 * r();
    const x = sunX != null && r() < 0.45 ? sunX + (r() - 0.5) * (8 + t * 60) : r() * W;
    g.globalAlpha = 0.25 + r() * 0.5; g.fillStyle = sunX != null && Math.abs(x - sunX) < 6 + t * 30 ? glint : vsRgba('#ffffff', 0.5);
    g.fillRect(x, y, w, t > 0.6 ? 1 : 0.5);
  }
  g.globalAlpha = 1;
}
// a gum tree: a leaning, tapering pale trunk, limbs forking off at different heights, and open, ragged
// clumps of leaves along the outer part of each limb, lit on top (some carrying snow)
function vsGum(g, x, y, h, o, r) {
  const trunk = o.trunk || '#d8ccb8', leaf = o.leaf || '#4a6a3a', hi = o.hi || shade(leaf, 0.25), lean = o.lean || 0, w = o.w || h * 0.06;
  const limb = (pts, w0, w1, col) => { g.strokeStyle = col; g.lineCap = 'round'; for (let i = 1; i < pts.length; i++) { g.lineWidth = lerp(w0, w1, i / (pts.length - 1)); g.beginPath(); g.moveTo(pts[i - 1][0], pts[i - 1][1]); g.lineTo(pts[i][0], pts[i][1]); g.stroke(); } };
  const T = []; for (let i = 0; i <= 12; i++) { const t = i / 12; T.push([x + lean * h * t * t + Math.sin(t * 4 + x) * w * 0.4, y - h * 0.72 * t]); }
  limb(T, w, w * 0.45, trunk);
  if (o.streak) limb(T.map(([a, b]) => [a - w * 0.18, b]), w * 0.3, w * 0.12, o.streak);
  const C = [], nb = 6;
  for (let k = 0; k < nb; k++) {
    const t0 = 0.5 + k / nb * 0.5, [bx, by] = T[Math.round(t0 * 12)], side = k % 2 ? 1 : -1;
    const a = -Math.PI / 2 + side * (0.35 + r() * 0.75) + lean * 0.6, L = h * (0.18 + r() * 0.2) * (k === nb - 1 ? 0.8 : 1);
    const P = []; for (let i = 0; i <= 5; i++) { const t = i / 5; P.push([bx + Math.cos(a) * L * t, by + Math.sin(a) * L * t - Math.sin(t * Math.PI) * L * 0.12]); }
    limb(P, w * 0.5, w * 0.18, trunk);
    for (let i = 0; i < 5; i++) { const [px, py] = P[2 + Math.floor(r() * 4)]; C.push([px + (r() - 0.5) * h * 0.12, py + (r() - 0.6) * h * 0.07, h * (0.03 + r() * 0.035)]); }
  }
  for (const [cx, cy, cr] of C) { g.fillStyle = shade(leaf, -0.2); g.beginPath(); g.ellipse(cx + cr * 0.2, cy + cr * 0.3, cr * 1.6, cr * 0.95, 0, 0, 7); g.fill(); }
  for (const [cx, cy, cr] of C) { g.fillStyle = leaf; g.beginPath(); g.ellipse(cx, cy, cr * 1.35, cr * 0.75, 0, 0, 7); g.fill(); }
  for (const [cx, cy, cr] of C) { g.fillStyle = hi; g.beginPath(); g.ellipse(cx - cr * 0.25, cy - cr * 0.3, cr * 0.8, cr * 0.36, 0, 0, 7); g.fill(); }
  if (o.snow) for (const [cx, cy, cr] of C) if (r() < 0.55) { g.fillStyle = o.snow; g.beginPath(); g.ellipse(cx - cr * 0.1, cy - cr * 0.48, cr * 1.0, cr * 0.28, 0, 0, 7); g.fill(); }
}
function vsPalm(g, x, y, h, trunk, leaf, lean, r) {
  const tx = x + lean, ty = y - h;
  g.strokeStyle = trunk; g.lineWidth = Math.max(1.2, h * 0.07); g.lineCap = 'round';
  g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + lean * 0.2, y - h * 0.6, tx, ty); g.stroke();
  g.strokeStyle = shade(trunk, -0.25); g.lineWidth = 0.5;
  for (let k = 1; k < 8; k++) { const t = k / 8, px = lerp(x, tx, t * t) , py = lerp(y, ty, t); g.beginPath(); g.moveTo(px - h * 0.03, py); g.lineTo(px + h * 0.03, py); g.stroke(); }
  for (let k = 0; k < 7; k++) {
    const a = Math.PI + (k / 6) * Math.PI + (r() - 0.5) * 0.3, L = h * (0.42 + r() * 0.15);
    g.strokeStyle = k % 2 ? leaf : shade(leaf, 0.18); g.lineWidth = Math.max(1, h * 0.06);
    g.beginPath(); g.moveTo(tx, ty); g.quadraticCurveTo(tx + Math.cos(a) * L * 0.6, ty + Math.sin(a) * L * 0.5 - h * 0.08, tx + Math.cos(a) * L, ty + Math.abs(Math.sin(a)) * -L * 0.1 + L * 0.35); g.stroke();
  }
}
// a little house: walls, a pitched roof, lit or dark windows; stilts lift it over water
function vsHouse(g, x, y, w, h, wall, roof, o = {}) {
  if (o.stilts) { g.fillStyle = '#3a2a1e'; for (let k = 0; k <= 3; k++) g.fillRect(x + 1 + k * (w - 3) / 3, y, 1, o.stilts); }
  g.fillStyle = wall; g.fillRect(x, y - h, w, h);
  g.fillStyle = shade(wall, -0.25); g.fillRect(x + w * 0.6, y - h, w * 0.4, h);
  const rh = o.roofH || h * 0.7, ov = 1.5;
  g.fillStyle = roof; g.beginPath(); g.moveTo(x - ov, y - h); g.lineTo(x + w / 2, y - h - rh); g.lineTo(x + w + ov, y - h); g.closePath(); g.fill();
  g.fillStyle = shade(roof, -0.3); g.beginPath(); g.moveTo(x + w / 2, y - h - rh); g.lineTo(x + w + ov, y - h); g.lineTo(x + w / 2, y - h); g.closePath(); g.fill();
  if (o.snow) { g.fillStyle = o.snow; g.beginPath(); g.moveTo(x - ov, y - h); g.lineTo(x + w / 2, y - h - rh); g.lineTo(x + w + ov, y - h); g.lineTo(x + w + ov, y - h + 0.8); g.lineTo(x + w / 2, y - h - rh + 1.6); g.lineTo(x - ov, y - h + 0.8); g.closePath(); g.fill(); }
  const nw = Math.max(1, Math.floor(w / 6));
  for (let k = 0; k < nw; k++) {
    const wx = x + (k + 0.5) * w / nw - 1, wy = y - h * 0.65;
    if (o.lit) { vsGlow(g, wx + 1, wy + 1.2, 4, o.lit, 0.35); g.fillStyle = o.lit; } else g.fillStyle = o.win || shade(wall, -0.5);
    g.fillRect(wx, wy, 2, 2.4);
  }
  if (o.veranda) { g.fillStyle = shade(roof, 0.1); g.fillRect(x - 1, y - h * 0.45, w + 2, 1); g.fillStyle = shade(wall, 0.15); for (let k = 0; k <= w; k += 2) g.fillRect(x + k, y - h * 0.45, 0.5, h * 0.45); }
}
// a skyline tower with a grid of windows
function vsTower(g, x, y, w, h, col, lit, r, cap) {
  g.fillStyle = col; g.fillRect(x, y - h, w, h);
  g.fillStyle = shade(col, -0.18); g.fillRect(x + w * 0.65, y - h, w * 0.35, h);
  if (cap === 'spire') { g.fillStyle = col; g.beginPath(); g.moveTo(x + w * 0.3, y - h); g.lineTo(x + w * 0.5, y - h - h * 0.25); g.lineTo(x + w * 0.7, y - h); g.fill(); }
  for (let yy = y - h + 2; yy < y - 2; yy += 3) for (let xx = x + 1; xx < x + w - 1.5; xx += 2.5) if (r() < 0.45) { g.globalAlpha = 0.5 + r() * 0.5; g.fillStyle = lit; g.fillRect(xx, yy, 1.2, 1.4); }
  g.globalAlpha = 1;
}
// spinifex, tussocks and other low clumps
function vsTuft(g, x, y, s, col, hi) { g.strokeStyle = col; g.lineWidth = 0.6; for (let k = -3; k <= 3; k++) { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + k * s * 0.6, y - s * 0.8, x + k * s * 1.1, y - s * (1 - Math.abs(k) * 0.12)); g.stroke(); } if (hi) { g.strokeStyle = hi; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x - s * 0.3, y - s, x - s * 0.5, y - s * 1.05); g.stroke(); } }

/* --- the places -------------------------------------------------------------------------- */
const VISTA_PAINT = {
  // Coral Cove: a bright noon, a jetty over the reef, the town on its green headland
  coral(g, r) {
    vsSky(g, [[0, '#3f86d8'], [0.7, '#9fd0f0'], [1, '#d8f0f6']], 0, 86);
    vsSun(g, 214, 22, 6, '#fffbe8', '#fff4c8', 60);
    for (const [x, y, s] of [[40, 26, 1.1], [120, 16, 0.8], [176, 40, 0.7]]) vsCloud(g, x, y, s, '#c8dcec', '#ffffff', r);
    vsRidge(g, 11, 82, 5, 30, 12, '#7aa8b8', 92);
    vsWater(g, r, 84, 162, '#3a8ed8', '#3ac8c8', 214, '#ffffff', 320);
    for (let i = 0; i < 26; i++) { g.globalAlpha = 0.35; g.fillStyle = r() < 0.5 ? '#6ee0d0' : '#2a9ab0'; const y = 104 + r() * 40; g.beginPath(); g.ellipse(r() * W, y, 6 + r() * 14 * (y - 90) / 50, 1 + r() * 2.5 * (y - 90) / 50, 0, 0, 7); g.fill(); }
    g.globalAlpha = 1;
    // the headland and town on the left
    g.fillStyle = '#5a9a4a'; g.beginPath(); g.moveTo(-2, 150); g.lineTo(-2, 92); g.quadraticCurveTo(40, 86, 74, 100); g.quadraticCurveTo(96, 112, 110, 150); g.fill();
    g.fillStyle = '#c8a878'; g.beginPath(); g.moveTo(60, 150); g.quadraticCurveTo(88, 112, 110, 150); g.fill();
    g.fillStyle = '#7ab85a'; g.beginPath(); g.moveTo(-2, 96); g.quadraticCurveTo(40, 88, 72, 100); g.lineTo(-2, 104); g.fill();
    const roofs = ['#c8503a', '#3a7ac0', '#e0a040', '#c8503a', '#5a8ac8'];
    for (let k = 0; k < 6; k++) vsHouse(g, 4 + k * 11 + (k % 2) * 2, 104 + (k % 3) * 9 + k * 1.5, 9, 6, '#f4ecdc', roofs[k % 5], { veranda: k % 2 === 0 });
    for (const [x, y, h] of [[8, 116, 22], [70, 124, 18]]) vsPalm(g, x, y, h, '#8a6a48', '#3a8a4a', 3, r);
    // the jetty, running out over the reef
    const J = t => [lerp(160, 196, t), lerp(176, 98, t), lerp(26, 5, t)];
    for (let k = 0; k <= 14; k++) { const [x, y, w] = J(k / 14); g.fillStyle = '#4a3424'; g.fillRect(x - w / 2, y, Math.max(0.6, w * 0.06), 6 * (1 - k / 16)); g.fillRect(x + w / 2 - w * 0.06, y, Math.max(0.6, w * 0.06), 6 * (1 - k / 16)); }
    g.fillStyle = '#a8805a'; g.beginPath(); { const [x0, y0, w0] = J(0), [x1, y1, w1] = J(1); g.moveTo(x0 - w0 / 2, y0); g.lineTo(x1 - w1 / 2, y1); g.lineTo(x1 + w1 / 2, y1); g.lineTo(x0 + w0 / 2, y0); } g.fill();
    g.strokeStyle = '#7a5a3a'; g.lineWidth = 0.4; for (let k = 1; k < 30; k++) { const [x, y, w] = J(Math.pow(k / 30, 0.8)); g.beginPath(); g.moveTo(x - w / 2, y); g.lineTo(x + w / 2, y); g.stroke(); }
    // a boat moored at the end
    g.fillStyle = '#f4f4f0'; g.beginPath(); g.moveTo(203, 101); g.lineTo(216, 101); g.lineTo(213, 104); g.lineTo(205, 104); g.fill(); g.fillStyle = '#c8503a'; g.fillRect(205, 103, 8, 1);
    g.strokeStyle = '#4a3a2a'; g.lineWidth = 0.5; g.beginPath(); g.moveTo(209, 101); g.lineTo(209, 88); g.stroke(); g.fillStyle = '#f8f4e8'; g.beginPath(); g.moveTo(209.4, 89); g.lineTo(215, 99.5); g.lineTo(209.4, 99.5); g.fill();
    // the beach and its foam line
    g.fillStyle = vsGrad(g, 0, 148, 0, H, [[0, '#f2e0a8'], [1, '#e0c080']]);
    g.beginPath(); g.moveTo(-2, H); g.lineTo(-2, 152); for (let x = 0; x <= W + 2; x += 4) g.lineTo(x, 150 + Math.sin(x / 19) * 3 + Math.sin(x / 7) * 1); g.lineTo(W + 2, H); g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 1.2; g.beginPath(); for (let x = 0; x <= W; x += 4) g.lineTo(x, 149 + Math.sin(x / 19) * 3 + Math.sin(x / 7) * 1); g.stroke();
    g.fillStyle = 'rgba(160,130,80,0.25)'; g.beginPath(); for (let x = 0; x <= W; x += 4) g.lineTo(x, 152 + Math.sin(x / 19) * 3); g.lineTo(W, 156); g.lineTo(0, 156); g.fill();
    vsGrain(g, r, 500, 154, H, ['#c8a868', '#fff4d0', '#b89058'], 0.5);
    for (const [x, y, h, l] of [[236, 194, 70, -10], [252, 194, 54, -6], [-6, 194, 60, 9]]) vsPalm(g, x, y, h, '#7a5a3a', '#2e7a3e', l, r);
    vsVignette(g, 0.25);
  },
  // Opal Ridge: late gold over the red ridge, white mullock heaps and the mine headframes
  opal(g, r) {
    vsSky(g, [[0, '#2f5aa8'], [0.55, '#c89a9a'], [1, '#ffc888']], 0, 104);
    vsSun(g, 44, 78, 8, '#fff0c0', '#ffb860', 90);
    for (const [x, y, s] of [[150, 20, 1], [212, 36, 0.8], [80, 30, 0.6]]) vsCloud(g, x, y, s, '#c88a8a', '#ffd0a0', r);
    vsRidge(g, 4, 92, 6, 40, 15, '#9a6a84', 110);
    // the red ridge: flat tops, banded cliffs, glints of opal
    g.fillStyle = '#b4502e'; g.beginPath(); g.moveTo(-2, 130); g.lineTo(-2, 102); g.lineTo(30, 100); g.lineTo(44, 90); g.lineTo(150, 88); g.lineTo(166, 98); g.lineTo(200, 97); g.lineTo(212, 86); g.lineTo(258, 85); g.lineTo(258, 130); g.fill();
    g.fillStyle = '#d8784a'; g.fillRect(46, 88, 102, 2); g.fillRect(212, 86, 46, 2);
    for (let i = 0; i < 9; i++) { g.fillStyle = vsRgba('#7a2a1a', 0.5); const y = 93 + i * 3.6; g.fillRect(0, y, W, 0.8); }
    for (let i = 0; i < 40; i++) { g.fillStyle = vsRgba('#6a2414', 0.5); g.fillRect(r() * W, 90 + r() * 20, 0.6, 4 + r() * 10); }
    for (let i = 0; i < 26; i++) { const x = r() * W, y = 92 + r() * 30, c = ['#7af0e0', '#ff7ab0', '#a0f070', '#80b0ff'][i % 4]; vsGlow(g, x, y, 2.5, c, 0.6); g.fillStyle = c; g.fillRect(x, y, 0.8, 0.8); }
    // the opal field: dirt, mullock heaps, headframes and the town's tin roofs
    g.fillStyle = vsGrad(g, 0, 118, 0, H, [[0, '#d07a48'], [1, '#8a3a22']]); g.fillRect(0, 118, W, H - 118);
    const heap = (x, y, s) => { g.fillStyle = '#efe2cc'; g.beginPath(); g.moveTo(x - s, y); g.quadraticCurveTo(x, y - s * 1.3, x + s, y); g.fill(); g.fillStyle = '#c8b498'; g.beginPath(); g.moveTo(x, y - s * 0.62); g.quadraticCurveTo(x + s * 0.5, y - s * 0.3, x + s, y); g.lineTo(x + s * 0.2, y); g.fill(); };
    const frame = (x, y, s) => { g.strokeStyle = '#3a2418'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(x - s * 0.5, y); g.lineTo(x, y - s * 1.6); g.lineTo(x + s * 0.5, y); g.moveTo(x - s * 0.3, y - s * 0.6); g.lineTo(x + s * 0.3, y - s * 0.6); g.stroke(); g.beginPath(); g.arc(x, y - s * 1.6, s * 0.25, 0, 7); g.stroke(); };
    for (const [x, y, s] of [[18, 126, 9], [60, 124, 6], [102, 128, 7], [148, 123, 5], [188, 127, 8], [236, 125, 6], [128, 140, 11], [218, 146, 13]]) heap(x, y, s);
    frame(60, 118, 6); frame(188, 120, 7); frame(128, 128, 8);
    for (let k = 0; k < 7; k++) { const x = 30 + k * 26 + (k % 2) * 6, y = 142 + (k % 3) * 5; vsHouse(g, x, y, 12, 6, '#c8c0b4', '#a8acb4', { roofH: 3, win: '#4a3a3a' }); }
    g.fillStyle = '#9aa0a8'; g.fillRect(16, 146, 6, 8); g.fillStyle = '#7a8088'; g.fillRect(20, 146, 2, 8); g.fillStyle = '#5a3a2a'; g.fillRect(16, 154, 1, 4); g.fillRect(21, 154, 1, 4);
    vsGrain(g, r, 700, 156, H, ['#6a2a18', '#e0965e', '#a85030'], 0.6, 1, 0.6);
    for (let i = 0; i < 18; i++) vsTuft(g, r() * W, 170 + r() * 22, 3 + r() * 3, '#9a9a3a', '#d8d070');
    vsVignette(g, 0.3);
  },
  // Jacaranda City: the skyline at golden hour, framed in purple blossom
  jacaranda(g, r) {
    vsSky(g, [[0, '#4a6ac0'], [0.6, '#d8a0b0'], [1, '#ffd0a0']], 0, 134);
    vsSun(g, 196, 86, 7, '#fff4d0', '#ffc890', 80);
    for (const [x, y, s] of [[60, 24, 1], [150, 14, 0.8]]) vsCloud(g, x, y, s, '#c8a0b8', '#ffe0d0', r);
    for (let k = 0; k < 22; k++) vsTower(g, k * 12 - 4 + r() * 4, 128, 9 + r() * 6, 24 + r() * 30, '#8a90b8', '#fff0c0', r);
    const T2 = [[20, 54, 12], [44, 70, 14], [74, 46, 10], [112, 80, 16, 'spire'], [150, 60, 13], [176, 74, 12], [216, 50, 14], [238, 66, 12]];
    for (const [x, h, w, cap] of T2) vsTower(g, x, 132, w, h, '#5a6088', '#ffe6a8', r, cap);
    // the museum's copper dome and the clock tower
    g.fillStyle = '#d8c8b0'; g.fillRect(86, 112, 26, 20); g.fillStyle = '#5aa890'; g.beginPath(); g.ellipse(99, 112, 11, 9, 0, Math.PI, 0); g.fill(); g.fillStyle = '#8ad0b8'; g.beginPath(); g.ellipse(96, 110, 4, 6, 0, Math.PI, 0); g.fill();
    for (let k = 0; k < 5; k++) { g.fillStyle = '#b8a890'; g.fillRect(88 + k * 5, 117, 1.6, 15); }
    g.fillStyle = '#c8b498'; g.fillRect(196, 84, 8, 48); g.beginPath(); g.moveTo(195, 84); g.lineTo(200, 74); g.lineTo(205, 84); g.fill(); g.fillStyle = '#fff6e0'; g.beginPath(); g.arc(200, 90, 2.4, 0, 7); g.fill();
    vsHaze(g, 128, 10, '#ffd8c0', 0.5);
    // the park: lawn, path, the river of fallen petals
    g.fillStyle = vsGrad(g, 0, 132, 0, H, [[0, '#7aa858'], [1, '#3a6a32']]); g.fillRect(0, 132, W, H - 132);
    g.fillStyle = '#d8c8a8'; g.beginPath(); g.moveTo(110, 132); g.lineTo(130, 132); g.lineTo(190, H); g.lineTo(90, H); g.fill();
    vsGrain(g, r, 900, 134, H, ['#a070d0', '#c090f0', '#8a5ab8'], 0.7, 1.2, 0.8);
    // jacarandas: dark twisting trunks and a cloud of violet blossom
    const jac = (x, y, h, s) => {
      g.strokeStyle = '#3a2a2a'; g.lineCap = 'round'; g.lineWidth = 2.2 * s; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 2 * s, y - h * 0.5); g.stroke();
      g.lineWidth = 1.2 * s; for (const d of [-1, 1, 0.3]) { g.beginPath(); g.moveTo(x + 2 * s, y - h * 0.5); g.quadraticCurveTo(x + d * 8 * s, y - h * 0.7, x + d * 16 * s, y - h * 0.85); g.stroke(); }
      for (let k = 0; k < 40; k++) { const a = r() * 6.28, d = Math.sqrt(r()), cx = x + Math.cos(a) * d * 26 * s, cy = y - h * 0.85 + Math.sin(a) * d * 12 * s, cr = (3 + r() * 4) * s;
        g.fillStyle = ['#7a4ab0', '#9a64d0', '#b888e8', '#6a3a9a'][Math.floor(r() * 4)]; g.beginPath(); g.ellipse(cx, cy, cr, cr * 0.75, 0, 0, 7); g.fill(); }
    };
    jac(28, 176, 90, 1.3); jac(236, 184, 96, 1.4); jac(150, 150, 40, 0.6);
    vsVignette(g, 0.28);
  },
  // Thunderhead: a monsoon storm tower over a town of Queenslanders on the hill
  thunder(g, r) {
    vsSky(g, [[0, '#1c2a40'], [0.6, '#4a6070'], [1, '#a8a088']], 0, 120);
    // the storm cell: a great massif of cloud, broad at the base and towering up into a sheared anvil,
    // sunlit gold on its western face
    g.fillStyle = vsGrad(g, 0, 6, 0, 30, [[0, '#ece6e0'], [1, '#8a96aa']]);
    g.beginPath(); g.moveTo(96, 28); g.quadraticCurveTo(120, 10, 160, 9); g.quadraticCurveTo(220, 9, 256, 18); g.lineTo(256, 24); g.quadraticCurveTo(220, 22, 190, 30); g.lineTo(130, 34); g.fill();
    const cc = mkCanvas(W * VISTA_HD, H * VISTA_HD), cg = cc.getContext('2d'); cg.scale(VISTA_HD, VISTA_HD);
    for (let x = 70; x < 232; x += 7) { cg.fillStyle = '#2e3646'; cg.beginPath(); cg.arc(x, 106 + r() * 3, 7 + r() * 3, 0, 7); cg.fill(); }
    const L = [];
    for (let y = 104; y > 24; y -= 6) {
      const t = (104 - y) / 80, half = 78 * (1 - t * 0.62), cx = 150 + t * 8;
      for (let x = cx - half; x <= cx + half; x += 10 + r() * 4) L.push([x, y + (r() - 0.5) * 4, (9 + r() * 6) * (1 - t * 0.25)]);
    }
    for (const [x, y, rad] of L) { cg.fillStyle = '#4e586c'; cg.beginPath(); cg.arc(x + 3, y + 3, rad, 0, 7); cg.fill(); }
    cg.fillStyle = vsGrad(cg, 70, 0, 236, 0, [[0, '#f4e2c6'], [0.42, '#cfcac6'], [1, '#76839a']]);
    for (const [x, y, rad] of L) { cg.beginPath(); cg.arc(x, y, rad * 0.95, 0, 7); cg.fill(); }
    // the underside darkens towards the base, where the rain hangs
    cg.globalCompositeOperation = 'source-atop';
    cg.fillStyle = vsGrad(cg, 0, 60, 0, 116, [[0, 'rgba(30,36,52,0)'], [0.7, 'rgba(30,36,52,0.55)'], [1, 'rgba(24,28,40,0.9)']]); cg.fillRect(0, 0, W, H);
    g.drawImage(cc, 0, 0, W, H);
    for (let i = 0; i < 320; i++) { g.globalAlpha = 0.18 + r() * 0.2; g.fillStyle = '#9aaabb'; const x = 90 + r() * 130, y = 106 + r() * 26; g.fillRect(x - (y - 106) * 0.2, y, 0.5, 4); }
    g.globalAlpha = 1;
    g.strokeStyle = '#fffbd0'; g.lineWidth = 1.1; g.beginPath(); { let x = 176, y = 108; g.moveTo(x, y); while (y < 128) { x += (r() - 0.6) * 7; y += 3 + r() * 3; g.lineTo(x, y); } } g.stroke(); vsGlow(g, 174, 116, 20, '#e0e8ff', 0.45);
    // green hills and the town
    vsRidge(g, 7, 118, 6, 38, 14, '#3a6a4a', H);
    vsRidge(g, 8, 132, 8, 46, 17, '#4a8a4a', H);
    const roofs = ['#c8503a', '#4a8ac0', '#c8503a', '#e0a820', '#4a8ac0'];
    for (let k = 0; k < 8; k++) vsHouse(g, 10 + k * 30 + (k % 2) * 6, 140 + (k % 3) * 6, 16, 8, '#f2eee4', roofs[k % 5], { stilts: 4, veranda: true, roofH: 5, lit: '#ffe08a' });
    g.fillStyle = vsGrad(g, 0, 156, 0, H, [[0, '#5a9a42'], [1, '#2e5a2a']]); g.fillRect(0, 156, W, H - 156);
    vsGrain(g, r, 600, 158, H, ['#7ab85a', '#2a4a22'], 0.6, 0.6, 2);
    for (const [x, h, l] of [[14, 70, 6], [36, 54, -4], [244, 64, -8]]) vsPalm(g, x, 196, h, '#6a5a42', '#2a6a3a', l, r);
    g.fillStyle = 'rgba(160,190,210,0.35)'; g.beginPath(); g.ellipse(150, 178, 30, 3, 0, 0, 7); g.fill();
    vsVignette(g, 0.4);
  },
  // Fernvale: treehouses and rope bridges in the rainforest canopy, light falling through the mist
  fernvale(g, r) {
    vsSky(g, [[0, '#a8d8b8'], [1, '#4a8a5a']], 0, H);
    const layer = (y, col, n, s) => { for (let k = 0; k < n; k++) { g.fillStyle = col; g.beginPath(); g.ellipse(k * W / (n - 1) + (r() - 0.5) * 12, y + r() * 8, s + r() * s * 0.6, s * 0.8, 0, 0, 7); g.fill(); } g.fillRect(0, y, W, H - y); };
    layer(46, '#8ac0a0', 14, 14); vsHaze(g, 70, 14, '#e8f8f0', 0.5);
    layer(76, '#5a9a70', 12, 16); vsHaze(g, 100, 12, '#e0f4e8', 0.4);
    layer(110, '#3a7a4e', 11, 18);
    // light shafts
    g.save(); g.globalCompositeOperation = 'screen';
    for (const x of [70, 120, 190]) { g.fillStyle = vsGrad(g, x, 0, x + 40, H, [[0, 'rgba(255,250,200,0.35)'], [1, 'rgba(255,250,200,0)']]); g.beginPath(); g.moveTo(x, -2); g.lineTo(x + 14, -2); g.lineTo(x + 60, H); g.lineTo(x + 30, H); g.fill(); }
    g.restore();
    // great buttressed trunks
    const trunk = (x, w, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x - w * 0.5, -2); g.lineTo(x + w * 0.5, -2); g.lineTo(x + w * 0.6, 160); g.quadraticCurveTo(x + w * 1.4, 180, x + w * 2, H); g.lineTo(x - w * 2, H); g.quadraticCurveTo(x - w * 1.4, 180, x - w * 0.6, 160); g.fill(); g.fillStyle = shade(c, 0.18); g.fillRect(x - w * 0.45, -2, w * 0.25, 170); for (let y = 0; y < 170; y += 6) { g.fillStyle = vsRgba('#1a2a1a', 0.3); g.fillRect(x - w * 0.4 + r() * w * 0.6, y, w * 0.2, 2); } };
    trunk(40, 14, '#5a4a3a'); trunk(150, 10, '#4a3e30'); trunk(226, 16, '#5a4834');
    // rope bridges, sagging between the trunks
    const bridge = (x0, x1, y, sag) => { for (let k = 0; k <= 24; k++) { const t = k / 24, x = lerp(x0, x1, t), yy = y + Math.sin(t * Math.PI) * sag; g.fillStyle = '#a87a4a'; g.fillRect(x - 1, yy, 2.2, 1.4); } g.strokeStyle = '#d8c090'; g.lineWidth = 0.5; for (const dy of [-5, -2.5]) { g.beginPath(); for (let k = 0; k <= 24; k++) { const t = k / 24; g.lineTo(lerp(x0, x1, t), y + dy + Math.sin(t * Math.PI) * sag); } g.stroke(); } };
    bridge(48, 144, 74, 10); bridge(156, 218, 96, 7);
    // treehouses on platforms, warm windows
    const th = (x, y, w, roof) => { g.fillStyle = '#6a4a2a'; g.fillRect(x - 3, y, w + 6, 2); vsHouse(g, x, y, w, 9, '#a8784a', roof, { lit: '#ffd888', roofH: 6 }); g.strokeStyle = '#4a3420'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(x - 3, y + 2); g.lineTo(x + w / 2 - 4, y + 12); g.moveTo(x + w + 3, y + 2); g.lineTo(x + w / 2 + 4, y + 12); g.stroke(); };
    th(28, 70, 22, '#6a8a3a'); th(140, 92, 16, '#a85a3a'); th(214, 60, 22, '#6a8a3a'); th(36, 128, 14, '#a85a3a');
    // the forest floor and tree ferns up close
    g.fillStyle = vsGrad(g, 0, 166, 0, H, [[0, '#2e5a32'], [1, '#14301c']]); g.fillRect(0, 166, W, H - 166);
    const fern = (x, y, h) => { g.strokeStyle = '#3a2a1e'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 1, y - h); g.stroke(); for (let k = 0; k < 9; k++) { const a = Math.PI + k / 8 * Math.PI, L = h * 0.8; g.strokeStyle = k % 2 ? '#4a9a3a' : '#6ab84a'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x + 1, y - h); g.quadraticCurveTo(x + 1 + Math.cos(a) * L * 0.6, y - h + Math.sin(a) * L * 0.6, x + 1 + Math.cos(a) * L, y - h + L * 0.3 * Math.abs(Math.cos(a)) + 4); g.stroke(); } };
    fern(16, 200, 40); fern(100, 196, 28); fern(196, 200, 36);
    vsVignette(g, 0.45);
  },
  // Elderwood: the hidden town at dusk among the snow gums, the Archive's lamps lit
  elderwood(g, r) {
    vsSky(g, [[0, '#18204a'], [0.6, '#5a5a98'], [1, '#e0a0b0']], 0, 110);
    vsStars(g, r, 70, 60, 0.7);
    vsPeaks(g, 21, 96, 34, 0.8, '#5a6290', { shadow: '#4a5080', snow: '#dcdcf4', snowShade: '#a0a4cc', line: 82 });
    vsPeaks(g, 22, 110, 14, 0.9, '#3e4a74');
    g.fillStyle = vsGrad(g, 0, 112, 0, H, [[0, '#c8d0f0'], [1, '#8890c0']]); g.fillRect(0, 112, W, H - 112);
    // the Archive: grey stone, an arched window glowing
    g.fillStyle = '#7a7890'; g.fillRect(96, 92, 50, 34); g.fillStyle = '#5a5870'; g.fillRect(128, 92, 18, 34);
    g.fillStyle = '#4a3a5a'; g.beginPath(); g.moveTo(92, 92); g.lineTo(121, 76); g.lineTo(150, 92); g.fill(); g.fillStyle = '#eef0ff'; g.beginPath(); g.moveTo(92, 92); g.lineTo(121, 76); g.lineTo(150, 92); g.lineTo(150, 93); g.lineTo(121, 78); g.lineTo(92, 93); g.fill();
    vsGlow(g, 112, 108, 16, '#ffc870', 0.5); g.fillStyle = '#ffd890'; g.beginPath(); g.moveTo(106, 118); g.lineTo(106, 104); g.arc(112, 104, 6, Math.PI, 0); g.lineTo(118, 118); g.fill(); g.fillStyle = '#7a7890'; g.fillRect(111.5, 98, 1, 20); g.fillRect(106, 110, 12, 1);
    g.fillStyle = '#5a5870'; g.fillRect(138, 70, 5, 12); for (let k = 0; k < 6; k++) { g.globalAlpha = 0.25 - k * 0.03; g.fillStyle = '#d8d8e8'; g.beginPath(); g.arc(141 + k * 3, 66 - k * 5, 3 + k, 0, 7); g.fill(); } g.globalAlpha = 1;
    for (const [x, y, rf] of [[40, 122, '#7a4a3a'], [62, 128, '#5a6a4a'], [170, 124, '#7a4a3a'], [196, 130, '#4a5a7a']]) vsHouse(g, x, y, 16, 9, '#a89078', rf, { lit: '#ffcf80', snow: '#f0f4ff', roofH: 7 });
    g.fillStyle = 'rgba(90,100,160,0.35)'; for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(r() * W, 150 + r() * 40, 30, 4, 0, 0, 7); g.fill(); }
    g.fillStyle = '#ffd890'; g.globalAlpha = 0.4; for (let k = 0; k < 10; k++) g.fillRect(118 + k * 2 + r(), 132 + k * 6, 1.4, 0.8); g.globalAlpha = 1;
    // snow gums, twisted and streaked, snow on their crowns
    for (const [x, h, l, s] of [[18, 110, 0.12, 1], [236, 120, -0.14, 1], [78, 60, 0.06, 0.6], [206, 54, -0.05, 0.6]])
      vsGum(g, x, 196, h, { trunk: '#d8d0c8', streak: '#c8884a', leaf: '#3a5a48', hi: '#5a7a60', snow: '#f4f6ff', lean: l, w: h * 0.07 }, r);
    vsVignette(g, 0.4);
  },
  // Mangrove Hollow: stilt houses over the tidal water at sunset, lanterns lit
  mangrove(g, r) {
    vsSky(g, [[0, '#2a3468'], [0.55, '#b86a7a'], [1, '#ffb070']], 0, 108);
    vsSun(g, 170, 100, 9, '#fff0c0', '#ff9a50', 100);
    for (const [x, y, s] of [[60, 30, 1.1], [200, 50, 0.9]]) vsCloud(g, x, y, s, '#7a4a6a', '#ff9a80', r);
    // the far mangrove line
    for (let k = 0; k < 40; k++) { g.fillStyle = '#2a3a2e'; g.beginPath(); g.ellipse(k * 7, 104 - r() * 4, 6 + r() * 4, 5, 0, 0, 7); g.fill(); }
    g.fillRect(0, 103, W, 3);
    vsWater(g, r, 106, H, '#8a6a5a', '#2a3a34', 170, '#ffc080', 360);
    // stilt houses and their boardwalk
    const homes = [[18, 132, 26, '#7a6a4a'], [62, 124, 22, '#5a7a6a'], [104, 130, 24, '#7a6a4a'], [198, 128, 30, '#5a7a6a']];
    g.fillStyle = '#5a4430'; g.fillRect(10, 140, 230, 2); for (let x = 12; x < 240; x += 10) g.fillRect(x, 142, 1, 18);
    for (const [x, y, w, rf] of homes) { vsHouse(g, x, y, w, 12, '#8a6a4a', rf, { stilts: 18, lit: '#ffc860', roofH: 8 }); }
    for (const [x, y] of [[50, 136], [150, 137], [236, 134]]) { g.fillStyle = '#3a2a1a'; g.fillRect(x, y - 10, 0.8, 10); vsGlow(g, x + 0.4, y - 11, 8, '#ffb040', 0.6); g.fillStyle = '#ffe0a0'; g.fillRect(x - 0.6, y - 12, 2, 2); }
    // their reflections in the water
    g.save(); g.globalAlpha = 0.25; g.translate(0, 320); g.scale(1, -1); for (const [x, y, w, rf] of homes) vsHouse(g, x, y + 18, w, 12, '#3a2a20', shade(rf, -0.4), { roofH: 8 }); g.restore();
    for (const [x, y] of [[50, 160], [150, 162], [236, 158]]) { g.fillStyle = 'rgba(255,190,90,0.35)'; for (let k = 0; k < 6; k++) g.fillRect(x - 2 + r() * 4, y + k * 3, 3 + r() * 3, 0.6); }
    // a croc slides by: two eyes and a knobbly back
    g.fillStyle = '#2a3424'; g.beginPath(); g.ellipse(124, 172, 12, 1.6, 0, 0, 7); g.fill(); for (let k = 0; k < 6; k++) g.fillRect(114 + k * 3.5, 170.5, 1.6, 1);
    g.fillStyle = '#e8d080'; g.fillRect(135, 170.4, 1, 0.8); g.fillRect(137.5, 170.4, 1, 0.8);
    g.strokeStyle = 'rgba(255,220,160,0.4)'; g.lineWidth = 0.5; g.beginPath(); g.ellipse(126, 173, 18, 2.6, 0, 0, 7); g.stroke();
    // mangrove roots and leaves framing the bottom corners
    const roots = (x, dir) => { g.strokeStyle = '#2a2018'; g.lineWidth = 1.4; for (let k = 0; k < 7; k++) { g.beginPath(); g.moveTo(x, 150); g.quadraticCurveTo(x + dir * (6 + k * 5), 150 - 4, x + dir * (8 + k * 7), H + 2); g.stroke(); } g.fillStyle = '#1e3020'; g.beginPath(); g.ellipse(x + dir * 8, 140, 34, 16, 0, 0, 7); g.fill(); g.fillStyle = '#2e4a2e'; g.beginPath(); g.ellipse(x + dir * 2, 134, 22, 9, 0, 0, 7); g.fill(); };
    roots(-6, 1); roots(262, -1);
    vsVignette(g, 0.4);
  },
  // Cinder Plains: the volcano glowing over the ash plain and the stone town
  cinder(g, r) {
    vsSky(g, [[0, '#1a0e12'], [0.55, '#5a2422'], [1, '#c85a2a']], 0, 126);
    for (let k = 0; k < 7; k++) vsCloud(g, r() * W, 20 + r() * 30, 1 + r() * 0.6, '#2a1a1a', '#4a2a26', r);
    // the cone, its crater glowing and lava running down
    g.fillStyle = '#2a1c1c'; g.beginPath(); g.moveTo(10, 124); g.lineTo(98, 44); g.quadraticCurveTo(112, 40, 126, 44); g.lineTo(214, 124); g.fill();
    g.fillStyle = '#3e2a26'; g.beginPath(); g.moveTo(112, 42); g.lineTo(126, 44); g.lineTo(214, 124); g.lineTo(150, 124); g.fill();
    vsGlow(g, 112, 42, 40, '#ff8a30', 0.7);
    for (let k = 0; k < 14; k++) { g.globalAlpha = 0.7 - k * 0.04; g.fillStyle = k < 3 ? '#8a3a2a' : '#3a2826'; g.beginPath(); g.arc(112 + k * 4 + Math.sin(k) * 6, 36 - k * 6, 6 + k * 2, 0, 7); g.fill(); }
    g.globalAlpha = 1;
    g.lineCap = 'round';
    for (const [x0, sx] of [[104, -1], [118, 1], [110, 0.3]]) { g.strokeStyle = '#ff7a2a'; g.lineWidth = 1.4; g.beginPath(); let x = x0, y = 46; g.moveTo(x, y); while (y < 120) { x += sx * (2 + r() * 3) + (r() - 0.5) * 3; y += 4 + r() * 3; g.lineTo(x, y); } g.stroke(); g.strokeStyle = '#ffd070'; g.lineWidth = 0.5; g.stroke(); }
    // the plain, cracked with glowing seams
    g.fillStyle = vsGrad(g, 0, 122, 0, H, [[0, '#4a3632'], [1, '#1e1614']]); g.fillRect(0, 122, W, H - 122);
    for (let i = 0; i < 12; i++) { g.strokeStyle = '#ff6a2a'; g.globalAlpha = 0.7; g.lineWidth = 0.7; g.beginPath(); let x = r() * W, y = 130 + r() * 60; g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += 5 + r() * 9; y += (r() - 0.5) * 4; g.lineTo(x, y); } g.stroke(); }
    g.globalAlpha = 1;
    // the town: stone houses, red roofs, warm windows
    for (let k = 0; k < 6; k++) vsHouse(g, 150 + k * 17, 150 + (k % 2) * 6, 14, 8, '#6a5a58', ['#8a3a2a', '#5a5a6a'][k % 2], { lit: '#ffb860', roofH: 5 });
    for (let k = 0; k < 3; k++) vsHouse(g, 12 + k * 18, 160 + (k % 2) * 5, 14, 8, '#6a5a58', '#8a3a2a', { lit: '#ffb860', roofH: 5 });
    vsGrain(g, r, 600, 140, H, ['#5a4440', '#2a1e1c', '#8a5a4a'], 0.5);
    for (const [x, h] of [[100, 40], [236, 50]]) { g.strokeStyle = '#1a1210'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, 194); g.lineTo(x, 194 - h); g.moveTo(x, 194 - h * 0.6); g.lineTo(x - 8, 194 - h * 0.9); g.moveTo(x, 194 - h * 0.7); g.lineTo(x + 7, 194 - h); g.stroke(); }
    vsVignette(g, 0.45);
  },
  // Ashen Heart: the warm crater where the Burn Stone glows, and green shoots in the ash
  ashenheart(g, r) {
    vsSky(g, [[0, '#1e1220'], [0.6, '#6a2a2a'], [1, '#d8703a']], 0, 92);
    vsStars(g, r, 30, 40, 0.4);
    // smoke drifting up out of the crater
    for (let k = 0; k < 22; k++) { const t = k / 21; g.globalAlpha = 0.22 * (1 - t); g.fillStyle = '#4a2a2a'; g.beginPath(); g.arc(128 + Math.sin(t * 5) * 14 + t * 30, 90 - t * 90, 10 + t * 26, 0, 7); g.fill(); }
    g.globalAlpha = 1;
    // the far rim, its inner face lit from the fire below
    vsPeaks(g, 71, 84, 18, 0.9, '#2a1a1c', { shadow: '#1e1214' });
    g.fillStyle = vsGrad(g, 0, 84, 0, 132, [[0, 'rgba(255,120,50,0)'], [1, 'rgba(255,120,50,0.45)']]); g.fillRect(0, 84, W, 48);
    // the crater floor: cooled black plates split by glowing seams
    g.fillStyle = vsGrad(g, 0, 112, 0, 170, [[0, '#3a2220'], [1, '#1a1010']]); g.beginPath(); g.ellipse(128, 142, 150, 36, 0, 0, 7); g.fill();
    vsGlow(g, 128, 140, 90, '#ff6a20', 0.45);
    g.lineCap = 'round';
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * Math.PI * 2 + r() * 0.3; let x = 128, y = 140; const P = [[x, y]];
      for (let i = 0; i < 6; i++) { x += Math.cos(a) * (8 + r() * 8) + (r() - 0.5) * 6; y += Math.sin(a) * (2 + r() * 3) + (r() - 0.5) * 2; P.push([x, y]); }
      for (const [w, c] of [[2.4, 'rgba(255,110,40,0.35)'], [1, '#ff8a3a'], [0.4, '#ffe0a0']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); P.forEach(([px, py], i) => i ? g.lineTo(px, py) : g.moveTo(px, py)); g.stroke(); }
    }
    // the Burn Stone on a spur of black rock, the air shimmering over it
    g.fillStyle = '#1e1414'; g.beginPath(); g.moveTo(114, 146); g.lineTo(121, 116); g.lineTo(135, 116); g.lineTo(142, 146); g.fill();
    g.fillStyle = '#3a2826'; g.beginPath(); g.moveTo(121, 116); g.lineTo(126, 116); g.lineTo(122, 146); g.lineTo(114, 146); g.fill();
    vsGlow(g, 128, 104, 30, '#ffb040', 0.75);
    g.fillStyle = '#e8601e'; g.beginPath(); g.moveTo(128, 94); g.lineTo(136, 105); g.lineTo(128, 117); g.lineTo(120, 105); g.fill();
    g.fillStyle = '#ffb048'; g.beginPath(); g.moveTo(128, 94); g.lineTo(136, 105); g.lineTo(128, 105); g.fill();
    g.fillStyle = '#fff0b8'; g.beginPath(); g.moveTo(128, 98); g.lineTo(131, 104); g.lineTo(128, 106); g.lineTo(125, 104); g.fill();
    // the near rim: ash, burnt trunks with new green shoots
    g.fillStyle = vsGrad(g, 0, 160, 0, H, [[0, '#3a2e2a'], [1, '#1a1412']]); g.beginPath(); g.moveTo(-2, 164); g.quadraticCurveTo(128, 154, 258, 166); g.lineTo(258, H); g.lineTo(-2, H); g.fill();
    g.strokeStyle = 'rgba(255,140,70,0.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-2, 164); g.quadraticCurveTo(128, 154, 258, 166); g.stroke();
    vsGrain(g, r, 400, 160, H, ['#6a5a52', '#24201c'], 0.6);
    for (let i = 0; i < 40; i++) { const x = r() * W, y = 168 + r() * 24; g.fillStyle = r() < 0.5 ? '#5ab840' : '#8ad870'; g.fillRect(x, y - 2, 0.8, 2); g.fillRect(x + 1, y - 3, 0.8, 3); }
    const burnt = (x, h) => { g.strokeStyle = '#1a1210'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, 196); g.lineTo(x + 2, 196 - h); g.stroke(); g.lineWidth = 1.5; g.beginPath(); g.moveTo(x + 1, 196 - h * 0.6); g.lineTo(x - 10, 196 - h * 0.85); g.moveTo(x + 2, 196 - h * 0.75); g.lineTo(x + 12, 196 - h); g.stroke(); for (let k = 0; k < 8; k++) { g.fillStyle = k % 2 ? '#4aa040' : '#8ad070'; g.beginPath(); g.ellipse(x + (r() - 0.3) * 4, 196 - r() * h * 0.8, 2, 1.2, r(), 0, 7); g.fill(); } };
    burnt(16, 80); burnt(236, 90); burnt(206, 40);
    vsVignette(g, 0.4);
  },
  // Gannet Point: the lighthouse on its headland at sunset, gannets diving, boats at the jetty
  gannet(g, r) {
    vsSky(g, [[0, '#2a3a78'], [0.6, '#c87a9a'], [1, '#ffc080']], 0, 110);
    vsSun(g, 92, 104, 10, '#fff0c0', '#ffa860', 100);
    for (const [x, y, s] of [[40, 40, 1], [150, 28, 1.2], [214, 56, 0.8]]) vsCloud(g, x, y, s, '#8a5a8a', '#ffb898', r);
    vsWater(g, r, 108, H, '#c88a8a', '#2a4a7a', 92, '#ffd890', 380);
    // the headland and cliffs on the right
    g.fillStyle = '#4a4a3a'; g.beginPath(); g.moveTo(150, H); g.lineTo(160, 120); g.lineTo(182, 96); g.lineTo(258, 88); g.lineTo(258, H); g.fill();
    g.fillStyle = '#6a6a4a'; g.beginPath(); g.moveTo(182, 96); g.lineTo(258, 88); g.lineTo(258, 98); g.lineTo(190, 104); g.fill();
    for (let i = 0; i < 10; i++) { g.fillStyle = vsRgba('#2a2a22', 0.5); g.fillRect(160 + r() * 30, 110 + r() * 70, 0.8, 8 + r() * 10); }
    g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 1; g.beginPath(); for (let y = 130; y < H; y += 3) g.lineTo(156 - (y - 130) * 0.1 + r() * 2, y); g.stroke();
    // Gannet Light: white with red bands, the lamp lit and its beam
    const lx = 222, ly = 90;
    g.fillStyle = vsGrad(g, lx - 8, 0, lx + 8, 0, [[0, '#fff8f0'], [1, '#c8c0c8']]); g.beginPath(); g.moveTo(lx - 7, ly); g.lineTo(lx - 5, ly - 44); g.lineTo(lx + 5, ly - 44); g.lineTo(lx + 7, ly); g.fill();
    g.fillStyle = '#c83a3a'; for (const y of [ly - 12, ly - 28]) { g.beginPath(); g.moveTo(lx - 6.6, y); g.lineTo(lx - 6, y - 7); g.lineTo(lx + 6, y - 7); g.lineTo(lx + 6.6, y); g.fill(); }
    g.fillStyle = '#2a2a3a'; g.fillRect(lx - 7, ly - 46, 14, 2); g.fillRect(lx - 4, ly - 54, 8, 1.5); g.beginPath(); g.moveTo(lx - 5, ly - 54); g.lineTo(lx, ly - 59); g.lineTo(lx + 5, ly - 54); g.fill();
    vsGlow(g, lx, ly - 50, 26, '#fff4b0', 0.7); g.fillStyle = '#fff8d0'; g.fillRect(lx - 3.5, ly - 52, 7, 6);
    // the village and the jetty on the left shore
    g.fillStyle = '#5a6a3a'; g.beginPath(); g.moveTo(-2, 128); g.quadraticCurveTo(30, 116, 70, 124); g.lineTo(80, 134); g.lineTo(-2, 136); g.fill();
    for (let k = 0; k < 5; k++) vsHouse(g, 2 + k * 13, 126 + (k % 2) * 2, 10, 6, '#f0e8d8', ['#3a6aa8', '#c8503a'][k % 2], { lit: '#ffd890', roofH: 4 });
    g.fillStyle = '#5a4030'; g.fillRect(40, 134, 50, 1.6); for (let x = 42; x < 90; x += 6) g.fillRect(x, 135, 0.8, 5);
    for (const [x, c] of [[58, '#e8e0d0'], [76, '#c8503a']]) { g.fillStyle = c; g.beginPath(); g.moveTo(x, 139); g.lineTo(x + 10, 139); g.lineTo(x + 8, 142); g.lineTo(x + 2, 142); g.fill(); }
    // gannets: two gliding, one folded into a dive with its splash
    const bird = (x, y, s) => { g.strokeStyle = '#f8f8f8'; g.lineWidth = 0.9 * s; g.beginPath(); g.moveTo(x - 6 * s, y - 1.5 * s); g.quadraticCurveTo(x - 2 * s, y - 2.5 * s, x, y); g.quadraticCurveTo(x + 2 * s, y - 2.5 * s, x + 6 * s, y - 1.5 * s); g.stroke(); g.fillStyle = '#1a1a1a'; g.fillRect(x - 6.4 * s, y - 2 * s, 1.4 * s, 1 * s); g.fillRect(x + 5 * s, y - 2 * s, 1.4 * s, 1 * s); };
    bird(130, 60, 1.2); bird(150, 72, 0.8);
    g.fillStyle = '#f8f8f8'; g.beginPath(); g.moveTo(120, 110); g.lineTo(122, 96); g.lineTo(124, 110); g.fill(); g.fillStyle = '#e8c070'; g.fillRect(121.4, 109, 1.2, 2);
    g.fillStyle = 'rgba(255,255,255,0.8)'; for (let k = 0; k < 8; k++) g.fillRect(118 + r() * 8, 112 + r() * 3, 0.8, 0.8);
    vsVignette(g, 0.35);
  },
  // Harbour Heights: the great arch bridge over the harbour at dusk, the city lit up behind
  harbour(g, r) {
    vsSky(g, [[0, '#141e46'], [0.55, '#5a4a7a'], [1, '#f0a070']], 0, 112);
    vsStars(g, r, 40, 40, 0.5);
    for (let k = 0; k < 26; k++) vsTower(g, 70 + k * 7 + r() * 3, 112, 6 + r() * 4, 12 + r() * 30, '#3a3e5e', '#ffe0a0', r);
    for (const [x, h, w] of [[96, 46, 10], [132, 58, 12, 'spire'], [176, 40, 10], [210, 50, 11]]) vsTower(g, x, 112, w, h, '#2a2e4a', '#ffd890', r);
    // the water, lit by the city
    vsWater(g, r, 112, H, '#3a3a6a', '#0e1430', null, '#ffffff', 160);
    for (let i = 0; i < 70; i++) { const x = 70 + r() * 180; g.globalAlpha = 0.25 + r() * 0.4; g.fillStyle = r() < 0.7 ? '#ffd890' : '#ff9a70'; g.fillRect(x, 114 + r() * 50, 1.2, 0.6); }
    g.globalAlpha = 1;
    // the bridge: a steel arch from pylon to pylon, the deck hung beneath it
    const ax0 = -40, ax1 = 210, ay = 118, top = 50, deck = 104, mid = (ax0 + ax1) / 2;
    const archY = (x, lift) => ay - (top + lift) * (1 - Math.pow((x - mid) / ((ax1 - ax0) / 2), 2));
    g.strokeStyle = '#4a5068'; g.lineWidth = 0.7;
    for (let x = ax0 + 6; x < ax1 - 4; x += 6) { g.beginPath(); g.moveTo(x, archY(x, 0)); g.lineTo(x + 6, archY(x + 6, -12)); g.moveTo(x, archY(x, -12)); g.lineTo(x, archY(x, 0)); g.stroke(); }
    g.lineWidth = 2; g.strokeStyle = '#5a6080'; for (const lift of [0, -12]) { g.beginPath(); for (let x = ax0; x <= ax1; x += 2) g.lineTo(x, archY(x, lift)); g.stroke(); }
    g.strokeStyle = '#2a2e44'; g.lineWidth = 0.5; for (let x = ax0 + 10; x < ax1; x += 8) { const y = archY(x, -12); if (y < deck) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, deck); g.stroke(); } }
    g.fillStyle = '#3a3e56'; g.fillRect(-2, deck, 230, 3); g.fillStyle = '#ffe0a0'; for (let x = 0; x < 226; x += 5) g.fillRect(x, deck - 0.6, 1, 0.8);
    g.fillStyle = '#c8b898'; g.fillRect(200, 84, 16, 36); g.fillStyle = '#a89878'; g.fillRect(210, 84, 6, 36); g.fillRect(198, 82, 20, 3);
    // a ferry, a container ship and the cranes on the far side
    g.fillStyle = '#2a2a3a'; g.fillRect(222, 104, 34, 6); for (let k = 0; k < 5; k++) { g.fillStyle = ['#c84a3a', '#3a7ac0', '#e0a830'][k % 3]; g.fillRect(224 + k * 6, 100, 5, 4); }
    g.strokeStyle = '#c86a3a'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(240, 104); g.lineTo(240, 78); g.lineTo(256, 78); g.moveTo(240, 80); g.lineTo(230, 84); g.stroke();
    g.fillStyle = '#e8e0c8'; g.beginPath(); g.moveTo(100, 140); g.lineTo(124, 140); g.lineTo(120, 145); g.lineTo(104, 145); g.fill(); g.fillStyle = '#2a6a3a'; g.fillRect(104, 137, 14, 3); g.fillStyle = '#ffe0a0'; for (let k = 0; k < 6; k++) g.fillRect(106 + k * 2, 138, 1, 1);
    // the dock in front, with a bollard and lamp
    g.fillStyle = vsGrad(g, 0, 172, 0, H, [[0, '#4a4a5a'], [1, '#22222e']]); g.fillRect(0, 172, W, 20); g.fillStyle = '#6a6a7a'; g.fillRect(0, 172, W, 1.5);
    g.fillStyle = '#1e1e28'; g.fillRect(30, 164, 6, 9); g.fillRect(28, 163, 10, 2);
    g.fillStyle = '#2a2a36'; g.fillRect(226, 128, 2, 45); vsGlow(g, 227, 128, 16, '#ffd890', 0.6); g.fillStyle = '#fff0c0'; g.fillRect(224, 126, 7, 3);
    vsVignette(g, 0.45);
  },
  // Divide Peak: the roof of the Reach, a ring of old stones on the summit above a sea of cloud
  dividepeak(g, r) {
    vsSky(g, [[0, '#120e2a'], [0.5, '#4a3a78'], [1, '#e89a9a']], 0, H);
    vsStars(g, r, 120, 90, 0.9);
    // the high, thin glow of the dawn behind
    vsGlow(g, 128, 150, 150, '#ffb8a0', 0.35);
    vsPeaks(g, 41, 132, 40, 0.8, '#4a4a7a', { shadow: '#3a3a68', snow: '#e8d4ec', snowShade: '#a898c8', line: 112 });
    // the peak itself, its snowfield lit pink on one face
    g.fillStyle = '#3a3a62'; g.beginPath(); g.moveTo(40, 150); g.lineTo(118, 52); g.lineTo(138, 50); g.lineTo(222, 150); g.fill();
    g.fillStyle = '#f4dce8'; g.beginPath(); g.moveTo(118, 52); g.lineTo(138, 50); g.lineTo(150, 66); g.lineTo(142, 64); g.lineTo(134, 76); g.lineTo(126, 66); g.lineTo(110, 74); g.lineTo(100, 70); g.fill();
    g.fillStyle = '#b8b0d8'; g.beginPath(); g.moveTo(138, 50); g.lineTo(150, 66); g.lineTo(170, 90); g.lineTo(160, 88); g.lineTo(150, 100); g.lineTo(146, 82); g.fill();
    for (let i = 0; i < 20; i++) { g.strokeStyle = vsRgba('#f0e0f0', 0.5); g.lineWidth = 0.6; const x = 90 + r() * 80, y = 70 + r() * 50; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (x < 128 ? -6 : 6), y + 10); g.stroke(); }
    // the ring of standing stones on the summit, faintly humming
    vsGlow(g, 128, 46, 30, '#c8b0ff', 0.45);
    for (const [x, h] of [[117, 8], [122, 10], [128, 11], [134, 10], [139, 8], [125, 6], [131, 6]]) { g.fillStyle = '#1e1a30'; g.fillRect(x - 1.4, 51 - h, 2.8, h); g.fillStyle = '#e8e0ff'; g.fillRect(x - 1.4, 51 - h, 2.8, 0.8); }
    // the sea of cloud below, peaks poking through
    g.fillStyle = vsGrad(g, 0, 140, 0, H, [[0, '#d8bcd8'], [1, '#9888b8']]); g.fillRect(0, 146, W, H - 146);
    for (let k = 0; k < 16; k++) vsCloud(g, k * 17 - 6 + r() * 8, 148 + r() * 8, 0.9 + r() * 0.6, '#c8a8c8', '#ffe0ec', r);
    for (let k = 0; k < 10; k++) vsCloud(g, k * 28 - 8 + r() * 10, 172 + r() * 10, 1.3 + r() * 0.5, '#b098c0', '#f0dce8', r);
    // wind-bent snow gums on the rocks in front
    g.fillStyle = '#2a2640'; g.beginPath(); g.moveTo(-2, H); g.lineTo(-2, 150); g.quadraticCurveTo(30, 144, 60, 170); g.lineTo(70, H); g.fill();
    g.fillStyle = '#eee8ff'; g.beginPath(); g.moveTo(-2, 152); g.quadraticCurveTo(30, 146, 58, 168); g.lineTo(54, 168); g.quadraticCurveTo(28, 152, -2, 156); g.fill();
    vsGum(g, 20, 170, 60, { trunk: '#c8c0d0', streak: '#a87a5a', leaf: '#2a3a48', hi: '#4a5a6a', snow: '#f4f0ff', lean: 0.25, w: 3.5 }, r);
    vsVignette(g, 0.45);
  },
  // the Red Centre: the great red rock at sunset over the spinifex
  redcentre(g, r) {
    vsSky(g, [[0, '#24204a'], [0.45, '#7a4a8a'], [0.8, '#e87a6a'], [1, '#ffc080']], 0, 124);
    vsSun(g, 30, 118, 8, '#fff0c0', '#ff9a50', 110);
    vsStars(g, r, 30, 30, 0.5);
    // the domes far off on the left
    g.fillStyle = '#8a4a6a'; for (const [x, rad] of [[30, 8], [42, 11], [56, 7], [66, 9]]) { g.beginPath(); g.ellipse(x, 124, rad, rad * 1.1, 0, Math.PI, 0); g.fill(); }
    // the monolith: lit warm on the sunward end, steep gullies, deep violet shade on the far side
    const rockPath = () => { g.beginPath(); g.moveTo(96, 126); g.lineTo(106, 92); g.quadraticCurveTo(112, 80, 150, 78); g.quadraticCurveTo(204, 78, 218, 88); g.quadraticCurveTo(228, 100, 240, 126); g.closePath(); };
    rockPath(); g.fillStyle = vsGrad(g, 96, 0, 240, 0, [[0, '#f08a4a'], [0.5, '#c8502e'], [1, '#6a2a3a']]); g.fill();
    g.save(); rockPath(); g.clip();
    for (let k = 0; k < 18; k++) { const x = 108 + k * 7 + r() * 3; g.strokeStyle = vsRgba('#5a1a22', 0.45); g.lineWidth = 1 + r(); g.beginPath(); g.moveTo(x, 78); g.quadraticCurveTo(x + 3, 100, x + (x - 168) * 0.12, 128); g.stroke(); }
    g.fillStyle = vsRgba('#ffd0a0', 0.35); g.fillRect(96, 78, 200, 3);
    g.restore();
    // the plain: red sand, spinifex, desert oaks
    g.fillStyle = vsGrad(g, 0, 124, 0, H, [[0, '#c8603a'], [1, '#8a3420']]); g.fillRect(0, 124, W, H - 124);
    vsHaze(g, 126, 6, '#ffb080', 0.5);
    g.fillStyle = '#e8a06a'; g.beginPath(); g.moveTo(124, 126); g.lineTo(132, 126); g.lineTo(176, H); g.lineTo(110, H); g.fill();
    vsGrain(g, r, 800, 128, H, ['#a8482a', '#e8905a', '#7a2a1a'], 0.55);
    for (let i = 0; i < 60; i++) { const y = 130 + Math.pow(r(), 0.7) * 62, x = r() * W; if (Math.abs(x - 140 - (y - 126) * 0.3) < 22 * (y - 120) / 70) continue; vsTuft(g, x, y, 1.5 + (y - 126) * 0.07, '#a8a04a', '#e8d880'); }
    const oak = (x, y, h) => { g.strokeStyle = '#2a1a1a'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - h); g.stroke(); g.fillStyle = '#3a3a2a'; for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(x + (r() - 0.5) * 5, y - h * (0.5 + k * 0.12), 2.4, 3.4, 0, 0, 7); g.fill(); } };
    oak(70, 150, 26); oak(84, 140, 16); oak(214, 160, 32); oak(236, 146, 20);
    vsVignette(g, 0.38);
  },
  // Ancient Gorge: looking down the red gorge, rock art on the shaded wall, a waterhole below
  gorge(g, r) {
    vsSky(g, [[0, '#4a8ad8'], [1, '#c8e0f0']], 0, 80);
    g.fillStyle = vsGrad(g, 0, 80, 0, 140, [[0, '#c88a6a'], [1, '#6a3a30']]); g.fillRect(0, 80, W, 60);
    vsSun(g, 150, 10, 5, '#fffbe8', '#fff0c0', 40);
    // the far end of the gorge, hazy
    g.fillStyle = '#c87a5a'; g.beginPath(); g.moveTo(96, 80); g.lineTo(112, 60); g.lineTo(150, 58); g.lineTo(166, 80); g.fill();
    vsHaze(g, 80, 10, '#f0c8a8', 0.6);
    // the two great walls, sunlit on top and in shade below
    const wall = (pts, lit, shadeC) => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) g.lineTo(p[0], p[1]); g.closePath(); g.fillStyle = vsGrad(g, 0, 0, 0, H, [[0, lit], [0.45, shadeC], [1, shade(shadeC, -0.3)]]); g.fill(); };
    wall([[-2, -2], [70, -2], [92, 30], [104, 82], [112, 120], [-2, 160]], '#e8864a', '#7a3a3a');
    wall([[258, -2], [190, -2], [172, 34], [160, 84], [150, 120], [258, 170]], '#f09a5a', '#8a4440');
    for (let k = 0; k < 14; k++) { g.strokeStyle = vsRgba('#3a1a1e', 0.35); g.lineWidth = 0.8; g.beginPath(); g.moveTo(0, 10 + k * 11); g.lineTo(100, 30 + k * 7); g.stroke(); g.beginPath(); g.moveTo(256, 14 + k * 11); g.lineTo(164, 34 + k * 7); g.stroke(); }
    for (let i = 0; i < 50; i++) { g.fillStyle = vsRgba('#2a1214', 0.4); g.fillRect(r() * 90, r() * 150, 0.8, 4 + r() * 12); g.fillRect(166 + r() * 90, r() * 160, 0.8, 4 + r() * 12); }
    // rock art on the shaded left wall: hands, dots, and the great beast walking with smaller ones
    g.globalAlpha = 0.85;
    for (const [x, y] of [[20, 98], [30, 104], [14, 112], [44, 96]]) { g.fillStyle = '#f0e6d8'; g.beginPath(); g.ellipse(x, y, 2.6, 3, 0, 0, 7); g.fill(); for (let k = 0; k < 5; k++) g.fillRect(x - 2.4 + k * 1.2, y - 6 + Math.abs(k - 2) * 0.8, 0.7, 3); }
    g.fillStyle = '#e8b070'; g.beginPath(); g.ellipse(60, 116, 14, 6, -0.1, 0, 7); g.fill(); g.beginPath(); g.ellipse(74, 112, 5, 4, 0, 0, 7); g.fill();
    g.fillRect(50, 120, 2, 7); g.fillRect(56, 121, 2, 7); g.fillRect(64, 120, 2, 7); g.fillRect(69, 119, 2, 7); g.beginPath(); g.moveTo(46, 114); g.quadraticCurveTo(38, 110, 36, 116); g.lineTo(37, 117); g.quadraticCurveTo(40, 113, 46, 116); g.fill();
    g.fillStyle = '#6a2a1e'; for (let k = 0; k < 4; k++) g.fillRect(54 + k * 4, 111, 1.2, 8);
    g.fillStyle = '#f0e6d8'; g.beginPath(); g.ellipse(86, 124, 5, 3, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(36, 128, 4, 3, 0, 0, 7); g.fill();
    for (let k = 0; k < 30; k++) { g.fillStyle = k % 2 ? '#f0e6d8' : '#e8b070'; g.beginPath(); g.arc(20 + (k % 10) * 6, 138 + Math.floor(k / 10) * 4, 0.9, 0, 7); g.fill(); }
    g.globalAlpha = 1;
    // a ghost gum clinging to a ledge on the right
    g.fillStyle = '#6a3a34'; g.fillRect(186, 66, 30, 3);
    vsGum(g, 200, 67, 30, { trunk: '#f4f0ea', leaf: '#5a8a4a', hi: '#8ab86a', lean: -0.2, w: 2 }, r);
    // the waterhole at the floor, holding the sky
    g.fillStyle = '#4a2a26'; g.beginPath(); g.moveTo(-2, H); g.lineTo(-2, 150); g.lineTo(100, 128); g.lineTo(160, 128); g.lineTo(258, 160); g.lineTo(258, H); g.fill();
    g.fillStyle = vsGrad(g, 0, 134, 0, 180, [[0, '#9ac8e0'], [1, '#2a5a6a']]); g.beginPath(); g.ellipse(132, 156, 70, 22, 0, 0, 7); g.fill();
    g.fillStyle = 'rgba(240,140,90,0.35)'; g.beginPath(); g.ellipse(104, 152, 22, 5, 0, 0, 7); g.fill();
    for (let k = 0; k < 14; k++) { g.fillStyle = 'rgba(255,255,255,0.4)'; g.fillRect(84 + r() * 90, 142 + r() * 26, 4 + r() * 8, 0.6); }
    vsGrain(g, r, 300, 170, H, ['#2a1614', '#7a4a3a'], 0.5);
    vsVignette(g, 0.4);
  },
  // the Snowy Mountains: bright alpine day, ranges of snow, snow gums in front
  snowy(g, r) {
    vsSky(g, [[0, '#2a64c0'], [0.7, '#8ec0ee'], [1, '#d8ecfa']], 0, 110);
    vsSun(g, 46, 24, 6, '#ffffff', '#ffffe8', 60);
    for (const [x, y, s] of [[150, 24, 1], [220, 40, 0.7]]) vsCloud(g, x, y, s, '#c8d8ec', '#ffffff', r);
    vsPeaks(g, 51, 86, 52, 0.85, '#6a7cb0', { shadow: '#56689c', snow: '#f4f8ff', snowShade: '#c0d0ec', line: 70, mist: '#e0ecfa' });
    vsPeaks(g, 53, 114, 30, 1.0, '#4a5c88', { shadow: '#3e4e7a', snow: '#f8faff', snowShade: '#c8d6f0', line: 98 });
    // rolling snowfields with blue shadows, an alpine hut
    g.fillStyle = vsGrad(g, 0, 116, 0, H, [[0, '#f4f8ff'], [1, '#c8d8ee']]); g.beginPath(); g.moveTo(-2, H); g.lineTo(-2, 124); g.quadraticCurveTo(80, 108, 150, 122); g.quadraticCurveTo(210, 132, 258, 118); g.lineTo(258, H); g.fill();
    g.fillStyle = 'rgba(120,150,210,0.3)'; g.beginPath(); g.moveTo(150, 122); g.quadraticCurveTo(210, 132, 258, 118); g.lineTo(258, 140); g.quadraticCurveTo(200, 142, 150, 122); g.fill();
    vsHouse(g, 170, 128, 14, 7, '#8a5a3a', '#c83a2a', { snow: '#ffffff', roofH: 6, win: '#3a2a20' });
    g.fillStyle = '#5a6a5a'; for (let k = 0; k < 14; k++) { g.beginPath(); g.ellipse(40 + k * 6 + r() * 4, 120 + r() * 3, 1.4, 3, 0, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(130,160,220,0.45)'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(120, H); g.quadraticCurveTo(140, 160, 172, 130); g.stroke();
    for (const [x, h, l] of [[22, 120, 0.15], [234, 110, -0.18], [70, 50, 0.1]]) vsGum(g, x, 196, h, { trunk: '#e8e0d8', streak: '#d8904a', leaf: '#4a6a50', hi: '#6a8a62', snow: '#ffffff', lean: l, w: h * 0.07 }, r);
    vsGrain(g, r, 200, 140, H, ['#ffffff', '#b8c8e8'], 0.5);
    vsVignette(g, 0.22);
  },
  // Ranger's Summit: the Council hall at sunrise above the clouds, its banners out
  summit(g, r) {
    vsSky(g, [[0, '#3a5aa8'], [0.5, '#e8a8a0'], [1, '#ffe0a0']], 0, 140);
    vsSun(g, 128, 100, 12, '#fffbe0', '#ffd890', 140);
    g.save(); g.globalCompositeOperation = 'screen'; for (let k = 0; k < 12; k++) { const a = -Math.PI / 2 + (k - 5.5) * 0.18; g.fillStyle = 'rgba(255,240,200,0.08)'; g.beginPath(); g.moveTo(128, 100); g.lineTo(128 + Math.cos(a - 0.04) * 260, 100 + Math.sin(a - 0.04) * 260); g.lineTo(128 + Math.cos(a + 0.04) * 260, 100 + Math.sin(a + 0.04) * 260); g.fill(); } g.restore();
    for (let k = 0; k < 14; k++) vsCloud(g, k * 20 - 6 + r() * 8, 126 + r() * 14, 1 + r() * 0.6, '#e0b0a8', '#fff0e0', r);
    vsPeaks(g, 61, 132, 30, 0.8, '#7a7aa8', { shadow: '#64649a', snow: '#fbeef2', snowShade: '#c8b8d8', line: 116 });
    // the summit plateau and its hall: steps, columns, a pediment with the ranger leaf
    g.fillStyle = vsGrad(g, 0, 128, 0, H, [[0, '#d8d0d8'], [1, '#8a8098']]); g.beginPath(); g.moveTo(-2, H); g.lineTo(-2, 146); g.quadraticCurveTo(128, 126, 258, 146); g.lineTo(258, H); g.fill();
    const hx = 78, hy = 138, hw = 100;
    g.fillStyle = '#c8bca8'; for (let k = 0; k < 4; k++) g.fillRect(hx - 8 + k * 2, hy - k * 2, hw + 16 - k * 4, 2);
    g.fillStyle = '#e8e0d0'; g.fillRect(hx, hy - 38, hw, 30);
    for (let k = 0; k < 8; k++) { const cx = hx + 6 + k * 12.5; g.fillStyle = '#f8f4ea'; g.fillRect(cx, hy - 36, 4, 28); g.fillStyle = '#c8bca8'; g.fillRect(cx + 2.6, hy - 36, 1.4, 28); }
    g.fillStyle = '#d8ccb8'; g.fillRect(hx - 4, hy - 42, hw + 8, 5);
    g.fillStyle = '#f0e8d8'; g.beginPath(); g.moveTo(hx - 6, hy - 42); g.lineTo(hx + hw / 2, hy - 60); g.lineTo(hx + hw + 6, hy - 42); g.fill(); g.fillStyle = '#c8bca8'; g.beginPath(); g.moveTo(hx + hw / 2, hy - 60); g.lineTo(hx + hw + 6, hy - 42); g.lineTo(hx + hw / 2, hy - 42); g.fill();
    g.fillStyle = '#4a8a3a'; g.beginPath(); g.ellipse(hx + hw / 2, hy - 48, 3, 5, 0.5, 0, 7); g.fill(); g.fillStyle = '#e8c048'; g.fillRect(hx + hw / 2 - 0.4, hy - 52, 0.8, 8);
    g.fillStyle = 'rgba(80,60,60,0.25)'; g.fillRect(hx, hy - 8, hw, 2);
    for (const [x, c] of [[hx - 16, '#2a6a3a'], [hx + hw + 14, '#8a2a2a']]) { g.fillStyle = '#5a5050'; g.fillRect(x, hy - 56, 1, 52); g.fillStyle = c; g.beginPath(); g.moveTo(x + 1, hy - 56); g.quadraticCurveTo(x + 8, hy - 58, x + 15, hy - 55); g.lineTo(x + 14, hy - 48); g.quadraticCurveTo(x + 8, hy - 50, x + 1, hy - 48); g.fill(); g.fillStyle = '#e8c048'; g.beginPath(); g.arc(x + 8, hy - 52, 1.4, 0, 7); g.fill(); }
    g.fillStyle = '#b8a890'; g.fillRect(hx + hw / 2 - 8, hy, 16, 42);
    vsGrain(g, r, 300, 144, H, ['#ffffff', '#9a90a8'], 0.4);
    vsVignette(g, 0.3);
  }
};
// where each view shows, and its title card
const CUT_PLACES = {
  coral: { maps: ['coral'], title: 'Coral Cove', sub: 'HOME OF THE TIDE LODGE' },
  opal: { maps: ['opal'], title: 'Opal Ridge', sub: 'A MINING TOWN ON THE RED RIDGE' },
  jacaranda: { maps: ['jacaranda'], title: 'Jacaranda City', sub: 'THE BIGGEST CITY IN THE REACH' },
  thunder: { maps: ['thunder'], title: 'Thunderhead', sub: 'WHERE THE MONSOON STORMS ARE BORN' },
  fernvale: { maps: ['fernvale'], title: 'Fernvale', sub: 'LIFE UNDER THE CANOPY' },
  elderwood: { maps: ['elderwood'], title: 'Elderwood', sub: 'A HIDDEN TOWN IN THE SNOW GUMS' },
  mangrove: { maps: ['mangrove'], title: 'Mangrove Hollow', sub: 'WHERE THE RIVER MEETS THE SEA' },
  cinder: { maps: ['cinder'], title: 'Cinder Plains', sub: 'FORGED IN FIRE' },
  ashenheart: { maps: ['ashenheart'], title: 'Ashen Heart', sub: 'THE CRATER OF THE BURN' },
  gannet: { maps: ['gannet'], title: 'Gannet Point', sub: 'THE LIGHT AT THE EDGE OF THE SEA' },
  harbour: { maps: ['harbour'], title: 'Harbour Heights', sub: 'THE BUSIEST PORT IN THE REACH' },
  dividepeak: { maps: ['dividepeak'], title: 'Divide Peak', sub: 'THE ROOF OF THE SOUTHERN REACH' },
  redcentre: { maps: ['route10'], title: 'The Red Centre', sub: 'RED CENTRE TRACK' },
  gorge: { maps: ['gorge'], title: 'Ancient Gorge', sub: 'WHERE THE OLD ROCK ART WATCHES' },
  snowy: { maps: ['route12', 'summittrack'], title: 'Snowy Mountains', sub: 'THE ALPINE HIGH COUNTRY' },
  summit: { maps: ['summit'], title: 'Ranger\'s Summit', sub: 'HOME OF THE RANGER COUNCIL' }
};
const VISTA_OF_MAP = {};
for (const k in CUT_PLACES) for (const m of CUT_PLACES[k].maps) VISTA_OF_MAP[m] = k;
const _vistaCache = {};
function vistaImage(key) {
  if (_vistaCache[key]) return _vistaCache[key];
  const c = mkCanvas(W * VISTA_HD, H * VISTA_HD), g = c.getContext('2d');
  g.scale(VISTA_HD, VISTA_HD); g.imageSmoothingEnabled = true;
  VISTA_PAINT[key](g, rng(key.length * 7919 + key.charCodeAt(0) * 31));
  c._hd = VISTA_HD;
  return _vistaCache[key] = c;
}
// a little life over the still painting: drifting snow, petals, embers, rain, sparkles
const VISTA_FX = {
  jacaranda: (t, r) => { ctx.fillStyle = '#c8a0f0'; for (let i = 0; i < 26; i++) { const x = (i * 97 + t * (0.3 + (i % 5) * 0.08)) % (W + 20) - 10, y = (i * 53 + t * (0.4 + (i % 3) * 0.1)) % (H + 10) - 5; ctx.fillRect(x + Math.sin(t / 20 + i) * 3, y, 1.5, 1); } },
  elderwood: (t) => { ctx.fillStyle = '#f4f6ff'; for (let i = 0; i < 50; i++) { const x = (i * 71 + Math.sin(t / 40 + i) * 6 + t * 0.1) % W, y = (i * 37 + t * (0.25 + (i % 4) * 0.08)) % H; ctx.globalAlpha = 0.5 + (i % 3) * 0.2; ctx.fillRect(x, y, i % 5 ? 1 : 1.5, i % 5 ? 1 : 1.5); } ctx.globalAlpha = 1; },
  cinder: (t) => { for (let i = 0; i < 30; i++) { const x = (i * 83 + Math.sin(t / 30 + i) * 8) % W, y = H - ((i * 41 + t * (0.3 + (i % 4) * 0.12)) % (H + 20)); ctx.globalAlpha = 0.5 + (i % 3) * 0.2; ctx.fillStyle = i % 3 ? '#ff8a3a' : '#ffd070'; ctx.fillRect(x, y, 1, 1); } ctx.globalAlpha = 1; },
  thunder: (t) => { ctx.fillStyle = 'rgba(190,210,230,0.45)'; for (let i = 0; i < 60; i++) { const x = (i * 61 + t * 1.2) % W, y = (i * 29 + t * 5) % H; ctx.fillRect(x, y, 0.6, 5); } const f = t % 170; if (f < 6 && f !== 2) { ctx.fillStyle = `rgba(230,240,255,${0.35 - f * 0.05})`; ctx.fillRect(0, 0, W, H); } },
  coral: (t) => { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 0.7; for (let i = 0; i < 3; i++) { const x = ((t * 0.3 + i * 90) % (W + 40)) - 20, y = 40 + i * 12 + Math.sin(t / 25 + i) * 4, w = 3 + Math.sin(t / 6 + i) * 1.5; ctx.beginPath(); ctx.moveTo(x - 4, y - w * 0.5); ctx.quadraticCurveTo(x - 1.5, y - w, x, y); ctx.quadraticCurveTo(x + 1.5, y - w, x + 4, y - w * 0.5); ctx.stroke(); } },
  gannet: (t) => { const a = (Math.sin(t / 50) * 0.5 + 0.5); ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = `rgba(255,244,190,${0.12 + 0.1 * a})`; ctx.beginPath(); ctx.moveTo(222, 40); ctx.lineTo(222 - 120 - a * 60, 22 + a * 18); ctx.lineTo(222 - 120 - a * 60, 50 + a * 18); ctx.fill(); ctx.restore(); },
  snowy: (t) => { ctx.fillStyle = '#ffffff'; for (let i = 0; i < 24; i++) { const x = (i * 71 + t * 0.4) % W, y = (i * 37 + t * 0.3) % H; ctx.globalAlpha = 0.6; ctx.fillRect(x, y, 1, 1); } ctx.globalAlpha = 1; },
  dividepeak: (t) => { ctx.fillStyle = '#ffffff'; for (let i = 0; i < 40; i++) { const x = W - ((i * 53 + t * (1.4 + (i % 4) * 0.3)) % (W + 20)), y = (i * 31 + Math.sin(t / 20 + i) * 4) % H; ctx.globalAlpha = 0.4 + (i % 3) * 0.15; ctx.fillRect(x, y, 2, 0.7); } ctx.globalAlpha = 1; },
  ashenheart: (t) => { for (let i = 0; i < 24; i++) { const x = 128 + Math.sin(i * 2.3 + t / 30) * (20 + (i % 6) * 14), y = 140 - ((i * 23 + t * (0.35 + (i % 3) * 0.1)) % 150); ctx.globalAlpha = 0.5 + (i % 3) * 0.2; ctx.fillStyle = i % 3 ? '#ff9a3a' : '#ffe080'; ctx.fillRect(x, y, 1, 1); } ctx.globalAlpha = 1; },
  opal: (t) => { for (let i = 0; i < 6; i++) { const k = (Math.floor(t / 14) + i * 7) % 26, x = 20 + (k * 37) % 220, y = 94 + (k * 13) % 26, a = Math.sin((t % 14) / 14 * Math.PI); ctx.globalAlpha = a * 0.9; ctx.fillStyle = ['#7af0e0', '#ff9ac0', '#b0ff90'][i % 3]; ctx.fillRect(x - 1, y, 3, 0.6); ctx.fillRect(x, y - 1, 0.6, 3); } ctx.globalAlpha = 1; },
  harbour: (t) => { for (let i = 0; i < 14; i++) { const on = Math.sin(t / 18 + i * 1.7) > 0.6; if (!on) continue; ctx.fillStyle = '#fff0c0'; ctx.globalAlpha = 0.8; ctx.fillRect(80 + (i * 37) % 170, 70 + (i * 19) % 40, 1, 1); } ctx.globalAlpha = 1; },
  fernvale: (t) => { for (let i = 0; i < 20; i++) { const x = 60 + (i * 41) % 170 + Math.sin(t / 40 + i) * 6, y = (i * 29 + t * 0.15) % H; ctx.globalAlpha = 0.4 + 0.3 * Math.sin(t / 15 + i); ctx.fillStyle = '#fffad0'; ctx.fillRect(x, y, 0.8, 0.8); } ctx.globalAlpha = 1; }
};

/* --- the reveal itself ------------------------------------------------------------------- */
class VistaUI {
  constructor(key, fromBlack) { this.key = key; this.P = CUT_PLACES[key]; this.img = vistaImage(key); this.t = 0; this.a = fromBlack ? 1 : 0; this.phase = fromBlack ? 'hold' : 'in'; this.hold = 0; }
  update() {
    this.t++;
    if (this.phase === 'in') { this.a = Math.min(1, this.a + 1 / 24); if (this.a >= 1) this.phase = 'hold'; }
    else if (this.phase === 'hold') { this.hold++; if (this.hold >= 150 || (this.t > 24 && inp.ok())) { if (inp.ok()) sfx('blip'); this.phase = 'out'; } }
    else { this.a = Math.max(0, this.a - 1 / 24); if (this.a <= 0) closeUI(this); }
  }
  draw() {
    const a = cutEase(this.a), t = this.t;
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha = a;
    ctx.drawImage(this.img, 0, 0, W, H);
    const fx = VISTA_FX[this.key]; if (fx) { fx(Game.frame); ctx.globalAlpha = a; }
    // the title card: a dark band rising along the bottom, a gold rule, the name sliding up into place
    const k = cutEase(clamp((t - 10) / 30, 0, 1)), kt = cutEase(clamp((t - 22) / 26, 0, 1));
    ctx.globalAlpha = a * k;
    if (!this._band) { this._band = ctx.createLinearGradient(0, 132, 0, H); this._band.addColorStop(0, 'rgba(10,8,22,0)'); this._band.addColorStop(0.45, 'rgba(10,8,22,0.62)'); this._band.addColorStop(1, 'rgba(10,8,22,0.82)'); }
    ctx.fillStyle = this._band; ctx.fillRect(0, 132, W, H - 132);
    const wTitle = textW(this.P.title, '16px ' + FONT_FAMILY), x0 = wTitle > 226 ? Math.max(4, Math.floor((W - wTitle) / 2)) : 14;
    ctx.fillStyle = '#e8c048'; ctx.fillRect(x0, 162, Math.round((Math.max(wTitle, textW(this.P.sub, FONT_SM)) + 10) * k), 1);
    ctx.globalAlpha = a * kt;
    drawText(this.P.sub, x0, 168, '#e8c048', '#1a1420', FONT_SM);
    drawText(this.P.title, x0, 142 + Math.round((1 - kt) * 4), '#fff8ec', '#1a1420', '16px ' + FONT_FAMILY);
    ctx.restore();
  }
}
const VISTA = { pending: null, warp: false };
const vistaOn = () => cutOn();
function vistaKey(id) { const k = VISTA_OF_MAP[id]; return k && G && G.flags && !G.flags['vista_' + k] ? k : null; }
async function vistaShow(fromBlack, n) {
  const key = VISTA.pending; VISTA.pending = null;
  if (!key) return;
  G.flags['vista_' + key] = true;
  World.bannerT = 0;   // the title card names the place already
  const ui = new VistaUI(key, fromBlack), done = openUI(ui);
  if (fromBlack) await _vistaFadeIn(Math.max(n || 0, 18));
  await done;
  delete _vistaCache[key];   // each view shows once per save, so don't hold on to it
}
let _vistaFadeIn = null;
{
  const _load = World.load;
  World.load = function (id, x, y, dir) {
    // a town this save has already been to (flight.js keeps the list, older saves included) counts as seen
    const town = typeof FLY_TOWN_OF !== 'undefined' && FLY_TOWN_OF[id], been = !!(town && G && G.visited && G.visited[town]);
    const r = _load.call(this, id, x, y, dir);
    VISTA.pending = null;
    if (vistaOn()) {
      const k = vistaKey(id);
      // so does a place a saved game loads straight into (from the title screen)
      if (k && (been || (Game.scene !== World && Game.scene !== null && !(Game.scene instanceof Battle)))) G.flags['vista_' + k] = true;
      else if (k) VISTA.pending = k;
    }
    return r;
  };
  // a warp: the view comes up out of the black, then fades to the map before any arrival script
  const _warp = warpTo;
  warpTo = async function (...a) { VISTA.warp = true; try { return await _warp.apply(this, a); } finally { VISTA.warp = false; } };
  _vistaFadeIn = fadeIn;
  fadeIn = function (n) {
    if (VISTA.warp && VISTA.pending && Game.fadeA >= 1 && Game.scene === World) { VISTA.warp = false; return vistaShow(true, n); }
    return _vistaFadeIn(n);
  };
}
// anything else that brings you somewhere (flying, a script) shows it once things are quiet
function vistaTick() {
  if (!VISTA.pending) return;
  if (!vistaOn() || !G) { VISTA.pending = null; return; }
  if (VISTA.warp || Game.scene !== World || UIs.length || Game.lock || Tasks.length || Game.fadeA > 0 || (World.player && World.player.moving)) return;
  runScript(() => vistaShow(false));
}
