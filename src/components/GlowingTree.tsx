import { useState } from 'react';
import { Sparkles } from 'lucide-react';

const TREE_LIGHTS = [
  { top: '12%', left: '50%', color: '#FEF08A', size: 12, delay: '0s' },
  { top: '26%', left: '46%', color: '#FACC15', size: 7, delay: '0.4s' },
  { top: '30%', left: '55%', color: '#EF4444', size: 8, delay: '1.1s' },
  { top: '41%', left: '40%', color: '#FEF08A', size: 8, delay: '0.8s' },
  { top: '44%', left: '52%', color: '#F59E0B', size: 8, delay: '1.5s' },
  { top: '47%', left: '61%', color: '#FACC15', size: 7, delay: '0.2s' },
  { top: '57%', left: '34%', color: '#EF4444', size: 8, delay: '0.9s' },
  { top: '59%', left: '48%', color: '#FEF08A', size: 9, delay: '1.7s' },
  { top: '62%', left: '64%', color: '#FACC15', size: 8, delay: '0.5s' },
  { top: '71%', left: '29%', color: '#F59E0B', size: 8, delay: '1.2s' },
  { top: '73%', left: '43%', color: '#EF4444', size: 8, delay: '0.3s' },
  { top: '74%', left: '56%', color: '#FEF08A', size: 8, delay: '1.0s' },
  { top: '72%', left: '69%', color: '#FACC15', size: 8, delay: '1.8s' },
];

export function GlowingTree() {
  const [imgError, setImgError] = useState(false);

  return (
    <div className="relative mx-auto w-full max-w-[260px] sm:max-w-[300px] lg:max-w-[320px] select-none">
      {/* Subtle warm starlight aura behind the tree */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-4 rounded-full opacity-45 blur-3xl"
        style={{
          background:
            'radial-gradient(circle at 50% 25%, rgba(234,179,8,0.28), rgba(220,38,38,0.08) 55%, transparent 75%)',
        }}
      />

      {!imgError ? (
        <div className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl">
          <img
            src="/src/assets/images/festive_christmas_tree_1798171722002.jpg"
            alt="Glowing decorated Christmas tree with golden lights and red ornaments"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover blend-mask-tree mix-blend-lighten"
          />
          {/* Live twinkling fairy light orbs layered onto tree */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            {TREE_LIGHTS.map((light, idx) => (
              <span
                key={idx}
                className="animate-twinkle absolute rounded-full"
                style={{
                  top: light.top,
                  left: light.left,
                  width: `${light.size}px`,
                  height: `${light.size}px`,
                  backgroundColor: light.color,
                  boxShadow: `0 0 ${light.size * 2.1}px ${light.size * 0.6}px ${light.color}cc`,
                  transform: 'translate(-50%, -50%)',
                  animationDelay: light.delay,
                  animationDuration: `${1.8 + (idx % 3) * 0.5}s`,
                }}
              />
            ))}
          </div>
        </div>
      ) : (
        <div className="flex aspect-[3/4] w-full flex-col items-center justify-center rounded-2xl border border-[#EAB308]/25 bg-[#102419] p-6 text-center">
          <Sparkles className="mb-3 h-10 w-10 text-[#EAB308]" />
          <p className="font-display text-lg text-[#F8F5EE]">Festive Christmas Tree</p>
        </div>
      )}
    </div>
  );
}
