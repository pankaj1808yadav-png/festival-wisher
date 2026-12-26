import { useEffect, useState } from 'react';
import type { AmbientEffectType } from '../types/platform';

interface ParticleSpec {
  id: number;
  left: string;
  size: number;
  delay: string;
  duration: string;
  color: string;
}

const HOLI_COLORS = ['#EC4899', '#FACC15', '#38BDF8', '#22C55E', '#A855F7', '#F97316'];
const TRICOLOR_COLORS = ['#FF9933', '#FFFFFF', '#138808'];
const PETAL_COLORS = ['#F472B6', '#FB7185', '#FBBF24', '#FCA5A5'];
const SPARKLE_COLORS = ['#FACC15', '#F59E0B', '#FFFFFF', '#FDE68A'];

function buildParticles(effect: AmbientEffectType): ParticleSpec[] {
  const count = effect === 'snow' ? 18 : 12;
  const palette =
    effect === 'holi-splash'
      ? HOLI_COLORS
      : effect === 'tricolor'
        ? TRICOLOR_COLORS
        : effect === 'petals'
          ? PETAL_COLORS
          : SPARKLE_COLORS;
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    left: `${(i * 9 + (i % 3) * 5) % 98}%`,
    size: effect === 'holi-splash' ? 12 + (i % 4) * 6 : effect === 'diyas' || effect === 'lanterns' ? 14 : 6 + (i % 3) * 3,
    delay: `${(i * 0.45) % 6}s`,
    duration: `${7 + (i % 5) * 1.8}s`,
    color: palette[i % palette.length],
  }));
}

/**
 * Mobile-optimized, reduced-motion-safe decorative festival ambiance layer.
 * Uses pure CSS transforms with pointer-events-none so it never blocks clicks or ads.
 */
export function FestivalAmbientEffect({ effect, enabled }: { effect: AmbientEffectType; enabled: boolean }) {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener?.('change', sync);
    return () => mq.removeEventListener?.('change', sync);
  }, []);

  if (!enabled || effect === 'none' || reducedMotion) return null;

  const particles = buildParticles(effect);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-10 overflow-hidden"
    >
      {effect === 'crescent' && (
        <div
          className="absolute right-6 top-20 h-14 w-14 rounded-full opacity-40"
          style={{
            boxShadow: 'inset -10px -4px 0 0 #FDE047',
            filter: 'drop-shadow(0 0 12px rgba(250,204,21,0.45))',
          }}
        />
      )}

      {particles.map((p) => {
        if (effect === 'snow') {
          return (
            <span
              key={p.id}
              className="animate-ambient-fall absolute -top-4 rounded-full bg-white/55"
              style={{
                left: p.left,
                width: p.size,
                height: p.size,
                animationDelay: p.delay,
                animationDuration: p.duration,
              }}
            />
          );
        }

        if (effect === 'diyas' || effect === 'lanterns') {
          return (
            <span
              key={p.id}
              className="animate-ambient-float absolute -bottom-4 rounded-full opacity-55"
              style={{
                left: p.left,
                width: p.size,
                height: p.size,
                background:
                  effect === 'diyas'
                    ? 'radial-gradient(circle, #FEF08A 0%, #F59E0B 55%, transparent 100%)'
                    : 'radial-gradient(circle, #FDBA74 0%, #EA580C 60%, transparent 100%)',
                animationDelay: p.delay,
                animationDuration: p.duration,
              }}
            />
          );
        }

        if (effect === 'fireworks') {
          return (
            <span
              key={p.id}
              className="animate-ambient-twinkle absolute rounded-full opacity-60"
              style={{
                left: p.left,
                top: `${8 + (p.id * 11) % 38}%`,
                width: p.size,
                height: p.size,
                backgroundColor: p.color,
                boxShadow: `0 0 12px ${p.color}`,
                animationDelay: p.delay,
                animationDuration: `${2.2 + (p.id % 3) * 0.9}s`,
              }}
            />
          );
        }

        if (effect === 'holi-splash') {
          return (
            <span
              key={p.id}
              className="animate-ambient-float absolute bottom-0 rounded-full opacity-25 blur-[2px]"
              style={{
                left: p.left,
                width: p.size * 1.6,
                height: p.size * 1.6,
                backgroundColor: p.color,
                animationDelay: p.delay,
                animationDuration: p.duration,
              }}
            />
          );
        }

        if (effect === 'tricolor') {
          return (
            <span
              key={p.id}
              className="animate-ambient-fall absolute -top-4 rounded-sm opacity-45"
              style={{
                left: p.left,
                width: p.size + 4,
                height: 4,
                backgroundColor: p.color,
                animationDelay: p.delay,
                animationDuration: p.duration,
              }}
            />
          );
        }

        return (
          <span
            key={p.id}
            className="animate-ambient-fall absolute -top-4 rounded-full opacity-45"
            style={{
              left: p.left,
              width: p.size,
              height: effect === 'petals' ? p.size * 1.35 : p.size,
              backgroundColor: p.color,
              animationDelay: p.delay,
              animationDuration: p.duration,
            }}
          />
        );
      })}
    </div>
  );
}
