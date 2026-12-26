import { ArrowLeft, ArrowRight, BookOpen, Calendar, Clock, FileText, Gamepad2, Palette } from 'lucide-react';
import { FestivalExperienceHost } from '../components/festival/FestivalExperienceHost';
import { SeoHead } from '../components/SeoHead';
import { usePlatform } from '../context/PlatformContext';
import {
  diffCalendarDays,
  filterByFestival,
  formatReadableDate,
  matchesRegion,
} from '../engine/festivalEngine';
import type { RegionFilter } from '../types/platform';

export function FestivalsPage({ slug }: { slug?: string }) {
  const {
    lang,
    navigate,
    festivals,
    regionFilter,
    setRegionFilter,
    setVisitorPreviewSlug,
    todayIso,
    stories,
    articles,
    wishes,
  } = usePlatform();

  if (slug) {
    const festival = festivals.find((f) => f.slug === slug);
    if (!festival) {
      return (
        <div className="mx-auto max-w-4xl px-5 py-20 text-center">
          <h1 className="font-display text-3xl font-bold text-[#14221A] dark:text-[#F8F5EE]">
            {lang === 'hi' ? 'त्योहार नहीं मिला' : 'Festival Not Found'}
          </h1>
          <button
            type="button"
            onClick={() => navigate('/festivals')}
            className="mt-6 rounded-xl festival-accent-bg px-5 py-2.5 text-sm font-semibold text-white cursor-pointer"
          >
            {lang === 'hi' ? 'सभी त्योहार देखें' : 'All Festivals'}
          </button>
        </div>
      );
    }

    // Strict festival isolation: NEVER show Christmas-specific content on Diwali or other festivals
    const relStories = filterByFestival(stories, festival.slug, 'festivalSlug');
    const relArticles = filterByFestival(articles, festival.slug, 'festivalSlug');
    const relWishes = filterByFestival(wishes, festival.slug, 'category');

    const nextWin = [...festival.windows]
      .sort((a, b) => a.mainDate.localeCompare(b.mainDate))
      .find((w) => w.endDate >= todayIso);
    const isActive = nextWin ? nextWin.startDate <= todayIso && todayIso <= nextWin.endDate : false;
    const daysLeft = nextWin ? Math.max(0, diffCalendarDays(todayIso, nextWin.mainDate)) : null;

    return (
      <div>
        <SeoHead
          title={`${festival.name.en} – Dates, Cultural Guide, Wishes & Studio | Festival Wisher`}
          description={festival.intro.en.slice(0, 155)}
          path={`/festivals/${festival.slug}`}
        />

        <section
          className={`relative overflow-hidden border-b border-[#14221A]/10 dark:border-white/10 bg-gradient-to-br ${festival.bannerGradient}`}
        >
          {festival.image && (
            <img
              src={festival.image}
              alt={festival.name.en}
              referrerPolicy="no-referrer"
              className="absolute inset-0 h-full w-full object-cover opacity-50"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/65 to-black/55" />

          <div className="relative mx-auto max-w-5xl px-5 py-14 sm:py-20">
            <button
              type="button"
              onClick={() => navigate('/festivals')}
              className="mb-5 inline-flex items-center gap-1.5 text-xs font-medium text-[#FDE047] hover:underline cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {lang === 'hi' ? 'सभी त्योहार' : 'All Festivals'}
            </button>
            <div className="flex flex-wrap items-center gap-3">
              <span
                className="rounded-md px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-white"
                style={{ backgroundColor: festival.accentColor }}
              >
                {festival.calendarType}
              </span>
              {nextWin && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#FDE047]">
                  <Clock className="h-3.5 w-3.5" />
                  {isActive
                    ? lang === 'hi'
                      ? 'अभी सक्रिय'
                      : 'Active Now'
                    : lang === 'hi'
                      ? `${daysLeft} दिन बाकी (${formatReadableDate(nextWin.mainDate, lang)})`
                      : `${daysLeft} days away (${formatReadableDate(nextWin.mainDate, lang)})`}
                </span>
              )}
            </div>
            <h1 className="font-display mt-3 text-3xl sm:text-5xl font-bold text-[#F8F5EE]">
              {festival.name[lang]}
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#E2EAE3]">
              {festival.intro[lang]}
            </p>
            <div className="mt-6 flex flex-wrap gap-6 text-xs text-[#FEF08A]">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-4 w-4" />
                2026: {festival.date2026}
              </span>
              <span>2027: {festival.date2027}</span>
            </div>
            <p className="mt-1.5 text-[11px] text-[#C2D1C5]">{festival.dateNote[lang]}</p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              {festival.slug === 'christmas' && (
                <button
                  type="button"
                  onClick={() => navigate('/surprises')}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#DC2626] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#B91C1C] cursor-pointer"
                >
                  {lang === 'hi' ? '🎁 सांता सरप्राइज़ खोलें' : '🎁 Open Santa Surprise'}
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setVisitorPreviewSlug(festival.slug);
                  navigate('/');
                }}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-white/25 bg-black/50 px-5 py-2.5 text-xs font-semibold text-white hover:bg-black/70 cursor-pointer"
              >
                <Palette className="h-4 w-4 text-[#FACC15]" />
                {lang === 'hi' ? 'होमपेज पर यह थीम प्रीव्यू करें' : 'Preview this theme on Home'}
              </button>
            </div>
          </div>
        </section>

        <div className="mx-auto max-w-5xl px-5 py-12 space-y-12">
          {/* Cultural Background */}
          <section className="rounded-2xl border border-[#14221A]/12 dark:border-white/12 festival-bg-surface p-6">
            <h2 className="font-display text-2xl font-bold text-[#14221A] dark:text-[#F8F5EE]">
              {lang === 'hi' ? 'सांस्कृतिक पृष्ठभूमि' : 'Cultural Background'}
            </h2>
            <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#43574B] dark:text-[#C2D1C5]">
              {festival.culturalBackground[lang]}
            </p>
          </section>

          {/* Dedicated Interactive Festival Experience */}
          <FestivalExperienceHost festival={festival} />

          {/* Celebration Ideas */}
          {festival.celebrationIdeas.length > 0 && (
            <section>
              <h2 className="font-display text-2xl font-bold text-[#14221A] dark:text-[#F8F5EE]">
                {lang === 'hi' ? 'मनाने के बेहतरीन आइडियाज़' : 'Celebration Ideas'}
              </h2>
              <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {festival.celebrationIdeas.map((idea, i) => (
                  <li
                    key={i}
                    className="rounded-xl border border-[#14221A]/12 dark:border-white/12 festival-bg-surface p-4 text-sm leading-relaxed text-[#14221A] dark:text-[#E2EAE3]"
                  >
                    <span className="mr-2 font-score text-xs font-bold" style={{ color: festival.accentColor }}>
                      0{i + 1}.
                    </span>
                    {idea[lang]}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Strictly Festival-Filtered Stories */}
          <section>
            <h2 className="font-display text-2xl font-bold text-[#14221A] dark:text-[#F8F5EE]">
              {lang === 'hi' ? `${festival.name.hi} की कहानियाँ` : `${festival.name.en} Stories`}
            </h2>
            {relStories.length > 0 ? (
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {relStories.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => navigate(`/stories/${s.slug}`)}
                    className="rounded-xl border border-[#14221A]/12 dark:border-white/12 festival-bg-surface p-5 text-left hover:border-[#EAB308] cursor-pointer"
                  >
                    <p className="inline-flex items-center gap-1.5 text-xs" style={{ color: festival.accentColor }}>
                      <BookOpen className="h-3.5 w-3.5" /> {s.category}
                    </p>
                    <h3 className="font-display mt-1.5 text-lg font-bold text-[#14221A] dark:text-[#F8F5EE]">
                      {s.title[lang]}
                    </h3>
                    <p className="mt-1 text-sm text-[#43574B] dark:text-[#C2D1C5]">{s.excerpt[lang]}</p>
                  </button>
                ))}
              </div>
            ) : (
              <p className="mt-3 rounded-xl border border-dashed border-[#14221A]/20 dark:border-white/20 p-4 text-sm text-[#43574B] dark:text-[#C2D1C5]">
                {lang === 'hi'
                  ? 'इस त्योहार की विशेष कहानियाँ जल्द जोड़ी जाएँगी (ओनर CMS से नई कहानी जोड़ी जा सकती है)।'
                  : 'Original stories dedicated to this festival can be added anytime from the Owner CMS.'}
              </p>
            )}
          </section>

          {/* Strictly Festival-Filtered Articles */}
          {relArticles.length > 0 && (
            <section>
              <h2 className="font-display text-2xl font-bold text-[#14221A] dark:text-[#F8F5EE]">
                {lang === 'hi' ? 'गाइड्स और लेख' : 'Guides & Articles'}
              </h2>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {relArticles.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => navigate(`/articles/${a.slug}`)}
                    className="rounded-xl border border-[#14221A]/12 dark:border-white/12 festival-bg-surface p-5 text-left hover:border-[#EAB308] cursor-pointer"
                  >
                    <p className="inline-flex items-center gap-1.5 text-xs text-[#15803D] dark:text-[#4ADE80]">
                      <FileText className="h-3.5 w-3.5" /> {a.category}
                    </p>
                    <h3 className="font-display mt-1.5 text-lg font-bold text-[#14221A] dark:text-[#F8F5EE]">
                      {a.title[lang]}
                    </h3>
                    <p className="mt-1 text-sm text-[#43574B] dark:text-[#C2D1C5]">{a.excerpt[lang]}</p>
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* Strictly Festival-Filtered Wishes */}
          {relWishes.length > 0 && (
            <section>
              <h2 className="font-display text-2xl font-bold text-[#14221A] dark:text-[#F8F5EE]">
                {lang === 'hi' ? 'शुभकामना संदेश' : 'Festival Wishes'}
              </h2>
              <div className="mt-4 space-y-3">
                {relWishes.map((w) => (
                  <div
                    key={w.id}
                    className="rounded-xl border border-[#14221A]/12 dark:border-white/12 festival-bg-surface p-5"
                  >
                    <p className="text-sm sm:text-base text-[#14221A] dark:text-[#F8F5EE]">“{w[lang]}”</p>
                    <button
                      type="button"
                      onClick={() => navigate('/wishes')}
                      className="mt-2 text-xs font-semibold hover:underline cursor-pointer"
                      style={{ color: festival.accentColor }}
                    >
                      {lang === 'hi' ? 'पर्सनलाइज़्ड कार्ड बनाएँ →' : 'Create personalized card →'}
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* FAQs */}
          {festival.faqs.length > 0 && (
            <section>
              <h2 className="font-display text-2xl font-bold text-[#14221A] dark:text-[#F8F5EE]">
                {lang === 'hi' ? 'अक्सर पूछे जाने वाले सवाल' : 'Frequently Asked Questions'}
              </h2>
              <div className="mt-4 space-y-3">
                {festival.faqs.map((faq, idx) => (
                  <details
                    key={idx}
                    className="rounded-xl border border-[#14221A]/12 dark:border-white/12 festival-bg-surface p-4"
                  >
                    <summary className="cursor-pointer text-sm font-semibold text-[#14221A] dark:text-[#F8F5EE]">
                      {faq.q[lang]}
                    </summary>
                    <p className="mt-2 text-sm text-[#43574B] dark:text-[#C2D1C5]">{faq.a[lang]}</p>
                  </details>
                ))}
              </div>
            </section>
          )}

          {/* Related Games */}
          {festival.enabledFeatures.games && (
            <section className="rounded-2xl border border-[#14221A]/12 dark:border-white/12 festival-bg-surface p-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-xl font-bold text-[#14221A] dark:text-[#F8F5EE]">
                    {lang === 'hi' ? 'इस त्योहार से जुड़े गेम्स खेलें' : 'Play Related Mini-Games'}
                  </h2>
                  <p className="mt-1 text-sm text-[#43574B] dark:text-[#C2D1C5]">
                    {lang === 'hi' ? 'सभी गेम्स पूरी तरह मुफ़्त और मोबाइल फ्रेंडली हैं।' : 'Free and playable on both phones and desktops.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate(`/games?tab=${festival.relatedGameIds[0] || 'catch-gifts'}`)}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-xl px-5 py-2 text-sm font-semibold text-white cursor-pointer"
                  style={{ backgroundColor: festival.accentColor }}
                >
                  <Gamepad2 className="h-4 w-4" />
                  {lang === 'hi' ? 'अभी खेलें' : 'Play Now'}
                </button>
              </div>
            </section>
          )}
        </div>
      </div>
    );
  }

  const visibleFestivals = festivals.filter((f) => matchesRegion(f, regionFilter));
  const regions: { id: RegionFilter; hi: string; en: string }[] = [
    { id: 'all', hi: 'सभी', en: 'All' },
    { id: 'india', hi: 'भारत', en: 'India' },
    { id: 'international', hi: 'विश्व', en: 'International' },
  ];

  return (
    <div className="mx-auto max-w-6xl px-5 py-12">
      <SeoHead
        title="All-Year Festivals Calendar 2026–2027 | Festival Wisher"
        description="Verified 2026–2027 dates, lunar & solar calendar info, cultural backgrounds, interactive studios, and guides for Indian and international festivals."
        path="/festivals"
      />

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#14221A] dark:text-[#F8F5EE]">
            {lang === 'hi' ? `पूरे साल के त्योहार (${visibleFestivals.length})` : `All-Year Festival Calendar (${visibleFestivals.length})`}
          </h1>
          <p className="mt-2 max-w-2xl text-sm sm:text-base text-[#43574B] dark:text-[#C2D1C5]">
            {lang === 'hi'
              ? 'प्रमाणित 2026–2027 तिथियाँ (स्थिर, चंद्र व सौर कैलेंडर सहित), सांस्कृतिक पृष्ठभूमि और इंटरएक्टिव स्टूडियो।'
              : 'Verified 2026–2027 dates across fixed, lunar, solar, and relative calendars—plus interactive festival experiences.'}
          </p>
        </div>

        <div className="flex items-center gap-1.5" role="group" aria-label="Filter festivals by region">
          {regions.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setRegionFilter(r.id)}
              className={`min-h-[36px] rounded-lg border px-3 py-1 text-xs font-semibold cursor-pointer ${
                regionFilter === r.id
                  ? 'border-transparent festival-accent-bg text-white'
                  : 'border-[#14221A]/15 dark:border-white/15 text-[#43574B] dark:text-[#C2D1C5]'
              }`}
            >
              {lang === 'hi' ? r.hi : r.en}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {visibleFestivals.map((f) => {
          const nextWin = [...f.windows]
            .sort((a, b) => a.mainDate.localeCompare(b.mainDate))
            .find((w) => w.endDate >= todayIso);
          const isActive = nextWin ? nextWin.startDate <= todayIso && todayIso <= nextWin.endDate : false;
          const daysLeft = nextWin ? Math.max(0, diffCalendarDays(todayIso, nextWin.mainDate)) : null;

          return (
            <div
              key={f.id}
              className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[#14221A]/12 dark:border-white/12 festival-bg-surface"
            >
              <div className="h-2 w-full" style={{ backgroundColor: f.accentColor }} />
              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
                    <span style={{ color: f.accentColor }}>{f.date2026}</span>
                    <span className="uppercase opacity-70">{f.calendarType}</span>
                  </div>
                  <h2 className="font-display mt-2 text-xl font-bold text-[#14221A] dark:text-[#F8F5EE]">
                    {f.name[lang]}
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#43574B] dark:text-[#C2D1C5]">
                    {f.shortDesc[lang]}
                  </p>
                  {daysLeft !== null && (
                    <p className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-[#43574B] dark:text-[#C2D1C5]">
                      <Clock className="h-3.5 w-3.5" style={{ color: f.accentColor }} />
                      {isActive
                        ? lang === 'hi'
                          ? 'अभी सक्रिय'
                          : 'Active Now'
                        : lang === 'hi'
                          ? `${daysLeft} दिन बाकी`
                          : `${daysLeft} days away`}
                    </p>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#14221A]/10 dark:border-white/10 pt-3">
                  <button
                    type="button"
                    onClick={() => navigate(`/festivals/${f.slug}`)}
                    className="inline-flex items-center gap-1 text-xs font-semibold hover:underline cursor-pointer"
                    style={{ color: f.accentColor }}
                  >
                    {lang === 'hi' ? 'पेज खोलें' : 'Explore'}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setVisitorPreviewSlug(f.slug);
                      navigate('/');
                    }}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#43574B] dark:text-[#C2D1C5] hover:underline cursor-pointer"
                  >
                    <Palette className="h-3.5 w-3.5" />
                    {lang === 'hi' ? 'थीम देखें' : 'Preview Theme'}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
