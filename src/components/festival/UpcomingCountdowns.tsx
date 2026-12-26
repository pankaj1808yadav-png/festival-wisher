import { ArrowRight, Calendar, Clock } from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { formatReadableDate, getUpcomingFestivals } from '../../engine/festivalEngine';
import type { RegionFilter } from '../../types/platform';

export function UpcomingCountdowns({ limit = 6 }: { limit?: number }) {
  const { lang, navigate, festivals, regionFilter, setRegionFilter, timezone } = usePlatform();

  const upcoming = getUpcomingFestivals(festivals, new Date(), timezone, regionFilter, limit);

  const regionButtons: { id: RegionFilter; hi: string; en: string }[] = [
    { id: 'all', hi: 'सभी', en: 'All' },
    { id: 'india', hi: 'भारत', en: 'India' },
    { id: 'international', hi: 'विश्व', en: 'International' },
  ];

  return (
    <section className="mx-auto max-w-6xl px-5 py-12">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold festival-secondary-text">
            {lang === 'hi' ? `ऑटो कैलेंडर · टाइमज़ोन: ${timezone}` : `Live Calendar · Timezone: ${timezone}`}
          </p>
          <h2 className="font-display mt-1 text-2xl sm:text-3xl font-bold text-[#14221A] dark:text-[#F8F5EE]">
            {lang === 'hi' ? 'आने वाले त्योहार और काउंटडाउन' : 'Upcoming Festivals & Countdowns'}
          </h2>
        </div>

        <div className="flex items-center gap-1.5" role="group" aria-label="Filter festivals by region">
          {regionButtons.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setRegionFilter(r.id)}
              className={`min-h-[34px] rounded-lg border px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                regionFilter === r.id
                  ? 'border-transparent festival-accent-bg text-white'
                  : 'border-[#14221A]/15 dark:border-white/15 text-[#43574B] dark:text-[#C2D1C5] hover:border-current'
              }`}
            >
              {lang === 'hi' ? r.hi : r.en}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {upcoming.map(({ festival, window: win, daysRemaining, isActive }) => (
          <button
            key={festival.id}
            type="button"
            onClick={() => navigate(`/festivals/${festival.slug}`)}
            className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[#14221A]/12 dark:border-white/12 festival-bg-surface text-left transition-colors hover:border-[#EAB308] cursor-pointer"
          >
            <div
              className="h-20 w-full relative overflow-hidden"
              style={{
                background: `linear-gradient(135deg, ${festival.accentColor}CC, ${festival.secondaryColor}99)`,
              }}
            >
              {festival.image && (
                <img
                  src={festival.image}
                  alt={festival.name.en}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover opacity-55 transition-transform duration-300 group-hover:scale-105"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
              <div className="absolute bottom-2 left-3 right-3 flex items-center justify-between text-[11px] font-semibold text-white">
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  {isActive
                    ? lang === 'hi'
                      ? 'अभी सक्रिय'
                      : 'Active Now'
                    : lang === 'hi'
                      ? `${daysRemaining} दिन बाकी`
                      : `${daysRemaining} days left`}
                </span>
                {win.approx && <span className="opacity-85">~approx.</span>}
              </div>
            </div>

            <div className="flex flex-1 flex-col justify-between p-4">
              <div>
                <p className="inline-flex items-center gap-1.5 text-xs text-[#43574B] dark:text-[#C2D1C5]">
                  <Calendar className="h-3.5 w-3.5" style={{ color: festival.accentColor }} />
                  {formatReadableDate(win.mainDate, lang)}
                </p>
                <h3 className="font-display mt-1.5 text-lg font-bold text-[#14221A] dark:text-[#F8F5EE]">
                  {festival.name[lang]}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#43574B] dark:text-[#C2D1C5]">
                  {festival.shortDesc[lang]}
                </p>
              </div>
              <span
                className="mt-3 inline-flex items-center gap-1 text-xs font-semibold"
                style={{ color: festival.accentColor }}
              >
                {lang === 'hi' ? 'त्योहार एक्सप्लोर करें' : 'Explore Festival'}
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
