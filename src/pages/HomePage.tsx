import { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  FileText,
  Gamepad2,
  Gift,
  Heart,
  Lightbulb,
  Palette,
  Sparkles,
} from 'lucide-react';
import { AdUnit } from '../components/AdUnit';
import { FestivalExperienceHost } from '../components/festival/FestivalExperienceHost';
import { UpcomingCountdowns } from '../components/festival/UpcomingCountdowns';
import { SeoHead } from '../components/SeoHead';
import { usePlatform } from '../context/PlatformContext';
import { filterByFestival } from '../engine/festivalEngine';

export function HomePage() {
  const {
    lang,
    navigate,
    festivals,
    siteSettings,
    effectiveFestival,
    effectiveSource,
    stories,
    articles,
    wishes,
  } = usePlatform();

  const showSections = siteSettings.homepageSections;

  const featuredBanners = festivals.filter((f) => f.featured && f.image);
  const [bannerIdx, setBannerIdx] = useState(0);

  useEffect(() => {
    if (effectiveFestival || featuredBanners.length <= 1) return;
    const id = window.setInterval(() => {
      setBannerIdx((i) => (i + 1) % featuredBanners.length);
    }, 6500);
    return () => window.clearInterval(id);
  }, [effectiveFestival, featuredBanners.length]);

  const activeBanner = effectiveFestival || featuredBanners[bannerIdx] || festivals[0];

  // Strict festival content filtering when a festival is active; balanced year-round selection in Normal mode
  const scopedStories = effectiveFestival
    ? filterByFestival(stories, effectiveFestival.slug, 'festivalSlug')
    : [];
  const featuredStories =
    scopedStories.length > 0 ? scopedStories.slice(0, 3) : stories.filter((s) => s.featured).slice(0, 3);

  const scopedArticles = effectiveFestival
    ? filterByFestival(articles, effectiveFestival.slug, 'festivalSlug')
    : [];
  const latestArticles = scopedArticles.length > 0 ? scopedArticles.slice(0, 4) : articles.slice(0, 4);

  const scopedWishes = effectiveFestival
    ? filterByFestival(wishes, effectiveFestival.slug, 'category')
    : [];
  const popularWishes = scopedWishes.length > 0 ? scopedWishes.slice(0, 4) : wishes.slice(0, 4);

  return (
    <div>
      <SeoHead
        title={
          effectiveFestival
            ? `${effectiveFestival.name.en} – Festival Wisher Festival Platform`
            : siteSettings.seoTitle
        }
        description={
          effectiveFestival
            ? effectiveFestival.shortDesc.en
            : siteSettings.seoDescription
        }
        path="/"
      />

      {/* Adaptive Hero Banner (Active Festival OR Rotating Year-Round Banner) */}
      <section
        className={`relative overflow-hidden border-b border-[#14221A]/10 dark:border-white/12 bg-gradient-to-br ${activeBanner.bannerGradient}`}
      >
        {activeBanner.image && (
          <img
            src={activeBanner.image}
            alt={activeBanner.name.en}
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover opacity-65 transition-opacity duration-500"
          />
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(6,13,9,0.92) 0%, rgba(6,13,9,0.72) 52%, rgba(6,13,9,0.28) 100%)',
          }}
        />

        <div className="relative mx-auto max-w-6xl px-5 py-16 sm:py-24">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#FDE047]">
              {effectiveFestival
                ? `${
                    effectiveSource === 'auto'
                      ? lang === 'hi'
                        ? 'आज का सक्रिय त्योहार'
                        : 'Active Festival Today'
                      : effectiveSource === 'manual'
                        ? lang === 'hi'
                          ? 'फ़ीचर्ड त्योहार'
                          : 'Featured Festival'
                        : lang === 'hi'
                          ? 'आपका थीम प्रीव्यू'
                          : 'Your Theme Preview'
                  } · ${activeBanner.date2026}`
                : `${activeBanner.date2026} · ${lang === 'hi' ? 'मेरी तरफ से Pankaj Yadav' : 'By Pankaj Yadav'}`}
            </p>
            <h1 className="font-display mt-2 text-3xl sm:text-5xl font-bold leading-tight text-[#F8F5EE] [text-wrap:balance]">
              {activeBanner.name[lang]}
            </h1>
            <p className="mt-4 max-w-xl text-base sm:text-lg leading-relaxed text-[#E2EAE3]">
              {activeBanner.shortDesc[lang]}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() =>
                  navigate(activeBanner.slug === 'christmas' ? '/surprises' : `/festivals/${activeBanner.slug}`)
                }
                className="inline-flex min-h-[46px] items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 cursor-pointer"
                style={{ backgroundColor: activeBanner.accentColor || '#DC2626' }}
              >
                {activeBanner.slug === 'christmas' ? (
                  <>
                    <Gift className="h-4 w-4" />
                    {lang === 'hi' ? 'सांता सरप्राइज़ खोलें' : 'Open Santa Surprise'}
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    {lang === 'hi' ? 'त्योहार एक्सप्लोर करें' : 'Explore Festival'}
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => navigate('/games')}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-[#F8F5EE]/25 bg-black/55 px-5 py-2.5 text-sm font-medium text-[#F8F5EE] hover:bg-black/75 transition-colors cursor-pointer"
              >
                <Gamepad2 className="h-4 w-4 text-[#FACC15]" />
                {lang === 'hi' ? '7 फ्री गेम्स खेलें' : 'Play 7 Free Games'}
              </button>
            </div>
          </div>

          {/* Bottom Bar: Rotation controls in Normal mode + Visitor Theme Explorer */}
          <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
            {!effectiveFestival ? (
              <div className="flex items-center gap-2">
                {featuredBanners.map((b, idx) => (
                  <button
                    key={b.id}
                    type="button"
                    aria-label={`Show ${b.name.en} banner`}
                    onClick={() => setBannerIdx(idx)}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      idx === bannerIdx ? 'w-8 bg-[#EAB308]' : 'w-2 bg-[#F8F5EE]/35 hover:bg-[#F8F5EE]/60'
                    }`}
                  />
                ))}
                <button
                  type="button"
                  aria-label="Previous featured festival"
                  onClick={() => setBannerIdx((i) => (i - 1 + featuredBanners.length) % featuredBanners.length)}
                  className="ml-2 inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#F8F5EE]/20 bg-black/50 text-[#F8F5EE] hover:border-[#EAB308] cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next featured festival"
                  onClick={() => setBannerIdx((i) => (i + 1) % featuredBanners.length)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#F8F5EE]/20 bg-black/50 text-[#F8F5EE] hover:border-[#EAB308] cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => navigate('/upcoming')}
                className="text-xs font-semibold text-[#FDE047] hover:underline cursor-pointer"
              >
                {lang === 'hi' ? 'आने वाले त्योहार देखें →' : 'View upcoming countdowns →'}
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Active Festival Interactive Experience OR Signature Santa Surprise Callout */}
      <section className="mx-auto max-w-6xl px-5 pt-12">
        {effectiveFestival ? (
          <FestivalExperienceHost festival={effectiveFestival} />
        ) : (
          <div className="flex flex-col gap-6 rounded-2xl border border-[#14221A]/12 dark:border-[#EAB308]/25 festival-bg-surface p-6 sm:p-8 md:flex-row md:items-center md:justify-between">
            <div className="max-w-xl">
              <p className="text-xs font-semibold text-[#B45309] dark:text-[#EAB308]">
                {lang === 'hi' ? 'स्पेशल इंटरएक्टिव एक्सपीरियंस' : 'Signature Interactive Surprise'}
              </p>
              <h2 className="font-display mt-1 text-2xl sm:text-3xl font-bold text-[#14221A] dark:text-[#F8F5EE]">
                {lang === 'hi'
                  ? '“Ho Ho Ho! 🎅 लौंडे, तुझे गिफ्ट में क्या चाहिए?”'
                  : 'Meet Santa & Open Your Surprise Gift'}
              </h2>
              <p className="mt-2 text-sm text-[#43574B] dark:text-[#C2D1C5]">
                {lang === 'hi'
                  ? 'एनिमेटेड सांता एंट्री, लगातार स्नोफॉल, ग्लोइंग ट्री, गिफ्ट-ओपनिंग एनिमेशन और व्हाट्सएप के लिए पर्सनलाइज़्ड लिंक।'
                  : 'Enjoy animated Santa entry, falling snow, glowing lights, gift-reveal confetti, and shareable friend links.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/surprises')}
              className="inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 rounded-xl bg-[#EAB308] px-6 py-2.5 text-sm font-semibold text-[#060D09] hover:bg-[#FACC15] transition-colors cursor-pointer"
            >
              <Gift className="h-4 w-4" />
              {lang === 'hi' ? 'सरप्राइज़ पेज खोलें' : 'Launch Surprise'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </section>

      {/* Live Upcoming Festivals & Countdowns with region filter */}
      {showSections.upcoming && <UpcomingCountdowns limit={6} />}

      {/* AdSense Placement 1: After introductory content (hidden unless valid publisher ID is configured) */}
      <AdUnit placement="homeAfterIntro" className="px-5" />

      {/* Featured Stories */}
      {showSections.stories && (
      <section className="mx-auto max-w-6xl px-5 py-12 border-t border-[#14221A]/10 dark:border-white/10">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium festival-secondary-text">
              {effectiveFestival && scopedStories.length > 0
                ? `${effectiveFestival.name[lang]} · ${scopedStories.length} ${lang === 'hi' ? 'कहानियाँ' : 'Stories'}`
                : lang === 'hi'
                  ? `${stories.length} मौलिक कहानियाँ · हिंदी व इंग्लिश`
                  : `${stories.length} Original Stories · Bilingual`}
            </p>
            <h2 className="font-display mt-1 text-2xl sm:text-3xl font-bold text-[#14221A] dark:text-[#F8F5EE]">
              {lang === 'hi' ? 'चर्चित कहानियाँ' : 'Featured Stories'}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('/stories')}
            className="text-sm font-medium festival-secondary-text hover:underline whitespace-nowrap cursor-pointer"
          >
            {lang === 'hi' ? 'सभी कहानियाँ' : 'All stories'}
          </button>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {featuredStories.map((story) => (
            <button
              key={story.id}
              type="button"
              onClick={() => navigate(`/stories/${story.slug}`)}
              className="flex flex-col justify-between rounded-2xl border border-[#14221A]/12 dark:border-white/12 festival-bg-surface p-6 text-left hover:border-[#EAB308] transition-colors cursor-pointer"
            >
              <div>
                <div className="flex items-center gap-2 text-xs text-[#43574B] dark:text-[#C2D1C5]">
                  <BookOpen className="h-3.5 w-3.5 festival-accent-text" />
                  <span className="capitalize">{story.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{story.readTimeMin} min</span>
                </div>
                <h3 className="font-display mt-2.5 text-xl font-bold leading-snug text-[#14221A] dark:text-[#F8F5EE]">
                  {story.title[lang]}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#43574B] dark:text-[#C2D1C5]">
                  {story.excerpt[lang]}
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold festival-accent-text">
                {lang === 'hi' ? 'कहानी पढ़ें' : 'Read story'}
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </button>
          ))}
        </div>
      </section>
      )}

      {/* Popular Wishes + Latest Guides Split */}
      {(showSections.wishes || showSections.guides) && (
      <section className="mx-auto max-w-6xl px-5 py-12 border-t border-[#14221A]/10 dark:border-white/10">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {showSections.wishes && (
          <div className={showSections.guides ? 'lg:col-span-5' : 'lg:col-span-12'}>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold text-[#14221A] dark:text-[#F8F5EE]">
                {effectiveFestival && scopedWishes.length > 0
                  ? lang === 'hi'
                    ? `${effectiveFestival.name.hi} की शुभकामनाएँ`
                    : `${effectiveFestival.name.en} Wishes`
                  : lang === 'hi'
                    ? 'लोकप्रिय शुभकामनाएँ'
                    : 'Popular Wishes'}
              </h2>
              <button
                type="button"
                onClick={() => navigate('/wishes')}
                className="text-xs font-semibold festival-secondary-text hover:underline cursor-pointer"
              >
                {lang === 'hi' ? 'कार्ड बनाएँ' : 'Make Card'}
              </button>
            </div>
            <div className="divide-y divide-[#14221A]/10 dark:divide-white/10 rounded-2xl border border-[#14221A]/12 dark:border-white/12 festival-bg-surface">
              {popularWishes.map((w) => (
                <div key={w.id} className="p-4">
                  <p className="text-[11px] font-medium festival-secondary-text">
                    {w.tag[lang]} · {w.category}
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-[#14221A] dark:text-[#F8F5EE]">
                    “{w[lang]}”
                  </p>
                </div>
              ))}
            </div>
          </div>
          )}

          {showSections.guides && (
          <div className={showSections.wishes ? 'lg:col-span-7' : 'lg:col-span-12'}>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold text-[#14221A] dark:text-[#F8F5EE]">
                {lang === 'hi' ? 'ताज़ा गाइड्स और आइडियाज़' : 'Latest Festival Guides'}
              </h2>
              <button
                type="button"
                onClick={() => navigate('/articles')}
                className="text-xs font-semibold festival-secondary-text hover:underline cursor-pointer"
              >
                {lang === 'hi' ? `सभी लेख (${articles.length})` : `All guides (${articles.length})`}
              </button>
            </div>
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {latestArticles.map((art) => (
                <button
                  key={art.id}
                  type="button"
                  onClick={() => navigate(`/articles/${art.slug}`)}
                  className="flex flex-col justify-between rounded-2xl border border-[#14221A]/12 dark:border-white/12 festival-bg-surface p-5 text-left hover:border-[#EAB308] transition-colors cursor-pointer"
                >
                  <div>
                    <div className="flex items-center gap-1.5 text-[11px] text-[#43574B] dark:text-[#C2D1C5]">
                      <FileText className="h-3.5 w-3.5 text-[#15803D] dark:text-[#4ADE80]" />
                      <span className="capitalize">{art.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{art.readTimeMin} min</span>
                    </div>
                    <h3 className="font-display mt-2 text-base font-bold leading-snug text-[#14221A] dark:text-[#F8F5EE]">
                      {art.title[lang]}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-xs text-[#43574B] dark:text-[#C2D1C5]">
                      {art.excerpt[lang]}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
          )}
        </div>
      </section>
      )}

      {/* Greeting Card Maker & Celebration Ideas Callout */}
      {(showSections.cardMakerPromo || showSections.ideasPromo) && (
        <section className="mx-auto max-w-6xl px-5 py-12 border-t border-[#14221A]/10 dark:border-white/10">
          <div className={`grid grid-cols-1 gap-5 ${showSections.cardMakerPromo && showSections.ideasPromo ? 'md:grid-cols-2' : ''}`}>
            {showSections.cardMakerPromo && (
              <div className="flex flex-col justify-between rounded-2xl border border-[#14221A]/12 dark:border-white/12 festival-bg-surface p-6 sm:p-7">
                <div>
                  <p className="inline-flex items-center gap-1.5 text-xs font-semibold festival-secondary-text">
                    <Palette className="h-3.5 w-3.5" />
                    {lang === 'hi' ? 'फ्री कार्ड स्टूडियो' : 'Free Card Studio'}
                  </p>
                  <h2 className="font-display mt-2 text-2xl font-bold text-[#14221A] dark:text-[#F8F5EE]">
                    {lang === 'hi' ? 'पर्सनलाइज़्ड ग्रीटिंग कार्ड बनाएँ' : 'Create a Greeting Card'}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#43574B] dark:text-[#C2D1C5]">
                    {lang === 'hi'
                      ? 'सभी 30 त्योहारों के लिए नाम, संदेश और रंग चुनकर PNG कार्ड डाउनलोड करें या WhatsApp पर शेयर करें।'
                      : 'Pick any of the 30 festivals, customize colors and names, download as PNG, or share on WhatsApp.'}
                  </p>
                </div>
                <div className="mt-5">
                  <button
                    type="button"
                    onClick={() => navigate('/cards')}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-xl festival-accent-bg px-5 py-2 text-sm font-semibold text-white hover:opacity-90 cursor-pointer"
                  >
                    {lang === 'hi' ? 'कार्ड मेकर खोलें' : 'Open Card Maker'}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            {showSections.ideasPromo && (
              <div className="flex flex-col justify-between rounded-2xl border border-[#14221A]/12 dark:border-white/12 festival-bg-surface p-6 sm:p-7">
                <div>
                  <p className="inline-flex items-center gap-1.5 text-xs font-semibold festival-secondary-text">
                    <Lightbulb className="h-3.5 w-3.5" />
                    {lang === 'hi' ? 'साल भर की तैयारी' : 'Year-Round Inspiration'}
                  </p>
                  <h2 className="font-display mt-2 text-2xl font-bold text-[#14221A] dark:text-[#F8F5EE]">
                    {lang === 'hi' ? 'त्योहार सेलिब्रेशन आइडियाज़' : 'Celebration Ideas Hub'}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#43574B] dark:text-[#C2D1C5]">
                    {lang === 'hi'
                      ? 'सजावट, परिवार के साथ मज़ेदार गतिविधियाँ और हर त्योहार के लिए उपयोगी सुझाव एक ही जगह खोजें।'
                      : 'Browse searchable celebration tips, family activities, and decoration ideas for every festival.'}
                  </p>
                </div>
                <div className="mt-5 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => navigate('/ideas')}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#14221A]/20 dark:border-white/20 px-5 py-2 text-sm font-semibold text-[#14221A] dark:text-[#F8F5EE] hover:border-[#EAB308] cursor-pointer"
                  >
                    {lang === 'hi' ? 'आइडियाज़ देखें' : 'Browse Ideas'}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/upcoming')}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#14221A]/15 dark:border-white/15 px-4 py-2 text-sm font-medium text-[#43574B] dark:text-[#C2D1C5] hover:border-[#EAB308] cursor-pointer"
                  >
                    {lang === 'hi' ? 'सभी काउंटडाउन' : 'All Countdowns'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Interactive Mini-Games Preview Band */}
      {showSections.games && (
      <section className="border-t border-[#14221A]/10 dark:border-white/10 festival-bg-footer px-5 py-14">
        <div className="mx-auto max-w-6xl">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-medium festival-secondary-text">
                {lang === 'hi' ? 'फ़्री · मोबाइल और डेस्कटॉप सपोर्ट' : 'Free · Mobile & Desktop Friendly'}
              </p>
              <h2 className="font-display mt-1 text-2xl sm:text-3xl font-bold text-[#14221A] dark:text-[#F8F5EE]">
                {lang === 'hi' ? '7 मज़ेदार इंटरएक्टिव गेम्स' : '7 Interactive Mini-Games'}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/games')}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl festival-accent-bg px-5 py-2 text-sm font-semibold text-white hover:opacity-90 cursor-pointer"
            >
              <Gamepad2 className="h-4 w-4" />
              {lang === 'hi' ? 'गेम्स हब खोलें' : 'Open Games Hub'}
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { id: 'catch-gifts', hi: 'गिफ्ट कैचर', en: 'Catch Gifts', descHi: 'स्लेज से गिरते गिफ्ट पकड़ो' },
              { id: 'santa-challenge', hi: 'सांता चैलेंज', en: 'Santa Challenge', descHi: 'मेमोरी ऑर्डर रिपीट करो' },
              { id: 'memory-match', hi: 'मेमोरी मैच', en: 'Memory Match', descHi: 'त्योहार के जोड़े मिलाओ' },
              { id: 'guess-festival', hi: 'गेस द फ़ेस्टिवल', en: 'Guess Festival', descHi: 'मज़ेदार 8-सवाल क्विज़' },
              { id: 'spin-wheel', hi: 'सेलिब्रेशन व्हील', en: 'Celebration Wheel', descHi: 'अच्छे काम व फ़न टास्क' },
              { id: 'word-puzzle', hi: 'वर्ड पज़ल', en: 'Word Puzzle', descHi: 'त्योहार के शब्द सुलझाओ' },
              { id: 'new-year-challenge', hi: 'न्यू ईयर काउंटडाउन', en: 'New Year Reflex', descHi: 'ठीक आधी रात पर टैप करो' },
            ].map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => navigate(`/games?tab=${g.id}`)}
                className="rounded-xl border border-[#14221A]/12 dark:border-white/12 festival-bg-surface p-4 text-left hover:border-[#EAB308] transition-colors cursor-pointer"
              >
                <Heart className="h-4 w-4 festival-accent-text mb-2" />
                <p className="font-display text-base font-bold text-[#14221A] dark:text-[#F8F5EE]">
                  {lang === 'hi' ? g.hi : g.en}
                </p>
                <p className="mt-1 text-xs text-[#43574B] dark:text-[#C2D1C5]">
                  {lang === 'hi' ? g.descHi : 'Play instantly'}
                </p>
              </button>
            ))}
          </div>
        </div>
      </section>
      )}
    </div>
  );
}
