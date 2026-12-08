/* =========================================================
   WILDBOUND — balance.js
   The stat tiers, in one place. Each line below is scaled as a whole: every stage's stats are
   multiplied by the same amount, so the final form lands on its target total and the earlier
   stages keep their shape. (Totals are the six base stats added up.)
     starters' final forms      550   (were 498-512, below most other third stages)
     ordinary third stages      unchanged (median about 536), except Moonhowl and Australis, cut from 607 and 601 to 580
                                so no ordinary line out-muscles the Apex lines
     Apex lines                 550-600: Crocodread, Yowraith and Tortitan 590 (were 600 as
                                pseudo-legendaries); Aeonodon 560; the rest stay 551-568
     pseudo-legendaries         625: Dynamech (the Volt one, in place of Hectorus), Skywarden, Aquilarch, Funnelord (Crake's), and (set in their own
                                files) Pyrequoll and Kelpwyrm
     Firebrand                  600, still strong but no longer a pseudo-legendary (too many were Sky)
     Hectorus                   580, a normal line now (Cumulet and Stormbank evolve at 18 and 38), for the same reason
     Boomeroo                   540, a normal third stage again (Joeling and Boxaroo evolve at 20 and 30)
     two-stage finals           at least 480 (Echidrill, Canebrute, Grinokka, Magswoop and others were 396-470,
                                so the early catches fell far behind); only the final stage is raised
     the three Keepers          660
     Bunyawl                    680
     Thylarion                  700, the strongest Wildling in the Reach
   The Yowlet, Snapling and Hornlet lines are no longer pseudo-legendaries (they're Apex lines,
   still slow to grow and hard to catch); nor is the Kindlet line (Firebrand).
   ========================================================= */
const BALANCE = {
  lines: { koalip: 550, frillit: 550, platypup: 550, yowlet: 590, snapling: 590, hornlet: 590, relicub: 560,
    cumulet: 580, tinkit: 625, kindlet: 600, glintseed: 625, wedgling: 625, redbit: 625, joeling: 540,
    dinglet: 580, auralet: 580 },
  single: { monsoona: 660, arridune: 660, ashbloom: 660, bunyawl: 680, thylarion: 700 },
  notPseudo: ['yowlet', 'snapling', 'hornlet', 'kindlet'],
  floor: 480,
  retype: { boomeroo: ['Brawl', 'Plain'], canebrute: ['Venom', 'Plain'], citadclaw: ['Reef', 'Brawl'], mothalune: ['Sky', 'Spirit'] }
};
{
  const total = b => Object.values(b).reduce((a, v) => a + v, 0);
  const chain = r => { const c = [r]; let x = r; while (SPECIES[x] && SPECIES[x].evo) { x = SPECIES[x].evo[1]; c.push(x); } return c.filter(id => SPECIES[id]); };
  // multiply every stat, then nudge the biggest stat so the total lands exactly
  const scale = (id, k, exact) => {
    const b = SPECIES[id].base;
    for (const s in b) b[s] = Math.round(b[s] * k);
    if (exact) { const top = Object.keys(b).reduce((m, s) => b[s] > b[m] ? s : m); b[top] += exact - total(b); }
  };
  for (const [root, target] of Object.entries(BALANCE.lines)) {
    const c = chain(root); if (!c.length) continue;
    const k = target / total(SPECIES[c[c.length - 1]].base);
    c.forEach((id, i) => scale(id, k, i === c.length - 1 ? target : 0));
  }
  for (const [id, target] of Object.entries(BALANCE.single)) if (SPECIES[id]) scale(id, target / total(SPECIES[id].base), target);
  for (const root of BALANCE.notPseudo) for (const id of chain(root)) delete SPECIES[id].pseudo;
  // retypes to even out the types (07/12/2026): fewer Earth and Reef, more Plain, Brawl and Spirit
  for (const [id, ty] of Object.entries(BALANCE.retype)) if (SPECIES[id]) SPECIES[id].types = ty;
  for (const id in SPECIES) if (!SPECIES[id].evo && total(SPECIES[id].base) < BALANCE.floor) scale(id, BALANCE.floor / total(SPECIES[id].base), BALANCE.floor);
}

