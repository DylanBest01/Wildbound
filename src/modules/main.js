'use strict';
/* =========================================================
   WILDBOUND — main.js
   Boot, title screen, new game and continue.
   ========================================================= */
async function titleFlow() {
  Game.playing = false;
  // the title shows the chapter the saved game is in: 2 after Crake is driven off at Opal Ridge, 3 once he's beaten on Divide Peak and you're a Grand Ranger
  const save = loadSave(), F = save ? save.flags || {} : {};
  TitleScene.chapter = F.crakeFinal && F.badge8 ? 3 : F.boss ? 2 : 1;
  Game.scene = TitleScene; TitleScene.prompt = true;
  Sound.play('title');
  Game.fadeA = 1; await fadeIn(30);
  await waitPress();
  TitleScene.prompt = false;
  for (;;) {
    const opts = save ? ['CONTINUE', 'NEW GAME', 'SAVE CODE'] : ['NEW GAME', 'LOAD CODE'];
    const r = await choose(opts, { x: 128 - 54, y: 140 - (opts.length - 2) * 15, w: 108, cancel: null });
    if (opts[r] === 'SAVE CODE') { await saveCodeMenu(false); continue; }
    if (opts[r] === 'LOAD CODE') { await saveCodePanel('load'); continue; }
    if (opts[r] === 'CONTINUE') {
      G = save;
      await fadeOut(24);
      World.load(G.map, G.x, G.y, G.dir);
      Game.scene = World;
      await fadeIn(24);
      return;
    }
    if (save) {
      const c = await ask(OPTS.autosave ? 'Start a new game? It will replace your saved game as soon as it saves.' : 'Start a new game? Your saved game stays until you save over it.', ['Yes', 'No'], { box: {} });
      if (c !== 0) continue;
    }
    await newGame();
    return;
  }
}

async function newGame() {
  G = newGameState();
  await fadeOut(24);
  Object.assign(IntroScene, { t: 0, showMon: false, showBanksia: true, showPlayer: false });
  Game.scene = IntroScene; Sound.play('town');
  await fadeIn(30);
  await say('G\'day, and welcome to the Southern Reach!');
  await say('I\'m Ranger Banksia. I run the Wildbound Sanctuary in Wattle Creek.');
  IntroScene.showMon = true; cry('koalip');
  await say('This land is home to creatures we call Wildlings. Koalas, kookaburras, platypuses... all a bit wild, and all wonderful.');
  await say('Some people bond with Wildlings and travel together as partners. We call them rangers, and they keep the bush safe.');
  await say('Now then, tell me a bit about yourself. What\'s your name?');
  const name = await nameEntry('Rowan');
  G.name = name;
  IntroScene.showMon = false; IntroScene.showBanksia = false; IntroScene.showPlayer = true;
  await say(`${name}! What a ripper name.`);
  IntroScene.showPlayer = false; IntroScene.showBanksia = true;
  await say('Your neighbour Jarrah has been bouncing off the walls waiting for today.');
  await say('Today you both get your very first Wildling partner. Come and see me at the Sanctuary!');
  await say('Your adventure in the world of Wildbound starts now!');
  await fadeOut(30);
  World.load('home', 1, 3, 'down');
  Game.scene = World;
  await fadeIn(30);
  await say('Mum is calling from the kitchen...');
}

async function boot() {
  setupTouch();
  try { await Promise.race([document.fonts.load(FONT), new Promise(r => setTimeout(r, 2500))]); } catch (e) {}
  requestAnimationFrame(t => { _last = t; loop(t); });
  try { cv.focus({ preventScroll: true }); } catch (e) {}
  await titleFlow();
}
/* the Sanctuary Burrow: a hollow log in every Ranger Station (where the plant by the right-hand wall was) and one
   at the Sanctuary itself, for swapping Wildlings with the ones kept at the Sanctuary */
for (const m of Object.values(MAPS)) {
  if (!m.npcs || !m.npcs.some(n => n.id === 'nurse') || !m.rows[4] || m.rows[4][10] !== 'p') continue;
  m.rows[4] = m.rows[4].slice(0, 10) + '&' + m.rows[4].slice(11);
  m.interact = Object.assign({}, m.interact, { '10,4': sanctuaryLink });
}
MAPS.lab.rows[6] = MAPS.lab.rows[6].slice(0, 10) + '&';
MAPS.lab.interact['10,6'] = sanctuaryLink;
// debugging hook for testing from the console
window.WB = { get G() { return G; }, World, Game, SPECIES, MOVES, makeMon, giveMon, warpTo, startBattle, healParty };
boot();

