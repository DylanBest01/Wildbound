# Wildbound

An original creature-collecting adventure set in the Australian bush, made in the style of a DS-era handheld game. It runs entirely in the browser from a single HTML file.

You explore the region and bond with **Wildlings**: original creatures based on Australian animals, landscapes and legends. Along the way you take on eight Lodges and the Ranger Council, and you stop the Snare Gang.

## Play

Open `index.html` in any modern browser. Nothing needs installing, and the only thing it loads from the internet is the pixel font.

If GitHub Pages is turned on for this repository (Settings → Pages → deploy from the main branch, root folder), the game is also playable at the Pages link.

| Action | Keys |
|---|---|
| Move | Arrow keys or WASD |
| Confirm | Z, Space or Enter |
| Back | X or Backspace |
| Menu | C, Esc or Tab |
| Run on/off | Shift |
| Sound on/off | M |

Phones and tablets get on-screen buttons.

## What's in the game

- 218 Wildlings in 12 types, with 32 three-stage evolution lines and six rare pseudo-legendary lines. Every Wildling has its own ability, and the Field Journal follows a fixed regional order.
- **Apex**, the twelfth type, for the giants of prehistoric Australia, such as Thylarion, Megalasaur, Cassoraptor, Scoriath (a giant fire python of the lava tubes) and the horned turtle line (Hornlet, Clubshell and Tortitan). Every Apex final has a second type of its own. Apex is weak to Apex and Frost, and resists Blaze, Reef, Bush and Volt.
- Every Wildling is drawn standing in a little scene of its own: grass, branches, water, snow or red sand.
- **Grit**: a small energy pool that moves spend instead of PP. Breathers, Brace, Dig Deep and All-In moves are all ways to manage it.
- Magic and Warding stats alongside Attack and Defence.
- Eight Lodges, story events between every town, side trails with puzzles, dungeons, and ranger tools for backtracking.
- Towns with a shape and a district of their own: a creek park, a surf club, a noodling field, monsoon markets, mangrove boardwalks, a fire brigade and the docks. Jacaranda City spreads over the river to a university and night market, with suburbs to the south.
- Items for every stage of the trip: tonics up to the Kakadu Tonic, Rousing Salts to revive a fainted Wildling, Citronella Spray to keep weaker wild ones away, and Bond, Swift and Opal Charms.
- A region map (**MAP** in the menu): an atlas of the Southern Reach with red markers for cities, yellow for towns and purple for landmarks. Steer the ring over it with the arrow keys, or tap a marker, to see what's there.
- The **Sky Whistle**, from Leader Corella with the Wing Badge. Choose **FLY** in the menu anywhere outdoors to fly to a town you've already visited, landing outside its Ranger Station. It can't reach you in caves or buildings, and at key story moments it only flies you close by.
- A Snare Gang story that crosses the Great Divide three times to Divide Peak, where Crake chains the three Keepers of the seasons to wake a legend. After the eighth badge the story runs in a fixed order: each Keeper tests you, they settle the storm on the road to Ancient Gorge, you face Crake one last time and meet the Thylarion, and only then do the Snowy Mountains open to the Ranger Council.
- Trainers who patrol their routes: they walk square loops, pace back and forth, or keep lookout.
- The Ranger Council and Champion, a Hall of Fame, and a post-game legend: the Bunyawl, booming in the billabong back home.
- Original music for every area and battle type.

## The starters

![The three starter lines, each from its first stage to its final form](screenshots/starters.png)

You pick one of three partners at the start of the game. Each line has a look of its own from the first stage, and that look grows as it evolves:

| Line | Types | What to look for |
|---|---|---|
| Koalip → Gumbark (Lv 16) → Eucalorn (Lv 32) | Bush, then Bush/Earth | A collar of gum leaves, and a sprout that branches into twigs, then into gum-tree antlers in leaf and blossom. Eucalorn stands guard in a pool of blue eucalyptus haze, gripping a gum-branch staff. |
| Frillit → Cindrill (Lv 16) → Pyrofrill (Lv 34) | Blaze, then Blaze/Brawl | A frill round the neck that opens like a ring of flame. Cindrill sprints on its hind legs; Pyrofrill lunges low over scorched ground with its claws dug in. |
| Platypup → Plashbill (Lv 16) → Torrentypus (Lv 32) | Reef, then Reef/Venom | A curl of water on the head that grows into a crest, then a mane of river water, plus glowing sense-spots on the bill and venom spurs. Torrentypus stands in the river raising a water orb. |

## Project layout

| Path | What it is |
|---|---|
| `index.html` | The built game: one self-contained page. Same as `wildbound.html`, named so GitHub Pages serves it. |
| `wildbound.html` | The build output written by `build.ps1`. |
| `src/` | Source code: `index.html` (page shell and styles) and the game's JavaScript files. |
| `build.ps1` | Joins `src/` into `wildbound.html` (and `dist/artifact.html`, which isn't kept in the repo). |
| `serve.ps1` | Optional tiny local web server for testing. |
| `screenshots/` | Images used in this README. |
| `jukebox/` | Wildbound Jukebox: plays every track in the game. `jukebox.html` is ready to open; `build_jukebox.pl` rebuilds it from `jukebox.src.html` and the game's music code. |

## Building

All the JavaScript files in `src/` are joined, in a fixed order, into one `<script>` block. Because they share one scope, two files must never declare the same top-level name.

From the project folder, in PowerShell:

```powershell
.\build.ps1 -Index
```

`-Index` also copies `wildbound.html` over `index.html`, so the Pages copy stays current. Without it, copy the file over yourself before committing.

## Notes

- Game progress is saved in the browser's local storage.
- All creatures, characters and places are original. None of the artwork uses sacred Aboriginal designs or copies real ancestral beings.
