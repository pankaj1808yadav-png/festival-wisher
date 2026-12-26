import { ArrowRight, Calendar, Clock } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { usePlatform } from '../context/PlatformContext';
import { formatReadableDate, getUpcomingFestivals } from '../engine/festivalEngine';
import type { RegionFilter } from '../types/platform';

export function UpcomingPage() {
  const { lang, navigate, festivals, regionFilter, setRegionFilter, timezone } = usePlatform();
  const entries = getUpcomingFestivals(festivals, new Date(), timezone, regionFilter, 40);

  const regions: { id: RegionFilter; hi: string; en: string }[] = [
    { id: 'all', hi: 'सभी', en: 'All' },
    { id: 'india', hi: 'भारत', en: 'India' },
    { id: 'international', hi: 'विश्व', en: 'International' },
  ];

  return (
    <div className="mx-auto max-w-6xl px-5 py-12">
      <SeoHead
        title="Upcoming Festivals Countdown 2026–2027 | Festival Wisher"
        description="Live countdown calendar for upcoming Indian and international festivals using verified dates and Asia/Kolkata timezone."
        path="/upcoming"
      />

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold festival-secondary-text">
            {lang === 'hi' ? `टाइमज़ोन: ${timezone}` : `Timezone: ${timezone}`}
          </p>
          <h1 className="font-display mt-1 text-3xl sm:text-4xl font-bold text-[#14221A] dark:text-[#F8F5EE]">
            {lang === 'hi' ? 'आने वाले सभी त्योहार और काउंटडाउन' : 'Upcoming Festivals & Live Countdown'}
          </h1>
          <p className="mt-2 max-w-2xl text-sm sm:text-base text-[#43574B] dark:text-[#C2D1C5]">
            {lang === 'hi'
              ? 'हर त्योहार की प्रमाणित अगली तिथि और बचे हुए दिनों की गिनती — स्थिर, सौर और चंद्र कैलेंडर सहित।'
              : 'Verified next observance dates and live days remaining across fixed, solar, lunar, and relative calendars.'}
          </p>
        </div>

        <div className="flex items-center gap-1.5" role="group" aria-label="Filter upcoming festivals by region">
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

      <div className="mt-8 space-y-3">
        {entries.map(({ festival, window: win, daysRemaining, isActive }) => (
          <div
            key={festival.id}
            className="flex flex-col gap-4 rounded-2xl border border-[#14221A]/12 dark:border-white/12 festival-bg-surface p-5 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-4">
              <div
                className="flex h-14 w-16 shrink-0 flex-col items-center justify-center rounded-xl text-white"
                style={{ backgroundColor: festival.accentColor }}
              >
                <span className="font-score text-lg font-bold leading-none">
                  {isActive ? 'NOW' : daysRemaining}
                </span>
                <span className="mt-0.5 text-[10px] uppercase opacity-90">
                  {isActive ? (lang === 'hi' ? 'सक्रिय' : 'live') : lang === 'hi' ? 'दिन' : 'days'}
                </span>
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#43574B] dark:text-[#C2D1C5]">
                  <span className="inline-flex items-center gap-1 font-medium" style={{ color: festival.accentColor }}>
                    <Calendar className="h-3.5 w-3.5" />
                    {formatReadableDate(win.mainDate, lang)}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="uppercase">{festival.calendarType}</span>
                  {win.approx && <span>(~approx.)</span>}
                </div>
                <h2 className="font-display mt-1 text-xl font-bold text-[#14221A] dark:text-[#F8F5EE]">
                  {festival.name[lang]}
                </h2>
                <p className="mt-1 text-sm text-[#43574B] dark:text-[#C2D1C5]">
                  {festival.shortDesc[lang]}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => navigate(`/festivals/${festival.slug}`)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                style={{ backgroundColor: festival.accentColor }}
              >
                <Clock className="h-3.5 w-3.5" />
                {lang === 'hi' ? 'एक्सप्लोर करें' : 'Explore'}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
