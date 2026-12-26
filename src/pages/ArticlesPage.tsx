import { useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, Search } from 'lucide-react';
import { AdUnit } from '../components/AdUnit';
import { SeoHead } from '../components/SeoHead';
import { usePlatform } from '../context/PlatformContext';
import type { ArticleCategory } from '../types/platform';

const ARTICLE_CATS: { id: 'all' | ArticleCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'decorations', label: 'Decorations' },
  { id: 'guides', label: 'Guides' },
  { id: 'gifts', label: 'Gifts' },
  { id: 'family', label: 'Family' },
  { id: 'party', label: 'Party' },
  { id: 'safety', label: 'Safety' },
  { id: 'diy', label: 'DIY' },
  { id: 'traditions', label: 'Traditions' },
  { id: 'history', label: 'History' },
];

export function ArticlesPage({ slug }: { slug?: string }) {
  const { lang, navigate, articles } = usePlatform();
  const [cat, setCat] = useState<'all' | ArticleCategory>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return articles.filter((a) => {
      if (cat !== 'all' && a.category !== cat) return false;
      if (!q) return true;
      return (
        a.title.hi.toLowerCase().includes(q) ||
        a.title.en.toLowerCase().includes(q) ||
        a.excerpt.en.toLowerCase().includes(q)
      );
    });
  }, [articles, cat, query]);

  if (slug) {
    const art = articles.find((a) => a.slug === slug);
    if (!art) {
      return (
        <div className="mx-auto max-w-3xl px-5 py-20 text-center">
          <h1 className="font-display text-2xl font-bold text-[#14221A] dark:text-[#F8F5EE]">
            {lang === 'hi' ? 'लेख नहीं मिला' : 'Article Not Found'}
          </h1>
          <button
            type="button"
            onClick={() => navigate('/articles')}
            className="mt-5 rounded-xl bg-[#DC2626] px-5 py-2.5 text-sm font-semibold text-white cursor-pointer"
          >
            {lang === 'hi' ? 'सभी गाइड्स' : 'Back to Articles'}
          </button>
        </div>
      );
    }

    return (
      <article className="mx-auto max-w-3xl px-5 py-12">
        <SeoHead title={art.seoTitle} description={art.seoDescription} path={`/articles/${art.slug}`} />
        <button
          type="button"
          onClick={() => navigate('/articles')}
          className="mb-6 inline-flex items-center gap-1.5 text-xs font-medium text-[#B45309] dark:text-[#EAB308] hover:underline cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {lang === 'hi' ? 'सभी गाइड्स' : 'All Guides'}
        </button>

        <p className="text-xs capitalize text-[#43574B] dark:text-[#C2D1C5]">
          {art.category} · {art.readTimeMin} min read · {art.publishedDate}
        </p>
        <h1 className="font-display mt-2 text-3xl sm:text-4xl font-bold leading-tight text-[#14221A] dark:text-[#F8F5EE]">
          {art.title[lang]}
        </h1>
        <p className="mt-3 text-base text-[#43574B] dark:text-[#C2D1C5]">{art.excerpt[lang]}</p>

        <div className="mt-8 space-y-8">
          {art.sections.map((sec, idx) => (
            <section key={idx}>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#14221A] dark:text-[#F8F5EE]">
                {sec.heading[lang]}
              </h2>
              <p className="mt-2.5 text-base leading-[1.85] text-[#14221A] dark:text-[#E7EFE9]">
                {sec.body[lang]}
              </p>
              {idx === 0 && <AdUnit placement="betweenArticles" />}
            </section>
          ))}
        </div>

        {art.takeaways.length > 0 && (
          <div className="mt-10 rounded-2xl border border-[#14221A]/12 dark:border-[#EAB308]/30 bg-white dark:bg-[#0E1E15] p-6">
            <h3 className="font-display text-lg font-bold text-[#14221A] dark:text-[#F8F5EE]">
              {lang === 'hi' ? 'मुख्य बातें' : 'Key Takeaways'}
            </h3>
            <ul className="mt-3 space-y-2">
              {art.takeaways.map((t, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm text-[#43574B] dark:text-[#C2D1C5]">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A]" />
                  <span>{t[lang]}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </article>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-5 py-12">
      <SeoHead
        title="Festival Ideas, DIY Crafts & Guides | Festival Wisher"
        description="20 original celebration guides covering home decorations, budget gift ideas, safety tips, DIY crafts, and cultural traditions."
        path="/articles"
      />
      <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#14221A] dark:text-[#F8F5EE]">
        {lang === 'hi' ? 'फ़ेस्टिवल आइडियाज़ और गाइड्स' : 'Festival Ideas & Guides'}
      </h1>
      <p className="mt-2 max-w-2xl text-sm sm:text-base text-[#43574B] dark:text-[#C2D1C5]">
        {lang === 'hi'
          ? 'सजावट, पार्टी प्लानिंग, गिफ्ट आइडियाज़, सुरक्षा टिप्स और सांस्कृतिक परंपराओं पर 20 उपयोगी लेख।'
          : '20 practical guides covering decorations, gift planning, safety tips, DIY crafts, and traditions.'}
      </p>

      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {ARTICLE_CATS.map((c) => (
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
              {c.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#43574B] dark:text-[#C2D1C5]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={lang === 'hi' ? 'गाइड खोजें...' : 'Search guides...'}
            className="w-full min-h-[40px] rounded-xl border border-[#14221A]/15 dark:border-[#F8F5EE]/15 bg-white dark:bg-[#0E1E15] pl-9 pr-3 text-sm text-[#14221A] dark:text-[#F8F5EE] focus:border-[#EAB308] focus:outline-none"
          />
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((a) => (
          <button
            key={a.id}
            type="button"
            onClick={() => navigate(`/articles/${a.slug}`)}
            className="flex flex-col justify-between rounded-2xl border border-[#14221A]/12 dark:border-[#F8F5EE]/12 bg-white dark:bg-[#0E1E15] p-6 text-left hover:border-[#B45309] dark:hover:border-[#EAB308]/50 transition-colors cursor-pointer"
          >
            <div>
              <p className="text-xs capitalize text-[#43574B] dark:text-[#C2D1C5]">
                {a.category} · {a.readTimeMin} min
              </p>
              <h2 className="font-display mt-2 text-lg font-bold leading-snug text-[#14221A] dark:text-[#F8F5EE]">
                {a.title[lang]}
              </h2>
              <p className="mt-2 text-sm text-[#43574B] dark:text-[#C2D1C5]">{a.excerpt[lang]}</p>
            </div>
            <span className="mt-4 text-xs font-semibold text-[#B45309] dark:text-[#EAB308]">
              {lang === 'hi' ? 'गाइड पढ़ें →' : 'Read guide →'}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
