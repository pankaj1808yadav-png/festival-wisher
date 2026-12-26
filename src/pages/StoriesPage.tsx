import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Bookmark, Search } from 'lucide-react';
import { AdUnit } from '../components/AdUnit';
import { SeoHead } from '../components/SeoHead';
import { usePlatform } from '../context/PlatformContext';
import type { StoryCategory } from '../types/platform';

const STORY_CATS: { id: 'all' | 'saved' | StoryCategory; hi: string; en: string }[] = [
  { id: 'all', hi: 'सभी', en: 'All' },
  { id: 'festival', hi: 'त्योहार', en: 'Festival' },
  { id: 'funny', hi: 'फ़नी', en: 'Funny' },
  { id: 'inspirational', hi: 'प्रेरक', en: 'Inspirational' },
  { id: 'friendship', hi: 'दोस्ती', en: 'Friendship' },
  { id: 'family', hi: 'परिवार', en: 'Family' },
  { id: 'saved', hi: 'सेव की गई', en: 'Bookmarks' },
];

export function StoriesPage({ slug }: { slug?: string }) {
  const { lang, navigate, stories, bookmarks, toggleBookmark } = usePlatform();
  const [cat, setCat] = useState<'all' | 'saved' | StoryCategory>('all');
  const [query, setQuery] = useState('');
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!slug) return;
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(h > 0 ? Math.min(100, Math.round((window.scrollY / h) * 100)) : 100);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [slug]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return stories.filter((s) => {
      if (cat === 'saved' && !bookmarks.includes(s.id)) return false;
      if (cat !== 'all' && cat !== 'saved' && s.category !== cat) return false;
      if (!q) return true;
      return (
        s.title.hi.toLowerCase().includes(q) ||
        s.title.en.toLowerCase().includes(q) ||
        s.excerpt.en.toLowerCase().includes(q)
      );
    });
  }, [stories, cat, query, bookmarks]);

  if (slug) {
    const story = stories.find((s) => s.slug === slug);
    if (!story) {
      return (
        <div className="mx-auto max-w-3xl px-5 py-20 text-center">
          <h1 className="font-display text-2xl font-bold text-[#14221A] dark:text-[#F8F5EE]">
            {lang === 'hi' ? 'कहानी नहीं मिली' : 'Story Not Found'}
          </h1>
          <button
            type="button"
            onClick={() => navigate('/stories')}
            className="mt-5 rounded-xl bg-[#DC2626] px-5 py-2.5 text-sm font-semibold text-white cursor-pointer"
          >
            {lang === 'hi' ? 'सभी कहानियाँ' : 'Back to Stories'}
          </button>
        </div>
      );
    }

    const isSaved = bookmarks.includes(story.id);
    const related = stories.filter((s) => s.id !== story.id && (s.category === story.category || s.festivalSlug === story.festivalSlug)).slice(0, 3);

    return (
      <div>
        <SeoHead title={story.seoTitle} description={story.seoDescription} path={`/stories/${story.slug}`} />
        {/* Reading Progress Bar */}
        <div className="fixed inset-x-0 top-[57px] z-30 h-1 bg-transparent">
          <div className="h-full bg-[#EAB308] transition-[width] duration-100" style={{ width: `${progress}%` }} />
        </div>

        <article className="mx-auto max-w-3xl px-5 py-12">
          <button
            type="button"
            onClick={() => navigate('/stories')}
            className="mb-6 inline-flex items-center gap-1.5 text-xs font-medium text-[#B45309] dark:text-[#EAB308] hover:underline cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {lang === 'hi' ? 'सभी कहानियाँ' : 'All Stories'}
          </button>

          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#43574B] dark:text-[#C2D1C5]">
            <span className="capitalize">
              {story.category} · {story.readTimeMin} min read · {story.publishedDate}
            </span>
            <button
              type="button"
              onClick={() => toggleBookmark(story.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-medium cursor-pointer ${
                isSaved
                  ? 'border-[#EAB308] bg-[#EAB308]/20 text-[#B45309] dark:text-[#EAB308]'
                  : 'border-[#14221A]/15 dark:border-[#F8F5EE]/15 text-[#14221A] dark:text-[#F8F5EE]'
              }`}
            >
              <Bookmark className={`h-3.5 w-3.5 ${isSaved ? 'fill-current' : ''}`} />
              {isSaved ? (lang === 'hi' ? 'सेव है' : 'Saved') : lang === 'hi' ? 'सेव करें' : 'Bookmark'}
            </button>
          </div>

          <h1 className="font-display mt-3 text-3xl sm:text-4xl font-bold leading-tight text-[#14221A] dark:text-[#F8F5EE]">
            {story.title[lang]}
          </h1>
          <p className="mt-3 text-base text-[#43574B] dark:text-[#C2D1C5]">{story.excerpt[lang]}</p>

          <div className="mt-8 space-y-5 text-base sm:text-lg leading-[1.85] text-[#14221A] dark:text-[#E7EFE9]">
            {story.paragraphs[lang].map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>

          <div className="mt-10 rounded-2xl border border-[#EAB308]/35 bg-[#FEF9C3]/50 dark:bg-[#102419] p-6">
            <p className="text-xs font-semibold text-[#B45309] dark:text-[#EAB308]">
              {lang === 'hi' ? 'कहानी की सीख' : 'Takeaway'}
            </p>
            <p className="mt-1.5 font-display text-lg font-semibold text-[#14221A] dark:text-[#F8F5EE]">
              {story.moral[lang]}
            </p>
            <p className="mt-3 text-xs text-[#43574B] dark:text-[#C2D1C5]">
              — मेरी तरफ से Pankaj Yadav
            </p>
          </div>

          {/* AdSense Placement: Below story */}
          <AdUnit placement="belowStories" />

          {related.length > 0 && (
            <div className="mt-12 border-t border-[#14221A]/10 dark:border-[#F8F5EE]/10 pt-8">
              <h2 className="font-display text-xl font-bold text-[#14221A] dark:text-[#F8F5EE]">
                {lang === 'hi' ? 'और पढ़ें' : 'Related Stories'}
              </h2>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                {related.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => navigate(`/stories/${r.slug}`)}
                    className="rounded-xl border border-[#14221A]/12 dark:border-[#F8F5EE]/12 bg-white dark:bg-[#0E1E15] p-4 text-left hover:border-[#EAB308] cursor-pointer"
                  >
                    <p className="font-display text-base font-bold text-[#14221A] dark:text-[#F8F5EE]">
                      {r.title[lang]}
                    </p>
                    <p className="mt-1 text-xs text-[#43574B] dark:text-[#C2D1C5] line-clamp-2">
                      {r.excerpt[lang]}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </article>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-5 py-12">
      <SeoHead
        title="Original Festival Stories (Hindi & English) | Festival Wisher"
        description="Read 20 original funny, heartwarming, friendship, and family short stories in Hindi and English."
        path="/stories"
      />

      <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#14221A] dark:text-[#F8F5EE]">
        {lang === 'hi' ? 'मौलिक कहानियाँ' : 'Original Stories Library'}
      </h1>
      <p className="mt-2 max-w-2xl text-sm sm:text-base text-[#43574B] dark:text-[#C2D1C5]">
        {lang === 'hi'
          ? `${stories.length} मौलिक कहानियाँ — त्योहार, दोस्ती, परिवार, हँसी और प्रेरणा से भरी।`
          : `${stories.length} original short stories covering festivals, humor, friendship, family, and inspiration.`}
      </p>

      {/* Search + Category Filters */}
      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {STORY_CATS.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCat(c.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium cursor-pointer ${
                cat === c.id
                  ? 'bg-[#DC2626] text-white'
                  : 'border border-[#14221A]/15 dark:border-[#F8F5EE]/15 bg-white dark:bg-[#0E1E15] text-[#43574B] dark:text-[#C2D1C5]'
              }`}
            >
              {lang === 'hi' ? c.hi : c.en}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#43574B] dark:text-[#C2D1C5]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={lang === 'hi' ? 'कहानी खोजें...' : 'Search stories...'}
            className="w-full min-h-[40px] rounded-xl border border-[#14221A]/15 dark:border-[#F8F5EE]/15 bg-white dark:bg-[#0E1E15] pl-9 pr-3 text-sm text-[#14221A] dark:text-[#F8F5EE] focus:border-[#EAB308] focus:outline-none"
          />
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((s) => {
          const isSaved = bookmarks.includes(s.id);
          return (
            <div
              key={s.id}
              className="flex flex-col justify-between rounded-2xl border border-[#14221A]/12 dark:border-[#F8F5EE]/12 bg-white dark:bg-[#0E1E15] p-6"
            >
              <div>
                <div className="flex items-center justify-between text-xs text-[#43574B] dark:text-[#C2D1C5]">
                  <span className="capitalize">
                    {s.category} · {s.readTimeMin} min
                  </span>
                  <button
                    type="button"
                    aria-label={isSaved ? 'Remove bookmark' : 'Bookmark story'}
                    onClick={() => toggleBookmark(s.id)}
                    className="p-1 text-[#B45309] dark:text-[#EAB308] cursor-pointer"
                  >
                    <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => navigate(`/stories/${s.slug}`)}
                  className="mt-2 text-left cursor-pointer"
                >
                  <h2 className="font-display text-xl font-bold leading-snug text-[#14221A] dark:text-[#F8F5EE] hover:text-[#DC2626] dark:hover:text-[#EAB308] transition-colors">
                    {s.title[lang]}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#43574B] dark:text-[#C2D1C5]">
                    {s.excerpt[lang]}
                  </p>
                </button>
              </div>
              <button
                type="button"
                onClick={() => navigate(`/stories/${s.slug}`)}
                className="mt-4 text-left text-xs font-semibold text-[#DC2626] dark:text-[#EAB308] hover:underline cursor-pointer"
              >
                {lang === 'hi' ? 'पूरी कहानी पढ़ें →' : 'Read full story →'}
              </button>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <p className="py-16 text-center text-sm text-[#43574B] dark:text-[#C2D1C5]">
          {lang === 'hi' ? 'इस फ़िल्टर में कोई कहानी नहीं मिली।' : 'No stories match your filter.'}
        </p>
      )}
    </div>
  );
}
