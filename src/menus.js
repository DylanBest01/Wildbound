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

/* ---------------- field menu ---------------- */
async function openFieldMenu() {
  sfx('menu');
  let start = 0;
  for (;;) {
    const items = [];
    if (G.flags.journal) items.push('JOURNAL');
    if (G.party.length) items.push('WILDLINGS');
    items.push('MAP');
    if (G.flags.skyWhistle) items.push('FLY');
    items.push('BAG', 'GUIDE', 'RANGER', 'SAVE', Sound.muted ? 'SOUND: OFF' : 'SOUND: ON', 'CLOSE');
    const r = await choose(items, { x: W - 110, y: 2, w: 108, cancel: items.length - 1, start });
    start = r;
    const c = items[r];
    if (c === 'CLOSE') return;
    if (c === 'JOURNAL') await journalScreen();
    else if (c === 'WILDLINGS') await partyScreen('field');
    else if (c === 'BAG') await bagScreen('field');
    else if (c === 'GUIDE') await guideScreen();
    else if (c === 'RANGER') await rangerCard();
    else if (c === 'MAP') await regionMap();
    else if (c === 'FLY') { if (await flyWhistle()) return; }
    else if (c === 'SAVE') {
      const a = await ask('Save your progress?');
      if (a === 0) { if (saveGame()) { sfx('save'); await say('{P} saved the game.'); } else await say('Couldn\'t save. This browser is blocking storage for this page.'); }
    } else if (c.startsWith('SOUND')) { Sound.toggleMute(); }
  }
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
      const bob = sel && ((Game.frame >> 3) & 1) ? -2 : 0;
      ctx.drawImage(monIcon(m.sp), 8, y - 8 + bob);
      drawText(monName(m), 42, y + 4, C.ink, C.shadow);
      if (m.status) statusPill(m.status, 42, y + 13); else drawText('Lv' + m.lvl, 42, y + 14, C.soft, null, FONT_SM);
      if (k === this.active && this.mode !== 'field') drawText('IN BATTLE', 72, y + 14, '#3d6b4a', null, FONT_SM);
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
    drawText(msg, 12, 160, C.ink, C.shadow);
    if (this.mode !== 'forced') drawText('B: Back', 12, 174, C.soft, null, FONT_SM);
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
    const opts = mode === 'field' ? ['Summary', 'Switch', 'Cancel'] : mode === 'forced' ? ['Send Out', 'Summary', 'Back'] : ['Send Out', 'Summary', 'Cancel'];
    const r = await choose(opts, { x: W - 92, y: 102, w: 90, cancel: opts.length - 1 });
    const c = opts[r];
    if (c === 'Summary') await summaryScreen(i);
    else if (c === 'Switch') ui.swapFrom = i;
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
    ctx.drawImage(monSprite(m.sp), 6, 21 + ((Game.frame >> 5) & 1));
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
        ctx.drawImage(monIcon(m.sp), 0, 0, 32, 32, x + 11, y - 1, 16, 16);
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
    if (inp.rep('up')) i = (i - 1 + n) % n;
    if (inp.rep('down')) i = (i + 1) % n;
    if (i !== this.i) { this.i = i; sfx('move'); }
    const rows = this.o.rows || 7;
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
async function bagScreen(mode, battle) {
  const ui = new ListUI({
    rows: 7,
    items: () => bagItems().concat(mode === 'battle' ? [] : bagTools(), ['close']),
    draw: (u) => {
      paperBg('BAG');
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
      const t = await partyScreen('item');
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
    const t = await partyScreen('item');
    if (t < 0) continue;
    const m = G.party[t];
    if (it.kind === 'revive') {
      if (m.hp > 0) { await say('It won\'t have any effect.'); continue; }
      m.hp = Math.max(1, Math.floor(maxHP(m) / 2)); m.status = null; useItem(id); sfx('heal');
      await say(`${monName(m)} came to and is back on its feet!`);
    } else if (it.kind === 'heal') {
      if (m.hp <= 0 || m.hp >= maxHP(m)) { await say('It won\'t have any effect.'); continue; }
      const amt = Math.min(it.heal, maxHP(m) - m.hp); m.hp += amt; useItem(id); sfx('heal');
      await say(`${monName(m)} recovered ${amt} HP!`);
    } else if (it.kind === 'grit') {
      if (m.hp <= 0 || gritOf(m) >= gritMax(m)) { await say('It won\'t have any effect.'); continue; }
      const g = gainGrit(m, it.grit); useItem(id); sfx('heal');
      await say(`${monName(m)} ${id === 'tea' ? 'sipped the tea' : 'wolfed it down'} and got its ${GRIT} back! (+${g})`);
    } else {
      if (!m.status) { await say('It won\'t have any effect.'); continue; }
      m.status = null; useItem(id); sfx('heal');
      await say(`${monName(m)} feels much better!`);
    }
    if (ui.i >= ui.items.length) ui.i = ui.items.length - 1;
  }
}

/* ---------------- shop ---------------- */
async function shopScreen(stock) {
  const ui = new ListUI({
    rows: 7,
    items: () => stock.concat(['close']),
    draw: (u) => {
      paperBg('RANGER SUPPLIES');
      drawTextR('$' + G.money, W - 8, 5, '#fbf6ea', '#2b4f36');
      drawBox(2, 20, 252, 124);
      // seven rows fit; a longer stock list scrolls, with arrows showing there's more
      u.items.slice(u.top, u.top + 7).forEach((id, k) => {
        const y = 30 + k * 16;
        if (id === 'close') drawText('Done', 30, y + 3, C.ink, C.shadow);
        else { ctx.drawImage(itemIcon(id), 12, y); drawText(ITEMS[id].name, 32, y + 4, C.ink, C.shadow); drawTextR('$' + ITEMS[id].price, 244, y + 4, C.ink); }
        if (u.top + k === u.i) drawCursor(id === 'close' ? 20 : 7, y + 4);
      });
      const tri = (x, y, up) => { ctx.fillStyle = C.soft; for (let r = 0; r < 3; r++) ctx.fillRect(x - r, up ? y + r : y + 2 - r, 1 + 2 * r, 1); };
      if (u.top > 0) tri(128, 23, true);
      if (u.top + 7 < u.items.length) tri(128, 139, false);
      drawBox(2, 146, 252, 44);
      const cur = u.items[u.i];
      const txt = cur === 'close' ? 'Finish shopping.' : ITEMS[cur].desc;
      const tl = wrapText(txt, 228); tl.slice(0, 3).forEach((l, k) => drawText(l, 12, (tl.length > 2 ? 152 : 157) + k * (tl.length > 2 ? 11 : 15), C.ink, C.shadow));
      if (cur !== 'close') drawTextR('IN BAG: ' + (G.bag[cur] || 0), 244, 132, C.soft, null, FONT_SM);
    }
  });
  let pending = openUI(ui);
  for (;;) {
    const i = await pending;
    pending = new Promise(res => ui._res = res);
    if (i < 0 || ui.items[i] === 'close') { removeUI(ui); return; }
    const id = ui.items[i], it = ITEMS[id];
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
  constructor(id, max) { this.id = id; this.max = max; this.n = 1; }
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
    drawTextR('$' + this.n * ITEMS[this.id].price, 246, 114, C.ink, C.shadow);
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
        ctx.drawImage(monSprite(sp), 154, 16);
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
        drawTextC('A: read entry', 194, 172, C.soft, null, FONT_SM);
      } else {
        ctx.globalAlpha = 0.9; ctx.drawImage(monShadow(sp), 154, 16); ctx.globalAlpha = 1;
        drawTextC('Not yet seen', 194, 100, C.soft, null, FONT_SM);
      }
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
  ['Tools', 'Ranger tools stay in your Bag. The Lantana Hook clears lantana thickets, and the Ranger\'s Rope climbs cliffs at a ranger\'s stake. Face the spot and press A.'],
  ['Travel', 'Shift or the RUN button switches running on and off. MAP shows the Southern Reach. Ranger Stations heal your Wildlings for free. SAVE from this menu before a big battle.'],
  ['Flying', 'Leader Corella\'s Sky Whistle calls an Aquilarch. Choose FLY from this menu anywhere outdoors and pick a town you\'ve visited. You land outside its Ranger Station. It can\'t reach you in caves or buildings, and when the story needs you somewhere, it only flies you close by.']
];
async function guideScreen() {
  const ui = new ListUI({
    rows: 11,
    items: () => GUIDE.map((g, i) => i).concat(['close']),
    draw: (u) => {
      paperBg('FIELD GUIDE');
      drawBox(2, 20, 100, 170);
      u.items.slice(u.top, u.top + 11).forEach((id, k) => {
        const y = 30 + k * 15, idx = u.top + k;
        drawText(id === 'close' ? 'Close' : GUIDE[id][0], 16, y, id === 'close' ? C.soft : C.ink, id === 'close' ? null : C.shadow);
        if (idx === u.i) drawCursor(6, y);
      });
      drawBox(104, 20, 150, 170, { fill: '#e4f0d8' });
      const cur = u.items[u.i];
      wrapText(cur === 'close' ? 'Put the guide away.' : GUIDE[cur][1], 134, FONT_SM).slice(0, 17).forEach((l, k) => drawText(l, 112, 30 + k * 9, C.ink, null, FONT_SM));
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
      ctx.drawImage(trainerSprite('player'), 190, 36);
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
  const card = { draw() { drawBox(80, 12, 96, 100, { fill: '#e4f0d8' }); ctx.drawImage(monSprite(sp), 88, 13 + ((Game.frame >> 5) & 1)); SPECIES[sp].types.forEach(t => typePill(t, 108, 92, 40)); } };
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
  draw() {
    paperBg('WHAT\'S YOUR NAME?');
    drawBox(40, 24, 176, 28);
    const shown = this.name || '';
    drawText(shown, 56, 34, C.ink, C.shadow);
    if ((Game.frame >> 4) & 1 && shown.length < 8) { ctx.fillStyle = C.sel; ctx.fillRect(56 + shown.length * 8, 42, 7, 2); }
    if (!shown) drawText(this.def, 56, 34, '#c8b8a0');
    drawBox(8, 56, 240, 112);
    NAME_ROWS.forEach((r, y) => r.split('').forEach((ch, x) => {
      const px = 28 + x * 24, py = 66 + y * 15;
      drawText(ch, px, py, C.ink, C.shadow);
      if (this.cy === y && this.cx === x) drawCursor(px - 9, py);
    }));
    ['SPACE', 'DEL', 'OK'].forEach((s, x) => { const px = 28 + x * 76, py = 66 + 6 * 15 + 2; drawText(s, px, py, C.ink, C.shadow); if (this.cy === NAME_ROWS.length && this.cx === x) drawCursor(px - 9, py); });
    drawTextC('Type with your keyboard, or pick letters', 128, 174, C.soft, null, FONT_SM);
    drawTextC('Enter or OK to finish', 128, 183, C.soft, null, FONT_SM);
  }
}
function nameEntry(def = 'Rowan') { return openUI(new NameUI(def)); }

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
    if (this.prompt && (this.t >> 5) & 1) drawTextC('PRESS Z OR TAP A', 128, 150, '#f6e8d0', '#2a1418');
    drawTextC('Arrows move  Z confirm  X back  C menu', 128, 176, '#b8a088', null, FONT_SM);
  }
};
const IntroScene = {
  t: 0, showMon: false, showBanksia: true,
  update() { this.t++; },
  draw() {
    for (let y = 0; y < H; y++) { const t = y / H; ctx.fillStyle = rgb2hex(Math.round(lerp(214, 160, t)), Math.round(lerp(236, 206, t)), Math.round(lerp(214, 160, t))); ctx.fillRect(0, y, W, 1); }
    ctx.fillStyle = '#a2c98e'; ctx.beginPath(); ctx.ellipse(128, 132, 110, 16, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#8cba78'; ctx.beginPath(); ctx.ellipse(128, 134, 90, 11, 0, 0, 7); ctx.fill();
    if (this.showBanksia) ctx.drawImage(trainerSprite('banksia'), this.showMon ? 64 : 104, 52);
    if (this.showMon) ctx.drawImage(monSprite('koalip'), 132, 70 + ((this.t >> 5) & 1));
    if (this.showPlayer) ctx.drawImage(trainerSprite('player'), 104, 52);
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
    G.party.forEach((m, i) => ctx.drawImage(monIcon(m.sp), 128 - G.party.length * 18 + i * 36, 80 + (((this.t >> 4) + i) & 1) * 2));
    drawTextC(`Seen ${countFlags(G.seen)}   Bonded ${countFlags(G.caught)}   Time ${fmtTime(G.time)}`, 128, 122, '#c8c0e0', null, FONT_SM);
    drawTextC(ch3 ? 'The legend walks beside you now.' : ch2 ? 'Crake races north for the Thylarion...' : 'Crake has fled into the outback...', 128, 138, '#f6e8d0', null, FONT_SM);
    drawTextC(ch3 ? (this.last ? 'THE END' : 'NEXT: THE RANGER COUNCIL') : 'TO BE CONTINUED', 128, 156, '#f4b840', '#2a1418');
    if ((this.t >> 5) & 1) drawTextC('Press A to keep exploring', 128, 178, '#b8a8c8', null, FONT_SM);
  }
};
