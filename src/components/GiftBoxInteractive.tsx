import { useMemo, useState } from 'react';
import { Gift, RotateCcw, Sparkles, ChevronRight } from 'lucide-react';
import {
  GIFT_REVEALS,
  OPEN_GIFT_BUTTON_LABEL,
  SENDER_SIGNATURE,
  type GiftRevealItem,
} from '../data/christmasContent';

interface GiftBoxInteractiveProps {
  isOpened: boolean;
  onOpenGift: () => void;
  onOpenAnother: () => void;
  onReplay: () => void;
  activeGift: GiftRevealItem;
  recipientName?: string;
}

const PARTICLE_COLORS = ['#FACC15', '#EF4444', '#FEF08A', '#22C55E', '#F8F5EE', '#F59E0B'];

export function GiftBoxInteractive({
  isOpened,
  onOpenGift,
  onOpenAnother,
  onReplay,
  activeGift,
  recipientName,
}: GiftBoxInteractiveProps) {
  const [isOpeningAnim, setIsOpeningAnim] = useState(false);

  const particles = useMemo(
    () =>
      Array.from({ length: 22 }, (_, i) => {
        const angle = (Math.PI * 2 * i) / 22 + (i % 3) * 0.14;
        const dist = 78 + (i % 4) * 34;
        return {
          id: i,
          tx: `${Math.cos(angle) * dist}px`,
          ty: `${Math.sin(angle) * dist - 36}px`,
          rot: `${(i % 2 === 0 ? 1 : -1) * (120 + i * 18)}deg`,
          color: PARTICLE_COLORS[i % PARTICLE_COLORS.length],
          size: 7 + (i % 3) * 3,
          delay: `${(i % 5) * 0.04}s`,
        };
      }),
    []
  );

  const handleOpenClick = () => {
    if (isOpened || isOpeningAnim) return;
    setIsOpeningAnim(true);
    window.setTimeout(() => {
      setIsOpeningAnim(false);
      onOpenGift();
    }, 360);
  };

  return (
    <div id="gift-section" className="relative flex flex-col items-center">
      {/* Interactive Gift Box SVG/CSS visual */}
      <div className="relative mb-5 flex h-44 w-44 items-center justify-center">
        {/* Warm glow behind box */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 rounded-full blur-2xl transition-opacity duration-500 ${
            isOpened ? 'opacity-80' : 'opacity-40'
          }`}
          style={{
            background:
              'radial-gradient(circle, rgba(234,179,8,0.45) 0%, rgba(220,38,38,0.22) 55%, transparent 78%)',
          }}
        />

        {/* Burst particles when gift opens */}
        {isOpened && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 z-20"
            key={activeGift.id}
          >
            {particles.map((p) => (
              <span
                key={p.id}
                className="animate-particle absolute rounded-sm"
                style={
                  {
                    width: `${p.size}px`,
                    height: `${p.size}px`,
                    backgroundColor: p.color,
                    '--tx': p.tx,
                    '--ty': p.ty,
                    '--rot': p.rot,
                    animationDelay: p.delay,
                    boxShadow: `0 0 8px ${p.color}`,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>
        )}

        <button
          type="button"
          onClick={isOpened ? onOpenAnother : handleOpenClick}
          aria-label={isOpened ? 'Open another Christmas gift' : 'Open your Christmas gift box'}
          className={`group relative z-10 flex h-36 w-36 items-center justify-center rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EAB308] ${
            isOpeningAnim ? 'animate-gift-wobble' : !isOpened ? 'animate-gift-idle cursor-pointer' : 'cursor-pointer'
          }`}
        >
          {/* Gift SVG Box */}
          <svg viewBox="0 0 160 160" className="h-full w-full overflow-visible drop-shadow-[0_14px_24px_rgba(0,0,0,0.55)]">
            {/* Lid */}
            <g className={isOpened ? 'animate-lid-pop origin-center' : 'transition-transform duration-300 group-hover:-translate-y-1.5'}>
              {/* Ribbon bow */}
              <path
                d="M80 42 C60 18, 36 22, 46 42 C52 50, 72 48, 80 44 Z"
                fill="#EAB308"
                stroke="#92400E"
                strokeWidth="2"
              />
              <path
                d="M80 42 C100 18, 124 22, 114 42 C108 50, 88 48, 80 44 Z"
                fill="#FACC15"
                stroke="#92400E"
                strokeWidth="2"
              />
              <circle cx="80" cy="43" r="8" fill="#FEF08A" stroke="#92400E" strokeWidth="2" />
              {/* Lid rectangle */}
              <rect x="20" y="46" width="120" height="26" rx="5" fill="#B91C1C" stroke="#7F1D1D" strokeWidth="2.5" />
              <rect x="70" y="46" width="20" height="26" fill="#EAB308" />
              <rect x="22" y="48" width="116" height="5" rx="2" fill="rgba(255,255,255,0.18)" />
            </g>

            {/* Box inner light glow when open */}
            {isOpened && (
              <ellipse cx="80" cy="72" rx="46" ry="12" fill="#FEF08A" opacity="0.88" />
            )}

            {/* Base box */}
            <rect x="28" y="70" width="104" height="72" rx="6" fill="#DC2626" stroke="#7F1D1D" strokeWidth="2.5" />
            {/* Side shading */}
            <rect x="28" y="70" width="22" height="72" rx="4" fill="rgba(0,0,0,0.14)" />
            <rect x="110" y="70" width="22" height="72" rx="4" fill="rgba(255,255,255,0.06)" />
            {/* Vertical gold ribbon */}
            <rect x="70" y="70" width="20" height="72" fill="#EAB308" />
            <rect x="75" y="70" width="4" height="72" fill="rgba(254,240,138,0.45)" />
            {/* Horizontal gold ribbon */}
            <rect x="28" y="99" width="104" height="14" fill="#EAB308" />
          </svg>
        </button>
      </div>

      {/* Primary Action OR Surprise Reveal Card */}
      {!isOpened ? (
        <div className="flex flex-col items-center gap-3 text-center">
          <button
            type="button"
            onClick={handleOpenClick}
            data-testid="open-gift-button"
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#DC2626] px-6 py-3 text-base font-semibold text-[#F8F5EE] shadow-[0_8px_28px_rgba(220,38,38,0.45)] transition-all duration-200 hover:bg-[#B91C1C] hover:scale-[1.02] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EAB308] whitespace-nowrap cursor-pointer"
          >
            {OPEN_GIFT_BUTTON_LABEL}
          </button>
          <p className="text-xs text-[#C2D1C5]">
            {recipientName ? `${recipientName}, गारंटी है चेहरे पर बड़ी smile आएगी!` : 'क्लिक करके देख Santa ने क्या छुपाया है!'}
          </p>
        </div>
      ) : (
        <div
          key={activeGift.id}
          data-testid="gift-reveal-card"
          className="animate-reveal-card w-full max-w-lg rounded-2xl border border-[#EAB308]/35 bg-[#102419] p-6 text-left shadow-[0_18px_40px_rgba(0,0,0,0.45)]"
        >
          <div className="mb-2 flex items-center gap-2 text-xs text-[#EAB308]">
            <Sparkles className="h-4 w-4 shrink-0" />
            <span>
              Surprise Unlocked · {GIFT_REVEALS.findIndex((g) => g.id === activeGift.id) + 1}/{GIFT_REVEALS.length}
            </span>
          </div>

          <h3 className="font-display text-xl sm:text-2xl font-bold leading-snug text-[#F8F5EE]">
            {recipientName ? `${recipientName} के लिए: ` : ''}
            {activeGift.title}
          </h3>

          <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#FEF08A]">
            {activeGift.punchline}
          </p>

          <p className="mt-3 border-t border-[#F8F5EE]/10 pt-3 text-sm leading-relaxed text-[#E2EAE3]">
            {activeGift.heartfelt}
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-[#C2D1C5]">
            <span>
              Pass: <span className="font-score text-[#F8F5EE]">{activeGift.voucherCode}</span>
            </span>
            <span className="font-medium text-[#EAB308]">— {SENDER_SIGNATURE}</span>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onOpenAnother}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg bg-[#EAB308] px-4 py-2 text-sm font-semibold text-[#060D09] transition-colors hover:bg-[#FACC15] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FEF08A] whitespace-nowrap cursor-pointer"
            >
              <Gift className="h-4 w-4" />
              अगला गिफ्ट खोलो
              <ChevronRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onReplay}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-[#F8F5EE]/20 px-4 py-2 text-sm font-medium text-[#F8F5EE] transition-colors hover:bg-[#F8F5EE]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EAB308] whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              फिर से छुपाओ
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
