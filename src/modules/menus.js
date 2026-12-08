'use strict';
/* =========================================================
   WILDBOUND — menus.js
   Field menu, party, summary, bag, journal, shop, trainer
   card, name entry, and the title / intro / ending scenes.
   ========================================================= */
function paperBg(title) {
  ctx.fillStyle = '#efe3c8'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#e6d8b8'; for (let y = 0; y < H; y += 8) ctx.fillRect(0, y, W, 1);
  if (title) {
    ctx.fillStyle = '#3d6b4a'; ctx.fillRect(0, 0, W, 18); ctx.fillStyle = '#2b4f36'; ctx.fillRect(0, 17, W, 1);
    drawText(title, 8, 5, '#fbf6ea', '#2b4f36');
  }
}

/* ---------------- field menu ----------------
   The things you use most come first, and the cursor opens where you left it last time. Beside the
   menu, a note of what to do next (nextGoal). Sound lives in OPTIONS now. */
let fieldMenuLast = null;
async function openFieldMenu() {
  sfx('menu');
  const goal = { draw() { drawGoalPanel(4, 4, 128); } };
  UIs.push(goal);
  try {
    for (;;) {
      const items = [];
      if (G.party.length) items.push('WILDLINGS');
      items.push('BAG', 'MAP');
      if (G.flags.skyWhistle) items.push('FLY');
      if (G.flags.journal) items.push('JOURNAL');
      items.push('GUIDE', 'RANGER', 'SAVE', 'OPTIONS', 'CLOSE');
      const start = Math.max(0, items.indexOf(fieldMenuLast));
      const r = await choose(items, { x: W - 110, y: 2, w: 108, cancel: items.length - 1, start });
      const c = items[r];
      fieldMenuLast = c === 'CLOSE' ? fieldMenuLast : c;
      if (c === 'CLOSE') return;
      if (await fieldMenuPick(c)) return;
    }
  } finally { removeUI(goal); }
}
// returns true when the menu should close (a flight took off)
async function fieldMenuPick(c) {
  if (c === 'JOURNAL') await journalScreen();
  else if (c === 'WILDLINGS') await partyScreen('field');
  else if (c === 'BAG') await bagScreen('field');
  else if (c === 'GUIDE') await guideScreen();
  else if (c === 'RANGER') await rangerCard();
  else if (c === 'MAP') await regionMap();
  else if (c === 'FLY') { if (await flyWhistle()) return true; }
  else if (c === 'SAVE') {
    if (saveGame()) { sfx('save'); await say('{P} saved the game.'); } else await say('Couldn\'t save. This browser is blocking storage for this page.');
  } else if (c === 'OPTIONS') await optionsScreen();
  return false;
}

/* ---------------- what to do next ----------------
   One line on where the story is heading, worked out from the flags the story sets. Shown beside the
   field menu and on the MAP screen. */
function nextGoal() {
  const F = G.flags;
  if (!F.starter) return 'Meet Ranger Banksia at the Wildbound Sanctuary in Wattle Creek.';
  if (!F.badge1) return 'Head north to Galah Heights and earn Leader Myrtle\'s Leaf Badge.';
  if (!F.pier) return 'Take the Saltbush Trail east to Coral Cove. The Snare Gang is at the pier!';
  if (!F.badge2) return 'Earn Leader Marlin\'s Tide Badge at the Coral Cove Lodge.';
  if (!F.badge3) return 'Cross the Red Sand Track north to Opal Ridge and earn Leader Jasper\'s Opal Badge.';
  if (!F.boss) return 'Something is stirring in the opal fields at Opal Ridge.';
  if (typeof REGIONS !== 'undefined') for (const R of REGIONS) {
    if (R.badge && R.leader && R.town && !F[R.badge]) return `Travel to ${R.town.name} and earn Leader ${R.leader.name}'s ${R.leader.badgeName}.`;
  }
  if (!F.crakeFinal) return 'Chase Crake and the Snare Gang up to Divide Peak.';
  if (!F.thylarion) return 'Face the Three Keepers, then follow the Red Centre Track to the Ancient Gorge.';
  if (!F.champion) return 'Climb to Ranger\'s Summit and challenge the Ranger Council.';
  return 'You\'re the Champion! Explore the Reach and fill your Field Journal.';
}
function drawGoalPanel(x, y, w) {
  if (!G || !G.party) return;
  const lines = wrapText(nextGoal(), w - 16, FONT_SM);
  const h = 22 + lines.length * 9;
  drawBox(x, y, w, h, { fill: '#f4e4c4' });
  drawText('NEXT', x + 9, y + 8, C.sel, null, FONT_SM);
  lines.forEach((l, k) => drawText(l, x + 9, y + 17 + k * 9, C.ink, null, FONT_SM));
}

/* ---------------- options ----------------
   Text speed, battle speed, autosave, running and sound, plus the save code for moving a saved game
   between devices. Left/right or A changes a setting. */
const OPTION_ROWS = [
  { k: 'gfx', label: 'GRAPHICS', vals: ['modern', 'classic'], desc: 'Modern: new light, battles and effects. Classic: the original look.' },
  { k: 'text', label: 'TEXT SPEED', vals: ['normal', 'fast', 'instant'], desc: 'How fast words appear. Holding A or B still speeds them up.' },
  { k: 'battle', label: 'BATTLE SPEED', vals: ['normal', 'fast'], desc: 'Fast halves battle animations and self-advancing messages.' },
  { k: 'autosave', label: 'AUTOSAVE', vals: [true, false], desc: 'Saves whenever you reach a new place or finish a battle.' },
  { k: 'run', label: 'RUNNING', vals: [true, false], desc: 'Run everywhere. Hold B to walk instead.' },
  { k: 'sound', label: 'SOUND', vals: [true, false], desc: 'Music and sound effects.' },
  { k: 'code', label: 'SAVE CODE', desc: 'Copy your save as a code, or load one from another device.' },
  { k: 'done', label: 'DONE', desc: 'Back to the menu.' }
];
const optVal = k => k === 'run' ? inp.runOn : k === 'sound' ? !Sound.muted : OPTS[k];
const optText = v => v === true ? 'ON' : v === false ? 'OFF' : String(v).toUpperCase();
function setOpt(k, v) {
  if (k === 'run') { if (inp.runOn !== v) inp.toggleRun(); }
  else if (k === 'sound') { if (Sound.muted === v) Sound.toggleMute(); }
  else { OPTS[k] = v; saveOpts(); if (k === 'gfx') ATMOS.on = v !== 'classic'; }
}
class OptionsUI {
  constructor() { this.i = 0; }
  update() {
    const n = OPTION_ROWS.length;
    if (inp.rep('up')) { this.i = (this.i - 1 + n) % n; sfx('move'); }
    if (inp.rep('down')) { this.i = (this.i + 1) % n; sfx('move'); }
    const row = OPTION_ROWS[this.i];
    if (row.vals && (inp.rep('left') || inp.rep('right') || inp.ok())) {
      const j = row.vals.indexOf(optVal(row.k)), d = inp.rep('left') ? -1 : 1;
      setOpt(row.k, row.vals[(j + d + row.vals.length) % row.vals.length]); sfx('move');
    } else if (inp.ok()) { sfx('blip'); resolveUI(this, row.k); }
    else if (inp.back()) { sfx('back'); resolveUI(this, 'done'); }
  }
  draw() {
    paperBg('OPTIONS');
    drawBox(2, 20, 252, 124);
    OPTION_ROWS.forEach((r, k) => {
      const y = 27 + k * 14;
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
  }
}
async function optionsScreen() {
  const ui = new OptionsUI();
  let pending = openUI(ui);
  for (;;) {
    const k = await pending;
    pending = new Promise(res => ui._res = res);
    if (k === 'done') { removeUI(ui); return; }
    if (k === 'code') await saveCodeMenu(true);
  }
}

/* ---------------- save codes ----------------
   Each device keeps its own save, so a save code carries a game from one to another: copy it on one
   (it's the saved game, packed into text), paste it into the other. A small page panel over the game
   handles the copying and pasting, since the game screen itself can't hold text. */
const SAVE_CODE_PREFIX = 'WB1:';
function makeSaveCode(data) { return SAVE_CODE_PREFIX + btoa(unescape(encodeURIComponent(JSON.stringify(data)))); }
function readSaveCode(code) {
  try {
    const t = String(code).replace(/\s+/g, '');
    if (!t.startsWith(SAVE_CODE_PREFIX)) return null;
    const d = JSON.parse(decodeURIComponent(escape(atob(t.slice(SAVE_CODE_PREFIX.length)))));
    return d && Array.isArray(d.party) && typeof d.name === 'string' ? d : null;
  } catch (e) { return null; }
}
// inGame: true from OPTIONS (the game in progress is saved first and copied)
async function saveCodeMenu(inGame) {
  const r = await choose(['Copy my save', 'Load a save', 'Cancel'], { x: W - 150, y: 86, w: 148, cancel: 2 });
  if (r === 0) {
    if (inGame) saveGame();
    const data = loadSave();
    if (!data) { await say('There\'s no saved game on this device yet.'); return; }
    await saveCodePanel('copy', makeSaveCode(data));
  } else if (r === 1) await saveCodePanel('load');
}
function saveCodePanel(mode, code) {
  return new Promise(done => {
    const holder = { update() {} };   // pauses the game while the panel is up
    UIs.push(holder);
    const wrap = document.createElement('div');
    wrap.style.cssText = 'position:fixed;inset:0;z-index:50;display:flex;align-items:center;justify-content:center;background:rgba(10,8,6,.72);padding:16px;box-sizing:border-box;touch-action:auto;-webkit-user-select:text;user-select:text';
    const box = document.createElement('div');
    box.style.cssText = 'background:#fbf6ea;color:#2e2622;border:4px solid #d9973a;border-radius:10px;padding:14px;max-width:420px;width:100%;font:8px/1.9 var(--font);box-sizing:border-box';
    const msg = document.createElement('p'); msg.style.margin = '0 0 10px';
    const ta = document.createElement('textarea');
    ta.style.cssText = 'width:100%;height:110px;box-sizing:border-box;font:16px/1.4 ui-monospace,monospace;color:#2e2622;background:#fff;border:2px solid #4a382c;border-radius:6px;padding:6px;word-break:break-all;-webkit-user-select:text;user-select:text';
    ta.spellcheck = false; ta.autocapitalize = 'off'; ta.autocomplete = 'off';
    const row = document.createElement('div'); row.style.cssText = 'display:flex;gap:8px;justify-content:flex-end;margin-top:10px;flex-wrap:wrap';
    const btn = (label, fn) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.style.cssText = 'font:8px var(--font);padding:10px 12px;border-radius:8px;border:2px solid #4a382c;background:#3a2c24;color:#efe4d2;cursor:pointer'; b.addEventListener('click', fn); row.appendChild(b); return b; };
    const close = () => { ta.blur(); wrap.remove(); removeUI(holder); try { cv.focus({ preventScroll: true }); } catch (_) {} done(); };
    if (mode === 'copy') {
      msg.textContent = 'Your save code. Copy it, then paste it into Wildbound on your other device (OPTIONS > SAVE CODE > Load a save).';
      ta.value = code; ta.readOnly = true;
      const cp = btn('COPY', async () => {
        let ok = false;
        try { await navigator.clipboard.writeText(code); ok = true; } catch (_) {}
        if (!ok) { ta.focus(); ta.select(); try { ok = document.execCommand('copy'); } catch (_) {} }
        cp.textContent = ok ? 'COPIED!' : 'SELECT + COPY';
      });
    } else {
      msg.textContent = 'Paste a save code from your other device. Loading it replaces the save on this device.';
      ta.placeholder = 'WB1:...';
      let armed = false;
      const ld = btn('LOAD', () => {
        const d = readSaveCode(ta.value);
        if (!d) { msg.textContent = 'That doesn\'t look like a Wildbound save code. Check it was copied in full.'; return; }
        if (!armed) { armed = true; msg.textContent = `Load ${d.name}'s game (${(d.party || []).length} Wildlings, ${fmtTime(d.time || 0)})? This replaces the save on this device. Tap LOAD again to confirm.`; ld.textContent = 'LOAD!'; return; }
        try { localStorage.setItem(SAVE_KEY, JSON.stringify(Object.assign(newGameState(), d))); } catch (_) { msg.textContent = 'Couldn\'t save. This browser is blocking storage for this page.'; return; }
        location.reload();
      });
    }
    btn('CLOSE', close);
    box.append(msg, ta, row); wrap.appendChild(box); document.body.appendChild(wrap);
  });
}

/* ---------------- party ---------------- */
class PartyUI {
  constructor(mode, active) { this.mode = mode; this.active = active; this.i = active >= 0 ? active : 0; this.swapFrom = -1; this.msg = null; }
  update() {
    const n = G.party.length; let i = this.i;
    if (inp.rep('up')) i = (i - 1 + n) % n;
    if (inp.rep('down')) i = (i + 1) % n;
    if (i !== this.i) { this.i = i; sfx('move'); }
    if (inp.ok()) { sfx('blip'); resolveUI(this, this.i); }
    else if (inp.back()) {
      if (this.swapFrom >= 0) { this.swapFrom = -1; sfx('back'); return; }
      if (this.mode !== 'forced') { sfx('back'); resolveUI(this, -1); }
    }
  }
  draw() {
    paperBg();
    G.party.forEach((m, k) => {
      const y = 3 + k * 24, sel = k === this.i, fainted = m.hp <= 0;
      ctx.fillStyle = C.edge; ctx.fillRect(3, y, 250, 22);
      ctx.fillStyle = sel ? '#fbe3b8' : fainted ? '#efcfc4' : C.paper; ctx.fillRect(4, y + 1, 248, 20);
      if (k === this.swapFrom) { ctx.fillStyle = '#9ad0a0'; ctx.fillRect(4, y + 1, 4, 20); }
      if (sel) { ctx.fillStyle = C.sel; ctx.fillRect(4, y + 1, 2, 20); }
      // the icon is drawn down to the height of its row, so even the big Wildlings show whole rather than
      // having their heads and feet cropped off. The clip stays as a backstop; beginPath matters, because
      // without it the rect joins the live path and the clip becomes every row at once
      ctx.save(); ctx.beginPath(); ctx.rect(4, y + 1, 248, 20); ctx.clip();
      drawArt(monArt(m.sp, 'icon'), 9, y + 1, 20, 20);
      ctx.restore();
      drawText(monName(m), 42, y + 4, C.ink, C.shadow);
      if (m.status) statusPill(m.status, 42, y + 13); else drawText('Lv' + m.lvl, 42, y + 14, C.soft, null, FONT_SM);
      if (k === this.active && this.mode !== 'field') drawText('IN BATTLE', 72, y + 14, '#3d6b4a', null, FONT_SM);
      // Shared Exp. on: a little green XP tag (it gets half Exp. from battles it sits out)
      if (m.share !== false) { ctx.fillStyle = '#3d8a4a'; ctx.fillRect(130, y + 13, 16, 8); drawTextC('XP', 138, y + 14, '#ffffff', null, FONT_SM); }
      const fr = m.hp / maxHP(m);
      ctx.fillStyle = '#3a302a'; ctx.fillRect(150, y + 5, 94, 6);
      drawText('HP', 151, y + 6, '#f8d040', null, FONT_SM);
      ctx.fillStyle = '#6a5c50'; ctx.fillRect(164, y + 6, 79, 4);
      if (fr > 0) { ctx.fillStyle = hpColor(fr); ctx.fillRect(164, y + 6, Math.round(79 * fr), 4); }
      ctx.fillStyle = '#6a5c50'; ctx.fillRect(164, y + 11, 79, 2);
      ctx.fillStyle = GRIT_STATE[gritState(m)][1]; ctx.fillRect(164, y + 11, Math.round(79 * gritOf(m) / gritMax(m)), 2);
      drawTextR(m.hp + '/' + maxHP(m), 244, y + 14, C.ink, null, FONT_SM);
    });
    drawBox(2, 150, 252, 40);
    const msg = this.msg || (this.swapFrom >= 0 ? 'Move to which spot?' : this.mode === 'item' ? 'Use on which Wildling?' : this.mode === 'swap' ? 'Swap with which Wildling?'
      : this.mode === 'forced' ? 'Choose who goes out next.' : 'Choose a Wildling.');
    const ml = wrapText(msg, 232); ml.slice(0, 2).forEach((l, k) => drawText(l, 12, (ml.length > 1 ? 157 : 160) + k * 13, C.ink, C.shadow));
    if (this.mode !== 'forced' && ml.length < 2) drawText(this.mode === 'field' ? 'B: Back   XP: shares Exp.' : 'B: Back', 12, 174, C.soft, null, FONT_SM);
  }
}
async function partyScreen(mode, active = -1) {
  const ui = new PartyUI(mode, active);
  const p = openUI(ui);
  let pending = p;
  for (;;) {
    const i = await pending;
    if (i < 0) { removeUI(ui); return -1; }
    const m = G.party[i];
    pending = new Promise(res => ui._res = res);
    if (mode === 'item' || mode === 'swap') { removeUI(ui); return i; }
    if (ui.swapFrom >= 0) {
      if (ui.swapFrom !== i) { const t = G.party[ui.swapFrom]; G.party[ui.swapFrom] = G.party[i]; G.party[i] = t; sfx('buy'); }
      ui.swapFrom = -1; continue;
    }
    // B (or Back/Cancel) on this little menu goes back to the list of Wildlings, even when one has fainted and another must go out
    const share = 'Exp share: ' + (m.share !== false ? 'ON' : 'OFF');
    const opts = mode === 'field' ? ['Summary', 'Switch', 'Item', share, 'Cancel'] : mode === 'forced' ? ['Send Out', 'Summary', 'Back'] : ['Send Out', 'Summary', 'Cancel'];
    const r = await choose(opts, mode === 'field' ? { x: W - 136, y: 70, w: 134, cancel: opts.length - 1 } : { x: W - 92, y: 102, w: 90, cancel: opts.length - 1 });
    const c = opts[r];
    if (c === 'Summary') await summaryScreen(i);
    else if (c === 'Switch') ui.swapFrom = i;
    else if (c === 'Item') await bagScreen('field', null, i);
    else if (c === share) {
      m.share = m.share === false; sfx('buy');
      ui.msg = m.share ? `${monName(m)} will share Exp. from battles it sits out.` : `${monName(m)} only gets Exp. from battles it fights in.`;
      await wait(80); ui.msg = null;
    }
    else if (c === 'Send Out') {
      if (m.hp <= 0) { ui.msg = `${monName(m)} has no energy left!`; sfx('deny'); await wait(70); ui.msg = null; continue; }
      if (i === active) { ui.msg = `${monName(m)} is already out!`; sfx('deny'); await wait(70); ui.msg = null; continue; }
      removeUI(ui); return i;
    }
  }
}

/* ---------------- summary ---------------- */
class SummaryUI {
  // list is the party unless it's given (the Sanctuary's Wildlings use the same screen)
  constructor(i, list) { this.i = i; this.list = list || G.party; this.mode = 'stats'; this.mi = 0; }
  update() {
    const m = this.list[this.i];
    if (this.mode === 'moves') {
      const n = m.moves.length;
      if (inp.rep('up')) { this.mi = (this.mi - 1 + n) % n; sfx('move'); }
      if (inp.rep('down')) { this.mi = (this.mi + 1) % n; sfx('move'); }
      if (inp.back()) { this.mode = 'stats'; sfx('back'); }
      return;
    }
    const n = this.list.length;
    if (inp.rep('up')) { this.i = (this.i - 1 + n) % n; sfx('move'); cry(this.list[this.i].sp); }
    if (inp.rep('down')) { this.i = (this.i + 1) % n; sfx('move'); cry(this.list[this.i].sp); }
    if (inp.ok()) { this.mode = 'moves'; this.mi = 0; sfx('blip'); }
    else if (inp.back()) { sfx('back'); closeUI(this); }
  }
  draw() {
    const m = this.list[this.i], sp = SPECIES[m.sp];
    paperBg(sp.name.toUpperCase());
    drawTextR('Lv' + m.lvl, W - 8, 5, '#fbf6ea', '#2b4f36');
    drawBox(6, 22, 80, 80, { fill: '#dff0d0' });
    drawArt(monArt(m.sp), 6, 21 + ((Game.frame >> 5) & 1));
    sp.types.forEach((t, k) => typePill(t, 8 + k * 40, 106, 38));
    if (m.status) statusPill(m.status, 8, 120);
    const x = 96;
    if (this.mode === 'moves') {
      const s = m.moves[this.mi], mv = MOVES[s.id];
      drawText(mv.name, x, 25, C.ink, C.shadow);
      typePill(mv.type, x, 37, 44);
      drawText({ phys: 'PHYSICAL', mag: 'MAGIC', status: 'STATUS' }[moveCat(mv)], x + 50, 40, C.soft, null, FONT_SM);
      [['POWER', mv.pow ? String(mv.pow) : '--'], ['ACCURACY', mv.acc ? mv.acc + '%' : '--'], [GRIT.toUpperCase(), String(moveCostPts(s.id))]].forEach(([l, v], j) => {
        const cx = x + [0, 48, 112][j];
        drawText(l, cx, 54, C.soft, null, FONT_SM); drawText(v, cx, 63, C.ink, C.shadow);
      });
      wrapText(moveDesc(s.id), 154, FONT_SM).slice(0, 5).forEach((l, k) => drawText(l, x, 78 + k * 9, C.ink, null, FONT_SM));
      drawText('UP/DOWN: moves   B: back', x, 123, C.soft, null, FONT_SM);
    } else {
      const fr = m.hp / maxHP(m);
      drawText('HP', x, 26, C.soft, null, FONT_SM);
      drawTextR(m.hp + '/' + maxHP(m), 250, 25, C.ink);
      drawBar(x, 36, 152, fr, hpColor(fr));
      // two columns: physical stats on the left, Magic and Warding on the right, Speed below
      [['ATTACK', 'atk'], ['MAGIC', 'mag'], ['DEFENCE', 'def'], ['WARDING', 'wrd'], ['SPEED', 'spd']].forEach(([l, k], j) => {
        const cx = x + (j % 2) * 80, cy = 46 + (j >> 1) * 11;
        drawText(l, cx, cy, C.soft, null, FONT_SM); drawTextR(String(stat(m, k)), cx + 74, cy - 1, C.ink);
      });
      const need = m.lvl >= 100 ? 0 : xpFor(m.lvl + 1) - m.xp;
      drawText('EXP TO NEXT LV', x, 80, C.soft, null, FONT_SM); drawTextR(String(need), 250, 79, C.ink);
      drawBar(x, 90, 152, xpFrac(m), '#5aa8e8');
      const gs = GRIT_STATE[gritState(m)]; drawText(GRIT.toUpperCase() + (gs[0] ? '  ' + gs[0] : ''), x, 99, gs[0] ? gs[2] : C.soft, null, FONT_SM); drawTextR(gritOf(m) + '/' + gritMax(m), 250, 98, gs[2]);
      // its ability: the name and a vague hint (the battle messages tell the rest)
      const ab = ABILITIES[abilityOf(m)];
      if (ab) { drawText(ab.name.toUpperCase(), x, 109, C.sel, null, FONT_SM); drawText(ab.hint, x, 117, C.ink, null, FONT_SM); }
      drawText('A: moves  UP/DOWN: others', x, 126, C.soft, null, FONT_SM);
    }
    m.moves.forEach((s, k) => {
      const mv = MOVES[s.id], y = 134 + k * 14;
      if (this.mode === 'moves' && k === this.mi) { ctx.fillStyle = '#fbe3b8'; ctx.fillRect(4, y - 1, 248, 13); drawCursor(1, y + 2); }
      typePill(mv.type, 8, y, 40);
      drawText(mv.name, 54, y + 2, C.ink, C.shadow);
      drawTextR(moveCostPts(s.id) + ' ' + GRIT, 250, y + 3, C.soft, null, FONT_SM);
    });
  }
}
function summaryScreen(i, list) { return openUI(new SummaryUI(i, list)); }

/* ---------------- the Sanctuary Burrow ----------------
   Wildlings that don't fit in your party go to the Wildbound Sanctuary. A hollow log in every Ranger Station (and one
   at the Sanctuary) leads into old burrows that run all the way there. It shows your party on the left and the Sanctuary's Wildlings on the right,
   and lets you send Wildlings to the Sanctuary, take them back, or swap one for another when your party is full.
   Wildlings sent to the Sanctuary are looked after there, so they come back healed. */
class StorageUI {
  constructor() { this.side = G.box.length ? 1 : 0; this.ix = [0, 0]; this.top = 0; this.msg = null; this.msgT = 0; }
  lists() { return [G.party, G.box]; }
  say(m) { this.msg = m; this.msgT = 150; }
  clamp() { const L = this.lists(); for (const s of [0, 1]) this.ix[s] = Math.max(0, Math.min(this.ix[s], L[s].length - 1)); }
  update() {
    if (this.msgT > 0 && --this.msgT === 0) this.msg = null;
    if (inp.rep('left') || inp.rep('right')) { this.side ^= 1; sfx('move'); }
    const n = this.lists()[this.side].length;
    if (n) {
      let i = this.ix[this.side];
      if (inp.rep('up')) i = (i - 1 + n) % n;
      if (inp.rep('down')) i = (i + 1) % n;
      if (i !== this.ix[this.side]) { this.ix[this.side] = i; sfx('move'); }
    }
    const b = this.ix[1];
    if (b < this.top) this.top = b;
    if (b >= this.top + 6) this.top = b - 5;
    if (inp.ok()) { if (n) { sfx('blip'); resolveUI(this, { side: this.side, i: this.ix[this.side] }); } else sfx('deny'); }
    else if (inp.back()) { sfx('back'); resolveUI(this, null); }
  }
  draw() {
    paperBg('SANCTUARY BURROW');
    const L = this.lists();
    const panel = (s, x, title, list, top) => {
      const act = this.side === s;
      drawBox(x, 21, 124, 128, { fill: act ? '#fbf6ea' : '#ece2cc' });
      drawText(title, x + 9, 28, act ? '#3d6b4a' : C.soft, null, FONT_SM);
      if (!list.length) drawText(s ? 'No one here yet' : 'Empty', x + 14, 64, C.soft, null, FONT_SM);
      list.slice(top, top + 6).forEach((m, k) => {
        const y = 38 + k * 18, sel = top + k === this.ix[s];
        if (sel) { ctx.fillStyle = act ? '#fbe3b8' : '#e2d6bc'; ctx.fillRect(x + 4, y - 1, 116, 17); if (act) drawCursor(x + 5, y + 4); }
        drawArt(monArt(m.sp, 'icon'), x + 11, y - 1, 16, 16);
        drawText(monName(m), x + 30, y + 1, C.ink, null, FONT_SM);
        drawText('Lv' + m.lvl, x + 30, y + 9, C.soft, null, FONT_SM);
        if (m.hp <= 0) drawTextR('FAINTED', x + 118, y + 9, C.sel, null, FONT_SM);
      });
      // little arrows when the Sanctuary's list goes on above or below
      ctx.fillStyle = C.soft;
      if (top > 0) for (let i = 0; i < 4; i++) ctx.fillRect(x + 112 - i, 26 + i, 1 + i * 2, 1);
      if (top + 6 < list.length) for (let i = 0; i < 4; i++) ctx.fillRect(x + 112 - i, 146 - i, 1 + i * 2, 1);
    };
    panel(0, 2, `PARTY ${L[0].length}/6`, L[0], 0);
    panel(1, 130, `SANCTUARY ${L[1].length}`, L[1], this.top);
    drawBox(2, 151, 252, 38);
    const cur = L[this.side][this.ix[this.side]];
    const text = this.msg || (cur ? `${monName(cur)}, Lv${cur.lvl}. ${this.side ? 'Resting at the Sanctuary.' : 'Travelling with you.'}` : this.side ? 'No Wildlings are staying at the Sanctuary yet.' : '');
    wrapText(text, 232, FONT_SM).slice(0, 2).forEach((l, k) => drawText(l, 12, 157 + k * 9, C.ink, null, FONT_SM));
    drawText('LEFT/RIGHT: side   A: choose   B: done', 12, 177, C.soft, null, FONT_SM);
  }
}
async function storageScreen() {
  const ui = new StorageUI();
  let pending = openUI(ui);
  for (;;) {
    const sel = await pending;
    pending = new Promise(res => ui._res = res);
    if (!sel) { removeUI(ui); return; }
    if (sel.side === 0) {
      const m = G.party[sel.i];
      const r = await choose(['Send to Sanctuary', 'Summary', 'Cancel'], { x: W - 150, y: 86, w: 148, cancel: 2 });
      if (r === 1) await summaryScreen(sel.i);
      else if (r === 0) {
        if (G.party.length <= 1) { sfx('deny'); ui.say('You need to keep at least one Wildling with you!'); continue; }
        if (!G.party.some((x, k) => k !== sel.i && x.hp > 0)) { sfx('deny'); ui.say('Keep at least one Wildling with you that can still battle!'); continue; }
        G.party.splice(sel.i, 1); healMon(m); G.box.push(m); sfx('buy');
        ui.say(`${monName(m)} went to rest at the Sanctuary.`); ui.clamp();
      }
    } else {
      const m = G.box[sel.i], full = G.party.length >= 6;
      const r = await choose([full ? 'Swap into party' : 'Take with you', 'Summary', 'Cancel'], { x: W - 150, y: 86, w: 148, cancel: 2 });
      if (r === 1) await summaryScreen(sel.i, G.box);
      else if (r === 0) {
        if (!full) { G.box.splice(sel.i, 1); G.party.push(m); sfx('buy'); ui.say(`${monName(m)} joined your party!`); ui.clamp(); continue; }
        const t = await partyScreen('swap');
        if (t < 0) continue;
        const out = G.party[t]; healMon(out); G.party[t] = m; G.box[sel.i] = out; sfx('buy');
        ui.say(`${monName(m)} joined your party, and ${monName(out)} went to rest at the Sanctuary.`);
      }
    }
  }
}
// the hollow log's script, for the Ranger Stations and the Sanctuary
async function sanctuaryLink() {
  if (!G.party.length) return say('A hollow log lined with soft bark. Something rustles deep inside.');
  sfx('menu');
  if (!G.flags.linkIntro) {
    G.flags.linkIntro = true;
    await say('A hollow log lined with soft bark. Old burrows run from here all the way to the Wildbound Sanctuary.');
    await say('Wildlings that don\'t fit in your party wait at the Sanctuary. Call them through the burrow, or send others home to rest.');
  }
  await storageScreen();
}
// told the first time a Wildling has to go to the Sanctuary
async function sanctuaryHint(sayFn) {
  if (G.flags.boxHint) return;
  G.flags.boxHint = true;
  await sayFn('You can swap Wildlings with the Sanctuary at the hollow log in any Ranger Station.');
}

/* ---------------- bag ---------------- */
class ListUI {
  constructor(o) { this.o = o; this.i = 0; this.top = 0; }
  get items() { return this.o.items(); }
  update() {
    const n = this.items.length; let i = this.i;
    const rows = this.o.rows || 7;
    if (inp.rep('up')) i = (i - 1 + n) % n;
    if (inp.rep('down')) i = (i + 1) % n;
    if (inp.rep('left')) i = Math.max(0, i - rows);
    if (inp.rep('right')) i = Math.min(n - 1, i + rows);
    if (i !== this.i) { this.i = i; sfx('move'); }
    if (this.i < this.top) this.top = this.i;
    if (this.i >= this.top + rows) this.top = this.i - rows + 1;
    if (inp.ok()) { sfx('blip'); resolveUI(this, this.i); }
    else if (inp.back()) { sfx('back'); resolveUI(this, -1); }
  }
  draw() { this.o.draw(this); }
}
function bagItems() { return ITEM_ORDER.filter(id => G.bag[id] > 0); }
// ranger tools sit at the bottom of the Bag once you have them (not in battle, where they're no use)
const TOOL_FLAGS = { hook: 'toolHook', rope: 'toolRope' };
function bagTools() { return Object.keys(TOOL_FLAGS).filter(id => G.flags && G.flags[TOOL_FLAGS[id]]); }
// target: a party slot chosen first (Item on the party screen); items then go straight to that Wildling
async function bagScreen(mode, battle, target) {
  const ui = new ListUI({
    rows: 7,
    items: () => bagItems().concat(mode === 'battle' || target != null ? [] : bagTools(), ['close']),
    draw: (u) => {
      paperBg(target != null ? 'BAG: ' + monName(G.party[target]).toUpperCase() : 'BAG');
      drawTextR('$' + G.money, W - 8, 5, '#fbf6ea', '#2b4f36');
      const list = u.items;
      drawBox(2, 20, 252, 124);
      list.slice(u.top, u.top + 7).forEach((id, k) => {
        const y = 30 + k * 16, idx = u.top + k;
        if (id === 'close') drawText('Close bag', 30, y + 3, C.ink, C.shadow);
        else { ctx.drawImage(itemIcon(id), 12, y); drawText(ITEMS[id].name, 32, y + 4, C.ink, C.shadow); drawTextR(ITEMS[id].kind === 'tool' ? 'TOOL' : 'x' + G.bag[id], 244, y + 4, C.ink); }
        if (idx === u.i) drawCursor(id === 'close' ? 20 : 7, y + 4);
      });
      drawBox(2, 146, 252, 44);
      const cur = list[u.i];
      const lines = wrapText(cur === 'close' ? 'Put the bag away.' : ITEMS[cur].desc, 228);
      lines.slice(0, 3).forEach((l, k) => drawText(l, 12, (lines.length > 2 ? 152 : 157) + k * (lines.length > 2 ? 11 : 15), C.ink, C.shadow));
    }
  });
  let pending = openUI(ui);
  for (;;) {
    const i = await pending;
    pending = new Promise(res => ui._res = res);
    const list = ui.items;
    if (i < 0 || list[i] === 'close') { removeUI(ui); return null; }
    const id = list[i], it = ITEMS[id];
    if (mode === 'battle') {
      if (it.kind === 'charm') { removeUI(ui); return { item: id }; }
      if (it.kind === 'repel') { await say('Use it while you\'re out walking, not in a battle.'); continue; }
      const t = target != null ? target : await partyScreen('item');
      if (t < 0) continue;
      const m = G.party[t];
      const ok = it.kind === 'revive' ? m.hp <= 0 : it.kind === 'heal' ? (m.hp > 0 && m.hp < maxHP(m)) : it.kind === 'grit' ? (m.hp > 0 && gritOf(m) < gritMax(m)) : !!m.status;
      if (!ok) { await say('It won\'t have any effect.'); continue; }
      removeUI(ui); return { item: id, target: t };
    }
    // field use
    if (it.kind === 'tool') { await say(it.use); continue; }
    if (it.kind === 'charm') { await say('Throw this at a wild Wildling during a battle.'); continue; }
    if (!G.party.length) { await say('You don\'t have any Wildlings yet.'); continue; }
    if (it.kind === 'repel') {
      if (G.repel > 0) { await say('The last spray hasn\'t worn off yet.'); continue; }
      G.repel = it.steps; useItem(id); sfx('heal');
      await say('You sprayed on the Citronella. Weaker wild Wildlings will keep away for a while.');
      if (ui.i >= ui.items.length) ui.i = ui.items.length - 1;
      continue;
    }
    if (target != null) await useOnWildling(id, G.party[target]);
    else {
      // after each use the party stays up, so the next Wildling can have one too (B goes back to the Bag)
      for (;;) {
        const t = await partyScreen('item');
        if (t < 0) break;
        await useOnWildling(id, G.party[t]);
        if (!(G.bag[id] > 0)) break;
      }
    }
    if (ui.i >= ui.items.length) ui.i = ui.items.length - 1;
  }
}
// one field item on one Wildling; false if it would do nothing
async function useOnWildling(id, m) {
  const it = ITEMS[id];
  if (it.kind === 'revive') {
    if (m.hp > 0) { await say('It won\'t have any effect.'); return false; }
    m.hp = Math.max(1, Math.floor(maxHP(m) / 2)); m.status = null; useItem(id); sfx('heal');
    await say(`${monName(m)} came to and is back on its feet!`);
  } else if (it.kind === 'heal') {
    if (m.hp <= 0 || m.hp >= maxHP(m)) { await say('It won\'t have any effect.'); return false; }
    const amt = Math.min(it.heal, maxHP(m) - m.hp); m.hp += amt; useItem(id); sfx('heal');
    await say(`${monName(m)} recovered ${amt} HP!`);
  } else if (it.kind === 'grit') {
    if (m.hp <= 0 || gritOf(m) >= gritMax(m)) { await say('It won\'t have any effect.'); return false; }
    const g = gainGrit(m, it.grit); useItem(id); sfx('heal');
    await say(`${monName(m)} ${id === 'tea' ? 'sipped the tea' : 'wolfed it down'} and got its ${GRIT} back! (+${g})`);
  } else {
    if (!m.status) { await say('It won\'t have any effect.'); return false; }
    m.status = null; useItem(id); sfx('heal');
    await say(`${monName(m)} feels much better!`);
  }
  return true;
}

/* ---------------- shop ----------------
   Buying from the stock, or selling from the Bag for half what the item costs. How many you already
   have sits in the title bar beside your money, clear of the list. */
const sellPrice = id => Math.floor(ITEMS[id].price / 2);
const sellable = () => bagItems().filter(id => ITEMS[id].price > 0 && ITEMS[id].kind !== 'tool');
async function shopScreen(stock, selling) {
  const price = id => selling ? sellPrice(id) : ITEMS[id].price;
  const ui = new ListUI({
    rows: 7,
    items: () => (selling ? sellable() : stock).concat(['close']),
    draw: (u) => {
      paperBg(selling ? 'SELL' : 'RANGER SUPPLIES');
      drawTextR('$' + G.money, W - 8, 5, '#fbf6ea', '#2b4f36');
      const sel = u.items[u.i];
      if (sel && sel !== 'close') drawTextR('IN BAG: ' + (G.bag[sel] || 0), W - 16 - textW('$' + G.money), 6, '#d8ecd0', null, FONT_SM);
      drawBox(2, 20, 252, 124);
      // seven rows fit; a longer stock list scrolls, with arrows showing there's more
      u.items.slice(u.top, u.top + 7).forEach((id, k) => {
        const y = 30 + k * 16;
        if (id === 'close') drawText('Done', 30, y + 3, C.ink, C.shadow);
        else { ctx.drawImage(itemIcon(id), 12, y); drawText(ITEMS[id].name, 32, y + 4, C.ink, C.shadow); drawTextR('$' + price(id), 244, y + 4, C.ink); }
        if (u.top + k === u.i) drawCursor(id === 'close' ? 20 : 7, y + 4);
      });
      const tri = (x, y, up) => { ctx.fillStyle = C.soft; for (let r = 0; r < 3; r++) ctx.fillRect(x - r, up ? y + r : y + 2 - r, 1 + 2 * r, 1); };
      if (u.top > 0) tri(128, 23, true);
      if (u.top + 7 < u.items.length) tri(128, 139, false);
      drawBox(2, 146, 252, 44);
      const cur = u.items[u.i];
      const txt = cur === 'close' ? (selling ? 'Finish selling.' : 'Finish shopping.') : ITEMS[cur].desc;
      const tl = wrapText(txt, 228); tl.slice(0, 3).forEach((l, k) => drawText(l, 12, (tl.length > 2 ? 152 : 157) + k * (tl.length > 2 ? 11 : 15), C.ink, C.shadow));
      if (selling && u.items.length === 1) drawText('Nothing in your Bag to sell.', 30, 46, C.soft, null, FONT_SM);
    }
  });
  let pending = openUI(ui);
  for (;;) {
    const i = await pending;
    pending = new Promise(res => ui._res = res);
    if (i < 0 || ui.items[i] === 'close') { removeUI(ui); return; }
    const id = ui.items[i], it = ITEMS[id];
    if (selling) {
      const qty = await openUI(new QtyUI(id, G.bag[id], sellPrice(id)));
      if (qty <= 0) continue;
      const pay = qty * sellPrice(id);
      if (await ask(`Sell ${qty} ${it.name}${qty > 1 ? 's' : ''} for $${pay}?`) !== 0) continue;
      G.bag[id] -= qty; if (G.bag[id] <= 0) G.bag[id] = 0;
      G.money += pay; sfx('buy');
      await say('Clerk: Pleasure doing business!');
      if (ui.i >= ui.items.length) ui.i = ui.items.length - 1;
      continue;
    }
    if (G.money < it.price) { sfx('deny'); await say('Clerk: Sorry, mate. You can\'t afford that one.'); continue; }
    const max = Math.min(99, Math.floor(G.money / it.price));
    const qty = await openUI(new QtyUI(id, max));
    if (qty <= 0) continue;
    const cost = qty * it.price;
    const a = await ask(`${qty} ${it.name}${qty > 1 ? 's' : ''} will be $${cost}. OK?`);
    if (a !== 0) continue;
    G.money -= cost; addItem(id, qty); sfx('buy');
    await say(`Clerk: Here you go! Thanks heaps.`);
    if (id === 'charm' && qty >= 10) { addItem('swift', 1); await say('Clerk: You bought ten! Have a Swift Charm on the house.'); }
  }
}
class QtyUI {
  constructor(id, max, unit) { this.id = id; this.max = max; this.n = 1; this.unit = unit != null ? unit : ITEMS[id].price; }
  update() {
    let n = this.n;
    if (inp.rep('up')) n++; if (inp.rep('down')) n--; if (inp.rep('right')) n += 10; if (inp.rep('left')) n -= 10;
    n = clamp(n, 1, this.max);
    if (n !== this.n) { this.n = n; sfx('move'); }
    if (inp.ok()) { sfx('blip'); closeUI(this, this.n); } else if (inp.back()) { sfx('back'); closeUI(this, 0); }
  }
  draw() {
    drawBox(132, 104, 122, 40);
    drawText('x' + String(this.n).padStart(2, '0'), 144, 114, C.ink, C.shadow);
    drawTextR('$' + this.n * this.unit, 246, 114, C.ink, C.shadow);
    drawText('UP/DOWN 1  L/R 10', 142, 130, C.soft, null, FONT_SM);
  }
}

/* ---------------- journal ---------------- */
async function journalScreen() {
  const ui = new ListUI({
    rows: 9,
    items: () => DEX_ORDER,
    draw: (u) => {
      paperBg('FIELD JOURNAL');
      drawTextR('SEEN ' + countFlags(G.seen) + '  BONDED ' + countFlags(G.caught), W - 8, 6, '#fbf6ea', null, FONT_SM);
      drawBox(2, 20, 130, 170);
      DEX_ORDER.slice(u.top, u.top + 9).forEach((sp, k) => {
        const y = 30 + k * 17, idx = u.top + k;
        if (G.caught[sp]) ctx.drawImage(itemIcon('ball'), 0, 0, 16, 16, 14, y, 9, 9);
        drawText(String(idx + 1).padStart(2, '0'), 26, y + 1, C.soft, null, FONT_SM);
        drawText(G.seen[sp] ? SPECIES[sp].name : '-----', 42, y, G.seen[sp] ? C.ink : C.soft, G.seen[sp] ? C.shadow : null);
        if (idx === u.i) drawCursor(6, y);
      });
      const sp = DEX_ORDER[u.i];
      drawBox(134, 20, 120, 170, { fill: '#e4f0d8' });
      if (G.seen[sp]) {
        drawArt(monArt(sp), 154, 16);
        drawTextC(SPECIES[sp].name, 194, 96, C.ink, C.shadow);
        SPECIES[sp].types.forEach((t, k, a) => typePill(t, 194 - a.length * 20 + k * 40 + 1, 110, 38));
        drawTextC(G.caught[sp] ? 'BONDED' : 'SEEN', 194, 126, G.caught[sp] ? '#3d6b4a' : C.soft, null, FONT_SM);
        // base stats in two columns (bond with it to fill them in): Attack/Magic, Defence/Warding, HP/Speed
        const b = SPECIES[sp].base;
        [['ATK', 'atk'], ['MAG', 'mag'], ['DEF', 'def'], ['WRD', 'wrd'], ['HP', 'hp'], ['SPD', 'spd']].forEach(([l, k], j) => {
          const cx = 142 + (j % 2) * 56, cy = 138 + (j >> 1) * 9;
          drawText(l, cx, cy, C.soft, null, FONT_SM);
          drawTextR(G.caught[sp] && b[k] != null ? String(b[k]) : '?', cx + 48, cy, C.ink, null, FONT_SM);
        });
        drawTextC('A: read entry', 194, 168, C.soft, null, FONT_SM);
      } else {
        // the silhouette is clipped to the panel so it can't ride up into the header
        ctx.save(); ctx.beginPath(); ctx.rect(134, 20, 120, 170); ctx.clip();
        ctx.globalAlpha = 0.9; drawArt(monArt(sp, 'shadow'), 154, 32); ctx.globalAlpha = 1;
        ctx.restore();
        drawTextC('Not yet seen', 194, 120, C.soft, null, FONT_SM);
      }
      drawTextC('LEFT/RIGHT: page', 194, 177, C.soft, null, FONT_SM);
    }
  });
  let pending = openUI(ui);
  for (;;) {
    const i = await pending;
    pending = new Promise(res => ui._res = res);
    if (i < 0) { removeUI(ui); return; }
    const sp = DEX_ORDER[i];
    if (!G.seen[sp]) { sfx('deny'); continue; }
    cry(sp);
    await say(`${SPECIES[sp].name}: ${SPECIES[sp].dex}`);
  }
}

/* ---------------- field guide ----------------
   A short how-to from the field menu: pick a topic on the left, read it on the right. */
const GUIDE = [
  ['Grit', 'Moves cost Grit, not PP. FIRED UP (3/4 or more): hits harder, more critical hits. WINDED (under 1/4): hits softer, aims worse, no critical hits. REST: a BREATHER wins back half, or BRACE for less Grit and half damage that turn. Out of Grit? DIG DEEP and pay HP to use a move anyway. Wildlings waiting in your party slowly get Grit back.'],
  ['Grit tricks', 'A super-effective or critical hit gives the target a SECOND WIND. A knockout ROUSES the winner. Some attacks sap the foe\'s Grit. ALL-IN moves (offered from Lv. 30) spend every point and hit harder the more they spend. Winded wild Wildlings bond more easily. Bosses come fired up. Anzac Biscuits and Damper help too.'],
  ['Magic', 'Physical moves pit Attack against Defence. Magic moves (beams, songs, glows and elemental blasts) pit Magic against Warding. A burn only weakens physical moves. A move\'s details say PHYSICAL, MAGIC or STATUS.'],
  ['Types', 'There are 12 types. A move that matches its user\'s type hits 1.5x as hard. Against the right type a move is super effective (2x), against the wrong one it\'s not very effective (half), and a few do nothing at all. APEX Wildlings, the giants of the first age, shrug off most elements; only Apex and Frost moves hit them hard.'],
  ['Abilities', 'Every Wildling has an ability that works by itself in battle. Some soften blows, some hit back, some heal or strike first. A Wildling\'s summary gives a hint; watch the battle messages to learn the rest.'],
  ['Status', 'POISON and BURNS hurt at the end of every turn. PARALYSIS halves Speed and can stop a move. SLEEP lasts a few turns. Tea Tree Balm cures them all. Venom types can\'t be poisoned, Blaze types can\'t be burned and Volt types can\'t be paralysed.'],
  ['Bonding', 'Wear a wild Wildling down, then throw a Bond Charm from your Bag. The more worn out it is, the better your chances. Swift Charms work even better. Bonding earns Exp. Points too. Trainers\' Wildlings can\'t be bonded with.'],
  ['Levels', 'Wildlings earn Exp. Points from battles. Each level raises their stats, and at set levels they learn new moves or evolve. Wildlings further from home are tougher, so train up as you go.'],
  ['Shared Exp.', 'Wildlings that sit out a battle still get half the Exp. while their Shared Exp. is on (the green XP tag on the WILDLINGS screen). Pick a Wildling there to switch it on or off.'],
  ['Tools', 'Ranger tools stay in your Bag. The Lantana Hook clears lantana thickets, and the Ranger\'s Rope climbs cliffs at a ranger\'s stake. Face the spot and press A.'],
  ['Travel', 'Shift or the RUN button switches running on and off. MAP shows the Southern Reach and what to do next. Ranger Stations heal your Wildlings for free.'],
  ['Saving', 'The game saves by itself whenever you reach a new place or finish a battle (turn it off in OPTIONS). SAVE saves straight away. Each device keeps its own save: OPTIONS > SAVE CODE copies yours to load on another device.'],
  ['Flying', 'Leader Corella\'s Sky Whistle calls an Aquilarch. Choose FLY from this menu anywhere outdoors and pick a town you\'ve visited. You land outside its Ranger Station. It can\'t reach you in caves or buildings, and when the story needs you somewhere, it only flies you close by.']
];
async function guideScreen() {
  const ui = new ListUI({
    rows: 11,
    items: () => GUIDE.map((g, i) => i).concat(['close']),
    draw: (u) => {
      paperBg('FIELD GUIDE');
      drawBox(2, 20, 108, 170);
      u.items.slice(u.top, u.top + 11).forEach((id, k) => {
        const y = 30 + k * 14, idx = u.top + k;
        drawText(id === 'close' ? 'Close' : GUIDE[id][0], 16, y, id === 'close' ? C.soft : C.ink, id === 'close' ? null : C.shadow);
        if (idx === u.i) drawCursor(6, y);
      });
      drawBox(112, 20, 144, 170, { fill: '#e4f0d8' });
      const cur = u.items[u.i];
      wrapText(cur === 'close' ? 'Put the guide away.' : GUIDE[cur][1], 128, FONT_SM).slice(0, 18).forEach((l, k) => drawText(l, 120, 30 + k * 9, C.ink, null, FONT_SM));
    }
  });
  let pending = openUI(ui);
  for (;;) {
    const i = await pending;
    pending = new Promise(res => ui._res = res);
    if (i < 0 || ui.items[i] === 'close') { removeUI(ui); return; }
  }
}

/* ---------------- region map ----------------
   A map of the Southern Reach from the field menu. Lodge towns and the city are red,
   other towns yellow, landmarks purple diamonds and stops on the roads small white dots;
   the player's spot blinks. The arrows move a ring freely over the map (ReachPointer
   in reachmap.js); put it on a marker to see that place. Post-game places appear once
   Crake has been beaten. */
const REACH_TOWNS = {
  wattle: [34, 138], billabong: [34, 110], galah: [50, 82], coral: [96, 116], opal: [104, 82], thunder: [96, 48],
  fernvale: [140, 36], mangrove: [190, 38], cinder: [216, 66], harbour: [210, 108]
};
const REACH_PLACES = [
  { t: 'wattle', name: 'Wattle Creek', maps: ['home', 'rivalh', 'lab'], blurb: 'Your home town, and the Wildbound Sanctuary.' },
  { r: ['wattle', 'billabong'], name: 'Bushwalk Track', maps: ['route1', 'creek'], blurb: 'Tall grass full of young Wildlings.' },
  { t: 'billabong', name: 'Billabong Bend', maps: ['bbhouse', 'bbhouse2', 'stationB'], blurb: 'A quiet town beside the water.' },
  { r: ['billabong', 'galah'], name: 'Ironbark Woods', maps: ['woods', 'foothills'], blurb: 'A maze of tall ironbarks, then the Galah Foothills.' },
  { t: 'galah', name: 'Galah Heights', maps: ['stationG', 'ghouse', 'lodge'], blurb: 'Leader Myrtle and the Bush Lodge.' },
  { r: ['galah', 'coral'], name: 'Saltbush Trail', maps: ['route3', 'saltpan'], blurb: 'The coast road east, past the Saltpan Flats.' },
  { t: 'coral', name: 'Coral Cove', maps: ['stationC', 'coralh', 'coralh2', 'tide'], blurb: 'Leader Marlin and the Tide Lodge, by the pier.' },
  { r: ['coral', 'opal'], name: 'Red Sand Track', maps: ['route4', 'willyflats'], blurb: 'Hot red desert, then the Willy-Willy Flats.' },
  { t: 'opal', name: 'Opal Ridge', maps: ['stationO', 'opalh', 'opalh2', 'opallodge'], blurb: 'Leader Jasper and the Opal Lodge.' },
  { r: ['opal', 'thunder'], name: 'Monsoon Track', maps: ['route5', 'stormridge'], blurb: 'Storm country, up to Stormfront Ridge.' },
  { t: 'thunder', name: 'Thunderhead', maps: [], blurb: 'Leader Volta and the Storm Lodge.' },
  { r: ['thunder', 'fernvale'], name: 'Rainforest Walk', maps: ['route6', 'grotto1', 'grotto2', 'canopygully'], blurb: 'Under the canopy and through the Glowworm Grotto.' },
  { t: 'fernvale', name: 'Fernvale', maps: [], blurb: 'Leader Corella and the Canopy Lodge, home of the Sky Wildlings.' },
  { r: ['fernvale', 'mangrove'], name: 'Mangrove Boardwalk', maps: ['route7', 'tidalcreek'], blurb: 'Boardwalks over croc country.' },
  { t: 'mangrove', name: 'Mangrove Hollow', maps: [], blurb: 'Leader Adder and the Fang Lodge.' },
  { r: ['mangrove', 'cinder'], name: 'Ashfall Road', maps: ['route8', 'lava1', 'lava2', 'obsidianpass'], blurb: 'Volcano country, and the Lava Tubes.' },
  { t: 'cinder', name: 'Cinder Plains', maps: [], blurb: 'Leader Flint and the Ember Lodge.' },
  { r: ['cinder', 'harbour'], name: 'Coastline Highway', maps: ['route9', 'clifftop'], blurb: 'Down the coast to the big port.' },
  { t: 'harbour', name: 'Harbour Heights', maps: [], blurb: 'Leader Rocco and the Iron Lodge. The busiest port in the Reach.' },
  { at: [176, 94], name: 'Red Centre Track', maps: ['route10'], blurb: 'The toughest Wildlings of the outback.', post: true },
  { at: [160, 70], name: 'Ancient Gorge', maps: ['gorge'], blurb: 'Rock art, and the den of the Thylarion.', post: true },
  { at: [140, 112], name: 'Sunset Coast', maps: ['route11'], blurb: 'The far shore beyond the Red Centre.', post: true },
  { at: [206, 124], name: 'Snowy Mountains', maps: ['route12', 'summittrack', 'ascent1', 'ascent2', 'ascent3'], blurb: 'The alpine high country, home of the Frost Wildlings.', post: true },
  { at: [190, 138], name: 'Ranger\'s Summit', maps: ['summit', 'summitS', 'councilhall', 'council1', 'council2', 'council3', 'council4', 'councilC'], blurb: 'Home of the Ranger Council.', post: true, town: true }
];
const REACH_ROADS = [['wattle', 'billabong'], ['billabong', 'galah'], ['galah', 'coral'], ['coral', 'opal'], ['opal', 'thunder'], ['thunder', 'fernvale'],
  ['fernvale', 'mangrove'], ['mangrove', 'cinder'], ['cinder', 'harbour']];
const REACH_POST_ROADS = [['harbour', [176, 94]], [[176, 94], [152, 90]], [[166, 92], [160, 70]], [[152, 90], [140, 112]], [[140, 112], [134, 126]], ['harbour', [206, 124]], [[206, 124], [190, 138]]];
const reachPt = a => typeof a === 'string' ? REACH_TOWNS[a] : a;
const placePos = pl => pl.t ? REACH_TOWNS[pl.t] : pl.r ? [(REACH_TOWNS[pl.r[0]][0] + REACH_TOWNS[pl.r[1]][0]) / 2, (REACH_TOWNS[pl.r[0]][1] + REACH_TOWNS[pl.r[1]][1]) / 2] : pl.at;
// which place a map belongs to: a town's own map, its houses, station and Lodge, or a road's maps
function placeOfMap(places, id) {
  return places.findIndex(pl => {
    if (pl.maps.includes(id) || pl.t === id) return true;
    if (!pl.t || typeof REGIONS === 'undefined') return false;
    const R = REGIONS.find(R => R.town.id === pl.t);
    return !!R && [R.town.id + 'S', R.town.id + 'H1', R.town.id + 'H2', R.gym.id].includes(id);
  });
}
// the map itself (reachMapImg, drawReachMap) and its markers are painted in reachmap.js
class RegionMapUI {
  constructor() {
    this.post = !!(G.flags.crakeFinal && G.flags.badge8);
    this.places = REACH_PLACES.filter(pl => !pl.post || this.post);
    this.here = placeOfMap(this.places, World.id);
    const spots = this.places.map(placePos);
    this.cur = new ReachPointer(spots, spots[Math.max(0, this.here)]);
  }
  // the place inside the ring (-1 for none)
  get i() { return this.cur.i; }
  set i(k) { this.cur.jump(k); }
  update() {
    this.cur.update();
    if (inp.back() || inp.ok()) { sfx('back'); closeUI(this); }
  }
  draw() {
    paperBg('THE SOUTHERN REACH');
    drawBox(2, 20, 252, 128, { fill: '#5a9ad0' });
    drawReachMap(this.post);
    // markers by kind (reachKind); where you are blinks white
    const blink = (Game.frame >> 4) & 1;
    this.places.forEach((pl, k) => reachMarker(...placePos(pl), reachKind(pl), k === this.here && blink ? '#ffffff' : null));
    this.cur.draw();
    // what to do next, in a strip across the top of the map
    const gl = wrapText('NEXT: ' + nextGoal(), 236, FONT_SM).slice(0, 3);
    ctx.fillStyle = 'rgba(251,246,234,0.92)'; ctx.fillRect(6, 24, 244, 5 + gl.length * 9);
    gl.forEach((l, k) => drawText(l, 10, 27 + k * 9, C.ink, null, FONT_SM));
    const pl = this.places[this.i];
    drawBox(2, 150, 252, 40);
    if (!pl) {
      drawText('Arrows: move the ring', 12, 158, C.soft, null);
      drawText('Put it on a marker to see what\'s there.', 12, 171, C.soft, null, FONT_SM);
      return;
    }
    drawText(pl.name, 12, 158, C.ink, C.shadow);
    if (this.i === this.here) drawTextR('YOU ARE HERE', 244, 159, C.sel, null, FONT_SM);
    wrapText(pl.blurb, 232, FONT_SM).slice(0, 2).forEach((l, k) => drawText(l, 12, 171 + k * 8, C.soft, null, FONT_SM));
  }
}
function regionMap() { return openUI(new RegionMapUI()); }

/* ---------------- ranger card ---------------- */
async function rangerCard() {
  const ui = {
    update() { if (inp.ok() || inp.back()) { sfx('back'); closeUI(this); } },
    draw() {
      paperBg('RANGER CARD');
      drawBox(10, 24, 236, 100, { fill: '#f6ecd6' });
      cardPerson('player', 214, 118);
      const rows = [['NAME', G.name], ['MONEY', '$' + G.money], ['JOURNAL', countFlags(G.seen) + ' seen / ' + countFlags(G.caught) + ' bonded'], ['TIME', fmtTime(G.time)]];
      rows.forEach(([a, b], k) => { drawText(a, 22, 32 + k * 22, C.soft, null, FONT_SM); drawText(b, 22, 41 + k * 22, C.ink, C.shadow); });
      drawBox(10, 126, 236, 62, { fill: '#f6ecd6' });
      drawText('LODGE BADGES', 20, 132, C.soft, null, FONT_SM);
      BADGES.forEach(([flag, ic, nm], i) => {
        const bx = 18 + (i % 4) * 57, by = 142 + Math.floor(i / 4) * 21;
        if (G.flags[flag]) { ctx.drawImage(itemIcon(ic), bx, by); drawText(nm, bx + 18, by + 5, C.ink, null, FONT_SM); }
        else { ctx.fillStyle = '#e2d6c0'; ctx.fillRect(bx + 3, by + 3, 10, 10); drawText('---', bx + 18, by + 5, C.soft, null, FONT_SM); }
      });
    }
  };
  await openUI(ui);
}

/* ---------------- starter card ---------------- */
function monCard(sp) {
  const t0 = SPECIES[sp].types[0], others = STARTERS.map(x => SPECIES[x].types[0]).filter(t => t !== t0);
  const beats = others.filter(t => typeEff(t0, [t]) > 1), fears = others.filter(t => typeEff(t, SPECIES[sp].types) > 1);
  const hint = [beats.length && 'Strong vs ' + beats.join('/'), fears.length && 'Weak to ' + fears.join('/')].filter(Boolean);
  const card = { draw() {
    drawBox(70, 12, 116, 100 + hint.length * 9, { fill: '#e4f0d8' }); drawArt(monArt(sp), 88, 13 + ((Game.frame >> 5) & 1)); SPECIES[sp].types.forEach(t => typePill(t, 108, 92, 40));
    hint.forEach((l, k) => drawTextC(l, 128, 106 + k * 9, C.ink, null, FONT_SM));
  } };
  UIs.push(card);
  return card;
}

/* ---------------- name entry ---------------- */
const NAME_ROWS = ['ABCDEFGHI', 'JKLMNOPQR', 'STUVWXYZ-', 'abcdefghi', 'jklmnopqr', 'stuvwxyz.'];
class NameUI {
  constructor(def) { this.name = ''; this.def = def; this.cx = 0; this.cy = 0; inp.textMode = true; inp.typed = []; }
  add(ch) { if (this.name.length < 8) { this.name += ch; sfx('move'); } else sfx('deny'); }
  del() { if (this.name.length) { this.name = this.name.slice(0, -1); sfx('back'); } }
  finish() { inp.textMode = false; const n = this.name.trim() || this.def; sfx('blip'); closeUI(this, n.charAt(0).toUpperCase() + n.slice(1)); }
  update() {
    while (inp.typed.length) {
      const k = inp.typed.shift();
      if (k === '\n') return this.finish();
      if (k === '\b') this.del(); else this.add(k);
    }
    const rows = NAME_ROWS.length + 1;
    if (inp.rep('up')) { this.cy = (this.cy - 1 + rows) % rows; sfx('move'); }
    if (inp.rep('down')) { this.cy = (this.cy + 1) % rows; sfx('move'); }
    if (inp.pressed('menu')) { this.cy = NAME_ROWS.length; this.cx = 2; sfx('move'); }
    const cols = this.cy === NAME_ROWS.length ? 3 : 9;
    if (inp.rep('left')) { this.cx = (this.cx - 1 + cols) % cols; sfx('move'); }
    if (inp.rep('right')) { this.cx = (this.cx + 1) % cols; sfx('move'); }
    if (this.cx >= cols) this.cx = cols - 1;
    if (inp.pressed('b')) this.del();
    if (inp.ok()) {
      if (this.cy < NAME_ROWS.length) this.add(NAME_ROWS[this.cy][this.cx]);
      else if (this.cx === 0) this.add(' ');
      else if (this.cx === 1) this.del();
      else this.finish();
    }
  }
  // a tap on the screen picks the letter (or SPACE, DEL, OK) under it
  tapAt(x, y) {
    for (let r = 0; r < NAME_ROWS.length; r++) for (let c = 0; c < 9; c++) {
      const px = 28 + c * 24, py = 66 + r * 15;
      if (x >= px - 10 && x < px + 14 && y >= py - 4 && y < py + 11) { this.cy = r; this.cx = c; this.add(NAME_ROWS[r][c]); return; }
    }
    const py = 66 + 6 * 15 + 2;
    if (y >= py - 5 && y < py + 13) for (let c = 0; c < 3; c++) {
      const px = 28 + c * 76;
      if (x >= px - 10 && x < px + 50) { this.cy = NAME_ROWS.length; this.cx = c; if (c === 0) this.add(' '); else if (c === 1) this.del(); else this.finish(); return; }
    }
  }
  draw() {
    paperBg('WHAT\'S YOUR NAME?');
    drawBox(40, 24, 176, 28);
    const shown = this.name || '';
    drawText(shown, 56, 34, C.ink, C.shadow);
    if ((Game.frame >> 4) & 1 && shown.length < 8) { ctx.fillStyle = C.sel; ctx.fillRect(56 + shown.length * 8, 42, 7, 2); }
    if (!shown) drawText(this.def, 56, 34, '#c8b8a0');
    drawBox(8, 56, 240, 114);
    NAME_ROWS.forEach((r, y) => r.split('').forEach((ch, x) => {
      const px = 28 + x * 24, py = 66 + y * 15;
      drawText(ch, px, py, C.ink, C.shadow);
      if (this.cy === y && this.cx === x) drawCursor(px - 9, py);
    }));
    ['SPACE', 'DEL', 'OK'].forEach((s, x) => { const px = 28 + x * 76, py = 66 + 6 * 15 + 2; drawText(s, px, py, C.ink, C.shadow); if (this.cy === NAME_ROWS.length && this.cx === x) drawCursor(px - 9, py); });
    if (isTouch()) { drawTextC('Tap letters, or use the D-pad', 128, 174, C.soft, null, FONT_SM); drawTextC('MENU jumps to OK', 128, 183, C.soft, null, FONT_SM); }
    else { drawTextC('Type with your keyboard, or pick letters', 128, 174, C.soft, null, FONT_SM); drawTextC('Enter or OK to finish  (Esc jumps to OK)', 128, 183, C.soft, null, FONT_SM); }
  }
}
function nameEntry(def = 'Rowan') { return openUI(new NameUI(def)); }
{
  const cvN = document.getElementById('game');
  if (cvN) cvN.addEventListener('pointerdown', e => {
    const ui = UIs[UIs.length - 1];
    if (!(ui instanceof NameUI)) return;
    const r = cvN.getBoundingClientRect();
    ui.tapAt((e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H);
  });
}

/* ---------------- scenes: title, intro, ending ---------------- */
const TitleScene = {
  t: 0, prompt: true, chapter: 1,
  update() { this.t++; },
  // the Reach at sunset: jacarandas on one side, the red rock and a windpump of the outback on the other,
  // and the snowy Great Divide far off between them
  draw() {
    const g = ctx, circ = (x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
    const poly = pts => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.fill(); };
    const sky = [[0, '#241a36'], [40, '#4a2a4a'], [80, '#a8483a'], [110, '#e8843a'], [128, '#f4c070']];
    for (let y = 0; y < 128; y++) { let a = sky[0], b = sky[1]; for (let i = 0; i < sky.length - 1; i++) if (y >= sky[i][0]) { a = sky[i]; b = sky[i + 1]; } const t = (y - a[0]) / (b[0] - a[0]); const A = hex2rgb(a[1]), B = hex2rgb(b[1]); g.fillStyle = rgb2hex(...A.map((v, i) => Math.round(lerp(v, B[i], t)))); g.fillRect(0, y, W, 1); }
    for (let i = 0; i < 30; i++) { const x = (i * 97) % W, y = (i * 53) % 60; if (((this.t >> 4) + i) % 7) { g.fillStyle = '#f6e8d0'; g.fillRect(x, y, 1, 1); } }
    // the sun, sinking behind the red rock
    g.fillStyle = '#ffd27a'; circ(222, 98, 18);
    g.fillStyle = '#ffe6a0'; circ(222, 98, 11);
    g.fillStyle = '#e8843a'; for (let y = 92; y < 120; y += 5) g.fillRect(188, y, 68, 1 + Math.floor((y - 92) / 9));
    // the Great Divide, far off, with snow on its peaks
    const range = [[30, 124], [56, 104], [70, 109], [94, 86], [106, 94], [122, 80], [138, 96], [152, 90], [176, 112], [198, 124]];
    g.fillStyle = '#6a3a5a'; poly(range);
    g.fillStyle = '#5a3050'; poly([[122, 80], [138, 96], [152, 90], [176, 112], [198, 124], [130, 124]]);
    g.fillStyle = '#e8c4c8';
    for (const i of [3, 5, 7]) {
      const [px, py] = range[i], [ax, ay] = range[i - 1], [bx, by] = range[i + 1];
      const l = [px + (ax - px) * 0.3, py + (ay - py) * 0.3], r = [px + (bx - px) * 0.3, py + (by - py) * 0.3];
      poly([[px, py], l, [(l[0] + px) / 2, l[1] + 2], [(px + r[0]) / 2, r[1] - 1], r]);
    }
    // the red rock of the outback, lit along its top by the sunset
    g.fillStyle = '#6a2e2a'; poly([[156, 126], [170, 104], [178, 101], [236, 100], [244, 106], [256, 120], [256, 126]]);
    g.fillStyle = '#58262a'; g.fillRect(172, 110, 72, 2); g.fillRect(164, 118, 92, 2);
    g.fillStyle = '#b8583a'; g.fillRect(178, 101, 58, 1);
    // the plains: dusky grass under the jacarandas fading to red earth under the rock
    const pl = g.createLinearGradient(70, 0, 180, 0); pl.addColorStop(0, '#3a3046'); pl.addColorStop(1, '#8a3a24');
    g.fillStyle = pl; g.fillRect(0, 118, W, 10);
    // a windpump out on the plain, its wheel turning slowly
    g.strokeStyle = '#2a1418'; g.lineWidth = 1; g.beginPath();
    g.moveTo(129.5, 127); g.lineTo(134.5, 103); g.moveTo(139.5, 127); g.lineTo(134.5, 103);
    g.moveTo(131, 118.5); g.lineTo(138, 118.5); g.moveTo(132, 110.5); g.lineTo(137, 110.5);
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + this.t / 90; g.moveTo(134.5, 101.5); g.lineTo(134.5 + Math.cos(a) * 7, 101.5 + Math.sin(a) * 7); }
    g.stroke();
    g.fillStyle = '#2a1418'; poly([[135, 101], [145, 98], [145, 104]]);
    // jacarandas in flower
    const tree = (x, y, s) => {
      g.fillStyle = '#2a1418'; g.fillRect(x - 2 * s, y, 4 * s, 128 - y); g.fillRect(x - 8 * s, y + 4 * s, 7 * s, 2 * s); g.fillRect(x + 2 * s, y + 8 * s, 6 * s, 2 * s);
      const blobs = [[0, -8, 14], [-13, 0, 10], [13, -2, 11], [7, 8, 9], [-8, 9, 8]];
      for (const [col, k, ox, oy] of [['#4a3078', 1, 0, 0], ['#7a54b8', 0.8, 1, -1], ['#a684e0', 0.4, 4, -4]]) {
        g.fillStyle = col; for (const [dx, dy, r] of blobs) circ(x + (dx + ox * r / 10) * s, y + (dy + oy * r / 10) * s, r * k * s);
      }
      g.fillStyle = '#d8bcf4'; for (let i = 0; i < 18 * s; i++) g.fillRect(Math.round(x + (((i * 37) % 31) - 15) * s), Math.round(y + (((i * 23) % 25) - 18) * s), 1, 1);
    };
    tree(70, 96, 0.55); tree(-2, 92, 0.75); tree(26, 70, 1);
    // the ground, with fallen jacaranda flowers on one side and spinifex on the other
    g.fillStyle = '#2a1418'; g.fillRect(0, 128, W, 64);
    for (let x = 0; x < W; x += 3) g.fillRect(x, 125 + ((x * 7) % 4), 1, 4);
    g.fillStyle = '#6a4a9a'; for (let i = 0; i < 40; i++) { const h = (i * 2654435761) >>> 0; g.fillRect((h >>> 8) % 108, 129 + (h >>> 20) % 12, 2, 1); }
    g.strokeStyle = '#7a4a2a'; g.beginPath();
    for (const x of [162, 184, 207, 229, 248]) for (let k = -3; k <= 3; k++) { g.moveTo(x + 0.5, 128); g.lineTo(x + 0.5 + k * 2, 122 + Math.abs(k)); }
    g.stroke();
    // a few flowers drifting down from the jacarandas
    g.fillStyle = '#c8a8f0'; const k = this.t >> 2;
    for (let i = 0; i < 7; i++) g.fillRect((i * 29 + k) % 118, 58 + (i * 23 + k * 2) % 70, 2, 1);
    const ty = 20;
    g.font = '24px ' + FONT_FAMILY; g.textBaseline = 'top';
    const tw = g.measureText('WILDBOUND').width, tx = Math.round((W - tw) / 2);
    g.fillStyle = '#2a1418';
    for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2], [2, 2], [3, 3], [-2, 2], [2, -2], [-2, -2]]) g.fillText('WILDBOUND', tx + dx, ty + dy);
    const gr = g.createLinearGradient(0, ty, 0, ty + 24); gr.addColorStop(0, '#fff0a8'); gr.addColorStop(0.5, '#f4b840'); gr.addColorStop(1, '#d86a2a');
    g.fillStyle = gr; g.fillText('WILDBOUND', tx, ty);
    drawTextC('CHAPTER ' + this.chapter, 128, 52, '#f6e8d0', '#2a1418', FONT_SM);
    if (this.prompt && (this.t >> 5) & 1) drawTextC(isTouch() ? 'TAP A TO START' : 'PRESS Z OR TAP A', 128, 150, '#f6e8d0', '#2a1418');
    // Hide controls hint if menu is open to prevent overlap
    if (!UIs.length) drawTextC(isTouch() ? 'D-pad move  A confirm  B back  MENU menu' : 'Arrows move  Z confirm  X back  C menu', 128, 176, '#b8a088', null, FONT_SM);
  }
};
// the intro and the Ranger Card show the same people as battles: the HD sprites in Modern, the old ones in Classic
function cardPerson(look, cx, feetY) {
  const s = (typeof ATMOS !== 'undefined' && ATMOS.on) ? personSprite2(look, false) : trainerSprite(look);
  const k = s._hd || 1, w = s.width / k, h = s.height / k;
  ctx.drawImage(s, Math.round(cx - w / 2), Math.round(feetY - h), w, h);
}
const IntroScene = {
  t: 0, showMon: false, showBanksia: true,
  update() { this.t++; },
  draw() {
    for (let y = 0; y < H; y++) { const t = y / H; ctx.fillStyle = rgb2hex(Math.round(lerp(214, 160, t)), Math.round(lerp(236, 206, t)), Math.round(lerp(214, 160, t))); ctx.fillRect(0, y, W, 1); }
    ctx.fillStyle = '#a2c98e'; ctx.beginPath(); ctx.ellipse(128, 132, 110, 16, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#8cba78'; ctx.beginPath(); ctx.ellipse(128, 134, 90, 11, 0, 0, 7); ctx.fill();
    if (this.showBanksia) cardPerson('banksia', this.showMon ? 88 : 128, 118);
    if (this.showMon) drawArt(monArt('koalip'), 132, 70 + ((this.t >> 5) & 1));
    if (this.showPlayer) cardPerson('player', 128, 118);
  }
};
// chapter 1 and 2 end screens, and the Thylarion screen: a milestone inside Chapter 3 (the post-game).
// Chapter 3 runs in a fixed order (the Three, Crake and the Thylarion, then the Council), so
// the Champion's Hall of Fame (league.js) shows THE END; `last` here is only for older saves
// that became Champion before bonding with the Thylarion
const EndScene = {
  t: 0, last: false,
  update() { this.t++; },
  draw() {
    for (let y = 0; y < H; y++) { const t = y / H; ctx.fillStyle = rgb2hex(Math.round(lerp(18, 58, t)), Math.round(lerp(20, 34, t)), Math.round(lerp(44, 60, t))); ctx.fillRect(0, y, W, 1); }
    for (let i = 0; i < 50; i++) { const x = (i * 131) % W, y = (i * 71) % 120; if (((this.t >> 3) + i) % 9) { ctx.fillStyle = i % 5 ? '#d8d8f0' : '#f8e070'; ctx.fillRect(x, y, 1, 1); } }
    const ch2 = this.chapter >= 2, ch3 = this.chapter === 3;
    drawTextC(ch3 ? 'THE THYLARION LEGEND' : ch2 ? 'CHAPTER 2 COMPLETE' : 'CHAPTER 1 COMPLETE', 128, 14, '#f8e070', '#2a1418');
    if (ch2) BADGES.forEach(([, b], i) => ctx.drawImage(itemIcon(b), 0, 0, 16, 16, 32 + i * 24, 36, 16, 16));
    else ['badge', 'badge2', 'badge3'].forEach((b, i) => ctx.drawImage(itemIcon(b), 0, 0, 16, 16, 68 + i * 40, 28, 32, 32));
    drawTextC((ch2 ? 'Grand Ranger ' : 'Certified Ranger ') + G.name + '!', 128, 66, '#f6e8d0', null, FONT_SM);
    G.party.forEach((m, i) => drawArt(monArt(m.sp, 'icon'), 128 - G.party.length * 18 + i * 36, 80 + (((this.t >> 4) + i) & 1) * 2));
    drawTextC(`Seen ${countFlags(G.seen)}   Bonded ${countFlags(G.caught)}   Time ${fmtTime(G.time)}`, 128, 122, '#c8c0e0', null, FONT_SM);
    drawTextC(ch3 ? 'The legend walks beside you now.' : ch2 ? 'Crake races north for the Thylarion...' : 'Crake has fled into the outback...', 128, 138, '#f6e8d0', null, FONT_SM);
    drawTextC(ch3 ? (this.last ? 'THE END' : 'NEXT: THE RANGER COUNCIL') : 'TO BE CONTINUED', 128, 156, '#f4b840', '#2a1418');
    if ((this.t >> 5) & 1) drawTextC('Press A to keep exploring', 128, 178, '#b8a8c8', null, FONT_SM);
  }
};

