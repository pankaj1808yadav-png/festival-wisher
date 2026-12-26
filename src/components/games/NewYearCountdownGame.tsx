import { useEffect, useRef, useState } from 'react';
import { Play, RotateCcw, Sparkles } from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { festivalAudio } from '../../utils/festivalAudio';

const BEST_KEY = 'cm_ny_reflex_best_v1';
type SpeedLevel = 'easy' | 'medium' | 'hard';

const SPEED_DEG_PER_SEC: Record<SpeedLevel, number> = {
  easy: 125,
  medium: 200,
  hard: 285,
};

export function NewYearCountdownGame() {
  const { lang } = usePlatform();
  const [level, setLevel] = useState<SpeedLevel>('easy');
  const [running, setRunning] = useState(false);
  const [angle, setAngle] = useState(0);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState<number>(() => {
    try {
      return Number(window.localStorage.getItem(BEST_KEY) || 0);
    } catch {
      return 0;
    }
  });
  const [rounds, setRounds] = useState(0);
  const [feedback, setFeedback] = useState('');
  const rafRef = useRef<number | null>(null);
  const lastRef = useRef<number>(0);

  useEffect(() => {
    if (!running) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      return;
    }
    lastRef.current = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastRef.current) / 1000);
      lastRef.current = now;
      setAngle((prev) => (prev + dt * SPEED_DEG_PER_SEC[level]) % 360);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [running, level]);

  const startRound = () => {
    setScore(0);
    setRounds(0);
    setAngle(180);
    setFeedback('');
    setRunning(true);
  };

  const stopAtMidnight = () => {
    if (!running) return;
    // Distance from 0 deg (12 o'clock)
    const dist = Math.min(angle, 360 - angle);
    let earned = 0;
    let msg = '';
    if (dist <= 14) {
      earned = 50;
      msg = lang === 'hi' ? 'परफेक्ट मिडनाइट! +50' : 'Exact Midnight! +50';
      festivalAudio.playPreset('celebration');
    } else if (dist <= 32) {
      earned = 25;
      msg = lang === 'hi' ? 'बहुत करीब! +25' : 'So close! +25';
      festivalAudio.playPreset('sparkle');
    } else {
      msg = lang === 'hi' ? `${Math.round(dist)}° दूर — फिर प्रयास करें!` : `${Math.round(dist)}° off — keep aiming!`;
    }

    const nextScore = score + earned;
    const nextRounds = rounds + 1;
    setScore(nextScore);
    setRounds(nextRounds);
    setFeedback(msg);

    if (nextRounds >= 5) {
      setRunning(false);
      if (nextScore > best) {
        setBest(nextScore);
        try {
          window.localStorage.setItem(BEST_KEY, String(nextScore));
        } catch {
          // ignore
        }
      }
    }
  };

  return (
    <div className="mx-auto max-w-2xl rounded-2xl border border-[#14221A]/15 dark:border-[#EAB308]/25 festival-bg-surface p-6 text-center">
      <div className="flex flex-wrap items-center justify-between gap-3 text-left">
        <div>
          <h3 className="font-display text-xl font-bold">
            {lang === 'hi' ? 'न्यू ईयर काउंटडाउन चैलेंज' : 'New Year Countdown Challenge'}
          </h3>
          <p className="text-xs text-[#43574B] dark:text-[#C2D1C5]">
            {lang === 'hi'
              ? 'जब सुनहरी सुई ठीक 12:00 पर आए तो टैप करें (5 राउंड)।'
              : 'Tap when the golden hand aligns with 12:00 midnight (5 rounds).'}
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          {(['easy', 'medium', 'hard'] as SpeedLevel[]).map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => {
                setLevel(l);
                setRunning(false);
              }}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold capitalize cursor-pointer ${
                level === l
                  ? 'festival-accent-bg text-white'
                  : 'border border-[#14221A]/15 dark:border-white/15'
              }`}
            >
              {l}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 flex justify-center gap-6 text-sm">
        <span>Round: <strong className="font-score">{rounds}/5</strong></span>
        <span>Score: <strong className="font-score festival-accent-text">{score}</strong></span>
        <span>Best: <strong className="font-score text-[#EAB308]">{best}</strong></span>
      </div>

      {/* Clock Target */}
      <div className="relative mx-auto my-6 flex h-52 w-52 items-center justify-center rounded-full border-4 border-[#EAB308]/40 bg-[#070E1A]">
        <span className="absolute top-2 text-xs font-score font-bold text-[#FACC15]">12:00</span>
        <span className="absolute right-3 text-[11px] text-white/40">3</span>
        <span className="absolute bottom-2 text-[11px] text-white/40">6</span>
        <span className="absolute left-3 text-[11px] text-white/40">9</span>

        {/* Target sweet spot arc indicator */}
        <span className="absolute top-0 h-3 w-10 rounded-b-full bg-[#22C55E]/70" />

        {/* Rotating clock hand */}
        <div
          aria-hidden="true"
          className="absolute h-20 w-1.5 origin-bottom rounded-full bg-gradient-to-t from-[#FACC15] to-white"
          style={{
            bottom: '50%',
            transform: `rotate(${angle}deg)`,
          }}
        />
        <span className="h-4 w-4 rounded-full bg-[#EAB308] z-10" />
      </div>

      {running ? (
        <button
          type="button"
          onClick={stopAtMidnight}
          className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#EAB308] px-8 py-2.5 text-sm font-bold text-[#060D09] hover:bg-[#FACC15] cursor-pointer"
        >
          <Sparkles className="h-4 w-4" />
          {lang === 'hi' ? '12:00 पर टैप करें!' : 'Tap at Midnight!'}
        </button>
      ) : (
        <button
          type="button"
          onClick={startRound}
          className="inline-flex min-h-[46px] items-center gap-2 rounded-xl festival-accent-bg px-7 py-2.5 text-sm font-semibold text-white cursor-pointer"
        >
          {rounds >= 5 ? <RotateCcw className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          {rounds >= 5
            ? lang === 'hi'
              ? 'फिर से खेलें'
              : 'Play Again'
            : lang === 'hi'
              ? 'चैलेंज शुरू करें'
              : 'Start Challenge'}
        </button>
      )}

      {feedback && <p className="mt-4 text-sm font-semibold text-[#EAB308]">{feedback}</p>}
    </div>
  );
}
