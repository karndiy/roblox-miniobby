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

### Icon + thumbnails

`branding/` has ready-to-upload images (built as HTML/CSS and rendered to
PNG, not photos of actual gameplay — swap in real gameplay captures later
if you want, but these work fine to publish with):

- `icon.png` (512x512) — the experience icon. Creator Dashboard → your
  experience → **Basic Info** → click the icon thumbnail → upload.
- `thumbnail-1-hero.png`, `thumbnail-2-missions.png`,
  `thumbnail-3-multiplayer.png` (all 1920x1080) — Creator Dashboard →
  **Thumbnails & Video** → upload in that order (the first one shown is
  what the game-browse grid uses, so keep `thumbnail-1-hero.png` first).

Once published, update the "Play on Roblox" links in `README.md` and
`docs/index.html` (currently `#` placeholders) with the real
`https://www.roblox.com/games/<id>/...` URL, and swap `docs/og-image.png`
for the official in-game thumbnail/icon if you want the social preview to
match what Roblox itself shows.

### Longer "About" description

Roblox's Basic Info page has both a short description (above) and more
room on the experience's full store page — some creators also paste an
extended version into the experience's Thumbnails/description area or a
pinned in-game announcement:

> **MiniObby — Bike Obby Challenge** 🚲
>
> How far can you get? MiniObby is a 5-stage obstacle course that gets
> harder as you go: wide platforms to start, a bouncy pump track, a
> narrow balance beam, spinning bars that'll knock you right off, and a
> final gauntlet that combines all of it before the checkered finish
> line.
>
> 🏆 Race up to 11 other players each round — everyone starts together,
> and the first players to finish get a giant 10x statue of themselves
> added to the permanent Hall of Fame. Come back next round and try to
> beat your time.
>
> ✅ Free to play · Checkpoints save your progress · New Hall of Fame
> statue every time you finish

### Content Maturity Questionnaire (draft)

Roblox requires this when publishing (Creator Dashboard → experience →
**Basic Info** → **Content Maturity**, or a prompted questionnaire the
first time you publish). I can't fill this out myself — it's tied to your
account — but based on what's actually in the game, here's how I'd answer
it honestly. Roblox has changed the exact wording/categories of this form
before, so treat this as a starting draft to check against whatever the
dashboard currently shows, not a guaranteed match:

| Category | Answer | Why |
|---|---|---|
| Realistic violence / weapons | No | No combat, no weapons, no damage to other players |
| Blood / gore | No | — |
| Scary or horror themes | No | Bright, cartoonish bike-obby aesthetic |
| Romance / sexual content | No | — |
| Crude humor | No | — |
| Alcohol, drugs, gambling-like mechanics | No | No purchasable loot boxes, no simulated gambling |
| Social hangout / open text chat | Yes | Default Roblox text chat (TextChatService) between players in the same round |
| Trading / user-generated content | No | No trading system, no player-built content |

This should land MiniObby at the mildest content-maturity tier Roblox
offers (suitable for all ages) — worth double-checking against the live
form since it's the one piece here Roblox could reject or ask you to
amend if a category doesn't match what they currently ask.

## 3. Social sharing

Covered by `docs/index.html`'s Open Graph/Twitter tags once GitHub Pages is
enabled (step 1.2 above) — no extra work needed. Test how a shared link
looks with Discord's embed (paste the URL in any channel) or a tool like
https://www.opengraph.xyz/ after Pages goes live.
