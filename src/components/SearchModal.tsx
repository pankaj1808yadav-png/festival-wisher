import { useEffect, useMemo, useState } from 'react';
import { BookOpen, FileText, Search, Sparkles, X } from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';

export function SearchModal() {
  const { searchOpen, setSearchOpen, festivals, stories, articles, lang, navigate } = usePlatform();
  const [query, setQuery] = useState('');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      } else if (e.key === 'Escape' && searchOpen) {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [searchOpen, setSearchOpen]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return {
        festivals: festivals.slice(0, 4),
        stories: stories.slice(0, 3),
        articles: articles.slice(0, 3),
      };
    }
    return {
      festivals: festivals.filter(
        (f) =>
          f.name.hi.toLowerCase().includes(q) ||
          f.name.en.toLowerCase().includes(q) ||
          f.shortDesc.en.toLowerCase().includes(q)
      ).slice(0, 5),
      stories: stories
        .filter(
          (s) =>
            s.title.hi.toLowerCase().includes(q) ||
            s.title.en.toLowerCase().includes(q) ||
            s.excerpt.en.toLowerCase().includes(q) ||
            s.category.toLowerCase().includes(q)
        )
        .slice(0, 5),
      articles: articles
        .filter(
          (a) =>
            a.title.hi.toLowerCase().includes(q) ||
            a.title.en.toLowerCase().includes(q) ||
            a.excerpt.en.toLowerCase().includes(q) ||
            a.category.toLowerCase().includes(q)
        )
        .slice(0, 5),
    };
  }, [query, festivals, stories, articles]);

  if (!searchOpen) return null;

  const go = (path: string) => {
    setSearchOpen(false);
    setQuery('');
    navigate(path);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={lang === 'hi' ? 'खोजें' : 'Search Festival Wisher'}
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 px-4 pt-16 sm:pt-24"
      onClick={() => setSearchOpen(false)}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-[#14221A]/15 dark:border-[#EAB308]/30 bg-white dark:bg-[#0E1E15] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-[#14221A]/10 dark:border-[#F8F5EE]/10 px-4 py-3.5">
          <Search className="h-5 w-5 text-[#43574B] dark:text-[#EAB308]" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              lang === 'hi'
                ? 'त्योहार, कहानियाँ, गाइड्स खोजें...'
                : 'Search festivals, stories, guides...'
            }
            className="w-full bg-transparent text-sm sm:text-base text-[#14221A] dark:text-[#F8F5EE] placeholder:text-[#43574B]/60 dark:placeholder:text-[#C2D1C5]/50 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            aria-label="Close search"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#43574B] dark:text-[#C2D1C5] hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[65vh] overflow-y-auto p-4 space-y-5">
          {results.festivals.length > 0 && (
            <div>
              <p className="mb-2 text-xs font-semibold text-[#B45309] dark:text-[#EAB308]">
                {lang === 'hi' ? 'त्योहार' : 'Festivals'}
              </p>
              <div className="space-y-1">
                {results.festivals.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => go(`/festivals/${f.slug}`)}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm text-[#14221A] dark:text-[#F8F5EE] hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                  >
                    <Sparkles className="h-4 w-4 shrink-0 text-[#DC2626]" />
                    <span className="truncate font-medium">{f.name[lang]}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {results.stories.length > 0 && (
            <div>
              <p className="mb-2 text-xs font-semibold text-[#B45309] dark:text-[#EAB308]">
                {lang === 'hi' ? 'कहानियाँ' : 'Stories'}
              </p>
              <div className="space-y-1">
                {results.stories.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => go(`/stories/${s.slug}`)}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm text-[#14221A] dark:text-[#F8F5EE] hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                  >
                    <BookOpen className="h-4 w-4 shrink-0 text-[#B45309] dark:text-[#EAB308]" />
                    <span className="truncate font-medium">{s.title[lang]}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {results.articles.length > 0 && (
            <div>
              <p className="mb-2 text-xs font-semibold text-[#B45309] dark:text-[#EAB308]">
                {lang === 'hi' ? 'गाइड्स और लेख' : 'Articles & Guides'}
              </p>
              <div className="space-y-1">
                {results.articles.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => go(`/articles/${a.slug}`)}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm text-[#14221A] dark:text-[#F8F5EE] hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                  >
                    <FileText className="h-4 w-4 shrink-0 text-[#15803D] dark:text-[#4ADE80]" />
                    <span className="truncate font-medium">{a.title[lang]}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {results.festivals.length === 0 &&
            results.stories.length === 0 &&
            results.articles.length === 0 && (
              <p className="py-6 text-center text-sm text-[#43574B] dark:text-[#C2D1C5]">
                {lang === 'hi' ? 'कोई परिणाम नहीं मिला।' : 'No matching results found.'}
              </p>
            )}
        </div>
      </div>
    </div>
  );
}
