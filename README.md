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

- 202 Wildlings in 11 types, with 24 three-stage evolution lines. Every Wildling has its own ability.
- **Grit**: a small energy pool that moves spend instead of PP. Breathers, Brace, Dig Deep and All-In moves are all ways to manage it.
- Magic and Warding stats alongside Attack and Defence.
- Eight Lodges, story events between every town, side trails with puzzles, three dungeons, and ranger tools for backtracking.
- Trainers who patrol their routes: they walk square loops, pace back and forth, or keep lookout.
- The Ranger Council and Champion, a Hall of Fame, and post-game areas with two legendary finales.
- Original music for every area and battle type.

## Project layout

| Path | What it is |
|---|---|
| `index.html` | The built game: one self-contained page. Same as `wildbound.html`, named so GitHub Pages serves it. |
| `wildbound.html` | The build output written by `build.ps1`. |
| `src/` | Source code: `index.html` (page shell and styles) and the game's JavaScript files. |
| `build.ps1` | Joins `src/` into `wildbound.html` (and `dist/artifact.html`, which isn't kept in the repo). |
| `serve.ps1` | Optional tiny local web server for testing. |
| `jukebox/` | Wildbound Jukebox: plays every track in the game. `jukebox.html` is ready to open; `build_jukebox.pl` rebuilds it from `jukebox.src.html` and the game's music code. |

## Building

All the JavaScript files in `src/` are joined, in a fixed order, into one `<script>` block. Because they share one scope, two files must never declare the same top-level name.

From the project folder, in PowerShell:

```powershell
.\build.ps1
```

Then copy `wildbound.html` over `index.html` before committing.

## Notes

- Game progress is saved in the browser's local storage.
- All creatures, characters and places are original. None of the artwork uses sacred Aboriginal designs or copies real ancestral beings.
