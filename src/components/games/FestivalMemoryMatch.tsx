import { useCallback, useEffect, useState } from 'react';
import { RotateCcw, Trophy } from 'lucide-react';
import { christmasAudio } from '../../utils/christmasAudio';
import { usePlatform } from '../../context/PlatformContext';

interface MemCard {
  uid: number;
  pairId: string;
  symbol: string;
  labelHi: string;
  labelEn: string;
  flipped: boolean;
  matched: boolean;
}

const SYMBOLS = [
  { pairId: 'xmas', symbol: '🎄', labelHi: 'क्रिसमस', labelEn: 'Christmas' },
  { pairId: 'diwali', symbol: '🪔', labelHi: 'दिवाली', labelEn: 'Diwali' },
  { pairId: 'holi', symbol: '🎨', labelHi: 'होली', labelEn: 'Holi' },
  { pairId: 'ny', symbol: '🎆', labelHi: 'नया साल', labelEn: 'New Year' },
  { pairId: 'eid', symbol: '🌙', labelHi: 'ईद', labelEn: 'Eid' },
  { pairId: 'rakhi', symbol: '🧵', labelHi: 'राखी', labelEn: 'Rakhi' },
  { pairId: 'hall', symbol: '🎃', labelHi: 'हैलोवीन', labelEn: 'Halloween' },
  { pairId: 'gift', symbol: '🎁', labelHi: 'गिफ्ट', labelEn: 'Gift' },
];

function buildDeck(pairCount: number): MemCard[] {
  const chosen = SYMBOLS.slice(0, pairCount);
  const doubled = chosen.flatMap((s, i) => [
    { ...s, uid: i * 2, flipped: false, matched: false },
    { ...s, uid: i * 2 + 1, flipped: false, matched: false },
  ]);
  for (let i = doubled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [doubled[i], doubled[j]] = [doubled[j], doubled[i]];
  }
  return doubled;
}

export function FestivalMemoryMatch() {
  const { lang } = usePlatform();
  const [difficulty, setDifficulty] = useState<'easy' | 'classic'>('easy');
  const pairCount = difficulty === 'easy' ? 6 : 8;
  const [cards, setCards] = useState<MemCard[]>(() => buildDeck(6));
  const [selected, setSelected] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [locked, setLocked] = useState(false);

  const resetGame = useCallback(
    (mode: 'easy' | 'classic' = difficulty) => {
      setDifficulty(mode);
      setCards(buildDeck(mode === 'easy' ? 6 : 8));
      setSelected([]);
      setMoves(0);
      setLocked(false);
      christmasAudio.playClick();
    },
    [difficulty]
  );

  useEffect(() => {
    if (selected.length !== 2) return;
    const [aIdx, bIdx] = selected;
    const a = cards[aIdx];
    const b = cards[bIdx];
    setMoves((m) => m + 1);

    if (a.pairId === b.pairId) {
      christmasAudio.playCatch(true);
      setCards((prev) =>
        prev.map((c, idx) => (idx === aIdx || idx === bIdx ? { ...c, matched: true, flipped: true } : c))
      );
      setSelected([]);
    } else {
      setLocked(true);
      window.setTimeout(() => {
        setCards((prev) =>
          prev.map((c, idx) => (idx === aIdx || idx === bIdx ? { ...c, flipped: false } : c))
        );
        setSelected([]);
        setLocked(false);
      }, 720);
    }
  }, [selected, cards]);

  const handleFlip = (index: number) => {
    if (locked || cards[index].flipped || cards[index].matched || selected.includes(index)) return;
    christmasAudio.playClick();
    setCards((prev) => prev.map((c, idx) => (idx === index ? { ...c, flipped: true } : c)));
    setSelected((prev) => [...prev, index]);
  };

  const matchedPairs = cards.filter((c) => c.matched).length / 2;
  const isComplete = matchedPairs === pairCount;

  return (
    <div className="mx-auto max-w-2xl rounded-2xl border border-[#14221A]/15 dark:border-[#EAB308]/25 bg-white dark:bg-[#0E1E15] p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-xl font-bold text-[#14221A] dark:text-[#F8F5EE]">
            {lang === 'hi' ? 'फ़ेस्टिवल मेमोरी मैच' : 'Festival Memory Match'}
          </h3>
          <p className="text-xs text-[#43574B] dark:text-[#C2D1C5]">
            {lang === 'hi'
              ? 'एक जैसे त्योहारों के जोड़े कम से कम चालों में ढूँढें।'
              : 'Match all festival pairs in as few moves as possible.'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex rounded-lg bg-black/5 dark:bg-black/30 p-0.5 text-xs">
            <button
              type="button"
              onClick={() => resetGame('easy')}
              className={`rounded-md px-2.5 py-1.5 font-medium cursor-pointer ${
                difficulty === 'easy'
                  ? 'bg-[#DC2626] text-white'
                  : 'text-[#43574B] dark:text-[#C2D1C5]'
              }`}
            >
              4×3
            </button>
            <button
              type="button"
              onClick={() => resetGame('classic')}
              className={`rounded-md px-2.5 py-1.5 font-medium cursor-pointer ${
                difficulty === 'classic'
                  ? 'bg-[#DC2626] text-white'
                  : 'text-[#43574B] dark:text-[#C2D1C5]'
              }`}
            >
              4×4
            </button>
          </div>
          <button
            type="button"
            onClick={() => resetGame()}
            className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[#14221A]/20 dark:border-[#EAB308]/35 px-3 py-1 text-xs font-medium text-[#14221A] dark:text-[#F8F5EE] hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Restart
          </button>
        </div>
      </div>

      <div className="mb-4 flex items-center gap-6 text-sm">
        <span>
          <span className="text-[#43574B] dark:text-[#C2D1C5]">Moves: </span>
          <span className="font-score font-bold text-[#14221A] dark:text-[#F8F5EE]">{moves}</span>
        </span>
        <span>
          <span className="text-[#43574B] dark:text-[#C2D1C5]">Pairs: </span>
          <span className="font-score font-bold text-[#B45309] dark:text-[#EAB308]">
            {matchedPairs}/{pairCount}
          </span>
        </span>
      </div>

      <div className="grid grid-cols-4 gap-2.5 sm:gap-3">
        {cards.map((card, idx) => {
          const faceUp = card.flipped || card.matched;
          return (
            <button
              key={card.uid}
              type="button"
              onClick={() => handleFlip(idx)}
              aria-label={faceUp ? card.labelEn : 'Hidden festival card'}
              className={`flex aspect-square flex-col items-center justify-center rounded-xl border text-center transition-all duration-150 cursor-pointer ${
                card.matched
                  ? 'border-[#16A34A] bg-[#16A34A]/15 text-[#14221A] dark:text-[#F8F5EE]'
                  : faceUp
                    ? 'border-[#EAB308] bg-[#FEF9C3] dark:bg-[#1C3828] text-[#14221A] dark:text-[#F8F5EE]'
                    : 'border-[#14221A]/15 dark:border-[#F8F5EE]/15 bg-[#EFEAE0] dark:bg-[#09150F] hover:border-[#EAB308]'
              }`}
            >
              {faceUp ? (
                <>
                  <span className="text-2xl sm:text-3xl" aria-hidden="true">{card.symbol}</span>
                  <span className="mt-1 hidden sm:block text-[10px] font-medium">
                    {lang === 'hi' ? card.labelHi : card.labelEn}
                  </span>
                </>
              ) : (
                <span className="font-display text-lg font-bold text-[#B45309] dark:text-[#EAB308]">?</span>
              )}
            </button>
          );
        })}
      </div>

      {isComplete && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#16A34A]/40 bg-[#16A34A]/10 p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#14221A] dark:text-[#F8F5EE]">
            <Trophy className="h-5 w-5 text-[#EAB308]" />
            <span>
              {lang === 'hi'
                ? `शाबाश! आपने ${moves} चालों में सभी जोड़े ढूँढ लिए।`
                : `Great memory! Completed in ${moves} moves.`}
            </span>
          </div>
          <button
            type="button"
            onClick={() => resetGame()}
            className="rounded-lg bg-[#DC2626] px-4 py-2 text-xs font-semibold text-white hover:bg-[#B91C1C] cursor-pointer"
          >
            {lang === 'hi' ? 'फिर खेलें' : 'Play Again'}
          </button>
        </div>
      )}
    </div>
  );
}
