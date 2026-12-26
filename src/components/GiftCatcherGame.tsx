import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Heart, Pause, Play, RotateCcw, Trophy } from 'lucide-react';
import {
  DEFAULT_GAME_CONFIG,
  createInitialGameState,
  stepGameState,
  type FallingItem,
  type GamePhase,
  type GameStateSnapshot,
} from '../game/giftCatcherRules';
import { christmasAudio } from '../utils/christmasAudio';

const BEST_SCORE_KEY = 'xmas_surprise_best_score_v1';

interface Particle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

const PARTICLE_POOL_SIZE = 72;

function readBestScore(): number {
  try {
    const raw = window.localStorage.getItem(BEST_SCORE_KEY);
    const parsed = raw ? Number.parseInt(raw, 10) : 0;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

function saveBestScore(score: number): void {
  try {
    window.localStorage.setItem(BEST_SCORE_KEY, String(Math.floor(score)));
  } catch {
    // ignore storage quota / privacy mode errors
  }
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawFallingItem(ctx: CanvasRenderingContext2D, item: FallingItem) {
  ctx.save();
  ctx.translate(item.x, item.y);
  ctx.rotate(item.rotation);

  if (item.kind === 'red-gift' || item.kind === 'gold-gift') {
    const isGold = item.kind === 'gold-gift';
    const size = item.radius * 1.75;
    const half = size / 2;

    if (isGold) {
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.78, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(250, 204, 21, 0.22)';
      ctx.fill();
    }

    drawRoundedRect(ctx, -half, -half, size, size, 5);
    ctx.fillStyle = isGold ? '#EAB308' : '#DC2626';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = isGold ? '#713F12' : '#7F1D1D';
    ctx.stroke();

    // Ribbon cross
    ctx.fillStyle = isGold ? '#DC2626' : '#FACC15';
    ctx.fillRect(-4, -half, 8, size);
    ctx.fillRect(-half, -4, size, 8);

    // Mini bow
    ctx.beginPath();
    ctx.arc(-6, -half - 2, 5, 0, Math.PI * 2);
    ctx.arc(6, -half - 2, 5, 0, Math.PI * 2);
    ctx.fill();
  } else if (item.kind === 'candy-cane') {
    ctx.fillStyle = '#16A34A';
    ctx.strokeStyle = '#052E16';
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, -16, -16, 32, 32, 8);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#F8F5EE';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-4, 10);
    ctx.lineTo(-4, -4);
    ctx.arc(3, -4, 7, Math.PI, 0, false);
    ctx.stroke();

    ctx.strokeStyle = '#EF4444';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(-4, 10);
    ctx.lineTo(-4, -4);
    ctx.arc(3, -4, 7, Math.PI, 0, false);
    ctx.stroke();
    ctx.setLineDash([]);
  } else {
    // Coal lump (hazard)
    ctx.fillStyle = '#27272A';
    ctx.strokeStyle = '#71717A';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-16, -4);
    ctx.lineTo(-9, -16);
    ctx.lineTo(8, -14);
    ctx.lineTo(17, -2);
    ctx.lineTo(12, 14);
    ctx.lineTo(-6, 16);
    ctx.lineTo(-17, 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Small warning glint
    ctx.fillStyle = '#EF4444';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('✕', 0, 1);
  }

  ctx.restore();
}

function drawPlayerSleigh(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, vx: number) {
  ctx.save();
  const tilt = Math.max(-0.08, Math.min(0.08, vx * 0.00018));
  ctx.translate(x, y + h / 2);
  ctx.rotate(tilt);

  // Soft shadow on snow floor
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, h / 2 + 6, w * 0.48, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Gold runner skis
  ctx.strokeStyle = '#EAB308';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-w * 0.52, h * 0.42);
  ctx.quadraticCurveTo(w * 0.1, h * 0.52, w * 0.5, h * 0.36);
  ctx.quadraticCurveTo(w * 0.58, h * 0.3, w * 0.56, h * 0.14);
  ctx.stroke();

  // Crimson gift basket body
  drawRoundedRect(ctx, -w * 0.46, -h * 0.48, w * 0.92, h * 0.82, 9);
  ctx.fillStyle = '#DC2626';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#7F1D1D';
  ctx.stroke();

  // Cream fur trim rim
  drawRoundedRect(ctx, -w * 0.5, -h * 0.56, w, 12, 6);
  ctx.fillStyle = '#F8F5EE';
  ctx.fill();

  // Brass emblem stripe
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(-w * 0.38, -2, w * 0.76, 4);

  ctx.restore();
}

export function GiftCatcherGame() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const gameRef = useRef<GameStateSnapshot>(createInitialGameState(DEFAULT_GAME_CONFIG, 0, false));
  const keysRef = useRef<Set<string>>(new Set());
  const touchDirRef = useRef<number>(0);
  const pointerTargetRef = useRef<number | null>(null);
  const particlesRef = useRef<Particle[]>(
    Array.from({ length: PARTICLE_POOL_SIZE }, () => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      life: 0,
      maxLife: 0.5,
      color: '#FACC15',
      size: 4,
    }))
  );
  const particleCursorRef = useRef(0);
  const shakeRef = useRef(0);

  const [hud, setHud] = useState({
    phase: 'title' as GamePhase,
    score: 0,
    bestScore: 0,
    lives: DEFAULT_GAME_CONFIG.maxLives,
    combo: 0,
    maxCombo: 0,
    caughtCount: 0,
    timeRemaining: DEFAULT_GAME_CONFIG.durationSec,
  });

  const syncHudFromState = useCallback((s: GameStateSnapshot) => {
    setHud({
      phase: s.phase,
      score: Math.round(s.score),
      bestScore: Math.round(s.bestScore),
      lives: s.lives,
      combo: s.combo,
      maxCombo: s.maxCombo,
      caughtCount: s.caughtCount,
      timeRemaining: Math.ceil(s.timeRemaining),
    });
    document.body.dataset.gameState = s.phase;
  }, []);

  const spawnParticles = useCallback((x: number, y: number, color: string, count: number) => {
    const pool = particlesRef.current;
    for (let i = 0; i < count; i++) {
      const p = pool[particleCursorRef.current];
      particleCursorRef.current = (particleCursorRef.current + 1) % PARTICLE_POOL_SIZE;
      const angle = Math.random() * Math.PI * 2;
      const speed = 70 + Math.random() * 140;
      p.active = true;
      p.x = x;
      p.y = y;
      p.vx = Math.cos(angle) * speed;
      p.vy = Math.sin(angle) * speed - 40;
      p.life = 0;
      p.maxLife = 0.35 + Math.random() * 0.28;
      p.color = color;
      p.size = 3 + Math.random() * 3.5;
    }
  }, []);

  const startGame = useCallback(() => {
    const best = Math.max(gameRef.current.bestScore, readBestScore());
    keysRef.current.clear();
    touchDirRef.current = 0;
    pointerTargetRef.current = null;
    shakeRef.current = 0;
    const next = createInitialGameState(DEFAULT_GAME_CONFIG, best, true);
    gameRef.current = next;
    syncHudFromState(next);
    christmasAudio.playClick();
  }, [syncHudFromState]);

  const togglePause = useCallback(() => {
    const cur = gameRef.current;
    if (cur.phase === 'playing') {
      const paused = { ...cur, phase: 'paused' as GamePhase };
      gameRef.current = paused;
      syncHudFromState(paused);
    } else if (cur.phase === 'paused') {
      const resumed = { ...cur, phase: 'playing' as GamePhase };
      gameRef.current = resumed;
      syncHudFromState(resumed);
    }
  }, [syncHudFromState]);

  // Initial load of best score + ?autostart=1 support
  useEffect(() => {
    const best = readBestScore();
    const shouldAutostart = new URLSearchParams(window.location.search).get('autostart') === '1';
    const init = createInitialGameState(DEFAULT_GAME_CONFIG, best, shouldAutostart);
    gameRef.current = init;
    syncHudFromState(init);
  }, [syncHudFromState]);

  // Keyboard & focus-loss hygiene
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (['arrowleft', 'arrowright'].includes(key)) {
        keysRef.current.add(key);
        pointerTargetRef.current = null;
        if (gameRef.current.phase === 'playing') {
          e.preventDefault();
        }
      } else if (key === 'a' || key === 'd') {
        keysRef.current.add(key);
        pointerTargetRef.current = null;
      } else if ((key === 'p' || key === 'escape') && (gameRef.current.phase === 'playing' || gameRef.current.phase === 'paused')) {
        e.preventDefault();
        togglePause();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.key.toLowerCase());
    };

    const clearInputs = () => {
      keysRef.current.clear();
      touchDirRef.current = 0;
      pointerTargetRef.current = null;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', clearInputs);
    document.addEventListener('visibilitychange', clearInputs);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', clearInputs);
      document.removeEventListener('visibilitychange', clearInputs);
    };
  }, [togglePause]);

  // Main 60fps canvas render & decoupled simulation loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width: worldW, height: worldH } = DEFAULT_GAME_CONFIG;
    canvas.width = worldW;
    canvas.height = worldH;

    let rafId = 0;
    let lastTime = performance.now();
    let lastHudSync = 0;

    // Static background stars for crisp game stage
    const stars = Array.from({ length: 42 }, (_, i) => ({
      x: ((i * 97) % worldW) + 8,
      y: ((i * 53) % (worldH - 120)) + 10,
      r: 0.9 + (i % 3) * 0.55,
      a: 0.25 + (i % 4) * 0.16,
    }));

    const render = (now: number) => {
      const rawDt = (now - lastTime) / 1000;
      lastTime = now;
      const dt = Math.min(Math.max(rawDt, 0), 0.05);

      // Compute movement direction from keys or mobile buttons
      const left = keysRef.current.has('arrowleft') || keysRef.current.has('a');
      const right = keysRef.current.has('arrowright') || keysRef.current.has('d');
      let moveDir = touchDirRef.current;
      if (moveDir === 0) {
        if (left && !right) moveDir = -1;
        else if (right && !left) moveDir = 1;
      }

      const prevState = gameRef.current;
      if (prevState.phase === 'playing') {
        const nextState = stepGameState(
          prevState,
          dt,
          { moveDir, pointerTargetX: pointerTargetRef.current },
          DEFAULT_GAME_CONFIG
        );
        gameRef.current = nextState;

        if (nextState.lastEvent === 'catch-gift' || nextState.lastEvent === 'catch-candy') {
          christmasAudio.playCatch(false);
          spawnParticles(nextState.player.x, nextState.player.y, '#FACC15', 10);
        } else if (nextState.lastEvent === 'catch-gold') {
          christmasAudio.playCatch(true);
          spawnParticles(nextState.player.x, nextState.player.y, '#FEF08A', 18);
          shakeRef.current = 0.15;
        } else if (nextState.lastEvent === 'hit-coal') {
          christmasAudio.playCoalHit();
          spawnParticles(nextState.player.x, nextState.player.y, '#EF4444', 16);
          shakeRef.current = 0.45;
        }

        if (nextState.phase === 'gameover') {
          saveBestScore(nextState.bestScore);
          christmasAudio.playGameOver();
          syncHudFromState(nextState);
        } else if (
          nextState.lastEvent !== 'none' ||
          now - lastHudSync > 160
        ) {
          lastHudSync = now;
          syncHudFromState(nextState);
        }
      }

      // Decay screen shake
      shakeRef.current = Math.max(0, shakeRef.current - dt * 1.8);
      const sx = shakeRef.current > 0 ? (Math.random() - 0.5) * shakeRef.current * 14 : 0;
      const sy = shakeRef.current > 0 ? (Math.random() - 0.5) * shakeRef.current * 10 : 0;

      // Draw frame
      ctx.save();
      ctx.translate(sx, sy);

      const bgGrad = ctx.createLinearGradient(0, 0, 0, worldH);
      bgGrad.addColorStop(0, '#07110C');
      bgGrad.addColorStop(0.75, '#0D2116');
      bgGrad.addColorStop(1, '#12291C');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(-10, -10, worldW + 20, worldH + 20);

      // Stars
      for (const s of stars) {
        ctx.fillStyle = `rgba(248, 245, 238, ${s.a})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Subtle moon
      ctx.fillStyle = 'rgba(254, 240, 138, 0.14)';
      ctx.beginPath();
      ctx.arc(worldW - 88, 64, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(254, 240, 138, 0.85)';
      ctx.beginPath();
      ctx.arc(worldW - 88, 64, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#07110C';
      ctx.beginPath();
      ctx.arc(worldW - 80, 60, 15, 0, Math.PI * 2);
      ctx.fill();

      // Snow ground hill
      ctx.fillStyle = '#E5ECE7';
      ctx.beginPath();
      ctx.moveTo(0, worldH - 22);
      ctx.quadraticCurveTo(worldW * 0.25, worldH - 36, worldW * 0.55, worldH - 24);
      ctx.quadraticCurveTo(worldW * 0.82, worldH - 14, worldW, worldH - 28);
      ctx.lineTo(worldW, worldH);
      ctx.lineTo(0, worldH);
      ctx.closePath();
      ctx.fill();

      // Draw falling items
      const state = gameRef.current;
      for (const item of state.items) {
        drawFallingItem(ctx, item);
      }

      // Draw player sleigh
      drawPlayerSleigh(ctx, state.player.x, state.player.y, state.player.width, state.player.height, state.player.vx);

      // Update & draw pooled particles
      const pool = particlesRef.current;
      for (let i = 0; i < PARTICLE_POOL_SIZE; i++) {
        const p = pool[i];
        if (!p.active) continue;
        p.life += dt;
        if (p.life >= p.maxLife) {
          p.active = false;
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 240 * dt;
        const alpha = 1 - p.life / p.maxLife;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      ctx.restore();
      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);
    return () => window.cancelAnimationFrame(rafId);
  }, [spawnParticles, syncHudFromState]);

  const handlePointerToWorld = (clientX: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0) return;
    const ratio = DEFAULT_GAME_CONFIG.width / rect.width;
    pointerTargetRef.current = (clientX - rect.left) * ratio;
  };

  return (
    <div className="w-full max-w-3xl mx-auto">
      {/* Compact Game HUD Strip */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3 px-1">
        <div className="flex flex-wrap items-center gap-5 text-sm">
          <div>
            <span className="block text-[11px] text-[#C2D1C5]">Score</span>
            <span data-testid="game-score" className="font-score text-xl font-bold text-[#F8F5EE]">
              {hud.score}
            </span>
          </div>
          <div>
            <span className="block text-[11px] text-[#C2D1C5]">Best</span>
            <span className="font-score text-xl font-bold text-[#EAB308]">{hud.bestScore}</span>
          </div>
          <div>
            <span className="block text-[11px] text-[#C2D1C5]">Time</span>
            <span className="font-score text-xl font-bold text-[#F8F5EE]">{hud.timeRemaining}s</span>
          </div>
          <div>
            <span className="block text-[11px] text-[#C2D1C5]">Lives</span>
            <div className="flex items-center gap-1 pt-1" aria-label={`${hud.lives} lives remaining`}>
              {Array.from({ length: DEFAULT_GAME_CONFIG.maxLives }, (_, i) => (
                <Heart
                  key={i}
                  className={`h-4 w-4 ${
                    i < hud.lives ? 'fill-[#DC2626] text-[#DC2626]' : 'text-[#C2D1C5]/30'
                  }`}
                />
              ))}
            </div>
          </div>
          {hud.combo >= 4 && (
            <div className="text-xs font-semibold text-[#FEF08A]">
              {hud.combo >= 8 ? '3× Combo' : '2× Combo'}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          {(hud.phase === 'playing' || hud.phase === 'paused') && (
            <button
              type="button"
              onClick={togglePause}
              aria-label={hud.phase === 'paused' ? 'Resume game' : 'Pause game'}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#F8F5EE]/15 bg-[#102419] text-[#F8F5EE] hover:bg-[#183425] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EAB308]"
            >
              {hud.phase === 'paused' ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
            </button>
          )}
          <button
            type="button"
            onClick={startGame}
            data-testid="game-restart-btn"
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#EAB308]/35 bg-[#102419] px-3.5 text-sm font-medium text-[#F8F5EE] hover:bg-[#183425] whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EAB308]"
          >
            <RotateCcw className="h-4 w-4" />
            Restart
          </button>
        </div>
      </div>

      {/* Canvas Arena */}
      <div className="relative overflow-hidden rounded-2xl border border-[#EAB308]/30 bg-[#07110C] shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
        <canvas
          ref={canvasRef}
          data-testid="gift-catcher-canvas"
          onPointerDown={(e) => {
            if (gameRef.current.phase !== 'playing') return;
            handlePointerToWorld(e.clientX);
          }}
          onPointerMove={(e) => {
            if (gameRef.current.phase !== 'playing') return;
            if (e.buttons > 0 || e.pointerType === 'touch') {
              handlePointerToWorld(e.clientX);
            }
          }}
          className="block w-full h-auto touch-none select-none"
        />

        {/* Overlay: Title */}
        {hud.phase === 'title' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#060D09]/80 p-6 text-center">
            <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#F8F5EE]">
              Catch the Christmas Gifts
            </h3>
            <p className="mt-2 max-w-md text-sm text-[#C2D1C5]">
              लाल गिफ्ट (+10), केन (+15), गोल्ड गिफ्ट (+25) पकड़ो — और काले कोयले (✕) से बचो!
            </p>
            <button
              type="button"
              data-start="true"
              onClick={startGame}
              className="mt-6 inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#DC2626] px-7 py-3 text-base font-semibold text-[#F8F5EE] hover:bg-[#B91C1C] transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EAB308]"
            >
              <Play className="h-4 w-4 fill-current" />
              Start Game
            </button>
            <p className="mt-4 text-xs text-[#C2D1C5]">
              Arrow Keys / A-D · Drag or tap buttons on mobile
            </p>
          </div>
        )}

        {/* Overlay: Paused */}
        {hud.phase === 'paused' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#060D09]/82 p-6 text-center">
            <h3 className="font-display text-2xl font-bold text-[#F8F5EE]">Game Paused</h3>
            <div className="mt-5 flex items-center gap-3">
              <button
                type="button"
                onClick={togglePause}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#EAB308] px-6 py-2.5 text-sm font-semibold text-[#060D09] hover:bg-[#FACC15] cursor-pointer"
              >
                <Play className="h-4 w-4 fill-current" />
                Resume
              </button>
              <button
                type="button"
                onClick={startGame}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#F8F5EE]/25 px-5 py-2.5 text-sm font-medium text-[#F8F5EE] hover:bg-[#F8F5EE]/10 cursor-pointer"
              >
                Restart
              </button>
            </div>
          </div>
        )}

        {/* Overlay: Game Over */}
        {hud.phase === 'gameover' && (
          <div
            data-testid="game-over-modal"
            className="absolute inset-0 flex flex-col items-center justify-center bg-[#060D09]/86 p-6 text-center"
          >
            <Trophy className="mb-2 h-9 w-9 text-[#EAB308]" />
            <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#F8F5EE]">
              {hud.lives <= 0 ? 'अरे कोयला लग गया!' : 'Time Up — शाबाश!'}
            </h3>
            <p className="mt-1 text-sm text-[#C2D1C5]">
              {hud.score >= 150
                ? 'तू तो Santa का असली VIP निकला!'
                : 'अच्छी कोशिश! एक बार फिर try कर और high score तोड़!'}
            </p>
            <div className="mt-5 flex items-center gap-8 text-center">
              <div>
                <span className="block text-xs text-[#C2D1C5]">Final Score</span>
                <span className="font-score text-2xl font-bold text-[#F8F5EE]">{hud.score}</span>
              </div>
              <div>
                <span className="block text-xs text-[#C2D1C5]">Gifts Caught</span>
                <span className="font-score text-2xl font-bold text-[#EAB308]">{hud.caughtCount}</span>
              </div>
              <div>
                <span className="block text-xs text-[#C2D1C5]">Best Score</span>
                <span className="font-score text-2xl font-bold text-[#FEF08A]">{hud.bestScore}</span>
              </div>
            </div>
            <button
              type="button"
              data-start="true"
              onClick={startGame}
              className="mt-6 inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#DC2626] px-7 py-3 text-base font-semibold text-[#F8F5EE] hover:bg-[#B91C1C] transition-colors whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              Play Again
            </button>
          </div>
        )}
      </div>

      {/* Mobile-friendly thumb controls */}
      <div className="mt-3 flex items-center justify-between gap-3 sm:hidden">
        <button
          type="button"
          aria-label="Move sleigh left"
          onPointerDown={() => {
            pointerTargetRef.current = null;
            touchDirRef.current = -1;
          }}
          onPointerUp={() => {
            touchDirRef.current = 0;
          }}
          onPointerLeave={() => {
            touchDirRef.current = 0;
          }}
          onPointerCancel={() => {
            touchDirRef.current = 0;
          }}
          className="flex h-12 flex-1 items-center justify-center rounded-xl border border-[#EAB308]/30 bg-[#102419] text-[#F8F5EE] active:bg-[#1E3B2B] select-none"
        >
          <ChevronLeft className="h-6 w-6" />
          Left
        </button>
        <button
          type="button"
          aria-label="Move sleigh right"
          onPointerDown={() => {
            pointerTargetRef.current = null;
            touchDirRef.current = 1;
          }}
          onPointerUp={() => {
            touchDirRef.current = 0;
          }}
          onPointerLeave={() => {
            touchDirRef.current = 0;
          }}
          onPointerCancel={() => {
            touchDirRef.current = 0;
          }}
          className="flex h-12 flex-1 items-center justify-center rounded-xl border border-[#EAB308]/30 bg-[#102419] text-[#F8F5EE] active:bg-[#1E3B2B] select-none"
        >
          Right
          <ChevronRight className="h-6 w-6" />
        </button>
      </div>
    </div>
  );
}
