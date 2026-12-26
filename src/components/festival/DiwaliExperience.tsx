import { useState } from 'react';
import { Download, Flame, Gamepad2, Gift, RotateCcw } from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { festivalAudio } from '../../utils/festivalAudio';

const RANGOLI_COLORS = ['#F59E0B', '#DC2626', '#EC4899', '#10B981', '#FACC15', '#3B82F6', '#F8F5EE'];
const DIWALI_SURPRISES = {
  hi: [
    'आज का शुभ संदेश: एक मिट्टी का दीया जलाएँ और किसी पुराने दोस्त को धन्यवाद संदेश भेजें।',
    'दिवाली सरप्राइज़: इस साल घर की सजावट में प्लास्टिक की जगह गेंदे के फूलों और कागज़ की लैंप का उपयोग करें।',
    'खुशियों का उपहार: आपकी मुस्कान ही इस दिवाली की सबसे चमकदार रोशनी है — शुभ दीपावली!',
  ],
  en: [
    'Diwali Blessing: Light one clay diya and send a thank-you note to an old friend tonight.',
    'Eco Tip: Trade disposable plastics for marigold garlands, chalk rangoli, and warm clay lamps.',
    'Warm Surprise: May your home glow with laughter, peace, and steady new beginnings!',
  ],
};

const SIZE = 7;

export function DiwaliExperience() {
  const { lang, navigate } = usePlatform();
  const [litDiyas, setLitDiyas] = useState<boolean[]>([true, false, false, true, false]);
  const [activeColor, setActiveColor] = useState(RANGOLI_COLORS[0]);
  const [grid, setGrid] = useState<string[]>(() => {
    const arr = Array(SIZE * SIZE).fill('');
    const mid = Math.floor(SIZE / 2);
    arr[mid * SIZE + mid] = '#FACC15';
    return arr;
  });
  const [surpriseIdx, setSurpriseIdx] = useState<number | null>(null);

  const toggleDiya = (idx: number) => {
    festivalAudio.playPreset('sparkle');
    setLitDiyas((prev) => prev.map((v, i) => (i === idx ? !v : v)));
  };

  const lightAll = () => {
    festivalAudio.playPreset('celebration');
    setLitDiyas([true, true, true, true, true]);
  };

  const paintCell = (r: number, c: number) => {
    setGrid((prev) => {
      const next = [...prev];
      const coords: [number, number][] = [
        [r, c],
        [r, SIZE - 1 - c],
        [SIZE - 1 - r, c],
        [SIZE - 1 - r, SIZE - 1 - c],
      ];
      for (const [rr, cc] of coords) {
        next[rr * SIZE + cc] = activeColor;
      }
      return next;
    });
  };

  const downloadRangoli = () => {
    const canvas = document.createElement('canvas');
    const cell = 64;
    const pad = 40;
    canvas.width = SIZE * cell + pad * 2;
    canvas.height = SIZE * cell + pad * 2;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#140E06';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        const col = grid[r * SIZE + c];
        const cx = pad + c * cell + cell / 2;
        const cy = pad + r * cell + cell / 2;
        ctx.beginPath();
        ctx.arc(cx, cy, cell * 0.4, 0, Math.PI * 2);
        ctx.fillStyle = col || 'rgba(255,255,255,0.08)';
        ctx.fill();
      }
    }
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = 'christmas-magic-rangoli.png';
    a.click();
  };

  const litCount = litDiyas.filter(Boolean).length;

  return (
    <div className="space-y-6 rounded-2xl border border-[#F59E0B]/30 festival-bg-surface p-5 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-[#D97706] dark:text-[#FBBF24]">
            {lang === 'hi' ? 'दिवाली इंटरएक्टिव स्टूडियो' : 'Diwali Interactive Studio'}
          </p>
          <h3 className="font-display text-2xl font-bold text-[#14221A] dark:text-[#F8F5EE]">
            {lang === 'hi' ? 'दीये जलाएँ और अपनी रंगोली बनाएँ' : 'Light the Diyas & Create Your Rangoli'}
          </h3>
        </div>
        <button
          type="button"
          onClick={() => navigate('/games?tab=memory-match')}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#D97706] px-4 py-2 text-xs font-semibold text-white hover:bg-[#B45309] cursor-pointer"
        >
          <Gamepad2 className="h-3.5 w-3.5" />
          {lang === 'hi' ? 'मेमोरी गेम' : 'Memory Game'}
        </button>
      </div>

      {/* Interactive Diyas Row */}
      <div className="rounded-xl border border-[#F59E0B]/20 bg-[#181007]/5 dark:bg-[#0D0904]/70 p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-medium text-[#43574B] dark:text-[#FDE68A]">
            {lang === 'hi' ? `जले हुए दीये: ${litCount} / 5` : `Lit Diyas: ${litCount} / 5`}
          </span>
          <button
            type="button"
            onClick={lightAll}
            className="text-xs font-semibold text-[#D97706] dark:text-[#FBBF24] hover:underline cursor-pointer"
          >
            {lang === 'hi' ? 'सभी 5 दीये जलाएँ' : 'Light all 5 diyas'}
          </button>
        </div>
        <div className="flex flex-wrap items-center justify-around gap-3 py-2">
          {litDiyas.map((lit, i) => (
            <button
              key={i}
              type="button"
              onClick={() => toggleDiya(i)}
              aria-label={`Toggle diya ${i + 1}`}
              className="group flex flex-col items-center gap-1.5 rounded-xl p-2 transition-transform hover:scale-105 cursor-pointer"
            >
              <span
                className={`flex h-9 w-9 items-center justify-center rounded-full transition-all ${
                  lit
                    ? 'bg-[#F59E0B]/25 text-[#F59E0B] shadow-[0_0_20px_rgba(245,158,11,0.65)]'
                    : 'bg-black/10 dark:bg-white/10 text-[#64748B]'
                }`}
              >
                <Flame className={`h-5 w-5 ${lit ? 'fill-[#FACC15]' : ''}`} />
              </span>
              <span className="h-3.5 w-12 rounded-b-full bg-gradient-to-b from-[#B45309] to-[#78350F]" />
            </button>
          ))}
        </div>
      </div>

      {/* Symmetrical Rangoli Creator + Surprise Box */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            {RANGOLI_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                aria-label={`Select color ${c}`}
                onClick={() => setActiveColor(c)}
                className={`h-7 w-7 rounded-full border-2 transition-transform cursor-pointer ${
                  activeColor === c ? 'scale-110 border-[#14221A] dark:border-white' : 'border-transparent'
                }`}
                style={{ backgroundColor: c }}
              />
            ))}
            <button
              type="button"
              onClick={() => setGrid(Array(SIZE * SIZE).fill(''))}
              className="ml-auto inline-flex items-center gap-1 rounded-lg border border-[#14221A]/15 dark:border-white/15 px-2.5 py-1 text-xs cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" /> {lang === 'hi' ? 'साफ़ करें' : 'Clear'}
            </button>
            <button
              type="button"
              onClick={downloadRangoli}
              className="inline-flex items-center gap-1 rounded-lg bg-[#D97706] px-2.5 py-1 text-xs font-semibold text-white cursor-pointer"
            >
              <Download className="h-3 w-3" /> PNG
            </button>
          </div>
          <div className="mx-auto grid max-w-[300px] grid-cols-7 gap-1.5 rounded-xl bg-[#140E06] p-3">
            {grid.map((col, idx) => {
              const r = Math.floor(idx / SIZE);
              const c = idx % SIZE;
              return (
                <button
                  key={idx}
                  type="button"
                  aria-label={`Rangoli cell ${r + 1}-${c + 1}`}
                  onClick={() => paintCell(r, c)}
                  className="aspect-square rounded-full border border-white/10 transition-colors cursor-pointer"
                  style={{ backgroundColor: col || 'rgba(255,255,255,0.08)' }}
                />
              );
            })}
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#F59E0B]/25 bg-[#F59E0B]/5 p-5 lg:col-span-5">
          <div>
            <p className="text-xs font-semibold text-[#D97706] dark:text-[#FBBF24]">
              {lang === 'hi' ? 'दिवाली सरप्राइज़ गिफ्ट' : 'Diwali Surprise Box'}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-[#14221A] dark:text-[#F8F5EE]">
              {surpriseIdx === null
                ? lang === 'hi'
                  ? 'बटन दबाकर आज का शुभ संदेश और सरप्राइज़ खोलें।'
                  : 'Tap below to reveal your festive blessing and eco-celebration idea.'
                : DIWALI_SURPRISES[lang][surpriseIdx]}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              festivalAudio.playPreset('celebration');
              setSurpriseIdx((prev) => (prev === null ? 0 : (prev + 1) % DIWALI_SURPRISES.en.length));
            }}
            className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-[#D97706] px-4 py-2 text-sm font-semibold text-white hover:bg-[#B45309] cursor-pointer"
          >
            <Gift className="h-4 w-4" />
            {lang === 'hi' ? 'सरप्राइज़ खोलें' : 'Open Diwali Surprise'}
          </button>
        </div>
      </div>
    </div>
  );
}
