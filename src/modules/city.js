'use strict';
/* =========================================================
   WILDBOUND — city.js
   Jacaranda City: the biggest city in the Reach, on the road from
   Opal Ridge to Thunderhead (Monsoon Track > city > Stormfront Ridge).
   After Crake is beaten at Opal Ridge the Snare Gang regroups here,
   in the abandoned Starlight Picture Palace. Grunts block the north
   road until the hideout is cleared:
     1. Ranger Ida meets you at the south gate.
     2. Beat the grunt guarding the picture palace's chained doors.
     3. Ground floor: the foyer and the old cinema. A trapdoor behind the screen.
     4. Basement: shove the crates, get the office code from a grunt,
        beat Admin Shrike and open every cage.
   Also: a Ranger Station, Reach Mart, the Reach Museum, two houses
   and Jacaranda Park, all under purple jacaranda trees.
   ========================================================= */

/* --- music ----------------------------------------------------------------- */
// Jacaranda City: a bright, busy Eb major tune with a bouncing bass and a light backbeat; the middle
// section strolls through Ab and G minor, then the tune comes back a step higher in F
TRACKS.city = buildTrack(longTrack({ bpm: 126, mv: 0.06, harmWave: 'p50', hv: 0.025, av: 0.018, dv: 0.045,
  bassPat: [0, null, 12, 0, 7, null, 12, 7], arpPat: [0, 1, 2, 1, 3, 1, 2, 1],
  drumPat: 'k.x.s.x.|k.xks.x.|k.x.s.x.|k.xks.xs',
  chords: 'Eb Cm Ab Bb Eb Cm Fm/Bb Eb Ab Bb Gm Cm Ab Bb Ab/Bb Eb',
  mel: 'g5.1 bb5.1 eb6.2 d6.1 eb6.1 bb5.2 | g5.2 c6.1 eb6.1 g6.2 f6.1 eb6.1 | c6.2 ab5.1 c6.1 eb6.2 c6.2 | d6.3 c6.1 bb5.2 f5.2 |' +
    'g5.1 bb5.1 eb6.2 f6.1 g6.1 bb6.2 | g6.2 f6.1 eb6.1 c6.2 g5.2 | ab5.1 c6.1 f6.2 d6.1 f6.1 bb5.2 | eb6.6 r.2 |' +
    'c6.1 eb6.1 ab6.2 g6.1 f6.1 eb6.2 | d6.2 f6.1 bb6.1 ab6.2 f6.2 | g6.2 d6.1 bb5.1 g5.2 bb5.2 | c6.1 d6.1 eb6.2 g6.2 eb6.2 |' +
    'ab5.1 c6.1 eb6.2 ab6.2 g6.2 | f6.2 d6.1 bb5.1 d6.2 f6.2 | eb6.1 c6.1 ab5.2 f5.1 bb5.1 d6.2 | eb6.4 bb5.1 g5.1 ab5.1 bb5.1',
  harm: 'eb5.4 g5.4 | eb5.8 | c5.4 eb5.4 | d5.4 f5.4 | eb5.4 g5.4 | c5.8 | c5.4 d5.4 | g4.4 bb4.4 |' +
    'eb5.8 | d5.8 | d5.4 bb4.4 | eb5.4 c5.4 | c5.8 | d5.8 | c5.4 d5.4 | eb5.4 g4.4' }, {
  chords: 'Ab Bb Gm Cm Fm Bb G C',
  mel: 'c6.2 eb6.1 c6.1 ab5.2 eb5.2 | d6.2 f6.1 d6.1 bb5.4 | bb5.1 d6.1 g6.2 f6.1 d6.1 bb5.2 | c6.2 g5.2 eb5.4 |' +
    'f5.1 ab5.1 c6.2 eb6.1 c6.1 ab5.2 | bb5.2 d6.2 f6.4 | g5.1 b5.1 d6.1 f6.1 g6.4 | e6.2 c6.1 g5.1 bb5.2 e6.2',
  harm: 'eb5.8 | d5.8 | d5.8 | eb5.8 | c5.8 | d5.8 | b4.8 | c5.4 bb4.4',
  turn: ['d6.1 f6.1 ab6.2 bb6.4', 'd5.4 ab4.4', 'Bb'] }));

/* --- looks, themes and battle backdrops -------------------------------------- */
Object.assign(LOOKS, {
  shrike: { skin: '#e8c0a0', hair: '#eeeef4', shirt: '#24242c', pants: '#18181e', shoes: '#c83a3a', scarf: '#c83a3a', long: true },
  suit: { skin: '#d8a880', hair: '#2a2020', shirt: '#3a4a6a', pants: '#2a2a3a', shoes: '#1a1a1a' },
  busker: { skin: '#c89070', hair: '#8a5a2a', shirt: '#e0a040', pants: '#4a5a3a', shoes: '#3a2a1a', hat: '#5a3a2a', band: '#e0a040' }
});
// the city: grey paving, and jacaranda trees with purple blossom and dark trunks
THEMES.city = { g: '#88c460', gd: '#6aa84a', gl: '#acdc84', tg: '#5aa642', tgd: '#3f8634', tgl: '#86cf5e', tree: '#9a72d8', treeD: '#6a4aa8', treeL: '#c4a4f0',
  trunk: '#7a5a48', trunkD: '#5a4234', path: '#c6c2ba', pathD: '#aeaaa2', pathL: '#d8d5ce' };
// the hideout: faded cinema carpet upstairs, bare concrete in the basement
Object.assign(CAVE_PAL, {
  base: { floor: '#6a3a48', speck: '#7a4858', wall: '#2a1a22', face: '#3a2430', hi: '#5a3a48', glow: '#f0d070', light: '#8a5a6a' },
  base2: { floor: '#77777e', speck: '#84848a', wall: '#3a3a40', face: '#4a4a52', hi: '#6a6a72', glow: '#f0d070', light: '#a8a8b0' }
});
Object.assign(BG_EXTRA, {
  city: { sky: ['#78b4e4', '#cfe6f6'], far: '#8a7aa8', ground: '#b8b4ac', stripe: '#aca89f', plat: '#cfccc4', rim: '#8a867e', hi: '#e0ddd6',
    deco(R) {
      for (let x = 0; x < W; x += 26) { const h = 22 + (x * 7) % 30; R(x, 62 - h, 22, h, '#9a8ab8'); for (let y = 66 - h; y < 58; y += 7) for (let i = 3; i < 20; i += 6) R(x + i, y, 3, 3, '#c8bce0'); }
      for (let x = 10; x < W; x += 52) { R(x, 50, 26, 12, '#8a5ac8'); R(x + 4, 46, 18, 6, '#a47ad8'); }
    } },
  cinema: { sky: ['#1a1018', '#3a2030'], far: '#2a1824', ground: '#5a3a44', stripe: '#4e3240', plat: '#6a4652', rim: '#3a2430', hi: '#8a5a6a',
    deco(R) { R(48, 4, W - 96, 34, '#bdb5a6'); R(48, 4, W - 96, 2, '#d8d0c0'); for (let x = 0; x < W; x += 12) { R(x, 52, 10, 8, '#6a2a36'); R(x + 1, 50, 8, 3, '#8a3a48'); } } }
});

/* --- tiles ------------------------------------------------------------------- */
// outdoors: 'h' road  'z' zebra crossing  'l' lamp post  'v' park bench  'm' fountain
// the hideout: 'C' brick wall  's' cinema seat  '■' screen  'j' crates  't' cage  '▣' locked steel door
Object.assign(TILE, { h: { walk: 1 }, z: { walk: 1 }, l: {}, v: {}, m: {}, C: {}, s: {}, '■': {}, j: {}, t: {}, '▣': {} });
const CITY_DRAW = {
  h(R) { R(0, 0, 16, 16, '#6b6b74'); for (const [x, y] of [[2, 3], [11, 6], [6, 12], [13, 13]]) R(x, y, 1, 1, '#7a7a84'); R(8, 2, 1, 1, '#5e5e66'); },
  z(R) { CITY_DRAW.h(R); for (const x of [1, 6, 11]) R(x, 1, 4, 14, '#ecebe4'); },
  l(R, th, v, base) { base('='); R(7, 4, 2, 12, '#3a3a44'); R(6, 14, 4, 2, '#2a2a32'); R(5, 1, 6, 3, '#3a3a44'); R(6, 3, 4, 2, '#f8e8a0'); R(7, 0, 2, 1, '#5a5a66'); },
  v(R, th, v, base) { base('.'); R(1, 6, 14, 3, '#b07a4a'); R(1, 6, 14, 1, '#cc9662'); R(1, 10, 14, 2, '#8a5a36'); R(2, 12, 2, 4, '#4a3a2a'); R(12, 12, 2, 4, '#4a3a2a'); },
  m(R, th, v, base, g) {
    base('=');
    const p = new Painter(16);
    p.e(8, 11, 7.5, 4.5, '#9a968e'); p.e(8, 10.5, 6.5, 3.6, '#b8b4ac'); p.e(8, 10.5, 5.2, 2.6, '#4aa4e4'); p.r(7, 3, 2, 8, '#c8c4bc');
    p.ci(8, 3, 1.6, '#a8e0fa'); p.ln([8, 2, 4, 5, 3, 9], 0.8, '#a8e0fa'); p.ln([8, 2, 12, 5, 13, 9], 0.8, '#a8e0fa'); p.r(5, 10, 2, 1, '#d8f2ff');
    g.drawImage(p.done(true), 0, 0);
  },
  C(R) {
    R(0, 0, 16, 16, '#6a3a34');
    for (let y = 0; y < 16; y += 4) { R(0, y + 3, 16, 1, '#4a2622'); for (let x = (y / 4) % 2 ? 4 : 0; x < 16; x += 8) R(x, y, 1, 3, '#4a2622'); R(0, y, 16, 1, '#7e4a42'); }
  },
  s(R, th, v, base) { base(':'); R(1, 3, 14, 8, '#8a2a3a'); R(2, 4, 12, 6, '#a83a4a'); R(1, 10, 14, 4, '#c84a5a'); R(0, 5, 1, 10, '#4a1a22'); R(15, 5, 1, 10, '#4a1a22'); R(3, 5, 4, 1, '#c85a6a'); },
  '■'(R) { R(0, 0, 16, 16, '#d8d2c4'); R(0, 0, 16, 2, '#2a2228'); R(0, 13, 16, 3, '#a8a294'); R(0, 2, 16, 1, '#f0ece0'); },
  j(R, th, v, base) {
    base(':');
    R(1, 2, 14, 13, '#a87a4a'); R(1, 2, 14, 2, '#c8945a'); R(1, 8, 14, 1, '#7a5432'); R(1, 14, 14, 1, '#6a4428');
    for (let i = 0; i < 6; i++) { R(2 + i * 2, 3 + i, 2, 1, '#8a6038'); R(12 - i * 2, 3 + i, 2, 1, '#8a6038'); }
  },
  t(R, th, v, base) {
    base(':');
    R(1, 2, 14, 13, '#24242a'); R(1, 2, 14, 1, '#c8c8d0'); R(1, 14, 14, 1, '#c8c8d0');
    for (let x = 1; x < 16; x += 3) R(x, 2, 1, 13, '#a8a8b4');
    R(6, 8, 1, 1, '#f8e070'); R(9, 8, 1, 1, '#f8e070'); R(7, 10, 2, 1, '#6a5a48');
  },
  '▣'(R) { R(0, 0, 16, 16, '#4a5a6a'); R(2, 1, 12, 15, '#7a8a9a'); R(2, 1, 12, 1, '#a8b8c8'); R(7, 1, 1, 15, '#5a6a7a'); R(10, 6, 3, 4, '#24242a'); R(11, 7, 1, 1, '#5ae05a'); }
};
const _cityTileImg = tileImg;
tileImg = function (ch, theme, frame = 0, variant = 0) {
  // under the city's buildings is paving too, so their open corners don't show grass
  if ((ch === '#' || ch === '+') && theme === 'city') return tileImg('=', theme, frame, variant & 1);
  // city paving: slabs, with fallen jacaranda flowers here and there
  if (ch === '=' && theme === 'city') {
    const key = 'citypave' + variant;
    if (TILE_CACHE[key]) return TILE_CACHE[key];
    const c = mkCanvas(16, 16), g = c.getContext('2d'), R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    R(0, 0, 16, 16, '#c6c2ba'); R(0, 7, 16, 1, '#b0aca4'); R(0, 15, 16, 1, '#b0aca4'); R(7, 0, 1, 7, '#b0aca4'); R(3, 8, 1, 7, '#b0aca4'); R(0, 0, 16, 1, '#d4d1ca');
    if (variant === 1) { R(11, 3, 2, 1, '#a47ad8'); R(12, 2, 1, 1, '#c4a4f0'); R(5, 11, 1, 1, '#a47ad8'); }
    return TILE_CACHE[key] = c;
  }
  const draw = CITY_DRAW[ch];
  if (!draw) return _cityTileImg(ch, theme, frame, variant);
  const key = 'city' + ch + theme + variant;
  if (TILE_CACHE[key]) return TILE_CACHE[key];
  const c = mkCanvas(16, 16), g = c.getContext('2d');
  const R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  draw(R, theme, variant, b => g.drawImage(tileImg(b, theme, 0, variant), 0, 0), g);
  return TILE_CACHE[key] = c;
};
// crates in the hideout are pushed like boulders, but look like crates
let _crateImg = null;
const _cityDrawEnt = World.drawEnt;
World.drawEnt = function (e, camX, camY, th) {
  if (e.kind === 'boulder' && (th === 'base' || th === 'base2')) {
    if (!_crateImg) { const p = new Painter(16); p.e(8, 14, 7, 2, 'rgba(0,0,0,0.3)'); p.r(1, 2, 14, 12, '#b0824e'); p.r(1, 2, 14, 2, '#d09c62'); p.r(1, 7, 14, 1, '#7a5432'); p.r(1, 13, 14, 1, '#6a4428'); p.r(2, 3, 1, 10, '#8a6038'); p.r(13, 3, 1, 10, '#8a6038'); _crateImg = p.done(true); }
    ctx.drawImage(_crateImg, Math.round(e.px - camX), Math.round(e.py - camY)); return;
  }
  return _cityDrawEnt.call(this, e, camX, camY, th);
};

/* --- buildings --------------------------------------------------------------- */
Object.assign(BUILDINGS, {
  tower: { w: 6, h: 8, doors: [] },
  mart: { w: 8, h: 6, doors: [3, 4] },
  cinema: { w: 9, h: 7, doors: [4] },
  museum: { w: 9, h: 6, doors: [4] }
});
const CITY_BUILD = {
  // a city block of flats and offices, its facade in the given colour, with a shop on the ground floor
  tower(R, col) {
    col = col || '#c8a088';
    R(4, 10, 88, 118, col); R(4, 10, 6, 118, shade(col, 0.12)); R(86, 10, 6, 118, shade(col, -0.15));
    R(2, 6, 92, 6, shade(col, -0.25)); R(62, 0, 18, 8, '#8a6a4a'); R(64, 2, 14, 1, '#a8845a'); R(20, 0, 2, 7, '#5a5a66'); R(18, 0, 6, 1, '#5a5a66');
    for (let y = 16; y < 98; y += 14) for (const x of [12, 32, 52, 72]) {
      const lit = (x * 7 + y * 3) % 5 === 0;
      R(x, y, 12, 9, '#3a3e52'); R(x + 1, y + 1, 10, 7, lit ? '#f6e6a0' : '#9fc8e4'); R(x + 1, y + 1, 4, 2, lit ? '#fff6c8' : '#d8eef8');
    }
    R(4, 104, 88, 24, shade(col, -0.2));
    for (let x = 6; x < 90; x += 8) { R(x, 100, 4, 6, '#3a8a7a'); R(x + 4, 100, 4, 6, '#f2ece0'); }
    R(10, 110, 28, 16, '#9fd4ee'); R(58, 110, 28, 16, '#9fd4ee'); R(12, 112, 6, 2, '#e2f6ff'); R(60, 112, 6, 2, '#e2f6ff'); R(42, 108, 12, 20, '#4a3a2a'); R(50, 118, 2, 2, '#f0c040');
  },
  // Reach Mart: a department store with a big blue sign, striped awnings and glass doors
  mart(R) {
    R(4, 14, 120, 82, '#efe6d6'); R(2, 8, 124, 8, '#5a6a7a');
    R(20, 0, 88, 15, '#2a6ab0'); R(20, 0, 88, 2, '#4a8ad0'); R(28, 4, 9, 9, '#ffffff'); R(30, 2, 1, 3, '#ffffff'); R(34, 2, 1, 3, '#ffffff'); R(31, 6, 3, 1, '#2a6ab0');
    R(42, 4, 58, 3, '#ffffff'); R(42, 9, 44, 2, '#cfe4ff');
    for (const y of [20, 36]) for (let x = 10; x < 120; x += 20) { R(x, y, 16, 12, '#5a6a7a'); R(x + 1, y + 1, 14, 10, '#7aa8cc'); R(x + 2, y + 2, 4, 2, '#cfe8f8'); }
    for (let x = 6; x < 122; x += 8) { R(x, 54, 4, 8, '#d84a4a'); R(x + 4, 54, 4, 8, '#ffffff'); }
    R(8, 64, 36, 28, '#9fd4ee'); R(84, 64, 36, 28, '#9fd4ee'); R(10, 66, 8, 3, '#e2f6ff'); R(86, 66, 8, 3, '#e2f6ff');
    for (const x of [16, 30, 92, 106]) { R(x, 78, 6, 12, '#6a7a8a'); R(x + 1, 74, 4, 4, '#d8a880'); }
    R(48, 62, 32, 34, '#5a6a72'); R(50, 64, 13, 32, '#bfe6f6'); R(65, 64, 13, 32, '#bfe6f6'); R(52, 66, 3, 8, '#ffffff'); R(67, 66, 3, 8, '#ffffff');
    R(4, 92, 120, 4, '#c8bca8');
  },
  // the Starlight Picture Palace: an old art deco cinema with a tall sign, a marquee and boarded-up posters
  cinema(R, col, emblem) {
    const off = emblem === 'chained';
    R(6, 26, 132, 86, '#e8cfa8'); R(6, 26, 132, 4, '#c89a6a'); R(6, 46, 132, 2, '#d4b088');
    R(36, 12, 72, 16, '#e8cfa8'); R(36, 12, 72, 2, '#c89a6a'); R(50, 4, 44, 10, '#e8cfa8'); R(50, 4, 44, 2, '#c89a6a');
    for (const x of [14, 124]) R(x, 26, 6, 86, '#d4b088');
    R(66, 0, 12, 60, '#b8304a'); R(66, 0, 2, 60, '#d84a64'); R(76, 0, 2, 60, '#8a2236');
    for (let y = 4; y < 56; y += 7) R(70, y, 4, 4, off ? '#8a7a60' : '#f8e8a0');
    for (const x of [22, 100]) { R(x, 32, 22, 20, '#3a3040'); R(x + 2, 34, 18, 16, '#5a7a9a'); R(x - 1, 39, 24, 3, '#8a6a4a'); R(x - 1, 45, 24, 3, '#8a6a4a'); }
    R(14, 58, 116, 14, '#2a1e2a'); R(14, 58, 116, 2, '#4a3a4a');
    for (let x = 18; x < 128; x += 8) R(x, 61, 3, 3, off ? '#7a6a50' : '#f0d070');
    for (const [x, w] of [[26, 10], [40, 6], [50, 12], [68, 8], [82, 4], [90, 14], [108, 8]]) R(x, 66, w, 3, '#d8c8a8');
    for (const x of [16, 98]) { R(x, 76, 30, 30, '#3a2a30'); R(x + 2, 78, 26, 26, '#c8b088'); R(x + 6, 84, 18, 10, '#a8906a'); for (let i = 0; i < 26; i += 2) { R(x + 2 + i, 78 + i, 2, 2, '#8a6a4a'); R(x + 26 - i, 78 + i, 2, 2, '#8a6a4a'); } }
    R(56, 76, 32, 36, '#4a2020'); R(58, 78, 13, 34, '#7a3a3a'); R(73, 78, 13, 34, '#7a3a3a'); R(68, 92, 2, 3, '#d8b040'); R(74, 92, 2, 3, '#d8b040');
    if (off) { for (let i = 0; i < 9; i++) R(58 + Math.round(i * 3.3), 89 + (i % 2) * 2, 3, 2, '#b8b8c0'); R(69, 92, 6, 6, '#d8b040'); R(70, 90, 4, 2, '#a8a8b0'); }
    R(50, 108, 44, 4, '#c8bca8');
  },
  // the Reach Museum: sandstone, a pediment, four columns and purple banners
  museum(R) {
    for (let y = 6; y < 26; y++) { const ins = Math.round((26 - y) * 3.4); R(ins, y, 144 - ins * 2, 1, y % 5 === 0 ? '#c8b088' : '#e0cc9e'); }
    R(64, 14, 16, 9, '#b89a68'); R(66, 16, 12, 5, '#d8c08e');
    R(2, 26, 140, 8, '#cdb68a'); R(30, 28, 84, 3, '#8a6a44');
    R(8, 34, 128, 58, '#ecdcb4');
    for (const x of [14, 38, 96, 120]) { R(x, 36, 10, 54, '#f6efdc'); R(x, 36, 2, 54, '#ffffff'); R(x + 8, 36, 2, 54, '#d8ccb0'); R(x - 2, 34, 14, 3, '#d8ccb0'); R(x - 2, 88, 14, 3, '#d8ccb0'); }
    for (const x of [27, 109]) { R(x, 44, 8, 26, '#7a5ab0'); R(x, 44, 8, 2, '#9a7ad0'); R(x + 3, 52, 2, 2, '#ffffff'); R(x + 1, 66, 6, 4, '#7a5ab0'); }
    R(60, 56, 24, 40, '#4a2e1a'); R(62, 58, 20, 38, '#7a5030'); R(71, 58, 2, 38, '#4a2e1a'); R(68, 76, 2, 2, '#f0c040'); R(74, 76, 2, 2, '#f0c040');
    R(40, 90, 64, 6, '#d8ccb0'); R(44, 92, 56, 4, '#c8bca8');
  }
};
const _cityBuildingImg = buildingImg;
buildingImg = function (type, roof, emblem) {
  if (!CITY_BUILD[type]) return _cityBuildingImg(type, roof, emblem);
  const key = type + (roof || '') + (emblem || '');
  if (BUILD_CACHE[key]) return BUILD_CACHE[key];
  const bd = BUILDINGS[type], c = mkCanvas(bd.w * 16, bd.h * 16), g = c.getContext('2d');
  CITY_BUILD[type]((x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); }, roof, emblem);
  return BUILD_CACHE[key] = pixelize(c, null, true);
};

/* --- locked doors, the cages and the crates ---------------------------------- */
// locks: [{ x, y, open(), tile }]: until open() the tile is solid and any door warp on it is gone
const _cityLoad = World.load;
World.load = function (id, x, y, dir) {
  _cityLoad.call(this, id, x, y, dir);
  const d = this.def;
  for (const L of d.locks || []) {
    if (L.open()) { if (this.grid[L.y][L.x] === '▣') this.grid[L.y][L.x] = ':'; continue; }
    this.grid[L.y][L.x] = L.tile; this.warps = this.warps.filter(w => !(w.x === L.x && w.y === L.y));
  }
  if (d.cages && G.flags.jcHQ) for (const [cx, cy] of d.cages) this.grid[cy][cx] = ':';
  if (d.theme === 'base' || d.theme === 'base2') for (const e of this.ents) if (e.kind === 'boulder') e.text = ['A heavy wooden crate. Walk into it to give it a shove.'];
};
const jcBlocked = () => !G.flags.jcHQ && !G.flags.badge4;

/* --- trainers ------------------------------------------------------------------ */
TRAINERS.jcDoorGrunt = { cls: 'Snare Gang', name: 'Grunt', look: 'grunt', money: 60, team: [['hisslet', 25], ['canebrute', 26]], win: 'Grunt: That\'s a wrap... for me.' };
TRAINERS.shrike = { cls: 'Snare Admin', name: 'Shrike', look: 'shrike', money: 120, items: ['super'], team: [['thornphasm', 28], ['canebrute', 28], ['tazzle', 29], ['fiercoil', 30]],
  win: 'Shrike: Caught in my own trap. How embarrassing.' };

/* --- Jacaranda City -------------------------------------------------------------- */
function jacarandaRows() {
  const CW = 44, CH = 36, g = Array.from({ length: CH }, () => Array(CW).fill('='));
  const fill = (x, y, w, h, c) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) g[j][i] = c; };
  const put = (c, pts) => { for (const [x, y] of pts) g[y][x] = c; };
  // jacarandas all the way round, with a gate on the boulevard at each end
  fill(0, 0, CW, 2, 'T'); fill(0, CH - 2, CW, 2, 'T'); fill(0, 0, 2, CH, 'T'); fill(CW - 2, 0, 2, CH, 'T');
  fill(20, 2, 4, CH - 4, 'h'); fill(21, 0, 2, 2, 'h'); fill(21, CH - 2, 2, 2, 'h');
  fill(2, 17, 40, 2, 'h');
  fill(20, 12, 4, 1, 'z'); fill(20, 23, 4, 1, 'z'); fill(9, 17, 1, 2, 'z'); fill(33, 17, 1, 2, 'z');
  // a garden in front of the museum and a square in front of the picture palace
  fill(25, 10, 11, 2, '.'); put('*', [[26, 10], [29, 11], [34, 10], [35, 11]]);
  put('T', [[3, 12], [17, 12], [3, 15], [17, 15]]); put('*', [[5, 14], [14, 14], [10, 13]]);
  // Jacaranda Park
  fill(26, 21, 15, 12, '.');
  fill(30, 24, 7, 5, '='); fill(26, 26, 4, 1, '='); fill(37, 26, 4, 1, '='); fill(33, 21, 1, 3, '='); fill(33, 29, 1, 4, '=');
  fill(37, 29, 4, 3, '~'); put('m', [[33, 26]]); put('v', [[31, 23], [35, 23], [31, 29], [35, 29]]);
  put('T', [[27, 22], [29, 22], [39, 22], [27, 31], [29, 31], [38, 24]]); put('*', [[27, 24], [28, 28], [39, 27], [30, 32], [35, 31], [36, 21]]);
  // street furniture, signs and a few trees in the south-west
  put('l', [[19, 4], [19, 9], [19, 14], [24, 4], [24, 9], [24, 14], [19, 21], [19, 27], [24, 21], [24, 27], [19, 32], [6, 16], [14, 16], [28, 16], [38, 16], [9, 19], [28, 19], [38, 19]]);
  put('T', [[9, 29], [17, 30], [2, 27]]); put('*', [[4, 33], [8, 33], [12, 33], [16, 33]]);
  put('S', [[24, 33], [10, 10], [27, 9], [25, 20], [16, 26], [24, 2]]);
  return g.map(r => r.join(''));
}
MAPS.jacaranda = {
  name: 'Jacaranda City', music: 'city', theme: 'city', bg: 'city', border: 'T', rows: jacarandaRows(),
  buildings: [
    { type: 'cinema', x: 4, y: 3, to: ['hq1', 9, 15], get emblem() { return G && G.flags && G.flags.jcDoor ? 'open' : 'chained'; } },
    { type: 'tower', x: 13, y: 2, roof: '#c8a088', to: ['', 0, 0] },
    { type: 'museum', x: 26, y: 3, to: ['jcMuseum', 6, 10] },
    { type: 'tower', x: 36, y: 2, roof: '#9aaac4', to: ['', 0, 0] },
    { type: 'station', x: 3, y: 21, to: ['jcS', 5, 7] },
    { type: 'mart', x: 10, y: 20, to: ['jcMart', 7, 9] },
    { type: 'house', x: 3, y: 29, roof: '#7a5ab0', to: ['jcH1', 4, 5] },
    { type: 'house', x: 11, y: 29, roof: '#3a8a8a', to: ['jcH2', 4, 5] }
  ],
  warps: [],
  locks: [{ x: 8, y: 9, tile: '#', open: () => G.flags.jcDoor }],
  signs: {
    '24,33': 'JACARANDA CITY\nWhere the whole Reach comes to town.',
    '10,10': 'STARLIGHT PICTURE PALACE\nClosed until further notice.',
    '27,9': 'REACH MUSEUM\nFossils, rock art and the oldest stories of the bush.',
    '25,20': 'JACARANDA PARK\nPlease don\'t feed the Wildlings.',
    '16,26': 'REACH MART\nSeven floors of everything! (Ground floor now open.)',
    '24,2': 'NORTH ROAD\nStormfront Ridge and Thunderhead'
  },
  interact: { '8,9': () => say('The doors are chained shut. Through the glass you can see muddy footprints leading inside.') },
  npcs: [
    { id: 'jcGateA', x: 21, y: 2, dir: 'down', look: 'grunt', cond: jcBlocked, text: ['Grunt: Road\'s closed, kid. Snare Gang business.', 'Grunt: Admin Shrike says nobody leaves the city till the shipment\'s gone.'] },
    { id: 'jcGateB', x: 22, y: 2, dir: 'down', look: 'grunt', cond: jcBlocked, text: ['Grunt: Move along! Nothing to see here! Definitely not a blockade!'] },
    { id: 'jcDoorG', x: 8, y: 10, dir: 'down', look: 'grunt', cond: () => !G.flags.jcDoor, talk: () => jcDoorGrunt() },
    { id: 'jcIdaN', x: 25, y: 31, dir: 'left', look: 'ranger', cond: () => G.flags.jcHQ, talk: giftTalk('giftJC', 'Ranger Ida: {P}! The north road is open and the whole city is talking about you. Take these, with my thanks.', 'super', 3, 'Ranger Ida: Thunderhead is up past Stormfront Ridge. Watch for lightning, and for the Snare Gang.') },
    { id: 'jcKid', x: 28, y: 25, dir: 'down', look: 'kid', wander: true, text: ['When the jacarandas go purple, Mum says it\'s exam time. I\'m seven, so it\'s just pretty time.'] },
    { id: 'jcOld', x: 32, y: 27, dir: 'up', look: 'old', text: () => G.flags.jcHQ
      ? ['The Wildlings in the picture palace are free? Best ending I\'ve seen in fifty years of films!']
      : ['I watched a film at the Starlight Picture Palace every Saturday as a boy. Now it\'s chained up, and I hear Wildlings crying in there at night.'] },
    { id: 'jcSuit', x: 16, y: 13, dir: 'left', look: 'suit', wander: true, text: ['Busy, busy! The whole Reach comes to Jacaranda City to shop. Reach Mart has seven floors, you know.'] },
    { id: 'jcBusk', x: 25, y: 15, dir: 'left', look: 'busker', text: ['Busker: This one\'s called "Ballad of the Bunyip". It\'s mostly growling.', 'Busker: ...Tough crowd.'] },
    { id: 'jcJog', x: 36, y: 32, dir: 'left', look: 'surfer', wander: true, text: ['Three laps of Jacaranda Park every morning. My Quokkit does four, then naps all afternoon.'] },
    { id: 'jcFan', x: 32, y: 10, dir: 'up', look: 'girl', text: ['The Reach Museum has a Thylarion skull! Well, a copy of one. The real one is still in the ground somewhere.'] },
    { id: 'jcTour', x: 8, y: 27, dir: 'down', look: 'man', wander: true, text: () => G.flags.jcHQ
      ? ['I heard a ranger cleaned out a whole Snare Gang hideout! In the middle of the city!']
      : ['I came all the way from Coral Cove for the Reach Mart sale. Then the Snare Gang blocked the road home. Typical.'] }
  ],
  triggers: [{ x: 20, y: 3, w: 4, h: 1, cond: jcBlocked, run: () => gateBlock('jcGateA', 'Grunt: Oi! The north road is closed. Nobody leaves the city. Boss\'s orders!', 'down') }],
  onEnter: async () => { if (!G.flags.jcIntro) await jcIntro(); }
};
MAPS.jcS = stationMap('jacaranda', 5, 26, LATE_STOCK, { look: 'suit', text: ['City Ranger Stations never close. Handy, with the Snare Gang about.'] });
MAPS.jcH1 = houseMap('jacaranda', 5, 33, { id: 'jcH1n', look: 'oldlady', talk: giftTalk('giftJCH1', 'Night nurse: I\'ve just finished a night shift at the hospital. You look like you need these more than I do.', 'tea', 2, 'Night nurse: Billy Tea gets me through a night shift. It works on Wildlings, too.') });
MAPS.jcH2 = houseMap('jacaranda', 13, 33, { id: 'jcH2n', look: 'man', text: ['Uni student: Fun fact: jacaranda trees aren\'t from around here. They came over on ships a hundred years ago and never left.', 'Uni student: Now the whole city goes purple every spring.'] });
MAPS.jcMart = {
  name: 'Reach Mart', indoor: true, music: 'indoor', bg: 'indoor',
  rows: ['wwWwwwwWwwwwWww', 'B__p___B___p__B', '_cccc____cccc__', '_______________', '_BB_BB___BB_BB_', '_BB_BB___BB_BB_', '_______________', 'p_____rrr_____p', '______rrr______', '______rrr______', '_______M_______'],
  warps: [{ x: 7, y: 10, to: 'jacaranda', tx: 13, ty: 26, dir: 'down' }],
  npcs: [
    { id: 'jcClerk', x: 2, y: 1, dir: 'down', look: 'clerk', talk: () => clerkTalk(LATE_STOCK) },
    { id: 'jcClerk2', x: 10, y: 1, dir: 'down', look: 'clerk', text: ['Clerk: Welcome to Reach Mart! Floors two to seven are closed for renovations.', 'Clerk: They\'ve been closed for renovations for eleven years.'] },
    { id: 'jcShop1', x: 3, y: 6, dir: 'right', look: 'oldlady', wander: true, text: ['I\'m buying Super Tonics in bulk. You never know when a Snare Gang grunt will jump out at you.'] },
    { id: 'jcShop2', x: 12, y: 8, dir: 'left', look: 'kid', text: ['I\'m saving up for a Swift Charm. I\'ve got four cents.'] }
  ]
};
MAPS.jcMuseum = {
  name: 'Reach Museum', indoor: true, music: 'indoor', bg: 'indoor',
  rows: ['wwWwwwwwwwWww', 'X-----------X', '--D-D---D-D--', '-------------', 'X-----------X', '--G-------G--', '-------------', 'X-----------X', '--D--rrr--D--', '-----rrr-----', '-----rrr-----', '------M------'],
  warps: [{ x: 6, y: 11, to: 'jacaranda', tx: 30, ty: 9, dir: 'down' }],
  interact: {
    '2,2': () => say('A cast of a Thylarion skull. The marsupial lion\'s back teeth are shaped like bolt cutters.'),
    '4,2': () => say('A photo of rock art from a red gorge in the outback. It shows a striped lion with a pouch, painted thousands of years ago.'),
    '8,2': () => say('An old Bunyip story from Billabong Bend: "When the billabong booms at night, stay by the fire."'),
    '10,2': () => say('Relicub bones dug up near Opal Ridge. Its ancestors were as big as a car.'),
    '2,5': () => say('A bronze statue of the first ranger of the Reach, with a Koalip on her shoulder.'),
    '10,5': () => say('A bronze Dingorra, howling at the moon.'),
    '2,8': () => say('A case of opals from Opal Ridge. They flash every colour of a storm.'),
    '10,8': () => say('A case labelled SNARE GANG TRAP, RECOVERED BY RANGERS. It\'s a nasty thing of wire and rope.')
  },
  npcs: [
    { id: 'jcCurator', x: 9, y: 6, dir: 'left', look: 'prospector', text: () => G.flags.jcHQ
      ? ['Curator: The Snare Gang, under the picture palace all along! I\'ll sleep better tonight.']
      : ['Curator: A man in a long coat came in last week asking all about the Thylarion. He took a great many notes.', 'Curator: He didn\'t look like a scientist. He looked like someone who wanted to own one.'] },
    { id: 'jcVisit', x: 4, y: 9, dir: 'up', look: 'birder', text: ['Every Wildling in the Reach has a story older than the towns. The museum keeps them safe.'] }
  ]
};

/* --- the Snare Gang's hideout: the Starlight Picture Palace ------------------------- */
{
  const hqTrainers = (prefix, list) => caveTrainers(prefix, list.map(([x, y, dir, sight, team, before, win, post]) => [x, y, dir, sight, 'Snare Gang', 'Grunt', 'grunt', team, before, win, post]));
  MAPS.hq1 = caveMap({
    name: 'Starlight Picture Palace', theme: 'base', bg: 'cinema', music: 'sneak', border: 'C',
    rows: [
      'CCCCCCCCCCCCCCCCCCCC', 'CC■■■■■■■■■■■■■■■■CC', 'C:::::::::::::::::NC', 'C::::::::::::::::::C',
      'C::ssssss::ssssss::C', 'C::::::::::::::::::C', 'C::ssssss::ssssss::C', 'C::::::::::::::::::C',
      'C::ssssss::ssssss::C', 'C::::::::::::::::::C', 'CCCCCCCCC::CCCCCCCCC', 'C::::::::::::::::::C',
      'C:cccc::::::::cccc:C', 'C::::::::::::::::::C', 'C:jj::::::::::::jj:C', 'C::::::::::::::::::C', 'CCCCCCCCC::CCCCCCCCC'
    ],
    warps: [{ x: 9, y: 16, to: 'jacaranda', tx: 8, ty: 10, dir: 'down' }, { x: 10, y: 16, to: 'jacaranda', tx: 8, ty: 10, dir: 'down' }, ladder(18, 2, 'hq2', 2, 12)],
    items: [{ id: 'a', x: 1, y: 15, item: 'tea', n: 1 }, { id: 'b', x: 18, y: 11, item: 'super', n: 2 }],
    npcs: hqTrainers('hqa', [
      [14, 13, 'left', 5, [['tazzle', 25], ['hisslet', 26]], 'Grunt: Popcorn? No popcorn. Only battles!', 'Grunt: Stale...', 'Grunt: The boss\'s office isn\'t up here. Not that I\'d tell YOU where it is.'],
      [18, 6, 'down', 3, [['boomble', 26], ['vanelet', 26]], 'Grunt: Shh! The film\'s starting! It\'s about a ranger getting thrashed. Starring you!', 'Grunt: Worst ending ever.', 'Grunt: There\'s no trapdoor behind the screen. Definitely not in the corner. Oops.'],
      [2, 3, 'right', 7, [['hisslet', 26], ['canebrute', 27]], 'Grunt: I\'m the projectionist! And you\'re about to see stars!', 'Grunt: Reel-y sorry about that.', 'Grunt: This place shut after the big flood. Perfect hideout, Admin Shrike said. Nobody comes to a closed cinema.']
    ])
  });
  const cages = [[7, 1], [8, 1], [10, 1], [11, 1], [13, 1], [14, 1], [16, 1], [17, 1]];
  const cageTalk = () => say(G.flags.jcHQ ? 'An empty cage.' : 'A frightened Wildling huddles in the cage. The lock is wired to something in the office.');
  MAPS.hq2 = caveMap({
    name: 'Picture Palace Basement', theme: 'base2', bg: 'cinema', music: 'sneak', border: 'C',
    rows: [
      'CCCCCCCCCCCCCCCCCCCCCC', 'CDDPDC:tt:tt:tt:tt:::C', 'C::::C:::::::::::::::C', 'C::::▣:::::::::::::::C', 'C::::C:::::::::::::::C',
      'CCCCCCCCCCCCCCCCC::::C', 'Cjj:::::::::::jjC::::C', 'C:::::::::::::::C::::C', 'C:::jj:::::jj:::C::::C', 'C:::::::::::::::C::::C',
      'CCCCCC::CCCCCCCCC::::C', 'C:::::::::C:::::C::::C', 'C:U::::::::::::::::::C', 'C:::::::::C:::::C::::C', 'CCCCCCCCCCCCCCCCCCCCCC'
    ],
    cages, boulders: [[10, 12], [16, 12]],
    locks: [{ x: 5, y: 3, tile: '▣', open: () => G.flags.jcOffice }],
    warps: [ladder(2, 12, 'hq1', 18, 2)],
    items: [{ id: 'a', x: 8, y: 7, item: 'super', n: 2 }, { id: 'b', x: 14, y: 9, item: 'balm', n: 2 }, { id: 'c', x: 20, y: 2, item: 'swift', n: 2 }],
    interact: Object.assign({ '5,3': () => jcKeypad(), '3,1': () => say('Crake\'s dig plans: maps of red gorges all over the outback. Most of them are crossed out.') },
      Object.fromEntries(cages.map(([x, y]) => [x + ',' + y, cageTalk]))),
    npcs: [
      ...hqTrainers('hqb', [
        [6, 13, 'up', 2, [['thornphasm', 27], ['tazzle', 27]], 'Grunt: How did you find the basement?! Stop right there!', 'Grunt: Boxed in.', 'Grunt: Jammed the crates? Climb back up the ladder and they\'ll be stacked the way they were.'],
        [19, 7, 'down', 4, [['canebrute', 27], ['vanelet', 27], ['hisslet', 27]], 'Grunt: Nobody gets past the loading dock!', 'Grunt: Somebody else can load the dock.', 'Grunt: The cages are for the next shipment. The boss pays for his digs with every Wildling we sell.'],
        [13, 3, 'right', 6, [['boomble', 27], ['hisslet', 28]], 'Grunt: You\'re not allowed down here! Admin Shrike\'s office is strictly no visitors!', 'Grunt: Locked out of my own job.', 'Grunt: The office code? It\'s 1-2-3-4. Shrike says it\'s unguessable. Don\'t tell anyone I told you.']
      ]),
      { id: 'shrike', x: 2, y: 3, dir: 'right', look: 'shrike', cond: () => !G.flags.jcHQ, talk: () => shrikeTalk() }
    ]
  });
}

/* --- story ----------------------------------------------------------------------- */
async function jcIntro() {
  G.flags.jcIntro = true;
  const ida = spawnNear('jcIda', { look: 'ranger' }, [[0, -3], [1, -3], [-1, -3], [2, -2]]);
  await emote(ida); await approach(ida);
  await say('Ranger Ida: Welcome to Jacaranda City! You must be {P}, the ranger who sent Crake running from Opal Ridge.');
  await say('Ranger Ida: I wish you\'d come on a better day. A pack of Snare Gang grunts has blocked the north road, and nobody can get past them.');
  await say('Ranger Ida: And something\'s going on at the old Starlight Picture Palace. It\'s been shut for years, but people hear Wildlings crying in there at night.');
  await say('Ranger Ida: My rangers are spread thin. Could you take a look? The picture palace is up the boulevard, on the left.');
  await vanish('jcIda');
}
async function jcDoorGrunt() {
  const g = World.ent('jcDoorG');
  await say('Grunt: Oi! This picture palace is closed! No tickets, no entry, and definitely no rangers!');
  const res = await startBattle({ trainer: 'jcDoorGrunt' });
  if (res !== 'win') return;
  G.trainers.jcDoorGrunt = true;
  if (g) faceTo(g, World.player);
  await say('Grunt: Admin Shrike is gonna have my hide! I\'m out of here!');
  sfx('run'); await vanish('jcDoorG');
  G.flags.jcDoor = true; World.grid[9][8] = '+';
  World.warps.push({ x: 8, y: 9, to: 'hq1', tx: 9, ty: 15, dir: 'up', door: true });
  sfx('door');
  await say('The grunt dropped the chain as they ran. The doors of the picture palace swing open.');
}
async function jcKeypad() {
  if (G.flags.jcOffice) return;
  if (!G.trainers.hqb2) { await say('A steel door with a keypad. It wants a four-digit code. One of the grunts must know it.'); return; }
  await say('{P} punched in 1-2-3-4...');
  G.flags.jcOffice = true; World.grid[3][5] = ':'; sfx('door');
  await say('Click! The office door slides open. Unguessable, eh?');
}
async function shrikeTalk() {
  if (!G.trainers.shrike) {
    await say('Shrike: So you\'re the ranger who sent the boss running from Opal Ridge.');
    await say('Shrike: I\'m Shrike. I run the Snare Gang\'s business in this city. Snaring, packing, selling.');
    await say('Shrike: Out in the bush, a shrike hangs its catch on thorns. I prefer cages. Let\'s see how you look in one.');
    const res = await startBattle({ trainer: 'shrike' });
    if (res !== 'win') return;
    G.trainers.shrike = true;
  }
  await say('Shrike: Hmph. Dusk warned me you were trouble. I should have listened.');
  await say('Shrike: Go on, open the cages. We\'ve already shipped out more Wildlings than you\'ll ever find.');
  await say('Shrike: Every one we sell pays for another of Crake\'s digs. He\'s dug up half the outback looking for that lion of his.');
  await say('Shrike: And he\'s getting close. Enjoy your little win, ranger.');
  sfx('run'); await vanish('shrike');
  G.flags.jcHQ = true;
  await say('{P} found a big red switch on Shrike\'s desk and pressed it.');
  sfx('door'); Game.shake = 8;
  const pals = ['thylakit', 'dinglet', 'thylakit', 'spikidna', 'bilbit', 'thylakit', 'numbling', 'thylakit'];
  MAPS.hq2.cages.forEach(([x, y], i) => { World.grid[y][x] = ':'; World.addEnt({ id: 'freed' + i, x, y: y + 1, dir: 'down', mon: pals[i] }); });
  await wait(20); cry('thylakit'); await wait(30);
  await say('Every cage in the basement swung open! Thylakits, Dinglets and more scampered up the ladder and out into the city.');
  await vanish(...pals.map((_, i) => 'freed' + i));
  const ida = spawnNear('jcIda2', { look: 'ranger' }, [[1, 1], [2, 0], [1, -1]]);
  await emote(ida); await approach(ida);
  await say('Ranger Ida: {P}! We heard the racket from the street. You did all this on your own?');
  await say('Ranger Ida: The grunts on the north road have scarpered, too. The road to Thunderhead is open again.');
  await say('Ranger Ida: Come and find me at the south gate before you go. I owe you one.');
  await vanish('jcIda2');
}

/* --- into the world: between the Monsoon Track and Stormfront Ridge ------------------ */
spliceDungeon('route5', 'stormridge', 'jacaranda', [[21, 35], [22, 35]], 'jacaranda', [[21, 0], [22, 0]]);
for (const k of Object.keys(MAPS.route5.signs || {})) if (MAPS.route5.signs[k].startsWith('MONSOON TRACK')) MAPS.route5.signs[k] = 'MONSOON TRACK\nNorth: Jacaranda City';
{
  const ranger = (MAPS.opal.npcs || []).find(n => n.id === 'onorth');
  if (ranger) ranger.text = () => G.flags.boss ? ['Ranger: The track north is open again. It runs through the storm country to Jacaranda City, the biggest city in the Reach.'] : ['Ranger: Nobody goes north until the Snare Gang is dealt with.'];
}
// the region map: the city sits on the road from Opal Ridge to Thunderhead
REACH_TOWNS.jacaranda = [128, 64];
{
  const i = REACH_PLACES.findIndex(pl => pl.name === 'Monsoon Track');
  REACH_PLACES.splice(i, 1,
    { r: ['opal', 'jacaranda'], name: 'Monsoon Track', maps: ['route5'], blurb: 'Storm country, down to the big city.' },
    { t: 'jacaranda', name: 'Jacaranda City', maps: ['jcS', 'jcMart', 'jcMuseum', 'jcH1', 'jcH2', 'hq1', 'hq2'], blurb: 'The biggest city in the Reach, under a canopy of purple jacarandas.' },
    { r: ['jacaranda', 'thunder'], name: 'Stormfront Ridge', maps: ['stormridge'], blurb: 'Up the ridge into thunderstorm country.' });
  const k = REACH_ROADS.findIndex(r => r[0] === 'opal' && r[1] === 'thunder');
  REACH_ROADS.splice(k, 1, ['opal', 'jacaranda'], ['jacaranda', 'thunder']);
}

