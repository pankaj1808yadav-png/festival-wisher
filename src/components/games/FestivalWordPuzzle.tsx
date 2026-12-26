import { useMemo, useState } from 'react';
import { CheckCircle2, RotateCcw, SkipForward } from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import {
  checkPuzzleAnswer,
  getWordsForDifficulty,
  pointsForDifficulty,
  scrambleWord,
  type PuzzleDifficulty,
} from '../../game/wordPuzzleRules';
import { festivalAudio } from '../../utils/festivalAudio';

export function FestivalWordPuzzle() {
  const { lang } = usePlatform();
  const [difficulty, setDifficulty] = useState<PuzzleDifficulty>('easy');
  const [index, setIndex] = useState(0);
  const [guess, setGuess] = useState('');
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const pool = useMemo(() => getWordsForDifficulty(difficulty), [difficulty]);
  const current = pool[index % pool.length];
  const scrambled = useMemo(() => scrambleWord(current.word, index + 2), [current.word, index]);

  const switchDifficulty = (d: PuzzleDifficulty) => {
    setDifficulty(d);
    setIndex(0);
    setGuess('');
    setScore(0);
    setStreak(0);
    setMessage(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guess.trim()) return;
    if (checkPuzzleAnswer(guess, current.word)) {
      const pts = pointsForDifficulty(difficulty);
      festivalAudio.playPreset('celebration');
      setScore((s) => s + pts);
      setStreak((st) => st + 1);
      setMessage({
        ok: true,
        text: lang === 'hi' ? `सही जवाब! +${pts} अंक (${current.word})` : `Correct! +${pts} pts (${current.word})`,
      });
      setGuess('');
      window.setTimeout(() => {
        setIndex((i) => i + 1);
        setMessage(null);
      }, 950);
    } else {
      setStreak(0);
      setMessage({
        ok: false,
        text: lang === 'hi' ? 'सही नहीं — हिंट पढ़ें और फिर कोशिश करें!' : 'Not quite — check the hint and try again!',
      });
    }
  };

  return (
    <div className="mx-auto max-w-2xl rounded-2xl border border-[#14221A]/15 dark:border-[#EAB308]/25 festival-bg-surface p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-xl font-bold">
            {lang === 'hi' ? 'फ़ेस्टिवल वर्ड पज़ल' : 'Festival Word Puzzle'}
          </h3>
          <p className="text-xs text-[#43574B] dark:text-[#C2D1C5]">
            {lang === 'hi'
              ? 'बिखरे हुए अक्षरों को सही क्रम में लिखकर त्योहार का शब्द पहचानें।'
              : 'Unscramble the letters to guess the festival word.'}
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          {(['easy', 'medium', 'hard'] as PuzzleDifficulty[]).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => switchDifficulty(d)}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold capitalize cursor-pointer ${
                difficulty === d
                  ? 'festival-accent-bg text-white'
                  : 'border border-[#14221A]/15 dark:border-white/15'
              }`}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between text-xs font-medium">
        <span>Score: <strong className="font-score text-base festival-accent-text">{score}</strong></span>
        <span>Streak: <strong className="font-score text-base text-[#EAB308]">{streak}</strong></span>
        <span className="opacity-75">{current.festival}</span>
      </div>

      <div className="mt-5 rounded-xl bg-[#0A130E] p-6 text-center text-white">
        <p className="text-[11px] uppercase tracking-widest text-[#FACC15]">
          {lang === 'hi' ? 'अक्षरों को सुलझाएँ' : 'Unscramble this word'}
        </p>
        <p className="font-score mt-3 text-3xl sm:text-4xl font-bold tracking-[0.28em]">
          {scrambled}
        </p>
        <p className="mt-3 text-xs text-[#CBD5E1]">
          {lang === 'hi' ? `हिंट: ${current.hintHi}` : `Hint: ${current.hintEn}`}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-4 flex flex-wrap gap-2">
        <input
          type="text"
          value={guess}
          onChange={(e) => setGuess(e.target.value)}
          placeholder={lang === 'hi' ? 'अपना उत्तर लिखें (English)...' : 'Type your answer...'}
          className="flex-1 min-w-[180px] rounded-xl border border-[#14221A]/20 dark:border-white/20 bg-transparent px-4 py-2.5 text-sm uppercase tracking-wider"
        />
        <button
          type="submit"
          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl festival-accent-bg px-5 py-2 text-sm font-semibold text-white cursor-pointer"
        >
          <CheckCircle2 className="h-4 w-4" />
          {lang === 'hi' ? 'चेक करें' : 'Check'}
        </button>
        <button
          type="button"
          onClick={() => {
            setIndex((i) => i + 1);
            setGuess('');
            setMessage(null);
          }}
          className="inline-flex min-h-[42px] items-center gap-1 rounded-xl border border-[#14221A]/20 dark:border-white/20 px-3 py-2 text-xs cursor-pointer"
        >
          <SkipForward className="h-3.5 w-3.5" /> Skip
        </button>
        <button
          type="button"
          onClick={() => switchDifficulty(difficulty)}
          aria-label="Restart puzzle"
          className="inline-flex min-h-[42px] items-center justify-center rounded-xl border border-[#14221A]/20 dark:border-white/20 px-3 py-2 cursor-pointer"
        >
          <RotateCcw className="h-4 w-4" />
        </button>
      </form>

      {message && (
        <p className={`mt-3 text-sm font-medium ${message.ok ? 'text-[#16A34A]' : 'text-[#DC2626]'}`}>
          {message.text}
        </p>
      )}
    </div>
  );
}
