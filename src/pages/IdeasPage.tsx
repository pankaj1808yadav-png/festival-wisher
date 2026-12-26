import { useMemo, useState } from 'react';
import { ArrowRight, Search, Sparkles } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { usePlatform } from '../context/PlatformContext';

export function IdeasPage() {
  const { lang, festivals, navigate } = usePlatform();
  const [selectedSlug, setSelectedSlug] = useState('all');
  const [query, setQuery] = useState('');

  const allIdeas = useMemo(() => {
    return festivals.flatMap((f) =>
      f.celebrationIdeas.map((idea, idx) => ({
        id: `${f.slug}-${idx}`,
        festivalSlug: f.slug,
        festivalName: f.name,
        accentColor: f.accentColor,
        text: idea,
      }))
    );
  }, [festivals]);

  const filtered = allIdeas.filter((item) => {
    if (selectedSlug !== 'all' && item.festivalSlug !== selectedSlug) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      item.text.hi.toLowerCase().includes(q) ||
      item.text.en.toLowerCase().includes(q) ||
      item.festivalName.en.toLowerCase().includes(q)
    );
  });

  return (
    <div className="mx-auto max-w-6xl px-5 py-12">
      <SeoHead
        title="Festival Celebration Ideas & Eco-Friendly Tips | Festival Wisher"
        description="Practical, budget-friendly, and eco-conscious celebration ideas for Christmas, Diwali, Holi, New Year, Eid, Raksha Bandhan, and more."
        path="/ideas"
      />

      <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#14221A] dark:text-[#F8F5EE]">
        {lang === 'hi' ? 'त्योहार मनाने के बेहतरीन आइडियाज़' : 'Festival Celebration Ideas'}
      </h1>
      <p className="mt-2 max-w-2xl text-sm sm:text-base text-[#43574B] dark:text-[#C2D1C5]">
        {lang === 'hi'
          ? 'कम बजट, पर्यावरण-अनुकूल सजावट, पारिवारिक गतिविधियाँ और यादगार गिफ्ट आइडियाज़।'
          : 'Thoughtful, budget-friendly, and eco-conscious ways to celebrate with friends, family, and neighbors.'}
      </p>

      <div className="mt-6 flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 opacity-50" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={lang === 'hi' ? 'आइडिया खोजें...' : 'Search ideas...'}
            className="w-full rounded-xl border border-[#14221A]/15 dark:border-white/20 festival-bg-surface py-2 pl-9 pr-3 text-sm"
          />
        </div>
        <select
          value={selectedSlug}
          onChange={(e) => setSelectedSlug(e.target.value)}
          className="rounded-xl border border-[#14221A]/15 dark:border-white/20 festival-bg-surface px-3 py-2 text-sm"
        >
          <option value="all" className="text-black">
            {lang === 'hi' ? 'सभी त्योहार' : 'All Festivals'}
          </option>
          {festivals
            .filter((f) => f.celebrationIdeas.length > 0)
            .map((f) => (
              <option key={f.id} value={f.slug} className="text-black">
                {f.name[lang]}
              </option>
            ))}
        </select>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((item) => (
          <div
            key={item.id}
            className="flex flex-col justify-between rounded-2xl border border-[#14221A]/12 dark:border-white/12 festival-bg-surface p-5"
          >
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold" style={{ color: item.accentColor }}>
                <Sparkles className="h-3.5 w-3.5" />
                {item.festivalName[lang]}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-[#14221A] dark:text-[#F8F5EE]">
                {item.text[lang]}
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate(`/festivals/${item.festivalSlug}`)}
              className="mt-4 inline-flex items-center gap-1 text-xs font-semibold hover:underline cursor-pointer"
              style={{ color: item.accentColor }}
            >
              {lang === 'hi' ? 'पूरा गाइड देखें' : 'Open festival page'}
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
