import { useCallback, useEffect, useState } from 'react';
import { Gift, Play, RotateCcw, Trophy } from 'lucide-react';
import { christmasAudio } from '../../utils/christmasAudio';
import { usePlatform } from '../../context/PlatformContext';

const BEST_KEY = 'cm_santa_challenge_best_v1';
const BOX_LABELS = [
  { id: 0, color: 'bg-[#DC2626] hover:bg-[#B91C1C] border-[#7F1D1D]', icon: '🎁', labelHi: 'लाल गिफ्ट', labelEn: 'Red Box' },
  { id: 1, color: 'bg-[#EAB308] hover:bg-[#CA8A04] border-[#713F12]', icon: '⭐', labelHi: 'गोल्ड स्टार', labelEn: 'Gold Star' },
  { id: 2, color: 'bg-[#15803D] hover:bg-[#166534] border-[#14532D]', icon: '🎄', labelHi: 'पाइन बॉक्स', labelEn: 'Pine Box' },
  { id: 3, color: 'bg-[#1D4ED8] hover:bg-[#1E40AF] border-[#1E3A8A]', icon: '❄️', labelHi: 'विंटर बॉक्स', labelEn: 'Winter Box' },
];

export function SantaGiftChallenge() {
  const { lang } = usePlatform();
  const [phase, setPhase] = useState<'title' | 'showing' | 'input' | 'gameover'>('title');
  const [sequence, setSequence] = useState<number[]>([]);
  const [playerStep, setPlayerStep] = useState(0);
  const [activeLit, setActiveLit] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(() => {
    try {
      return Number(window.localStorage.getItem(BEST_KEY) || 0) || 0;
    } catch {
      return 0;
    }
  });

  const playSequence = useCallback((seq: number[]) => {
    setPhase('showing');
    setActiveLit(null);
    seq.forEach((boxId, idx) => {
      window.setTimeout(() => {
        setActiveLit(boxId);
        christmasAudio.playClick();
      }, 420 + idx * 620);
      window.setTimeout(() => {
        setActiveLit(null);
      }, 420 + idx * 620 + 360);
    });
    window.setTimeout(() => {
      setActiveLit(null);
      setPlayerStep(0);
      setPhase('input');
    }, 420 + seq.length * 620 + 100);
  }, []);

  const startNewGame = useCallback(() => {
    const first = Math.floor(Math.random() * 4);
    setScore(0);
    setSequence([first]);
    playSequence([first]);
  }, [playSequence]);

  const handlePick = useCallback(
    (boxId: number) => {
      if (phase !== 'input') return;
      setActiveLit(boxId);
      window.setTimeout(() => setActiveLit(null), 180);

      if (sequence[playerStep] === boxId) {
        christmasAudio.playCatch(false);
        const nextStep = playerStep + 1;
        if (nextStep >= sequence.length) {
          const nextScore = score + 10 + sequence.length * 5;
          setScore(nextScore);
          if (nextScore > best) {
            setBest(nextScore);
            try {
              window.localStorage.setItem(BEST_KEY, String(nextScore));
            } catch {
              // ignore storage errors
            }
          }
          const extended = [...sequence, Math.floor(Math.random() * 4)];
          setSequence(extended);
          window.setTimeout(() => playSequence(extended), 450);
        } else {
          setPlayerStep(nextStep);
        }
      } else {
        christmasAudio.playCoalHit();
        setPhase('gameover');
      }
    },
    [phase, sequence, playerStep, score, best, playSequence]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (phase !== 'input') return;
      const idx = ['1', '2', '3', '4'].indexOf(e.key);
      if (idx !== -1) {
        handlePick(idx);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, handlePick]);

  return (
    <div className="mx-auto max-w-xl rounded-2xl border border-[#14221A]/15 dark:border-[#EAB308]/25 bg-white dark:bg-[#0E1E15] p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-xl font-bold text-[#14221A] dark:text-[#F8F5EE]">
            {lang === 'hi' ? 'सांता गिफ्ट चैलेंज (मेमोरी ऑर्डर)' : 'Santa Gift Challenge'}
          </h3>
          <p className="text-xs text-[#43574B] dark:text-[#C2D1C5]">
            {lang === 'hi'
              ? 'जिस क्रम में गिफ्ट चमकें, ठीक उसी क्रम में दबाएँ (कीबोर्ड 1–4 या टैप)।'
              : 'Repeat the exact glowing gift order (tap or press keys 1–4).'}
          </p>
        </div>
        <div className="flex items-center gap-4 text-sm">
          <div>
            <span className="block text-[10px] text-[#43574B] dark:text-[#C2D1C5]">Score</span>
            <span className="font-score text-lg font-bold text-[#14221A] dark:text-[#F8F5EE]">{score}</span>
          </div>
          <div>
            <span className="block text-[10px] text-[#43574B] dark:text-[#C2D1C5]">Best</span>
            <span className="font-score text-lg font-bold text-[#B45309] dark:text-[#EAB308]">{best}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3.5 my-5">
        {BOX_LABELS.map((box) => {
          const isLit = activeLit === box.id;
          return (
            <button
              key={box.id}
              type="button"
              disabled={phase !== 'input'}
              onClick={() => handlePick(box.id)}
              className={`flex h-28 flex-col items-center justify-center rounded-2xl border-2 text-white transition-all duration-150 cursor-pointer disabled:cursor-default ${
                box.color
              } ${
                isLit
                  ? 'scale-105 brightness-125 ring-4 ring-[#FEF08A]'
                  : phase === 'input'
                    ? 'opacity-95'
                    : 'opacity-70'
              }`}
            >
              <span className="text-3xl" aria-hidden="true">{box.icon}</span>
              <span className="mt-1.5 text-xs font-semibold">
                {box.id + 1}. {lang === 'hi' ? box.labelHi : box.labelEn}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
        <span className="text-xs font-medium text-[#43574B] dark:text-[#C2D1C5]">
          {phase === 'title' && (lang === 'hi' ? 'शुरू करने के लिए बटन दबाएँ' : 'Press Start to begin')}
          {phase === 'showing' && (lang === 'hi' ? `क्रम ध्यान से देखें (${sequence.length})...` : `Watch Santa’s sequence (${sequence.length})...`)}
          {phase === 'input' && (lang === 'hi' ? `अब आपकी बारी (${playerStep}/${sequence.length})` : `Your turn (${playerStep}/${sequence.length})`)}
          {phase === 'gameover' && (
            <span className="inline-flex items-center gap-1.5 text-[#DC2626] dark:text-[#FCA5A5]">
              <Trophy className="h-4 w-4" />
              {lang === 'hi' ? 'गलत क्रम! फिर से कोशिश करें।' : 'Oops, wrong box! Try again.'}
            </span>
          )}
        </span>

        <button
          type="button"
          onClick={startNewGame}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#DC2626] px-5 py-2 text-sm font-semibold text-white hover:bg-[#B91C1C] whitespace-nowrap cursor-pointer"
        >
          {phase === 'title' ? <Play className="h-4 w-4 fill-current" /> : <RotateCcw className="h-4 w-4" />}
          {phase === 'title'
            ? lang === 'hi'
              ? 'Start'
              : 'Start'
            : lang === 'hi'
              ? 'Restart'
              : 'Restart'}
        </button>
      </div>
      <p className="mt-3 text-[11px] text-[#43574B] dark:text-[#C2D1C5] flex items-center gap-1">
        <Gift className="h-3.5 w-3.5" />
        {lang === 'hi' ? `राउंड: ${sequence.length || 1}` : `Round: ${sequence.length || 1}`}
      </p>
    </div>
  );
}
