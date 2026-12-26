import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_GAME_CONFIG,
  calculateCatchPoints,
  checkPlayerCollision,
  clampDt,
  clampPlayerX,
  createInitialGameState,
  getDifficultyProfile,
  stepGameState,
} from './giftCatcherRules';

test('clampDt caps large frame hiccups and negative values', () => {
  assert.equal(clampDt(0.016), 0.016);
  assert.equal(clampDt(0.5), 0.05);
  assert.equal(clampDt(-1), 0);
  assert.equal(clampDt(Number.NaN), 0);
});

test('calculateCatchPoints applies combo multipliers correctly', () => {
  assert.equal(calculateCatchPoints('red-gift', 1), 10);
  assert.equal(calculateCatchPoints('red-gift', 4), 20);
  assert.equal(calculateCatchPoints('gold-gift', 8), 75);
  assert.equal(calculateCatchPoints('coal', 10), 0);
});

test('difficulty profile ramps smoothly over time', () => {
  const start = getDifficultyProfile(0);
  const late = getDifficultyProfile(40);
  assert.ok(late.spawnInterval < start.spawnInterval);
  assert.ok(late.fallSpeedMultiplier > start.fallSpeedMultiplier);
  assert.ok(late.coalChance > start.coalChance);
});

test('collision detection detects catch and miss accurately', () => {
  const player = { x: 360, y: 376, width: 108, height: 38, vx: 0 };
  const hit = {
    id: 1,
    kind: 'red-gift' as const,
    x: 365,
    y: 380,
    vx: 0,
    vy: 100,
    radius: 20,
    rotation: 0,
    spin: 0,
  };
  const miss = { ...hit, x: 100, y: 120 };
  assert.equal(checkPlayerCollision(hit, player), true);
  assert.equal(checkPlayerCollision(miss, player), false);
});

test('stepping catches gift, increments score and combo, and clamps player bounds', () => {
  const initial = createInitialGameState(DEFAULT_GAME_CONFIG, 0, true);
  const stateWithGift = {
    ...initial,
    spawnCooldown: 5,
    items: [
      {
        id: 10,
        kind: 'gold-gift' as const,
        x: initial.player.x,
        y: initial.player.y + 4,
        vx: 0,
        vy: 100,
        radius: 20,
        rotation: 0,
        spin: 0,
      },
    ],
  };

  const next = stepGameState(stateWithGift, 0.016, { moveDir: 1, pointerTargetX: null });
  assert.equal(next.score, 25);
  assert.equal(next.combo, 1);
  assert.equal(next.caughtCount, 1);
  assert.equal(next.lastEvent, 'catch-gold');
  assert.equal(next.items.length, 0);

  const clamped = clampPlayerX(-500, initial.player.width, DEFAULT_GAME_CONFIG.width);
  assert.ok(clamped >= initial.player.width / 2);
});

test('hitting coal deducts a life and triggers gameover at zero lives', () => {
  const initial = createInitialGameState(DEFAULT_GAME_CONFIG, 50, true);
  const almostDead = {
    ...initial,
    lives: 1,
    combo: 5,
    spawnCooldown: 5,
    items: [
      {
        id: 22,
        kind: 'coal' as const,
        x: initial.player.x,
        y: initial.player.y + 5,
        vx: 0,
        vy: 120,
        radius: 19,
        rotation: 0,
        spin: 0,
      },
    ],
  };

  const next = stepGameState(almostDead, 0.016, { moveDir: 0, pointerTargetX: null });
  assert.equal(next.lives, 0);
  assert.equal(next.combo, 0);
  assert.equal(next.phase, 'gameover');
  assert.equal(next.lastEvent, 'hit-coal');
  assert.equal(next.bestScore, 50);
});

test('timer expiration transitions cleanly to gameover', () => {
  const initial = createInitialGameState(DEFAULT_GAME_CONFIG, 0, true);
  const ending = { ...initial, timeRemaining: 0.01, spawnCooldown: 5 };
  const next = stepGameState(ending, 0.05, { moveDir: 0, pointerTargetX: null });
  assert.equal(next.timeRemaining, 0);
  assert.equal(next.phase, 'gameover');
});
