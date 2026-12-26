import { useState } from 'react';
import { Gamepad2, RotateCcw, Sparkles } from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { festivalAudio } from '../../utils/festivalAudio';

interface Splash {
  id: number;
  x: number;
  y: number;
  color: string;
  size: number;
}

const GULAL_OPTIONS = [
  { id: 'pink', hex: '#EC4899', hi: 'गुलाबी (Pink)', en: 'Pink Gulal' },
  { id: 'yellow', hex: '#FACC15', hi: 'पीला (Yellow)', en: 'Marigold Yellow' },
  { id: 'cyan', hex: '#0EA5E9', hi: 'नीला (Sky Blue)', en: 'Sky Blue' },
  { id: 'green', hex: '#22C55E', hi: 'हरा (Green)', en: 'Spring Green' },
  { id: 'purple', hex: '#A855F7', hi: 'बैंगनी (Purple)', en: 'Royal Purple' },
  { id: 'orange', hex: '#F97316', hi: 'नारंगी (Orange)', en: 'Kesariya Orange' },
];

export function HoliExperience() {
  const { lang, navigate } = usePlatform();
  const [splashes, setSplashes] = useState<Splash[]>([]);
  const [targetIdx, setTargetIdx] = useState(() => Math.floor(Math.random() * GULAL_OPTIONS.length));
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState('');

  const addSplash = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    const color = GULAL_OPTIONS[Math.floor(Math.random() * GULAL_OPTIONS.length)].hex;
    festivalAudio.playPreset('sparkle');
    setSplashes((prev) => [
      ...prev.slice(-24),
      { id: Date.now() + Math.random(), x, y, color, size: 52 + Math.random() * 44 },
    ]);
  };

  const target = GULAL_OPTIONS[targetIdx];

  const guessColor = (id: string) => {
    if (id === target.id) {
      festivalAudio.playPreset('celebration');
      setScore((s) => s + 10);
      setFeedback(lang === 'hi' ? 'सही जवाब! +10' : 'Exact match! +10');
      setTargetIdx((i) => (i + 1 + Math.floor(Math.random() * (GULAL_OPTIONS.length - 1))) % GULAL_OPTIONS.length);
    } else {
      setFeedback(lang === 'hi' ? 'फिर से कोशिश करें!' : 'Try another color!');
    }
  };

  return (
    <div className="space-y-6 rounded-2xl border border-[#EC4899]/30 festival-bg-surface p-5 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-[#DB2777] dark:text-[#F472B6]">
            {lang === 'hi' ? 'होली इंटरएक्टिव स्टूडियो' : 'Holi Interactive Studio'}
          </p>
          <h3 className="font-display text-2xl font-bold text-[#14221A] dark:text-[#F8F5EE]">
            {lang === 'hi' ? 'डिजिटल गुलाल स्प्लैश और कलर मैच' : 'Digital Gulal Splash & Color Match'}
          </h3>
        </div>
        <button
          type="button"
          onClick={() => navigate('/games?tab=guess-festival')}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#DB2777] px-4 py-2 text-xs font-semibold text-white hover:bg-[#BE185D] cursor-pointer"
        >
          <Gamepad2 className="h-3.5 w-3.5" />
          {lang === 'hi' ? 'होली क्विज़' : 'Festival Quiz'}
        </button>
      </div>

      {/* Tap-to-splash board */}
      <div
        role="button"
        tabIndex={0}
        onClick={addSplash}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            festivalAudio.playPreset('sparkle');
            setSplashes((prev) => [
              ...prev.slice(-24),
              {
                id: Date.now(),
                x: 20 + Math.random() * 60,
                y: 20 + Math.random() * 60,
                color: GULAL_OPTIONS[Math.floor(Math.random() * GULAL_OPTIONS.length)].hex,
                size: 64,
              },
            ]);
          }
        }}
        className="relative h-44 w-full overflow-hidden rounded-xl border border-[#EC4899]/25 bg-[#190D18] cursor-pointer select-none"
      >
        {splashes.map((s) => (
          <span
            key={s.id}
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full opacity-80 blur-[1px]"
            style={{
              left: `${s.x}%`,
              top: `${s.y}%`,
              width: s.size,
              height: s.size,
              background: `radial-gradient(circle, ${s.color} 0%, ${s.color}AA 55%, transparent 100%)`,
            }}
          />
        ))}
        <div className="relative z-10 flex h-full flex-col items-center justify-center p-4 text-center">
          <Sparkles className="h-5 w-5 text-[#FACC15]" />
          <p className="mt-1 text-sm font-semibold text-white">
            {lang === 'hi' ? 'रंग उड़ाने के लिए कहीं भी टैप करें!' : 'Tap anywhere to throw herbal color splashes!'}
          </p>
          {splashes.length > 0 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setSplashes([]);
              }}
              className="mt-2 inline-flex items-center gap-1 rounded-lg bg-white/15 px-3 py-1 text-xs text-white hover:bg-white/25 cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" /> {lang === 'hi' ? 'साफ़ करें' : 'Clear board'}
            </button>
          )}
        </div>
      </div>

      {/* Color Match Mini-Game */}
      <div className="rounded-xl border border-[#14221A]/10 dark:border-white/10 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-semibold text-[#14221A] dark:text-[#F8F5EE]">
            {lang === 'hi' ? `कौन सा रंग चुनें: ${target.hi}` : `Match the color: ${target.en}`}
          </p>
          <span className="font-score text-xs font-bold text-[#DB2777] dark:text-[#FACC15]">
            Score: {score}
          </span>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2.5 sm:grid-cols-6">
          {GULAL_OPTIONS.map((c) => (
            <button
              key={c.id}
              type="button"
              aria-label={c.en}
              onClick={() => guessColor(c.id)}
              className="h-11 rounded-xl border-2 border-white/20 transition-transform hover:scale-105 cursor-pointer"
              style={{ backgroundColor: c.hex }}
            />
          ))}
        </div>
        {feedback && <p className="mt-2 text-xs font-medium text-[#DB2777] dark:text-[#F472B6]">{feedback}</p>}
      </div>
    </div>
  );
}
