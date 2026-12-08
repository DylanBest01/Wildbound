'use strict';
/* =========================================================
   WILDBOUND — worldart.js   (Modern graphics only)
   The overworld's look route by route: tiles, borders and scenery that give each place a feel of its own.
   In Modern, outdoor maps (not the city, caves, dark places or indoors) are drawn here instead of by
   World.draw: every tile is picked from its neighbours (cliff tops, faces, ends and corners; shorelines;
   path and grass edges), ground comes in many variants per region, and trees and scenery change with
   the country. It's all art: the map rows, walkability and collisions are untouched. Classic goes
   straight through to the old drawing, so it looks exactly as it did.
   ========================================================= */

/* --- small tools ------------------------------------------------------------------ */
function waHash(x, y, s) {
  let h = (Math.imul(x | 0, 0x27d4eb2d) + Math.imul(y | 0, 0x165667b1) + Math.imul(s | 0, 0x2545f491)) | 0;
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d); h = Math.imul(h ^ (h >>> 12), 0x297a2d39);
  return (h ^ (h >>> 15)) >>> 0;
}
const WA_RGB = new Map();
function waRGB(h) { let v = WA_RGB.get(h); if (!v) { v = hex2rgb(h); WA_RGB.set(h, v); } return v; }
// a pixel buffer: tiles are built a pixel at a time and turned into a canvas once, then cached
class WaPix {
  constructor(w = 16, h = 16) { this.w = w; this.h = h; this.d = new Uint8ClampedArray(w * h * 4); }
  in(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h; }
  set(x, y, c) { if (!this.in(x, y)) return; const v = waRGB(c), i = (y * this.w + x) * 4, d = this.d; d[i] = v[0]; d[i + 1] = v[1]; d[i + 2] = v[2]; d[i + 3] = 255; }
  rect(x, y, w, h, c) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.set(i, j, c); }
  mix(x, y, c, a) {
    if (!this.in(x, y)) return; const v = waRGB(c), i = (y * this.w + x) * 4, d = this.d;
    if (!d[i + 3]) { d[i] = v[0]; d[i + 1] = v[1]; d[i + 2] = v[2]; d[i + 3] = Math.round(a * 255); return; }
    d[i] += (v[0] - d[i]) * a; d[i + 1] += (v[1] - d[i + 1]) * a; d[i + 2] += (v[2] - d[i + 2]) * a;
  }
  // shade a pixel darker, a little towards blue, the way shadows fall on the ground
  dark(x, y, a) { if (!this.in(x, y)) return; const i = (y * this.w + x) * 4, d = this.d; d[i] *= 1 - a; d[i + 1] *= 1 - a * 0.95; d[i + 2] = d[i + 2] * (1 - a * 0.8) + a * 10; }
  blit(c, ox, oy) {
    const s = waData(c);
    for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) {
      const j = (y * s.w + x) * 4; if (s.d[j + 3] < 128) continue;
      const X = ox + x, Y = oy + y; if (!this.in(X, Y)) continue;
      const i = (Y * this.w + X) * 4; this.d[i] = s.d[j]; this.d[i + 1] = s.d[j + 1]; this.d[i + 2] = s.d[j + 2]; this.d[i + 3] = 255;
    }
  }
  canvas() { const c = mkCanvas(this.w, this.h); c.getContext('2d').putImageData(new ImageData(this.d, this.w, this.h), 0, 0); return c; }
}
function waData(c) { if (!c._waD) c._waD = { w: c.width, h: c.height, d: c.getContext('2d').getImageData(0, 0, c.width, c.height).data }; return c._waD; }
// smooth value noise that repeats every 128px, so a cliff's texture runs on across tiles and the tiles can still be shared
function waNoise(x, y, cell, seed) {
  const n = 128 / cell, gx = Math.floor(x / cell), gy = Math.floor(y / cell), fx = x / cell - gx, fy = y / cell - gy;
  const h = (i, j) => (waHash(((i % n) + n) % n, ((j % n) + n) % n, seed) & 1023) / 1023;
  const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  return lerp(lerp(h(gx, gy), h(gx + 1, gy), sx), lerp(h(gx, gy + 1), h(gx + 1, gy + 1), sx), sy);
}
// a gentle wobble along an edge, also repeating every 128px; -1..1
const waWob = (t, s) => Math.sin((t + s * 37) * Math.PI / 64) * 0.55 + Math.sin((t + s * 11) * Math.PI / 16) * 0.3 + Math.sin((t * 3 + s * 5) * Math.PI / 32) * 0.15;
const waIns = (t, s) => clamp(Math.round(0.8 + waWob(t, s) * 1.3), 0, 2);

/* --- the country ------------------------------------------------------------------ */
// rock: top surface, face strata, outline, and how the face is built
const WA_ROCK = {
  red: { top: ['#96442e', '#783224', '#b25a3a', '#d07c50', '#4e1c0e'], face: ['#ba6038', '#9c4a2c', '#d07646', '#4e1e10', '#d88050'], out: '#33120a', kind: 'bands', veg: ['#b8b058', '#7e7a36', '#dcd47c'] },
  ochre: { top: ['#9a6038', '#7a4a2c', '#b47444', '#d09460', '#4a2a14'], face: ['#b06a3c', '#94562e', '#c47e4a', '#50301a', '#d8a46e'], out: '#3a220e', kind: 'bands', veg: ['#a8a050', '#7a7434', '#cac276'] },
  breakaway: { top: ['#906048', '#724834', '#a87456', '#c69270', '#44261a'], face: ['#ecd8bc', '#e0a88e', '#cc8060', '#84442e', '#fff2e0'], out: '#3a1e14', kind: 'breakaway', veg: ['#a8a468', '#7e7a48', '#cac68a'] },
  ironstone: { top: ['#5e3026', '#48241c', '#76422e', '#96583e', '#28100a'], face: ['#bc6c3e', '#a05832', '#d0824c', '#5a2814', '#e4a068'], out: '#240c06', kind: 'bands', veg: ['#a8a050', '#7a7434', '#cac276'] },
  basalt: { top: ['#56505a', '#403c46', '#6c6670', '#8a848e', '#1c1820'], face: ['#5a5660', '#48444e', '#6c6672', '#1c1820', '#847e88'], out: '#100c14', kind: 'cols', veg: ['#5a8a3a', '#3e6a2a', '#86b45a'] },
  escarp: { top: ['#9e8466', '#7e6850', '#b69a7a', '#d0b894', '#463a2a'], face: ['#a6825c', '#8a6a4a', '#ba946e', '#3c3026', '#ccaa80'], out: '#241a12', kind: 'streaks', veg: ['#4e8a3a', '#356a2a', '#76b054'] },
  granite: { top: ['#8a8e96', '#6a6e76', '#a8acb4', '#ffffff', '#3a3e46'], face: ['#7c8088', '#666a72', '#90949c', '#3a3e46', '#ffffff'], out: '#22262e', kind: 'blocks', snow: true, veg: ['#6a8a70', '#4a6a52', '#90ac94'] },
  sandstone: { top: ['#a89880', '#867862', '#c0b298', '#dacdb2', '#524638'], face: ['#b09c7a', '#948060', '#c4b28e', '#4c4032', '#d6c6a4'], out: '#2e261c', kind: 'bands', veg: ['#5e9a44', '#41782f', '#86c062'] }
};
// water: base, deep, ripple light, ripple mid, bank shadow, foam/rim
const WA_WATER = {
  fresh: ['#4ba5e5', '#3f97d8', '#8fd0f6', '#6ab8ee', '#2f6fa8', '#c4ecfc'],
  billabong: ['#4a9cac', '#3f8e9e', '#8ccad0', '#68b2bc', '#2a5a62', '#bce4dc'],
  sea: ['#3a98dc', '#2f88cc', '#8ad0f4', '#5ab0ea', '#2a6098', '#ffffff'],
  tropic: ['#34b6cc', '#2aa4bc', '#a0eaf2', '#5ccce0', '#1c6e8a', '#eefcff'],
  jungle: ['#3a948a', '#32867c', '#7cc6b2', '#56ac9c', '#1c5048', '#b8e8d8'],
  swamp: ['#5e7e68', '#52725c', '#8ca88e', '#6e9078', '#2e4232', '#a8bca2'],
  red: ['#5a9aa0', '#4e8c94', '#98cac8', '#74b0b2', '#5a3424', '#cce6dc'],
  ash: ['#4a7088', '#3e6278', '#86a8bc', '#5e869c', '#22282e', '#b8ccd8'],
  snow: ['#7cc0e4', '#6cb0d8', '#cceefa', '#a0d6f0', '#3e7aa4', '#ffffff']
};
const WA_SAND = ['#efd9a2', '#dcc284', '#f8ead0'];
/* each region: ground, its little details, tall grass, paths, water, rock, trees (the outer row of a
   forest), filler (the trees behind them), and scenery that can stand in for a tree or sit on a cliff top */
const WA_REG = {
  lush: { ground: 'grass', g: ['#8fd062', '#6db24c', '#b4e486'], soil: '#b89a62',
    feats: ['clover', 'pebbles', 'daisy', 'buttercup', 'gumleaf', 'gumnut', 'twig', 'violet', 'soil', 'tufts'],
    tall: 'blades', tbase: '#3f8634', tg: ['#5aa642', '#4a9638', '#86cf5e'], head: null,
    path: 'dirt', p: ['#e4c38c', '#cca772', '#f1d8a8'], water: 'fresh', rock: 'sandstone',
    flowers: [['daisy', '#f8d838', '#e8a020'], ['daisy', '#ffffff', '#f8d838'], ['daisy', '#f05a5a', '#f8e070'], ['daisy', '#c88af0', '#f8e070']],
    trees: ['gum', 'gum2', 'wattle', 'gum'], filler: 'gum2', decoT: ['grasstree', 'shrub', 'boulders'], decoR: ['boulders', 'gum'] },
  forest: { ground: 'grass', g: ['#74b85a', '#5a9c46', '#97d276'], soil: '#8a6a44',
    feats: ['litter', 'bark', 'mushroom', 'mossrock', 'fern', 'gumnut', 'twig', 'litter', 'soil'],
    tall: 'blades', tbase: '#2f6c2a', tg: ['#4c943e', '#3f8636', '#71b955'], head: null,
    path: 'forest', p: ['#c8a874', '#ab8c5c', '#dcc092'], water: 'billabong', rock: 'sandstone',
    flowers: [['bell', '#e05a3a', '#f8c040'], ['daisy', '#ffffff', '#f8d838'], ['daisy', '#f0a8c8', '#f8e070']],
    trees: ['ironbark', 'stringy', 'ironbark'], filler: 'stringy', decoT: ['grasstree', 'log', 'boulders'], decoR: ['boulders', 'treefern'] },
  coast: { ground: 'grass', g: ['#a8d070', '#88b456', '#c6e292'], soil: '#e6d2a0',
    feats: ['sandpatch', 'pigface', 'shell', 'pebbles', 'sandpatch', 'tufts', 'twig', 'pigface'],
    tall: 'dune', tbase: '#dccb94', tg: ['#8ab45a', '#6c9a46', '#b6d67e'], head: '#e8dca0',
    path: 'sand', p: ['#ecd6a4', '#d6ba84', '#f6e6c2'], water: 'sea', rock: 'sandstone',
    flowers: [['star', '#f070b0', '#f8e070'], ['paw', '#d83a2a', '#5a8a3a'], ['star', '#f8a0d0', '#f8e070']],
    trees: ['banksia', 'teatree', 'banksia'], filler: 'teatree', decoT: ['shrub', 'boulders', 'grasstree'], decoR: ['shrub', 'boulders'] },
  red: { ground: 'sand', g: ['#c8663a', '#ad5430', '#dc7c4c'], soil: '#a84c2a',
    feats: ['spintuft', 'pebbles', 'lizard', 'roo', 'ripple', 'pea', 'spintuft', 'saltbush', 'ripple', 'twig'],
    tall: 'spinifex', tbase: '#c8663a', tg: ['#b8b058', '#868238', '#dcd47c'], head: null,
    path: 'track', p: ['#e2a874', '#c98e5c', '#efc08e'], water: 'red', rock: 'red',
    flowers: [['pea', '#e02a22', '#1a1010'], ['pea', '#e02a22', '#1a1010'], ['daisy', '#f8f0a0', '#e8a020']],
    trees: ['desertoak', 'ghostgum', 'desertoak', 'mulga'], filler: 'mulga', decoT: ['termite', 'boulders', 'spinbig'], decoR: ['termite', 'desertoak', 'ghostgum', 'boulders', 'spinbig'] },
  gold: { ground: 'straw', g: ['#d0bc6c', '#b4a052', '#e2d28a'], soil: '#c0703e',
    feats: ['reddirt', 'straw', 'twig', 'galah', 'pebbles', 'straw', 'reddirt', 'everlast'],
    tall: 'tussock', tbase: '#9a8a3e', tg: ['#c8b45a', '#ae9a46', '#e6d68a'], head: '#f2e8b8',
    path: 'track', p: ['#d88a58', '#bf7046', '#eaa676'], water: 'red', rock: 'ochre',
    flowers: [['daisy', '#f8c8d8', '#f8e070'], ['daisy', '#ffffff', '#f8d838'], ['daisy', '#f8d838', '#e8a020']],
    trees: ['ghostgum', 'mulga', 'redgum'], filler: 'mulga', decoT: ['termite', 'boulders', 'shrub'], decoR: ['boulders', 'ghostgum', 'termite'] },
  opal: { ground: 'mullock', g: ['#e2d4b8', '#cab99a', '#f2e8d4'], soil: '#d49a6a',
    feats: ['chips', 'opal', 'chips', 'pebbles', 'reddirt', 'opal', 'twig', 'chips'],
    tall: 'tussock', tbase: '#a8984e', tg: ['#c8bc72', '#aa9e5a', '#e2d894'], head: '#f4ecc4',
    path: 'track', p: ['#d8925e', '#bd7646', '#eaaa78'], water: 'red', rock: 'breakaway',
    flowers: [['pea', '#e02a22', '#1a1010'], ['daisy', '#f8f0a0', '#e8a020']],
    trees: ['mulga', 'ghostgum', 'mulga'], filler: 'mulga', decoT: ['boulders', 'shrub'], decoR: ['boulders', 'mulga', 'spinbig'] },
  gibber: { ground: 'gibber', g: ['#bc7044', '#a45c36', '#d08858'], soil: '#a45c36',
    feats: ['pebbles', 'saltbush', 'twig', 'lizard', 'pea', 'saltbush'],
    tall: 'tussock', tbase: '#8a7a3e', tg: ['#b8a45a', '#9a8848', '#d6c47c'], head: '#e8dca8',
    path: 'track', p: ['#dca46c', '#c28856', '#ecbc88'], water: 'red', rock: 'ironstone',
    flowers: [['pea', '#e02a22', '#1a1010'], ['daisy', '#f8e070', '#e8a020']],
    trees: ['mulga', 'ghostgum', 'desertoak'], filler: 'mulga', decoT: ['boulders', 'saltbush'], decoR: ['boulders', 'saltbush', 'mulga'] },
  tropic: { ground: 'grass', g: ['#7cd05a', '#5cb046', '#a8e47e'], soil: '#c8703c',
    feats: ['laterite', 'frangi', 'pebbles', 'clover', 'tufts', 'termhole', 'gumleaf', 'laterite'],
    tall: 'cane', tbase: '#30802a', tg: ['#4ca83c', '#3e9434', '#78c858'], head: '#c88a5a',
    path: 'laterite', p: ['#c8703c', '#a95a30', '#de8a56'], water: 'tropic', rock: 'escarp',
    flowers: [['star', '#ffffff', '#f8d040'], ['star', '#f05a7a', '#f8e070'], ['daisy', '#f8a030', '#f8e070']],
    trees: ['palm', 'pandanus', 'woolly', 'palm'], filler: 'broad', decoT: ['termite', 'shrubT', 'boulders'], decoR: ['pandanus', 'woolly', 'termite', 'boulders'] },
  jungle: { ground: 'grass', g: ['#5aa848', '#428a36', '#7cc462'], soil: '#6e5236',
    feats: ['litter', 'fern', 'mushroom', 'root', 'mossrock', 'litter', 'seedpod', 'fern'],
    tall: 'fern', tbase: '#245e22', tg: ['#3a8a32', '#2c7428', '#62b04a'], head: null,
    path: 'loam', p: ['#8a6a48', '#6e5236', '#a68660'], water: 'jungle', rock: 'escarp',
    flowers: [['star', '#f8f0f8', '#c86ad0'], ['bell', '#f05a3a', '#f8c040'], ['star', '#c86ad0', '#f8f0a0']],
    trees: ['fig', 'treefern', 'fig', 'palmL'], filler: 'broadJ', decoT: ['log', 'fernclump', 'boulders'], decoR: ['treefern', 'fig'] },
  swamp: { ground: 'grass', g: ['#8a9a5a', '#6e7e44', '#a8b878'], soil: '#6a5a40',
    feats: ['puddle', 'crabhole', 'sedge', 'propagule', 'mud', 'puddle', 'sedge'],
    tall: 'reeds', tbase: '#465a2c', tg: ['#84984e', '#647a3c', '#aabc6c'], head: '#6a4a2a',
    path: 'mud', p: ['#6e5e44', '#584a36', '#86765a'], water: 'swamp', rock: 'sandstone',
    flowers: [['star', '#f8f0f8', '#f8d040'], ['daisy', '#f8d838', '#e8a020']],
    trees: ['mangrove', 'paperbark', 'mangrove'], filler: 'mangrove', decoT: ['shrubS', 'log'], decoR: ['paperbark'] },
  ash: { ground: 'ash', g: ['#9a9088', '#827870', '#b0a8a0'], soil: '#5a5250',
    feats: ['cinder', 'pumice', 'lavacrack', 'shoot', 'cinder', 'crack', 'ember', 'shoot'],
    tall: 'ashgrass', tbase: '#5a5048', tg: ['#8a7a5e', '#6e6048', '#a89672'], head: '#2a2420',
    path: 'gravel', p: ['#544644', '#3e3230', '#6e5e5a'], water: 'ash', rock: 'basalt',
    flowers: [['daisy', '#e870a8', '#f8e070'], ['bell', '#f8a030', '#f8e070']],
    trees: ['burnt', 'snag', 'burnt'], filler: 'burnt', decoT: ['basaltcol', 'boulders'], decoR: ['basaltcol', 'snag', 'boulders'] },
  snow: { ground: 'snow', g: ['#eef4f8', '#d4e0ea', '#ffffff'], soil: '#a4b0bc',
    feats: ['drift', 'sparkle', 'snowtuft', 'wombat', 'snowrock', 'drift', 'sparkle'],
    tall: 'snowgrass', tbase: '#dfe8ee', tg: ['#b8c08a', '#98a070', '#dadcaa'], head: '#ffffff',
    path: 'snowtrack', p: ['#c8d2dc', '#aab6c2', '#e2e8ef'], water: 'snow', rock: 'granite',
    flowers: [['ball', '#f8d030', '#c89a20'], ['daisy', '#ffffff', '#f8d838']],
    trees: ['snowgum', 'snowgum', 'alpash'], filler: 'snowgum', decoT: ['boulders', 'shrubA'], decoR: ['snowgum', 'boulders'] }
};
WA_REG.city = Object.assign({}, WA_REG.lush, { path: 'pave', p: ['#c6c2ba', '#b2aea6', '#d6d3cc'], water: 'fresh', trees: ['jacaranda', 'jacaranda', 'gum2'], filler: 'jacaranda', decoT: ['shrub'], decoR: [],
  feats: ['clover', 'daisy', 'violet', 'tufts', 'pebbles', 'gumleaf'] });
const WA_THEME_REG = { lush: 'lush', forest: 'forest', coast: 'coast', dry: 'red', tropic: 'tropic', jungle: 'jungle', swamp: 'swamp', ash: 'ash', snow: 'snow' };
// map by map: so the next route along doesn't look like the last one
const WA_MAP = {
  wattle: { trees: ['wattle', 'gum', 'wattle', 'gum2'] },
  route1: { trees: ['gum', 'gum2', 'gum', 'wattle'] },
  billabong: { trees: ['redgum', 'gum', 'redgum'], filler: 'redgum', water: 'billabong' },
  creek: { trees: ['redgum', 'gum2', 'redgum'], water: 'billabong' },
  lagoon: { trees: ['paperbark', 'redgum', 'gum2'], water: 'billabong' },
  lagoonwalk: { trees: ['paperbark', 'redgum', 'paperbark'], water: 'billabong' },
  wattlegully: { trees: ['wattle', 'wattle', 'gum'] },
  wildflower: { trees: ['gum', 'wattle', 'gum2'] },
  sc_paddock: { trees: ['redgum', 'gum', 'gum2'] },
  woods: { trees: ['ironbark', 'ironbark', 'stringy'], filler: 'ironbark' },
  foothills: { trees: ['stringy', 'gum', 'ironbark'] },
  lyrebird: { trees: ['mtnash', 'treefern', 'mtnash'], filler: 'mtnash', decoT: ['treefern', 'log', 'fernclump'] },
  sc_treefern: { trees: ['treefern', 'treefern', 'mtnash'], filler: 'mtnash', decoT: ['log', 'fernclump'] },
  galah: { r: 'gold' }, stockyard: { r: 'gold', trees: ['redgum', 'ghostgum'] }, sc_stony: { r: 'gold' },
  route4: { r: 'red' }, route10: { r: 'red', g: ['#c05a30', '#a44a28', '#d47042'] }, gorge: { r: 'red', trees: ['ghostgum', 'desertoak'] },
  willyflats: { r: 'red', g: ['#cc7444', '#b25e36', '#de8a58'] }, dingofence: { r: 'red' }, drylake: { r: 'red' }, sc_highway: { r: 'red' },
  opal: { r: 'opal' }, gibbertrack: { r: 'gibber' }, gibbersprings: { r: 'gibber' }, saltlake: { r: 'gibber' },
  route3: { trees: ['saltbushT', 'teatree', 'saltbushT'], filler: 'teatree', feats: ['saltbush', 'sandpatch', 'pebbles', 'tufts', 'saltbush', 'twig'] },
  saltpan: { trees: ['saltbushT', 'teatree'], filler: 'teatree', feats: ['saltbush', 'sandpatch', 'pebbles', 'saltbush'] },
  coral: { trees: ['palm', 'pandanus', 'palm'], filler: 'broad', water: 'tropic' },
  harbour: { trees: ['norfolk', 'teatree', 'norfolk'], filler: 'teatree' },
  route9: { trees: ['banksia', 'teatree', 'banksia'] },
  route11: { trees: ['pandanus', 'teatree', 'banksia'] },
  clifftop: { trees: ['banksia', 'teatree'] }, windmill: { trees: ['teatree', 'gum', 'banksia'] }, banksiaheath: { trees: ['banksia', 'banksia', 'teatree'] },
  shellbeach: { trees: ['norfolk', 'teatree', 'pandanus'] }, gannet: { trees: ['teatree', 'norfolk'] }, lighthouseroad: { trees: ['teatree', 'banksia', 'norfolk'] },
  sc_coast: { trees: ['banksia', 'teatree'] }, sc_inland: { trees: ['gum', 'teatree', 'gum2'], filler: 'gum2' },
  route5: { trees: ['pandanus', 'palm', 'woolly'] }, thunder: { trees: ['palm', 'woolly', 'palm'] },
  stormridge: { trees: ['woolly', 'pandanus'] }, escarpment: { trees: ['woolly', 'pandanus', 'woolly'] }, stormgorge: { trees: ['fig', 'pandanus'] },
  route7: { board: 1 }, mangrove: { board: 1 }, croccrossing: { trees: ['paperbark', 'mangrove', 'paperbark'] },
  burntcountry: { trees: ['burnt', 'burnt', 'snag'] },
  elderwood: { trees: ['snowgum', 'alpash', 'snowgum'] }
};
const WA_STYLE = {};
function waStyle(w) {
  const d = w.def, id = w.id;
  if (id in WA_STYLE) return WA_STYLE[id];
  const th = d.theme || 'lush', seed = paceHash(id) % 99991;
  // indoors: the room's look comes from the kind of building
  if (d.indoor) {
    const room = waRoomOf(id, d), base = WA_ROOM[room], Rm = Object.assign({}, base);
    if (room === 'home') { Rm.paper = WA_ROOM_PAPER[seed % WA_ROOM_PAPER.length]; Rm.rug = WA_ROOM_RUG[(seed >> 3) % WA_ROOM_RUG.length]; }
    const rows = d.rows.join(''), cnt = {}; for (const c of rows) if (WA_FLOORCHARS[c]) cnt[c] = (cnt[c] || 0) + 1;
    const mainFloor = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0] || '_';
    const floorOf = c => (Rm.floors && Rm.floors[c]) || (c === '_' && Rm.floor) || WA_GENERIC_FLOOR[c] || Rm.floor || WA_GENERIC_FLOOR._;
    const S = { kind: 'in', id, room, Rm, seed, th: d.theme || 'lush', mainFloor, floorOf, floorKey: c => (WA_FLOORCHARS[c] ? c : mainFloor),
      rug: Rm.rug || WA_ROOM_RUG[0], K: WA_ROCK[Rm.rock || 'basalt'], Wt: WA_WATER[Rm.water || 'pool'], water: Rm.water || 'pool' };
    S.floor = floorOf(mainFloor); S.g = S.floor.c; S.p = S.floor.c;
    return WA_STYLE[id] = S;
  }
  // caves, the hideout and the ruins
  if (d.cave || CAVE_PAL[th] || th === 'base' || th === 'base2') {
    const kind = id === 'gsruins' ? 'ruin' : WA_CAVE[th] ? th : 'out', C = WA_CAVE[kind];
    const S = { kind: 'cave', cave: kind, id, seed, th, K: WA_ROCK[C.rock], floor: C.floor, feats: C.feats, Wt: WA_WATER[C.water], water: C.water,
      Rm: WA_ROOM.station, room: 'cave_' + kind, mainFloor: ':', floorOf: () => C.floor, g: C.floor.c, p: C.floor.c, reg: 'cave' };
    return WA_STYLE[id] = S;
  }
  const base = th === 'city' ? 'city' : WA_THEME_REG[th];
  if (!base) return WA_STYLE[id] = null;
  const o = WA_MAP[id] || {}, reg = o.r || base;
  const S = Object.assign({}, WA_REG[reg], o, { kind: 'out', id, reg, seed, th: 'wa_' + id, city: reg === 'city' });
  // other modules' tiles (signs, fences, stalls ...) draw their own grass and paths: give them this map's colours
  THEMES[S.th] = Object.assign({}, THEMES[th], { g: S.g[0], gd: S.g[1], gl: S.g[2], tg: S.tg[0], tgd: S.tbase, tgl: S.tg[2], path: S.p[0], pathD: S.p[1], pathL: S.p[2] });
  S.K = WA_ROCK[S.rock]; S.Wt = WA_WATER[S.water];
  return WA_STYLE[id] = S;
}

/* --- ground details ------------------------------------------------------------------ */
// each draws one small thing onto a 16x16 tile at a spot from r(); f is the animation frame
const WA_FEAT = {
  tufts(q, r, S) { for (let i = 0; i < 3; i++) waTuft(q, 2 + (r() * 11 | 0), 4 + (r() * 10 | 0), S.g[1], S.g[2]); },
  clover(q, r, S) { const x = 3 + (r() * 9 | 0), y = 4 + (r() * 8 | 0); for (const [a, b] of [[0, 1], [2, 0], [1, 2]]) { q.rect(x + a, y + b, 2, 2, S.g[2]); q.set(x + a + 1, y + b + 1, S.g[1]); } },
  pebbles(q, r, S) { const K = S.K; for (let i = 0; i < 2 + (r() * 2 | 0); i++) { const x = 1 + (r() * 13 | 0), y = 2 + (r() * 12 | 0), w = 1 + (r() * 2 | 0); q.rect(x, y, w + 1, 1, K.face[1]); q.rect(x, y, w, 1, K.top[2]); q.rect(x, y + 1, w + 1, 1, shade(S.g[0], -0.2)); } },
  daisy(q, r) { waFlowers(q, r, 3, '#ffffff', '#f0c030'); },
  buttercup(q, r) { waFlowers(q, r, 3, '#f8d838', '#e89a20'); },
  violet(q, r) { waFlowers(q, r, 3, '#9a6ad8', '#f8e070'); },
  everlast(q, r) { waFlowers(q, r, 3, '#f8c8d8', '#f8e070'); },
  gumleaf(q, r) {
    for (let i = 0; i < 3; i++) {
      const x = 1 + (r() * 12 | 0), y = 2 + (r() * 11 | 0), c = ['#b07a44', '#c89a5a', '#8e5a36', '#a8a050'][r() * 4 | 0], d = r() < 0.5 ? 1 : -1;
      q.set(x, y, c); q.set(x + 1, y + d, c); q.set(x + 2, y + d, c); q.set(x + 3, y + 2 * d, shade(c, -0.2));
    }
  },
  gumnut(q, r) { for (let i = 0; i < 3; i++) { const x = 2 + (r() * 12 | 0), y = 3 + (r() * 11 | 0); q.rect(x, y, 2, 2, '#7a5634'); q.set(x, y, '#a07a50'); q.set(x + 1, y + 1, '#4e3420'); } },
  twig(q, r, S) { const x = 2 + (r() * 7 | 0), y = 4 + (r() * 9 | 0), c = S.reg === 'snow' ? '#5a4a3a' : '#7a5a3a'; q.rect(x, y, 6, 1, c); q.rect(x + 4, y - 1, 2, 1, c); q.set(x + 1, y + 1, shade(c, -0.25)); q.set(x + 6, y + 1, c); },
  soil(q, r, S) { const x = 3 + (r() * 8 | 0), y = 4 + (r() * 8 | 0); q.rect(x, y, 5, 2, S.soil); q.rect(x + 1, y - 1, 3, 1, S.soil); q.rect(x + 1, y + 2, 3, 1, S.soil); q.set(x + 2, y, shade(S.soil, 0.2)); q.set(x + 4, y + 1, shade(S.soil, -0.2)); },
  litter(q, r) {
    for (let i = 0; i < 7; i++) {
      const x = r() * 15 | 0, y = r() * 15 | 0, c = ['#a8743a', '#c88a3e', '#8a5a30', '#b89a4a', '#d0a050', '#7a6a3a'][r() * 6 | 0];
      q.set(x, y, c); if (r() < 0.6) q.set(x + 1, y, shade(c, -0.15)); if (r() < 0.3) q.set(x, y + 1, shade(c, 0.12));
    }
  },
  bark(q, r) { const x = 2 + (r() * 6 | 0), y = 4 + (r() * 8 | 0); q.rect(x, y, 7, 1, '#c8a878'); q.rect(x + 1, y + 1, 6, 1, '#8a6a48'); q.set(x + 7, y, '#e8d0a8'); },
  mushroom(q, r) {
    const x = 4 + (r() * 7 | 0), y = 6 + (r() * 6 | 0), red = r() < 0.5, c = red ? '#c84a3a' : '#a87a4e';
    q.rect(x + 1, y + 2, 1, 2, '#efe6d2'); q.rect(x, y, 3, 2, c); q.set(x + 1, y - 1, c); if (red) { q.set(x, y, '#ffffff'); q.set(x + 2, y + 1, '#ffffff'); } else q.set(x, y, shade(c, 0.3));
    q.set(x + 4, y + 2, c); q.set(x + 4, y + 3, '#efe6d2');
  },
  mossrock(q, r) { const x = 3 + (r() * 8 | 0), y = 5 + (r() * 7 | 0); q.rect(x, y, 5, 3, '#8a8a82'); q.rect(x + 1, y - 1, 3, 1, '#a4a49a'); q.rect(x, y - 1, 2, 2, '#5e9a44'); q.rect(x + 2, y - 2, 2, 1, '#7ab85a'); q.rect(x, y + 3, 5, 1, '#4a4a44'); },
  fern(q, r) { waFrond(q, 3 + (r() * 9 | 0), 13, -1, 6, '#4a8a3a', '#78b85a'); },
  root(q, r) { const y = 4 + (r() * 8 | 0); for (let x = 0; x < 16; x++) { const yy = y + Math.round(Math.sin(x * 0.6 + r()) * 1); q.set(x, yy, '#6a4a2e'); if (x % 4 === 1) q.set(x, yy - 1, '#8a6a44'); } },
  seedpod(q, r) { for (let i = 0; i < 2; i++) { const x = 3 + (r() * 10 | 0), y = 4 + (r() * 9 | 0); q.rect(x, y, 2, 2, '#c83a3a'); q.set(x, y, '#f07a6a'); } },
  sandpatch(q, r) { const x = 2 + (r() * 8 | 0), y = 3 + (r() * 8 | 0); q.rect(x, y, 6, 3, WA_SAND[0]); q.rect(x + 1, y - 1, 4, 1, WA_SAND[0]); q.rect(x + 1, y + 3, 4, 1, WA_SAND[0]); q.set(x + 2, y + 1, WA_SAND[1]); q.set(x + 4, y, WA_SAND[2]); },
  pigface(q, r) {
    const x = 3 + (r() * 8 | 0), y = 5 + (r() * 7 | 0);
    for (const [a, b] of [[0, 1], [1, 0], [3, 1], [4, 2], [1, 3], [3, 3]]) { q.set(x + a, y + b, '#6a9a3e'); q.set(x + a, y + b + 1, '#a84a3a'); }
    q.rect(x + 1, y, 3, 3, '#f070b0'); q.set(x + 2, y - 1, '#f070b0'); q.set(x + 2, y + 1, '#f8e070');
  },
  shell(q, r) { const x = 3 + (r() * 9 | 0), y = 4 + (r() * 9 | 0); q.rect(x, y, 3, 2, '#f4e4d4'); q.set(x + 1, y - 1, '#f4e4d4'); q.set(x + 1, y, '#e8a8a0'); q.set(x, y + 1, '#d8c4b0'); },
  // a little saltbush: a soft grey-green mound with paler new growth and a few red fruits
  saltbush(q, r, S) {
    const x = 3 + (r() * 8 | 0), y = 5 + (r() * 7 | 0);
    for (const [a, b, w] of [[2, -1, 3], [1, 0, 5], [0, 1, 7], [0, 2, 7], [1, 3, 5]]) q.rect(x + a, y + b, w, 1, '#6e8068');
    for (const [a, b] of [[2, -1], [1, 0], [3, 0], [0, 1], [2, 1], [5, 1], [4, 0]]) q.set(x + a, y + b, '#a4b49a');
    q.set(x + 3, y - 1, '#c8d4c0'); q.set(x + 1, y + 1, '#c8d4c0'); q.set(x + 5, y + 2, '#c0503a'); q.set(x + 2, y + 2, '#c0503a');
    q.rect(x + 1, y + 4, 6, 1, shade(S.g[0], -0.25)); q.set(x, y + 3, shade(S.g[0], -0.15));
  },
  spintuft(q, r, S) {
    const x = 2 + (r() * 9 | 0), y = 6 + (r() * 7 | 0), V = WA_ROCK.red.veg;
    q.rect(x, y, 5, 2, V[1]); q.rect(x + 1, y - 1, 3, 1, V[0]);
    for (const [a, b] of [[0, -1], [1, -2], [2, -3], [3, -2], [4, -1], [-1, 0], [5, 0]]) q.set(x + a, y + b, V[2]);
    q.rect(x, y + 2, 5, 1, shade(S.g[0], -0.18));
  },
  lizard(q, r, S) { const y = 3 + (r() * 9 | 0), c = shade(S.g[0], -0.16); for (let x = 0; x < 16; x += 3) { const yy = y + Math.round(Math.sin(x * 0.5) * 1.4); q.set(x, yy - 1, c); q.set(x + 1, yy + 1, c); q.set(x + 2, yy, shade(S.g[0], -0.08)); } },
  roo(q, r, S) { const x = 3 + (r() * 6 | 0), y = 3 + (r() * 6 | 0), c = shade(S.g[0], -0.18); for (const [a, b] of [[0, 0], [2, 0], [3, 6], [5, 6]]) { q.rect(x + a, y + b, 1, 3, c); q.set(x + a, y + b - 1, shade(S.g[0], 0.08)); } },
  pea(q, r) {
    const x = 3 + (r() * 8 | 0), y = 6 + (r() * 6 | 0);
    q.rect(x - 1, y + 3, 7, 1, '#8a9a84'); q.set(x - 2, y + 2, '#a8b8a0'); q.set(x + 6, y + 2, '#a8b8a0');
    for (const [a, b] of [[0, 0], [3, -1]]) { q.rect(x + a, y + b, 2, 1, '#e02a22'); q.rect(x + a, y + b + 1, 1, 2, '#c01a18'); q.set(x + a + 1, y + b + 1, '#1a1010'); q.set(x + a + 1, y + b + 2, '#e02a22'); }
  },
  ripple(q, r, S) {
    const off = r() * 6 | 0;
    for (let k = 0; k < 3; k++) { const y = 2 + k * 5 + (off % 2); for (let x = 0; x < 16; x++) { const yy = y + Math.round(Math.sin((x + off * 3) * 0.45)); if ((x + k) % 7 === 6) continue; q.set(x, yy, S.g[2]); q.set(x, yy + 1, S.g[1]); } }
  },
  reddirt(q, r, S) { const c = S.soil, x = 2 + (r() * 8 | 0), y = 3 + (r() * 8 | 0); q.rect(x, y, 6, 3, c); q.rect(x + 1, y - 1, 3, 1, c); q.rect(x + 2, y + 3, 4, 1, c); q.set(x + 1, y + 1, shade(c, 0.15)); q.set(x + 4, y + 2, shade(c, -0.15)); },
  straw(q, r, S) { for (let i = 0; i < 3; i++) { const x = 1 + (r() * 13 | 0), y = 4 + (r() * 10 | 0); q.set(x, y, S.g[2]); q.set(x + 1, y - 1, S.g[2]); q.set(x + 1, y, '#f2e6b0'); q.set(x + 2, y - 2, S.g[2]); q.set(x + 2, y, S.g[1]); } },
  galah(q, r) { const x = 4 + (r() * 8 | 0), y = 5 + (r() * 8 | 0); q.rect(x, y, 3, 1, '#f08aa8'); q.set(x + 3, y - 1, '#e86a90'); q.set(x - 1, y + 1, '#c8c8cc'); },
  chips(q, r) { for (let i = 0; i < 6; i++) { const x = r() * 15 | 0, y = r() * 15 | 0, c = ['#f8f4ec', '#b8aa94', '#d8c8b0', '#a49480'][r() * 4 | 0]; q.set(x, y, c); if (r() < 0.4) q.set(x + 1, y, shade(c, -0.15)); } },
  opal(q, r, S, f) { const x = 3 + (r() * 10 | 0), y = 3 + (r() * 10 | 0); q.rect(x, y, 2, 1, OPAL[(r() * 5 | 0)]); q.set(x + 1, y, f ? '#ffffff' : OPAL[(r() * 5 | 0)]); if (f) { q.set(x + 1, y - 1, '#ffffff'); q.set(x + 2, y, '#e8fcff'); } },
  laterite(q, r) { const x = 2 + (r() * 8 | 0), y = 3 + (r() * 8 | 0), c = '#c8703c'; q.rect(x, y, 6, 3, c); q.rect(x + 1, y - 1, 4, 1, c); q.rect(x + 1, y + 3, 4, 1, c); q.set(x + 2, y + 1, '#7a3a2a'); q.set(x + 4, y, '#e08a56'); },
  frangi(q, r) { const x = 3 + (r() * 9 | 0), y = 4 + (r() * 8 | 0); for (const [a, b] of [[0, 0], [2, 0], [1, -1], [1, 1]]) q.set(x + a, y + b, '#fff8ec'); q.set(x + 1, y, '#f8d040'); q.set(x + 3, y + 1, '#f8e8d0'); },
  termhole(q, r, S) { const x = 4 + (r() * 8 | 0), y = 5 + (r() * 7 | 0); q.rect(x, y, 4, 2, S.soil); q.rect(x + 1, y - 1, 2, 1, shade(S.soil, 0.12)); q.set(x + 1, y, '#3a2218'); },
  puddle(q, r, S, f) { const x = 2 + (r() * 7 | 0), y = 4 + (r() * 7 | 0); q.rect(x, y, 6, 3, '#4e6a5a'); q.rect(x + 1, y - 1, 4, 1, '#4e6a5a'); q.rect(x + 1, y + 3, 4, 1, '#4e6a5a'); q.rect(x + 1, y, 4, 1, '#3e584a'); q.set(x + 2 + f * 2, y + 1, '#a8c8b8'); q.set(x + 1, y + 3, '#6a8a6a'); },
  crabhole(q, r, S) { for (let i = 0; i < 3; i++) { const x = 2 + (r() * 12 | 0), y = 3 + (r() * 11 | 0); q.set(x, y, '#2a2a1e'); q.set(x + 1, y, shade(S.g[0], 0.15)); q.set(x - 1, y + 1, shade(S.g[0], 0.15)); } },
  sedge(q, r) { for (let i = 0; i < 2; i++) { const x = 2 + (r() * 11 | 0), y = 6 + (r() * 8 | 0); for (const [a, h] of [[0, 3], [1, 5], [2, 4], [3, 2]]) q.rect(x + a, y - h, 1, h, a & 1 ? '#4a6a2a' : '#6a8a3a'); } },
  propagule(q, r) { for (let i = 0; i < 2; i++) { const x = 3 + (r() * 10 | 0), y = 5 + (r() * 8 | 0); q.rect(x, y, 1, 4, '#6a8a3a'); q.set(x, y + 3, '#7a5a3a'); q.set(x - 1, y - 1, '#5aa040'); q.set(x + 1, y - 1, '#5aa040'); } },
  mud(q, r, S) { const x = 2 + (r() * 8 | 0), y = 4 + (r() * 7 | 0), c = '#6a5a40'; q.rect(x, y, 6, 3, c); q.rect(x + 1, y + 3, 4, 1, c); q.set(x + 2, y + 1, '#4e4230'); q.set(x + 4, y, '#8a7a5a'); },
  cinder(q, r) { for (let i = 0; i < 4; i++) { const x = 1 + (r() * 13 | 0), y = 1 + (r() * 13 | 0); q.rect(x, y, 2, 1, r() < 0.3 ? '#6a4038' : '#4e4644'); if (r() < 0.5) q.set(x + (r() < 0.5 ? 0 : 1), y + 1, '#5e5654'); } },
  pumice(q, r) { const x = 3 + (r() * 9 | 0), y = 4 + (r() * 8 | 0); q.rect(x, y, 4, 3, '#c8c2b8'); q.rect(x + 1, y - 1, 2, 1, '#dcd6cc'); q.set(x + 1, y + 1, '#9a948a'); q.set(x + 3, y + 2, '#9a948a'); q.rect(x, y + 3, 4, 1, '#5a5450'); },
  lavacrack(q, r) {
    // a plate of cooled lava, its crust split by a few cracks
    const x0 = 2 + (r() * 4 | 0), y0 = 4 + (r() * 6 | 0);
    for (const [a, b, w] of [[2, 0, 6], [0, 1, 10], [0, 2, 11], [1, 3, 9], [3, 4, 5]]) q.rect(x0 + a, y0 + b, w, 1, '#5e5654');
    for (const [a, b] of [[3, 0], [4, 1], [4, 2], [7, 1], [8, 2], [5, 3], [2, 2], [1, 1]]) q.set(x0 + a, y0 + b, '#2e2828');
    q.rect(x0 + 2, y0, 3, 1, '#7a7270'); q.rect(x0 + 1, y0 + 5, 9, 1, '#6e6660');
  },
  shoot(q, r) { for (let i = 0; i < 3; i++) { const x = 2 + (r() * 12 | 0), y = 3 + (r() * 11 | 0); q.set(x, y, '#4aa040'); q.set(x, y - 1, '#8ad070'); if (r() < 0.5) q.set(x + 1, y - 1, '#4aa040'); } },
  crack(q, r, S) { let x = 2 + (r() * 4 | 0), y = 3 + (r() * 10 | 0); const c = shade(S.g[0], -0.25); for (let i = 0; i < 10; i++) { q.set(x, y, c); x++; if (r() < 0.4) y += r() < 0.5 ? 1 : -1; } },
  ember(q, r, S, f) { let x = 3 + (r() * 4 | 0), y = 5 + (r() * 7 | 0); for (let i = 0; i < 8; i++) { q.set(x, y, '#1e1a1a'); if (i % 3 === 1) q.set(x, y, f ? '#f8a040' : '#c0481e'); x++; if (r() < 0.4) y += r() < 0.5 ? 1 : -1; } },
  drift(q, r, S) { const x = 1 + (r() * 6 | 0), y = 4 + (r() * 8 | 0); for (let i = 0; i < 9; i++) { const yy = y + Math.round(Math.sin(i * 0.4) * -1.5); q.set(x + i, yy, '#ffffff'); q.set(x + i, yy + 1, S.g[1]); if (i > 1 && i < 7) q.set(x + i, yy + 2, '#c4d2de'); } },
  sparkle(q, r, S, f) { for (let i = 0; i < 3; i++) { const x = 2 + (r() * 12 | 0), y = 2 + (r() * 12 | 0); q.set(x, y, (i + f) % 2 ? '#ffffff' : '#bfe0f8'); if ((i + f) % 3 === 0) { q.set(x - 1, y, '#ffffff'); q.set(x + 1, y, '#ffffff'); q.set(x, y - 1, '#ffffff'); q.set(x, y + 1, '#ffffff'); } } },
  snowtuft(q, r) { for (let i = 0; i < 2; i++) { const x = 2 + (r() * 11 | 0), y = 6 + (r() * 8 | 0); for (const [a, h] of [[0, 2], [1, 4], [2, 3], [3, 4], [4, 2]]) q.rect(x + a, y - h, 1, h, a & 1 ? '#b8b07a' : '#989a68'); q.rect(x, y, 5, 1, '#c4d2de'); } },
  wombat(q, r) { const x = 2 + (r() * 3 | 0); for (let i = 0; i < 4; i++) { const xx = x + i * 3, yy = 4 + (i & 1) * 5 + (r() * 2 | 0); q.rect(xx, yy, 2, 2, '#c4d2de'); q.set(xx, yy, '#aebccc'); } },
  snowrock(q, r) { const x = 3 + (r() * 8 | 0), y = 6 + (r() * 6 | 0); q.rect(x, y, 5, 3, '#7a7e86'); q.rect(x, y - 1, 5, 2, '#ffffff'); q.set(x + 1, y - 2, '#ffffff'); q.rect(x, y + 3, 5, 1, '#c4d2de'); }
};
function waTuft(q, x, y, dk, lt) { q.rect(x, y, 1, 2, dk); q.rect(x + 2, y, 1, 2, dk); q.rect(x + 1, y - 1, 1, 3, dk); q.set(x + 1, y - 2, lt); q.set(x, y - 1, lt); }
function waFlowers(q, r, n, c, ce) { for (let i = 0; i < n; i++) { const x = 2 + (r() * 12 | 0), y = 2 + (r() * 12 | 0); q.set(x - 1, y, c); q.set(x + 1, y, c); q.set(x, y - 1, c); q.set(x, y + 1, c); q.set(x, y, ce); } }
// a fern frond: a curving stem with leaflets either side
function waFrond(q, bx, by, dir, len, dk, lt) {
  for (let i = 0; i <= len; i++) {
    const t = i / len, x = Math.round(bx + dir * t * len * 0.7), y = Math.round(by - Math.sin(t * Math.PI * 0.85) * len * 0.8 - t * 2);
    q.set(x, y, dk); if (i % 2 === 0 && i < len) { q.set(x - 1, y - 1, lt); q.set(x + 1, y - 1, lt); q.set(x - 1, y, dk); q.set(x + 1, y, dk); }
  }
}
const WA_ANIM_FEAT = { opal: 1, sparkle: 1, ember: 1, puddle: 1 };
// which detail (if any) a ground variant carries: most variants are plain ground
function waFeatOf(S, v) { return v < 10 ? null : S.feats[(v - 10 + S.seed) % S.feats.length]; }
function waGround(q, S, v, f = 0) {
  const G = S.g, r = srand(S.seed * 7 + v * 977 + 13), dk = shade(G[0], -0.06), lt = shade(G[0], 0.05);
  q.rect(0, 0, 16, 16, G[0]);
  for (let i = 0; i < 9; i++) { const x = r() * 15 | 0, y = r() * 15 | 0; q.rect(x, y, 2 + (r() * 2 | 0), 1, i & 1 ? dk : lt); }
  switch (S.ground) {
    case 'grass': for (let i = 0; i < 3 + (v & 1); i++) waTuft(q, 1 + (r() * 12 | 0), 3 + (r() * 11 | 0), G[1], G[2]); break;
    case 'sand': for (let i = 0; i < 14; i++) q.set(r() * 16 | 0, r() * 16 | 0, r() < 0.5 ? G[1] : G[2]); break;
    case 'straw':
      for (let i = 0; i < 4; i++) { const x = 1 + (r() * 12 | 0), y = 3 + (r() * 11 | 0); q.set(x, y, G[1]); q.set(x + 1, y - 1, G[2]); q.set(x + 2, y, G[1]); q.set(x + 1, y, G[1]); }
      for (let i = 0; i < 4; i++) q.set(r() * 16 | 0, r() * 16 | 0, S.soil);
      break;
    case 'mullock': for (let i = 0; i < 12; i++) q.set(r() * 16 | 0, r() * 16 | 0, ['#b8aa94', '#f8f4ec', '#c8a888'][r() * 3 | 0]); break;
    case 'gibber':
      // a desert pavement of polished red-brown stones
      for (let i = 0; i < 11; i++) {
        const x = r() * 15 | 0, y = r() * 15 | 0, w = 2 + (r() * 2 | 0), c = ['#6e3a2e', '#82442e', '#5e3430', '#94563a'][r() * 4 | 0];
        q.rect(x, y, w, 2, c); q.set(x, y, shade(c, 0.35)); q.rect(x, y + 2, w, 1, shade(G[0], -0.15));
      }
      break;
    // settled ash: half as many flecks as before, on the ground's own ramp and laid in short runs,
    // so it reads as drift rather than salt-and-pepper static
    case 'ash': for (let i = 0; i < 6; i++) { const x = r() * 15 | 0, y = r() * 15 | 0; q.rect(x, y, 1 + (r() * 2 | 0), 1, [G[1], G[2], shade(G[0], -0.2)][r() * 3 | 0]); } break;
    case 'snow':
      for (let i = 0; i < 2; i++) { const x = r() * 10 | 0, y = 2 + (r() * 12 | 0); q.rect(x, y, 5, 1, G[1]); q.rect(x + 1, y + 1, 3, 1, '#e2eaf2'); }
      for (let i = 0; i < 4; i++) q.set(r() * 16 | 0, r() * 16 | 0, '#ffffff');
      break;
  }
  const ft = waFeatOf(S, v);
  if (ft && WA_FEAT[ft]) WA_FEAT[ft](q, r, S, f);
  if (v === 15) { const f2 = S.feats[(v + 3) % S.feats.length]; if (f2 && !WA_ANIM_FEAT[f2]) WA_FEAT[f2](q, r, S, 0); }
}

/* --- tall grass -------------------------------------------------------------------- */
// part: 0 the whole tile, 1 only the front row (drawn over whoever stands in it). open: 1 W, 2 E, 4 S
function waTall(q, S, v, f, open, part) {
  const r = srand(31 + v * 131 + S.seed), C = S.tg, W = open & 1, E = open & 2, So = open & 4;
  if (!part) {
    waGround(q, S, (v * 3) & 7, 0);
    if (S.tall !== 'spinifex') for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const e = 1 + ((x * 7 + y * 3 + v) % 3 === 0 ? 1 : 0);
      if ((W && x < e) || (E && x > 15 - e) || (So && y > 15 - e)) continue;
      q.set(x, y, S.tbase);
    }
  }
  const front = So ? 14 : 15;
  switch (S.tall) {
    case 'spinifex': {
      // round, spiky hummocks of spinifex sitting apart on bare red sand, each with its own shadow
      const hs = [[4, 5, 3.6, 2.6], [12, 5, 3.4, 2.5], [0, 12, 3.8, 2.8], [8, 12, 3.8, 2.8], [16, 12, 3.8, 2.8]];
      for (const [cx0, cy0, rx, ry] of hs) {
        if (part && cy0 < 10) continue;
        if ((W && cx0 < 2) || (E && cx0 > 14)) continue;
        const cx = cx0 + (cy0 < 10 ? ((v >> 1) & 1) - ((v >> 2) & 1) : 0), cy = So && cy0 > 10 ? cy0 - 1 : cy0;
        if (!part) for (let x = -Math.ceil(rx); x <= Math.ceil(rx) + 1; x++) { q.dark(cx + x, cy + 3, 0.28); if (Math.abs(x) < rx - 1) q.dark(cx + x + 1, cy + 4, 0.14); }
        for (let y = -3; y <= 3; y++) for (let x = -5; x <= 5; x++) {
          const e = (x * x) / (rx * rx) + (y * y) / (ry * ry); if (e > 1) continue;
          q.set(cx + x, cy + y, y >= 1 ? C[1] : (x + y < -2 && (x + y) % 2 === 0) ? C[2] : C[0]);
          if (e > 0.7 && y >= 1) q.set(cx + x, cy + y, shade(C[1], -0.2));
        }
        // stiff needles bristling up and out of the top
        for (let k = 0; k < 9; k++) {
          const a = -Math.PI * (0.14 + 0.72 * k / 8) + (r() - 0.5) * 0.15, L = rx + 1.2 + r() * 1.3;
          for (let t = rx * 0.6; t <= L; t += 0.6) q.set(Math.round(cx + Math.cos(a) * t), Math.round(cy + Math.sin(a) * t * 0.95), t > L - 1 ? C[2] : C[0]);
        }
      }
      break;
    }
    case 'fern': {
      const fr = part ? [[3, 15, 1], [12, 15, -1], [8, 15, 1]] : [[3, 8, 1], [12, 8, -1], [7, 9, -1], [3, 15, 1], [12, 15, -1], [8, 15, 1]];
      for (const [bx, by, d] of fr) {
        if ((W && bx < 4 && d < 0) || (E && bx > 11 && d > 0)) continue;
        waFrond(q, bx + (f && by > 10 ? d : 0), by === 15 ? front : by, d, 7, C[1], (bx + by) % 2 ? C[2] : C[0]);
        waFrond(q, bx, by === 15 ? front : by, -d, 5, C[1], C[0]);
      }
      break;
    }
    default: {
      // blades in rows, the front row taller; reeds, cane and tussock add seed heads
      const T = S.tall, rows = part ? [[front, 4, 8]] : [[8, 4, 8], [front, 4, 9]], step = T === 'reeds' ? 2 : T === 'dune' || T === 'snowgrass' ? 1 : 1;
      if (!part && T === 'reeds') for (const [x, y] of [[3, 11], [10, 4], [13, 12]]) { q.rect(x, y, 3, 1, '#6a8a7a'); q.set(x + (f ? 1 : 0), y, '#b8d0c0'); }
      for (const [base, lo, hi] of rows) for (let x = 0; x < 16; x += step) {
        if ((W && x < 1) || (E && x > 14)) continue;
        if (T === 'dune' && (x + base + v) % 4 === 3) continue;
        let h = lo + (r() * (hi - lo + 1) | 0); if ((W && x < 3) || (E && x > 12)) h -= 2;
        const col = r() < 0.3 ? C[2] : r() < 0.55 ? C[0] : C[1], sw = f && (x + base) % 3 === 0 ? (T === 'dune' ? -1 : 1) : 0, lean = T === 'dune' ? 1 : 0;
        for (let k = 0; k < h; k++) { const yy = base - k, xx = x + sw * (k > h / 2 ? 1 : 0) + (lean && k > h * 0.6 ? 1 : 0); q.set(xx, yy, k === h - 1 && r() < 0.4 ? C[2] : col); }
        const top = base - h + 1, tx = x + sw + lean;
        if (S.head && r() < (T === 'reeds' ? 0.28 : 0.14)) { q.set(tx, top - 1, S.head); q.set(tx, top - 2, S.head); if (T === 'reeds') q.set(tx, top - 3, S.head); }
        if (T === 'ashgrass' && r() < 0.5) q.set(tx, top, '#2a2420');
        if (T === 'snowgrass' && r() < 0.4) q.set(tx, top, '#ffffff');
      }
      if (!part) for (let i = 0; i < 4; i++) q.set(r() * 16 | 0, 10 + (r() * 4 | 0), S.tbase);
    }
  }
}
// the tips of a patch poking up over its top edge
function waTips(S, v) {
  const q = new WaPix(16, 4), r = srand(61 + S.seed + v), C = S.tg;
  if (S.tall === 'spinifex') { for (const x of [2, 4, 6, 10, 12, 14]) if (r() < 0.7) q.rect(x, 2 + (r() * 2 | 0), 1, 2, C[2]); return q.canvas(); }
  if (S.tall === 'fern') { for (const x of [2, 3, 11, 12]) q.set(x, 3, C[0]); q.set(4, 2, C[2]); q.set(12, 2, C[2]); return q.canvas(); }
  for (let x = 0; x < 16; x++) { const h = r() * 4 | 0; if (!h) continue; q.rect(x, 4 - h, 1, h, r() < 0.4 ? C[2] : C[0]); if (S.head && h > 2 && r() < 0.3) q.set(x, 4 - h, S.head); }
  return q.canvas();
}

/* --- paths ---------------------------------------------------------------------------- */
// m: 1 N, 2 E, 4 S, 8 W ground beside it; 16 NE, 32 SE, 64 SW, 128 NW inner corners; o: 1 a north-south run, 2 east-west
function waPath(q, S, ch, v, m, o, f) {
  const sand = ch === 'n', kind = sand ? 'sand' : S.board && ch === '=' ? 'board' : S.path, P = sand ? WA_SAND : S.p, r = srand(97 + v * 31 + ch.charCodeAt(0) + S.seed);
  q.rect(0, 0, 16, 16, P[0]);
  if (kind === 'board') {
    // a timber boardwalk: planks laid across the way you walk, a beam and posts along open sides
    const across = o === 2 ? 0 : 1;
    for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) {
      const a = across ? j : i, b = across ? i : j, plank = a >> 2, edge = (a & 3) === 3;
      const c = edge ? '#5a4230' : ['#a8865c', '#9a7a52', '#b4926a'][(plank + (b > 7 ? 1 : 0) + v) % 3];
      q.set(i, j, c);
      if (!edge && (a & 3) === 0) q.mix(i, j, '#ffffff', 0.12);
    }
    for (let k = 0; k < 4; k++) { const a = k * 4 + 1; across ? (q.set(2, a, '#4a3a2a'), q.set(13, a, '#4a3a2a')) : (q.set(a, 2, '#4a3a2a'), q.set(a, 13, '#4a3a2a')); }
    const beam = (x, y, w, h) => { q.rect(x, y, w, h, '#6a4e34'); };
    if (m & 1) { beam(0, 0, 16, 2); q.rect(0, 0, 16, 1, '#8a6a48'); q.rect(2, 0, 2, 2, '#4a3624'); q.rect(12, 0, 2, 2, '#4a3624'); }
    if (m & 4) { beam(0, 14, 16, 2); q.rect(0, 15, 16, 1, '#3e2e20'); q.rect(2, 14, 2, 2, '#4a3624'); q.rect(12, 14, 2, 2, '#4a3624'); }
    if (m & 8) { beam(0, 0, 2, 16); q.rect(0, 0, 1, 16, '#8a6a48'); q.rect(0, 2, 2, 2, '#4a3624'); q.rect(0, 12, 2, 2, '#4a3624'); }
    if (m & 2) { beam(14, 0, 2, 16); q.rect(15, 0, 1, 16, '#3e2e20'); q.rect(14, 2, 2, 2, '#4a3624'); q.rect(14, 12, 2, 2, '#4a3624'); }
    return;
  }
  for (let i = 0; i < 2; i++) { const x = r() * 12 | 0, y = r() * 13 | 0; q.rect(x, y, 3, 1, shade(P[0], -0.045)); q.rect(x + 1, y + 1, 3, 1, shade(P[0], -0.045)); }
  for (let i = 0; i < 12; i++) q.set(r() * 16 | 0, r() * 16 | 0, r() < 0.55 ? P[1] : P[2]);
  switch (kind) {
    case 'dirt': case 'forest':
      if (v === 1) { q.rect(4, 9, 2, 2, P[1]); q.set(4, 9, P[2]); q.rect(11, 4, 2, 1, P[1]); }
      else if (v === 2) { q.rect(9, 11, 3, 2, shade(P[1], -0.1)); q.rect(9, 11, 2, 1, P[2]); }
      if (kind === 'forest') WA_FEAT.litter(q, r);
      if (kind === 'forest' && v === 3) WA_FEAT.root(q, r);
      break;
    case 'track': {
      // outback tracks: two wheel ruts and loose gravel
      if (o === 1 || o === 2) for (const a of [4, 11]) for (let b = 0; b < 16; b++) {
        if ((b + a + v) % 5 === 0) continue;
        o === 1 ? (q.set(a, b, shade(P[1], -0.08)), q.set(a + 1, b, P[2])) : (q.set(b, a, shade(P[1], -0.08)), q.set(b, a + 1, P[2]));
      }
      for (let i = 0; i < 5; i++) { const x = r() * 15 | 0, y = r() * 15 | 0; q.set(x, y, shade(P[1], -0.25)); q.set(x + 1, y, P[2]); }
      break;
    }
    case 'laterite': for (let i = 0; i < 6; i++) { const x = r() * 15 | 0, y = r() * 15 | 0; q.rect(x, y, 2, 1, '#6a3424'); q.set(x, y, '#9a5038'); } break;
    case 'loam': WA_FEAT.litter(q, r); if (v === 2 || v === 4) WA_FEAT.root(q, r); break;
    case 'mud': if (v === 1 || v === 3) WA_FEAT.puddle(q, r, S, f); for (let i = 0; i < 2; i++) { const x = 2 + (r() * 10 | 0), y = 2 + (r() * 10 | 0); q.rect(x, y, 2, 3, P[1]); q.set(x, y, shade(P[1], -0.2)); } break;
    case 'sand':
      for (let k = 0; k < 2; k++) { const y = 3 + k * 7 + (v & 1); for (let x = 0; x < 16; x++) if ((x + k * 3) % 6 < 4) q.set(x, y + Math.round(Math.sin(x * 0.5 + v)), P[1]); }
      if (v === 2) WA_FEAT.shell(q, r); if (v === 4) { q.rect(5, 6, 2, 3, P[1]); q.rect(9, 3, 2, 3, P[1]); }
      break;
    case 'gravel': for (let i = 0; i < 16; i++) { const x = r() * 16 | 0, y = r() * 16 | 0; q.set(x, y, ['#2e2a2a', '#8a8480', '#3e3836', '#6a2a22'][r() * 4 | 0]); } break;
    case 'snowtrack':
      // packed snow with boot prints along the way
      for (let k = 0; k < 3; k++) { const a = 3 + k * 5 + (v & 1), b = (k & 1) ? 4 : 9; o === 2 ? (q.rect(a, b, 2, 1, P[1]), q.set(a, b + 1, '#9aa6b4')) : (q.rect(b, a, 1, 2, P[1]), q.set(b + 1, a, '#9aa6b4')); }
      for (let i = 0; i < 4; i++) q.set(r() * 16 | 0, r() * 16 | 0, '#ffffff');
      break;
  }
  waFringe(q, S, m, v);
}
// the ground creeps over the edges of a path (or a salt pan), ragged, with a soft shadow line under it
function waFringe(q, S, m, v) {
  if (!m) return;
  const G = S.g, fr = srand(5 + v * 17 + S.seed);
  const P2 = (side, i, j, c) => { const [x, y] = [[i, j], [15 - j, i], [i, 15 - j], [j, i]][side]; c ? q.set(x, y, c) : q.dark(x, y, 0.12); };
  for (let side = 0; side < 4; side++) {
    if (!(m & (1 << side))) continue;
    for (let i = 0; i < 16; i++) {
      const h = 1 + (fr() * 2.6 | 0);
      for (let j = 0; j < h; j++) P2(side, i, j, j === h - 1 ? G[1] : G[0]);
      if (fr() < 0.5) P2(side, i, h, null);
      if (fr() < 0.12) P2(side, i, h + 1 + (fr() * 2 | 0), G[0]);
    }
  }
  for (const [bit, cx, cy] of [[16, 15, 0], [32, 15, 15], [64, 0, 15], [128, 0, 0]]) if (m & bit) {
    const sx = cx ? -1 : 1, sy = cy ? -1 : 1;
    q.set(cx, cy, G[0]); q.set(cx + sx, cy, G[0]); q.set(cx, cy + sy, G[0]); q.set(cx + sx, cy + sy, G[1]);
  }
}

/* --- water --------------------------------------------------------------------------- */
// m: 1 N, 2 E, 4 S, 8 W land; 16 NE, 32 SE, 64 SW, 128 NW inner corners; mat: the land colour on each side
function waWater(q, S, m, mat, v, f) {
  const Wt = S.Wt, r = srand(71 + v * 13 + S.seed), o = f * 4;
  q.rect(0, 0, 16, 16, Wt[0]);
  for (let i = 0; i < 6; i++) { const x = r() * 14 | 0, y = r() * 14 | 0; q.rect(x, y, 3, 1, Wt[1]); }
  for (const [x, y] of [[1, 4], [9, 12], [12, 2], [5, 8]]) { const xx = (x + o + v * 3) % 16; q.rect(xx, y, 3, 1, Wt[2]); q.rect((xx + 3) % 16, y - 1, 2, 1, Wt[2]); q.set((xx + 5) % 16, y, Wt[3]); }
  if (f === 1) q.set(6, 5, '#ffffff'); else if (f === 3) q.set(13, 11, '#ffffff');
  // lily pads on still water away from the banks, and ice floes up in the snow
  if (!m && v === 5 && (S.water === 'billabong' || S.water === 'swamp' || S.water === 'jungle' || S.water === 'fresh')) {
    for (const [x, y] of [[4, 5], [10, 10]]) { q.rect(x, y, 4, 3, '#4e9a46'); q.rect(x + 1, y - 1, 2, 1, '#4e9a46'); q.set(x + 2, y + 1, '#2e6a30'); q.set(x + 1, y, '#7ac05e'); }
    q.rect(5, 4, 2, 2, '#f8a8c8'); q.set(5, 4, '#ffffff');
  }
  if (S.water === 'snow' && (v === 2 || v === 6)) { q.rect(4, 6, 6, 3, '#e8f6fc'); q.rect(5, 5, 4, 1, '#ffffff'); q.rect(4, 9, 6, 1, '#9ac8e0'); }
  if (!m) return;
  const lipC = s => mat[s];
  // north bank: the land's lip, then its shadow on the water
  if (m & 1) for (let x = 0; x < 16; x++) { const h = 1 + ((x * 5 + v) % 7 === 0 ? 1 : 0); q.rect(x, 0, 1, h, lipC(0)); q.set(x, h, shade(lipC(0), -0.3)); q.set(x, h + 1, Wt[4]); q.mix(x, h + 2, Wt[4], 0.5); }
  if (m & 4) for (let x = 0; x < 16; x++) { q.set(x, 13, Wt[5]); q.set(x, 14, shade(lipC(2), -0.25)); q.set(x, 15, lipC(2)); }
  if (m & 8) for (let y = 0; y < 16; y++) { q.set(0, y, lipC(3)); q.set(1, y, shade(lipC(3), -0.25)); if (y > 1 && y < 14) q.set(2, y, Wt[5]); }
  if (m & 2) for (let y = 0; y < 16; y++) { q.set(15, y, lipC(1)); q.set(14, y, shade(lipC(1), -0.25)); if (y > 1 && y < 14) q.set(13, y, Wt[5]); }
  // rounded corners where two banks meet
  for (const [a, b, cx, cy, s] of [[1, 8, 0, 0, 0], [1, 2, 15, 0, 0], [4, 8, 0, 15, 2], [4, 2, 15, 15, 2]]) {
    if (!(m & a) || !(m & b)) continue;
    const sx = cx ? -1 : 1, sy = cy ? -1 : 1, c = lipC(s);
    for (const [i, j] of [[0, 0], [1, 0], [0, 1], [2, 0], [0, 2], [1, 1], [3, 0], [0, 3]]) q.set(cx + sx * i, cy + sy * j, c);
    q.set(cx + sx * 2, cy + sy * 1, shade(c, -0.25)); q.set(cx + sx * 1, cy + sy * 2, shade(c, -0.25));
  }
  for (const [bit, cx, cy, s] of [[16, 15, 0, 0], [32, 15, 15, 2], [64, 0, 15, 2], [128, 0, 0, 0]]) if (m & bit) {
    const sx = cx ? -1 : 1, sy = cy ? -1 : 1, c = lipC(s);
    q.set(cx, cy, c); q.set(cx + sx, cy, c); q.set(cx, cy + sy, c); q.set(cx + sx, cy + sy, shade(c, -0.25));
  }
  // foam that comes and goes along a sea shore; roots arching into a swamp
  if (S.water === 'sea' || S.water === 'tropic') for (let i = 0; i < 4; i++) {
    const k = (i * 5 + f * 3 + v) % 16;
    if (m & 1) q.set(k, 3, '#ffffff'); if (m & 4) q.set(k, 12, '#ffffff'); if (m & 8) q.set(3, k, '#ffffff'); if (m & 2) q.set(12, k, '#ffffff');
  }
  if (S.water === 'swamp' && (m & 5)) for (let x = 2 + (v % 3); x < 14; x += 5) {
    const y0 = m & 1 ? 1 : 14, d = m & 1 ? 1 : -1;
    for (let k = 0; k < 4; k++) q.set(x + k, y0 + d * [0, 2, 2, 0][k], '#6a5440'); q.set(x + 1, y0 + d * 3, '#4a3a2c');
  }
}

/* --- lava --------------------------------------------------------------------------- */
// molten rock: glowing currents sliding along under a few drifting plates of crust, a cooled black rim at its banks
function waLava(q, S, m, ox, oy, f) {
  const v = (ox + oy * 3) & 3;
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const wx = ox * 16 + x, wy = oy * 16 + y;
    const n = waNoise(wx + f * 4, wy, 8, 51) * 0.65 + waNoise(wx + f * 8, wy, 16, 52) * 0.35;
    q.set(x, y, n > 0.68 ? '#fff0a0' : n > 0.56 ? '#f8c040' : n > 0.38 ? '#f08a2a' : n > 0.24 ? '#d8541e' : '#a8361a');
  }
  const r = srand(61 + v * 7);
  for (let i = 0; i < 2; i++) {
    const x = ((r() * 12 | 0) + f * 2) % 16, y = 2 + (r() * 11 | 0);
    q.rect(x, y, 4, 2, '#4a2a20'); q.rect(x + 1, y - 1, 2, 1, '#4a2a20'); q.set(x, y, '#6a3a28'); q.rect(x, y + 2, 4, 1, '#c8401a');
  }
  const crust = (x, y, d) => { q.set(x, y, '#2a1a16'); q.set(x + d[0], y + d[1], '#4a2a20'); q.set(x + 2 * d[0], y + 2 * d[1], '#c84a1e'); };
  for (let i = 0; i < 16; i++) {
    if (m & 1) crust(i, 0, [0, 1]); if (m & 4) crust(i, 15, [0, -1]);
    if (m & 8) crust(0, i, [1, 0]); if (m & 2) crust(15, i, [-1, 0]);
  }
}

/* --- cliffs and rock --------------------------------------------------------------------- */
/* a rock mass seen from above and to the south, so it stands up off the ground: a lumpy top lit from the
   north-west, with a bright rim; where the ground drops away to the south, a tall face in strata (or basalt
   columns, or granite blocks) darkening to its foot, and a shadow thrown on the ground below. open: 1 N, 2 E,
   4 S, 8 W are not rock; 16 NE, 128 NW inner corners; 256/512 the face ends at the west/east. The edges and
   strata follow the world position, so a long cliff runs on unbroken from tile to tile. */
// the nearest lump of rock to a point (a jittered grid, repeating every 128px): distance, gap to the next, offset, id
function waLump(wx, wy, cell, seed) {
  const n = 128 / cell, gx = Math.floor(wx / cell), gy = Math.floor(wy / cell);
  let d1 = 1e9, d2 = 1e9, ox = 0, oy = 0, id = 0;
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
    const cx = gx + i, cy = gy + j, hh = waHash(((cx % n) + n) % n, ((cy % n) + n) % n, seed);
    const px = cx * cell + cell * (0.2 + 0.6 * (hh & 255) / 255), py = cy * cell + cell * (0.2 + 0.6 * ((hh >>> 8) & 255) / 255);
    const dx = wx + 0.5 - px, dy = (wy + 0.5 - py) * 1.25, d = Math.hypot(dx, dy);
    if (d < d1) { d2 = d1; d1 = d; ox = dx; oy = dy; id = hh; } else if (d < d2) d2 = d;
  }
  return [d1, d2 - d1, ox, oy, id];
}
function waTopPx(K, wx, wy) {
  const T = K.top;
  // a built wall's top is a plain cap, a little worn
  if (K.built && K.kind === 'ashlar') {
    // the ruin's wall-tops: big sandstone blocks, worn and chipped, moss in the joints
    const row = Math.floor(wy / 6), off = (row & 1) * 5, bx = Math.floor((wx + off) / 10), lx = wx + off - bx * 10, ly = wy - row * 6, hb = waHash(bx & 15, row & 31, 13);
    if (lx === 0 || ly === 5) return hb % 3 === 0 ? K.veg[1] : T[4];
    if (ly === 0 || lx === 1) return T[3];
    if (lx === 9 || ly === 4) return T[1];
    return waHash(wx & 127, wy & 127, 14) % 11 === 0 ? T[1] : [T[0], T[2], T[0]][hb % 3];
  }
  if (K.built) return waHash(wx & 127, wy & 127, 12) % 13 === 0 ? T[1] : T[0];
  // weathered rock: a height field from layered noise, shaded by its slope as if lit from the north-west
  const hgt = (x, y) => waNoise(x, y, 32, 21) * 0.45 + waNoise(x, y, 16, 22) * 0.3 + waNoise(x, y, 8, 23) * 0.17 + waNoise(x, y, 4, 24) * 0.08;
  const l = (hgt(wx - 1, wy - 1) - hgt(wx + 1, wy + 1)) * 15 + (waNoise(wx, wy, 32, 25) - 0.5) * 0.7, hs = waHash(wx, wy, 8);
  if (K.snow && K.icy) return l > -0.3 ? (l > 0.5 ? '#ffffff' : '#e6f2fa') : l > -0.8 ? '#cfe2f0' : T[2];
  if (K.snow) return l > -0.1 ? (l > 0.45 || hs % 5 === 0 ? '#ffffff' : '#eef4f8') : l > -0.45 ? T[0] : l > -0.8 ? T[1] : T[4];
  if (l < -0.95) return T[4];
  if (hs % 29 === 0) return T[1]; if (hs % 31 === 0) return T[3];
  if (K.kind === 'cols' && hs % 7 === 0 && l > 0) return T[2];
  return l > 0.6 ? T[3] : l > 0.18 ? T[2] : l < -0.45 ? T[1] : T[0];
}
function waRock(q, S, tx, ty, open, feat) {
  const K = S.K, N = open & 1, E = open & 2, So = open & 4, Wo = open & 8, wx0 = (tx & 7) * 16, wy0 = (ty & 7) * 16;
  if (open & 15) { if (S.floor) waFloor(q, S.floor, tx, ty); else waGround(q, S, 1, 0); }
  const iN = [], iS = [], iW = [], iE = [], ft = [];
  for (let i = 0; i < 16; i++) {
    // a wall one tile thick is a craggy ridge: its skyline rises and falls
    if (K.built) { iN[i] = 0; iS[i] = 0; iW[i] = 0; iE[i] = 0; ft[i] = So ? (N ? 5 : 4) : 99; continue; }
    if (N && So) iN[i] = clamp(Math.round(3 + (Math.sin((wx0 + i) * Math.PI / 16 + 1) * 0.6 + Math.sin((wx0 + i) * Math.PI / 8 + 2) * 0.4) * 3.2), 0, 6);
    else iN[i] = N ? clamp(Math.round(1.6 + waWob(wx0 + i, 1) * 1.6) + (waHash(wx0 + i >> 1, 0, 41) % 3 === 0 ? 1 : 0), 0, 4) : 0; iS[i] = So ? Math.min(1, waIns(wx0 + i, 3)) : 0;
    iW[i] = Wo ? waIns(wy0 + i, 5) : 0; iE[i] = E ? waIns(wy0 + i, 7) : 0;
    ft[i] = So ? Math.max(iN[i] + 3, 15 - iS[i] - (11 + Math.round(waWob(wx0 + i, 9) * 1.3))) : 99;
  }
  const rock = (x, y) => {
    if (x < 0 || y < 0 || x > 15 || y > 15) return false;
    if (y < iN[x] || y > 15 - iS[x] || x < iW[y] || x > 15 - iE[y]) return false;
    if (K.built) return true;
    if (N && Wo && (x - iW[y]) + (y - iN[x]) < 2) return false;
    if (N && E && (15 - iE[y] - x) + (y - iN[x]) < 2) return false;
    if (So && Wo && (x - iW[y]) + (15 - iS[x] - y) < 2) return false;
    if (So && E && (15 - iE[y] - x) + (15 - iS[x] - y) < 2) return false;
    return true;
  };
  // across an open side the neighbour is ground; across a closed one it's more rock
  const rk = (x, y) => {
    if (x < 0) return !Wo; if (x > 15) return !E; if (y < 0) return !N; if (y > 15) return !So;
    return rock(x, y);
  };
  const T = K.top;
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    if (!rock(x, y)) continue;
    const wx = wx0 + x, wy = wy0 + y;
    let c;
    if (y >= ft[x]) {
      const fy = y - ft[x], fh = 15 - iS[x] - ft[x];
      c = waFacePx(K, wx, fy, fh);
      if ((open & 256) && x < 3) c = shade(c, -0.1 * (3 - x));
      if ((open & 512) && x > 12) c = shade(c, -0.12 * (x - 12));
    } else {
      c = waTopPx(K, wx, wy);
      if (y === ft[x] - 1) c = K.snow ? '#ffffff' : T[3];
      else if (y === ft[x] - 2 && c !== T[4]) c = K.snow ? '#eef4f8' : T[2];
    }
    q.set(x, y, c);
  }
  // an outline against the ground; a lit rim along the north and west edges of the top, a shaded east side
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    if (!rock(x, y)) continue;
    if (!rk(x - 1, y) || !rk(x + 1, y) || !rk(x, y - 1) || !rk(x, y + 1)) { q.set(x, y, K.out); continue; }
    const F = K.face;
    if (y < ft[x]) {
      // the sides of the mass show as a narrow wall: sunlit on the west, in shade on the east, under a bright rim
      const dE = E ? 15 - iE[y] - x : 9, dW = Wo ? x - iW[y] : 9;
      // pixel-first: discrete edge colors, crisp transitions
      if (dE <= 1) q.set(x, y, F[1]);  // shadow edge
      else if (dE === 2) q.set(x, y, F[0]);  // edge face
      else if (dE === 3) q.set(x, y, K.snow ? '#ffffff' : T[2]);
      else if (dW === 1) q.set(x, y, T[3]);  // lit edge
      else if (dW === 2) q.set(x, y, K.snow ? '#ffffff' : T[3]);
      else if (!rk(x, y - 2)) q.set(x, y, K.snow ? '#ffffff' : T[3]);
    } else if (!rk(x + 2, y)) q.set(x, y, F[1]);  // shadow on overhang
  }
  if (open & 128) { q.set(0, 0, K.out); q.set(1, 0, T[3]); q.set(0, 1, T[3]); }
  if (open & 16) { q.set(15, 0, K.out); q.set(14, 0, T[3]); q.set(15, 1, T[1]); }
  // the foot of the face sits in its own shadow
  if (So) for (let x = 0; x < 16; x++) for (let y = 16 - iS[x]; y < 16; y++) q.dark(x, y, 0.45);
  if (feat && !(open & 15) && K.veg) waRockFeat(q, S, feat, ft);
}
// one pixel of a cliff face, fy rows down from its lip, fh rows tall
function waFacePx(K, wx, fy, fh) {
  const F = K.face, hc = waHash(wx, 0, 77);
  let c;
  if (K.kind === 'cols') {
    // basalt columns: vertical joints, each column lit on its left, the odd cross-fracture
    const col = Math.floor(wx / 4), lx = wx - col * 4, ch = waHash(col, 1, 3);
    c = lx === 0 ? F[3] : [F[0], F[1], F[2], F[0]][ch & 3];
    if (lx === 1) c = shade(c, 0.28); else if (lx === 3) c = shade(c, -0.18);
    if (fy === 3 + (ch >>> 4) % 6 || fy === 9 + (ch >>> 9) % 3) c = F[3];
  } else if (K.kind === 'corrugated') {
    // corrugated metal: vertical ribs with rust streaks
    // pixel-first: crisp vertical ribs, discrete rust coloring
    const rib_width = 4, rib_x = wx % rib_width;
    const rib_dark = rib_x === 0, rib_light = rib_x === 2;
    let c_base = rib_dark ? F[1] : rib_light ? F[2] : F[0];
    // rust streaks: vertical lines at regular intervals
    if (waHash(wx, 0, 50) % 7 === 0) c_base = F[3];
    // deeper corrosion on face
    if (fy > fh - 5) c_base = F[1];
    return c_base;
  } else if (K.kind === 'brick' || K.kind === 'slab' || K.kind === 'ashlar') {
    // built walls: bricks in stretcher bond, concrete slabs, or big weathered sandstone blocks with moss on their tops
    const bh = K.kind === 'brick' ? 3 : K.kind === 'slab' ? 8 : 5, bw = K.kind === 'brick' ? 6 : K.kind === 'slab' ? 16 : 9;
    const row = Math.floor(fy / bh), ry = fy - row * bh, off = (row & 1) * (bw >> 1), bx = Math.floor((wx + off) / bw), lx = wx + off - bx * bw, hb = waHash(bx, row, 3);
    c = F[hb % 3];
    if (ry === bh - 1 || lx === 0) c = K.kind === 'ashlar' ? F[3] : shade(F[3], 0.25);
    else if (ry === 0) c = shade(c, 0.12);
    else if (lx === 1) c = shade(c, 0.06);
    if (K.kind === 'ashlar') {
      // ashlar: big weathered sandstone blocks with moss and decay
      // pixel-first: discrete edge colors, prominent moss
      if ((lx === 1 || lx === bw - 1) && (ry === 0 || ry === bh - 2) && hb % 3 === 0) c = F[3];
      // moss on top edges and cracks
      if (ry === 0 && hb % 3 === 1) c = K.veg[(lx + row) & 1];  // top moss
      // vertical cracks and weathering
      if (hc % 7 === 0 && ry > 1 && ry < bh - 1) c = F[3];
      // mortar decay
      if (lx === bw - 1 && ry > bh - 2) c = shade(F[3], 0.15);  // crumbling mortar
    }
    if (K.kind === 'slab' && (lx === 8 && ry > 2 && ry < 6 && hb % 3 === 0)) c = shade(c, -0.15);
  } else if (K.kind === 'blocks') {
    // granite: big rounded blocks split by joints, with icicles under a snowy lip
    const rows = [5, 4, 5], yy = fy + Math.round(waWob(wx, 4) * 0.6);
    let k = 0, top = 0; while (k < 8 && top + rows[k % 3] <= yy) { top += rows[k % 3]; k++; }
    const rh = rows[k % 3], ry = yy - top, bw = 5 + (waHash(k, 7, 1) % 4), off = waHash(k, 9, 2) % bw;
    const bx = Math.floor((wx + off) / bw), lx = wx + off - bx * bw, hb = waHash(bx, k, 3);
    c = F[hb % 3];
    if (ry === 0 || lx === 1) c = shade(c, 0.14); else if (ry === rh - 1 || lx === bw - 1) c = shade(c, -0.18);
    if (lx === 0 || ((lx === bw - 1 || lx === 1) && (ry === 0 || ry === rh - 1))) c = F[3];
    if (fy < 3 && hc % 5 === 0 && fy < 1 + (hc >>> 7) % 3) c = fy ? '#d8eef8' : '#ffffff';
  } else {
    // layered rock: bands with discrete colors, cracks running down
    // pixel-first: use band colors directly, discrete shading
    const yy = fy + waWob(wx, 4) * 1.4;
    const band = Math.floor((yy + 9) / 3), seq = K.kind === 'breakaway' ? [F[4], F[0], F[1], F[0], F[2], F[1], F[2], F[3]] : [F[0], F[1], F[0], F[2], F[1], F[0]];
    c = K.kind === 'breakaway' ? seq[Math.min(7, Math.max(0, Math.floor(yy / 2)))] : seq[band % seq.length];
    // relief: discrete shading based on ledge position
    const lh = waHash(wx, Math.floor(yy), 34) & 1;
    if (lh && fy === Math.round(yy)) c = F[2];  // lit ledge top
    else if (fy === Math.round(yy) + 1) c = F[3];  // shadow just under ledge
    // cracks: dark lines
    const ck = waHash(wx, fy, 78);
    if (ck % 7 === 0 && fy > 0 && fy < fh - 1) c = F[3];
    // moss and veg
    if (K.veg && K.kind !== 'breakaway' && ck % 11 === 2 && fy === 1 + (ck >>> 5) % 4) c = K.veg[0];
  }
  // the lip throws a shadow on the face just under it, and the face darkens towards its foot
  // pixel-first: discrete shadow bands instead of smooth gradient
  if (fy === 0) c = F[3];  // immediate shadow under lip
  else if (fy < 3) c = c;  // keep upper colors
  else if (fy < fh - 2) c = c;  // keep middle
  else c = F[1];  // darker at bottom
  return c;
}
// small things on a cliff top: a spinifex hummock, rubble, a rock hole, moss, a crack
function waRockFeat(q, S, feat, ft) {
  const K = S.K, V = K.veg, r = srand(feat * 37 + S.seed), x = 3 + (r() * 7 | 0), y = 3 + (r() * 5 | 0);
  switch (feat % 5) {
    case 0: q.rect(x, y + 1, 6, 3, V[1]); q.rect(x + 1, y, 4, 1, V[0]); for (const [a, b] of [[0, 0], [1, -1], [3, -2], [5, -1], [6, 1], [-1, 2], [2, -1], [4, -1]]) q.set(x + a, y + b, V[2]); q.rect(x, y + 4, 6, 1, K.top[1]); break;
    case 1: for (let i = 0; i < 4; i++) { const a = x + (r() * 6 | 0), b = y + (r() * 5 | 0); q.rect(a, b, 2, 2, K.top[2]); q.set(a, b, K.top[3]); q.rect(a, b + 2, 2, 1, K.out); } break;
    case 2: if (K.snow) { q.rect(x, y, 5, 2, '#c4d2de'); q.rect(x + 1, y + 2, 3, 1, '#dce6ee'); } else { q.rect(x, y + 1, 5, 3, K.out); q.rect(x + 1, y, 3, 1, K.out); q.rect(x + 1, y + 1, 3, 2, shade(K.top[1], -0.35)); q.set(x + 2, y + 2, '#8ab8c8'); q.rect(x, y + 4, 5, 1, K.top[3]); } break;
    case 3: { let a = x - 2, b = y + 2; for (let i = 0; i < 9; i++) { q.set(a, b, K.out); q.set(a, b + 1, K.top[3]); a++; if (r() < 0.4) b += r() < 0.5 ? 1 : -1; } break; }
    default: q.rect(x, y + 2, 4, 2, V[1]); q.rect(x + 1, y + 1, 2, 1, V[0]); q.set(x + 1, y + 1, V[2]); q.rect(x + 5, y + 4, 2, 1, V[0]);
  }
}
// a ledge: ground on top, a short earth bank with a lip of grass, tufts hanging over it
function waLedge(q, S, v, l, rr) {
  waGround(q, S, v & 7, 0);
  const G = S.g, F = S.reg === 'snow' ? ['#dce6ee', '#c4d2de', '#eef4f8', '#9aaabb'] : S.reg === 'coast' ? ['#d8c08a', '#c4a874', '#e8d4a4', '#9a8458'] : [shade(S.K.face[0], -0.08), S.K.face[1], S.K.face[2], S.K.face[3]];
  for (let x = 0; x < 16; x++) {
    if ((!l && x < 1) || (!rr && x > 14)) continue;
    const top = 8 + ((x * 3 + v) % 5 === 0 ? 1 : 0);
    q.set(x, top - 1, G[2]); q.set(x, top, G[1]);
    for (let y = top + 1; y < 14; y++) q.set(x, y, [F[0], F[1], F[0], F[2]][(y + (x >> 2)) % 4]);
    q.set(x, 14, F[3]); q.dark(x, 15, 0.3);
  }
  for (const x of [2, 7, 12]) { q.rect(x, 7, 1, 3, G[1]); q.rect(x + 1, 8, 1, 2, G[2]); }
  if (!l) { q.rect(0, 9, 1, 5, G[0]); q.set(1, 14, G[0]); }
  if (!rr) { q.rect(15, 9, 1, 5, G[0]); q.set(14, 14, G[0]); }
}
// flower beds in the flowers of the region, nodding in the breeze
function waFlowerBed(q, S, v, f) {
  waGround(q, S, v & 7, 0);
  const r = srand(301 + v * 7 + S.seed), set = S.flowers;
  for (let i = 0; i < 5; i++) {
    const [shape, c1, c2] = set[(i + v) % set.length], x = 2 + (r() * 12 | 0), y = 3 + (r() * 10 | 0), s = f && (x + y) % 2 ? 1 : 0;
    q.rect(x, y + 2, 1, 2, S.g[1]); q.set(x + 1, y + 3, S.g[2]);
    switch (shape) {
      case 'pea': q.rect(x - 1 + s, y, 2, 1, c1); q.rect(x - 1 + s, y + 1, 1, 1, c1); q.set(x + s, y + 1, c2); q.rect(x + 2 + s, y - 1, 2, 1, c1); q.set(x + 3 + s, y, c2); q.set(x + 2 + s, y, c1); break;
      case 'paw': q.rect(x + s, y - 2, 1, 4, '#5a8a3a'); q.set(x - 1 + s, y - 3, c1); q.set(x + 1 + s, y - 3, c1); q.set(x + s, y - 3, c1); q.set(x - 1 + s, y - 2, shade(c1, -0.2)); break;
      case 'ball': q.rect(x + s, y - 1, 1, 3, '#7a9a5a'); q.rect(x - 1 + s, y - 3, 3, 2, c1); q.set(x - 1 + s, y - 3, shade(c1, 0.4)); q.set(x + 1 + s, y - 2, c2); break;
      case 'bell': q.rect(x - 1 + s, y, 3, 2, c1); q.set(x + s, y + 2, c2); q.set(x - 1 + s, y, shade(c1, 0.3)); break;
      case 'star': q.set(x - 1 + s, y, c1); q.set(x + 1 + s, y, c1); q.set(x + s, y - 1, c1); q.set(x - 1 + s, y + 1, c1); q.set(x + 1 + s, y + 1, c1); q.set(x + s, y, c2); break;
      default: q.rect(x - 1 + s, y, 3, 1, c1); q.rect(x + s, y - 1, 1, 3, c1); q.set(x + s, y, c2);
    }
  }
}
// '}' ground after a burn and '1' salt crust: a few variants so a whole field of it doesn't tile
function waBurnt(q, S, v) {
  const r = srand(401 + v * 11 + S.seed);
  q.rect(0, 0, 16, 16, '#4c4238');
  for (let i = 0; i < 8; i++) { const x = r() * 14 | 0, y = r() * 15 | 0; q.rect(x, y, 2 + (r() * 3 | 0), 1, r() < 0.5 ? '#3a322c' : '#5c5248'); }
  for (let i = 0; i < 6; i++) q.set(r() * 16 | 0, r() * 16 | 0, '#9a948a');
  if (v & 1) { const x = 2 + (r() * 8 | 0), y = 3 + (r() * 10 | 0); q.rect(x, y, 6, 1, '#1e1a16'); q.set(x + 4, y - 1, '#1e1a16'); q.set(x + 1, y + 1, '#2a2420'); }
  for (let i = 0; i < 2 + (v % 3) * 2; i++) { const x = 1 + (r() * 14 | 0), y = 2 + (r() * 13 | 0); q.set(x, y, '#5aa042'); q.set(x, y - 1, '#9ad070'); if (r() < 0.5) q.set(x + 1, y - 1, '#5aa042'); }
  if (v === 6) { q.rect(6, 6, 4, 2, '#8a8a82'); q.rect(6, 5, 3, 1, '#a8a8a0'); }
}
function waSalt(q, S, v) {
  const r = srand(501 + v * 13 + S.seed);
  q.rect(0, 0, 16, 16, '#ece6d6');
  // the crust cracks into plates; the cracks are pinker where the mud shows through
  let x = r() * 4 | 0, y = 3 + (r() * 4 | 0);
  for (let i = 0; i < 18; i++) { q.set(x, y, '#c8bfa8'); x++; if (r() < 0.35) y += r() < 0.5 ? 1 : -1; if (x > 15) break; }
  x = 5 + (r() * 6 | 0); y = 0;
  for (let i = 0; i < 18; i++) { q.set(x, y, '#d4c4b0'); y++; if (r() < 0.35) x += r() < 0.5 ? 1 : -1; if (y > 15) break; }
  for (let i = 0; i < 5; i++) q.set(r() * 16 | 0, r() * 16 | 0, r() < 0.5 ? '#ffffff' : '#e6d4c8');
  if (v === 3) q.rect(9, 10, 3, 2, '#e8c8c0');
}

/* --- trees and scenery -------------------------------------------------------------- */
// a gum (and its relatives): a trunk that forks, branches out to separate clumps of leaves with light on top
function waEuc(o, v) {
  const r = srand((o.seed || 1) * 31 + v * 101), W = o.w || 26, H = o.h || 32, p = new Painter(W, 1, H);
  const cx = W / 2, foot = H - 3, tw = o.tw || 3, fork = o.fork || H - 11, lean = (r() - 0.5) * (o.lean ?? 2.4), T = o.trunk, C = o.canopy;
  p.e(cx, foot, tw * 0.9 + 0.6, 1.3, T[1]);
  p.p([cx - tw / 2 - 0.4, foot + 0.5, cx + tw / 2 + 0.4, foot + 0.5, cx + lean + tw * 0.32, fork, cx + lean - tw * 0.32, fork], T[0]);
  p.p([cx + 0.3, foot + 0.5, cx + tw / 2 + 0.4, foot + 0.5, cx + lean + tw * 0.32, fork, cx + lean + 0.1, fork], T[1]);
  if (o.lower) p.p([cx - tw / 2 - 0.4, foot + 0.5, cx + tw / 2 + 0.4, foot + 0.5, cx + lean * 0.5 + tw * 0.45, foot - (foot - fork) * 0.5, cx + lean * 0.5 - tw * 0.45, foot - (foot - fork) * 0.5], o.lower);
  if (o.patch) for (let i = 0; i < 4; i++) { const t = r(); p.r(cx + lean * t - 1 + (r() * 2 | 0), foot - (foot - fork) * t - 1, 1, 2, o.patch[i % o.patch.length]); }
  // the crown: clumps of leaves set round a centre above the fork (wider apart on open-crowned trees)
  const n = o.lobes || 4, lobes = [], R0 = o.reach || 7, lr = o.lr || 4.4, ccx = cx + lean, ccy = fork - R0 * 0.72 - (o.lift ?? 1);
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (i + 0.5) / n * Math.PI * 2 + (r() - 0.5) * 0.5, d = R0 * (o.open ? 0.75 : 0.55) * (0.8 + r() * 0.4);
    lobes.push([ccx + Math.cos(a) * d * 1.2, ccy + Math.sin(a) * d * 0.85, lr * (0.8 + r() * 0.4), lr * (0.8 + r() * 0.22)]);
  }
  if (o.top || !o.open) lobes.push([ccx + (r() - 0.5) * 2, ccy - R0 * 0.35, lr * 0.95, lr * 0.85]);
  for (const [x, y] of lobes) p.ln([cx + lean, fork + 1, (cx + lean + x) / 2, (fork + y) / 2 + 1.2, x, y + 1], o.bw || 1.1, T[o.dark ? 1 : 0]);
  if (C) {
    if (!o.open) { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const [x, y, rx, ry] of lobes) { a = Math.min(a, x - rx); b = Math.max(b, x + rx); c = Math.min(c, y - ry); d = Math.max(d, y + ry); } p.e((a + b) / 2, (c + d) / 2 + 0.5, (b - a) / 2 - 1, (d - c) / 2 - 0.5, C[0]); }
    for (const [x, y, rx, ry] of lobes) p.e(x, y + 0.6, rx, ry, C[0]);
    for (const [x, y, rx, ry] of lobes) p.e(x - rx * 0.12, y - ry * 0.18, rx * 0.8, ry * 0.72, C[1]);
    for (const [x, y, rx, ry] of lobes) p.e(x - rx * 0.36, y - ry * 0.44, rx * 0.38, ry * 0.3, C[2]);
    for (let i = 0; i < 9; i++) { const [x, y, rx, ry] = lobes[i % lobes.length]; p.r(x + (r() - 0.5) * rx * 1.4, y + (r() - 0.5) * ry * 1.2, 1, 1, i & 1 ? C[2] : C[0]); }
    if (o.blossom) for (let i = 0; i < 14; i++) { const [x, y, rx, ry] = lobes[i % lobes.length]; if (o.blossom[i % o.blossom.length]) p.r(x + (r() - 0.5) * rx * 1.5, y + (r() - 0.7) * ry * 1.3, 1, 1, o.blossom[i % o.blossom.length]); }
    if (o.cones) for (let i = 0; i < 4; i++) { const [x, y, rx] = lobes[i % lobes.length]; const xx = x + (r() - 0.5) * rx; p.r(xx, y - 2, 2, 3, o.cones[i & 1]); p.r(xx, y - 2, 1, 3, shade(o.cones[i & 1], 0.3)); }
    // snow lies only on the upper clumps, in caps along their tops
    if (o.snow) for (const [x, y, rx, ry] of lobes) if (y < ccy + 0.5) { p.e(x - rx * 0.1, y - ry * 0.62, rx * 0.62, ry * 0.26, '#f4f8fc'); p.r(x - rx * 0.4, y - ry * 0.8, 2, 1, '#ffffff'); }
  }
  if (o.shoots) for (let i = 0; i < 9; i++) {
    const t = r(), [x, y] = i < 4 ? [cx + lean * t + (r() < 0.5 ? -2 : 1.5), foot - (foot - fork) * t] : (() => { const L = lobes[i % lobes.length]; return [L[0] + (r() - 0.5) * 3, L[1] + r() * 2]; })();
    p.ci(x, y, 1.1, o.shoots[0]); p.r(x - 0.5, y - 0.8, 1, 1, o.shoots[1]);
  }
  return { c: p.done(true), ax: Math.round(cx), ay: foot, sw: o.sw || 12 };
}
// palms, pandanus and tree ferns: a crown of fronds on a stem
function waFrondTree(o, v) {
  const r = srand((o.seed || 2) * 41 + v * 73), W = o.w || 26, H = o.h || 34, p = new Painter(W, 1, H), T = o.trunk, C = o.leaf;
  const cx = W / 2, foot = H - 3, th = o.th || 20, bend = (v - 1) * (o.bend ?? 2.5) + (r() - 0.5);
  const hx = cx + bend, hy = foot - th;
  if (o.stilts) for (const dx of [-3, -1.2, 1.2, 3]) p.ln([cx + bend * 0.15, foot - 5, cx + dx, foot], 0.9, T[1]);
  const pts = []; for (let i = 0; i <= 8; i++) { const t = i / 8; pts.push(cx + bend * t * t, foot - th * t); }
  p.ln(pts, o.tw || 2.2, T[0]);
  for (let i = 1; i < 8; i++) { const t = i / 8; p.r(cx + bend * t * t - 0.5, foot - th * t, 1, 1, i & 1 ? T[1] : T[2]); }
  const n = o.n || 8;
  for (let k = 0; k < n; k++) {
    const a = -Math.PI * (o.up ? 0.1 + 0.8 * k / (n - 1) : -0.08 + 1.16 * k / (n - 1)) + (r() - 0.5) * 0.2, L = (o.len || 9) * (0.8 + r() * 0.35), droop = o.droop ?? 5;
    const fp = []; for (let i = 0; i <= 6; i++) { const t = i / 6; fp.push(hx + Math.cos(a) * L * t, hy + Math.sin(a) * L * t * 0.75 + droop * t * t); }
    p.ln(fp, o.fw || 1.6, C[0]);
    if (o.leaflets) for (let i = 2; i < 12; i += 2) p.ln([fp[i], fp[i + 1], fp[i] + Math.cos(a + 1.4) * 1.6, fp[i + 1] + 2], 0.8, C[1]);
    p.ln(fp.slice(0, 8), 0.8, C[2]);
  }
  if (o.nuts) for (const [dx, dy] of [[-1, 1], [1, 1.5], [0, 2]]) p.ci(hx + dx, hy + dy, 1, o.nuts);
  if (o.fruit) p.e(hx + 1, hy + 2.5, 1.6, 2, o.fruit);
  if (o.second) {
    const h2x = cx - bend * 0.5 - 3, h2y = hy + 5;
    p.ln([cx + bend * 0.3, foot - th * 0.6, h2x, h2y], 1.4, T[0]);
    for (let k = 0; k < 5; k++) { const a = -Math.PI * (0.15 + 0.7 * k / 4); p.ln([h2x, h2y, h2x + Math.cos(a) * 7, h2y + Math.sin(a) * 6 + 2], 1.3, k & 1 ? C[0] : C[1]); }
  }
  return { c: p.done(true), ax: Math.round(cx), ay: foot, sw: o.sw || 8 };
}
// desert oak: a weeping column of grey-green needles; norfolk pine: tiers
function waDroop(o, v) {
  // a dark, furrowed trunk, then a loose crown of drooping needles, strands hanging below it with gaps between
  const r = srand(53 + v * 17), W = 26, H = 32, p = new Painter(W, 1, H), T = o.trunk, C = o.leaf, cx = 13, foot = H - 3;
  p.r(cx - 1, foot - 11, 3, 12, T[0]); p.r(cx + 1, foot - 11, 1, 12, T[1]); p.e(cx, foot, 2.4, 1, T[1]);
  p.ln([cx, foot - 9, cx - 4, foot - 14], 1, T[0]); p.ln([cx + 1, foot - 10, cx + 5, foot - 15], 1, T[0]);
  const L = [[cx - 5, 10 + v, 5, 4], [cx + 5, 9, 5, 4.2], [cx, 6 + (v & 1), 6, 4.5], [cx + (v - 1) * 2, 12, 6.5, 3.5]];
  for (const [x, y, rx, ry] of L) p.e(x, y, rx, ry, C[0]);
  for (const [x, y, rx, ry] of L) for (let k = -rx + 1; k < rx; k += 1.5) {
    const top = y - Math.sqrt(Math.max(0, 1 - (k * k) / (rx * rx))) * ry + 1, len = ry * 2 + 1 + r() * 3;
    p.ln([x + k, top, x + k + 0.3, top + len], 0.9, ((k * 2 | 0) + v) % 3 ? C[1] : C[0]);
    if (k < 0 && r() < 0.6) p.ln([x + k, top, x + k, top + 2 + r() * 2], 0.8, C[2]);
  }
  return { c: p.done(true), ax: cx, ay: foot, sw: 12 };
}
function waNorfolk(v) {
  const W = 22, H = 36, p = new Painter(W, 1, H), cx = 11, foot = H - 3;
  p.r(cx - 1, 4, 2, foot - 3, '#6a4a34'); p.r(cx, 4, 1, foot - 3, '#4a3424');
  for (let k = 0; k < 7; k++) {
    const y = foot - 6 - k * 4, hw = 9 - k * 1.15 + (v === 2 && k === 2 ? 1 : 0);
    p.e(cx, y, hw, 1.7, '#2e5a3a'); p.e(cx - hw * 0.2, y - 0.8, hw * 0.75, 1, '#3e7048'); p.r(cx - hw * 0.6, y - 1, 2, 1, '#5a8e5e');
    p.ln([cx - hw, y, cx - hw - 0.5, y + 1.5], 0.8, '#2e5a3a'); p.ln([cx + hw, y, cx + hw + 0.5, y + 1.5], 0.8, '#2e5a3a');
  }
  p.ln([cx, 2, cx, 6], 1, '#3e7048');
  return { c: p.done(true), ax: cx, ay: foot, sw: 10 };
}
// a rainforest giant: buttress roots, a huge dark crown, vines hanging down
function waFig(v, broad) {
  const r = srand(83 + v * 29), W = 28, H = 32, p = new Painter(W, 1, H), cx = 14, foot = H - 3;
  p.r(cx - 2, foot - 12, 4, 13, '#8a7a64'); p.r(cx + 1, foot - 12, 1, 13, '#5e5040');
  if (!broad) for (const [dx, h] of [[-5, 5], [5, 4], [-2, 7], [3, 6]]) p.p([cx + Math.sign(dx) * 0.5, foot - h, cx + dx, foot + 0.5, cx + dx * 0.4, foot + 0.5], dx < 0 ? '#9a8a74' : '#6e604c');
  const L = [[cx - 7, 11, 6, 5], [cx + 7, 10, 6, 5], [cx, 7, 7, 5.5], [cx - 3, 13, 6, 4.5], [cx + 4, 13, 6, 4.5]];
  const C = broad ? ['#2a7a3a', '#3e9446', '#64b85a'] : ['#245a30', '#347a3e', '#56a050'];
  for (const [x, y, rx, ry] of L) p.e(x, y + 0.6, rx, ry, C[0]);
  for (const [x, y, rx, ry] of L) p.e(x - rx * 0.15, y - ry * 0.2, rx * 0.78, ry * 0.7, C[1]);
  for (const [x, y, rx, ry] of L) p.e(x - rx * 0.35, y - ry * 0.45, rx * 0.36, ry * 0.3, C[2]);
  if (!broad) { for (const x of [cx - 8, cx - 3, cx + 6, cx + 9]) p.ln([x, 15, x + (r() - 0.5) * 2, 18 + r() * 5], 0.8, '#3e7a32'); p.e(cx - 1, foot - 8, 2, 1.4, '#7ab84e'); }
  for (let i = 0; i < 10; i++) { const [x, y, rx, ry] = L[i % 5]; p.r(x + (r() - 0.5) * rx * 1.4, y + (r() - 0.5) * ry, 1, 1, i & 1 ? C[2] : C[0]); }
  return { c: p.done(true), ax: cx, ay: foot, sw: 16 };
}
// a mangrove on stilt roots arching down into the mud
function waMangrove(v) {
  const r = srand(97 + v * 31), W = 26, H = 28, p = new Painter(W, 1, H), cx = 13, foot = H - 3;
  for (const dx of [-7, -4.5, -2, 2, 4.5, 7]) { const sx = cx + dx * 0.25, my = foot - 6 - Math.abs(dx) * 0.2; p.ln([sx, foot - 8, cx + dx * 0.7, my, cx + dx, foot + 0.5], 1, '#6a5440'); }
  p.r(cx - 1, foot - 13, 3, 6, '#7a6248'); p.r(cx + 1, foot - 13, 1, 6, '#4a3a2c');
  const L = [[cx - 5, 10, 5.5, 4.5], [cx + 5, 10, 5.5, 4.5], [cx, 7, 6, 4.6], [cx + (v - 1) * 2, 12, 6, 4]];
  for (const [x, y, rx, ry] of L) p.e(x, y + 0.5, rx, ry, '#2e5a34');
  for (const [x, y, rx, ry] of L) p.e(x - rx * 0.12, y - ry * 0.2, rx * 0.8, ry * 0.7, '#407a44');
  for (const [x, y, rx, ry] of L) p.e(x - rx * 0.35, y - ry * 0.45, rx * 0.35, ry * 0.3, '#68a05a');
  for (let i = 0; i < 4; i++) p.r(cx - 6 + r() * 12, 14 + r() * 2, 1, 2, '#6a8a3a');
  return { c: p.done(true), ax: cx, ay: foot, sw: 14 };
}
// scenery that stands in for a tree, or sits on a cliff top
function waTermite(S, v, magnetic) {
  const W = 14, H = 24, p = new Painter(W, 1, H), foot = H - 3, base = magnetic ? '#a8988a' : S.K.face[0], dk = shade(base, -0.2), lt = shade(base, 0.18);
  if (magnetic) { p.p([3, foot + 0.5, 11, foot + 0.5, 9, 4, 7, 2 + v, 5, 5], base); p.p([7, 2 + v, 9, 4, 11, foot + 0.5, 8, foot + 0.5], dk); p.ln([5, 8, 5.5, 16], 0.8, lt); }
  else {
    p.e(7, foot - 1, 5.5, 2.5, dk);
    for (const [x, y, rx, ry] of [[7, foot - 4, 4.6, 4], [6, foot - 9, 3.6, 4], [8, foot - 12, 2.6, 3.4], [6.4, foot - 15 + v, 1.8, 3], [9.5, foot - 7, 2, 3]]) { p.e(x, y, rx, ry, base); p.e(x - rx * 0.35, y - ry * 0.35, rx * 0.4, ry * 0.4, lt); }
    p.r(9, foot - 4, 1, 2, dk); p.r(5, foot - 10, 1, 2, dk);
  }
  return { c: p.done(true), ax: 7, ay: foot, sw: 9 };
}
function waGrasstree(v) {
  // a grass tree: a black stump, a skirt of dead leaves, a fountain of fine green ones and a tall flower spike
  const W = 20, H = 32, p = new Painter(W, 1, H), cx = 10, foot = H - 3, tall = 4 + v * 2, top = foot - tall;
  p.r(cx - 1.5, top, 3, tall + 1, '#2a2420');
  for (let k = 0; k < 9; k++) { const a = Math.PI * (0.12 + 0.76 * k / 8); p.ln([cx, top + 1, cx + Math.cos(a) * 5, top + 1 + Math.sin(a) * 3.5], 0.8, k & 1 ? '#8a7a4a' : '#a8945a'); }
  for (let k = 0; k < 17; k++) { const a = -Math.PI * (k / 16), L = 6 + (k & 1) * 2; p.ln([cx, top, cx + Math.cos(a) * L * 0.6, top + Math.sin(a) * L * 0.7, cx + Math.cos(a) * L, top + Math.sin(a) * L * 0.6 + 2], 0.8, k % 3 ? '#5a8a3e' : '#86b45a'); }
  p.r(cx - 0.5, top - 17, 1.5, 11, '#6a5034'); p.r(cx - 0.5, top - 17, 1.5, 6, '#e8dca8');
  return { c: p.done(true), ax: cx, ay: foot, sw: 8 };
}
function waShrub(cols, v, w = 18, h = 14) {
  const r = srand(13 + v * 7), p = new Painter(w, 1, h + 3), cx = w / 2, foot = h + 1;
  for (const [x, y, rx, ry] of [[cx - 4, foot - 4, 4.5, 3.5], [cx + 4, foot - 4, 4.5, 3.5], [cx, foot - 7, 5, 4]]) { p.e(x, y + 0.5, rx, ry, cols[0]); p.e(x - rx * 0.2, y - ry * 0.25, rx * 0.75, ry * 0.65, cols[1]); p.e(x - rx * 0.4, y - ry * 0.5, rx * 0.35, ry * 0.3, cols[2]); }
  if (cols[3]) for (let i = 0; i < 6; i++) p.r(cx - 6 + r() * 12, foot - 10 + r() * 7, 1, 1, cols[3]);
  return { c: p.done(true), ax: Math.round(cx), ay: foot, sw: 12 };
}
function waBoulders(S, v) {
  const K = S.K, p = new Painter(20, 1, 18), base = K.snow ? '#8c9098' : K.face[0];
  const set = [[[7, 11, 5.5, 4.6], [13.5, 12, 3.6, 3]], [[10, 10, 6.5, 5.5]], [[6, 12, 4, 3.4], [12, 10, 5, 4.4], [15, 13, 2.6, 2]]][v % 3];
  for (const [x, y, rx, ry] of set) { p.b(x, y, rx, ry, base); if (K.snow) p.e(x - rx * 0.1, y - ry * 0.55, rx * 0.8, ry * 0.4, '#f4f8fc'); }
  return { c: p.done(true), ax: 10, ay: 15, sw: 12 };
}
function waLog(v) {
  const p = new Painter(22, 1, 18);
  waFernsP(p, 11, 10);
  p.r(2, 9, 18, 5, '#6e4a2a'); p.r(2, 9, 18, 2, '#9a6c42'); p.r(3, 9, 14, 1, '#b8885a'); p.r(6, 12, 3, 1, '#553820'); p.r(12, 11, 4, 1, '#553820');
  p.e(2.5, 11.5, 1.6, 2.6, '#d8b07a'); p.e(2.5, 11.5, 0.8, 1.4, '#b88a58'); p.e(14, 8.8, 2.4, 0.9, '#5aa040');
  return { c: p.done(true), ax: 11, ay: 15, sw: 14 };
}
function waFernsP(p, cx, by) { for (let k = 0; k < 7; k++) { const a = -Math.PI * (0.1 + 0.8 * k / 6); p.ln([cx, by, cx + Math.cos(a) * 9, by + Math.sin(a) * 7, cx + Math.cos(a) * 10, by + Math.sin(a) * 7 + 2], 1.3, k & 1 ? '#3e7a32' : '#5a9a44'); } }
function waFernClump(v) { const p = new Painter(22, 1, 18); waFernsP(p, 11, 15); waFernsP(p, 6 + v, 16); return { c: p.done(true), ax: 11, ay: 15, sw: 12 }; }
function waBasaltCol(v) {
  const p = new Painter(18, 1, 26), foot = 23;
  for (const [x, h, c] of [[5, 12 + v * 2, '#57525c'], [9, 16 - v, '#4a4650'], [13, 10 + v, '#5e5862']]) {
    p.r(x - 2, foot - h, 4, h + 1, c); p.r(x - 2, foot - h, 1, h + 1, shade(c, 0.15)); p.r(x + 1, foot - h, 1, h + 1, shade(c, -0.2));
    p.e(x, foot - h, 2.2, 1, '#7a747e');
  }
  return { c: p.done(true), ax: 9, ay: foot, sw: 12 };
}
const WA_TREE_SPEC = {
  gum: { trunk: ['#ddd4c2', '#ada28e', '#eee8dc'], canopy: ['#4a7a4a', '#62965a', '#8ab872'], lobes: 4, patch: ['#c8bca8', '#a89c88'] },
  gum2: { trunk: ['#d8cfbe', '#a89c88', '#ece6da'], canopy: ['#3f8450', '#56a05a', '#80c070'], lobes: 4, lr: 4.8, reach: 6 },
  redgum: { trunk: ['#cfc0a8', '#8e7e68', '#eadfcc'], canopy: ['#3a6640', '#4f7e4c', '#74a262'], lobes: 5, tw: 4, spread: 2.8, reach: 8, lr: 4.6, patch: ['#b88a6a', '#9a7a62', '#e0d4c0'], w: 28 },
  wattle: { trunk: ['#6a5a48', '#4a3e30', '#8a7a64'], canopy: ['#46703c', '#5e8a4a', '#80aa60'], lobes: 4, lr: 4.2, reach: 6, blossom: ['#f4d03a', '#ffe680', '#e8b828'], h: 28, dark: 1 },
  ironbark: { trunk: ['#3e3634', '#26201e', '#5a504a'], canopy: ['#46645a', '#5a7a6c', '#7e9c8c'], lobes: 4, patch: ['#1e1a18'], dark: 1 },
  stringy: { trunk: ['#8a6a4a', '#664c34', '#a88a64'], canopy: ['#3c6c46', '#528656', '#76a86c'], lobes: 4, lr: 4.8, patch: ['#6a4e34', '#a8845a'] },
  mtnash: { trunk: ['#e8e2d4', '#b0a898', '#f8f4ec'], canopy: ['#3a6a46', '#4e8456', '#70a46c'], lobes: 3, h: 36, fork: 14, lr: 4.6, reach: 6, w: 24, sw: 10 },
  ghostgum: { trunk: ['#fbfbf8', '#d6d2ca', '#ffffff'], canopy: ['#5a9a4a', '#76b65a', '#a2d47a'], lobes: 4, lr: 3.8, reach: 7, spread: 2.8, sw: 10, open: 1 },
  mulga: { trunk: ['#5a4a3a', '#3a3026', '#7a6a58'], canopy: ['#6a7a5a', '#84966c', '#a8b48a'], lobes: 4, lr: 3.8, reach: 5.5, h: 26, w: 22, tw: 2, dark: 1, sw: 9 },
  snowgum: { trunk: ['#c8c0a8', '#8a8470', '#e0d8c4'], canopy: ['#46664e', '#5e8062', '#82a084'], lobes: 5, lean: 5, lr: 4.8, snow: 1, patch: ['#c89a6a', '#9aa878', '#d8a8a0'], spread: 2.9 },
  alpash: { trunk: ['#d8d4c8', '#a09a8c', '#eeeae0'], canopy: ['#3e6050', '#527664', '#729684'], lobes: 3, h: 34, fork: 15, lr: 4.4, reach: 6, w: 24, snow: 1 },
  burnt: { trunk: ['#2a2420', '#16120e', '#4a3e36'], canopy: null, lobes: 4, reach: 7, bw: 1.2, shoots: ['#4aa040', '#8ad070'], dark: 1, sw: 8 },
  snag: { trunk: ['#a8a298', '#77716a', '#ccc6bc'], canopy: null, lobes: 3, reach: 6, bw: 1.3, sw: 6 },
  banksia: { trunk: ['#7a6e62', '#55493e', '#9a8e80'], canopy: ['#40623a', '#567e46', '#7aa25e'], lobes: 4, lr: 4.2, reach: 6, cones: ['#e09a2a', '#d0b030'], h: 28, dark: 1 },
  teatree: { trunk: ['#8a7a6a', '#5e5044', '#a89a88'], canopy: ['#567652', '#6e9066', '#92b084'], lobes: 5, lr: 3.6, reach: 5.5, lean: 6, h: 26, tw: 2, blossom: ['#f4f0e8', null, null], sw: 10 },
  paperbark: { trunk: ['#e4d8c0', '#a8987a', '#f4ecdc'], canopy: ['#4a6a48', '#62845c', '#86a87c'], lobes: 3, lr: 4.2, reach: 5, h: 32, fork: 16, patch: ['#c8b898', '#a89a80'] },
  woolly: { trunk: ['#f0ece4', '#c0b8aa', '#ffffff'], canopy: ['#3e7a40', '#56964e', '#7cb866'], lobes: 4, lower: '#4a3a2e', lr: 4.6 },
  broad: { trunk: ['#8a7a64', '#5e5040', '#a89a84'], canopy: ['#2e7a3a', '#44964a', '#6cbc5e'], lobes: 5, lr: 5.2, reach: 6.5, top: 1 },
  broadJ: { trunk: ['#7a6a54', '#4e4234', '#988a74'], canopy: ['#245e30', '#327640', '#529a50'], lobes: 5, lr: 5.4, reach: 6.5, top: 1 },
  saltbushT: { shrub: ['#7a8a74', '#98a890', '#c0ccb8', '#c86a4a'] }
};
const WA_OBJ = {};
function waObj(S, name, v) {
  const key = name + v + '|' + (S.rock || '');
  if (WA_OBJ[key]) return WA_OBJ[key];
  let o;
  // a name ending in * is the same tree grown dense, for the rows behind the edge of a forest
  const dense = name.endsWith('*'), base = dense ? name.slice(0, -1) : name, sp0 = WA_TREE_SPEC[base];
  const sp = dense && sp0 && sp0.canopy ? Object.assign({}, sp0, { lr: (sp0.lr || 4.4) * 1.25, lift: 2, open: 0, lobes: Math.max(4, sp0.lobes || 4), patch: null }) : sp0;
  name = base;
  switch (name) {
    case 'palm': o = waFrondTree({ trunk: ['#a8885e', '#7a6040', '#c8a878'], leaf: ['#3a8a3a', '#56a84a', '#84c868'], th: 21, leaflets: 1, nuts: '#7a5a2a', seed: 5 }, v); break;
    case 'palmL': o = waFrondTree({ trunk: ['#7a6a50', '#5a4a36', '#9a8a6a'], leaf: ['#2e7a32', '#46964a', '#6cb860'], th: 18, leaflets: 1, len: 8, seed: 6 }, v); break;
    case 'pandanus': o = waFrondTree({ trunk: ['#9a8a6a', '#6e604a', '#b8a888'], leaf: ['#4a8a4a', '#6aa85a', '#94c87a'], th: 13, stilts: 1, up: 1, n: 9, len: 7, droop: 1, fw: 1.3, fruit: '#e8802a', second: v !== 1, bend: 3, h: 28, seed: 7 }, v); break;
    case 'treefern': o = waFrondTree({ trunk: ['#5a3e2a', '#3e2a1c', '#7a5a3e'], leaf: ['#4a8a3a', '#68aa4e', '#94cc6a'], th: 12 + v * 2, tw: 2.8, leaflets: 1, n: 9, len: 9, droop: 4, bend: 0.6, h: 30, seed: 8 }, v); break;
    case 'desertoak': o = waDroop({ trunk: ['#3e3028', '#2a201a'], leaf: ['#4a5e48', '#647a5e', '#8a9e80'] }, v); break;
    case 'norfolk': o = waNorfolk(v); break;
    case 'fig': o = waFig(v, false); break;
    case 'mangrove': o = waMangrove(v); break;
    case 'termite': o = waTermite(S, v, false); break;
    case 'magnetic': o = waTermite(S, v, true); break;
    case 'grasstree': o = waGrasstree(v); break;
    case 'boulders': o = waBoulders(S, v); break;
    case 'log': o = waLog(v); break;
    case 'fernclump': o = waFernClump(v); break;
    case 'basaltcol': o = waBasaltCol(v); break;
    case 'spinbig': o = waShrub(['#868238', '#b8b058', '#dcd47c'], v, 18, 10); break;
    case 'saltbush': o = waShrub(['#6e7e6a', '#8a9a84', '#b4c2ac', '#c86a4a'], v, 16, 10); break;
    case 'shrub': o = waShrub(S.reg === 'red' || S.reg === 'gibber' || S.reg === 'opal' ? ['#6e7e6a', '#8a9a84', '#b4c2ac'] : ['#3e6e3a', '#568a48', '#7cae62', S.reg === 'coast' ? '#f8e070' : null], v); break;
    case 'shrubT': o = waShrub(['#2e7a32', '#46964a', '#6cb860', '#f05a7a'], v); break;
    case 'shrubS': o = waShrub(['#4e6a3a', '#6a8a4e', '#8eac6a'], v); break;
    case 'shrubA': o = waShrub(['#5e7a62', '#7a9a7c', '#ffffff'], v); break;
    case 'saltbushT': o = waShrub(sp.shrub, v, 20, 15); break;
    default: o = waEuc(Object.assign({ seed: name.length * 7 + name.charCodeAt(0) }, sp || WA_TREE_SPEC.gum), v);
  }
  return WA_OBJ[key] = o;
}

/* =========================================================================================
   INDOORS, CAVES AND THE CITY
   The same idea as outdoors: every cell picked from its neighbours and cached. Indoors, the back wall stands two
   tiles high (its top half drawn in the dark above the room), the room gets a rim of wall-top round its sides,
   floors are boards, tiles, flags or matting by building, and furniture stands up off the floor with an outline
   and a shadow under it. Caves use the cliff autotiling with their own rock; the Snare hideout uses it with
   brick and concrete; the ruins with weathered sandstone blocks.
   ========================================================================================= */

/* --- floors ------------------------------------------------------------------------------ */
// every floor repeats every 128px of the world, so the boards and tiles run on from cell to cell
function waFloorPx(F, wx, wy) {
  const c = F.c;
  switch (F.kind) {
    case 'plank': case 'deck': {
      // boards 4px wide, joints staggered row by row, a seam under each board and the odd streak of grain
      // pixel-first: discrete tones, no soft gradients inside boards, crisp joints
      const vert = F.kind === 'deck', a = vert ? wy : wx, b = vert ? wx : wy, row = b >> 2, rb = b & 3;
      const len = 24 + (waHash(row & 31, 0, 3) % 3) * 8, off = waHash(row & 31, 1, 3) % len, k = Math.floor((a + off) / len), la = (a + off) - k * len;
      const tone = waHash(row & 31, k & 15, 4) % 4;
      // discrete tone array: base, light, dark, edge
      let col = tone === 0 ? c[2] : tone === 1 ? c[0] : tone === 2 ? c[1] : c[0];
      // board edge (joint): dark line
      if (rb === 3 || la === 0) col = c[1];
      // grain streak: lighter and rarer
      else if (rb === 1 && (waHash(a >> 2, row & 31, 5) % 7 === 0)) col = c[2];
      return col;
    }
    case 'tiles': {
      // square tiles with crisp grout lines, each tile lit on its top-left edge
      // pixel-first: discrete tile colors, 1px grout, no soft gradients
      const n = F.n || 8, lx = ((wx % n) + n) % n, ly = ((wy % n) + n) % n, alt = (Math.floor(wx / n) + Math.floor(wy / n)) & 1;
      // grout line: dark edge
      if (lx === n - 1 || ly === n - 1) return c[3];
      // grout line: light edge (top-left of tile)
      if (lx === 0 || ly === 0) return c[2];
      // tile interior: alternate colors, no soft gradients
      const interior = F.alt ? (alt ? c[1] : c[0]) : c[0];
      // rare crack or wear mark
      if (waHash(wx & 127, wy & 127, 7) % 31 === 0) return c[3];
      return interior;
    }
    case 'check': {
      // checkerboard pattern with discrete colors and crisp edges
      const n = F.n || 8, alt = (Math.floor(wx / n) + Math.floor(wy / n)) & 1, lx = ((wx % n) + n) % n, ly = ((wy % n) + n) % n;
      let col = alt ? c[1] : c[0];
      // grout line: dark edge at boundary
      if ((lx === 0 || ly === 0) && lx !== ly) col = c[2];
      // faint marble vein: darker lines
      if (F.vein && ((wx + wy) % 23 === 0 || (wx - wy + 128) % 23 === 0)) col = c[3];
      return col;
    }
    case 'tatami': {
      // straw mats, two tiles long, laid alternately, with dark cloth borders
      const mx = Math.floor(wx / 16), my = Math.floor(wy / 32), rot = (mx + my) & 1, lx = wx - mx * 16, ly = wy - my * 32;
      const u = rot ? ly : lx, v2 = rot ? lx : ly;
      if (u < 2 || (rot ? u > 29 : u > 13)) return c[3];
      return (v2 & 1) ? c[0] : (waHash(wx & 127, wy & 127, 8) % 7 === 0 ? c[2] : c[1]);
    }
    case 'metal': {
      // steel floor plates with rivets at the corners and a raised tread
      const lx = ((wx % 16) + 16) % 16, ly = ((wy % 16) + 16) % 16;
      if (lx === 15 || ly === 15) return c[3];
      if (lx === 0 || ly === 0) return c[2];
      if ((lx === 2 || lx === 13) && (ly === 2 || ly === 13)) return c[2];
      if ((lx + ly * 3) % 6 === 0 && lx > 3 && lx < 12 && ly > 3 && ly < 12) return c[1];
      return c[0];
    }
    case 'flags': {
      // flagstones of uneven size, discrete colors, set in darker grout
      // pixel-first: crisp grout, 3-tone stone ramp
      const [, gap, ox, oy] = waLump(wx, wy, 8, 61);
      if (gap < 1.0) return c[3];  // grout line
      // discrete shading: based on stone position
      const lum = waHash(wx & 127, wy & 127, 9) % 7;
      return lum < 2 ? c[2] : lum < 5 ? c[0] : c[1];
    }
    case 'carpet': {
      // patterned carpet: a diamond trellis in a darker shade, a gold dot where the lines cross
      const lx = ((wx % 16) + 16) % 16, ly = ((wy % 16) + 16) % 16;
      if (lx === ly || lx === 15 - ly) return (lx === 7 || lx === 8) && (ly === 7 || ly === 8) ? c[2] : c[1];
      return waHash(wx & 127, wy & 127, 10) % 29 === 0 ? c[3] : c[0];
    }
    case 'cave': case 'ice': {
      // natural floor: discrete tones, cracks and pebbles
      // pixel-first: 3 or 4-tone ramp, crisp crack lines
      const n = waNoise(wx, wy, 16, 73) * 0.6 + waNoise(wx, wy, 8, 74) * 0.4;
      const k = waNoise(wx, wy, 32, 75);
      // crack line: narrow and dark
      if (Math.abs(k - 0.5) < 0.015) return c[3];
      // ice: frost lines
      if (F.kind === 'ice' && ((wx - wy) & 31) < 2 && n > 0.45) return c[2];
      // pebble or wear: rare hash marks
      const hs = waHash(wx & 127, wy & 127, 76);
      if (hs % 43 === 0) return c[3];
      // 3-tone discrete floor
      return n < 0.35 ? c[1] : n > 0.65 ? c[2] : c[0];
    }
    case 'concrete': {
      // industrial concrete: discrete 3-tone, grid seams, stains
      // pixel-first: crisp seams, utilitarian aesthetic
      const slab_x = Math.floor(wx / 32), slab_y = Math.floor(wy / 32);
      const lx = ((wx % 32) + 32) % 32, ly = ((wy % 32) + 32) % 32;
      // seams: dark lines
      if (lx === 0 || lx === 31 || ly === 0 || ly === 31) return c[3];
      // interior: discrete 2-tone with rare stains
      const hash = waHash(slab_x, slab_y, 72);
      const stain = waHash(wx & 15, wy & 15, 73) % 29 === 0;
      if (stain) return c[1];  // dark stain
      // alternating slab tones for subtle pattern
      return ((slab_x + slab_y) & 1) ? c[0] : c[2];
    }
    default: return c[0];
  }
}
function waFloor(q, F, tx, ty) {
  const wx0 = (tx & 7) * 16, wy0 = (ty & 7) * 16;
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) q.set(x, y, waFloorPx(F, wx0 + x, wy0 + y));
}
const WA_PL = (b, d, l, g) => ({ kind: 'plank', c: [b, d, l, g] });
const WA_TL = (b, d, l, g, n, alt) => ({ kind: 'tiles', c: [b, d, l, g], n: n || 8, alt });
const WA_GENERIC_FLOOR = {
  _: WA_PL('#c8925a', '#946436', '#dcac74', '#b07c48'), '-': { kind: 'check', c: ['#ece6da', '#c8bfae', '#f8f4ec', '#a89e8a'] },
  g: { kind: 'tiles', c: ['#c8e4f0', '#b4d6e6', '#e4f4fa', '#8ab8d0'], n: 8 }, q: { kind: 'tiles', c: ['#d6eef2', '#c0e0e8', '#f2fbfd', '#9ac8d6'], n: 8 },
  u: { kind: 'flags', c: ['#e2c696', '#ccae80', '#f0d8ac', '#a88a5e'] }, Q: { kind: 'check', c: ['#2a2440', '#221e36', '#3a3458', '#141024'] }
};

/* --- rooms by kind of building ------------------------------------------------------------ */
// paper: the upper wall (two colours and a pattern); panel: the lower wall; trim: the rails; skirt: the skirting
const WA_ROOM = {
  home: { floor: WA_PL('#c8925a', '#946436', '#dcac74', '#b07c48'), paper: ['#efe2c4', '#e2d0aa', 'stripe'], panel: ['#a8784a', '#8a5e36', '#c0905c'], trim: '#f6ecd6', skirt: '#5e3e22', rug: ['#3a5a98', '#5a7ab8', '#a8c0e8'] },
  station: { floor: WA_PL('#d2a468', '#a27440', '#e6bc84', '#bc8e56'), paper: ['#d6e2c4', '#c6d6b0', 'stripe'], panel: ['#5a7a4a', '#465e38', '#76965e'], trim: '#f0ecd8', skirt: '#34462a', rug: ['#2e6a4a', '#4a8a5e', '#e8d890'] },
  lab: { floor: WA_TL('#e6eaee', '#d2d8e0', '#f8fafc', '#b4bec8', 8, 1), paper: ['#d4e2ec', '#c2d2e0', 'grid'], panel: ['#9aa8b6', '#7e8c9a', '#b8c4d0'], trim: '#ffffff', skirt: '#56606e', rug: ['#4a6a8a', '#6a8aaa', '#c8d8e8'] },
  shop: { floor: WA_TL('#efe6d2', '#e0d4bc', '#fbf6ea', '#c4b8a0', 8, 1), paper: ['#f2f4f6', '#e0e8ee', 'plain'], panel: ['#3a6ab0', '#2a5290', '#5a8ad0'], trim: '#ffffff', skirt: '#24344e', rug: ['#a83a2e', '#c85a44', '#e8c860'] },
  museum: { floors: { '-': { kind: 'check', c: ['#ece6da', '#b4a894', '#f8f4ec', '#9a8e7a'], vein: 1 } }, floor: WA_PL('#8a5e3a', '#664226', '#a4764c', '#76502e'), paper: ['#8a3a3a', '#7a3030', 'damask'], panel: ['#5a2a24', '#46201c', '#74382e'], trim: '#e8c860', skirt: '#2e1410', rug: ['#5a2030', '#8a3040', '#e8c860'] },
  archive: { floor: WA_PL('#8a5e3a', '#664226', '#a4764c', '#76502e'), paper: ['#6a4a32', '#5e402a', 'panel'], panel: ['#4a3020', '#3a2418', '#5e3e28'], trim: '#c8a060', skirt: '#24160c', rug: ['#5a2a2a', '#7a3a34', '#d8b060'] },
  hall: { floor: WA_PL('#7a5434', '#5a3c22', '#946a44', '#684628'), paper: ['#3a4a7a', '#33426e', 'damask'], panel: ['#2a3458', '#222a48', '#3e4a74'], trim: '#e8c860', skirt: '#141a30', rug: ['#2a3a7a', '#3a4c98', '#e8c860'] },
  // the Lodges, by the backdrop each map names
  scrub: { floor: WA_PL('#c89a62', '#9a6c3c', '#dcb27a', '#b48450'), paper: ['#e8d4a8', '#dcc49a', 'board'], panel: ['#8a6a40', '#6e5230', '#a8845a'], trim: '#f4e8c8', skirt: '#4a361e', pot: 'wattle' },
  tide: { floors: { q: WA_TL('#d8f0f4', '#b8dce6', '#f4fcfe', '#8ac0d0', 4) }, paper: ['#a8dce8', '#94d0e0', 'wave'], panel: ['#3a8ab0', '#2a6e94', '#5aa8cc'], trim: '#ffffff', skirt: '#1a4a64', water: 'pool' },
  swamp: { floors: { q: WA_TL('#8aa878', '#76946a', '#a4c090', '#5a7452', 8) }, paper: ['#6a8a5a', '#5e7e50', 'leaf'], panel: ['#4a5e34', '#3a4a28', '#5e7444'], trim: '#c8d8a0', skirt: '#26301a', water: 'jungle' },
  mine: { floors: { u: { kind: 'flags', c: ['#d8b88a', '#c0a074', '#eacca0', '#9a7a54'] } }, paper: ['#a8805a', '#98724e', 'rock'], panel: ['#6a4a2a', '#54381e', '#86603a'], trim: '#e8c890', skirt: '#3a2614', rock: 'breakaway' },
  lava: { floors: { u: { kind: 'flags', c: ['#4a3e3c', '#3a302e', '#5e504c', '#c84a1e'] } }, paper: ['#5a2a22', '#4a221c', 'rock'], panel: ['#2e2422', '#221a18', '#423430'], trim: '#f08a3a', skirt: '#140c0a', rock: 'basalt' },
  volt: { floors: { '-': { kind: 'metal', c: ['#5a6478', '#48506a', '#7a8498', '#2e3446'] } }, paper: ['#2a3456', '#242c4a', 'hazard'], panel: ['#3a4462', '#2e3652', '#4e587a'], trim: '#f8d040', skirt: '#141a2c', pillar: 'volt' },
  lodge: { floors: { g: { kind: 'deck', c: ['#b08454', '#86603a', '#c89a66', '#9a7046'] } }, paper: ['#5a8a4a', '#4e7e40', 'leaf'], panel: ['#6a4a2a', '#54381e', '#86603a'], trim: '#c8e8a0', skirt: '#2e2014', pillar: 'trunk' },
  dojo: { floor: { kind: 'tatami', c: ['#d8c890', '#ccba80', '#e4d6a0', '#3a4a3a'] }, paper: ['#f4f0e4', '#e6e0d0', 'shoji'], panel: ['#7a5432', '#5e3e22', '#946a44'], trim: '#3a2a1a', skirt: '#2a1a0e', pillar: 'timber' },
  // the Council's chambers
  snow: { floors: { g: WA_TL('#dcecf6', '#c4dcec', '#ffffff', '#9ab8d0', 8, 1) }, paper: ['#c8dcec', '#b8d0e4', 'frost'], panel: ['#7a9ab8', '#5e7e9e', '#9ab8d0'], trim: '#ffffff', skirt: '#3a5470', pillar: 'ice' },
  night: { floors: { Q: { kind: 'check', c: ['#2a2440', '#221e36', '#3a3458', '#141024'], vein: 1 } }, paper: ['#2a2244', '#241e3a', 'stars'], panel: ['#3a2e5a', '#2e244a', '#4e3e74'], trim: '#9ae8ff', skirt: '#120e20', pillar: 'crystal' },
  dry: { floors: { u: { kind: 'flags', c: ['#d8a870', '#c08c58', '#ecc08a', '#8a5a34'] } }, paper: ['#c87a48', '#b86c3e', 'rock'], panel: ['#8a4a2a', '#703a20', '#a85e36'], trim: '#f4d090', skirt: '#3a1e10', rock: 'red' },
  council: { floors: { '-': { kind: 'check', c: ['#f2eee6', '#d8d0c0', '#ffffff', '#b8ae9a'], vein: 1 } }, paper: ['#f4f0e6', '#e8e2d4', 'damask'], panel: ['#c8a860', '#a88a48', '#e0c47a'], trim: '#e8c860', skirt: '#5a4a24', pillar: 'marble' }
};
const WA_ROOM_PAPER = [['#efe2c4', '#e2d0aa', 'stripe'], ['#d8e4cc', '#c8d8b8', 'dots'], ['#d4dcea', '#c2cce0', 'stripe'], ['#f2d8c4', '#e6c6ae', 'dots'], ['#e8e0f0', '#d8cce6', 'stripe'], ['#f0e8c8', '#e2d6aa', 'dots']];
const WA_ROOM_RUG = [['#3a5a98', '#5a7ab8', '#a8c0e8'], ['#8a3a3a', '#a85a4a', '#e8c890'], ['#3a6a4a', '#5a8a5e', '#d8e0a0'], ['#6a4a8a', '#8a6aaa', '#e8d0f0']];
function waRoomOf(id, d) {
  const rows = d.rows.join('');
  if (id === 'lab') return 'lab';
  if (id === 'jcMart') return 'shop';
  if (id === 'jcMuseum') return 'museum';
  if (id === 'ewarchive') return 'archive';
  if (id === 'councilhall') return 'hall';
  if (WA_ROOM[d.bg] && d.bg !== 'indoor') return d.bg === 'scrub' && rows.indexOf('_') < 0 ? 'scrub' : d.bg;
  if (rows.indexOf('H') >= 0) return 'station';
  return 'home';
}

/* --- furniture and fittings ---------------------------------------------------------------- */
// standing pieces are Painter sprites (so they get the dark coloured outline) with their foot on the cell's bottom edge
const WA_PROP = {};
function waProp(S, ch, v) {
  const key = S.room + ch + v;
  if (WA_PROP[key]) return WA_PROP[key];
  const R = S.Rm, W = 16;
  let p, H = 16, ax = 8, sw = 12;
  const P = h => { H = h; p = new Painter(W + 2, 1, h); };
  switch (ch) {
    case 'B': {
      // a bookcase (or shop shelving) standing against the wall: frame, shelves, books in mixed colours
      P(28); const shop = S.room === 'shop', wood = S.room === 'archive' ? ['#4a3020', '#3a2418', '#6a4a30'] : shop ? ['#c8ccd4', '#9aa0aa', '#e8ecf0'] : ['#8a5e36', '#6a4426', '#a8784a'];
      p.r(1, 3, 16, 24, wood[1]); p.r(2, 4, 14, 22, '#2a1e18'); p.r(1, 3, 16, 2, wood[2]); p.r(1, 25, 16, 2, wood[0]);
      const r = srand(17 + v * 7), cols = shop ? ['#e84a3a', '#f8d040', '#5ab040', '#4a8ad8', '#f0a030', '#ffffff'] : ['#c84a3a', '#3a6ac8', '#e8c040', '#5aa05a', '#8a5ac0', '#e8e0d0', '#c87a3a', '#2a8a8a'];
      for (const sy of [6, 13, 20]) {
        p.r(2, sy + 5, 14, 1, wood[0]);
        for (let x = 2; x < 16;) { const w = shop ? 3 : 1 + (r() * 2 | 0), h = shop ? 3 + (r() * 2 | 0) : 3 + (r() * 3 | 0); if (r() < 0.12) { x += w; continue; } const col = cols[r() * cols.length | 0]; p.r(x, sy + 5 - h, w, h, col); p.r(x, sy + 5 - h, w, 1, shade(col, 0.25)); x += w; }
      }
      p.r(1, 3, 1, 24, wood[2]); sw = 14; break;
    }
    case 'p': {
      // a pot plant: terracotta pot, rim and soil, and a plant that differs from pot to pot
      P(24); const kind = R.pot === 'wattle' ? 3 : v;
      p.p([4, 16, 14, 16, 13, 22, 5, 22], '#b8643a'); p.r(3, 15, 12, 2, '#d88a5a'); p.r(5, 21, 8, 1, '#8a4426'); p.r(5, 17, 1, 4, '#d8865a');
      if (kind === 0) { for (const [a, l] of [[-2.4, 8], [-1.9, 9], [-1.4, 10], [-1.0, 9], [-0.6, 8], [-2.8, 6], [-0.3, 6]]) { p.ln([9, 15, 9 + Math.cos(a) * l, 15 + Math.sin(a) * l], 1.6, '#3e8a3e'); p.ln([9, 15, 9 + Math.cos(a) * l * 0.7, 15 + Math.sin(a) * l * 0.7], 0.8, '#6ab85a'); } }
      else if (kind === 1) { p.e(9, 9, 6, 6, '#2e6a34'); p.e(7, 7, 4, 3.5, '#4a8a44'); p.e(12, 10, 3, 3, '#4a8a44'); p.e(6, 6, 1.6, 1.2, '#7ab868'); p.e(11, 12, 2, 1.4, '#2e6a34'); }
      else if (kind === 2) { for (const [x, h] of [[6, 10], [8, 13], [10, 11], [12, 8]]) { p.p([x - 1, 15, x + 1, 15, x + 0.4, 15 - h], '#3a7a3a'); p.r(x - 0.5, 15 - h * 0.6, 1, h * 0.5, '#c8d870'); } }
      else { p.e(9, 9, 6, 5, '#46703c'); p.e(7, 7, 3.5, 3, '#5e8a4a'); for (const [x, y] of [[5, 7], [9, 5], [12, 8], [8, 10], [11, 11], [6, 11]]) p.ci(x, y, 1, '#f4d03a'); }
      sw = 10; break;
    }
    case 'K': {
      // the kitchen: a bench with an oven under it, a cooktop and a kettle
      P(22); p.r(1, 6, 16, 15, '#e8e4dc'); p.r(1, 6, 16, 2, '#b8b4ac'); p.r(3, 10, 12, 9, '#3a3a40'); p.r(4, 11, 10, 6, '#5a5a66'); p.r(5, 12, 4, 1, '#8a8a98'); p.r(4, 9, 10, 1, '#c8c4bc');
      p.r(3, 4, 4, 2, '#2a2a30'); p.r(10, 4, 4, 2, '#2a2a30'); p.e(13, 3, 2, 2, '#c84a3a'); p.r(14, 1, 1, 2, '#2a2a30'); for (const x of [4, 7, 10, 13]) p.r(x, 8, 1, 1, '#2a2a30');
      break;
    }
    case 'F': P(28); p.r(2, 2, 14, 25, '#eef0f2'); p.r(2, 2, 14, 1, '#ffffff'); p.r(2, 11, 14, 1, '#a8b0bc'); p.r(14, 2, 2, 25, '#c8ccd4'); p.r(12, 5, 1, 4, '#8a92a0'); p.r(12, 14, 1, 6, '#8a92a0'); p.r(4, 5, 2, 2, '#e84a3a'); p.r(7, 15, 3, 2, '#f8d040'); p.r(4, 16, 2, 3, '#4a8ad8'); break;
    case 'V': P(22); p.r(2, 13, 14, 8, '#7a5432'); p.r(2, 13, 14, 1, '#a8784a'); p.r(4, 16, 4, 3, '#5a3a22'); p.r(10, 16, 4, 3, '#5a3a22'); p.r(1, 2, 16, 10, '#2a2a30'); p.r(2, 3, 14, 8, '#3a5a8a'); p.r(3, 4, 5, 2, '#8ab0e0'); p.r(8, 12, 2, 1, '#2a2a30'); break;
    case 'Z': {
      // a single bed: headboard, pillow and a quilt
      P(24); const q = WA_ROOM_RUG[v % WA_ROOM_RUG.length];
      p.r(1, 2, 16, 6, '#8a5e36'); p.r(1, 2, 16, 1, '#a8784a'); p.r(2, 6, 14, 17, '#f4f0e8'); p.r(3, 7, 12, 4, '#ffffff'); p.r(3, 10, 12, 1, '#d8d4cc');
      p.r(2, 12, 14, 11, q[1]); p.r(2, 12, 14, 2, q[2]); for (let y = 15; y < 23; y += 3) p.r(2, y, 14, 1, q[0]); p.r(1, 22, 16, 1, '#6a4426'); sw = 14; break;
    }
    case 'P': P(22); p.r(1, 12, 16, 9, '#8a6a4a'); p.r(1, 12, 16, 2, '#a8865e'); p.r(3, 15, 1, 6, '#5a3a22'); p.r(14, 15, 1, 6, '#5a3a22'); p.r(3, 2, 12, 9, '#4a4a56'); p.r(4, 3, 10, 6, '#4ab0d8'); p.r(5, 4, 4, 1, '#c8f0ff'); p.r(8, 11, 2, 1, '#3a3a44'); p.r(5, 13, 8, 1, '#3a3a44'); break;
    case 'H': {
      // the healing machine on the counter: six capsule wells, a screen, a glowing light
      P(24); waCounterP(p, R, 1, 1, 8);
      p.r(2, 2, 14, 8, '#d8dde4'); p.r(2, 2, 14, 1, '#f4f6f8'); p.r(2, 9, 14, 1, '#9aa0aa');
      for (let i = 0; i < 3; i++) { p.ci(5 + i * 4, 6, 1.5, ['#e05a5a', '#5ac06a', '#5a9ae0'][i]); p.r(4 + i * 4, 5, 1, 1, '#ffffff'); }
      p.r(12, 0, 3, 2, '#f8e070'); sw = 14; break;
    }
    case 'X': case 'J': case 'E': {
      // pillars and barriers, by Lodge
      // drawn 30 high and squashed to 24, so they don't hide whoever stands behind them
      P(24); p.g.setTransform(1, 0, 0, 0.8, 0, 0); const kind = ch === 'J' ? 'crystal' : ch === 'E' ? 'marble' : (R.pillar || 'marble');
      if (kind === 'volt') { p.r(2, 8, 14, 21, '#3a4462'); p.r(2, 8, 14, 2, '#6a7898'); for (let y = 12; y < 28; y += 4) { p.r(2, y, 14, 2, '#f8d040'); p.r(2, y, 4, 2, '#2a2a30'); p.r(10, y, 4, 2, '#2a2a30'); } p.r(7, 2, 4, 6, '#9aa4b8'); p.ci(9, 2, 2, '#f8f070'); }
      else if (kind === 'trunk') { p.r(4, 4, 10, 25, '#7a5432'); p.r(4, 4, 3, 25, '#946a44'); p.r(12, 4, 2, 25, '#5a3c22'); p.ln([5, 28, 7, 20, 5, 12, 8, 4], 1.2, '#4a8a3a'); p.e(9, 3, 8, 4, '#3e7a36'); p.e(7, 2, 4, 2, '#5a9a48'); }
      else if (kind === 'timber') { p.r(4, 2, 10, 27, '#8a5e36'); p.r(4, 2, 2, 27, '#a8784a'); p.r(12, 2, 2, 27, '#6a4426'); p.r(2, 2, 14, 3, '#5e3e22'); p.r(2, 26, 14, 3, '#5e3e22'); }
      else if (kind === 'crystal') { p.r(4, 6, 10, 23, '#4a3a6a'); p.r(4, 6, 3, 23, '#6a5a9a'); p.p([5, 6, 9, 0, 13, 6], '#4a3a6a'); p.r(7, 12, 4, 7, '#9ae8ff'); p.r(7, 11, 4, 1, '#e0fcff'); }
      else if (kind === 'ice') { p.p([3, 29, 15, 29, 13, 3, 9, 0, 5, 3], '#a8d8f0'); p.p([5, 3, 9, 0, 9, 29, 3, 29], '#d8f2ff'); p.ln([11, 6, 12, 26], 0.8, '#7ab0d0'); }
      else { p.r(3, 25, 12, 4, '#cfc8b8'); p.r(4, 5, 10, 21, '#f4f0e6'); p.r(4, 5, 2, 21, '#ffffff'); p.r(12, 5, 2, 21, '#d6d0c2'); p.r(7, 5, 1, 21, '#e4dfd2'); p.r(10, 5, 1, 21, '#e4dfd2'); p.r(3, 2, 12, 3, R.trim || '#e8c860'); p.r(3, 25, 12, 1, R.trim || '#e8c860'); }
      sw = 12; break;
    }
    case 'G': {
      // a Lodge statue on a plinth, with the Lodge's colour on it
      P(30); p.r(2, 20, 14, 9, '#9aa4b4'); p.r(2, 20, 14, 2, '#c4ccd8'); p.r(3, 23, 12, 1, R.trim || '#e8c860');
      p.e(9, 13, 5, 6, '#d8dee8'); p.e(9, 6, 3.5, 3.5, '#d8dee8'); p.p([9, 3, 15, 0, 12, 7], '#c4ccd8'); p.p([9, 3, 3, 0, 6, 7], '#c4ccd8'); p.e(7.5, 11, 2, 3, '#eef2f6'); p.r(6, 5, 1, 1, '#2a2a30'); p.e(9, 14, 2, 1.6, R.trim || '#e8a030');
      sw = 14; break;
    }
    case 'k': { P(20); const base = R.rock === 'basalt' ? '#4e4850' : '#a8805a'; p.b(9, 12, 7, 6, base); p.b(5, 15, 4, 3, shade(base, -0.1)); break; }
    case 'A': { P(24); for (const [x0, a, l] of [[9, -1.6, 14], [9, -2.3, 9], [9, -0.8, 10]]) { p.ln([x0, 22, x0 + Math.cos(a) * l, 22 + Math.sin(a) * l], 2, '#e8706a'); p.ci(x0 + Math.cos(a) * l, 22 + Math.sin(a) * l, 1.8, '#f8a890'); } p.e(9, 22, 5, 1.5, '#c8585a'); break; }
    case 'I': {
      // a stalagmite: a knobbly cone in the cave's rock, lit on its left
      P(26); const K = S.K, b = K.face[0];
      p.p([3, 25, 15, 25, 11, 9, 9, 2 + v * 2, 7, 10], b); p.p([3, 25, 8, 25, 8, 6, 7, 10], shade(b, 0.18)); p.p([12, 25, 15, 25, 11, 12], shade(b, -0.2)); p.e(9, 25, 6, 1.5, shade(b, -0.3));
      if (S.cave === 'ice') p.p([8, 6, 9, 2 + v * 2, 10, 7], '#ffffff');
      sw = 10; break;
    }
    case 'U': {
      // a ladder up the rock: two rails and rungs, a little worn
      P(30); for (const x of [4, 13]) { p.r(x, 0, 2, 29, '#8a6a44'); p.r(x, 0, 1, 29, '#a8844e'); }
      for (let y = 3; y < 29; y += 4) { p.r(5, y, 9, 2, '#a8844e'); p.r(5, y + 1, 9, 1, '#6a4a2a'); }
      sw = 14; break;
    }
    case 'l': {
      // a city street lamp: a dark post, a scrolled arm and a warm glass head
      P(32); p.r(7, 6, 3, 25, '#2e3038'); p.r(7, 6, 1, 25, '#5a5e6a'); p.r(5, 28, 7, 3, '#2e3038'); p.r(4, 2, 9, 4, '#2e3038'); p.r(5, 3, 7, 3, '#f8e8a0'); p.r(6, 3, 2, 2, '#ffffff'); p.r(7, 0, 3, 2, '#3a3e48');
      sw = 6; break;
    }
    case 'ω': {
      // a security scanner: dark grey dome on a bracket
      P(20); p.r(6, 2, 5, 3, '#6a6a72');  // bracket
      p.r(6, 5, 5, 1, '#7a7a82');  // bracket edge
      p.e(8.5, 8, 4.5, 3.5, '#5a5a62');  // dome
      p.e(8.5, 8, 3.5, 2.5, '#4a7a9a');  // lens
      p.ci(8.5, 8, 1.5, '#3a6a8a');  // lens center
      sw = 11; break;
    }
    case '∿': {
      // overhead pipes: industrial dark grey
      P(16); p.r(2, 6, 12, 3, '#5a5a62');  // main pipe
      p.r(2, 6, 3, 2, '#6a6a72');  // elbow left
      p.r(11, 6, 3, 2, '#6a6a72');  // elbow right
      p.r(1, 8, 3, 1, '#484850');  // shadow left
      p.r(12, 8, 3, 1, '#484850');  // shadow right
      ax = 8; sw = 12; break;
    }
    case '⊓': {
      // industrial gutter: dark metal with rust
      P(14); p.r(1, 10, 14, 4, '#5a5a62');  // gutter body
      p.r(1, 10, 14, 1, '#6a6a72');  // top edge
      p.r(2, 13, 2, 1, '#8a5a3a');  // rust mark left
      p.r(12, 13, 2, 1, '#8a5a3a');  // rust mark right
      sw = 14; break;
    }
    default: return null;
  }
  const c = p.done(true);
  return WA_PROP[key] = { c, ax: ax + 1, ay: H - 1, sw, sh: 1 };
}
// a counter: timber front, a pale benchtop, ends rounded where the run stops
function waCounterP(p, R, l, r, top) {
  const C = R.counter || ['#8a6a44', '#6a4e30', '#a8865a', '#e8dcc0'];
  const x0 = l ? 2 : 0, x1 = r ? 16 : 18;
  p.r(x0, top + 4, x1 - x0, 23 - top - 4 - 1, C[0]); p.r(x0, top + 4, x1 - x0, 1, C[2]);
  for (let x = x0 + 3; x < x1 - 1; x += 5) p.r(x, top + 6, 1, 23 - top - 8, C[1]);
  p.r(x0 - (l ? 1 : 0), top, x1 - x0 + (l ? 1 : 0) + (r ? 1 : 0), 4, C[3]); p.r(x0, top, x1 - x0, 1, '#ffffff');
}

/* --- walls -------------------------------------------------------------------------------- */
// a pixel of the upper wall: a cornice at the top, then the room's paper
function waPaperPx(R, x, y, wx) {
  const [a, b, pat] = R.paper;
  switch (pat) {
    case 'stripe': return (wx & 7) < 3 ? b : a;
    case 'dots': return ((wx & 7) === 3 && (y & 7) === 3) || ((wx & 7) === 7 && (y & 7) === 7) ? b : a;
    case 'grid': return (wx & 7) === 7 || (y & 7) === 7 ? b : a;
    case 'damask': { const lx = wx & 7, ly = y & 7; return (Math.abs(lx - 3.5) + Math.abs(ly - 3.5) === 3) ? b : a; }
    case 'panel': {
      // vertical wooden panel pattern with crisp lines
      const col = (wx & 15);
      if (col === 0) return b;  // dark line (groove)
      if (col === 1) return a;  // light line (edge)
      return a;  // panel color
    }
    case 'board': return (wx & 3) === 3 ? b : a;
    case 'wave': return (y + Math.round(Math.sin(wx * 0.8) * 1.2)) % 6 === 0 ? b : a;
    case 'leaf': return ((wx * 3 + y * 5) % 11 === 0 || (wx * 7 + y) % 13 === 0) ? b : a;
    case 'rock': { const n = waNoise(wx, y, 8, 81); return n < 0.35 ? b : n > 0.7 ? shade(a, 0.08) : a; }
    case 'hazard': return y > 12 ? (((wx + y) >> 2) & 1 ? '#f8d040' : '#2a2a30') : a;
    case 'shoji': return (wx & 7) === 0 || (y & 7) === 0 ? '#7a5432' : a;
    case 'frost': return (wx * 5 + y * 3) % 17 === 0 ? '#ffffff' : a;
    case 'stars': return (waHash(wx & 63, y, 82) % 29 === 0) ? '#f8e070' : (waHash(wx & 63, y, 83) % 23 === 0 ? '#9a8ac8' : a);
    default: return a;
  }
}
// upper: the half of the back wall drawn in the dark above the room. lower: the half in the wall row itself.
// win: a window in this stretch of wall
// pixel-first: crisp trim line, discrete paper tones, no soft gradients
function waWall(q, R, tx, upper, win) {
  const wx0 = (tx & 7) * 16;
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const wx = wx0 + x;
    let c;
    if (upper) {
      // cornice trim: dark line at top, mid, light edge, then paper
      c = y === 0 ? '#0c0a08' : y === 1 ? R.trim : y === 2 ? shade(R.trim, -0.15) : y === 3 ? R.paper[0] : waPaperPx(R, x, y, wx);
    } else {
      // upper paper, trim rail, panel edge, panel, skirting
      if (y < 5) c = waPaperPx(R, x, y + 16, wx);
      else if (y === 5) c = R.trim;
      else if (y === 6) c = shade(R.trim, -0.2);
      else if (y < 14) {
        // panelling: vertical groove every 8px, panel color with subtle shading on groove
        const groove = (wx & 7) === 0;
        c = groove ? R.panel[1] : (wx & 7) === 1 ? R.panel[2] : R.panel[0];
        // subtle panel highlight on first column of board
        if (y === 7 && (wx & 7) === 2) c = R.panel[2];
      }
      else if (y === 14) c = R.skirt;
      else c = shade(R.skirt, -0.2);
    }
    q.set(x, y, c);
  }
  if (win) {
    // a window across both halves: frame, glass with a sky gradient, glazing bars, a sill
    const top = upper ? 6 : -10;
    for (let y = 0; y < 16; y++) for (let x = 2; x < 14; x++) {
      const wy = y - top; if (wy < 0 || wy > 13) continue;
      let c = x === 2 || x === 13 || wy === 0 ? '#8a6a4a' : x === 8 || wy === 6 ? '#a8865e' : wy < 4 ? '#bfe4f8' : '#a8d8f0';
      if (wy === 13) c = '#e8dcc0';
      if (x === 3 && wy > 0 && wy < 13 && x !== 8) c = shade(c, -0.08);
      if ((x === 4 || x === 5) && wy === 2) c = '#ffffff';
      q.set(x, y, c);
    }
    if (!upper) for (let x = 1; x < 15; x++) q.set(x, 4, x === 1 || x === 14 ? '#c8b898' : '#f4ead4');
  }
}
// the rim round the room: the top of the side and front walls, seen from above
function waRim(q, R, sides) {
  q.rect(0, 0, 16, 16, '#0c0a10');
  const cap = shade(R.panel[1], -0.35), hi = shade(R.panel[0], -0.05);
  if (sides & 2) { q.rect(11, 0, 5, 16, cap); q.rect(11, 0, 1, 16, '#0c0a10'); q.rect(15, 0, 1, 16, hi); }
  if (sides & 8) { q.rect(0, 0, 5, 16, cap); q.rect(4, 0, 1, 16, '#0c0a10'); q.rect(0, 0, 1, 16, hi); }
  if (sides & 1) { q.rect(0, 0, 16, 5, cap); q.rect(0, 4, 16, 1, '#0c0a10'); q.rect(0, 0, 16, 1, hi); }
  if (sides & 4) { q.rect(0, 11, 16, 5, cap); q.rect(0, 11, 16, 1, '#0c0a10'); q.rect(0, 15, 16, 1, hi); }
}
// a rug: border, field and a pattern, its edges found from its neighbours
// pixel-first: crisp border lines, discrete pattern
function waRug(q, F, rug, tx, ty, m, v) {
  waFloor(q, F, tx, ty);
  const [bd, fl, pt] = rug;
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const eN = m & 1 ? y : 99, eE = m & 2 ? 15 - x : 99, eS = m & 4 ? 15 - y : 99, eW = m & 8 ? x : 99, e = Math.min(eN, eE, eS, eW);
    if (e === 0) continue;
    // crisp border and pattern
    let c = e === 1 || e === 3 ? bd : e === 2 ? pt : fl;
    // subtle pattern lines in field: crisp every 6px
    if (e > 3 && ((x % 6 === 0 && (y & 1)) || (y % 6 === 0 && (x & 1)))) c = pt;
    q.set(x, y, c);
  }
  // shadow at bottom edge
  if (m & 4) for (let x = 1; x < 15; x += 2) q.dark(x, 15, 0.2);
}
// the mat at the way out: woven, with a fringe
function waMat(q, F, tx, ty) {
  waFloor(q, F, tx, ty);
  for (let y = 3; y < 14; y++) for (let x = 1; x < 15; x++) q.set(x, y, y === 3 || y === 13 ? '#7a2a22' : ((x + y) & 1) ? '#a83a2e' : '#c04a38');
  for (let x = 1; x < 15; x += 2) { q.set(x, 2, '#e8c860'); q.set(x, 14, '#e8c860'); }
  q.rect(4, 7, 8, 1, '#e8c860'); q.rect(4, 9, 8, 1, '#e8c860');
}
// low furniture drawn into the floor: a table (and the starter table), a waiting bench, a counter run
function waLowProp(q, S, ch, tx, ty, m, onRug) {
  const R = S.Rm, F = S.floorOf(S.mainFloor);
  // a table in the middle of a rug stands on the rug
  if (onRug) waRug(q, F, S.rug, tx, ty, 0, 0); else waFloor(q, F, tx, ty);
  const sh = (x, y, w) => { for (let i = 0; i < w; i++) { q.dark(x + i, y, 0.3); q.dark(x + i, y + 1, 0.15); } };
  if (ch === 'D' || ch === 'O') {
    // a timber table (a lab bench in the lab), joined to its neighbours into one long table
    const lab = S.room === 'lab', top = lab ? ['#e8ecf0', '#b8c0ca', '#ffffff'] : ['#a8784a', '#7a5432', '#c8966a'], l = m & 8, r = m & 2;
    sh(l ? 0 : 2, 14, (l ? 2 : 0) + 12 + (r ? 2 : 0));
    for (let y = 3; y < 12; y++) for (let x = l ? 0 : 2; x < (r ? 16 : 14); x++) q.set(x, y, y === 3 ? top[2] : y > 9 ? top[1] : top[0]);
    if (!l) { q.rect(2, 12, 2, 3, top[1]); q.set(2, 3, top[1]); } if (!r) { q.rect(12, 12, 2, 3, top[1]); q.set(13, 3, top[1]); }
    if (!lab && !l) q.rect(2, 3, 1, 9, '#3a2416'); if (!lab && !r) q.rect(13, 3, 1, 9, '#3a2416');
    if (ch === 'O') { q.rect(5, 6, 6, 3, lab ? '#c8d0da' : '#e8d8b0'); q.rect(5, 6, 6, 1, '#ffffff'); }
    else if (!lab && (tx + ty) % 3 === 0) { q.rect(6, 4, 4, 3, '#e8e4dc'); q.rect(7, 2, 2, 2, '#e84a6a'); q.set(8, 2, '#f8a0b0'); }
  } else if (ch === 'b') {
    sh(1, 13, 14);
    q.rect(1, 4, 14, 3, '#7a9a6a'); q.rect(1, 4, 14, 1, '#9aba88'); q.rect(1, 7, 14, 4, '#5a7a4a'); q.rect(1, 7, 14, 1, '#8aaa78');
    q.rect(2, 11, 2, 3, '#3a3a40'); q.rect(12, 11, 2, 3, '#3a3a40'); q.rect(1, 3, 14, 1, '#2e3e28');
  } else if (ch === 'c') {
    // a counter run: front panels and a benchtop, rounded at each end of the run
    const C = R.counter || ['#8a6a44', '#6a4e30', '#a8865a', '#e8dcc0'], l = m & 8, r = m & 2;
    sh(0, 14, 16);
    for (let y = 2; y < 14; y++) for (let x = 0; x < 16; x++) {
      if ((!l && x < 1) || (!r && x > 14)) continue;
      q.set(x, y, y < 5 ? (y === 2 ? '#ffffff' : C[3]) : y === 5 ? shade(C[3], -0.3) : y === 6 ? C[2] : ((x + tx * 16) % 6 === 0 ? C[1] : C[0]));
    }
    if (!l) q.rect(1, 2, 1, 12, shade(C[0], -0.3)); if (!r) q.rect(14, 2, 1, 12, shade(C[0], -0.3));
  }
}

/* --- cave floors, ice and the hideout ------------------------------------------------------- */
// rock for cave walls (added to the cliff kinds): top [base, shadow, lit, rim, crevice], face, outline, face kind
Object.assign(WA_ROCK, {
  cglow: { top: ['#2c3644', '#222a36', '#3a4656', '#526274', '#12161e'], face: ['#34404e', '#2a3440', '#40505e', '#141a22', '#56687a'], out: '#080a10', kind: 'bands', veg: ['#3a8a7a', '#2a6a5a', '#7af0d8'] },
  clava: { top: ['#3a2c2a', '#2c2220', '#4a3834', '#6a4a40', '#160e0c'], face: ['#4a3430', '#3a2826', '#5a403a', '#1a100e', '#7a5446'], out: '#0c0606', kind: 'bands', veg: ['#c84a1e', '#8a3018', '#f8a040'] },
  cice: { top: ['#a8c8e0', '#8eb2ce', '#c8e0f0', '#ffffff', '#5a7a98'], face: ['#7a9ab8', '#6888a8', '#94b4d0', '#3e5a78', '#e8f6ff'], out: '#243850', kind: 'blocks', snow: true, icy: 1, veg: ['#9ae8ff', '#6ab8e0', '#ffffff'] },
  cout: { top: ['#8a7e6a', '#706654', '#a09480', '#bcb09a', '#3e382c'], face: ['#9a8e78', '#82766a', '#aea28a', '#4a4236', '#c4b8a0'], out: '#2a241c', kind: 'bands', veg: ['#7a8a4a', '#5a6a36', '#a0b064'] },
  ruin: { built: 1, top: ['#9a8060', '#7a6a48', '#b8a080', '#c8b89a', '#4a3620'], face: ['#a8886a', '#8a7652', '#bc9e78', '#584a3a', '#d0b888'], out: '#2a1a0a', kind: 'ashlar', veg: ['#5a7a3a', '#3a5a2a', '#7a9a5a'] },
  brick: { built: 1, top: ['#3a2a2e', '#2e2024', '#4a383c', '#5e484c', '#140c0e'], face: ['#7a3a34', '#6a302a', '#8a463e', '#3a1c18', '#a85a4e'], out: '#100808', kind: 'brick', veg: null },
  concrete: { built: 1, top: ['#4a4a50', '#3c3c42', '#5a5a62', '#707078', '#1e1e22'], face: ['#7a7a80', '#6a6a70', '#8a8a90', '#3a3a40', '#9a9aa0'], out: '#141418', kind: 'slab', veg: null },
  corrugated: { built: 1, top: ['#5a5a62', '#484854', '#6a6a74', '#808088', '#2a2a30'], face: ['#6a7a84', '#5a6a74', '#7a8a94', '#4a5a68', '#8a9aa4'], out: '#1a1a22', kind: 'corrugated', veg: null }
});
const WA_CAVE = {
  glow: { rock: 'cglow', floor: { kind: 'cave', c: ['#2e3844', '#26303a', '#3a4654', '#1a2028'] }, water: 'cave', feats: ['pebbles', 'glowmoss', 'crack', 'puddle'] },
  lava: { rock: 'clava', floor: { kind: 'cave', c: ['#5e4a3c', '#4e3c30', '#705848', '#2e221c'] }, water: 'ash', feats: ['pebbles', 'ember', 'crack', 'cinder'] },
  ice: { rock: 'cice', floor: { kind: 'ice', c: ['#cfe2ee', '#bcd4e6', '#eaf4fa', '#8eaac4'] }, water: 'snow', feats: ['icecrack', 'drift', 'sparkle', 'icecrack'] },
  out: { rock: 'cout', floor: { kind: 'cave', c: ['#a89c88', '#968a76', '#bcb09a', '#6e6454'] }, water: 'red', feats: ['pebbles', 'crack', 'twig', 'pebbles'] },
  ruin: { rock: 'ruin', floor: { kind: 'flags', c: ['#b8a080', '#9a8468', '#ccc0a4', '#7a6848'] }, water: 'red', feats: ['pebbles', 'crack', 'moss', 'fern', 'mortar', 'moss'] },
  base: { rock: 'brick', floor: { kind: 'carpet', c: ['#6a2e3c', '#5a2632', '#c8a040', '#7a3848'] }, water: 'ash', feats: [] },
  base2: { rock: 'concrete', floor: { kind: 'concrete', c: ['#7a7a80', '#6c6c72', '#86868c', '#5e5e64'] }, water: 'ash', feats: ['stain', 'crack'] }
};
WA_WATER.cave = ['#2a5a6a', '#24505e', '#5a9aa8', '#3e7a88', '#0e1c22', '#7ab8c0'];
WA_WATER.pool = ['#5ac0e0', '#4ab0d4', '#a8e8f8', '#7ad0ec', '#2a7a9a', '#ffffff'];
Object.assign(WA_FEAT, {
  glowmoss(q, r, S, f) { for (let i = 0; i < 4; i++) { const x = 2 + (r() * 12 | 0), y = 2 + (r() * 12 | 0); q.set(x, y, '#2a6a5a'); q.set(x + 1, y, (i + f) % 2 ? '#7af0d8' : '#3a9a88'); } },
  icecrack(q, r) { let x = r() * 5 | 0, y = 3 + (r() * 9 | 0); for (let i = 0; i < 14; i++) { q.set(x, y, '#ffffff'); q.set(x, y + 1, '#8eaac4'); x++; if (r() < 0.35) y += r() < 0.5 ? 1 : -1; } },
  moss(q, r) {
    // ruin moss: larger patches, darker green
    const x = 2 + (r() * 10 | 0), y = 3 + (r() * 10 | 0);
    q.rect(x, y, 5, 4, '#4a6a3a');  // dark moss
    q.rect(x + 1, y + 1, 3, 2, '#5a7a4a');  // lighter moss
    q.set(x + 2, y, '#5a7a4a');  // highlights
  },
  fern(q, r) {
    // ruin ferns: feathery fronds
    const x = 3 + (r() * 8 | 0), y = 2 + (r() * 10 | 0);
    q.set(x, y, '#3a5a2a');  // stem
    for (let i = 0; i < 4; i++) {
      q.set(x - 1 - i, y + i, '#5a7a3a');
      q.set(x + 1 + i, y + i, '#5a7a3a');
    }
    q.set(x, y + 4, '#3a5a2a');
  },
  mortar(q, r) {
    // crumbling mortar: ragged lines and dust
    const x = 2 + (r() * 10 | 0), y = 4 + (r() * 8 | 0);
    q.rect(x, y, 6, 1, '#8a7a68');  // mortar line
    for (let i = 0; i < 4; i++) q.set(x + (r() * 6 | 0), y + 1 + (r() * 2 | 0), '#9a8a78');  // dust
  },
  stain(q, r) { const x = 3 + (r() * 8 | 0), y = 4 + (r() * 8 | 0); q.rect(x, y, 5, 3, '#5e5e64'); q.rect(x + 1, y - 1, 3, 1, '#64646a'); q.set(x + 2, y + 1, '#56565c'); }
});
WA_ANIM_FEAT.glowmoss = 1;
// a cave floor cell: flagstones in the cave's colours, now and then a pebble, a crack or a glow
function waCaveFloor(q, S, tx, ty, v, f) {
  waFloor(q, S.floor, tx, ty);
  if (v >= 11 && S.feats.length) { const r = srand(S.seed + v * 13), ft = S.feats[(v + tx) % S.feats.length]; WA_FEAT[ft](q, r, S, f); }
}
// glowing crystals (or ore) growing out of the rock
function waCrystals(q, S, v, f) {
  const r = srand(91 + v * 7), C = S.cave === 'lava' ? ['#ff9a40', '#ffd070', '#c84a1e'] : S.cave === 'ice' ? ['#9ae8ff', '#ffffff', '#5ab0e0'] : S.cave === 'out' || S.cave === 'ruin' ? OPAL.slice(0, 3) : ['#7af0d8', '#d8fff4', '#2aa890'];
  for (let i = 0; i < 3; i++) {
    const x = 3 + (r() * 9 | 0), y = 5 + (r() * 7 | 0), h = 3 + (r() * 3 | 0);
    for (let k = 0; k < h; k++) { q.set(x, y - k, k === h - 1 ? C[1] : C[0]); q.set(x + 1, y - k + 1, C[2]); }
    q.set(x - 1, y + 1, '#08080c'); q.set(x + 2, y + 1, '#08080c');
    if ((i + f) % 2 === 0) q.set(x, y - h, '#ffffff');
  }
}
// a cave mouth: the floor brightening towards daylight
function waMouth(q, S, tx, ty) { waFloor(q, S.floor, tx, ty); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) q.mix(x, y, '#fff6dc', 0.5 - y * 0.02); }
// a hole down with the top of a ladder in it
function waHole(q, S, tx, ty) {
  waFloor(q, S.floor, tx, ty);
  for (let y = 3; y < 15; y++) for (let x = 2; x < 14; x++) { const e = Math.min(x - 2, 13 - x, y - 3, 14 - y); q.set(x, y, e === 0 ? S.K.out : e === 1 && y < 6 ? S.K.face[3] : '#08080c'); }
  for (const x of [5, 10]) for (let y = 4; y < 14; y++) q.set(x, y, '#8a6a44');
  for (let y = 6; y < 14; y += 3) for (let x = 5; x < 11; x++) q.set(x, y, '#a8844e');
}

/* --- the city: paving, kerbs, road markings, crossings, planters ------------------------------ */
function waPave(q, S, tx, ty, m, mr, v) {
  // square slabs with crisp grout lines, jacaranda flowers; crisp kerbs and edging
  // pixel-first: discrete slab tones, 1px grout, crisp kerb definition
  const C = ['#c6c2ba', '#b2aea6', '#d6d3cc', '#a29e96'];
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const lx = (x + (ty & 1) * 4) & 7;
    // grout lines: dark grid
    if (y === 7 || y === 15 || lx === 7) q.set(x, y, C[1]);
    // grout edges: light lines
    else if (y === 0 || y === 8 || lx === 0) q.set(x, y, C[2]);
    // slab interior
    else q.set(x, y, C[0]);
  }
  // jacaranda blossoms: purple/pink petals (rare)
  if (v === 1 || v === 4) {
    const r = srand(v * 31 + tx);
    for (let i = 0; i < 3; i++) {
      const x = 2 + (r() * 12 | 0), y = 2 + (r() * 12 | 0);
      q.set(x, y, '#9a4a8a');  // purple
      q.set(x + 1, y, '#c86ab8');  // lighter purple
    }
  }
  if (v === 2) {
    q.rect(5, 10, 3, 1, C[3]);
    q.set(7, 11, C[3]);
  }
  const side = (bit, f) => { if (!(m & bit)) return; for (let i = 0; i < 16; i++) f(i); };
  // road on that side: crisp kerb with 2-tone definition
  side(1, i => { if (!(mr & 1)) return; q.set(i, 0, '#f0eee8'); q.set(i, 1, '#7a7870'); });
  side(4, i => { if (!(mr & 4)) return; q.set(i, 14, '#f0eee8'); q.set(i, 15, '#6a6860'); });
  side(8, i => { if (!(mr & 8)) return; q.set(0, i, '#7a7870'); q.set(1, i, '#f0eee8'); });
  side(2, i => { if (!(mr & 2)) return; q.set(14, i, '#f0eee8'); q.set(15, i, '#6a6860'); });
  // garden on that side: discrete stone edging
  side(1, i => { if (mr & 1) return; q.set(i, 0, '#8a8682'); });
  side(4, i => { if (mr & 4) return; q.set(i, 15, '#8a8682'); });
  side(8, i => { if (mr & 8) return; q.set(0, i, '#8a8682'); });
  side(2, i => { if (mr & 2) return; q.set(15, i, '#8a8682'); });
}
// road: asphalt with gutters, dashed centre lines, and crossings
// pixel-first: discrete asphalt tones, crisp line markings
function waRoad(q, tx, ty, m, mid, zebra) {
  // asphalt base with discrete tones
  const hash = waHash((tx & 7) * 16, (ty & 7) * 16, 91);
  const baseTone = [(hash >> 2) % 3];
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const n = waHash((tx & 7) * 16 + x, (ty & 7) * 16 + y, 91) % 7;
    q.set(x, y, n < 2 ? '#5e5e66' : n < 5 ? '#6a6a72' : '#7a7a82');
  }
  // gutters: dark lines along edges
  if (m & 1) q.rect(0, 0, 16, 2, '#484850');
  if (m & 4) q.rect(0, 14, 16, 2, '#484850');
  if (m & 8) q.rect(0, 0, 2, 16, '#484850');
  if (m & 2) q.rect(14, 0, 2, 16, '#484850');
  // zebra crossing: white stripes
  if (zebra === 1) for (const x of [1, 6, 11]) q.rect(x, 1, 4, 14, '#f4f2ee');
  else if (zebra === 2) for (const y of [1, 6, 11]) q.rect(1, y, 14, 4, '#f4f2ee');
  // centre line: dashed yellow
  else if (mid === 1) { for (let y = 2; y < 14; y += 3) q.set(15, y, '#f0d840'); }
  else if (mid === 2) { for (let x = 2; x < 14; x += 3) q.set(x, 15, '#f0d840'); }
  else if (mid === 3) { for (let y = 2; y < 14; y += 3) q.set(0, y, '#f0d840'); }
  else if (mid === 4) { for (let x = 2; x < 14; x += 3) q.set(x, 0, '#f0d840'); }
}
// a raised timber planter full of flowers (in a garden, just the flowers)
// pixel-first: crisp wood edges, discrete flower colors
function waPlanter(q, S, v, f) {
  const C = ['#c6c2ba', '#b2aea6', '#d6d3cc'];
  // paving
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    q.set(x, y, y === 7 || y === 15 || (x & 7) === 7 ? C[1] : C[0]);
  }
  // planter box: dark wood
  q.rect(1, 3, 14, 12, '#8a5a34');
  q.rect(1, 3, 14, 1, '#a8744c');  // top edge
  q.rect(1, 13, 14, 2, '#6a4426');  // bottom/shadow
  q.rect(2, 4, 12, 8, '#5a3a2a');  // soil interior
  // flowers: discrete color pairs
  const r = srand(301 + v * 7);
  const flowers = [
    ['#a07ac8', '#f4d840'],  // purple + yellow
    ['#e84a5a', '#f8d840'],  // red + yellow
    ['#f8c840', '#d87020'],  // orange + dark
    ['#ffffff', '#f4d840']   // white + yellow
  ];
  for (let i = 0; i < 6; i++) {
    const [petal, center] = flowers[(i + v) % 4];
    const x = 3 + (r() * 10 | 0), y = 5 + (r() * 6 | 0);
    q.set(x, y + 1, '#5a8a4a');  // stem
    q.set(x - 1, y, petal);       // left petal
    q.set(x + 1, y, petal);       // right petal
    q.set(x, y - 1, petal);       // top petal
    q.set(x, y, center);          // center
  }
  // soil texture
  for (let x = 2; x < 14; x += 3) q.set(x, 12, '#6a9a4a');
  // shadow at bottom edge
  for (let x = 1; x < 15; x++) q.dark(x, 15, 0.2);
}
WA_TREE_SPEC.jacaranda = { trunk: ['#6a4a38', '#4a3426', '#8a6a52'], canopy: ['#7a5ac0', '#9a76d8', '#c4a4f0'], lobes: 5, lr: 4.6, reach: 7, blossom: ['#e0d0ff', null, '#6a4aa8'], dark: 1 };

/* --- cells indoors and underground ---------------------------------------------------------- */
const WA_FLOORCHARS = { _: 1, '-': 1, g: 1, q: 1, u: 1, Q: 1 };
const WA_INDOOR_CUT = new Set(['#d4a46a', '#bc8c54'].map(c => waRGB(c).join()));
function waEntryIn(S, w, tx, ty) {
  const t = (dx, dy) => w.tile(tx + dx, ty + dy), ch = t(0, 0), h = waHash(tx, ty, S.seed), R = S.Rm;
  const inside = (x, y) => x >= 0 && y >= 0 && x < w.w && y < w.h;
  const E2 = (key, frames, draw, extra) => Object.assign({ key, frames, draw, img: [] }, extra || {});
  if (!inside(tx, ty)) {
    // above the back wall: its upper half; round the sides and front of the room: the top of the walls
    if (ty === -1 && tx >= 0 && tx < w.w) { const win = w.grid[0][tx] === 'W'; return E2('wu' + (tx & 7) + (win ? 'w' : ''), 1, q => waWall(q, R, tx, true, win)); }
    const room = (x, y) => inside(x, y) || (y === -1 && x >= 0 && x < w.w);
    let sides = (room(tx, ty - 1) ? 1 : 0) | (room(tx + 1, ty) ? 2 : 0) | (room(tx, ty + 1) ? 4 : 0) | (room(tx - 1, ty) ? 8 : 0);
    if (!sides) sides = (room(tx + 1, ty - 1) || room(tx + 1, ty + 1) ? 2 : 0) | (room(tx - 1, ty - 1) || room(tx - 1, ty + 1) ? 8 : 0);
    return E2('rim' + sides, 1, q => { if (sides) waRim(q, R, sides); else q.rect(0, 0, 16, 16, '#0c0a10'); });
  }
  const F = S.floorOf(WA_FLOORCHARS[ch] ? ch : S.mainFloor);
  // the wall's foot throws a shadow along the top of the floor, and the side walls a narrower one
  const wallish = c => c === 'w' || c === 'W';
  const skirt = q => {
    if (ty === 1 || wallish(t(0, -1))) for (let x = 0; x < 16; x++) { q.dark(x, 0, 0.38); q.dark(x, 1, 0.24); q.dark(x, 2, 0.12); q.dark(x, 3, 0.05); }
    if (tx === 0) for (let y = 0; y < 16; y++) { q.dark(0, y, 0.3); q.dark(1, y, 0.12); }
    if (tx === w.w - 1) for (let y = 0; y < 16; y++) q.dark(15, y, 0.18);
  };
  const sk = (ty === 1 || wallish(t(0, -1)) ? 1 : 0) + (tx === 0 ? 2 : 0) + (tx === w.w - 1 ? 4 : 0);
  const fkey = 'f' + (S.floorKey(ch)) + (tx & 7) + ',' + (ty & 7) + '.' + sk;
  const floorDraw = q => { waFloor(q, F, tx, ty); skirt(q); };
  if (ch === 'w' || ch === 'W') return E2('wl' + (tx & 7) + (ch === 'W' ? 'w' : ''), 1, q => waWall(q, R, tx, false, ch === 'W'));
  if (WA_FLOORCHARS[ch]) return E2(fkey, 1, floorDraw);
  // props in the wall row stand against the wall
  const base = ty === 0 ? (q => waWall(q, R, tx, false, false)) : floorDraw, bkey = ty === 0 ? 'wl' + (tx & 7) : fkey;
  switch (ch) {
    case 'r': { const m = (t(0, -1) !== 'r' ? 1 : 0) | (t(1, 0) !== 'r' ? 2 : 0) | (t(0, 1) !== 'r' ? 4 : 0) | (t(-1, 0) !== 'r' ? 8 : 0); return E2('rug' + fkey + m, 1, q => { waRug(q, F, S.rug, tx, ty, m, h & 3); skirt(q); }); }
    case 'M': return E2('mat' + fkey, 1, q => { waMat(q, F, tx, ty); skirt(q); });
    case 'D': case 'O': case 'b': case 'c': {
      const same = c => ch === 'b' ? c === 'b' : ch === 'c' ? c === 'c' || c === 'H' : c === 'D' || c === 'O';
      const m = (same(t(1, 0)) ? 2 : 0) | (same(t(-1, 0)) ? 8 : 0), rug = [t(0, -1), t(1, 0), t(0, 1), t(-1, 0)].filter(c => c === 'r').length >= 2;
      return E2('lp' + ch + fkey + m + (rug ? 'r' : ''), 1, q => { waLowProp(q, S, ch, tx, ty, m, rug); skirt(q); });
    }
    case 'a': return E2('op' + fkey, 2, (q, f) => { floorDraw(q); waCrystals(q, { cave: 'out' }, h & 7, f); for (let x = 3; x < 13; x++) q.dark(x, 13, 0.3); }, { ph: h & 1 });
    case '~': {
      let m = 0; const mat = [], fc = F.c[0];
      const side = [[0, -1], [1, 0], [0, 1], [-1, 0]];
      for (let i = 0; i < 4; i++) { const c = t(side[i][0], side[i][1]); if (c !== '~') { m |= 1 << i; mat[i] = wallish(c) ? R.skirt : fc; } else mat[i] = null; }
      for (const [bit, a, b, dx, dy] of [[16, 0, 1, 1, -1], [32, 1, 2, 1, 1], [64, 2, 3, -1, 1], [128, 3, 0, -1, -1]]) if (!(m & (1 << a)) && !(m & (1 << b)) && t(dx, dy) !== '~') { m |= bit; mat[a] = mat[a] || fc; mat[b] = mat[b] || fc; }
      return E2('w' + (h & 7) + '.' + m + '.' + mat.join(), 4, (q, f) => waWater(q, S, m, mat, h & 7, f));
    }
    case 'R': {
      const Rk = c => c === 'R';
      let open = (Rk(t(0, -1)) ? 0 : 1) | (Rk(t(1, 0)) ? 0 : 2) | (Rk(t(0, 1)) ? 0 : 4) | (Rk(t(-1, 0)) ? 0 : 8);
      if ((open & 4) && !(open & 8) && Rk(t(-1, 1))) open |= 256; if ((open & 4) && !(open & 2) && Rk(t(1, 1))) open |= 512;
      return E2('rk' + (tx & 7) + ',' + (ty & 7) + '.' + open, 1, q => waRock(q, S, tx, ty, open, 0));
    }
  }
  const prop = waProp(S, ch, h % 3);
  if (prop) return E2(bkey, 1, base, { obj: prop, tree: 1 });
  // anything else (the Sanctuary burrow ...) is the other module's tile, its floor cut away, on this floor
  return E2('k' + ch + bkey, 1, q => { base(q); q.blit(waKeyed(ch, 0, 0, WA_INDOOR_CUT), 0, 0); });
}
function waEntryCave(S, w, tx, ty) {
  const t = (dx, dy) => w.tile(tx + dx, ty + dy), ch = t(0, 0), h = waHash(tx, ty, S.seed);
  const E2 = (key, frames, draw, extra) => Object.assign({ key, frames, draw, img: [] }, extra || {});
  const wall = c => c === '^' || c === 'Y' || c === 'C' || c === '3';
  const shN = !wall(ch) && wall(t(0, -1));
  const sh = q => { if (shN) for (let x = 0; x < 16; x++) { q.dark(x, 0, 0.5); q.dark(x, 1, 0.38); q.dark(x, 2, 0.24); q.dark(x, 3, 0.12); if ((x * 7 + tx) % 5) q.dark(x, 4, 0.05); } };
  const fk = (tx & 7) + ',' + (ty & 7) + (shN ? 's' : '');
  const v = h & 15;
  const floor = (q, f) => { waCaveFloor(q, S, tx, ty, v, f || 0); sh(q); };
  const ffr = v >= 11 && S.feats.length && WA_ANIM_FEAT[S.feats[(v + tx) % S.feats.length]] ? 2 : 1;
  if (wall(ch)) {
    let open = (wall(t(0, -1)) ? 0 : 1) | (wall(t(1, 0)) ? 0 : 2) | (wall(t(0, 1)) ? 0 : 4) | (wall(t(-1, 0)) ? 0 : 8);
    if (!(open & 3) && !wall(t(1, -1))) open |= 16; if (!(open & 9) && !wall(t(-1, -1))) open |= 128;
    if ((open & 4) && !(open & 8) && wall(t(-1, 1))) open |= 256; if ((open & 4) && !(open & 2) && wall(t(1, 1))) open |= 512;
    const feat = !open && S.K.veg && (h & 7) === 0 ? 1 + ((h >>> 3) % 50) : 0, rk = 'r' + (tx & 7) + ',' + (ty & 7) + '.' + open + '.' + feat;
    if (ch === 'Y') return E2(rk + 'Y' + (h & 7), 2, (q, f) => { waRock(q, S, tx, ty, open, feat); waCrystals(q, S, h & 7, f); }, { ph: h & 1 });
    if (ch === '3') return E2(rk + '3' + (h & 3), 1, q => { waRock(q, S, tx, ty, open, 0); waOchre(q, h & 3); });
    return E2(rk, 1, q => waRock(q, S, tx, ty, open, feat));
  }
  switch (ch) {
    case ':': return E2('c' + fk + '.' + v, ffr, floor, { ph: h & 1 });
    case 'e': return E2('e' + fk, 1, q => { waMouth(q, S, tx, ty); sh(q); });
    case 'N': return E2('n' + fk, 1, q => { waHole(q, S, tx, ty); sh(q); });
    case 'U': return E2('c' + fk + '.0', 1, q => { waCaveFloor(q, S, tx, ty, 0, 0); sh(q); }, { obj: waProp(S, 'U', 0), tree: 1 });
    case 'I': return E2('c' + fk + '.0', 1, q => { waCaveFloor(q, S, tx, ty, 0, 0); sh(q); }, { obj: waProp(S, 'I', h % 3), tree: 1 });
    case '%': {
      const m = (t(0, -1) !== '%' ? 1 : 0) | (t(1, 0) !== '%' ? 2 : 0) | (t(0, 1) !== '%' ? 4 : 0) | (t(-1, 0) !== '%' ? 8 : 0);
      return E2('lv' + (tx & 7) + ',' + (ty & 7) + '.' + m, 4, (q, f) => waLava(q, S, m, tx & 7, ty & 7, f));
    }
    case '~': {
      let m = 0; const mat = [], fc = S.floor.c[0];
      const side = [[0, -1], [1, 0], [0, 1], [-1, 0]];
      for (let i = 0; i < 4; i++) { const c = t(side[i][0], side[i][1]); if (c !== '~') { m |= 1 << i; mat[i] = wall(c) ? S.K.face[3] : fc; } else mat[i] = null; }
      for (const [bit, a, b, dx, dy] of [[16, 0, 1, 1, -1], [32, 1, 2, 1, 1], [64, 2, 3, -1, 1], [128, 3, 0, -1, -1]]) if (!(m & (1 << a)) && !(m & (1 << b)) && t(dx, dy) !== '~') { m |= bit; mat[a] = mat[a] || fc; mat[b] = mat[b] || fc; }
      return E2('w' + (h & 7) + '.' + m + '.' + mat.join(), 4, (q, f) => waWater(q, S, m, mat, h & 7, f));
    }
    case 'c': case 'D': { const same = c => c === ch; const m = (same(t(1, 0)) ? 2 : 0) | (same(t(-1, 0)) ? 8 : 0); return E2('lp' + ch + fk + m, 1, q => { waLowProp(q, S, ch, tx, ty, m); sh(q); }); }
    case 'P': return E2('c' + fk + '.0', 1, q => { waCaveFloor(q, S, tx, ty, 0, 0); sh(q); }, { obj: waProp(S, 'P', 0), tree: 1 });
  }
  // the hideout's seats, crates and cages, the ruin's pillars and stones: their tiles over this floor
  const fr = ch === '%' ? 4 : 1;
  return E2('k' + ch + fk, fr, (q, f) => { waCaveFloor(q, S, tx, ty, 0, 0); sh(q); q.blit(waKeyed(ch, 0, 0), 0, 0); });
}
// ochre paintings on the old rock: hands, a goanna, dots
function waOchre(q, v) {
  const C = ['#c8582a', '#f2e4c8', '#a83a1e'];
  if (v === 0) { for (const [x, y] of [[4, 7], [10, 8]]) { q.rect(x, y + 2, 3, 3, C[1]); for (let i = 0; i < 4; i++) q.set(x - 1 + i + (i > 1 ? 1 : 0), y + (i === 0 || i === 3 ? 1 : 0), C[1]); } }
  else if (v === 1) { q.rect(5, 8, 7, 2, C[0]); q.rect(3, 9, 2, 1, C[0]); q.rect(12, 9, 3, 1, C[0]); q.set(6, 7, C[0]); q.set(6, 10, C[0]); q.set(10, 7, C[0]); q.set(10, 10, C[0]); for (let x = 5; x < 12; x += 2) q.set(x, 8, C[1]); }
  else { for (let i = 0; i < 9; i++) q.set(3 + (i * 5) % 11, 6 + (i * 3) % 7, i & 1 ? C[1] : C[2]); }
}

/* --- per map: which tile goes where, worked out once per cell and kept --------------- */
const WA_GRASSY = c => c === '.' || c === ',' || c === '*' || c === 'T' || c === 'L' || c === 'o' || c === 'S' || c === 'f' || c === 'v' || c === '{' || c === '$' || c === '5' || c === '2' || c === 'i' || c === ';';
const WA_PATHY = c => c === '=' || c === 'd' || c === 'n' || c === '≡' || c === '!' || c === '/' || c === '|' || c === 'y';
const WA_WET = c => c === '~' || c === 'y' || c === 'ε' || c === '0';
const WA_ROCKY = c => c === 'R' || c === '3';
const WA_C = { grid: null, w: 0, h: 0, M: 12, ent: null, chs: null, img: {} };
function waBuild(key, f, make, post) {
  const k = key + '|' + f;
  let c = WA_C.img[k];
  if (!c) { const q = new WaPix(); make(q, f); c = WA_C.img[k] = q.canvas(); if (post) post(c.getContext('2d')); }
  return c;
}
// what a cell needs: the key for its picture, how many frames it has, how to draw it, and any tree or scenery on it
// Jacaranda City: paving with kerbs, roads with their markings and crossings, lamps and planters
function waEntryCity(S, w, tx, ty) {
  const t = (dx, dy) => w.tile(tx + dx, ty + dy), ch = t(0, 0), h = waHash(tx, ty, S.seed);
  const E2 = (key, frames, draw, extra) => Object.assign({ key, frames, draw, img: [] }, extra || {});
  const road = c => c === 'h' || c === 'z';
  const pave = c => c === '=' || c === '#' || c === '+' || c === 'l' || c === 'S' || c === 'v' || c === 'm' || c === 'α' || c === '*' || c === '≡';
  const side = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  if (ch === '=' || ch === '#' || ch === '+' || ch === 'l') {
    let m = 0, mr = 0;
    for (let i = 0; i < 4; i++) { const c = t(side[i][0], side[i][1]); if (!pave(c)) { m |= 1 << i; if (road(c)) mr |= 1 << i; } }
    const v = (h >>> 4) % 6;
    return E2('pv' + (ty & 1) + v + '.' + m + '.' + mr, 1, q => waPave(q, S, tx, ty, m, mr, v), ch === 'l' ? { obj: waProp(S, 'l', 0), tree: 1, lamp: 1 } : null);
  }
  if (road(ch)) {
    let m = 0; for (let i = 0; i < 4; i++) if (!road(t(side[i][0], side[i][1]))) m |= 1 << i;
    const run = (dx, dy) => { let a = 0, b = 0; while (a < 6 && road(t(-dx * (a + 1), -dy * (a + 1)))) a++; while (b < 6 && road(t(dx * (b + 1), dy * (b + 1)))) b++; return [a, b]; };
    const [l, r] = run(1, 0), [u, d] = run(0, 1), wx = l + r + 1, wy = u + d + 1;
    let mid = 0;
    if (wx <= 4 && wy > 4 && !(wx & 1) && (ty & 1)) mid = l === wx / 2 - 1 ? 1 : l === wx / 2 ? 3 : 0;
    else if (wy <= 4 && wx > 4 && !(wy & 1) && (tx & 1)) mid = u === wy / 2 - 1 ? 2 : u === wy / 2 ? 4 : 0;
    const zebra = ch === 'z' ? (t(-1, 0) === 'z' || t(1, 0) === 'z' ? 1 : 2) : 0;
    return E2('rd' + m + '.' + mid + '.' + zebra + (tx & 7) + (ty & 7), 1, q => waRoad(q, tx, ty, m, mid, zebra));
  }
  if (ch === '*') {
    let n = 0; for (let i = 0; i < 4; i++) if (pave(t(side[i][0], side[i][1])) || road(t(side[i][0], side[i][1]))) n++;
    if (n >= 2) return E2('pl' + (h & 3), 2, (q, f) => waPlanter(q, S, h & 3, f), { ph: h & 1 });
  }
  return null;
}
function waEntry(S, w, tx, ty) {
  if (S.kind === 'in') return waEntryIn(S, w, tx, ty);
  if (S.kind === 'cave') return waEntryCave(S, w, tx, ty);
  if (S.city) { const e = waEntryCity(S, w, tx, ty); if (e) return e; }
  const t = (dx, dy) => w.tile(tx + dx, ty + dy), ch = t(0, 0), h = waHash(tx, ty, S.seed);
  const shN = !WA_ROCKY(ch) && WA_ROCKY(t(0, -1)) ? 1 : 0;
  const shade4 = q => {
    if (!shN) return;
    // the cliff above throws its shadow over the top of this tile, with a little scree at its foot
    for (let x = 0; x < 16; x++) { const k = (x * 7 + tx * 3) % 5; q.dark(x, 0, 0.5); q.dark(x, 1, 0.4); q.dark(x, 2, 0.28); q.dark(x, 3, 0.16); if (k) q.dark(x, 4, 0.08); if (k > 2) q.dark(x, 5, 0.04); }
    const r = srand(h), F = S.K.face;
    for (let i = 0; i < 2 + (h & 1); i++) { const x = 1 + (r() * 13 | 0), y = 1 + (r() * 3 | 0); q.set(x, y, shade(F[0], -0.2)); q.set(x + 1, y, shade(F[2], -0.1)); q.set(x, y + 1, shade(F[1], -0.4)); }
  };
  const E = (key, frames, draw, extra) => Object.assign({ key: key + (shN ? 's' : ''), frames, draw: (q, f) => { draw(q, f); shade4(q); }, img: [] }, extra || {});
  switch (ch) {
    case '.': case '#': case '+': {
      const v = h & 15, ft = waFeatOf(S, v);
      return E('g' + v, ft && WA_ANIM_FEAT[ft] ? 2 : 1, (q, f) => waGround(q, S, v, f), { ph: h >>> 8 & 7 });
    }
    case ',': {
      const v = h & 3, open = (t(-1, 0) !== ',' ? 1 : 0) | (t(1, 0) !== ',' ? 2 : 0) | (t(0, 1) !== ',' ? 4 : 0);
      return E('t' + v + '.' + open, S.tall === 'spinifex' ? 1 : 2, (q, f) => waTall(q, S, v, f, open, 0), { ph: (tx >> 1) + (ty >> 2), tips: t(0, -1) !== ',' ? waTipsImg(S, h & 1) : null });
    }
    case '=': case 'd': case 'n': {
      const v = (h >>> 4) % 5, pa = c => WA_PATHY(c) || c === '+', G = WA_GRASSY;
      const n = t(0, -1), e = t(1, 0), s = t(0, 1), wv = t(-1, 0);
      let m = 0;
      if (S.board && ch === '=') m = (!pa(n) ? 1 : 0) | (!pa(e) ? 2 : 0) | (!pa(s) ? 4 : 0) | (!pa(wv) ? 8 : 0);
      else {
        m = (G(n) ? 1 : 0) | (G(e) ? 2 : 0) | (G(s) ? 4 : 0) | (G(wv) ? 8 : 0);
        if (!(m & 3) && G(t(1, -1))) m |= 16; if (!(m & 6) && G(t(1, 1))) m |= 32; if (!(m & 12) && G(t(-1, 1))) m |= 64; if (!(m & 9) && G(t(-1, -1))) m |= 128;
      }
      const vr = pa(n) || pa(s), hr = pa(e) || pa(wv), o = vr && !hr ? 1 : hr && !vr ? 2 : (S.board ? (pa(n) && pa(s) ? 1 : 2) : 0);
      const anim = S.path === 'mud' && (v === 1 || v === 3) && ch !== 'n';
      return E('p' + ch + v + '.' + m + '.' + o, anim ? 2 : 1, (q, f) => waPath(q, S, ch, v, m, o, f), { ph: h >>> 9 & 7 });
    }
    case '~': case 'ε': case '0': {
      let m = 0; const mat = [];
      const side = [[0, -1], [1, 0], [0, 1], [-1, 0]];
      for (let i = 0; i < 4; i++) { const c = t(side[i][0], side[i][1]); if (!WA_WET(c)) { m |= 1 << i; mat[i] = waBankCol(S, c); } else mat[i] = null; }
      for (const [bit, a, b, dx, dy] of [[16, 0, 1, 1, -1], [32, 1, 2, 1, 1], [64, 2, 3, -1, 1], [128, 3, 0, -1, -1]]) {
        if (!(m & (1 << a)) && !(m & (1 << b)) && !WA_WET(t(dx, dy))) { m |= bit; mat[a] = mat[a] || waBankCol(S, t(dx, dy)); mat[b] = mat[b] || mat[a]; }
      }
      const v = h & 7;
      // a moored boat sits on this map's water; a mineral spring steams over it
      if (ch === 'ε') return E('wb' + v + '.' + m + '.' + mat.join(), 4, (q, f) => { waWater(q, S, m, mat, v, f); q.blit(waKeyed('ε', 0, 0), 0, 0); });
      if (ch === '0') return E('ws' + v + '.' + m + '.' + mat.join(), 4, (q, f) => waWater(q, S, m, mat, v, f), { post: g => TOWN2_DRAW['0'][1]((x, y, w, hh, col) => { g.fillStyle = col; g.fillRect(x, y, w, hh); }) });
      return E('w' + v + '.' + m + '.' + mat.join(), 4, (q, f) => waWater(q, S, m, mat, v, f));
    }
    case '%': {
      const m = (t(0, -1) !== '%' ? 1 : 0) | (t(1, 0) !== '%' ? 2 : 0) | (t(0, 1) !== '%' ? 4 : 0) | (t(-1, 0) !== '%' ? 8 : 0);
      return E('lv' + (tx & 7) + ',' + (ty & 7) + '.' + m, 4, (q, f) => waLava(q, S, m, tx & 7, ty & 7, f));
    }
    case 'R': {
      const R = c => WA_ROCKY(c);
      let open = (R(t(0, -1)) ? 0 : 1) | (R(t(1, 0)) ? 0 : 2) | (R(t(0, 1)) ? 0 : 4) | (R(t(-1, 0)) ? 0 : 8);
      if (!(open & 3) && !R(t(1, -1))) open |= 16; if (!(open & 9) && !R(t(-1, -1))) open |= 128;
      if ((open & 4) && !(open & 8) && R(t(-1, 1))) open |= 256; if ((open & 4) && !(open & 2) && R(t(1, 1))) open |= 512;
      let all8 = !open; if (all8) for (const [dx, dy] of [[1, 1], [-1, 1]]) if (!R(t(dx, dy))) all8 = false;
      const feat = !open && (h & 3) === 0 ? 1 + ((h >>> 3) % 50) : 0;
      let obj = null;
      if (all8 && S.decoR.length && (h >>> 12) % 100 < 6) obj = waObj(S, S.decoR[(h >>> 20) % S.decoR.length], (h >>> 16) % 3);
      return E('r' + (tx & 7) + ',' + (ty & 7) + '.' + open + '.' + feat, 1, q => waRock(q, S, tx, ty, open, feat), { obj });
    }
    case 'T': {
      const v = h & 7, T = c => c === 'T';
      const edge = !T(t(0, -1)) || !T(t(1, 0)) || !T(t(0, 1)) || !T(t(-1, 0));
      let name;
      if (edge && S.decoT.length && (h >>> 8) % 100 < 7) name = S.decoT[(h >>> 20) % S.decoT.length];
      else name = edge ? S.trees[(h >>> 4) % S.trees.length] : S.filler + '*';
      const bs = waBaseOf(t); return E('g' + bs + v, 1, q => waBase(q, S, bs, v), { obj: waObj(S, name, (h >>> 16) % 3), tree: 1, jx: ((h >>> 24) % 5) - 2, jy: ((h >>> 28) % 3) - 1 });
    }
    case 'o': {
      const v = h & 7, bs = waBaseOf(t);
      return E('g' + bs + v, 1, q => waBase(q, S, bs, v), { obj: waObj(S, 'boulders', (h >>> 5) % 3), low: 1 });
    }
    case 'L': { const v = h & 7, l = t(-1, 0) === 'L', rr = t(1, 0) === 'L'; return E('L' + v + (l ? 1 : 0) + (rr ? 1 : 0), 1, q => waLedge(q, S, v, l, rr)); }
    case '*': { const v = h & 7; return E('f' + v, 2, (q, f) => waFlowerBed(q, S, v, f), { ph: h >>> 8 & 3 }); }
    case '}': { const v = h & 7; return E('b' + v, 1, q => waBurnt(q, S, v)); }
    case '1': {
      // salt crust, with the ground creeping over its edges
      const v = h & 7, G = c => c === '.' || c === ',' || c === '#' || c === '+';
      const m = (G(t(0, -1)) ? 1 : 0) | (G(t(1, 0)) ? 2 : 0) | (G(t(0, 1)) ? 4 : 0) | (G(t(-1, 0)) ? 8 : 0);
      return E('s' + v + '.' + m, 1, q => { waSalt(q, S, v); waFringe(q, S, m, v); });
    }
  }
  // everything else is another module's tile: its picture with the grass cut away, over this map's own ground
  let v = 0;
  if (ch === 'g' || ch === 'q' || ch === 'u') v = ((tx * 5 + ty * 3) % 3 === 0) ? 1 : 0;
  const bs = waBaseOf(t), gv = h & 7;
  return E('k' + ch + v + bs + gv, ch === 'a' ? 2 : 1, (q, f) => { waBase(q, S, bs, gv); q.blit(waKeyed(ch, f, v), 0, 0); });
}
// what ground lies around a cell: most of its neighbours decide (burnt, salt, a path, sand), else plain ground
function waBaseOf(t) {
  const n = { b: 0, s: 0, p: 0, n: 0 };
  for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) { const c = t(dx, dy); if (c === '}') n.b++; else if (c === '1') n.s++; else if (c === '=' || c === 'd') n.p++; else if (c === 'n') n.n++; }
  let best = 'g', bn = 1;
  for (const k in n) if (n[k] > bn) { best = k; bn = n[k]; }
  return best;
}
function waBase(q, S, bs, v) {
  if (bs === 'b') waBurnt(q, S, v); else if (bs === 's') waSalt(q, S, v);
  else if (bs === 'p' && S.city) waPave(q, S, 0, 0, 0, 0, v % 6);
  else if (bs === 'p') waPath(q, S, S.reg === 'red' || S.reg === 'gold' || S.reg === 'opal' || S.reg === 'gibber' ? 'd' : '=', v % 5, 0, 0, 0);
  else if (bs === 'n') waPath(q, S, 'n', v % 5, 0, 0, 0);
  else waGround(q, S, v, 0);
}
// another module's tile drawn with key-coloured grass and paths, the key (and the old water) then cut away
THEMES.wa_key = Object.assign({}, THEMES.lush, { g: '#ff00ff', gd: '#ff00ff', gl: '#ff00ff', path: '#ff00ff', pathD: '#ff00ff', pathL: '#ff00ff' });
// cave tiles drawn on a key-coloured floor too (the hideout's seats and crates, the ruin's pillars)
CAVE_PAL.wa_key = { floor: '#ff00ff', speck: '#ff00ff', wall: '#ff00ff', face: '#ff00ff', hi: '#ff00ff', glow: '#ff00ff', light: '#ff00ff' };
const WA_KEYED = {};
const WA_OLDWATER = new Set(['#4ba5e5', '#459fdf', '#8fd0f6', '#6ab8ee', '#ffffff'].map(c => waRGB(c).join()));
function waKeyed(ch, f, v, cut) {
  const k = ch + f + '.' + v + (cut ? 'c' : '');
  if (WA_KEYED[k]) return WA_KEYED[k];
  const src = tileImg(ch, 'wa_key', f, v), c = mkCanvas(16, 16), g = c.getContext('2d');
  g.drawImage(src, 0, 0);
  const id = g.getImageData(0, 0, 16, 16), d = id.data, wet = ch === 'ε';
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i], gg = d[i + 1], b = d[i + 2];
    if ((r > 190 && gg < 70 && b > 190) || (wet && WA_OLDWATER.has(r + ',' + gg + ',' + b)) || (cut && cut.has(r + ',' + gg + ',' + b))) d[i + 3] = 0;
    // the key under a translucent shadow comes out a darker magenta: keep it as a shadow of the same depth
    else if (r > 40 && gg < r * 0.2 && Math.abs(r - b) < 24) { d[i + 3] = Math.round((1 - r / 255) * 255); d[i] = d[i + 1] = d[i + 2] = 8; }
  }
  g.putImageData(id, 0, 0);
  return WA_KEYED[k] = c;
}
function waBankCol(S, c) {
  if (S.city) return c === 'n' ? WA_SAND[0] : '#a8a49c';
  if (S.water === 'sea' || S.water === 'tropic') return c === 'R' ? S.K.top[0] : WA_SAND[0];
  if (S.water === 'snow') return '#f4f8fc';
  if (S.water === 'swamp') return '#6a5a40';
  if (WA_ROCKY(c)) return S.K.top[0];
  if (c === 'n') return WA_SAND[0];
  if (WA_PATHY(c)) return S.p[0];
  if (S.water === 'red') return '#9a4e2c';
  return S.g[0];
}
const WA_TIPS = {};
function waTipsImg(S, v) { const k = S.id + v; return WA_TIPS[k] || (WA_TIPS[k] = waTips(S, v)); }
const WA_OVER = {};
function waOverlay(S, f) { const k = S.id + f; if (!WA_OVER[k]) { const q = new WaPix(); waTall(q, S, 0, f, 0, 1); WA_OVER[k] = q.canvas(); } return WA_OVER[k]; }
// who's standing in tall grass gets the front row drawn over their legs: this map's grass, not the old one
const _waGrassOverlay = grassOverlay;
grassOverlay = function (theme) {
  if (typeof theme === 'string' && theme.startsWith('wa_')) { const S = WA_STYLE[theme.slice(3)]; if (S) return waOverlay(S, (World.t >> 5) & 1); }
  return _waGrassOverlay(theme);
};

/* --- the draw ---------------------------------------------------------------------- */
const waOn = w => ATMOS.on && w.def && !!waStyle(w);
const _waWorldDraw = World.draw;
World.draw = function () {
  if (!waOn(this)) return _waWorldDraw.call(this);
  // everyone is drawn with the theme they always were (boulders and crates pick their look by it); outdoors, this map's own
  const S = waStyle(this), p = this.player, th = S.kind === 'out' ? S.th : (this.def.theme || 'lush');
  const camX = Math.round(p.px + 8 - W / 2), camY = Math.round(p.py + 8 - H / 2);
  this.camX = camX; this.camY = camY;
  const x0 = Math.floor(camX / 16), y0 = Math.floor(camY / 16);
  const wf = (this.t >> 4) & 3, slow = this.t >> 5;
  // a fresh map (or a reload) starts the cell cache again
  const WC = WA_C, M = WC.M;
  if (WC.grid !== this.grid) { WC.grid = this.grid; WC.w = this.w; WC.h = this.h; WC.ent = new Array((this.w + 2 * M) * (this.h + 2 * M)); WC.chs = this.grid.map(r => r.slice()); WC.img = {}; }
  const idx = (x, y) => (x < -M || y < -M || x >= WC.w + M || y >= WC.h + M) ? -1 : (y + M) * (WC.w + 2 * M) + x + M;
  // tiles that change while you're here (lantana cut, a gate swung, a boulder in the water) redraw with their neighbours
  for (let ty = Math.max(0, y0 - 1); ty <= Math.min(this.h - 1, y0 + 14); ty++) {
    const row = this.grid[ty], old = WC.chs[ty];
    for (let tx = Math.max(0, x0 - 1); tx <= Math.min(this.w - 1, x0 + 17); tx++) if (row[tx] !== old[tx]) {
      old[tx] = row[tx];
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const i = idx(tx + dx, ty + dy); if (i >= 0) WC.ent[i] = undefined; }
    }
  }
  const objs = [], lamps = [];
  for (let ty = y0; ty <= y0 + 13; ty++) for (let tx = x0; tx <= x0 + 16; tx++) {
    const sx = tx * 16 - camX, sy = ty * 16 - camY, i = idx(tx, ty);
    let e = i >= 0 ? WC.ent[i] : null;
    if (!e) { e = waEntry(S, this, tx, ty); if (i >= 0) WC.ent[i] = e; }
    let img;
    {
      const fr = e.frames === 4 ? wf : e.frames === 2 ? (slow + (e.ph || 0)) & 1 : 0;
      img = e.img[fr] || (e.img[fr] = waBuild(e.key, fr, e.draw, e.post));
    }
    ctx.drawImage(img, sx, sy);
    if (e.tips) ctx.drawImage(e.tips, sx, sy - 4);
    if (e.obj) objs.push([tx, ty, e]);
    if (e.lamp) lamps.push([sx, sy]);
    // the starter Wildlings' charms still sit on the lab table until they're taken
    if (S.kind === 'in' && this.grid[ty] && this.grid[ty][tx] === 'O') { const sp = STARTERS[tx - 4]; if (sp && !G.taken[sp]) ctx.drawImage(itemIcon('charm'), sx, sy - 1); }
  }
  // buildings cast a soft shadow down and to the right
  for (const b of this.def.buildings || []) {
    const bd = BUILDINGS[b.type]; if (!bd) continue;
    ctx.fillStyle = 'rgba(16,24,16,0.2)';
    ctx.fillRect(b.x * 16 - camX + 6, (b.y + bd.h) * 16 - camY - 2, bd.w * 16 - 4, 3); ctx.fillRect((b.x + bd.w) * 16 - camX - 1, b.y * 16 - camY + 14, 3, bd.h * 16 - 13);
  }
  if (typeof lightShadows === 'function') lightShadows(this, camX, camY, objs.filter(o => !o[2].low && o[2].obj.sw >= 10).map(o => [o[0], o[1]]));
  // trees, scenery, buildings and everyone on the map, back to front by row (as World.draw does)
  const list = [];
  for (const o of objs) list.push({ k: o[1] * 16, o });
  for (const b of this.def.buildings || []) { const bd = BUILDINGS[b.type]; list.push({ k: (b.y + (bd ? bd.h : 1) - 1) * 16 + 0.25, b }); }
  for (const e of this.ents) list.push({ k: e.py + (e.kind === 'item' ? 16.25 : 0.5), e });
  list.sort((a, b) => (a.k - b.k) || (a.e && b.e ? (a.e.isPlayer ? 1 : b.e.isPlayer ? -1 : 0) : 0));
  for (const it of list) {
    if (it.e) this.drawEnt(it.e, camX, camY, th);
    else if (it.b) ctx.drawImage(buildingImg(it.b.type, it.b.roof, it.b.emblem), it.b.x * 16 - camX, it.b.y * 16 - camY);
    else {
      const [tx, ty, e] = it.o, O = e.obj, fx = tx * 16 - camX + 8 + (e.jx || 0), fy = ty * 16 - camY + 14 + (e.jy || 0);
      ctx.fillStyle = O.sh ? 'rgba(20,10,6,0.32)' : 'rgba(16,40,16,0.25)'; ctx.fillRect(fx - O.sw / 2, fy - 1, O.sw, 2); ctx.fillRect(fx - O.sw / 2 + 2, fy + 1, O.sw - 4, 1);
      ctx.drawImage(O.c, fx - O.ax, fy - O.ay);
    }
  }
  if (typeof lightOverlay === 'function') lightOverlay(this, camX, camY);
  // street lamps glow after dark
  if (lamps.length && typeof daylight === 'function') {
    const day = daylight(lightHour());
    if (day < 0.6) { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = 0.8 * (1 - day / 0.6); for (const [x, y] of lamps) ctx.drawImage(waLampGlow(), x - 16, y - 34); ctx.restore(); }
  }
  // the dark places: only your own light (as dungeons.js does it), and glow-worms on the rock
  if (this.def.dark) waDarkness(this);
  if (this.bannerT > 0) {
    const name = this.def.name, off = this.bannerT > 130 ? (this.bannerT - 130) * 2 : this.bannerT < 20 ? (20 - this.bannerT) * 2 : 0;
    const bw = textW(name) + 24;
    drawBox(4, 4 - off, bw, 24, { fill: '#f4e4c4' });
    drawText(name, 16, 12 - off, C.ink, C.shadow);
  }
};
let _waGlow = null, _waDarkCv = null;
function waLampGlow() {
  if (_waGlow) return _waGlow;
  const c = mkCanvas(48, 56), g = c.getContext('2d'), gr = g.createRadialGradient(24, 26, 1, 24, 26, 24);
  gr.addColorStop(0, 'rgba(255,224,150,0.95)'); gr.addColorStop(0.3, 'rgba(255,200,110,0.45)'); gr.addColorStop(1, 'rgba(255,170,80,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 48, 56);
  return _waGlow = c;
}
function waDarkness(w) {
  const R0 = w.def.dark;
  if (!_waDarkCv) _waDarkCv = mkCanvas(W, H);
  const g = _waDarkCv.getContext('2d'), p = w.player, cx = Math.round(p.px + 8 - w.camX), cy = Math.round(p.py + 6 - w.camY);
  g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H);
  g.fillStyle = 'rgba(2,6,12,0.94)'; g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'destination-out';
  const flick = Math.sin(Game.frame / 9) > 0.6 ? 1 : 0;
  [[R0 + 18 + flick, 0.35], [R0 + 8, 0.6], [R0, 1]].forEach(([r, a]) => { g.fillStyle = `rgba(0,0,0,${a})`; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); });
  g.globalCompositeOperation = 'source-over';
  ctx.drawImage(_waDarkCv, 0, 0);
  const x0 = Math.floor(w.camX / 16), y0 = Math.floor(w.camY / 16);
  for (let ty = y0; ty <= y0 + 12; ty++) for (let tx = x0; tx <= x0 + 16; tx++) {
    const t = w.tile(tx, ty); if (t !== '^' && t !== 'Y') continue;
    const h = (tx * 73 + ty * 151) % 17; if (t === '^' && h > 4) continue;
    if (((Game.frame >> 4) + h) % 9 === 0) continue;
    ctx.fillStyle = h % 3 ? '#7af0d8' : '#d8fff4';
    ctx.fillRect(tx * 16 - w.camX + 3 + (h % 9), ty * 16 - w.camY + 2 + (h * 3) % 11, 1, 1);
    if (t === 'Y') ctx.fillRect(tx * 16 - w.camX + 11 - (h % 5), ty * 16 - w.camY + 9, 1, 1);
  }
}
