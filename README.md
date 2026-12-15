# MiniObby 🚲

[![Rojo](https://img.shields.io/badge/built%20with-Rojo-e0a800)](https://rojo.space/)
[![Roblox](https://img.shields.io/badge/platform-Roblox-000000)](https://www.roblox.com/)

A free **bike-themed Roblox obby (obstacle course) game** — run, jump, and
dodge spinning obstacles across 5 missions of increasing difficulty to reach
the finish line. Built with [Rojo](https://rojo.space/) + Luau.

🔗 **[Play on Roblox](https://www.roblox.com/games/81980902227435/Obby-of-you-bebe)** · 🌐 **[Landing page](https://karndiy.github.io/roblox-miniobby/)**

> roblox obby, bike obby, obstacle course game, roblox mini games, free
> roblox game, roblox parkour, checkpoint obby, roblox platformer

## Missions

| # | Mission | Challenge |
|---|---------------------|--------------------------------------|
| 1 | Starting Line | Wide platforms, small gaps — the basics |
| 2 | Pump Track | Alternating height bumps, bigger gaps |
| 3 | Balance Beam | Long, narrow platforms — precision |
| 4 | Spinning Wheels | Narrow platforms + rotating bar obstacles |
| 5 | Final Downhill | Everything combined, ending at a checkered finish line |

Reaching each mission's checkpoint saves it as your respawn point and
updates your `Mission` leaderstat. Falling off resets you to your last
checkpoint. Background music and sound effects (checkpoint ding, finish
fanfare, obstacle hit/whoosh) play throughout.

## Rounds

Up to **12 players** race together each round (10-minute timer, visible on
the sign above the start pad). Everyone resets to the start when a new round
begins. The first time you cross the finish line each round, a **10x-scale
golden statue** of your character is added to the permanent **Hall of Fame**
plaza past the finish line, with your name, round number, and finish time.

## Project structure

```
default.project.json         Rojo project definition
src/
  Workspace/
    Obby.model.json           The track itself — Parts/SpawnLocations/Sounds,
                               procedurally generated (see below)
  ServerScriptService/
    Leaderstats.server.lua     Creates the "Mission" leaderstat per player
    CheckpointManager.server.lua   Checkpoint/finish touch -> respawn + stat + SFX
    SpinningWheels.server.lua  Rotates obstacle bars, plays hit SFX
    Main.server.lua            Entry point
```

`Obby.model.json` is generated rather than hand-built in Studio, so the
track can be re-tuned by editing constants (gap size, platform width,
spinner speed) and regenerating, instead of manually dragging parts around.

## Building and running

Requires [Rojo](https://rojo.space/) (a `rojo.exe` binary is expected at the
project root — not committed to this repo, see `.gitignore`) and Roblox
Studio.

```sh
rojo build default.project.json -o MiniObby.rbxlx
```

Then open `MiniObby.rbxlx` in Roblox Studio and press Play to test.

For live-editing instead of rebuilding each time, run `rojo serve` and
connect via the Rojo Studio plugin.
