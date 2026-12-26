export type FallingItemKind = 'red-gift' | 'gold-gift' | 'candy-cane' | 'coal';
export type GamePhase = 'title' | 'playing' | 'paused' | 'gameover';

export interface FallingItem {
  id: number;
  kind: FallingItemKind;
  x: number; // normalized or world px (0..width)
  y: number;
  vx: number;
  vy: number;
  radius: number;
  rotation: number;
  spin: number;
}

export interface PlayerSleigh {
  x: number; // center x in world px
  y: number; // top y in world px
  width: number;
  height: number;
  vx: number;
}

export interface GameConfig {
  width: number;
  height: number;
  durationSec: number;
  maxLives: number;
}

export interface GameStateSnapshot {
  phase: GamePhase;
  score: number;
  bestScore: number;
  lives: number;
  combo: number;
  maxCombo: number;
  caughtCount: number;
  timeRemaining: number;
  elapsedSec: number;
  spawnCooldown: number;
  nextId: number;
  player: PlayerSleigh;
  items: FallingItem[];
  lastEvent: 'none' | 'catch-gift' | 'catch-gold' | 'catch-candy' | 'hit-coal' | 'missed-gift';
}

export const DEFAULT_GAME_CONFIG: GameConfig = {
  width: 720,
  height: 440,
  durationSec: 45,
  maxLives: 3,
};

export const ITEM_POINTS: Record<FallingItemKind, number> = {
  'red-gift': 10,
  'candy-cane': 15,
  'gold-gift': 25,
  coal: 0,
};

export function createInitialGameState(
  config: GameConfig = DEFAULT_GAME_CONFIG,
  bestScore = 0,
  startImmediately = false
): GameStateSnapshot {
  return {
    phase: startImmediately ? 'playing' : 'title',
    score: 0,
    bestScore,
    lives: config.maxLives,
    combo: 0,
    maxCombo: 0,
    caughtCount: 0,
    timeRemaining: config.durationSec,
    elapsedSec: 0,
    spawnCooldown: 0.45,
    nextId: 1,
    player: {
      x: config.width / 2,
      y: config.height - 64,
      width: 108,
      height: 38,
      vx: 0,
    },
    items: [],
    lastEvent: 'none',
  };
}

export function clampDt(rawDt: number): number {
  if (!Number.isFinite(rawDt) || rawDt < 0) return 0;
  return Math.min(rawDt, 0.05);
}

export function getDifficultyProfile(elapsedSec: number): {
  spawnInterval: number;
  fallSpeedMultiplier: number;
  coalChance: number;
  goldChance: number;
} {
  // Approachable first 10 seconds, steady ramp afterwards across 3 knobs
  const progress = Math.min(Math.max(elapsedSec, 0) / 40, 1);
  return {
    spawnInterval: 0.92 - progress * 0.44, // 0.92s -> 0.48s
    fallSpeedMultiplier: 1 + progress * 0.72, // 1.0x -> 1.72x
    coalChance: 0.1 + progress * 0.18, // 10% -> 28%
    goldChance: 0.14 + progress * 0.06, // 14% -> 20%
  };
}

export function pickItemKind(roll: number, elapsedSec: number): FallingItemKind {
  const { coalChance, goldChance } = getDifficultyProfile(elapsedSec);
  const r = Math.max(0, Math.min(0.9999, roll));
  if (r < coalChance) return 'coal';
  if (r < coalChance + goldChance) return 'gold-gift';
  if (r < coalChance + goldChance + 0.18) return 'candy-cane';
  return 'red-gift';
}

export function calculateCatchPoints(kind: FallingItemKind, combo: number): number {
  const base = ITEM_POINTS[kind];
  if (base <= 0) return 0;
  const multiplier = combo >= 8 ? 3 : combo >= 4 ? 2 : 1;
  return base * multiplier;
}

export function checkPlayerCollision(item: FallingItem, player: PlayerSleigh): boolean {
  const halfW = player.width / 2;
  const closestX = Math.max(player.x - halfW, Math.min(item.x, player.x + halfW));
  const closestY = Math.max(player.y, Math.min(item.y, player.y + player.height));
  const dx = item.x - closestX;
  const dy = item.y - closestY;
  return dx * dx + dy * dy <= item.radius * item.radius;
}

export function clampPlayerX(x: number, playerWidth: number, worldWidth: number): number {
  const margin = playerWidth / 2 + 8;
  return Math.max(margin, Math.min(worldWidth - margin, x));
}

export function spawnFallingItem(
  state: GameStateSnapshot,
  config: GameConfig = DEFAULT_GAME_CONFIG,
  rng: () => number = Math.random
): FallingItem {
  const kind = pickItemKind(rng(), state.elapsedSec);
  const { fallSpeedMultiplier } = getDifficultyProfile(state.elapsedSec);
  const radius = kind === 'gold-gift' ? 20 : kind === 'coal' ? 19 : 21;
  const baseSpeed =
    kind === 'gold-gift' ? 168 : kind === 'coal' ? 155 : kind === 'candy-cane' ? 142 : 132;
  const x = radius + 16 + rng() * Math.max(10, config.width - (radius + 16) * 2);

  return {
    id: state.nextId,
    kind,
    x,
    y: -radius - 10,
    vx: (rng() - 0.5) * 26,
    vy: baseSpeed * fallSpeedMultiplier,
    radius,
    rotation: (rng() - 0.5) * 0.4,
    spin: (rng() - 0.5) * (kind === 'coal' ? 3.2 : 1.4),
  };
}

export interface StepInput {
  moveDir: number; // -1 left, 0 idle, 1 right
  pointerTargetX: number | null;
}

export function stepGameState(
  prev: GameStateSnapshot,
  rawDt: number,
  input: StepInput,
  config: GameConfig = DEFAULT_GAME_CONFIG,
  rng: () => number = Math.random
): GameStateSnapshot {
  if (prev.phase !== 'playing') {
    return { ...prev, lastEvent: 'none' };
  }

  const dt = clampDt(rawDt);
  const elapsedSec = prev.elapsedSec + dt;
  const timeRemaining = Math.max(0, prev.timeRemaining - dt);

  // Move player smoothly via keyboard or pointer target
  let nextX = prev.player.x;
  let nextVx = 0;
  const moveSpeed = 480;

  if (input.pointerTargetX !== null && Number.isFinite(input.pointerTargetX)) {
    const clampedTarget = clampPlayerX(input.pointerTargetX, prev.player.width, config.width);
    const diff = clampedTarget - prev.player.x;
    const step = diff * Math.min(1, dt * 16);
    nextX = prev.player.x + step;
    nextVx = dt > 0 ? step / dt : 0;
  } else if (input.moveDir !== 0) {
    nextVx = input.moveDir * moveSpeed;
    nextX = clampPlayerX(prev.player.x + nextVx * dt, prev.player.width, config.width);
  }

  const player: PlayerSleigh = {
    ...prev.player,
    x: nextX,
    vx: nextVx,
  };

  let score = prev.score;
  let lives = prev.lives;
  let combo = prev.combo;
  let maxCombo = prev.maxCombo;
  let caughtCount = prev.caughtCount;
  let lastEvent: GameStateSnapshot['lastEvent'] = 'none';

  const nextItems: FallingItem[] = [];
  for (const item of prev.items) {
    const moved: FallingItem = {
      ...item,
      x: Math.max(item.radius + 6, Math.min(config.width - item.radius - 6, item.x + item.vx * dt)),
      y: item.y + item.vy * dt,
      rotation: item.rotation + item.spin * dt,
    };

    if (checkPlayerCollision(moved, player)) {
      if (moved.kind === 'coal') {
        lives = Math.max(0, lives - 1);
        combo = 0;
        lastEvent = 'hit-coal';
      } else {
        combo += 1;
        maxCombo = Math.max(maxCombo, combo);
        caughtCount += 1;
        score += calculateCatchPoints(moved.kind, combo);
        lastEvent =
          moved.kind === 'gold-gift'
            ? 'catch-gold'
            : moved.kind === 'candy-cane'
              ? 'catch-candy'
              : 'catch-gift';
      }
      continue;
    }

    if (moved.y - moved.radius > config.height + 16) {
      if (moved.kind !== 'coal') {
        combo = 0;
        lastEvent = lastEvent === 'none' ? 'missed-gift' : lastEvent;
      }
      continue;
    }

    nextItems.push(moved);
  }

  // Spawn new items
  let spawnCooldown = prev.spawnCooldown - dt;
  let nextId = prev.nextId;
  if (spawnCooldown <= 0 && timeRemaining > 0.25 && lives > 0) {
    const tempState: GameStateSnapshot = { ...prev, elapsedSec, nextId };
    nextItems.push(spawnFallingItem(tempState, config, rng));
    nextId += 1;
    spawnCooldown = getDifficultyProfile(elapsedSec).spawnInterval * (0.88 + rng() * 0.28);
  }

  const bestScore = Math.max(prev.bestScore, score);
  const phase: GamePhase = lives <= 0 || timeRemaining <= 0 ? 'gameover' : 'playing';

  return {
    ...prev,
    phase,
    score,
    bestScore,
    lives,
    combo,
    maxCombo,
    caughtCount,
    timeRemaining,
    elapsedSec,
    spawnCooldown,
    nextId,
    player,
    items: nextItems,
    lastEvent,
  };
}
