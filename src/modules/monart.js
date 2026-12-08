'use strict';
/* =========================================================
   WILDBOUND — monart.js   (Modern graphics only)
   ========================================================= */
/* --- Wildlings at twice the pixel density ---------------------------------------------
   The creature art is drawn in code, so it can be painted again on a canvas twice the size and shown at the
   usual size. monArt hands back that finer sprite (tagged _hd) in Modern, and the usual one in Classic. */
const MON_HD = {};
function monArt(sp, mode = '') {
  if (!ATMOS.on) return mode === 'back' ? monBack(sp) : mode === 'white' ? monWhite(sp) : mode === 'whiteback' ? monWhite(sp, true)
    : mode === 'shadow' ? monShadow(sp) : mode === 'icon' ? monIcon(sp) : monSprite(sp);
  const k = sp + '@' + mode; if (MON_HD[k]) return MON_HD[k];
  const c = mode === 'white' ? tint(monArt(sp), '#ffffff') : mode === 'whiteback' ? tint(monArt(sp, 'back'), '#ffffff')
    : mode === 'shadow' ? tint(monArt(sp), '#3a3340') : monDetail(renderMonHD(sp, (mode === 'icon' ? 32 : 80) * HDQ, mode === 'back'), sp, mode === 'back', mode === 'icon');
  c._hd = HDQ; return MON_HD[k] = c;
}
// draw a sprite at its usual size whatever density it was painted at (w and h default to that size)
function drawArt(img, x, y, w, h) { const k = img._hd || 1; ctx.drawImage(img, x, y, w === undefined ? img.width / k : w, h === undefined ? img.height / k : h); }

/* --- the painted habitat under a Wildling ----------------------------------------------
   Most Wildlings are painted standing on a scrap of their own habitat: grass, water, ash, a log,
   a storm cloud. On a battle backdrop that reads as a little diorama, which is the intent, but on
   the map or in a close-up it looks like the creature is carrying a patch of turf around with it.
   monStage measures that base once per species, as a fraction of the sprite's height, by reading the
   finished icon: a staged sprite ends in a wide plateau that drops away sharply where the habitat
   stops, while an unstaged one just tapers to its feet. Classic art is never staged, so it reports 0. */
/* Some bases are angled, small or irregular and never form the wide flat plateau the measurement
   below looks for: a mound the creature sits in, a pebbled bank, a mossy log under a hanging shape.
   Those were checked by eye, species by species, and the height of the base is recorded here in
   pixels of the 64px icon. Everything not listed is measured automatically. */
const MON_STAGE_FIX = {
  faerguin: 3,
  joeling: 4, wallarang: 4, boxaroo: 4, lunabil: 4, cassowarden: 4, emulet: 4, dingorra: 4,
  termound: 4, yowlet: 4, yowlurk: 4,
  quokkit: 5, grinokka: 5, bilbit: 5, dinglet: 5, relicub: 5, cassowlet: 5, mandibull: 5,
  glintle: 5, fanlet: 5, boomble: 5, billet: 5, vanelet: 5, floelet: 5, spectrafan: 5,
  rangling: 6, snowsprig: 6, antick: 6, flurrabit: 6, didgelet: 6, snoozum: 6, blizzhare: 6,
  frostcap: 7, glimmet: 7, glintseed: 7, peglet: 7, dropcub: 7,
  rimespore: 8, mindle: 10
};
/* A mystic Wildling is painted inside a dithered aura, and those dots are painted pixels like any other,
   so a plateau of them would read as a base. The aura is drawn in its own two colours (the species' mystic
   colour and a shade of it) plus the element motes, and its soft outer pixels are half transparent, so
   mondetail.js tells aura from body by exact colour together with an alpha test. The measurement below
   does the same, and with the aura set aside it reports what it would for a Wildling that had none. */
const MON_AURA_COLS = {};
function monAuraCols(sp) {
  if (MON_AURA_COLS[sp]) return MON_AURA_COLS[sp];
  const set = new Set(), my = (SPECIES[sp] || {}).mystic;
  if (my) {
    const add = hx => { const [r, g, b] = hex2rgb(hx); set.add((r << 16) | (g << 8) | b); };
    add(my); add(shade(my, 0.55));
    for (const t in AURA_FX) for (const hx of AURA_FX[t]) add(hx);
  }
  return MON_AURA_COLS[sp] = set;
}
const MON_STAGE = {};
function monStage(sp) {
  if (!ATMOS.on) return 0;
  if (MON_STAGE[sp] !== undefined) return MON_STAGE[sp];
  if (MON_STAGE_FIX[sp]) return MON_STAGE[sp] = MON_STAGE_FIX[sp] / 64;
  const c = monArt(sp, 'icon'), w = c.width, h = c.height, N = Math.min(12, h);
  const d = c.getContext('2d').getImageData(0, 0, w, h).data, fill = [], aura = monAuraCols(sp);
  for (let i = 0; i < N; i++) {
    const y = h - 1 - i; let n = 0;
    for (let x = 0; x < w; x++) { const o = (y * w + x) * 4; if (d[o + 3] > 128 && !aura.has((d[o] << 16) | (d[o + 1] << 8) | d[o + 2])) n++; }
    fill.push(n * 100 / w);
  }
  let peak = 0, at = 0;
  for (let i = 0; i < 10; i++) if (fill[i] > peak) { peak = fill[i]; at = i; }
  if (peak < 80) return MON_STAGE[sp] = 0;                 // never spans the canvas: nothing painted under it
  let i = at; while (i < N && fill[i] >= peak * 0.75) i++;  // climb while the row stays nearly as wide
  return MON_STAGE[sp] = i / h;
}
// draw a Wildling with that painted base left off
function drawMonNoStage(img, sp, x, y, w, h) {
  const k = img._hd || 1, dw = w === undefined ? img.width / k : w, dh = h === undefined ? img.height / k : h;
  const st = monStage(sp);
  if (!st) { ctx.drawImage(img, x, y, dw, dh); return; }
  ctx.drawImage(img, 0, 0, img.width, Math.round(img.height * (1 - st)), x, y, dw, Math.round(dh * (1 - st)));
}
