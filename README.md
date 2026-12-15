# MiniObby 🚲

A bike-themed Roblox obby (obstacle course). Run, jump, and dodge your way
through 5 missions of increasing difficulty to reach the finish line.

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
