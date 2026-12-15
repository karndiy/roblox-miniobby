# Discoverability checklist

Notes on making MiniObby easier to find on Google, Roblox, and social media.
A few steps need to be done by hand on each platform's own dashboard — I
can't do those from the repo, so they're listed below with exact copy to
paste in.

## 1. GitHub (done automatically via this repo)

- `README.md` carries the game description, keywords, and a badge row so
  both Google and GitHub's own search can index it.
- `docs/index.html` is a small landing page with full Open Graph + Twitter
  Card metadata (title, description, preview image) for nice link previews
  when the repo or game is shared in Discord/X/Facebook/LINE.

**One-time manual steps** (GitHub web UI — I have no API token to do these
myself):
1. Repo page → gear icon next to **About** → set:
   - **Description:** `Free bike-themed Roblox obby (obstacle course) with 5 missions, built with Rojo`
   - **Website:** `https://karndiy.github.io/roblox-miniobby/`
   - **Topics:** `roblox` `roblox-game` `obby` `rojo` `luau` `obstacle-course` `roblox-lua` `game-dev`
2. Settings → Pages → Source: **Deploy from a branch**, branch `main`, folder `/docs` → Save. This publishes the landing page at the URL above (takes a minute or two the first time).
3. Settings → General → Social preview → upload `docs/og-image.png` (same image the landing page uses, but this is what GitHub shows when *the repo link itself* — not the Pages site — is shared).

## 2. Roblox experience listing

This only matters once the game is actually published as a Roblox
experience (Studio → File → Publish to Roblox). Suggested copy for the
Creator Dashboard's Basic Info page:

- **Name:** `MiniObby - Bike Obby Challenge`
- **Description:**
  > Race through 5 increasingly difficult bike-themed obby stages! Dodge
  > spinning obstacles, balance across narrow beams, and reach the
  > checkered finish line. Checkpoints save your progress — how far can
  > you get?
- **Genre:** Obby / Platformer (pick the closest match in the current
  Creator Dashboard genre list — Roblox has renamed/merged genres before,
  so double-check what's offered)
- **Search tags / keywords** (if the dashboard offers a tags field): bike,
  obby, obstacle course, checkpoint, parkour, mini game, race, 5 stages

Once published, update the "Play on Roblox" links in `README.md` and
`docs/index.html` (currently `#` placeholders) with the real
`https://www.roblox.com/games/<id>/...` URL, and swap `docs/og-image.png`
for the official in-game thumbnail/icon if you want the social preview to
match what Roblox itself shows.

## 3. Social sharing

Covered by `docs/index.html`'s Open Graph/Twitter tags once GitHub Pages is
enabled (step 1.2 above) — no extra work needed. Test how a shared link
looks with Discord's embed (paste the URL in any channel) or a tool like
https://www.opengraph.xyz/ after Pages goes live.
