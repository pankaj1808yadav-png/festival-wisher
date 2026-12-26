import { useEffect, useState } from 'react';
import { Laugh, RefreshCw, Sparkles, Volume2, VolumeX, BookOpen, Gamepad2, Heart, Home } from 'lucide-react';
import { FairyLights } from '../components/FairyLights';
import { GiftBoxInteractive } from '../components/GiftBoxInteractive';
import { GlowingTree } from '../components/GlowingTree';
import { SeoHead } from '../components/SeoHead';
import { ShareSection } from '../components/ShareSection';
import { SnowfallCanvas } from '../components/SnowfallCanvas';
import { usePlatform } from '../context/PlatformContext';
import {
  FUNNY_SANTA_DIALOGUES,
  GIFT_REVEALS,
  RANDOM_CHRISTMAS_WISHES,
  SANTA_GIFT_OPEN_DIALOGUE,
  SANTA_OPENING_DIALOGUE,
  SENDER_SIGNATURE,
} from '../data/christmasContent';
import { christmasAudio } from '../utils/christmasAudio';
import { sanitizeRecipientName } from '../utils/shareUtils';

export function SurprisesPage() {
  const { lang, navigate, currentPath } = usePlatform();
  const [recipientName, setRecipientName] = useState('');
  const [friendNameInput, setFriendNameInput] = useState('');
  const [santaImgError, setSantaImgError] = useState(false);
  const [heroImgError, setHeroImgError] = useState(false);

  const [isGiftOpened, setIsGiftOpened] = useState(false);
  const [giftIndex, setGiftIndex] = useState(0);

  const [santaDialogue, setSantaDialogue] = useState(SANTA_OPENING_DIALOGUE);
  const [dialogueKey, setDialogueKey] = useState(0);
  const [isSantaLaughing, setIsSantaLaughing] = useState(false);
  const [jokeIndex, setJokeIndex] = useState(-1);
  const [wishIndex, setWishIndex] = useState(0);
  const [musicOn, setMusicOn] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const to = sanitizeRecipientName(params.get('to'));
    if (to) {
      setRecipientName(to);
      setFriendNameInput(to);
    }
    return () => {
      christmasAudio.stopMusic();
    };
  }, []);

  const triggerSantaLaugh = () => {
    setIsSantaLaughing(false);
    window.requestAnimationFrame(() => {
      setIsSantaLaughing(true);
      window.setTimeout(() => setIsSantaLaughing(false), 680);
    });
  };

  const handleToggleMusic = () => {
    const playing = christmasAudio.toggleMusic();
    setMusicOn(playing);
    if (playing) christmasAudio.playHoHoHo();
  };

  const handleOpenGift = () => {
    setIsGiftOpened(true);
    setSantaDialogue(SANTA_GIFT_OPEN_DIALOGUE);
    setDialogueKey((k) => k + 1);
    triggerSantaLaugh();
    christmasAudio.playGiftOpen();
  };

  const handleOpenAnotherGift = () => {
    setGiftIndex((prev) => (prev + 1) % GIFT_REVEALS.length);
    setSantaDialogue('हो हो हो! ले एक और सरप्राइज़ गिफ्ट पकड़ — आज Santa फुल मूड में है!');
    setDialogueKey((k) => k + 1);
    triggerSantaLaugh();
    christmasAudio.playGiftOpen();
  };

  const handleReplayGift = () => {
    setIsGiftOpened(false);
    setSantaDialogue(SANTA_OPENING_DIALOGUE);
    setDialogueKey((k) => k + 1);
    christmasAudio.playClick();
  };

  const handleNextJoke = () => {
    const nextIdx = (jokeIndex + 1) % FUNNY_SANTA_DIALOGUES.length;
    setJokeIndex(nextIdx);
    setSantaDialogue(FUNNY_SANTA_DIALOGUES[nextIdx]);
    setDialogueKey((k) => k + 1);
    triggerSantaLaugh();
    christmasAudio.playHoHoHo();
  };

  const handleRandomWish = () => {
    let next = Math.floor(Math.random() * RANDOM_CHRISTMAS_WISHES.length);
    if (next === wishIndex && RANDOM_CHRISTMAS_WISHES.length > 1) {
      next = (wishIndex + 1) % RANDOM_CHRISTMAS_WISHES.length;
    }
    setWishIndex(next);
    christmasAudio.playClick();
  };

  const activeWish = RANDOM_CHRISTMAS_WISHES[wishIndex];
  const activeGift = GIFT_REVEALS[giftIndex];

  return (
    <div className="relative bg-[#060D09] text-[#F8F5EE] overflow-x-clip">
      <SeoHead
        title="Santa Christmas Surprise & Gift Reveal | Festival Wisher"
        description="Ho Ho Ho! Open your funny personalized Christmas surprise gift from Santa Claus with snowfall, glowing lights, music, and WhatsApp sharing."
        path={currentPath === '/' ? '/' : '/surprises'}
      />
      <SnowfallCanvas />

      <section className="relative overflow-hidden border-b border-[#EAB308]/15">
        {!heroImgError ? (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            <img
              src="/src/assets/images/christmas_night_hero_1798171720396.jpg"
              alt=""
              referrerPolicy="no-referrer"
              onError={() => setHeroImgError(true)}
              className="h-full w-full object-cover opacity-55"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(180deg, rgba(6,13,9,0.72) 0%, rgba(6,13,9,0.62) 45%, rgba(6,13,9,0.96) 100%)',
              }}
            />
          </div>
        ) : null}

        <div className="relative z-10">
          <FairyLights />
        </div>

        <div className="relative z-10 mx-auto max-w-6xl px-5 pt-6 pb-16 sm:pt-8 sm:pb-20">
          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-medium text-[#EAB308]">
                {recipientName ? `Special Surprise for ${recipientName}` : 'Special Christmas Surprise'} · {SENDER_SIGNATURE} Pankaj Yadav
              </p>
              <h1 className="font-display mt-1 text-3xl sm:text-5xl font-bold leading-tight text-[#F8F5EE]">
                {recipientName ? `Merry Christmas, ${recipientName}!` : 'Christmas Surprise Experience'}
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleToggleMusic}
                data-testid="music-toggle-button"
                aria-pressed={musicOn}
                className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl border px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  musicOn
                    ? 'border-[#EAB308] bg-[#EAB308] text-[#060D09]'
                    : 'border-[#EAB308]/35 bg-[#102419] text-[#F8F5EE] hover:bg-[#183425]'
                }`}
              >
                {musicOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
                {musicOn ? 'Music On' : 'Play Music'}
              </button>
              <button
                type="button"
                onClick={handleNextJoke}
                data-testid="santa-joke-button"
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#F8F5EE]/20 bg-[#102419] px-4 py-2 text-sm font-medium text-[#F8F5EE] hover:bg-[#183425] whitespace-nowrap cursor-pointer"
              >
                <Laugh className="h-4 w-4 text-[#EAB308]" />
                Funny Santa Joke
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-6">
            <div className="flex flex-col items-center lg:col-span-4 lg:items-start">
              <div
                key={dialogueKey}
                data-testid="santa-speech-bubble"
                role="status"
                aria-live="polite"
                className="animate-bubble-pop relative mb-4 w-full max-w-sm rounded-2xl border border-[#EAB308]/55 bg-[#F8F5EE] px-5 py-4 text-center text-[#060D09] shadow-xl lg:text-left"
              >
                <p className="text-base sm:text-lg font-bold leading-snug">{santaDialogue}</p>
                <p className="mt-1 text-xs font-medium text-[#7F1D1D]">
                  — Santa Claus (North Pole Express)
                </p>
                <span
                  aria-hidden="true"
                  className="absolute -bottom-2.5 left-1/2 h-5 w-5 -translate-x-1/2 rotate-45 border-b border-r border-[#EAB308]/55 bg-[#F8F5EE] lg:left-16 lg:translate-x-0"
                />
              </div>

              <div className="animate-santa-entrance w-full max-w-[270px] sm:max-w-[300px]">
                <button
                  type="button"
                  onClick={handleNextJoke}
                  aria-label="Tap Santa Claus to hear another funny Hindi dialogue"
                  className={`group relative block w-full overflow-hidden rounded-2xl cursor-pointer ${
                    isSantaLaughing ? 'animate-santa-laugh' : 'animate-santa-idle'
                  }`}
                >
                  {!santaImgError ? (
                    <img
                      src="/src/assets/images/santa_claus_funny_1798171721120.jpg"
                      alt="Funny winking Santa Claus holding a sack of Christmas gifts"
                      referrerPolicy="no-referrer"
                      onError={() => setSantaImgError(true)}
                      className="aspect-square w-full object-cover blend-mask-soft mix-blend-lighten"
                    />
                  ) : (
                    <div className="flex aspect-square w-full items-center justify-center rounded-2xl bg-[#102419] text-6xl">
                      🎅
                    </div>
                  )}
                </button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <GiftBoxInteractive
                isOpened={isGiftOpened}
                onOpenGift={handleOpenGift}
                onOpenAnother={handleOpenAnotherGift}
                onReplay={handleReplayGift}
                activeGift={activeGift}
                recipientName={recipientName}
              />
            </div>

            <div className="hidden lg:block lg:col-span-3">
              <GlowingTree />
            </div>
          </div>
        </div>
      </section>

      <section className="relative z-10 mx-auto max-w-4xl px-5 py-14">
        <div
          data-testid="wish-card"
          className="rounded-2xl border border-[#EAB308]/25 bg-[#102419] p-6 sm:p-8"
        >
          <div className="flex items-center gap-2 text-xs text-[#EAB308]">
            <Sparkles className="h-4 w-4" />
            <span>{activeWish.tag} · {wishIndex + 1}/{RANDOM_CHRISTMAS_WISHES.length}</span>
          </div>
          <p className="font-display mt-3 text-xl sm:text-2xl font-semibold text-[#F8F5EE]">
            “{activeWish.hindi}”
          </p>
          <p className="mt-2 text-sm text-[#C2D1C5]">{activeWish.english}</p>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#F8F5EE]/10 pt-4">
            <span className="text-xs text-[#EAB308]">— {SENDER_SIGNATURE} Pankaj Yadav</span>
            <button
              type="button"
              onClick={handleRandomWish}
              data-testid="new-wish-button"
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#EAB308] px-5 py-2 text-sm font-semibold text-[#060D09] hover:bg-[#FACC15] cursor-pointer"
            >
              <RefreshCw className="h-4 w-4" />
              New Random Wish
            </button>
          </div>
        </div>
      </section>

      <div className="relative z-10">
        <ShareSection friendNameInput={friendNameInput} onFriendNameChange={setFriendNameInput} />
      </div>

      {/* Quick Links to Rest of Platform */}
      <section className="relative z-10 border-t border-[#EAB308]/15 px-5 py-12">
        <div className="mx-auto max-w-5xl">
          <p className="text-center text-xs font-medium text-[#EAB308]">
            {lang === 'hi' ? 'और भी बहुत कुछ एक्सप्लोर करें' : 'Explore More on Festival Wisher'}
          </p>
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <button
              type="button"
              onClick={() => navigate('/stories')}
              className="flex items-center gap-3 rounded-xl border border-white/12 bg-[#102419] px-4 py-3.5 text-left text-sm font-medium text-[#F8F5EE] hover:border-[#EAB308] transition-colors cursor-pointer"
            >
              <BookOpen className="h-4 w-4 shrink-0 text-[#EAB308]" />
              <span>{lang === 'hi' ? 'मज़ेदार कहानियाँ' : 'Original Stories'}</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/wishes')}
              className="flex items-center gap-3 rounded-xl border border-white/12 bg-[#102419] px-4 py-3.5 text-left text-sm font-medium text-[#F8F5EE] hover:border-[#EAB308] transition-colors cursor-pointer"
            >
              <Heart className="h-4 w-4 shrink-0 text-[#EAB308]" />
              <span>{lang === 'hi' ? 'शुभकामनाएँ व कार्ड' : 'Wishes & Cards'}</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/games')}
              className="flex items-center gap-3 rounded-xl border border-white/12 bg-[#102419] px-4 py-3.5 text-left text-sm font-medium text-[#F8F5EE] hover:border-[#EAB308] transition-colors cursor-pointer"
            >
              <Gamepad2 className="h-4 w-4 shrink-0 text-[#EAB308]" />
              <span>{lang === 'hi' ? '7 फ्री गेम्स' : '7 Free Mini-Games'}</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/home')}
              className="flex items-center gap-3 rounded-xl border border-white/12 bg-[#102419] px-4 py-3.5 text-left text-sm font-medium text-[#F8F5EE] hover:border-[#EAB308] transition-colors cursor-pointer"
            >
              <Home className="h-4 w-4 shrink-0 text-[#EAB308]" />
              <span>{lang === 'hi' ? 'गाइड्स और आइडियाज़' : 'Guides & Countdowns'}</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
