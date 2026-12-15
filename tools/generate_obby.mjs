// Generates src/Workspace/Obby.model.json — the track is data, not hand-placed
// in Studio. Edit the constants/mission configs below, then:
//   node tools/generate_obby.mjs && ./rojo.exe build default.project.json -o MiniObby.rbxlx
// Run from the repository root.
import { writeFileSync, mkdirSync } from 'node:fs'
import { dirname } from 'node:path'

const OUT = 'src/Workspace/Obby.model.json'

const IDENTITY_ROT = [1, 0, 0, 0, 1, 0, 0, 0, 1]

function cframe(x, y, z) {
  return [x, y, z, ...IDENTITY_ROT]
}

function part(name, size, pos, color, opts = {}) {
  const props = {
    Size: size,
    CFrame: cframe(...pos),
    Anchored: true,
    Color: color,
    Material: opts.material ?? 'Concrete',
    TopSurface: 'Smooth',
    BottomSurface: 'Smooth',
  }
  if (opts.shape) props.Shape = opts.shape
  if (opts.transparency !== undefined) props.Transparency = opts.transparency
  if (opts.canCollide === false) props.CanCollide = false
  return {
    Name: name,
    ClassName: opts.className ?? 'Part',
    Properties: props,
    Children: opts.children ?? [],
  }
}

function sound(name, soundId, opts = {}) {
  return {
    Name: name,
    ClassName: 'Sound',
    Properties: {
      SoundId: soundId,
      Volume: opts.volume ?? 1,
      Looped: opts.looped ?? false,
      Playing: opts.playing ?? false,
      RollOffMaxDistance: opts.maxDistance ?? 60,
      RollOffMinDistance: opts.minDistance ?? 5,
    },
    Children: [],
  }
}

function spawnPad(name, size, pos, color, enabled, soundChild) {
  return {
    Name: name,
    ClassName: 'SpawnLocation',
    Properties: {
      Size: size,
      CFrame: cframe(...pos),
      Anchored: true,
      Color: color,
      Material: 'Neon',
      Enabled: enabled,
      Neutral: true,
      Duration: 0,
      TopSurface: 'Smooth',
      BottomSurface: 'Smooth',
    },
    Children: soundChild ? [soundChild] : [],
  }
}

function billboard(text, opts = {}) {
  return {
    Name: opts.name ?? 'Label',
    ClassName: 'BillboardGui',
    Properties: {
      Size: { UDim2: opts.size ?? [[0, 200], [0, 50]] },
      StudsOffset: opts.offset ?? [0, 3, 0],
      AlwaysOnTop: true,
    },
    Children: [
      {
        Name: 'Text',
        ClassName: 'TextLabel',
        Properties: {
          Size: { UDim2: [[1, 0], [1, 0]] },
          BackgroundTransparency: 1,
          Text: text,
          TextScaled: true,
          Font: 'FredokaOne',
          TextColor3: opts.color ?? [1, 1, 1],
          TextStrokeTransparency: 0.3,
        },
        Children: [],
      },
    ],
  }
}

const ASPHALT = [0.14, 0.14, 0.16]
const CHECK_YELLOW = [1, 0.82, 0.1]
const DANGER_RED = [0.85, 0.15, 0.1]
const START_GREEN = [0.25, 0.65, 0.25]
const FINISH_GOLD = [1, 0.75, 0.1]

function hsvToRgb(h, s, v) {
  const i = Math.floor(h * 6)
  const f = h * 6 - i
  const p = v * (1 - s)
  const q = v * (1 - f * s)
  const t = v * (1 - (1 - f) * s)
  switch (i % 6) {
    case 0: return [v, t, p]
    case 1: return [q, v, p]
    case 2: return [p, v, t]
    case 3: return [p, q, v]
    case 4: return [t, p, v]
    default: return [v, p, q]
  }
}

let globalPlatformIndex = 0
const PLATFORM_HUE_STEP = 0.035
function nextPlatformColor() {
  const color = hsvToRgb((globalPlatformIndex * PLATFORM_HUE_STEP) % 1, 0.6, 0.95)
  globalPlatformIndex += 1
  return color
}

function platformsForSegment(len, gap, target) {
  return Math.max(1, Math.round(target / (len + gap)))
}

const SEGMENT_TARGET = 160 // studs — keeps the 4 checkpoints + finish evenly spaced

const Y = 5 // baseline track height
const GAP_Z = 0

let cursorX = 0
const missions = []

// ── Start pad ───────────────────────────────────────────────────────────
const startPad = spawnPad('Start', [12, 1, 12], [cursorX, Y, GAP_Z], START_GREEN, true)
startPad.Children.push(
  billboard('Loading...', {
    name: 'RoundStatus',
    size: [[0, 320], [0, 90]],
    offset: [0, 10, 0],
    color: [1, 0.9, 0.3],
  })
)
cursorX += 10

// ── Mission builder ─────────────────────────────────────────────────────
function buildMission(index, { gap, width, stepVariance, title }) {
  const len = 6
  const platforms = platformsForSegment(len, gap, SEGMENT_TARGET)
  const children = []
  let x = cursorX
  for (let i = 0; i < platforms; i++) {
    const yOff = stepVariance ? (i % 2 === 0 ? 0 : stepVariance) : 0
    children.push(
      part(`Platform${i + 1}`, [len, 1, width], [x + len / 2, Y + yOff, GAP_Z], nextPlatformColor(), {
        material: 'SmoothPlastic',
      })
    )
    x += len + gap
  }
  const checkpointX = x + 2
  const ding = sound('Ding', 'rbxasset://sounds/electronicpingshort.wav', { volume: 1.2, maxDistance: 40 })
  children.push(spawnPad('Checkpoint', [width + 2, 1, width], [checkpointX, Y, GAP_Z], CHECK_YELLOW, false, ding))
  cursorX = checkpointX + 6

  return {
    Name: `Mission${index}`,
    ClassName: 'Folder',
    Properties: {},
    Children: children,
  }
}

// Mission 1 — Starting Line: wide, small gaps
missions.push(buildMission(1, { gap: 4, width: 6, stepVariance: 0, title: 'Starting Line' }))

// Mission 2 — Pump Track: alternating height bumps, bigger gaps
missions.push(buildMission(2, { gap: 5, width: 5, stepVariance: 2, title: 'Pump Track' }))

// Mission 3 — Balance Beam: narrow, long, no gaps
missions.push(buildMission(3, { gap: 0.2, width: 2, stepVariance: 0, title: 'Balance Beam' }))

// Mission 4 — Spinning Wheels: narrow + rotating bar obstacles
{
  const children = []
  let x = cursorX
  const width = 4
  const spinners = []
  const len4 = 6
  const mission4Platforms = platformsForSegment(len4, 5, SEGMENT_TARGET)
  for (let i = 0; i < mission4Platforms; i++) {
    const len = len4
    children.push(part(`Platform${i + 1}`, [len, 1, width], [x + len / 2, Y, GAP_Z], nextPlatformColor(), { material: 'SmoothPlastic' }))
    if (i % 2 === 1) {
      const pivotX = x + len + 2.5
      const bar = part(
        `SpinBar${spinners.length + 1}`,
        [10, 1, 1],
        [pivotX, Y + 2, GAP_Z],
        DANGER_RED,
        {
          material: 'Neon',
          children: [
            sound('Hit', 'rbxasset://sounds/hit.wav', { volume: 1, maxDistance: 30 }),
            sound('Whoosh', 'rbxasset://sounds/swoosh.wav', { volume: 0.4, looped: true, playing: true, maxDistance: 25 }),
          ],
        }
      )
      children.push(bar)
      spinners.push(bar.Name)
    }
    x += len + 5
  }
  const checkpointX = x + 2
  const ding = sound('Ding', 'rbxasset://sounds/electronicpingshort.wav', { volume: 1.2, maxDistance: 40 })
  children.push(spawnPad('Checkpoint', [width + 2, 1, width], [checkpointX, Y, GAP_Z], CHECK_YELLOW, false, ding))
  cursorX = checkpointX + 6
  missions.push({
    Name: 'Mission4',
    ClassName: 'Folder',
    Properties: { Attributes: { SpinBarNames: { String: spinners.join(',') } } },
    Children: children,
  })
}

// Mission 5 — Final Downhill: narrow + gaps + one spinner + finish
{
  const children = []
  let x = cursorX
  const width = 3
  const spinners = []
  const len5 = 5
  const mission5Platforms = platformsForSegment(len5, 6, SEGMENT_TARGET)
  for (let i = 0; i < mission5Platforms; i++) {
    const len = len5
    children.push(part(`Platform${i + 1}`, [len, 1, width], [x + len / 2, Y, GAP_Z], nextPlatformColor(), { material: 'SmoothPlastic' }))
    if (i % 4 === 2) {
      const pivotX = x + len + 3
      const bar = part(`SpinBar${spinners.length + 1}`, [10, 1, 1], [pivotX, Y + 2, GAP_Z], DANGER_RED, {
        material: 'Neon',
        children: [
          sound('Hit', 'rbxasset://sounds/hit.wav', { volume: 1, maxDistance: 30 }),
          sound('Whoosh', 'rbxasset://sounds/swoosh.wav', { volume: 0.4, looped: true, playing: true, maxDistance: 25 }),
        ],
      })
      children.push(bar)
      spinners.push(bar.Name)
    }
    x += len + 6
  }
  // finish platform: checkered
  const finishX = x + 3
  const finishSize = [10, 1, 10]
  const tiles = []
  const tileCount = 4
  const tileSize = finishSize[0] / tileCount
  for (let tz = 0; tz < tileCount; tz++) {
    for (let tx = 0; tx < tileCount; tx++) {
      const isBlack = (tx + tz) % 2 === 0
      tiles.push(
        part(
          `Tile_${tx}_${tz}`,
          [tileSize, 0.2, tileSize],
          [
            finishX - finishSize[0] / 2 + tileSize / 2 + tx * tileSize,
            Y + 0.6,
            GAP_Z - finishSize[2] / 2 + tileSize / 2 + tz * tileSize,
          ],
          isBlack ? [0.05, 0.05, 0.05] : [0.95, 0.95, 0.95],
          { material: 'SmoothPlastic' }
        )
      )
    }
  }
  const finishPad = part('FinishFloor', finishSize, [finishX, Y, GAP_Z], ASPHALT, {
    material: 'Asphalt',
    children: tiles,
  })
  const victory = sound('Victory', 'rbxasset://sounds/victory.wav', { volume: 1.3, maxDistance: 50 })
  const finishCheckpoint = spawnPad('Finish', [5, 1, 5], [finishX, Y, GAP_Z], FINISH_GOLD, false, victory)
  finishCheckpoint.Children.push(billboard('🏁 FINISH! 🚲'))

  missions.push({
    Name: 'Mission5',
    ClassName: 'Folder',
    Properties: { Attributes: { SpinBarNames: { String: spinners.join(',') } } },
    Children: [...children, finishPad, finishCheckpoint],
  })
}

// ── Hall of Fame plaza — statues are added here at runtime by RoundManager ──
const HOF_ORIGIN_X = cursorX + 25
const HOF_ROWS_PREBUILT = 10
const HOF_ROW_SPACING = 60
const HOF_FLOOR_WIDTH = 220

const hallOfFameSign = part(
  'Sign',
  [2, 10, HOF_FLOOR_WIDTH * 0.6],
  [HOF_ORIGIN_X - 10, Y + 5, GAP_Z],
  [0.4, 0.3, 0.1],
  { material: 'Wood' }
)
hallOfFameSign.Children.push(
  billboard('\u{1F3C6} HALL OF FAME \u{1F3C6}', {
    name: 'Title',
    size: [[0, 500], [0, 100]],
    offset: [0, 6, 0],
    color: [1, 0.85, 0.2],
  })
)

const HOF_FLOOR_SIZE = [80, 1, 100]

const hallOfFameFloor = part(
  'Floor',
  HOF_FLOOR_SIZE,
  [HOF_ORIGIN_X + HOF_FLOOR_SIZE[0] / 2, Y, GAP_Z],
  [0.12, 0.12, 0.14],
  { material: 'Asphalt' }
)

const hallOfFame = {
  Name: 'HallOfFame',
  ClassName: 'Folder',
  Properties: {
    Attributes: {
      OriginX: { Float64: HOF_ORIGIN_X },
      OriginY: { Float64: Y },
      OriginZ: { Float64: GAP_Z },
      RowSpacing: { Float64: HOF_ROW_SPACING },
    },
  },
  Children: [hallOfFameSign, hallOfFameFloor],
}

const obbyFolder = {
  ClassName: 'Folder',
  Properties: {},
  Children: [startPad, ...missions, hallOfFame],
}

mkdirSync(dirname(OUT), { recursive: true })
writeFileSync(OUT, JSON.stringify(obbyFolder, null, 2))
console.log('wrote', OUT, 'track length ~', cursorX, 'studs')
