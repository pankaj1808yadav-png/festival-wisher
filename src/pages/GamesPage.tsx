import { useEffect, useState } from 'react';
import { AdUnit } from '../components/AdUnit';
import { GiftCatcherGame } from '../components/GiftCatcherGame';
import { FestivalMemoryMatch } from '../components/games/FestivalMemoryMatch';
import { FestivalWordPuzzle } from '../components/games/FestivalWordPuzzle';
import { GuessTheFestival } from '../components/games/GuessTheFestival';
import { NewYearCountdownGame } from '../components/games/NewYearCountdownGame';
import { SantaGiftChallenge } from '../components/games/SantaGiftChallenge';
import { SpinCelebrationWheel } from '../components/games/SpinCelebrationWheel';
import { SeoHead } from '../components/SeoHead';
import { usePlatform } from '../context/PlatformContext';

type GameTab =
  | 'catch-gifts'
  | 'santa-challenge'
  | 'memory-match'
  | 'guess-festival'
  | 'spin-wheel'
  | 'word-puzzle'
  | 'new-year-challenge';

const GAME_TABS: { id: GameTab; hi: string; en: string }[] = [
  { id: 'catch-gifts', hi: '1. गिफ्ट कैचर', en: '1. Catch Gifts' },
  { id: 'santa-challenge', hi: '2. सांता चैलेंज', en: '2. Santa Challenge' },
  { id: 'memory-match', hi: '3. मेमोरी मैच', en: '3. Memory Match' },
  { id: 'guess-festival', hi: '4. गेस द फ़ेस्टिवल', en: '4. Guess Festival' },
  { id: 'spin-wheel', hi: '5. सेलिब्रेशन व्हील', en: '5. Celebration Wheel' },
  { id: 'word-puzzle', hi: '6. वर्ड पज़ल', en: '6. Word Puzzle' },
  { id: 'new-year-challenge', hi: '7. न्यू ईयर चैलेंज', en: '7. New Year Challenge' },
];

export function GamesPage() {
  const { lang } = usePlatform();
  const [active, setActive] = useState<GameTab>('catch-gifts');

  useEffect(() => {
    const tab = new URLSearchParams(window.location.search).get('tab') as GameTab | null;
    if (tab && GAME_TABS.some((t) => t.id === tab)) {
      setActive(tab);
    }
  }, []);

  return (
    <div className="mx-auto max-w-5xl px-5 py-12">
      <SeoHead
        title="7 Free Festival Mini-Games | Festival Wisher"
        description="Play Gift Catcher, Santa Challenge, Festival Memory Match, Guess the Festival Quiz, Celebration Wheel, Word Puzzle, and New Year Countdown Challenge."
        path="/games"
      />

      <div className="text-center">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#14221A] dark:text-[#F8F5EE]">
          {lang === 'hi' ? 'फ़ेस्टिवल गेम्स हब (7 फ्री गेम्स)' : 'Interactive Mini-Games Hub (7 Free Games)'}
        </h1>
        <p className="mx-auto mt-2 max-w-xl text-sm sm:text-base text-[#43574B] dark:text-[#C2D1C5]">
          {lang === 'hi'
            ? 'सभी 7 गेम्स मुफ़्त, परिवार-सुरक्षित और मोबाइल व डेस्कटॉप दोनों के लिए बनाए गए हैं।'
            : 'All 7 games are free, family-friendly, and work smoothly on phones and desktops — no gambling or cash prizes.'}
        </p>
      </div>

      {/* Tab Selector */}
      <div className="mt-8 flex flex-wrap justify-center gap-2">
        {GAME_TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActive(t.id)}
            className={`min-h-[40px] rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              active === t.id
                ? 'festival-accent-bg text-white'
                : 'border border-[#14221A]/15 dark:border-white/15 festival-bg-surface text-[#43574B] dark:text-[#C2D1C5] hover:border-[#EAB308]'
            }`}
          >
            {lang === 'hi' ? t.hi : t.en}
          </button>
        ))}
      </div>

      {/* Active Game Area */}
      <div className="mt-8">
        {active === 'catch-gifts' && <GiftCatcherGame />}
        {active === 'santa-challenge' && <SantaGiftChallenge />}
        {active === 'memory-match' && <FestivalMemoryMatch />}
        {active === 'guess-festival' && <GuessTheFestival />}
        {active === 'spin-wheel' && <SpinCelebrationWheel />}
        {active === 'word-puzzle' && <FestivalWordPuzzle />}
        {active === 'new-year-challenge' && <NewYearCountdownGame />}
      </div>

      {/* AdSense Placement: Safely BELOW game content, never over controls */}
      <AdUnit placement="belowGames" className="mt-12" />
    </div>
  );
}
