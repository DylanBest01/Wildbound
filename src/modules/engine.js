'use strict';
/* =========================================================
   WILDBOUND — engine.js
   Canvas, input, main loop, tasks/tweens, text, UI stack,
   dialogue + menus, fades and the chiptune sound engine.
   ========================================================= */
const W = 256, H = 192, S = 3, TS = 16;
const cv = document.getElementById('game');
cv.width = W * S; cv.height = H * S;
const ctx = cv.getContext('2d');
const FONT_FAMILY = '"Press Start 2P", "Lucida Console", "Courier New", monospace';
const FONT = '8px ' + FONT_FAMILY;
const FONT_SM = '6px ' + FONT_FAMILY;
let G = null; // the save-game state, created in main.js
/* Options, kept per device like running: text speed (normal, fast or instant), battle speed (normal or
   fast: halves the length of battle animations and of the messages that move on by themselves) and
   autosave (on: the game saves whenever you arrive somewhere new or a battle ends, once you're free to walk) */
const OPTS = Object.assign({ text: 'normal', battle: 'normal', autosave: true, gfx: 'modern' },
  (() => { try { return JSON.parse(localStorage.getItem('wildbound.opts')) || {}; } catch (_) { return {}; } })());
function saveOpts() { try { localStorage.setItem('wildbound.opts', JSON.stringify(OPTS)); } catch (_) {} }
const isTouch = () => document.body.classList.contains('touch');
// a game screen shouldn't zoom: this also stops phones zooming in on the save-code box
{ const vp = document.querySelector('meta[name=viewport]'); if (vp && !/maximum-scale/.test(vp.content)) vp.content += ',maximum-scale=1'; }

function resetCtx() {
  ctx.setTransform(S, 0, 0, S, 0, 0);
  ctx.imageSmoothingEnabled = false;
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  ctx.font = FONT;
  ctx.textBaseline = 'top';
  ctx.textAlign = 'left';
}
resetCtx();

const rnd = n => Math.floor(Math.random() * n);
const chance = p => Math.random() < p;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = t => 1 - (1 - t) * (1 - t);
const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const OPP = { up: 'down', down: 'up', left: 'right', right: 'left' };

/* ---------------- UI palette ---------------- */
const C = {
  ink: '#2e2622', soft: '#8a7a6c', paper: '#fbf6ea', edge: '#2e2622',
  trim: '#d9973a', trim2: '#a8692a', sel: '#d9573a', shadow: '#e2d6c0',
  hpG: '#4cc062', hpY: '#e8c030', hpR: '#e0483a', white: '#ffffff', black: '#000000'
};

/* ---------------- Input ---------------- */
const KEYMAP = {
  ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left',
  ArrowRight: 'right', KeyD: 'right', KeyZ: 'a', Space: 'a', Enter: 'a', NumpadEnter: 'a', KeyJ: 'a',
  KeyX: 'b', Backspace: 'b', KeyK: 'b', Escape: 'menu', KeyC: 'menu', Tab: 'menu',
  ShiftLeft: 'run', ShiftRight: 'run', KeyM: 'mute'
};
const DIRKEYS = ['up', 'down', 'left', 'right'];
const inp = {
  held: {}, pr: {}, hc: {}, dirs: [], typed: [], textMode: false,
  // running is a toggle (Shift, or the RUN button on touch screens) and it's remembered between visits;
  // holding B swaps it for as long as it's held, so you can still hold B to run (or to walk while running is on)
  runOn: (() => { try { return localStorage.getItem('wildbound.run') === '1'; } catch (_) { return false; } })(),
  toggleRun() {
    this.runOn = !this.runOn;
    try { localStorage.setItem('wildbound.run', this.runOn ? '1' : '0'); } catch (_) {}
    Game.toast = { text: this.runOn ? 'RUN: ON' : 'RUN: OFF', t: 70 };
    syncRunButton();
  },
  press(k) {
    if (k === 'mute') { Sound.toggleMute(); return; }
    if (k === 'run') { this.toggleRun(); return; }
    if (this.held[k]) return;
    this.held[k] = true; this.pr[k] = true; this.hc[k] = 0;
    if (DIRKEYS.includes(k)) { this.dirs = this.dirs.filter(d => d !== k); this.dirs.push(k); }
  },
  release(k) {
    this.held[k] = false;
    if (DIRKEYS.includes(k)) this.dirs = this.dirs.filter(d => d !== k);
  },
  down(k) { return !!this.held[k]; },
  pressed(k) { return !!this.pr[k]; },
  ok() { return !!this.pr.a; },
  back() { return !!(this.pr.b || this.pr.menu); },
  rep(k) { if (this.pr[k]) return true; const c = this.hc[k] || 0; return !!this.held[k] && c > 16 && c % 5 === 0; },
  dir() { return this.dirs.length ? this.dirs[this.dirs.length - 1] : null; },
  endFrame() { this.pr = {}; for (const k in this.held) if (this.held[k]) this.hc[k] = (this.hc[k] || 0) + 1; },
  clear() { for (const k in this.held) this.held[k] = false; this.dirs = []; this.pr = {}; }
};
const typingInPage = e => !!(e.target && /^(INPUT|TEXTAREA)$/.test(e.target.tagName));
window.addEventListener('keydown', e => {
  if (typingInPage(e)) return;
  Sound.unlock();
  if (inp.textMode) {
    if (e.key === 'Enter') { inp.typed.push('\n'); e.preventDefault(); return; }
    if (e.key === 'Backspace') { inp.typed.push('\b'); e.preventDefault(); return; }
    if (e.key.length === 1 && /[A-Za-z0-9 \-'.!]/.test(e.key)) { inp.typed.push(e.key); e.preventDefault(); return; }
  }
  const k = KEYMAP[e.code];
  if (k === 'run' && inp.textMode) return; // Shift is for capital letters while typing a name
  if (k) { e.preventDefault(); if (!e.repeat) inp.press(k); }
});
// the touch RUN button stays lit while running is switched on
function syncRunButton() { const b = document.getElementById('runBtn'); if (b) b.classList.toggle('lit', inp.runOn); }
window.addEventListener('keyup', e => { if (typingInPage(e)) return; const k = KEYMAP[e.code]; if (k && k !== 'mute') inp.release(k); });
window.addEventListener('blur', () => inp.clear());

function setupTouch() {
  const body = document.body;
  const isTouch = (window.matchMedia && matchMedia('(pointer: coarse)').matches) || ('ontouchstart' in window);
  if (isTouch) body.classList.add('touch');
  window.addEventListener('pointerdown', e => { if (e.pointerType === 'touch' && !body.classList.contains('touch')) { body.classList.add('touch'); fitScreen(); } }, { capture: true });
  // Fast taps on the game must never scroll or zoom the page (phones, iPhones especially, can ignore
  // the CSS), so stop the browser's own touch gestures (double-tap zoom, drag-scroll, pinch) on the
  // game itself. The game reads pointer events, which still fire. Anything outside #app, such as the
  // save-code panel with its text box and buttons, keeps normal touch behaviour.
  const inGame = e => !!(e.target && e.target.closest && e.target.closest('#app'));
  const stop = e => { if (e.cancelable && inGame(e)) e.preventDefault(); };
  for (const t of ['touchstart', 'touchmove', 'touchend', 'dblclick']) document.addEventListener(t, stop, { passive: false });
  for (const t of ['gesturestart', 'gesturechange', 'gestureend']) document.addEventListener(t, e => { if (e.cancelable) e.preventDefault(); }, { passive: false });
  // and if the page ever does get scrolled, put it straight back (but not while a text box is in use,
  // where the phone moves the page to keep the box above its keyboard)
  const unscroll = () => {
    const a = document.activeElement; if (a && /^(INPUT|TEXTAREA)$/.test(a.tagName)) return;
    if (window.scrollX || window.scrollY) window.scrollTo(0, 0);
    const se = document.scrollingElement; if (se && (se.scrollTop || se.scrollLeft)) { se.scrollTop = 0; se.scrollLeft = 0; }
  };
  window.addEventListener('scroll', unscroll, { passive: true });
  if (window.visualViewport) window.visualViewport.addEventListener('resize', unscroll);
  const dpad = document.getElementById('dpad');
  if (dpad) {
    let pid = null, cur = null;
    const setDir = d => {
      if (cur === d) return;
      if (cur) { inp.release(cur); dpad.classList.remove(cur); }
      cur = d;
      if (d) { inp.press(d); dpad.classList.add(d); }
    };
    const dirFrom = e => {
      const r = dpad.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      if (Math.hypot(dx, dy) < r.width * 0.1) return cur;
      return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
    };
    dpad.addEventListener('pointerdown', e => { e.preventDefault(); Sound.unlock(); pid = e.pointerId; try { dpad.setPointerCapture(pid); } catch (_) {} setDir(dirFrom(e)); });
    dpad.addEventListener('pointermove', e => { if (e.pointerId === pid) setDir(dirFrom(e)); });
    const end = e => { if (e.pointerId === pid) { pid = null; setDir(null); } };
    dpad.addEventListener('pointerup', end); dpad.addEventListener('pointercancel', end);
  }
  document.querySelectorAll('[data-k]').forEach(b => {
    const k = b.dataset.k;
    b.addEventListener('pointerdown', e => { e.preventDefault(); Sound.unlock(); try { b.setPointerCapture(e.pointerId); } catch (_) {} inp.press(k); b.classList.add('on'); });
    const up = () => { if (k !== 'mute') inp.release(k); b.classList.remove('on'); };
    b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up);
    b.addEventListener('contextmenu', e => e.preventDefault());
  });
  window.addEventListener('resize', fitScreen);
  window.addEventListener('orientationchange', () => setTimeout(fitScreen, 200));
  syncRunButton();
  fitScreen();
}
function fitScreen() {
  const app = document.getElementById('app'), scr = document.getElementById('screen');
  if (!app || !scr) return;
  const body = document.body;
  const touch = body.classList.contains('touch');
  const land = touch && window.innerWidth > window.innerHeight;
  body.classList.toggle('landscape', land);
  const cs = getComputedStyle(app);
  let aw = app.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - 20;
  let ah = app.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - 20;
  if (touch && !land) { const pad = document.getElementById('pad'); ah -= (pad ? pad.offsetHeight : 140) + 14; }
  else if (!touch) { const hint = document.getElementById('hint'); ah -= (hint ? hint.offsetHeight : 16) + 14; }
  if (land) aw -= 300;
  let k = Math.max(0.5, Math.min(aw / W, ah / H));
  if (k >= 2) k = Math.floor(k * 2) / 2;
  scr.style.width = Math.floor(W * k) + 'px';
  scr.style.height = Math.floor(H * k) + 'px';
}

/* ---------------- Tasks: wait / tween ---------------- */
const Tasks = [];
function wait(n) { return new Promise(res => Tasks.push({ n: Math.max(0, Math.round(n * Game.animMul)), t: 0, fn: null, res })); }
function tween(n, fn) { return new Promise(res => { fn(0); Tasks.push({ n: Math.max(1, Math.round(n * Game.animMul)), t: 0, fn, res }); }); }
function runTasks() {
  for (let i = 0; i < Tasks.length; i++) {
    const k = Tasks[i]; k.t++;
    if (k.fn) k.fn(Math.min(1, k.t / k.n));
    if (k.t >= k.n) { Tasks.splice(i--, 1); k.res(); }
  }
}

/* ---------------- Game core ---------------- */
const Game = { frame: 0, scene: null, lock: 0, fadeA: 0, fadeCol: '#000', shake: 0, overlay: null, playing: false, animMul: 1, dirty: false };
async function fadeOut(n = 12, col = '#000') { Game.fadeCol = col; const a0 = Game.fadeA; await tween(n, t => Game.fadeA = lerp(a0, 1, t)); }
async function fadeIn(n = 12) { const a0 = Game.fadeA; await tween(n, t => Game.fadeA = lerp(a0, 0, t)); }
async function runScript(fn) {
  Game.lock++;
  try { await fn(); } catch (err) { console.error(err); } finally { Game.lock = Math.max(0, Game.lock - 1); }
}

/* ---------------- UI stack ---------------- */
const UIs = [];
function openUI(ui) { return new Promise(res => { ui._res = res; ui._born = Game.frame; UIs.push(ui); }); }
function closeUI(ui, v) { removeUI(ui); resolveUI(ui, v); }
function removeUI(ui) { const i = UIs.indexOf(ui); if (i >= 0) UIs.splice(i, 1); }
function resolveUI(ui, v) { if (ui._res) { const r = ui._res; ui._res = null; r(v); } }

/* ---------------- Main loop ---------------- */
let _last = performance.now(), _acc = 0;
function update() {
  Game.frame++;
  if (Game.playing && G) G.time++;
  runTasks();
  if (Game.scene && Game.scene.update) Game.scene.update(UIs.length === 0 && Game.lock === 0);
  const top = UIs[UIs.length - 1];
  if (top && top.update && top._born !== Game.frame) top.update();
  if (Game.shake > 0) Game.shake--;
  if (Game.toast && --Game.toast.t <= 0) Game.toast = null;
  if (Game.dirty && canAutosave()) { Game.dirty = false; saveGame(); }
  inp.endFrame();
}
// a safe moment to save: out walking with nothing happening, so a save never lands half way through a scene
function canAutosave() {
  return OPTS.autosave && G && Game.playing && G.party.length > 0 && Game.lock === 0 && UIs.length === 0 && Tasks.length === 0 &&
    Game.scene === World && World.player && !World.player.moving;
}
// phones close background tabs without warning, so save when the page is hidden too
document.addEventListener('visibilitychange', () => { if (document.hidden && canAutosave()) saveGame(); });
function render() {
  resetCtx();
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  if (Game.shake > 0) ctx.translate((rnd(3) - 1) * 2, (rnd(3) - 1) * 2);
  if (Game.scene && Game.scene.draw) Game.scene.draw();
  resetCtx();
  for (const u of UIs) if (u.draw) { u.draw(); resetCtx(); }
  if (Game.overlay) { Game.overlay(); resetCtx(); }
  if (Game.fadeA > 0) { ctx.globalAlpha = clamp(Game.fadeA, 0, 1); ctx.fillStyle = Game.fadeCol; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  // a little notice in the top-right corner (running switched on or off), sliding away at the end
  if (Game.toast) {
    const s = Game.toast.text, w = textW(s, FONT_SM) + 16, off = Game.toast.t < 12 ? (12 - Game.toast.t) * 2 : 0;
    drawBox(W - w - 4, 4 - off, w, 18, { fill: '#f4e4c4' });
    drawText(s, W - w + 4, 10 - off, C.ink, null, FONT_SM);
  }
}
const STEP_MS = 1000 / 60;
function loop(t) {
  let dt = Math.min(100, t - _last); _last = t;
  // frame timestamps wobble by a millisecond or two; snap them to whole 60 Hz steps so a steady screen gets
  // exactly one update per refresh, instead of now and then two and then none (which reads as judder)
  const k = Math.round(dt / STEP_MS);
  if (k >= 1 && Math.abs(dt - k * STEP_MS) < 2) dt = k * STEP_MS;
  _acc += dt;
  let steps = 0;
  while (_acc >= STEP_MS - 0.5 && steps < 5) { update(); _acc -= STEP_MS; steps++; }
  if (steps >= 5) _acc = 0;
  // on a faster screen (90 or 120 Hz) there's nothing new to draw between updates, so don't draw it again
  if (steps) render();
  requestAnimationFrame(loop);
}

/* ---------------- Text ---------------- */
function drawText(s, x, y, col = C.ink, sh = null, font = FONT) {
  ctx.font = font;
  if (sh) { ctx.fillStyle = sh; ctx.fillText(s, x + 1, y + 1); }
  ctx.fillStyle = col; ctx.fillText(s, x, y);
}
function drawTextR(s, xr, y, col, sh, font) { ctx.font = font || FONT; drawText(s, Math.round(xr - ctx.measureText(s).width), y, col, sh, font); }
function drawTextC(s, xc, y, col, sh, font) { ctx.font = font || FONT; drawText(s, Math.round(xc - ctx.measureText(s).width / 2), y, col, sh, font); }
function textW(s, font = FONT) { ctx.font = font; return ctx.measureText(s).width; }
function wrapText(s, maxW, font = FONT) {
  const out = [];
  for (const para of String(s).split('\n')) {
    let line = '';
    for (const w of para.split(' ')) {
      const t = line ? line + ' ' + w : w;
      if (textW(t, font) > maxW && line) { out.push(line); line = w; } else line = t;
    }
    out.push(line);
  }
  return out;
}
function fmt(s) {
  return String(s).replace(/\{P\}/g, G && G.name ? G.name : 'You').replace(/\{R\}/g, G && G.rival ? G.rival : 'Jarrah');
}

/* ---------------- Boxes & cursors ---------------- */
function drawBox(x, y, w, h, o = {}) {
  const edge = o.edge || C.edge;
  ctx.fillStyle = edge;
  ctx.fillRect(x + 2, y, w - 4, h); ctx.fillRect(x, y + 2, w, h - 4); ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
  ctx.fillStyle = o.trim || C.trim;
  ctx.fillRect(x + 2, y + 1, w - 4, h - 2); ctx.fillRect(x + 1, y + 2, w - 2, h - 4);
  ctx.fillStyle = o.trim2 || C.trim2;
  ctx.fillRect(x + 2, y + h - 3, w - 4, 1); ctx.fillRect(x + w - 3, y + 2, 1, h - 4);
  ctx.fillStyle = edge; ctx.fillRect(x + 3, y + 3, w - 6, h - 6);
  ctx.fillStyle = o.fill || C.paper; ctx.fillRect(x + 4, y + 4, w - 8, h - 8);
}
function drawCursor(x, y, col = C.sel) {
  ctx.fillStyle = col;
  const ws = [1, 2, 3, 4, 3, 2, 1];
  for (let i = 0; i < 7; i++) ctx.fillRect(x, y + i, ws[i], 1);
}
function drawDownArrow(x, y, col = C.sel) {
  if ((Game.frame >> 4) & 1) y += 1;
  ctx.fillStyle = col;
  ctx.fillRect(x, y, 7, 1); ctx.fillRect(x + 1, y + 1, 5, 1); ctx.fillRect(x + 2, y + 2, 3, 1); ctx.fillRect(x + 3, y + 3, 1, 1);
}
function drawBar(x, y, w, frac, col) {
  ctx.fillStyle = '#3a302a'; ctx.fillRect(x - 1, y - 1, w + 2, 5);
  ctx.fillStyle = '#6a5c50'; ctx.fillRect(x, y, w, 3);
  const f = Math.max(0, Math.round(w * clamp(frac, 0, 1)));
  if (f > 0) { ctx.fillStyle = col; ctx.fillRect(x, y, f, 3); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(x, y, f, 1); }
}
function hpColor(fr) { return fr > 0.5 ? C.hpG : fr > 0.2 ? C.hpY : C.hpR; }

/* ---------------- Dialogue ---------------- */
class TextBox {
  constructor(text, o = {}) {
    this.o = o;
    this.x = o.x ?? 2; this.w = o.w ?? W - 4; this.h = 46; this.y = o.y ?? H - this.h - 2;
    this.lines = wrapText(fmt(text), this.w - 24);
    this.page = 0; this.chars = 0; this.t = 0; this.waitT = 0;
    if (o.instant) this.chars = 1e9;
  }
  pl() { return this.lines.slice(this.page * 2, this.page * 2 + 2); }
  last() { return (this.page + 1) * 2 >= this.lines.length; }
  update() {
    this.t++;
    const pl = this.pl(), total = pl[0].length + (pl[1] ? pl[1].length : 0);
    if (this.chars < total) {
      if (OPTS.text === 'instant' && !this.o.speed) this.chars = total;
      else this.chars += (inp.down('a') || inp.down('b')) ? 4 : (this.o.speed || (OPTS.text === 'fast' ? 3 : 1.5));
      if (inp.ok() && this.t > 3) this.chars = total;
      if (this.chars >= total) { this.chars = total; this.waitT = 0; if (this.last() && this.o.hold) resolveUI(this); }
      return;
    }
    if (this.last() && this.o.hold) { resolveUI(this); return; }
    this.waitT++;
    const adv = inp.ok() || inp.back() || (this.o.auto != null && this.waitT >= this.o.auto * Game.animMul);
    if (!adv) return;
    if (this.last()) { if (this.o.auto == null || inp.ok() || inp.back()) sfx('blip'); closeUI(this); }
    else { sfx('blip'); this.page++; this.chars = 0; }
  }
  draw() {
    drawBox(this.x, this.y, this.w, this.h);
    const pl = this.pl(); let c = Math.floor(this.chars);
    for (let i = 0; i < pl.length; i++) {
      const s = pl[i].slice(0, Math.max(0, c)); c -= pl[i].length;
      drawText(s, this.x + 11, this.y + 11 + i * 15, C.ink, C.shadow);
    }
    const total = pl[0].length + (pl[1] ? pl[1].length : 0);
    // a question that runs onto a second page needs the arrow on its first page too, or it looks stuck
    if (this.chars >= total && this.o.auto == null && (!this.o.hold || !this.last())) drawDownArrow(this.x + this.w - 16, this.y + this.h - 12);
  }
}
function say(text, o) { return openUI(new TextBox(text, o)); }
async function sayAll(list, o) { for (const t of list) await say(t, o); }
async function holdText(text, o = {}) { const tb = new TextBox(text, Object.assign({}, o, { hold: true })); await openUI(tb); return tb; }
async function ask(text, opts = ['Yes', 'No'], o = {}) {
  const tb = await holdText(text, o.box || {});
  const r = await choose(opts, Object.assign({ cancel: opts.length - 1 }, o));
  removeUI(tb);
  return r;
}

class Menu {
  constructor(items, o = {}) {
    this.items = items.map(it => typeof it === 'string' ? { label: it } : it);
    this.o = o; this.i = clamp(o.start || 0, 0, this.items.length - 1); this.cols = o.cols || 1;
    const lw = Math.max(...this.items.map(it => textW(it.label)));
    this.rowH = o.rowH || 15; this.colW = o.colW || lw + 16;
    this.w = o.w || this.colW * this.cols + 18;
    this.h = o.h || Math.ceil(this.items.length / this.cols) * this.rowH + 15;
    this.x = o.x ?? W - this.w - 2; this.y = o.y ?? H - 48 - this.h;
  }
  update() {
    const n = this.items.length, c = this.cols; let i = this.i;
    if (inp.rep('up')) i = c === 1 ? (i - 1 + n) % n : (i - c >= 0 ? i - c : i);
    if (inp.rep('down')) i = c === 1 ? (i + 1) % n : (i + c < n ? i + c : i);
    if (c > 1 && inp.rep('left') && i % c > 0) i--;
    if (c > 1 && inp.rep('right') && i % c < c - 1 && i + 1 < n) i++;
    if (i !== this.i) { this.i = i; sfx('move'); if (this.o.onMove) this.o.onMove(i); }
    if (inp.ok()) {
      const it = this.items[this.i];
      if (it.disabled) { sfx('bump'); return; }
      sfx('blip'); closeUI(this, this.i);
    } else if (inp.back() && this.o.cancel != null) { sfx('back'); closeUI(this, this.o.cancel); }
  }
  draw() {
    drawBox(this.x, this.y, this.w, this.h);
    this.items.forEach((it, k) => {
      const cx = this.x + 15 + (k % this.cols) * this.colW, cy = this.y + 8 + Math.floor(k / this.cols) * this.rowH;
      drawText(it.label, cx, cy, it.disabled ? C.soft : C.ink, C.shadow);
      if (k === this.i) drawCursor(cx - 9, cy);
    });
  }
}
function choose(items, o = {}) { return openUI(new Menu(items, o)); }

/* waits for a confirm press with nothing drawn */
function waitPress() {
  return openUI({ update() { if (inp.ok()) { sfx('blip'); closeUI(this); } } });
}

/* =========================================================
   SOUND — tiny WebAudio chiptune engine (all music original)
   ========================================================= */
const NOTE_IDX = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
function noteMidi(n) {
  const m = /^([a-g])(#|b)?(\d)$/.exec(n);
  if (!m) return null;
  return 12 * (+m[3] + 1) + NOTE_IDX[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
}
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
function parseSeq(str, tr = 0) {
  const out = [];
  // bar lines are only for reading; "d5.4 |d5.2" (where two strings were joined) is two notes
  for (const tok of str.replace(/\|/g, ' ').trim().split(/\s+/)) {
    if (!tok) continue;
    // "note.len": the length is in eighth notes and may be fractional (d5.0.5 is a sixteenth)
    const d = tok.indexOf('.'), n = d < 0 ? tok : tok.slice(0, d), len = d < 0 ? 1 : parseFloat(tok.slice(d + 1));
    if (n === 'r') out.push({ k: 'r', len });
    else if (n === 'x' || n === 'k' || n === 's') out.push({ k: n, len });
    else out.push({ k: 'n', m: noteMidi(n) + tr, len });
  }
  return out;
}
function chordTones(name, oct) {
  const m = /^([A-G])(#|b)?(m?)$/.exec(name);
  const root = noteMidi(m[1].toLowerCase() + (m[2] || '') + oct);
  return [root, root + (m[3] ? 3 : 4), root + 7];
}
/* builds a full track from a melody + a chord chart (one chord per bar, "C/G" splits a bar).
   Optional: lead (the melody's wave), harm (a quieter second line; harmWave, hv), bassPat
   (semitones above the chord root for each eighth, null for a rest), arpPat (indexes into the
   chord's tones over two octaves), drumPat ('k' kick, 's' snare, 'x' hat, '.' rest, with '|'
   between bar patterns that take turns; a 16-step pattern plays in sixteenths, for snare rolls),
   drumSeq (one hex digit per bar of the loop picking that bar's drum pattern, so a track can drop to a
   bare kick and build back up), dyn (a loudness for each bar of the loop: it swells smoothly up to a
   louder bar and drops at once to a quieter one), intro ({ mel, harm, chords, drumSeq }: an opening
   that plays once, after which the track loops without it) and parts (more instruments, each
   { name, wave, v, mel } or { name, wave, v, pat, oct }, where pat is semitones above each chord's root
   like bassPat; an intro line for a part goes in its own intro). Drum patterns can also use 'c'
   clapsticks and 't' toms. Waves: 'p12', 'p25', 'p50' pulses, 'triangle', 'pluck' (a plucked
   string), 'bell', 'flute', 'musicbox', 'brass', 'choir', 'didge' (a didgeridoo drone), 'drive' (distorted
   power chords), 'fuzz' (a distorted single note), 'guitar' (a lead electric guitar with a pick slide and
   vibrato) and 'metal' (a heavy, double-tracked rhythm guitar that palm-mutes short notes). leadEcho, or echo on
   a part, is [seconds, fade, repeats]: each note
   repeats fainter behind itself. */
function buildTrack(t) {
  const tr = t.tr || 0, pats = t.drumPat ? t.drumPat.split('|') : null, drums = !!(t.drums || pats);
  const dyn = t.dyn ? t.dyn.trim().split(/\s+/).map(Number) : null;
  const shape = ev => {
    if (dyn) { let p = 0; for (const e of ev) { const b = Math.floor(p / 8), a = dyn[b % dyn.length], n = dyn[(b + 1) % dyn.length]; e.g = n > a ? a + (n - a) * (p % 8) / 8 : a; p += e.len; } }
    return ev;
  };
  const backing = (chords, seq) => {
    const bass = [], arp = [], drm = [];
    chords.trim().split(/\s+/).forEach((bar, barN) => {
      const parts = bar.split('/'), len = 8 / parts.length;
      parts.forEach((p, pi) => {
        let [r] = chordTones(p, 2); if (r < 40) r += 12;
        const a = chordTones(p, 4), at = [a[0], a[1], a[2], a[0] + 12, a[1] + 12, a[2] + 12];
        for (let i = 0; i < len; i++) {
          const pos = pi * len + i;
          if (t.bassPat) { const o = t.bassPat[pos % t.bassPat.length]; bass.push(o == null ? { k: 'r', len: 1 } : { k: 'n', m: r + o + tr, len: 1 }); }
          else bass.push({ k: 'n', m: (t.drive ? (i % 2 ? r + 12 : r) : [r, r + 7, r + 12, r + 7][i % 4]) + tr, len: 1 });
          arp.push({ k: 'n', m: (t.arpPat ? at[t.arpPat[pos % t.arpPat.length]] : [a[0], a[1], a[2], a[1] + 12][i % 4]) + tr, len: 1 });
        }
      });
      if (pats) {
        const pt = pats[seq ? parseInt(seq[barN % seq.length], 16) : barN % pats.length], n = pt.length >= 16 ? 16 : 8;
        for (let i = 0; i < n; i++) { const c = pt[i % pt.length]; drm.push({ k: c === '.' ? 'r' : c, len: 8 / n }); }
      }
      else if (t.drums) for (let i = 0; i < 8; i++) drm.push({ k: i % 4 === 0 ? 'k' : (i % 4 === 2 && t.snare ? 's' : 'x'), len: 1 });
    });
    return { bass, arp, drm };
  };
  // a part played from the chord chart: pat gives semitones above each chord's root, eighth by eighth
  const patSeq = (chords, pat, oct) => {
    const out = [];
    for (const bar of chords.trim().split(/\s+/)) {
      const parts = bar.split('/'), len = 8 / parts.length;
      parts.forEach((p, pi) => { const r = chordTones(p, oct)[0]; for (let i = 0; i < len; i++) { const o = pat[(pi * len + i) % pat.length]; out.push(o == null ? { k: 'r', len: 1 } : { k: 'n', m: r + o + tr, len: 1 }); } });
    }
    return out;
  };
  const I = t.intro, ib = I && backing(I.chords, I.drumSeq), mb = backing(t.chords, t.drumSeq), introLen = I ? I.chords.trim().split(/\s+/).length * 8 : 0;
  // each channel plays the intro (or rests through it) once, then loops back to loopAt
  const chan = (label, w, v, pre, ev) => { ev = shape(ev); return I ? { label, w, v, ev: (pre || [{ k: 'r', len: introLen }]).concat(ev), loopAt: (pre || [0]).length } : { label, w, v, ev }; };
  const ch = [chan('Lead', t.lead || 'p25', t.mv ?? 0.07, I && parseSeq(I.mel, tr), parseSeq(t.mel, tr))];
  if (t.leadEcho) ch[0].echo = t.leadEcho;
  if (t.harm) ch.push(chan('Harmony', t.harmWave || 'p50', t.hv ?? 0.035, I && I.harm && parseSeq(I.harm, tr), parseSeq(t.harm, tr)));
  ch.push(chan('Bass', 'triangle', t.bv ?? 0.16, ib && ib.bass, mb.bass));
  if (t.arp !== false) ch.push(chan('Arpeggio', 'p12', t.av ?? 0.022, ib && ib.arp, mb.arp));
  for (const p of t.parts || []) {
    const body = p.pat ? patSeq(t.chords, p.pat, p.oct ?? 3) : parseSeq(p.mel, tr);
    const pre = I && (p.intro ? parseSeq(p.intro, tr) : p.pat ? patSeq(I.chords, p.pat, p.oct ?? 3) : null);
    ch.push(Object.assign(chan(p.name, p.wave, p.v, pre, body), p.echo ? { echo: p.echo } : {}));
  }
  if (drums) ch.push(chan('Drums', 'noise', t.dv ?? 0.05, ib && ib.drm, mb.drm));
  return { bpm: t.bpm, ch, loop: t.loop !== false };
}
// move every note of a part by n semitones, or every chord of a chart
const NOTE_NAMES = ['c', 'c#', 'd', 'd#', 'e', 'f', 'f#', 'g', 'g#', 'a', 'a#', 'b'];
const seqShift = (s, n) => !n ? s : s.replace(/\b([a-g](?:#|b)?)(\d)/g, (_, p, o) => { const m = noteMidi(p + o) + n; return NOTE_NAMES[m % 12] + (Math.floor(m / 12) - 1); });
const chordShift = (s, n) => !n ? s : s.replace(/([A-G])(#|b)?/g, (_, r, a) => NOTE_NAMES[(NOTE_IDX[r.toLowerCase()] + (a === '#' ? 1 : a === 'b' ? -1 : 0) + n + 120) % 12].toUpperCase());
/* a riff that follows a chord chart: one bar pattern per chord, where R is the chord's root (in octave oct),
   H the note a half step above it and O the root an octave up. A bar split between two chords just holds each
   root for half the bar. */
const chordRiff = (chords, bar, oct) => chords.trim().split(/\s+/).map(c => c.split('/').map((p, i, a) => {
  const r = chordTones(p, oct)[0], nm = m => NOTE_NAMES[m % 12] + (Math.floor(m / 12) - 1);
  return (a.length > 1 ? 'R.' + 8 / a.length : bar).replace(/R/g, nm(r)).replace(/H/g, nm(r + 1)).replace(/O/g, nm(r + 12));
}).join(' ')).join('|');
/* grows a 16-bar tune to 32 bars: the tune, a new 8-bar middle (x.mel, x.harm, x.chords), the tune's
   first 7 bars again lifted by x.lift semitones (2 if not given: up a whole step) and a last bar,
   x.turn = [melody, harmony, chord], that leads back home to the start */
function longTrack(t, x) {
  const lift = x.lift ?? 2, A = t.chords.trim().split(/\s+/), up = s => seqShift(seqBars(s, 0, 7), lift);
  t.chords = [A.join(' '), x.chords, chordShift(A.slice(0, 7).join(' '), lift), x.turn[2]].join(' ');
  t.mel = [t.mel, x.mel, up(t.mel), x.turn[0]].join('|');
  if (t.harm) t.harm = [t.harm, x.harm, up(t.harm), x.turn[1]].join('|');
  return t;
}
// for longer tracks: some bars of a part ("seqBars(mel, 0, 7)" is bars 1 to 7), or a part moved by octaves
const seqBars = (s, a, b) => s.split('|').slice(a, b).join('|');
const seqOctave = (s, n) => s.replace(/\b([a-g](?:#|b)?)(\d)/g, (_, p, o) => p + (+o + n));

/* the voices: a note on a square, pulse or triangle channel, and the three drums. Sound plays the game's
   music through these and the jukebox uses the very same ones. The drums are pitched up and pushed forward
   so they still come through on laptop and phone speakers, which can't play a deep bass thump: the snare
   sits about as loud as the melody, the kick a little louder and the hi-hat softer. */
const Voice = {
  note(ac, wave, m, t, d, v, dest) {
    const o = ac.createOscillator(), g = ac.createGain();
    if (typeof wave === 'string') o.type = wave; else o.setPeriodicWave(wave);
    o.frequency.setValueAtTime(mtof(m), t);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.008);
    g.gain.setValueAtTime(v, t + d * 0.65); g.gain.linearRampToValueAtTime(0, t + d * 0.95);
    o.connect(g); g.connect(dest); o.start(t); o.stop(t + d);
  },
  noise(ac, nb, t, dur, v, type, f, q, dest) {
    const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = nb; fl.type = type; fl.frequency.value = f; if (q) fl.Q.value = q;
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    s.connect(fl); fl.connect(g); g.connect(dest); s.start(t); s.stop(t + dur + 0.02);
  },
  sweep(ac, t, type, f0, f1, dur, v, dest) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.8);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.02);
  },
  hat(ac, nb, t, v, dest) { this.noise(ac, nb, t, 0.045, v * 1.9, 'highpass', 5500, 0, dest); },
  snare(ac, nb, t, v, dest) { this.noise(ac, nb, t, 0.15, v * 4.7, 'bandpass', 1700, 0.6, dest); this.sweep(ac, t, 'triangle', 240, 160, 0.08, v * 2.3, dest); },
  kick(ac, nb, t, v, dest) { this.sweep(ac, t, 'triangle', 330, 52, 0.16, v * 2.8, dest); this.noise(ac, nb, t, 0.012, v * 1.5, 'lowpass', 2200, 0, dest); },
  // clapsticks: two hardwood sticks knocked together, a short woody tock
  clap(ac, nb, t, v, dest) { this.noise(ac, nb, t, 0.035, v * 4.6, 'bandpass', 2300, 1.6, dest); this.sweep(ac, t, 'sine', 1500, 1250, 0.035, v * 3, dest); },
  // a tom: a pitched drum with a short thud
  tom(ac, nb, t, v, dest) { this.sweep(ac, t, 'triangle', 240, 115, 0.2, v * 1.9, dest); this.noise(ac, nb, t, 0.02, v * 0.8, 'lowpass', 1400, 0, dest); },
  // a plucked string: bright at first, then it dies away like a strummed guitar
  pluck(ac, f, t, d, v, dest) {
    const o = ac.createOscillator(), o2 = ac.createOscillator(), mix = ac.createGain(), lp = ac.createBiquadFilter(), g = ac.createGain(), dur = Math.min(Math.max(d * 1.2, 0.14), 0.7);
    o.type = 'triangle'; o2.type = 'square'; o.frequency.setValueAtTime(f, t); o2.frequency.setValueAtTime(f, t); mix.gain.value = 0.3;
    lp.type = 'lowpass'; lp.frequency.setValueAtTime(5000, t); lp.frequency.exponentialRampToValueAtTime(700, t + dur * 0.6);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.004); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(lp); o2.connect(mix); mix.connect(lp); lp.connect(g); g.connect(dest);
    o.start(t); o2.start(t); o.stop(t + dur + 0.02); o2.stop(t + dur + 0.02);
  },
  // a bell: a pure tone with a faint, slightly out-of-tune overtone, ringing on after the note
  bell(ac, f, t, d, v, dest) {
    const dur = Math.max(0.5, Math.min(d * 2, 1.4));
    for (const [r, a] of [[1, 1], [2.76, 0.28], [5.4, 0.1]]) {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(f * r, t);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * a, t + 0.003); g.gain.exponentialRampToValueAtTime(0.0005, t + dur / r ** 0.3);
      o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.02);
    }
  },
  // a flute: a pure, breathy tone that swells in with a puff of breath and grows a vibrato as it's held
  flute(ac, nb, f, t, d, v, dest) {
    const o = ac.createOscillator(), o2 = ac.createOscillator(), h = ac.createGain(), g = ac.createGain();
    const lfo = ac.createOscillator(), dep = ac.createGain(), dep2 = ac.createGain(), vib = Math.min(0.3, d * 0.5);
    o.type = 'sine'; o2.type = 'triangle'; o.frequency.setValueAtTime(f, t); o2.frequency.setValueAtTime(f * 2, t); h.gain.value = 0.14;
    lfo.frequency.value = 5.6; dep.gain.setValueAtTime(0, t); dep.gain.linearRampToValueAtTime(f * 0.011, t + vib); dep2.gain.setValueAtTime(0, t); dep2.gain.linearRampToValueAtTime(f * 0.022, t + vib);
    lfo.connect(dep); lfo.connect(dep2); dep.connect(o.frequency); dep2.connect(o2.frequency);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.045); g.gain.setValueAtTime(v, t + d * 0.8); g.gain.linearRampToValueAtTime(0, t + d * 0.98);
    o.connect(g); o2.connect(h); h.connect(g); g.connect(dest);
    o.start(t); o2.start(t); lfo.start(t); o.stop(t + d); o2.stop(t + d); lfo.stop(t + d);
    this.noise(ac, nb, t, 0.09, v * 0.9, 'bandpass', Math.min(f * 2.5, 7000), 1.2, dest);
  },
  /* a didgeridoo: a buzzing low drone (two slightly detuned sawtooths) through a resonant filter that
     opens and closes on every note, the "wah" a player makes with their voice and cheeks. A high note
     in a didge part is a toot: an overtone blown hard. */
  didge(ac, f, t, d, v, dest) {
    const o = ac.createOscillator(), o2 = ac.createOscillator(), bp = ac.createBiquadFilter(), lp = ac.createBiquadFilter(), body = ac.createGain(), g = ac.createGain();
    o.type = 'sawtooth'; o2.type = 'sawtooth'; o.frequency.setValueAtTime(f, t); o2.frequency.setValueAtTime(f * 1.005, t);
    bp.type = 'bandpass'; bp.Q.value = 3.2; bp.frequency.setValueAtTime(330, t); bp.frequency.linearRampToValueAtTime(1050, t + d * 0.32); bp.frequency.linearRampToValueAtTime(420, t + d * 0.9);
    lp.type = 'lowpass'; lp.frequency.value = 260; body.gain.value = 0.6; v *= 2.3;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.025); g.gain.setValueAtTime(v, t + d * 0.85); g.gain.linearRampToValueAtTime(0, t + d);
    o.connect(bp); o2.connect(bp); o.connect(lp); lp.connect(body); bp.connect(g); body.connect(g); g.connect(dest);
    o.start(t); o2.start(t); o.stop(t + d + 0.01); o2.stop(t + d + 0.01);
  },
  // brass: two buzzy waves through a filter that snaps open at the start of each note, like a horn section's stab
  brass(ac, waves, f, t, d, v, dest) {
    const o = ac.createOscillator(), o2 = ac.createOscillator(), lp = ac.createBiquadFilter(), g = ac.createGain(), rel = Math.min(0.06, d * 0.3);
    o.type = 'sawtooth'; o.frequency.setValueAtTime(f, t); o2.setPeriodicWave(waves.p25); o2.frequency.setValueAtTime(f * 1.003, t);
    lp.type = 'lowpass'; lp.Q.value = 2; lp.frequency.setValueAtTime(400, t); lp.frequency.exponentialRampToValueAtTime(3200, t + 0.05); lp.frequency.exponentialRampToValueAtTime(1700, t + Math.max(0.08, Math.min(0.3, d)));
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.015); g.gain.setValueAtTime(v, t + d - rel); g.gain.linearRampToValueAtTime(0, t + d);
    o.connect(lp); o2.connect(lp); lp.connect(g); g.connect(dest); o.start(t); o2.start(t); o.stop(t + d + 0.01); o2.stop(t + d + 0.01);
  },
  // a choir singing "aah": three slightly detuned voices through vowel-shaped filters, swelling in with a gentle vibrato
  choir(ac, f, t, d, v, dest) {
    const mix = ac.createGain(), g = ac.createGain(), lfo = ac.createOscillator(), dep = ac.createGain(), oscs = [], swell = Math.min(0.18, d * 0.35);
    lfo.frequency.value = 5.2; dep.gain.setValueAtTime(0, t); dep.gain.linearRampToValueAtTime(f * 0.007, t + Math.min(0.4, d * 0.6)); lfo.connect(dep);
    for (const r of [0.996, 1, 1.005]) { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f * r, t); dep.connect(o.frequency); o.connect(mix); oscs.push(o); }
    for (const [ff, q, a] of [[700, 7, 1], [1150, 8, 0.55], [2650, 9, 0.2]]) { const bp = ac.createBiquadFilter(), ga = ac.createGain(); bp.type = 'bandpass'; bp.frequency.value = ff; bp.Q.value = q; ga.gain.value = a; mix.connect(bp); bp.connect(ga); ga.connect(g); }
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + swell); g.gain.setValueAtTime(v, t + d * 0.82); g.gain.linearRampToValueAtTime(0, t + d);
    g.connect(dest); lfo.start(t); lfo.stop(t + d + 0.01); for (const o of oscs) { o.start(t); o.stop(t + d + 0.01); }
  },
  /* distortion: an overdriven electric guitar. 'drive' plays power chords (the note, its fifth and its octave),
     'fuzz' a single fuzzed note; both go through a soft clipper, then a lowpass takes off the harshest fizz */
  shaper(ac) {
    if (!ac._dist) { const n = 2048, cv = new Float32Array(n); for (let i = 0; i < n; i++) cv[i] = Math.tanh((i / (n - 1) * 2 - 1) * 6); ac._dist = cv; }
    const s = ac.createWaveShaper(); s.curve = ac._dist; s.oversample = '2x'; return s;
  },
  /* 'guitar' is a lead electric guitar: the fuzz driven harder, each note sliding up into pitch as it's picked,
     and held notes starting to shake with vibrato a moment after they sound */
  distort(ac, f, t, d, v, dest, power, lead) {
    const pre = ac.createGain(), sh = this.shaper(ac), lp = ac.createBiquadFilter(), g = ac.createGain(), rel = Math.min(0.05, d * 0.3), oscs = [];
    const lfo = lead && d > 0.2 ? ac.createOscillator() : null;
    if (lfo) lfo.frequency.value = 5.6;
    for (const x of power ? [f, f * 1.4983, f * 2] : [f, f * 1.004]) {
      const o = ac.createOscillator(); o.type = 'sawtooth';
      if (lead) {
        o.frequency.setValueAtTime(x * 0.985, t); o.frequency.exponentialRampToValueAtTime(x, t + 0.03);
        if (lfo) { const dg = ac.createGain(); dg.gain.setValueAtTime(0, t + Math.min(0.14, d * 0.4)); dg.gain.linearRampToValueAtTime(x * 0.013, t + Math.min(d * 0.7, 0.45)); lfo.connect(dg); dg.connect(o.frequency); }
      } else o.frequency.setValueAtTime(x, t);
      o.connect(pre); oscs.push(o);
    }
    pre.gain.value = power ? 0.9 : lead ? 2 : 1.2; lp.type = 'lowpass'; lp.frequency.value = power ? 2600 : lead ? 3200 : 3400; lp.Q.value = 0.8;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.006); g.gain.setValueAtTime(v, t + d - rel); g.gain.linearRampToValueAtTime(0, t + d);
    pre.connect(sh); sh.connect(lp); lp.connect(g); g.connect(dest);
    for (const o of oscs) { o.start(t); o.stop(t + d + 0.01); }
    if (lfo) { lfo.start(t); lfo.stop(t + d + 0.01); }
  },
  /* 'metal': a heavy rhythm guitar. Each power chord is double-tracked (two saws a hair apart on every string),
     driven hard, with the low end boosted and the mids scooped out. Short notes are palm-muted: the treble is
     cut and the note chokes off, so fast notes chug instead of ringing. */
  metal(ac, f, t, d, v, dest) {
    const palm = d < 0.16, pre = ac.createGain(), sh = this.shaper(ac), lo = ac.createBiquadFilter(), mid = ac.createBiquadFilter(), lp = ac.createBiquadFilter(), g = ac.createGain(), oscs = [];
    for (const x of [f, f * 1.4983, f * 2]) for (const dt of [0.997, 1.003]) { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(x * dt, t); o.connect(pre); oscs.push(o); }
    pre.gain.value = 1.3;
    lo.type = 'lowshelf'; lo.frequency.value = 180; lo.gain.value = 5;
    mid.type = 'peaking'; mid.frequency.value = 750; mid.Q.value = 0.9; mid.gain.value = -7;
    lp.type = 'lowpass'; lp.frequency.value = palm ? 1300 : 3400; lp.Q.value = 0.7;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.004);
    if (palm) g.gain.linearRampToValueAtTime(v * 0.3, t + d * 0.85);
    else g.gain.setValueAtTime(v, t + d - Math.min(0.06, d * 0.3));
    g.gain.linearRampToValueAtTime(0, t + d);
    pre.connect(sh); sh.connect(lo); lo.connect(mid); mid.connect(lp); lp.connect(g); g.connect(dest);
    for (const o of oscs) { o.start(t); o.stop(t + d + 0.01); }
  },
  // a music box: a thin, glassy pluck with two fundamentals a hair apart, so every note wobbles slightly out of tune
  musicbox(ac, f, t, d, v, dest) {
    const dur = Math.max(0.6, Math.min(d * 2.2, 1.6));
    for (const [r, a] of [[1, 0.7], [1.007, 0.5], [3.02, 0.2], [5.9, 0.07]]) {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(f * r, t);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * a, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0005, t + dur / r ** 0.4);
      o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.02);
    }
  },
  // one event from a track's channel; e.g is that moment's loudness from the track's dyn. A channel with
  // echo [seconds, fade, repeats] repeats each note fainter behind itself, like a voice in an empty hall.
  play(ac, waves, nb, c, e, t, d, dest) {
    const v = c.v * (e.g ?? 1);
    if (e.k === 'n') {
      const f = mtof(e.m);
      this.voice(ac, waves, nb, c, e, f, t, d, v, dest);
      if (c.echo) for (let k = 1; k <= c.echo[2]; k++) this.voice(ac, waves, nb, c, e, f, t + c.echo[0] * k, d, v * c.echo[1] ** k, dest);
    }
    else if (e.k === 'x') this.hat(ac, nb, t, v, dest);
    else if (e.k === 's') this.snare(ac, nb, t, v, dest);
    else if (e.k === 'k') this.kick(ac, nb, t, v, dest);
    else if (e.k === 'c') this.clap(ac, nb, t, v, dest);
    else if (e.k === 't') this.tom(ac, nb, t, v, dest);
  },
  voice(ac, waves, nb, c, e, f, t, d, v, dest) {
    if (c.w === 'pluck') this.pluck(ac, f, t, d, v, dest);
    else if (c.w === 'bell') this.bell(ac, f, t, d, v, dest);
    else if (c.w === 'didge') this.didge(ac, f, t, d, v, dest);
    else if (c.w === 'flute') this.flute(ac, nb, f, t, d, v, dest);
    else if (c.w === 'drive' || c.w === 'fuzz' || c.w === 'guitar') this.distort(ac, f, t, d, v, dest, c.w === 'drive', c.w === 'guitar');
    else if (c.w === 'metal') this.metal(ac, f, t, d, v, dest);
    else if (c.w === 'brass') this.brass(ac, waves, f, t, d, v, dest);
    else if (c.w === 'choir') this.choir(ac, f, t, d, v, dest);
    else if (c.w === 'musicbox') this.musicbox(ac, f, t, d, v, dest);
    else this.note(ac, waves[c.w] || c.w, e.m, t, d, v, dest);
  }
};
const TRACKS = {};
// how many frames a script waits after starting each "you got something" fanfare before its message shows
const JINGLE_HOLD = { j_item: 24, j_catch: 24, j_badge: 30 };
function defineTracks() {
  // a part made of one bar repeated n times (didgeridoo drones, mostly)
  const rep = (bar, n) => Array(n).fill(bar).join('|');
  /* Every looping tune runs 32 bars (24 for the cave and the Council hall): the original 16, a new
     8-bar middle section, then the opening again lifted a step higher and a last bar that leads home
     (longTrack). The big battle themes have their own longer arrangements further down. */
  const townMel =
    'd5.2 b4.1 d5.1 g5.2 f#5.1 e5.1 | e5.3 d5.1 b4.4 | c5.2 e5.2 g5.2 e5.2 | f#5.3 e5.1 d5.4 |' +
    'd5.2 b4.1 d5.1 g5.2 a5.1 b5.1 | a5.2 g5.2 e5.4 | e5.2 g5.2 f#5.2 a5.2 | g5.6 r.2 |' +
    'e5.2 d5.2 c5.2 e5.2 | f#5.2 e5.2 d5.4 | d5.2 f#5.2 b5.2 a5.2 | g5.3 f#5.1 e5.4 |' +
    'c5.1 e5.1 g5.2 c6.2 b5.2 | a5.2 f#5.2 d5.4 | b4.2 d5.2 g5.2 b5.2 | a5.4 f#5.4';
  // towns: the middle section wanders into E minor before the tune comes back in A
  TRACKS.town = buildTrack(longTrack({ bpm: 100, mel: townMel, chords: 'G Em C D G Em C/D G C D Bm Em C D G D' }, {
    chords: 'Em C G D Em Am B E',
    mel: 'b5.3 g5.1 e5.2 g5.2 | e5.3 g5.1 c6.4 | b5.2 a5.1 g5.1 d5.2 g5.2 | f#5.3 e5.1 d5.2 a5.2 |' +
      'g5.2 b5.2 e6.3 d6.1 | c6.2 b5.1 a5.1 e5.2 a5.2 | b5.2 a5.1 f#5.1 d#5.2 f#5.2 | g#5.2 b5.2 e6.2 d6.2',
    turn: ['d5.2 f#5.2 a5.2 c6.2', '', 'D'] }));
  // indoors each kind of building has its own tune: a cosy one for homes, a bright one for
  // Ranger Stations and a marching one for the Lodges
  TRACKS.indoor = buildTrack(longTrack({ bpm: 96, lead: 'p50', mv: 0.045, av: 0.016, bassPat: [0, null, 7, null, 12, null, 7, null],
    chords: 'F Dm Bb C F Am Bb/C F Bb C Am Dm Gm C F C',
    mel: 'a4.2 c5.2 f5.3 e5.1 | d5.2 f5.2 a4.4 | bb4.2 d5.2 f5.2 d5.2 | c5.3 bb4.1 a4.2 g4.2 |' +
      'a4.2 c5.2 f5.2 a5.2 | g5.2 e5.2 c5.4 | d5.2 f5.2 e5.2 g5.2 | f5.6 r.2 |' +
      'd5.2 bb4.2 d5.2 f5.2 | e5.2 c5.2 g4.4 | a4.2 c5.2 e5.3 d5.1 | d5.2 a4.2 f4.4 |' +
      'bb4.2 d5.2 g5.3 f5.1 | e5.2 g5.2 c5.4 | a5.2 g5.2 f5.2 c5.2 | g5.4 e5.2 c5.2' }, {
    lift: 0, chords: 'Bb C Am Dm Bb Gm C C',
    mel: 'd5.2 f5.2 bb5.3 a5.1 | g5.2 e5.2 c5.4 | c5.2 e5.2 a5.3 g5.1 | f5.2 d5.2 a4.4 |' +
      'bb4.2 d5.2 f5.2 bb5.2 | a5.2 g5.2 d5.2 bb4.2 | c5.2 e5.2 g5.2 bb5.2 | a5.2 g5.2 e5.4',
    turn: ['g5.2 e5.2 c5.2 bb4.2', '', 'C'] }));
  TRACKS.station = buildTrack(longTrack({ bpm: 112, mv: 0.055, av: 0.02, bassPat: [0, 12, 7, 12], drumPat: '..x...x.', dv: 0.025,
    chords: 'C G Am F C G F/G C F G Em Am Dm G C/F G',
    mel: 'e5.1 g5.1 c6.2 g5.2 e5.2 | d5.1 g5.1 b5.2 a5.2 g5.2 | c5.1 e5.1 a5.2 g5.2 e5.2 | f5.2 a5.2 c6.4 |' +
      'e5.1 g5.1 c6.2 d6.2 e6.2 | d6.2 b5.2 g5.4 | a5.2 f5.2 g5.2 b5.2 | c6.6 r.2 |' +
      'a5.2 g5.1 f5.1 c5.4 | b4.2 d5.1 g5.1 b5.4 | g5.2 e5.1 b4.1 e5.4 | a5.2 e5.1 c5.1 a4.4 |' +
      'f5.2 a5.2 d6.2 c6.2 | b5.2 g5.2 d5.4 | e5.2 g5.2 a5.2 c6.2 | b5.4 d6.2 b5.2' }, {
    chords: 'F G Em Am F Dm E A',
    mel: 'a5.2 c6.2 f6.2 c6.2 | b5.2 d6.2 g6.4 | g6.2 e6.2 b5.2 g5.2 | a5.2 c6.2 e6.4 |' +
      'f6.2 e6.1 d6.1 c6.2 a5.2 | d6.2 f6.2 a6.4 | g#6.2 e6.2 b5.2 d6.2 | c#6.2 e6.2 a6.2 e6.2',
    turn: ['b5.1 d6.1 f6.2 g6.4', '', 'G'] }));
  TRACKS.lodge = buildTrack(longTrack({ bpm: 120, lead: 'p50', mv: 0.055, av: 0.018, bassPat: [0, null, 0, 12, 0, null, 7, 12],
    drumPat: 'k...s...|k...s...|k...s...|k.k.s.ss',
    chords: 'Em C D B Em C Am/B Em G D C B Em Am C/D B',
    mel: 'e5.2 b4.1 e5.1 g5.2 f#5.1 e5.1 | g5.2 e5.1 c5.1 e5.4 | f#5.2 d5.1 a4.1 d5.2 f#5.2 | d#5.3 f#5.1 b5.4 |' +
      'b5.2 a5.1 g5.1 e5.2 g5.2 | a5.2 g5.1 e5.1 c5.4 | c5.2 e5.2 d#5.2 f#5.2 | e5.6 r.2 |' +
      'd5.1 g5.1 b5.2 a5.1 g5.1 d5.2 | f#5.2 a5.2 d6.4 | e6.2 d6.1 c6.1 g5.2 e5.2 | f#5.2 d#5.2 b4.4 |' +
      'e5.1 g5.1 b5.2 e6.2 d6.2 | c6.2 b5.1 a5.1 e5.4 | g5.2 e5.2 f#5.2 a5.2 | b5.4 f#5.2 d#5.2' }, {
    chords: 'C D G Em Am D B C#',
    mel: 'e5.3 g5.1 c6.4 | d6.3 c6.1 a5.4 | b5.3 a5.1 g5.2 d5.2 | e5.3 f#5.1 g5.4 |' +
      'a5.3 b5.1 c6.2 a5.2 | f#5.3 g5.1 a5.2 d6.2 | d#6.3 c6.1 b5.2 f#5.2 | f6.2 c#6.2 g#5.2 c#6.2',
    turn: ['b5.2 d#6.2 f#6.2 a6.2', '', 'B'] }));
  const routeMel =
    'a4.1 d5.1 f#5.2 e5.1 d5.1 e5.2 | f#5.2 d5.2 b4.4 | g4.1 b4.1 d5.2 g5.2 f#5.1 e5.1 | e5.2 c#5.2 a4.4 |' +
    'a4.1 d5.1 f#5.2 a5.2 g5.1 f#5.1 | f#5.2 e5.2 d5.2 b4.2 | b4.2 d5.2 c#5.2 e5.2 | d5.6 r.2 |' +
    'b4.2 d5.1 g5.1 b5.2 a5.2 | a5.2 e5.1 c#5.1 a4.4 | c#5.1 f#5.1 a5.2 f#5.2 e5.2 | d5.2 f#5.2 b4.4 |' +
    'g5.2 f#5.2 e5.2 d5.2 | c#5.2 d5.2 e5.4 | e5.1 f#5.1 g5.2 b5.2 g5.2 | a5.4 r.2 a4.2';
  TRACKS.route = buildTrack(longTrack({ bpm: 128, mel: routeMel, chords: 'D Bm G A D Bm G/A D G A F#m Bm G A Em A', drums: true }, {
    chords: 'Bm G D A Bm G E B',
    mel: 'f#5.2 d5.1 b4.1 d5.2 f#5.2 | g5.3 a5.1 b5.4 | a5.2 f#5.1 d5.1 a5.2 d6.2 | c#6.3 b5.1 a5.2 e5.2 |' +
      'd6.2 c#6.1 b5.1 f#5.2 b5.2 | b5.2 a5.1 g5.1 d5.2 g5.2 | g#5.2 b5.2 e6.2 d6.2 | d#6.2 f#6.2 b6.2 a6.2',
    turn: ['c#6.1 e6.1 a6.2 g6.2 e6.2', '', 'A'] }));
  // forests: a dappled A dorian tune over a lilting bass and soft woodblock drums
  TRACKS.forest = buildTrack(longTrack({ bpm: 108, lead: 'p50', mv: 0.05, av: 0.02, bassPat: [0, null, 7, null, 0, 12, null, 7], arpPat: [0, 1, 2, 4, 2, 1],
    drumPat: 'k..x..x.|k..x.kx.', dv: 0.035,
    chords: 'Am D Am G Am D F/G Am C G D Am F G Em E',
    mel: 'e5.2 a5.2 c6.3 b5.1 | a5.2 f#5.1 d5.1 f#5.4 | e5.1 g5.1 a5.2 e5.2 c5.2 | d5.2 g5.2 b4.4 |' +
      'c5.2 e5.2 a5.2 b5.2 | c6.1 b5.1 a5.2 f#5.2 d5.2 | a5.2 c6.2 b5.2 d6.2 | c6.2 a5.2 e5.4 |' +
      'g5.2 e5.1 c5.1 e5.2 g5.2 | b5.2 d6.2 g5.4 | f#5.1 a5.1 d6.2 c6.2 a5.2 | e6.3 d6.1 c6.2 a5.2 |' +
      'a5.2 f5.1 c5.1 f5.2 a5.2 | g5.2 b5.2 d6.4 | b5.2 g5.1 e5.1 g5.2 b5.2 | g#5.4 b5.2 e6.2' }, {
    chords: 'C G Am Em F C D F#',
    mel: 'e5.2 g5.2 c6.3 b5.1 | d6.2 b5.2 g5.4 | a5.2 c6.2 e6.3 d6.1 | b5.2 g5.2 e5.4 |' +
      'f5.2 a5.2 c6.2 f6.2 | e6.3 d6.1 c6.2 g5.2 | f#5.2 a5.2 d6.2 c6.2 | a#5.2 c#6.2 f#6.2 e6.2',
    turn: ['g#5.2 b5.2 d6.2 e6.2', '', 'E'] }));
  // the title screen and Ranger's Summit: a broad D major anthem with a harmony line
  TRACKS.title = buildTrack(longTrack({ bpm: 104, lead: 'p50', mv: 0.06, harmWave: 'p25', hv: 0.025, av: 0.02,
    drumPat: 'k...s...|k...s...|k...s...|k.k.s.s.', dv: 0.035,
    chords: 'D A Bm G D A G/A D G D Bm F# G D Em A',
    mel: 'd5.3 a4.1 d5.2 f#5.2 | e5.3 c#5.1 a4.4 | b4.2 d5.2 f#5.2 b5.2 | a5.2 g5.2 d5.4 |' +
      'f#5.3 e5.1 d5.2 a5.2 | e5.2 a5.2 c#6.4 | b5.2 g5.2 a5.2 c#6.2 | d6.6 r.2 |' +
      'b5.3 a5.1 g5.2 d5.2 | f#5.2 a5.2 d6.4 | d6.2 c#6.1 b5.1 f#5.4 | a#5.2 c#6.2 f#6.4 |' +
      'g6.3 f#6.1 e6.2 d6.2 | f#6.2 d6.2 a5.4 | g5.2 b5.2 e6.2 d6.2 | c#6.4 e6.2 a5.2',
    harm: 'a4.8 | a4.8 | d5.8 | b4.8 | a4.8 | c#5.8 | d5.4 e5.4 | f#5.8 |' +
      'd5.8 | a4.8 | f#4.8 | f#4.8 | b4.8 | a4.8 | b4.8 | e5.8' }, {
    chords: 'G A F#m Bm G A E B',
    mel: 'b5.3 a5.1 g5.2 d6.2 | c#6.3 b5.1 a5.2 e6.2 | f#6.3 e6.1 c#6.2 a5.2 | b5.4 d6.2 f#6.2 |' +
      'g6.3 f#6.1 d6.2 b5.2 | a5.2 c#6.2 e6.2 a6.2 | g#6.3 e6.1 b5.2 d6.2 | d#6.2 f#6.2 b6.4',
    harm: 'd5.8 | e5.8 | c#5.8 | d5.8 | b4.8 | c#5.8 | b4.4 d5.4 | b4.4 d#5.4',
    turn: ['e6.2 c#6.1 a5.1 g6.4', 'c#5.4 e5.4', 'A'] }));
  // the coast: a sunny A major surf tune with a rolling bass and a harmony line
  TRACKS.coast = buildTrack(longTrack({ bpm: 132, mv: 0.06, harmWave: 'p50', hv: 0.025, av: 0.025, bassPat: [0, 0, 12, 0, 7, 0, 12, 7],
    drumPat: 'kxsxkxsx|kxsxkxsx|kxsxkxsx|kxsxkkss',
    chords: 'A F#m D E A C#m D/E A D E C#m F#m Bm E D E',
    mel: 'c#5.1 e5.1 a5.2 e5.1 a5.1 c#6.2 | c#6.2 a5.2 f#5.4 | f#5.1 a5.1 d6.2 c#6.1 b5.1 a5.2 | g#5.2 b5.2 e5.4 |' +
      'a5.1 b5.1 c#6.2 e6.2 c#6.2 | e6.2 c#6.1 b5.1 g#5.4 | a5.2 f#5.2 g#5.2 b5.2 | a5.6 r.2 |' +
      'f#5.2 a5.1 d6.1 f#6.2 e6.2 | d6.1 c#6.1 b5.2 g#5.2 e5.2 | e5.1 g#5.1 c#6.2 b5.2 g#5.2 | a5.2 f#5.1 c#5.1 f#5.4 |' +
      'd6.2 b5.1 f#5.1 b5.2 d6.2 | e6.3 d6.1 b5.2 g#5.2 | a5.1 f#5.1 d5.2 f#5.2 a5.2 | b5.2 g#5.2 e5.2 g#5.2',
    harm: 'a4.8 | a4.8 | f#4.8 | g#4.8 | e4.8 | e4.8 | f#4.4 g#4.4 | e4.8 |' +
      'a4.8 | g#4.8 | g#4.8 | a4.8 | f#4.8 | g#4.8 | f#4.8 | g#4.8' }, {
    chords: 'F#m D A E F#m Bm C# F#',
    mel: 'c#6.2 a5.1 f#5.1 a5.2 c#6.2 | d6.2 f#6.2 a6.4 | e6.2 c#6.1 a5.1 e6.2 a6.2 | g#6.3 f#6.1 e6.2 b5.2 |' +
      'a5.2 c#6.2 f#6.3 e6.1 | d6.2 b5.2 f#5.2 b5.2 | f6.2 c#6.2 g#5.2 b5.2 | a#5.2 c#6.2 f#6.2 e6.2',
    harm: 'f#4.8 | f#4.8 | e4.8 | e4.8 | f#4.8 | f#4.8 | f4.8 | f#4.4 a#4.4',
    turn: ['g#5.1 b5.1 d6.2 e6.4', 'b4.4 d5.4', 'E'] }));
  // the desert: a slow, loping E minor pentatonic tune over a didgeridoo drone
  const desertDidge = 'e2.2 e2.1 e2.1 e2.1.5 e2.0.5 g3.1 e2.1';
  TRACKS.desert = buildTrack(longTrack({ bpm: 100, mv: 0.06, av: 0.015, bassPat: [0, null, 7, 12, null, 7, 0, null], arpPat: [0, 2, 3, 2],
    drumPat: 'k..k..c.|k..k.cc.', dv: 0.04,
    chords: 'Em C D Em Em C Am B G D Em C Am C D B',
    mel: 'e5.3 g5.1 b5.2 a5.2 | g5.3 e5.1 c5.4 | d5.2 f#5.2 a5.2 d6.2 | b5.4 g5.2 e5.2 |' +
      'e6.3 d6.1 b5.2 a5.2 | g5.2 a5.2 e5.4 | a5.2 c6.2 e6.2 d6.2 | d#6.4 b5.2 f#5.2 |' +
      'g5.2 b5.2 d6.3 b5.1 | a5.2 f#5.2 d5.4 | e5.2 g5.1 a5.1 b5.4 | c6.2 b5.1 a5.1 g5.4 |' +
      'a5.2 e5.2 c5.2 e5.2 | g5.3 e5.1 g5.2 c6.2 | d6.2 c6.1 a5.1 f#5.2 a5.2 | b5.4 a5.1 g5.1 f#5.2',
    parts: [{ name: 'Didgeridoo', wave: 'didge', v: 0.05, mel: rep(desertDidge, 32) }] }, {
    lift: 5, chords: 'C D G Em Am B Em E',
    mel: 'e6.3 d6.1 c6.2 g5.2 | a5.3 b5.1 d6.4 | b5.2 d6.2 g6.3 e6.1 | e6.4 d6.2 b5.2 |' +
      'c6.2 a5.2 e5.3 g5.1 | f#5.2 a5.2 d#6.4 | e6.3 d6.1 b5.2 g5.2 | g#5.2 b5.2 e6.2 d6.2',
    turn: ['d#6.2 f#6.2 b5.2 a5.2', '', 'B'] }));
  const battleMel =
    'a4.1 a4.1 c5.1 e5.1 a5.2 g5.1 e5.1 | f5.2 e5.1 c5.1 a4.4 | g4.1 b4.1 d5.1 g5.1 f5.2 d5.2 | e5.2 g#4.2 b4.2 e5.2 |' +
    'a5.1 g5.1 e5.1 c5.1 a4.2 c5.2 | f5.1 e5.1 f5.1 a5.1 c6.2 a5.2 | d5.1 f5.1 a5.1 f5.1 d5.2 e5.2 | e5.4 g#5.4 |' +
    'e5.2 g5.2 c6.2 b5.2 | b5.1 a5.1 g5.1 d5.1 b4.4 | c5.1 e5.1 a5.2 g5.2 e5.2 | g5.2 e5.2 b4.4 |' +
    'a4.1 c5.1 f5.2 a5.2 g5.1 f5.1 | e5.2 g5.2 c6.4 | d6.1 c6.1 a5.1 f5.1 d5.2 f5.2 | e5.2 b4.2 g#4.2 e4.2';
  const battleChords = 'Am F G E Am F Dm E C G Am Em F C Dm E';
  // wild battles: a chromatic dive into a driving B minor theme (built fresh each call, so the trainer version can share it)
  const battleSong = () => longTrack({ bpm: 170, mv: 0.07, harmWave: 'p50', hv: 0.03, av: 0.02, drive: true,
    drumPat: 'kxsxkksx|kxsxkxsx|kxsxkksx|kxsxksss',
    intro: { chords: 'Bm F#',
      mel: 'b5.0.5 a#5.0.5 a5.0.5 g#5.0.5 g5.0.5 f#5.0.5 f5.0.5 e5.0.5 d#5.0.5 d5.0.5 c#5.0.5 c5.0.5 b4.0.5 a#4.0.5 a4.0.5 g#4.0.5 | f#4.1 r.1 f#4.1 r.1 f#5.2 r.2',
      harm: 'r.8 | a#4.1 r.1 a#4.1 r.1 c#5.2 r.2' },
    chords: 'Bm G A F# Bm G Em/F# Bm D A G F# Bm Em G/A F#',
    mel: 'b4.1 d5.1 f#5.1 b5.2 a5.1 f#5.1 d5.1 | g5.2 f#5.1 g5.1 b5.3 g5.1 | a5.2 e5.1 c#5.1 e5.2 a5.2 | a#5.3 c#6.1 f#5.4 |' +
      'b5.1 b5.1 a5.1 b5.1 d6.2 c#6.1 b5.1 | d6.2 b5.1 g5.1 d5.2 g5.2 | e5.1 g5.1 b5.2 a#5.1 f#5.1 c#6.2 | b5.4 r.2 f#5.1 a5.1 |' +
      'a5.2 f#5.1 d5.1 a5.2 d6.2 | c#6.2 a5.1 e5.1 c#6.2 e6.2 | d6.1 c#6.1 b5.1 a5.1 g5.2 b5.2 | a#5.2 f#5.1 c#5.1 f#5.4 |' +
      'd5.1 f#5.1 b5.1 d6.1 f#6.2 d6.2 | e6.2 b5.1 g5.1 e5.2 g5.2 | b5.1 d6.1 g5.2 c#6.1 e6.1 a5.2 | f#6.2 e6.1 c#6.1 a#5.2 c#6.2',
    harm: 'd4.4 f#4.4 | b3.4 d4.4 | c#4.4 e4.4 | a#3.4 c#4.4 | d4.8 | d4.8 | e4.4 c#4.4 | d4.4 f#4.4 |' +
      'f#4.8 | e4.8 | d4.8 | c#4.8 | f#4.8 | e4.8 | d4.4 e4.4 | f#4.4 a#4.4' }, {
    chords: 'D A Bm F#m G D Em/F# G#',
    mel: 'f#5.1 a5.1 d6.1 f#6.1 e6.2 d6.2 | c#6.2 e6.1 c#6.1 a5.2 e5.2 | d6.1 c#6.1 b5.1 a5.1 b5.2 f#5.2 | a5.2 c#6.1 a5.1 f#5.4 |' +
      'g5.1 b5.1 d6.1 g6.1 f#6.2 d6.2 | a5.2 f#5.1 a5.1 d6.4 | e6.1 g6.1 b5.2 a#5.1 c#6.1 f#6.2 | g#5.1 c6.1 d#6.1 f#6.1 g#6.4',
    harm: 'a4.8 | a4.8 | f#4.8 | f#4.8 | b4.8 | a4.8 | g4.4 a#4.4 | c5.8',
    turn: ['f#5.1 a#5.1 c#6.1 e6.1 f#6.4', 'a#4.4 c#5.4', 'F#'] });
  TRACKS.battle = buildTrack(battleSong());
  /* battles with other trainers: the same tune, pushed harder. It opens on a tom run and a snare roll, then a
     chromatic run that climbs where the wild theme's falls; a guitar chugs underneath, the bass is syncopated and
     the drums drive in sixteenths, with a tom fill every eighth bar and a lighter one halfway through. */
  TRACKS.trainer = buildTrack(Object.assign(battleSong(), { bpm: 176, bassPat: [0, 0, 12, 0, 0, 12, 7, 0], dv: 0.055,
    drumPat: 'kxxxsxxkkxxxsxxx|kxxxsxxxkxkxsxxx|kxxxsxxkkxxxsxsx|kxkxsxsxtxtxttss|tttttttttttttttt|ssssssssssssssss|kxxxsxxktxtxsxtt',
    drumSeq: '01060103'.repeat(4),
    intro: { chords: 'Bm F#', drumSeq: '45',
      mel: 'f#4.0.5 g4.0.5 g#4.0.5 a4.0.5 a#4.0.5 b4.0.5 c5.0.5 c#5.0.5 d5.0.5 d#5.0.5 e5.0.5 f5.0.5 f#5.0.5 g5.0.5 g#5.0.5 a5.0.5 | a#5.1 r.1 a#5.1 r.1 f#6.2 r.2',
      harm: 'r.8 | f#4.1 r.1 f#4.1 r.1 c#5.2 r.2' },
    parts: [{ name: 'Guitar', wave: 'pluck', v: 0.045, pat: [0, 0, 12, 0, 7, 0, 12, 0], oct: 3, intro: 'r.8 | f#3.1 f#3.1 r.1 f#3.1 r.1 f#3.1 c#4.1 f#4.1' }] }));
  /* Lodge Leaders: a brassy G minor fanfare over a syncopated bass and a galloping distorted guitar. Scale runs
     sweep up at the end of each half of the tune, toms fill every eighth bar, and the middle section drops back
     and swells until the tune bursts back in a step higher, louder, over a pounding double kick. */
  const leaderSong = longTrack({ bpm: 184, lead: 'p50', mv: 0.065, harmWave: 'p25', hv: 0.03, av: 0.025,
    bassPat: [0, 12, 0, 0, 12, 0, 7, 12], arpPat: [0, 1, 2, 3, 2, 1],
    drumPat: 'kxsxkxsk|kxsxkksx|kxskkxsk|kkskttss|k.s.k.s.|kxsxkxsx|ssssssssssssssss|kkskkksk|tttttttt',
    drumSeq: '0102010301020103' + '44555556' + '77777778',
    dyn: '1 '.repeat(16) + '0.85 0.88 0.92 0.96 1 1.05 1.1 1.15 ' + '1.2 '.repeat(8),
    intro: { chords: 'D D', mel: 'd5.1 d5.1 r.1 d5.1 r.1 d5.1 f#5.1 a5.1 | d6.2 c6.1 a5.1 f#5.1 d5.1 c5.1 a4.1', harm: 'r.8 | a4.2 r.2 f#4.2 r.2' },
    chords: 'Gm Eb F D Gm Eb Cm/D Gm Bb F Eb D Gm Cm Eb/F D',
    mel: 'g4.2 bb4.1 d5.1 g5.3 f5.1 | eb5.2 g5.1 bb5.1 g5.2 eb5.2 | f5.1 a5.1 c6.2 a5.1 f5.1 c5.2 | d5.2 f#5.2 a5.2 c6.2 |' +
      'bb5.2 a5.1 g5.1 d6.3 bb5.1 | c6.2 bb5.1 g5.1 eb5.2 g5.2 | c5.1 eb5.1 g5.2 f#5.1 a5.1 d6.2 | g5.2 a5.0.5 bb5.0.5 c6.0.5 d6.0.5 eb6.0.5 f#6.0.5 g6.1 d6.1 bb5.1 |' +
      'f5.2 d5.1 bb4.1 f5.2 bb5.2 | a5.2 c6.1 a5.1 f5.4 | g5.1 bb5.1 eb6.2 d6.1 c6.1 bb5.2 | a5.2 f#5.2 d5.2 f#5.2 |' +
      'g5.1 bb5.1 d6.1 g6.1 f6.2 d6.2 | eb6.2 c6.1 g5.1 c6.2 eb6.2 | d6.1 bb5.1 g5.2 c6.1 a5.1 f5.2 | d5.0.5 f#5.0.5 a5.0.5 c6.0.5 d6.0.5 f#6.0.5 a6.0.5 c7.0.5 d7.2 c7.1 a6.1',
    harm: 'd4.8 | eb4.8 | f4.8 | f#4.8 | g4.4 bb4.4 | g4.8 | eb4.4 f#4.4 | d4.8 |' +
      'd4.8 | c4.8 | bb3.8 | a3.8 | bb4.8 | c5.8 | bb4.4 a4.4 | a4.8' }, {
    chords: 'Eb F Bb Gm Cm D Gm/F E',
    mel: 'g5.1 bb5.1 eb6.2 d6.1 bb5.1 g5.2 | a5.1 c6.1 f6.2 eb6.1 c6.1 a5.2 | bb5.2 d6.1 f6.1 bb6.4 | bb6.2 a6.1 g6.1 d6.2 bb5.2 |' +
      'c6.1 eb6.1 g6.2 f6.1 eb6.1 c6.2 | a5.2 d6.1 f#6.1 a6.4 | g6.1 f6.1 d6.2 f6.1 eb6.1 c6.2 | b5.1 d6.1 e6.1 g#6.1 b6.4',
    harm: 'bb4.8 | c5.8 | d5.8 | d5.8 | eb5.8 | f#4.8 | bb4.4 a4.4 | g#4.8',
    turn: ['d6.1 c6.1 a5.1 f#5.1 d5.4', 'f#4.4 a4.4', 'D'] });
  // the guitar gallops on each chord's root: a long-short-short rhythm, power chords through the overdrive
  leaderSong.parts = [{ name: 'Guitar', wave: 'drive', v: 0.03, intro: chordRiff('D D', 'R.2 r.2 R.2 r.2', 2),
    mel: chordRiff(leaderSong.chords, 'R.1 R.0.5 R.0.5 R.1 R.0.5 R.0.5 R.1 R.0.5 R.0.5 R.1 R.1', 2) }];
  TRACKS.leader = buildTrack(leaderSong);
  /* Bunyawl's battle (the "Ancient Ones"): a fast, ancient D minor theme with a Phrygian edge, in five parts.
     1. Intro: the didgeridoo and clapsticks alone, then a choir rises in under a long flute call, the toms start
        and the lead races up the scale.
     2. The theme, over pounding tribal drums; the flute sits out the first half, then soars above the second
        while the choir hums the chords low underneath.
     3. The ceremony: a slow, heavy half-time section where the drums drop to toms and clapsticks, the didgeridoo
        leads, the choir sings a chant and the flute answers each line. It ends on a tom fill.
     4. The build: everything drops to a lone drum under a low chant while the flute takes over, wild and
        trilling, climbing higher as the toms gather and the didgeridoo grows more urgent, until a snare roll
        and a flute run up to a high E.
     5. The finale: the theme at full force, doubled an octave down, with the choir high above it and the flute
        crying out over the top. */
  const legendTheme = 'd6.3 a5.1 f5.2 a5.2 | g5.2 eb6.2 d6.1 bb5.1 g5.2 | a5.3 f5.1 d5.2 f5.2 | e5.2 g5.2 c6.2 e6.2 |' +
    'f6.3 e6.1 d6.2 a5.2 | bb5.2 d6.1 f6.1 d6.2 bb5.2 | g5.1 bb5.1 d6.2 c#6.1 e6.1 a5.2 | d6.6 r.2 |' +
    'bb4.2 eb5.2 g5.3 f5.1 | f5.2 a5.2 d6.4 | eb6.2 d6.1 bb5.1 g5.2 bb5.2 | c#6.4 e6.2 a6.2 |' +
    'a6.2 g6.1 f6.1 d6.2 a5.2 | bb5.2 d6.1 g6.1 f6.2 d6.2 | eb6.2 bb5.2 e6.2 c6.2 | a5.1 c#6.1 e6.1 g6.1 a6.4';
  const legendBuild = 'd5.2 a4.2 d5.2 f5.2 | e5.2 d5.2 a4.4 | eb5.2 bb4.2 eb5.2 g5.2 | f5.2 eb5.2 bb4.4 |' +
    'd6.2 a5.2 d6.2 f6.2 | e6.2 d6.2 a5.4 | f6.2 d6.2 bb5.2 d6.2 | a5.1 c#6.1 e6.1 g6.1 a6.4';
  const legendPeak = seqBars(legendTheme, 0, 7) + '| a6.2 g6.1 e6.1 c#6.2 a5.2';
  const rest = n => Array(n).fill('r.8').join('|');
  const legendFlute = rest(8) + '|' +
    'g6.6 f6.1 eb6.1 | f6.4 a6.4 | bb6.4 g6.2 eb6.2 | e6.6 c#6.2 | f6.6 e6.1 d6.1 | d6.4 bb6.4 | bb6.4 g6.4 | a6.2 g6.1 e6.1 c#6.4 |' +
    'r.8 | r.4 a5.2 g5.2 | r.8 | r.4 d6.2 c6.2 | r.8 | r.4 d6.2 bb5.2 | r.8 | r.4 c#6.2 e6.2 |' +
    'd6.3 e6.0.5 f6.0.5 e6.2 d6.2 | a5.4 c6.2 d6.2 | eb6.3 f6.0.5 g6.0.5 f6.2 eb6.2 | bb5.4 d6.2 eb6.2 |' +
    'f6.1 e6.1 f6.1 e6.1 d6.2 a6.2 | a6.1 g6.1 a6.1 g6.1 f6.2 d6.2 | f6.0.5 g6.0.5 a6.0.5 bb6.0.5 d7.2 bb6.2 f6.2 | e6.0.5 f6.0.5 g6.0.5 a6.0.5 c#7.2 e7.2 a6.2 |' +
    'a6.6 g6.1 f6.1 | g6.4 bb6.4 | a6.4 f6.4 | g6.4 e6.4 | f6.2 a6.2 d7.4 | d7.3 c7.1 bb6.2 f6.2 | g6.2 bb6.2 a6.2 c#7.2 | e7.2 c#7.1 a6.1 e6.4';
  const legendChoir = rest(8) + '|' +
    'g4.8 | f4.8 | g4.8 | e4.8 | f4.8 | g4.8 | g4.4 g4.4 | e4.8 |' +
    'd5.4 f5.4 | a5.6 g5.2 | f5.4 d5.4 | bb4.8 | g5.4 bb5.4 | bb5.6 a5.2 | e5.4 c#5.4 | a4.8 |' +
    'a4.8 | a4.8 | bb4.8 | bb4.8 | d5.8 | d5.8 | f5.8 | e5.8 |' +
    'f5.8 | g5.8 | f5.8 | e5.8 | f5.8 | f5.8 | g5.4 e5.4 | e5.8';
  const legendDidge = 'd2.1.5 d2.0.5 d2.1 d2.1 d2.2 f3.1 d2.1', legendDidge2 = 'd2.0.5 d2.0.5 d2.1 f3.1 d2.1 d2.0.5 d2.0.5 d2.1 f3.2', legendDidge3 = 'd2.3 d2.1 f3.2 d2.2';
  const legendHarm = 'd4.4 a4.4 | eb4.4 bb4.4 | d4.4 a4.4 | c4.4 g4.4 | d4.8 | bb3.8 | g4.4 a4.4 | d4.8 |' +
    'eb4.8 | d4.8 | g4.8 | a4.8 | f4.8 | g4.8 | g4.4 g4.4 | c#5.8 |' +
    'd4.8 | a3.8 | d4.8 | f4.8 | d4.8 | bb3.8 | c#4.8 | e4.8 |' +
    'd4.4 a4.4 | d4.4 a4.4 | eb4.4 bb4.4 | eb4.4 bb4.4 | d4.4 a4.4 | d4.4 a4.4 | bb3.4 f4.4 | a3.4 e4.4 |' + seqOctave(legendPeak, -1);
  /* the newer middle of the song:
     the hunt: a fast, stamping D minor chase where the lead drives a riff down D, C and Bb and the flute races in;
     the spirit call: everything falls away to a drone, the choir calls out and the flute answers each line;
     then the whole theme returns three steps higher in F minor;
     the storm: the lead cries the theme's shape over thundering toms while the flute shrieks in trills, swinging
     back onto A for the build. */
  const legendHunt = 'd5.0.5 d5.0.5 f5.1 d5.0.5 d5.0.5 a5.1 g5.1 f5.1 e5.1 f5.1 | a5.1 d6.1 c6.1 a5.1 bb5.1 a5.1 f5.2 |' +
    'c5.0.5 c5.0.5 e5.1 c5.0.5 c5.0.5 g5.1 f5.1 e5.1 d5.1 e5.1 | g5.1 c6.1 bb5.1 g5.1 a5.1 g5.1 e5.2 |' +
    'bb4.0.5 bb4.0.5 d5.1 bb4.0.5 bb4.0.5 f5.1 eb5.1 d5.1 c5.1 d5.1 | f5.1 bb5.1 a5.1 f5.1 g5.1 f5.1 d5.2 |' +
    'a5.0.5 bb5.0.5 c#6.0.5 d6.0.5 e6.1 c#6.1 a5.1 e5.1 c#5.2 | e5.0.5 f5.0.5 g5.0.5 a5.0.5 bb5.0.5 c#6.0.5 d6.0.5 e6.0.5 a6.4';
  const legendHuntFlute = rest(4) + '| d6.0.5 f6.0.5 bb6.0.5 f6.0.5 d6.0.5 f6.0.5 bb6.0.5 d7.0.5 c7.2 bb6.2 | f6.0.5 bb6.0.5 d7.0.5 bb6.0.5 f6.0.5 d6.0.5 bb5.0.5 d6.0.5 f6.4 |' +
    'e6.0.5 a6.0.5 c#7.0.5 a6.0.5 e6.0.5 c#6.0.5 a5.0.5 c#6.0.5 e6.4 | a6.1 g6.1 f6.1 e6.1 c#7.4';
  const legendSpiritChoir = 'a4.2 d5.2 f5.4 | f5.4 e5.4 | d5.2 g5.2 bb5.4 | bb5.4 a5.4 | a4.2 d5.2 f5.4 | a5.4 g5.4 | g5.2 bb5.2 eb5.4 | e5.8';
  const legendSpiritFlute = 'r.8 | r.2 a6.1 g6.1 f6.2 d6.2 | r.8 | r.2 d7.1 c7.1 bb6.2 g6.2 | r.8 | r.2 a6.1 bb6.1 a6.2 f6.2 | r.8 | g6.1 c7.1 e7.2 c7.4';
  const legendStorm = 'f5.2 c6.2 ab5.1 g5.1 f5.2 | c6.3 c#6.1 c6.2 ab5.2 | c#6.2 f6.2 g#6.1 f#6.1 f6.2 | g#6.3 a#6.1 g#6.2 f6.2 |' +
    'a#5.2 c#6.2 f6.1 d#6.1 c#6.2 | f6.3 f#6.1 f6.2 c#6.2 | d6.2 f6.2 bb6.2 a6.1 g6.1 | a6.0.5 g6.0.5 f6.0.5 e6.0.5 d6.0.5 c#6.0.5 bb5.0.5 a5.0.5 e5.4';
  const legendStormFlute = 'r.8 | c7.0.5 c#7.0.5 c7.0.5 c#7.0.5 c7.2 g#6.2 f6.2 | r.8 | g#6.0.5 a#6.0.5 g#6.0.5 a#6.0.5 g#6.2 f6.2 c#6.2 |' +
    'r.8 | f6.0.5 f#6.0.5 f6.0.5 f#6.0.5 f6.2 c#6.2 a#5.2 | d6.1 f6.1 bb6.2 d7.4 | c#7.0.5 bb6.0.5 a6.0.5 g6.0.5 f6.0.5 e6.0.5 d6.0.5 c#6.0.5 a6.4';
  const LEG = { A: 'Dm Eb Dm C Dm Bb Gm/A Dm Eb Dm Eb A Dm Gm Eb/C A', cer: 'Dm Dm Bb Bb Gm Gm A A', hunt: 'Dm Dm C C Bb Bb A A', spirit: 'Dm Dm Gm Gm Dm Dm Eb C',
    storm: 'Fm Fm Db Db Bbm Bbm Bb A', build: 'Dm Dm Eb Eb Dm Dm Bb A', peak: 'Dm Eb Dm C Dm Bb Gm/A A' };
  TRACKS.legend = buildTrack({ bpm: 168, lead: 'p50', mv: 0.07, harmWave: 'triangle', hv: 0.07, av: 0.024, dv: 0.055,
    bassPat: [0, 0, 12, 0, 0, 12, 0, 7], arpPat: [0, 2, 3, 5],
    drumPat: 'kxckskcx|kkcxskcs|kxckskct|kkcsttts|k..tk..t|k.tkt.tk|kkcskkcs|ssssssssssssssss|kkcsktcs|tttttttt|c.c.c.c.|k..c..t.|t..ct..c',
    drumSeq: '0123012301230123' + 'bcbcbcb9' + '66666669' + 'bababab9' + '0123012301230123' + '39393937' + '44550167' + '81818189',
    dyn: '1 '.repeat(16) + '0.8 '.repeat(8) + '1.05 '.repeat(8) + '0.75 0.75 0.78 0.8 0.84 0.88 0.94 1 ' + '1.1 '.repeat(16) + '1.15 '.repeat(8) +
      '0.5 0.57 0.65 0.74 0.84 0.95 1.07 1.18 ' + '1.25 '.repeat(8),
    intro: { chords: 'Dm Dm Dm Eb', drumSeq: 'aa57',
      mel: 'r.8 | r.8 | r.8 | d5.0.5 eb5.0.5 f5.0.5 g5.0.5 a5.0.5 bb5.0.5 c6.0.5 d6.0.5 eb6.4', harm: 'r.8 | r.8 | a3.8 | bb3.8' },
    chords: [LEG.A, LEG.cer, LEG.hunt, LEG.spirit, chordShift(LEG.A, 3), LEG.storm, LEG.build, LEG.peak].join(' '),
    mel: [legendTheme, rest(8), legendHunt, rest(8), seqShift(legendTheme, 3), legendStorm, legendBuild, legendPeak].join('|'),
    harm: [seqBars(legendHarm, 0, 24), 'a4.8 | f4.8 | g4.8 | e4.8 | f4.8 | d4.8 | e4.8 | e4.8', 'd4.8 | d4.8 | d4.8 | d4.8 | d4.8 | d4.8 | eb4.8 | e4.8',
      seqShift(seqBars(legendHarm, 0, 16), 3), 'g#4.8 | g#4.8 | f4.8 | f4.8 | f4.8 | f4.8 | f4.8 | e4.8', seqBars(legendHarm, 24, 40)].join('|'),
    parts: [
      { name: 'Flute', wave: 'flute', v: 0.08, intro: 'r.8 | r.8 | a5.8 | bb5.8',
        mel: [seqBars(legendFlute, 0, 24), legendHuntFlute, legendSpiritFlute, seqShift(seqBars(legendFlute, 0, 16), 3), legendStormFlute, seqBars(legendFlute, 24, 40)].join('|') },
      { name: 'Choir', wave: 'choir', v: 0.1, intro: 'r.8 | r.8 | d5.8 | eb5.8',
        mel: [seqBars(legendChoir, 0, 24), 'd4.8 | d4.8 | e4.8 | e4.8 | d4.8 | d4.8 | e4.8 | c#4.8', legendSpiritChoir, seqShift(seqBars(legendChoir, 0, 16), 3),
          'c5.8 | c5.8 | c#5.8 | c#5.8 | c#5.8 | c#5.8 | d5.8 | c#5.8', seqBars(legendChoir, 24, 40)].join('|') },
      { name: 'Didgeridoo', wave: 'didge', v: 0.06, intro: rep(legendDidge, 4),
        mel: [rep(legendDidge, 16), rep(legendDidge3, 8), rep(legendDidge2, 8), rep(legendDidge3, 6), rest(2), rep(seqShift(legendDidge, 3), 16),
          rep(seqShift(legendDidge2, 3), 7), rest(1), rep(legendDidge2, 8), rep(legendDidge, 8)].join('|') }] });
  /* Thylarion's battle: full-on heavy metal in E minor at 196 BPM, built on a heavy, double-tracked rhythm
     guitar (the 'metal' voice) that palm-mutes its fast notes into chugs.
     1. Intro: a lead guitar howls with feedback, the rhythm guitar starts chugging a low E, a snare roll builds,
        and the band slams three hits before the riff.
     2. The riff: the rhythm guitar alone up front, chugging sixteenths on E that kick up to a Phrygian F and the
        octave, over a thrash skank beat, with pinch-harmonic squeals from the lead.
     3. The theme: a galloping rhythm under double-kick drums while the lead sings the melody, then the second
        half tremolo-picked by twin leads over a blast beat.
     4. The solo: the rhythm guitar tremolo-chugs every chord while the lead shreds: pentatonic runs, arpeggio
        sweeps through C and D, and a long wailing B.
     5. The breakdown: hardcore half-time, stop-start chugs grinding between E and F with squeals over the top,
        then the guitars build and the twin leads climb into a snare roll...
     6. The finale: the second half of the theme at full force over a blast beat, the twin leads in harmony, a fuzz
        guitar doubling it an octave down, and a harmonised run tumbling back to the riff.
     It runs about two minutes: between those parts come a thrash verse (a faster riff with the lead snarling fills in
     its gaps), a galloping twin-guitar harmony section, a shred trade (the two leads swapping two-bar licks), a
     hardcore two-step with a big chant-like melody, a blast-beat section with tremolo-picked twin leads, and a slow
     doom ending where huge ringing chords hold under a wailing lead before it all rolls back to the riff. */
  // tremolo picking: every note of a quarter or longer becomes a run of sixteenths on the same note
  const trem = s => s.replace(/\b([a-g](?:#|b)?\d)\.(\d+(?:\.\d+)?)/g, (m0, n, l) => +l >= 2 ? Array(Math.round(+l * 2)).fill(n + '.0.5').join(' ') : m0);
  const thyTheme = 'e5.2 b4.1 e5.1 g5.2 f#5.1 e5.1 | g5.2 e5.1 c5.1 g5.3 a5.1 | f#5.1 a5.1 d6.2 c6.1 a5.1 f#5.2 | g5.3 f#5.1 e5.4 |' +
    'e5.1 g5.1 b5.2 a5.1 g5.1 e5.2 | c6.2 b5.1 a5.1 g5.2 e5.2 | d6.1 c6.1 a5.1 f#5.1 d5.1 f#5.1 a5.2 | b5.0.5 a5.0.5 g5.0.5 f#5.0.5 d#5.1 f#5.1 b5.4 |' +
    'e6.2 d6.1 c6.1 g5.2 e5.2 | f#6.2 e6.1 d6.1 a5.2 f#5.2 | d6.1 b5.1 f#5.2 b5.2 d6.2 | e6.3 d6.1 b5.2 g5.2 |' +
    'c6.2 a5.1 e5.1 a5.2 c6.2 | e6.2 c6.1 g5.1 c6.2 e6.2 | d#6.2 f#6.1 d#6.1 b5.2 f#5.2 | b4.0.5 c#5.0.5 d#5.0.5 e5.0.5 f#5.0.5 g5.0.5 a5.0.5 b5.0.5 d#6.4';
  const thyTwin = 'c6.2 b5.1 a5.1 e5.2 c5.2 | d6.2 c6.1 b5.1 f#5.2 d5.2 | f#5.1 d5.1 b4.2 d5.2 f#5.2 | b5.3 a5.1 g5.2 e5.2 |' +
    'a5.2 e5.1 c5.1 e5.2 a5.2 | c6.2 g5.1 e5.1 g5.2 c6.2 | b5.2 d#6.1 b5.1 f#5.2 d#5.2';
  const thySolo = 'e5.0.5 g5.0.5 c6.0.5 e6.0.5 g6.1 e6.1 c6.0.5 d6.0.5 e6.0.5 g6.0.5 e6.2 | f#6.1 a6.1 f#6.0.5 e6.0.5 d6.1 a5.2 d6.0.5 e6.0.5 f#6.1 |' +
    'g6.3 f#6.0.5 e6.0.5 b5.2 e6.2 | e6.0.5 d6.0.5 b5.0.5 a5.0.5 g5.0.5 a5.0.5 b5.0.5 d6.0.5 e6.4 |' +
    'g6.0.5 e6.0.5 c6.0.5 g5.0.5 e6.0.5 c6.0.5 g5.0.5 e5.0.5 c6.2 g6.2 | a6.0.5 f#6.0.5 d6.0.5 a5.0.5 f#6.0.5 d6.0.5 a5.0.5 f#5.0.5 d6.2 a6.2 |' +
    'b6.3 a6.0.5 g6.0.5 f#6.2 d#6.2 | f#6.0.5 d#6.0.5 b5.0.5 a5.0.5 f#5.0.5 d#5.0.5 b4.0.5 d#5.0.5 f#5.4';
  const thyRiffLead = 'r.8 | r.6 b6.2 | r.8 | r.4 c7.2 a6.2 | r.8 | r.6 b6.2 | r.8 | b5.0.5 c6.0.5 d#6.0.5 e6.0.5 f#6.0.5 g6.0.5 a6.0.5 b6.0.5 b6.4';
  const thyRiffTwin = rest(7) + '| g5.0.5 a5.0.5 b5.0.5 c#6.0.5 d#6.0.5 e6.0.5 f#6.0.5 g6.0.5 f#6.4';
  const thyBreak = 'r.8 | r.4 c7.4 | r.6 b6.2 | r.4 c7.2 a6.2 | a5.2 c6.2 e6.2 a6.2 | g6.2 e6.2 c6.2 a5.2 |' +
    'b5.1 d#6.1 f#6.1 b6.1 a6.1 f#6.1 d#6.1 b5.1 | b5.0.5 c6.0.5 d#6.0.5 e6.0.5 f#6.0.5 g6.0.5 a6.0.5 a#6.0.5 b6.4';
  const thyBreakTwin = 'r.8 | r.8 | r.8 | r.8 | e5.2 a5.2 c6.2 e6.2 | e6.2 c6.2 a5.2 e5.2 |' +
    'f#5.1 b5.1 d#6.1 f#6.1 f#6.1 d#6.1 b5.1 f#5.1 | g5.0.5 a5.0.5 b5.0.5 c#6.0.5 d#6.0.5 e6.0.5 f#6.0.5 g6.0.5 f#6.4';
  const thyFinale = seqBars(thyTheme, 8, 15) + '| f#6.0.5 e6.0.5 d#6.0.5 c#6.0.5 b5.0.5 a5.0.5 g5.0.5 f#5.0.5 d#5.4';
  const thyFinaleTwin = thyTwin + '| d#6.0.5 c#6.0.5 b5.0.5 a5.0.5 g5.0.5 f#5.0.5 e5.0.5 d#5.0.5 b4.4';
  const THY = { riff: 'Em Em Em F Em Em C B', A: 'Em C D Em Em C D B C D Bm Em Am C B B', solo: 'C D Em Em C D B B', brk: 'Em F Em F Am Am B B', fin: 'C D Bm Em Am C B B',
    verse: 'Em F Em F Em G A B', harm: 'Em C G D Em C D B', trade: 'Am Am Em Em C C B B', gang: 'Em Em C B Em Em C B', blast: 'Em C Am B Em C D B', doom: 'Em Em C C Am Am B B' };
  // the thrash verse: the lead snarls fills into the gaps of the riff, then arpeggios climb with the twin a third below
  const thyVerse = 'r.8 | r.4 c6.0.5 a5.0.5 f5.0.5 c5.0.5 f5.2 | r.8 | r.4 f6.0.5 c6.0.5 a5.0.5 f5.0.5 a5.2 | e6.1 b5.1 g5.1 e5.1 g5.1 b5.1 e6.2 |' +
    'g6.1 d6.1 b5.1 g5.1 b5.1 d6.1 g6.2 | a6.1 e6.1 c#6.1 a5.1 c#6.1 e6.1 a6.2 | b6.0.5 a6.0.5 f#6.0.5 d#6.0.5 b5.0.5 a5.0.5 f#5.0.5 d#5.0.5 b5.4';
  const thyVerseTwin = rest(4) + '| b5.1 g5.1 e5.1 b4.1 e5.1 g5.1 b5.2 | d6.1 b5.1 g5.1 d5.1 g5.1 b5.1 d6.2 | e6.1 c#6.1 a5.1 e5.1 a5.1 c#6.1 e6.2 |' +
    'f#6.0.5 d#6.0.5 b5.0.5 a5.0.5 f#5.0.5 d#5.0.5 b4.0.5 a4.0.5 f#5.4';
  // the twin-guitar harmony section: a galloping melody played in thirds
  const thyHarm = 'b5.1 b5.0.5 b5.0.5 e6.1 b5.0.5 b5.0.5 g6.1 f#6.1 e6.2 | c6.1 c6.0.5 c6.0.5 e6.1 c6.0.5 c6.0.5 g6.1 f#6.1 e6.2 |' +
    'd6.1 d6.0.5 d6.0.5 g6.1 d6.0.5 d6.0.5 b6.1 a6.1 g6.2 | a6.2 f#6.1 d6.1 a5.2 d6.2 | g6.1 f#6.1 e6.1 b5.1 e6.1 f#6.1 g6.2 |' +
    'e6.1 d6.1 c6.1 g5.1 c6.1 d6.1 e6.2 | f#6.1 e6.1 d6.1 a5.1 d6.1 e6.1 f#6.2 | d#6.0.5 e6.0.5 f#6.0.5 g6.0.5 a6.0.5 b6.0.5 c7.0.5 d#7.0.5 b6.4';
  const thyHarmTwin = 'g5.1 g5.0.5 g5.0.5 b5.1 g5.0.5 g5.0.5 e6.1 d6.1 b5.2 | g5.1 g5.0.5 g5.0.5 c6.1 g5.0.5 g5.0.5 e6.1 d6.1 c6.2 |' +
    'b5.1 b5.0.5 b5.0.5 d6.1 b5.0.5 b5.0.5 g6.1 f#6.1 d6.2 | f#6.2 d6.1 a5.1 f#5.2 a5.2 | e6.1 d6.1 b5.1 g5.1 b5.1 d6.1 e6.2 |' +
    'c6.1 b5.1 g5.1 e5.1 g5.1 b5.1 c6.2 | d6.1 c6.1 a5.1 f#5.1 a5.1 c6.1 d6.2 | b5.0.5 c6.0.5 d#6.0.5 e6.0.5 f#6.0.5 g6.0.5 a6.0.5 b6.0.5 f#6.4';
  // the shred trade: the leads swap two-bar licks (each rests while the other plays), then shred together
  const thyTrade = 'a5.0.5 c6.0.5 e6.0.5 a6.0.5 c7.0.5 a6.0.5 e6.0.5 c6.0.5 a5.0.5 c6.0.5 e6.0.5 a6.0.5 g6.1 e6.1 |' +
    'a6.0.5 g6.0.5 e6.0.5 d6.0.5 c6.0.5 b5.0.5 a5.0.5 g5.0.5 a5.4 | r.8 | r.8 |' +
    'c6.0.5 e6.0.5 g6.0.5 c7.0.5 e7.0.5 c7.0.5 g6.0.5 e6.0.5 c6.0.5 e6.0.5 g6.0.5 c7.0.5 b6.1 g6.1 |' +
    'c7.0.5 b6.0.5 g6.0.5 f#6.0.5 e6.0.5 d6.0.5 c6.0.5 b5.0.5 c6.4 |' +
    'b5.0.5 d#6.0.5 f#6.0.5 b6.0.5 d#7.0.5 b6.0.5 f#6.0.5 d#6.0.5 b5.0.5 d#6.0.5 f#6.0.5 b6.0.5 a6.1 f#6.1 | b6.3 a6.0.5 g6.0.5 f#6.2 d#6.2';
  const thyTradeTwin = 'r.8 | r.8 | e5.0.5 g5.0.5 b5.0.5 e6.0.5 g6.0.5 e6.0.5 b5.0.5 g5.0.5 e5.0.5 g5.0.5 b5.0.5 e6.0.5 d6.1 b5.1 |' +
    'e6.0.5 d6.0.5 b5.0.5 a5.0.5 g5.0.5 f#5.0.5 e5.0.5 d5.0.5 e5.4 | r.8 | r.8 |' +
    'g5.0.5 b5.0.5 d#6.0.5 g6.0.5 b6.0.5 g6.0.5 d#6.0.5 b5.0.5 g5.0.5 b5.0.5 d#6.0.5 g6.0.5 f#6.1 d#6.1 | g6.3 f#6.0.5 e6.0.5 d#6.2 b5.2';
  // the hardcore two-step: a big chant-like tune, doubled an octave down the second time
  const thyGang = 'e5.2 e5.2 g5.2 e5.2 | b5.2 a5.2 g5.2 e5.2 | c6.2 b5.2 g5.2 e5.2 | d#6.2 b5.2 f#5.4';
  // the blast section (tremolo-picked) and the doom ending
  const thyBlast = 'e6.4 g6.4 | e6.4 c6.4 | a5.4 c6.4 | b5.4 d#6.4 | e6.4 b6.4 | g6.4 e6.4 | f#6.4 a6.4 | f#6.4 d#6.4';
  const thyBlastTwin = 'b5.4 e6.4 | c6.4 g5.4 | e5.4 a5.4 | f#5.4 b5.4 | b5.4 g6.4 | e6.4 c6.4 | d6.4 f#6.4 | d#6.4 b5.4';
  const thyDoom = 'b6.8 | g6.4 e6.4 | c7.8 | g6.4 e6.4 | a6.8 | c7.4 e7.4 | d#7.8 | f#6.0.5 e6.0.5 d#6.0.5 c6.0.5 b5.0.5 a5.0.5 g5.0.5 f#5.0.5 d#5.4';
  const thyDoomTwin = 'g6.8 | e6.4 b5.4 | g6.8 | e6.4 c6.4 | e6.8 | a6.4 c7.4 | b6.8 | d#6.0.5 c6.0.5 b5.0.5 a5.0.5 g5.0.5 f#5.0.5 e5.0.5 d#5.0.5 b4.4';
  /* rhythm guitar riffs, one bar each (R the chord's root, H a half step up, O the octave). Anything shorter than a
     quarter note is palm-muted, so the sixteenths and eighths chug and the longer notes ring out. */
  const THY_RIFF = {
    main: 'R.0.5 R.0.5 R.0.5 R.0.5 H.1 R.0.5 R.0.5 R.0.5 R.0.5 O.1 H.1 R.1',
    gallop: 'R.2 R.0.5 R.0.5 R.1 R.0.5 R.0.5 R.1 R.0.5 R.0.5 R.1',
    chug: Array(16).fill('R.0.5').join(' '),
    brk: 'R.1 r.0.5 R.0.5 r.1 R.0.5 R.0.5 r.1 R.1 H.2',
    thrash: 'R.0.5 R.0.5 O.0.5 R.0.5 R.0.5 H.0.5 R.0.5 R.0.5 R.0.5 R.0.5 O.0.5 R.0.5 H.1 R.1',
    twostep: 'R.1 r.1 R.0.5 R.0.5 r.1 R.1 r.1 O.1 H.1',
    doom: 'R.4 R.4' };
  TRACKS.thylarion = buildTrack({ bpm: 196, lead: 'guitar', mv: 0.034, arp: false, dv: 0.065, bv: 0.15,
    bassPat: [0, 0, 0, 0, 0, 0, 0, 0],
    // 0 thrash skank, 1 double kick, 2 blast beat, 3 breakdown, 4 fill, 5 snare roll, 6 silence, 7 lone kick,
    // 8 a building double kick, 9 the intro's three hits, a double kick into a fill, b hardcore two-step, c doom half time
    drumPat: 'ksksksks|kkkkskkkkkkkskkk|ksksksksksksksks|k..k..kks.k.k...|kkssttttkkssttss|ssssssssssssssss|........|k.......|kkkkkkkkssssssss|k.k.k.ss|kkkkskkkkkkkskss|k.sk.ks.|k...s...',
    // riff, theme, verse, solo, harmony, trade, breakdown, two-step, blast, finale, doom
    drumSeq: '00000004' + '1111111a22222224' + '00000004' + '11111114' + '1111111a' + '11111114' + '33338885' + 'bbbbbbb4' + '22222224' + '22222224' + 'ccccccc5',
    dyn: '1 '.repeat(24) + '1.05 '.repeat(16) + '1.1 '.repeat(16) + '0.9 0.9 0.9 0.9 0.95 1.02 1.1 1.18 ' + '1.1 '.repeat(8) + '1.2 '.repeat(8) + '1.25 '.repeat(8) + '1.2 '.repeat(8),
    intro: { chords: 'Em Em Em Em', drumSeq: '6759',
      mel: 'b6.8 | r.8 | r.8 | r.6 b5.0.5 c6.0.5 d#6.0.5 e6.0.5' },
    chords: ['riff', 'A', 'verse', 'solo', 'harm', 'trade', 'brk', 'gang', 'blast', 'fin', 'doom'].map(k => THY[k]).join(' '),
    mel: [thyRiffLead, seqBars(thyTheme, 0, 8), trem(seqBars(thyTheme, 8, 16)), thyVerse, thySolo, thyHarm, thyTrade, thyBreak,
      thyGang + '|' + seqOctave(thyGang, 1), trem(thyBlast), thyFinale, thyDoom].join('|'),
    parts: [
      { name: 'Guitar', wave: 'metal', v: 0.037, intro: 'r.8 |' + chordRiff('Em Em', THY_RIFF.chug, 2) + '|' + chordRiff('Em', 'R.1 r.1 R.1 r.1 H.1 H.1 R.2', 2),
        mel: [chordRiff(THY.riff, THY_RIFF.main, 2), chordRiff(THY.A, THY_RIFF.gallop, 2), chordRiff(THY.verse, THY_RIFF.thrash, 2), chordRiff(THY.solo, THY_RIFF.chug, 2),
          chordRiff(THY.harm, THY_RIFF.gallop, 2), chordRiff(THY.trade, THY_RIFF.chug, 2), chordRiff('Em F Em F', THY_RIFF.brk, 2), chordRiff('Am Am B B', THY_RIFF.chug, 2),
          chordRiff(THY.gang, THY_RIFF.twostep, 2), chordRiff(THY.blast, THY_RIFF.chug, 2), chordRiff(THY.fin, THY_RIFF.gallop, 2), chordRiff(THY.doom, THY_RIFF.doom, 2)].join('|') },
      { name: 'Twin', wave: 'guitar', v: 0.025, intro: 'e6.8 | r.8 | r.8 | r.8',
        mel: [thyRiffTwin, rest(8), trem(thyTwin), 'b4.0.5 c#5.0.5 d#5.0.5 e5.0.5 f#5.0.5 g5.0.5 a5.0.5 b5.0.5 b5.4', thyVerseTwin, rest(8), thyHarmTwin, thyTradeTwin,
          thyBreakTwin, rest(4), thyGang, trem(thyBlastTwin), thyFinaleTwin, thyDoomTwin].join('|') },
      { name: 'Fuzz', wave: 'fuzz', v: 0.022, mel: [rest(80), seqOctave(thyFinale, -1), seqOctave(thyDoom, -1)].join('|') }] });
  // Snare Gang scenes (a grunt turning up to cause trouble, and their hideout): a sneaky F minor spy tune over a creeping chromatic bass
  TRACKS.sneak = buildTrack(longTrack({ bpm: 158, mv: 0.065, harmWave: 'p50', hv: 0.035, av: 0.016, bassPat: [0, 12, 0, 11, 0, 10, 0, 9],
    drumPat: 'kxsxkxsk|kxskkxsx',
    intro: { chords: 'C C', mel: 'c5.1 r.1 c5.1 db5.1 r.1 c5.1 b4.1 r.1 | c5.1 c5.1 r.1 e5.1 g5.1 r.1 c6.2', harm: 'r.8 | e4.1 e4.1 r.1 g4.1 bb4.1 r.1 e5.2' },
    chords: 'Fm Fm Db C Fm Fm Bbm/C Fm Ab Eb Db C Fm Bbm Db/C C',
    mel: 'f5.1 r.1 ab5.1 f5.1 c6.2 bb5.1 ab5.1 | g5.1 ab5.1 g5.1 f5.1 e5.2 f5.2 | f5.1 r.1 ab5.1 f5.1 db6.2 c6.1 bb5.1 | c6.3 bb5.1 g5.2 e5.2 |' +
      'f5.1 f5.1 r.1 ab5.1 r.1 c6.1 r.1 f6.1 | e6.1 eb6.1 db6.1 c6.1 b5.2 c6.2 | db6.2 bb5.2 e5.2 g5.2 | f5.4 r.2 c5.1 eb5.1 |' +
      'ab5.2 c6.1 ab5.1 eb5.2 ab5.2 | g5.2 bb5.1 g5.1 eb5.4 | f5.1 ab5.1 db6.2 c6.1 db6.1 f6.2 | e6.2 c6.1 g5.1 e5.2 g5.2 |' +
      'ab5.1 g5.1 f5.1 e5.1 f5.2 c6.2 | db6.2 c6.1 bb5.1 f5.4 | f5.1 ab5.1 db6.2 c6.1 bb5.1 g5.2 | e5.1 g5.1 bb5.1 c6.1 e6.4',
    harm: 'ab4.1 r.3 ab4.1 r.3 | ab4.1 r.3 g4.1 r.3 | ab4.1 r.3 f4.1 r.3 | g4.1 r.3 e4.1 r.3 | ab4.1 r.3 ab4.1 r.3 | ab4.1 r.3 g4.1 r.3 | f4.1 r.3 e4.1 r.3 | ab4.1 r.3 c4.1 r.3 |' +
      'c5.1 r.3 c5.1 r.3 | bb4.1 r.3 g4.1 r.3 | ab4.1 r.3 f4.1 r.3 | g4.1 r.3 e4.1 r.3 | ab4.1 r.3 c5.1 r.3 | f4.1 r.3 db5.1 r.3 | ab4.1 r.3 g4.1 r.3 | e4.1 r.3 bb4.1 r.3' }, {
    chords: 'Db Eb Ab Fm Bbm C Fm D',
    mel: 'f5.1 r.1 ab5.1 f5.1 db6.2 c6.1 ab5.1 | g5.1 r.1 bb5.1 g5.1 eb6.2 db6.1 bb5.1 | c6.2 ab5.1 eb5.1 ab5.2 c6.2 | c6.1 b5.1 c6.1 ab5.1 f5.4 |' +
      'bb5.1 r.1 db6.1 bb5.1 f6.2 eb6.1 db6.1 | e6.1 c6.1 g5.1 e5.1 c5.4 | f5.1 ab5.1 c6.1 f6.1 e6.1 eb6.1 d6.1 db6.1 | c6.1 d6.1 f#6.1 a6.1 d6.4',
    harm: 'ab4.1 r.3 f4.1 r.3 | bb4.1 r.3 g4.1 r.3 | c5.1 r.3 ab4.1 r.3 | ab4.1 r.3 c5.1 r.3 | db5.1 r.3 bb4.1 r.3 | e4.1 r.3 g4.1 r.3 | ab4.1 r.3 c5.1 r.3 | f#4.1 r.3 c5.1 r.3',
    turn: ['e5.1 g5.1 bb5.1 c6.1 e6.4', 'e4.1 r.3 bb4.1 r.3', 'C'] }));
  // Snare Gang grunts and admins: a hard-driving F# minor battle theme (this was Crake's until he got his own)
  TRACKS.snare = buildTrack(longTrack({ bpm: 182, mel: battleMel, tr: -3, chords: battleChords, drive: true, drums: true, snare: true, mv: 0.08, av: 0.035 }, {
    chords: 'Dm G C Am F Dm E F#',
    mel: 'd5.1 f5.1 a5.1 d6.1 c6.2 a5.2 | b5.1 d6.1 g5.1 b5.1 d6.2 b5.2 | c6.1 e6.1 g6.2 e6.1 c6.1 g5.2 | a5.2 c6.1 a5.1 e5.4 |' +
      'f5.1 a5.1 c6.1 f6.1 e6.2 c6.2 | d6.2 a5.1 f5.1 d5.4 | e5.1 g#5.1 b5.1 e6.1 d6.2 b5.2 | f#5.1 a#5.1 c#6.1 e6.1 f#6.4',
    turn: ['e6.1 d6.1 b5.1 g#5.1 e5.4', '', 'E'] }));
  /* Crake: an uneasy C# minor theme that never settles, heard whenever he turns up. The Phrygian D and the G chord
     a tritone away from home pull it off balance, the drums lurch in 3+3+2, the arpeggio keeps tumbling downwards
     and the bass grinds a half step and a tritone at the end of every bar. It opens on a heartbeat, a rising run
     and a falling diminished cascade. After the theme the heartbeat comes back alone, quickens, climbs A, Bb, B in
     lurching arpeggios as the volume swells, slides down chromatically over a snare roll and crashes back into the
     theme, louder and doubled. It moves slowly and heavily, the lead echoes behind itself, and a low distorted
     guitar holds each chord underneath like a growl. (His battles have their own theme: league.js.) */
  const crakeTheme = 'c#5.1 d5.1 c#5.1 g#5.3 a5.1 g#5.1 | f#5.2 a5.1 d6.3 c#6.1 a5.1 | g#5.1 e5.1 c#5.1 e5.1 g#5.2 c#6.2 | b5.2 d6.1 b5.1 g5.2 d5.2 |' +
    'c#6.1 c6.1 c#6.1 e6.3 d#6.1 c#6.1 | c#6.2 a5.1 e5.1 a5.2 c#6.2 | f#5.1 a5.1 c#6.2 c6.1 d#6.1 g#6.2 | c#6.4 r.1 g#4.1 c#5.1 e5.1 |' +
    'e6.6 d#6.1 e6.1 | c6.6 b5.1 c6.1 | c#6.4 a5.2 f#5.2 | d6.4 b5.2 g5.2 |' +
    'a5.1 d6.1 f#6.2 e6.1 d6.1 a5.2 | g#5.1 c#6.1 e6.2 d#6.1 c#6.1 g#5.2 | a#5.1 d#6.1 g6.2 f#6.1 d#6.1 a#5.2 | g#5.1 c6.1 d#6.1 f#6.1 g#6.4';
  const crakePeak = seqBars(crakeTheme, 0, 7) + '|' + seqBars(crakeTheme, 15, 16);
  const crakeChords = 'C#m D C#m G C#m A F#m/G# C#m A G# F#m G D C#m Eb G#' + ' C#m G C#m G A Bb B G#' + ' C#m D C#m G C#m A F#m/G# G#';
  TRACKS.boss = buildTrack({ bpm: 132, lead: 'p50', mv: 0.07, harmWave: 'p12', hv: 0.035, av: 0.022, dv: 0.05, leadEcho: [0.34, 0.3, 2],
    parts: [{ name: 'Guitar', wave: 'drive', v: 0.018, intro: chordRiff('C#m G C#m G#', 'R.8', 2), mel: chordRiff(crakeChords, 'R.8', 2) }],
    bassPat: [0, 12, 0, 0, 12, 0, 13, 6], arpPat: [5, 4, 3, 2, 1, 0, 1, 2],
    drumPat: 'kxskxskx|kxskxsks|kxskxskx|ksksssss|k.......|k..k..k.|k.sk.sk.|ksskssks|ssssssssssssssss|kkskksks',
    drumSeq: '0123012301230123' + '44556078' + '91919193',
    dyn: '1 '.repeat(16) + '0.5 0.56 0.64 0.72 0.82 0.93 1.05 1.18 ' + '1.25 '.repeat(8),
    intro: { chords: 'C#m G C#m G#',
      mel: 'c#4.1 r.1 c#4.1 r.1 c#4.1 d4.1 c#4.1 r.1 | g4.1 r.1 g4.1 r.1 g4.1 g#4.1 g4.1 r.1 |' +
        'c#5.0.5 d#5.0.5 e5.0.5 f#5.0.5 g#5.0.5 a5.0.5 b5.0.5 c6.0.5 c#6.4 | d6.0.5 b5.0.5 g#5.0.5 f5.0.5 d5.0.5 b4.0.5 g#4.0.5 f4.0.5 g#4.2 r.2',
      harm: 'c#4.8 | d4.8 | e4.8 | c4.8' },
    chords: crakeChords,
    mel: crakeTheme + '|' +
      'c#5.1 r.1 c#5.1 r.1 c#5.1 d5.1 c#5.1 r.1 | g5.1 r.1 g5.1 r.1 g5.1 g#5.1 g5.1 r.1 |' +
      'c#5.1 d5.1 c#5.1 d5.1 e5.1 d5.1 c#5.1 d5.1 | g5.1 g#5.1 g5.1 g#5.1 a5.1 g#5.1 g5.1 g#5.1 |' +
      'a5.1 c#6.1 e6.1 a5.1 c#6.1 e6.1 a5.1 c#6.1 | bb5.1 d6.1 f6.1 bb5.1 d6.1 f6.1 bb5.1 d6.1 |' +
      'b5.1 d#6.1 f#6.1 b5.1 d#6.1 f#6.1 b5.1 d#6.1 | g#6.4 g6.0.5 f#6.0.5 f6.0.5 e6.0.5 d#6.0.5 d6.0.5 c#6.0.5 c6.0.5 |' + crakePeak,
    harm: 'g#4.8 | a4.8 | g#4.8 | g4.4 b4.4 | e4.8 | e4.8 | f#4.4 g#4.4 | g#4.8 |' +
      'c#5.8 | c5.8 | a4.8 | b4.8 | f#4.8 | e4.8 | d#4.8 | d#4.4 c5.4 |' +
      'c#4.8 | d4.8 | e4.8 | d4.8 | e4.8 | f4.8 | f#4.8 | g#4.4 c5.4 |' + seqOctave(crakePeak, -1) });
  /* Jarrah, your rival: Aussie pub rock in E dorian with a didgeridoo, clapsticks and a chugging guitar, about two
     minutes long. It opens on the didgeridoo and clapsticks alone before the guitar kicks in. After the theme comes
     a big singalong in G; then the dare, a stomping call-and-answer tune; a fuzz guitar solo; a breakdown where the
     didgeridoo and clapsticks take over while the lead climbs back in; the theme again a whole step up with the fuzz
     doubling it; "last orders", a big chant in F# minor with the fuzz singing harmony; and finally the climb, where
     it strips back to the didgeridoo and climbs riff by riff to a tom fill and back to the top. */
  const rivalDidge = 'e2.1.5 e2.0.5 e2.1 e2.1 e2.1.5 e2.0.5 g3.1 e2.1', rivalDidge2 = 'e2.1 e2.1 e2.0.5 e2.0.5 e2.1 e2.1 g3.0.5 g3.0.5 e2.2';
  const rivalDare = 'e5.1 r.1 e5.1 g5.1 r.1 e5.1 b5.2 | a5.1 r.1 a5.1 c#6.1 r.1 a5.1 e6.2 | g6.1 f#6.1 e6.1 d6.1 e6.2 b5.2 | c#6.1 b5.1 a5.1 g5.1 a5.4 |' +
    'd6.1 r.1 d6.1 b5.1 r.1 g5.1 d6.2 | f#6.1 r.1 f#6.1 d6.1 r.1 a5.1 f#6.2 | e6.1 c#6.1 a5.1 c#6.1 e6.1 a6.1 g6.1 e6.1 | f#6.1 d#6.1 b5.1 a5.1 f#5.2 b5.2';
  const rivalSolo = 'e5.0.5 g5.0.5 a5.0.5 b5.0.5 d6.1 b5.1 e6.2 g5.2 | c#6.1 e6.1 a6.2 g6.0.5 e6.0.5 c#6.1 a5.2 | b5.0.5 d6.0.5 e6.0.5 g6.0.5 b6.2 a6.1 g6.1 e6.2 |' +
    'a6.1 g6.0.5 e6.0.5 c#6.1 e6.1 a6.4 | e6.0.5 g6.0.5 c7.0.5 g6.0.5 e6.0.5 c6.0.5 g5.0.5 c6.0.5 e6.4 | f#6.0.5 a6.0.5 d7.0.5 a6.0.5 f#6.0.5 d6.0.5 a5.0.5 d6.0.5 f#6.4 |' +
    'b6.3 a6.0.5 f#6.0.5 d#6.2 b5.2 | f#6.0.5 e6.0.5 d#6.0.5 c#6.0.5 b5.0.5 a5.0.5 f#5.0.5 d#5.0.5 b5.4';
  const rivalBreak = rest(4) + '| e5.2 g5.2 c6.2 e6.2 | g6.2 e6.2 c6.2 g5.2 | f#6.2 d6.2 a5.2 f#5.2 | c#6.1 f6.1 g#6.1 c#7.1 g#6.1 f6.1 c#6.2';
  const rivalLast = 'f#5.2 a5.2 c#6.4 | d6.2 f#6.2 a6.4 | g#6.2 e6.2 b5.4 | a6.3 g#6.1 f#6.4 | f#6.2 a6.2 d7.4 | e7.2 d7.1 b6.1 g#6.4 | f6.2 g#6.2 c#7.2 g#6.2 |' +
    'f#6.0.5 d#6.0.5 b5.0.5 a5.0.5 f#5.0.5 d#5.0.5 b4.0.5 a4.0.5 b4.4';
  const rivalLastFuzz = 'd5.2 f#5.2 a5.4 | a5.2 d6.2 f#6.4 | e6.2 b5.2 g#5.4 | f#6.3 e6.1 c#6.4 | d6.2 f#6.2 a6.4 | b6.2 a6.1 g#6.1 e6.4 | c#6.2 f6.2 g#6.2 f6.2 |' +
    'd#6.0.5 b5.0.5 a5.0.5 f#5.0.5 d#5.0.5 b4.0.5 a4.0.5 f#4.0.5 d#4.4';
  const RIV = { A: 'Em D A Em Em D A B C D Em A C D B B', sing: 'G D A Em G D A A', dare: 'Em A Em A G D A B', solo: 'Em A Em A C D B B',
    brk: 'Em Em Em Em C C D C#', last: 'F#m D E F#m D E C# B', climb: 'Em Em D D C C B B' };
  const rivalMel = 'e5.1 e5.1 g5.1 e5.1 b5.2 a5.1 g5.1 | f#5.1 f#5.1 a5.1 f#5.1 d6.2 c#6.1 a5.1 | e5.1 a5.1 c#6.1 e6.1 d6.2 c#6.1 a5.1 | b5.2 g5.1 e5.1 b4.4 |' +
      'e5.1 e5.1 g5.1 e5.1 b5.2 a5.1 g5.1 | a5.1 a5.1 d6.1 a5.1 f#6.2 e6.1 d6.1 | c#6.1 e6.1 a6.2 g6.1 e6.1 c#6.2 | d#6.2 b5.1 f#5.1 a5.2 d#6.2 |' +
      'e6.2 c6.1 g5.1 e6.2 g6.2 | f#6.2 d6.1 a5.1 f#6.2 a6.2 | g6.1 f#6.1 e6.1 d6.1 b5.2 g5.2 | a5.1 c#6.1 e6.1 a6.1 g6.2 e6.2 |' +
      'e6.1 d6.1 c6.1 b5.1 c6.2 g5.2 | f#5.1 a5.1 d6.1 f#6.1 e6.2 d6.2 | d#6.1 f#6.1 b6.2 a6.1 f#6.1 d#6.2 | b5.0.5 c#6.0.5 d#6.0.5 e6.0.5 f#6.0.5 g6.0.5 a6.0.5 b6.0.5 a6.4 |' +
      'd6.2 b5.2 g5.2 b5.2 | a5.2 f#5.2 d5.4 | c#6.2 e6.2 a6.2 e6.2 | g6.3 f#6.1 e6.4 |' +
      'd6.1 e6.1 g6.2 b6.2 a6.2 | f#6.2 d6.1 a5.1 d6.4 | e6.1 c#6.1 a5.1 c#6.1 e6.2 a6.2 | g6.2 e6.2 c#6.2 a5.2 |' +
      'e5.1 g5.1 b5.1 e5.1 g5.1 b5.1 e6.2 | e5.1 g5.1 b5.1 e5.1 g5.1 b5.1 g6.2 | d5.1 f#5.1 a5.1 d5.1 f#5.1 a5.1 f#6.2 | d5.1 f#5.1 a5.1 d5.1 f#5.1 a5.1 a6.2 |' +
      'c5.1 e5.1 g5.1 c5.1 e5.1 g5.1 e6.2 | c5.1 e5.1 g5.1 c5.1 e5.1 g5.1 g6.2 | b4.1 d#5.1 f#5.1 b5.1 d#6.1 f#6.1 b6.2 | a6.1 f#6.1 d#6.1 b5.1 a5.1 f#5.1 d#5.1 b4.1';
  TRACKS.rival = buildTrack({ bpm: 168, mv: 0.065, bassPat: [0, 0, 12, 0, 0, 0, 7, 12], bv: 0.15, arp: false, dv: 0.05,
    drumPat: 'kxsxkksx|kcsckcsc|kxsxkcsx|kxsktttt|c.c.c.c.|c.ccc.cc|ssssssssssssssss|kcskkcsk|kkskttss',
    drumSeq: '01020103' + '01020108' + '77777773' + '77777778' + '01020108' + '44554463' + '0102010301020108' + '11111113' + '44551126',
    dyn: '1 '.repeat(16) + '1.05 '.repeat(16) + '1.1 '.repeat(8) + '0.8 0.8 0.85 0.85 0.95 1 1.08 1.15 ' + '1.15 '.repeat(16) + '1.2 '.repeat(8) +
      '0.8 0.85 0.9 0.95 1.02 1.1 1.18 1.25',
    intro: { chords: 'Em Em Em B', drumSeq: '4455',
      mel: 'r.8 | r.8 | e4.1 r.1 e4.1 g4.1 r.1 e4.1 a4.1 b4.1 | b4.1 r.1 b4.1 d#5.1 r.1 f#5.1 a5.1 b5.1' },
    chords: [RIV.A, RIV.sing, RIV.dare, RIV.solo, RIV.brk, chordShift(RIV.A, 2), RIV.last, RIV.climb].join(' '),
    mel: [seqBars(rivalMel, 0, 24), rivalDare, rest(8), rivalBreak, seqShift(seqBars(rivalMel, 0, 16), 2), rivalLast, seqBars(rivalMel, 24, 32)].join('|'),
    parts: [
      { name: 'Guitar', wave: 'pluck', v: 0.05, pat: [0, 0, 7, 0, 12, 0, 7, 0], oct: 3,
        intro: 'r.8 | r.8 | e3.1 e3.1 b3.1 e3.1 e4.1 e3.1 b3.1 e3.1 | b2.1 b2.1 f#3.1 b2.1 b3.1 b2.1 f#3.1 b2.1' },
      { name: 'Didgeridoo', wave: 'didge', v: 0.065, intro: rep(rivalDidge, 4),
        mel: [rep(rivalDidge, 8), rep(rivalDidge2, 8), rep(rivalDidge, 8), rep(rivalDidge2, 8), rep(rivalDidge, 8), rep(rivalDidge2, 6), rest(2),
          rep(seqShift(rivalDidge, 2), 8), rep(seqShift(rivalDidge2, 2), 8), rep(seqShift(rivalDidge, 2), 8), rep(rivalDidge2, 8)].join('|') },
      { name: 'Fuzz', wave: 'fuzz', v: 0.026,
        mel: [rest(32), rivalSolo, rest(16), seqOctave(seqShift(seqBars(rivalMel, 8, 16), 2), -1), rivalLastFuzz, rest(8)].join('|') }] });
  TRACKS.victory = buildTrack({ bpm: 132, chords: 'C F G C Am F G C',
    mel: 'g5.2 e5.1 g5.1 c6.2 g5.2 | a5.2 f5.1 a5.1 c6.4 | b5.2 g5.1 b5.1 d6.2 b5.2 | c6.6 r.2 |' +
      'e6.2 c6.1 e6.1 a6.2 e6.2 | f6.2 c6.1 a5.1 c6.4 | d6.2 b5.1 d6.1 g6.2 f6.2 | e6.4 c6.4' });
  // the quiet scene after each big story battle: a slow Bb major tune on a soft, ocarina-like triangle lead, with no drums.
  // It opens with a rising arpeggio like a sunrise, lifts through a warm Ab chord near the end, and in bar 13 the title
  // theme's opening phrase comes back, played gently and lower down. The middle section drifts through G minor.
  TRACKS.ending = buildTrack(longTrack({ bpm: 84, lead: 'triangle', mv: 0.12, harmWave: 'p50', hv: 0.022, av: 0.016,
    bassPat: [0, null, null, 7, null, 12, 7, null], arpPat: [0, 2, 3, 4, 5, 4, 3, 2],
    intro: { chords: 'Bb Eb', mel: 'f4.1 bb4.1 d5.1 f5.1 bb5.4 | ab5.1 g5.1 f5.1 eb5.1 d5.2 c5.2', harm: 'd4.8 | g4.8' },
    chords: 'Bb Dm Eb Bb Gm Eb Cm/F Bb Eb F Dm Gm Bb F Ab Cm/F',
    mel: 'd5.3 c5.1 bb4.2 f5.2 | f5.3 eb5.1 d5.2 a4.2 | g4.2 bb4.2 eb5.3 d5.1 | d5.4 c5.2 bb4.2 |' +
      'bb4.2 d5.2 g5.3 f5.1 | g5.2 bb5.2 g5.2 eb5.2 | eb5.2 d5.1 c5.1 c5.2 a4.2 | bb4.6 r.2 |' +
      'g5.3 f5.1 eb5.2 bb4.2 | a4.2 c5.2 f5.3 eb5.1 | d5.3 c5.1 d5.2 f5.2 | g5.4 a5.2 bb5.2 |' +
      'bb4.3 f4.1 bb4.2 d5.2 | c5.3 a4.1 f4.4 | c5.2 eb5.2 ab5.3 g5.1 | g5.2 eb5.1 c5.1 a4.2 c5.2',
    harm: 'f4.4 d4.4 | a4.4 f4.4 | eb4.4 g4.4 | f4.8 | d4.4 bb4.4 | eb5.4 bb4.4 | g4.4 a4.4 | d4.8 |' +
      'bb4.4 g4.4 | f4.4 a4.4 | a4.4 f4.4 | d5.8 | d4.4 f4.4 | f4.8 | eb4.4 ab4.4 | g4.4 eb4.4' }, {
    chords: 'Gm Eb Bb F Gm Cm D G',
    mel: 'bb4.2 d5.2 g5.3 f5.1 | eb5.2 g5.2 bb5.4 | bb5.3 a5.1 f5.2 d5.2 | c5.2 f5.2 a5.4 |' +
      'g5.3 a5.1 bb5.2 d6.2 | c6.3 bb5.1 g5.2 eb5.2 | d5.2 f#5.2 a5.2 c6.2 | b5.4 d6.2 f6.2',
    harm: 'd4.8 | g4.8 | d4.8 | c4.8 | d4.8 | eb4.8 | f#4.8 | g4.4 b4.4',
    turn: ['a4.2 c5.2 eb5.2 f5.2', 'c4.4 eb4.4', 'F'] }));
  // jingles (play once)
  TRACKS.j_heal = buildTrack({ bpm: 150, mel: 'c5.1 e5.1 g5.1 c6.2 g5.1 c6.4 r.6', chords: 'C C', arp: false, loop: false, bv: 0.1 });
  TRACKS.j_item = buildTrack({ bpm: 150, mel: 'g4.1 c5.1 e5.1 g5.3 e5.1 g5.5 r.4', chords: 'C C', arp: false, loop: false, bv: 0.1 });
  TRACKS.j_badge = buildTrack({ bpm: 140, mel: 'c5.1 c5.1 c5.1 g5.3 e5.1 g5.1 | c6.4 b5.2 c6.2 | d6.6 r.2 | e6.8', chords: 'C C G C', loop: false });
  TRACKS.j_evolve = buildTrack({ bpm: 120, mel: 'c5.1 e5.1 g5.1 c6.1 e6.4 | d6.2 b5.2 g5.4 | c6.8', chords: 'C G C', loop: false });
  TRACKS.j_catch = buildTrack({ bpm: 160, mel: 'e5.1 g5.1 c6.1 e6.3 c6.1 e6.1 g6.6 r.2', chords: 'C C', arp: false, loop: false, bv: 0.1 });
}
defineTracks();

const Sound = {
  ac: null, muted: false, name: null, seq: null, timer: null, waves: {}, noiseBuf: null,
  init() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      const ac = this.ac = new AC();
      this.master = ac.createGain(); this.master.gain.value = this.muted ? 0 : 0.7; this.master.connect(ac.destination);
      this.mus = ac.createGain(); this.mus.gain.value = 0.55; this.mus.connect(this.master);
      this.fx = ac.createGain(); this.fx.gain.value = 0.7; this.fx.connect(this.master);
      const mk = d => { const n = 32, re = new Float32Array(n), im = new Float32Array(n); for (let i = 1; i < n; i++) re[i] = 2 / (i * Math.PI) * Math.sin(i * Math.PI * d); return ac.createPeriodicWave(re, im); };
      this.waves.p25 = mk(0.25); this.waves.p12 = mk(0.125); this.waves.p50 = mk(0.5);
      const len = ac.sampleRate * 0.5; this.noiseBuf = ac.createBuffer(1, len, ac.sampleRate);
      const d = this.noiseBuf.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      this.timer = setInterval(() => this.tick(), 30);
      if (this.name) this.start();
    } catch (e) { this.ac = null; }
  },
  unlock() { if (!this.ac) this.init(); else if (this.ac.state === 'suspended') this.ac.resume(); },
  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.setTargetAtTime(this.muted ? 0 : 0.7, this.ac.currentTime, 0.02);
    try { localStorage.setItem('wildbound.muted', this.muted ? '1' : '0'); } catch (_) {}
  },
  play(name) { if (this.name === name && this.seq) return; this.name = name; this.jing = null; this.start(); },
  stop() { this.name = null; this.seq = null; },
  start() {
    this.seq = null;
    if (!this.ac || !this.name) return;
    const tr = TRACKS[this.name]; if (!tr) return;
    this.seq = this.mkSeq(tr);
  },
  mkSeq(tr) { const t0 = this.ac.currentTime + 0.08; return { tr, spb: 60 / tr.bpm / 2, chans: tr.ch.map(c => ({ c, i: 0, t: t0 })) }; },
  /* plays a jingle over the music, which picks up again once the jingle is over. The caller only waits as long as
     it needs to: the "you got something" fanfares (an item, a Wildling, a badge) wait a moment and then let the
     "received" message show while they keep playing; the others wait until their last note, not the silence after
     it. Pass hold (in frames) to choose. */
  async jingle(name, hold) {
    const tr = TRACKS[name]; if (!tr) return;
    const spb = 60 / tr.bpm / 2;
    let pos = 0, end = 0;
    for (const e of tr.ch[0].ev) { pos += e.len; if (e.k !== 'r') end = pos; }
    if (this.ac) { this.seq = this.mkSeq(tr); this.jing = name; }
    wait(Math.ceil(pos * spb * 60)).then(() => { if (this.jing === name) { this.jing = null; this.start(); } });
    await wait(hold ?? JINGLE_HOLD[name] ?? Math.ceil(end * spb * 60));
  },
  tick() {
    const s = this.seq; if (!s || !this.ac) return;
    const ahead = this.ac.currentTime + 0.25; let alive = false;
    for (const ch of s.chans) {
      if (ch.t < this.ac.currentTime - 0.5) ch.t = this.ac.currentTime + 0.05; // recover after tab sleep
      while (ch.t < ahead) {
        if (ch.i >= ch.c.ev.length) { if (s.tr.loop) ch.i = ch.c.loopAt || 0; else break; }
        const e = ch.c.ev[ch.i++], d = e.len * s.spb;
        if (e.k !== 'r') Voice.play(this.ac, this.waves, this.noiseBuf, ch.c, e, ch.t, d, this.mus);
        ch.t += d;
      }
      if (ch.i < ch.c.ev.length || s.tr.loop) alive = true;
    }
    if (!alive) this.seq = null;
  },
  // sound effects use these two; the music plays through Voice
  noise(t, dur, v, f, type, dest) {
    const ac = this.ac, s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = this.noiseBuf; fl.type = type; fl.frequency.value = f;
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    s.connect(fl); fl.connect(g); g.connect(dest || this.fx); s.start(t); s.stop(t + dur + 0.02);
  },
  tone(f0, f1, dur, type = 'p50', v = 0.08, delay = 0) {
    const ac = this.ac, t = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain();
    if (this.waves[type]) o.setPeriodicWave(this.waves[type]); else o.type = type;
    o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    o.connect(g); g.connect(this.fx); o.start(t); o.stop(t + dur + 0.02);
  }
};
try { Sound.muted = localStorage.getItem('wildbound.muted') === '1'; } catch (_) {}

function sfx(n) {
  if (!Sound.ac || Sound.muted) return;
  const T = (...a) => Sound.tone(...a), N = (dur, v, f, type = 'lowpass', delay = 0) => Sound.noise(Sound.ac.currentTime + delay, dur, v, f, type);
  switch (n) {
    case 'blip': T(1046, 1046, 0.05, 'p50', 0.05); break;
    case 'move': T(784, 784, 0.03, 'p50', 0.03); break;
    case 'back': T(523, 392, 0.07, 'p50', 0.05); break;
    case 'menu': T(659, 988, 0.08, 'p25', 0.05); break;
    case 'bump': T(110, 80, 0.09, 'p50', 0.08); break;
    case 'door': N(0.18, 0.15, 900); T(220, 140, 0.15, 'triangle', 0.15); break;
    case 'hit': N(0.14, 0.35, 1800); T(220, 70, 0.12, 'p50', 0.08); break;
    case 'super': N(0.24, 0.45, 2600); T(300, 60, 0.22, 'p50', 0.1); break;
    case 'weak': N(0.1, 0.22, 900); break;
    case 'faint': T(700, 90, 0.6, 'p25', 0.07); break;
    case 'throw': N(0.3, 0.15, 3000, 'bandpass'); break;
    case 'shake': T(260, 260, 0.04, 'p50', 0.06); N(0.05, 0.12, 1500); break;
    case 'absorb': T(1200, 300, 0.25, 'p25', 0.05); break;
    case 'pop': T(300, 900, 0.12, 'p25', 0.06); N(0.1, 0.15, 3000); break;
    case 'level': [523, 659, 784, 1046].forEach((f, i) => T(f, f, 0.09, 'p25', 0.06, i * 0.06)); break;
    case 'statup': T(300, 900, 0.3, 'p25', 0.05); break;
    case 'statdown': T(900, 300, 0.3, 'p25', 0.05); break;
    case 'status': T(500, 300, 0.12, 'p50', 0.05); T(500, 300, 0.12, 'p50', 0.05, 0.14); break;
    case 'heal': T(400, 1200, 0.4, 'triangle', 0.14); break;
    case 'alert': T(1200, 1200, 0.06, 'p50', 0.06); T(1500, 1500, 0.09, 'p50', 0.06, 0.07); break;
    case 'ledge': T(200, 420, 0.14, 'triangle', 0.14); break;
    case 'run': N(0.3, 0.12, 1200, 'bandpass'); break;
    case 'save': [659, 784, 1046].forEach((f, i) => T(f, f, 0.1, 'p25', 0.05, i * 0.09)); break;
    case 'buy': T(1318, 1318, 0.06, 'p50', 0.05); T(1760, 1760, 0.12, 'p50', 0.05, 0.06); break;
    case 'deny': T(180, 180, 0.15, 'p50', 0.06); break;
    case 'encounter': [392, 523, 392, 659, 523, 784].forEach((f, i) => T(f, f, 0.07, 'p25', 0.05, i * 0.05)); break;
    case 'sparkle': [1568, 2093, 1760, 2349].forEach((f, i) => T(f, f, 0.06, 'p12', 0.04, i * 0.05)); break;
    case 'radio': for (let i = 0; i < 3; i++) T(880, 880, 0.08, 'p50', 0.05, i * 0.16); break;
    // a crack that rolls away into a low rumble (weather.js)
    case 'thunder': N(0.5, 0.26, 2200, 'bandpass'); N(1.6, 0.3, 240, 'lowpass', 0.06); T(74, 44, 1.3, 'triangle', 0.4, 0.1); break;
  }
}
function cry(spId) {
  if (!Sound.ac || Sound.muted) return;
  let h = 0; for (const ch of spId) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const base = 180 + (h % 380), mid = base * (1.3 + (h >> 5) % 7 / 10);
  Sound.tone(base * 1.6, base, 0.16, 'p25', 0.06);
  Sound.tone(mid, mid * 1.4, 0.14, 'p25', 0.05, 0.14);
  Sound.tone(mid * 1.2, base * 0.9, 0.2, 'p12', 0.04, 0.26);
}

