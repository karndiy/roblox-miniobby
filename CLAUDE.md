# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

MiniObby is a Roblox obby (obstacle course) built with [Rojo](https://rojo.space/) — the Roblox place (`MiniObby.rbxlx`) is built from this filesystem tree, not edited by hand in Studio. See `README.md` for the game design (5 missions, rounds, Hall of Fame statues) and `SEO.md` for the discoverability/landing-page work; this file is about developing the project itself.

## Commands

All commands run from the repo root. `rojo.exe` is **not** committed (see `.gitignore`) — download it from the [rojo-rbx/rojo releases](https://github.com/rojo-rbx/rojo/releases) and place it at the repo root first.

```sh
# Regenerate the track from tools/generate_obby.mjs, then build the place file
node tools/generate_obby.mjs
./rojo.exe build default.project.json -o MiniObby.rbxlx   # bash/Rojo CLI syntax

# On Windows cmd.exe specifically, the relative exe needs the backslash form:
.\rojo.exe build default.project.json -o MiniObby.rbxlx
```

There is no automated test suite. Verification is: build succeeds, then open `MiniObby.rbxlx` in Roblox Studio and press Play — check the output window for script errors (RoundManager/CheckpointManager/SpinningWheels only run in Play mode, not Edit mode, so a clean Edit-mode load proves nothing about their correctness). The `game-development` Claude Code skill is wired up via `.codegpt-game.json` for this: `node <skill-dir>/game.mjs run` builds + launches Studio + waits for the `StudioGameStateType_Edit` log line, and `logs --errors` / `shot` can check for script errors and capture a frame without needing a human at the keyboard. `${ROBLOX_STUDIO_EXE}` in that manifest is a machine-specific path (current Roblox version-hash folder) that goes stale on every Studio auto-update — if launch fails with "not found", find the current `version-*` folder under `%LOCALAPPDATA%\Roblox\Versions` (or wherever Studio is installed) and update the manifest's `vars.ROBLOX_STUDIO_EXE`.

For live-editing instead of rebuild-and-relaunch each time: `./rojo.exe serve default.project.json`, then connect via the Rojo Studio plugin.

## Architecture

**The track is generated, not hand-placed.** `src/Workspace/Obby.model.json` (the actual Parts/SpawnLocations/Sounds Rojo syncs into `Workspace.Obby`) is machine-written output of `tools/generate_obby.mjs` — a plain Node script with no dependencies. Never hand-edit `Obby.model.json` directly; edit the generator's constants (mission `gap`/`width`/`stepVariance`, `SEGMENT_TARGET` for how far apart checkpoints land, colors, Hall of Fame layout) and rerun it. The generator emits Rojo's JSON instance format directly (`{ClassName, Properties, Children}` with Rojo's typed property encoding — see [rojo property types](https://rojo.space/docs/v7/properties/)); `Attributes` entries need the *explicit* wrapped form (`{"Attributes": {"Key": {"String": "..."}}}`) even though ordinary properties accept an implicit shorthand.

**Two runtime contracts are baked into the generated data and read by server scripts at runtime — keep both sides in sync if you touch either:**
- Each `Mission4`/`Mission5` folder carries a `SpinBarNames` attribute (comma-separated part names); `SpinningWheels.server.lua` reads it to know which parts to spin.
- The `HallOfFame` folder carries `OriginX`/`OriginY`/`OriginZ`/`RowSpacing` attributes; `RoundManager.server.lua` reads them to position new statue pedestals in its 4-column grid (`HOF_COLS`/`HOF_COL_SPACING` are script-side constants, not generator attributes — change both places if the grid needs to change).

**Server script responsibilities (`src/ServerScriptService/`), deliberately non-overlapping:**
- `Leaderstats.server.lua` — creates the `Mission` IntValue leaderstat on join.
- `CheckpointManager.server.lua` — connects `Touched` on every mission's `Checkpoint` SpawnLocation (missions 1-4 only) → sets `RespawnLocation`, bumps the stat, plays the pad's child `Sound`.
- `RoundManager.server.lua` — owns the whole round state machine (intermission → N-minute round → repeat, written to the `RoundStatus` BillboardGui on the Start pad) **and** exclusively owns the Mission 5 `Finish` pad's `Touched` event (stat=5, respawn, SFX, and cloning/scaling/posing the player's character into a Hall of Fame statue). This is intentionally *not* also wired up in `CheckpointManager` — it was originally, and got split out specifically to avoid double-connecting the same `Touched` event.
- `SpinningWheels.server.lua` — continuously rotates the tagged `SpinBar*` parts; connects their `Touched` separately for the hit-SFX (with a 1s/player cooldown).

**Windows-specific gotchas** (this repo is developed on Windows): cmd.exe here needs the `.\foo.exe` prefix for a relative executable — bare `foo.exe` and `./foo.exe` both fail to resolve. If running shell commands through Git Bash/MSYS, note that it silently rewrites POSIX-looking flags like `/c` or `/d` into Windows drive paths (`/c` → `C:/`) — anything passed to `cmd.exe /c "..."` needs a shell that doesn't do that (PowerShell, or `cmd.exe` invoked directly without going through Git Bash's argv mangling).
