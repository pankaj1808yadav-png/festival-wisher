import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { INITIAL_ARTICLES } from '../data/articles';
import { FESTIVALS } from '../data/festivals';
import { INITIAL_STORIES } from '../data/stories';
import { INITIAL_WISHES } from '../data/wishes';
import {
  DEFAULT_ENGINE_SETTINGS,
  getLocalIsoDate,
  isPublishedAt,
  normalizeTimezone,
  resolveEffectiveFestival,
  type ActiveFestivalMatch,
} from '../engine/festivalEngine';
import type {
  AdSenseConfig,
  ArticleItem,
  FestivalEngineSettings,
  FestivalInfo,
  Lang,
  RegionFilter,
  SiteSettings,
  StoryItem,
  ThemeMode,
  WishItem,
} from '../types/platform';

const THEME_KEY = 'cm_theme_mode_v1';
const LANG_KEY = 'cm_lang_v1';
const REGION_KEY = 'cm_region_v1';
const BOOKMARKS_KEY = 'cm_story_bookmarks_v1';

const DEFAULT_ADSENSE: AdSenseConfig = {
  enabled: false,
  publisherId: '',
  slots: {
    homeAfterIntro: '',
    betweenArticles: '',
    belowStories: '',
    belowGames: '',
    footerAdjacent: '',
  },
  placements: {
    homeAfterIntro: true,
    betweenArticles: true,
    belowStories: true,
    belowGames: true,
    footerAdjacent: false,
  },
};

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  defaultLang: 'hi',
  seoTitle: 'Festival Wisher – All-Year Festival Stories, Wishes, Games & Surprises',
  seoDescription:
    'Year-round Hindi & English festival entertainment platform with automatic festival calendar, stories, wishes, greeting cards, 7 free mini-games, and surprises.',
  homepageSections: {
    upcoming: true,
    stories: true,
    wishes: true,
    guides: true,
    games: true,
    cardMakerPromo: true,
    ideasPromo: true,
  },
};

interface PlatformContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  toggleLang: () => void;
  theme: ThemeMode;
  toggleTheme: () => void;
  regionFilter: RegionFilter;
  setRegionFilter: (region: RegionFilter) => void;
  currentPath: string;
  navigate: (to: string) => void;
  festivals: FestivalInfo[];
  festivalSettings: FestivalEngineSettings;
  siteSettings: SiteSettings;
  effectiveFestival: FestivalInfo | null;
  effectiveSource: 'visitor-preview' | 'manual' | 'auto' | 'normal';
  activeMatches: ActiveFestivalMatch[];
  visitorPreviewSlug: string | null;
  setVisitorPreviewSlug: (slug: string | null) => void;
  todayIso: string;
  timezone: string;
  stories: StoryItem[];
  articles: ArticleItem[];
  wishes: WishItem[];
  adsense: AdSenseConfig;
  backendAvailable: boolean;
  refreshPublicContent: () => Promise<void>;
  bookmarks: string[];
  toggleBookmark: (storyId: string) => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
}

const PlatformContext = createContext<PlatformContextValue | null>(null);

export function PlatformProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    try {
      const saved = window.localStorage.getItem(LANG_KEY);
      return saved === 'en' || saved === 'hi' ? saved : 'hi';
    } catch {
      return 'hi';
    }
  });

  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const saved = window.localStorage.getItem(THEME_KEY);
      return saved === 'light' || saved === 'dark' ? saved : 'dark';
    } catch {
      return 'dark';
    }
  });

  const [regionFilter, setRegionFilterState] = useState<RegionFilter>(() => {
    try {
      const saved = window.localStorage.getItem(REGION_KEY);
      return saved === 'india' || saved === 'international' || saved === 'all' ? saved : 'all';
    } catch {
      return 'all';
    }
  });

  const [visitorPreviewSlug, setVisitorPreviewSlugState] = useState<string | null>(null);

  const [currentPath, setCurrentPath] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/'
  );

  const [festivals, setFestivals] = useState<FestivalInfo[]>(FESTIVALS);
  const [festivalSettings, setFestivalSettings] = useState<FestivalEngineSettings>(DEFAULT_ENGINE_SETTINGS);
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [stories, setStories] = useState<StoryItem[]>(INITIAL_STORIES);
  const [articles, setArticles] = useState<ArticleItem[]>(INITIAL_ARTICLES);
  const [wishes, setWishes] = useState<WishItem[]>(INITIAL_WISHES);
  const [adsense, setAdsense] = useState<AdSenseConfig>(DEFAULT_ADSENSE);
  const [backendAvailable, setBackendAvailable] = useState(false);

  const [bookmarks, setBookmarks] = useState<string[]>(() => {
    try {
      const raw = window.localStorage.getItem(BOOKMARKS_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [searchOpen, setSearchOpen] = useState(false);

  const timezone = useMemo(() => {
    if (festivalSettings.defaultTimezone) return normalizeTimezone(festivalSettings.defaultTimezone);
    try {
      return normalizeTimezone(Intl.DateTimeFormat().resolvedOptions().timeZone);
    } catch {
      return 'Asia/Kolkata';
    }
  }, [festivalSettings.defaultTimezone]);

  const resolution = useMemo(
    () =>
      resolveEffectiveFestival({
        festivals,
        settings: festivalSettings,
        visitorPreviewSlug,
        now: new Date(),
        timeZone: timezone,
        region: regionFilter,
      }),
    [festivals, festivalSettings, visitorPreviewSlug, timezone, regionFilter]
  );

  // Route-scoped festival theme override: when browsing /festivals/:slug, show that festival's theme cleanly
  const routeFestival = useMemo(() => {
    const clean = currentPath.replace(/\/+$/, '');
    if (clean.startsWith('/festivals/')) {
      const slug = clean.slice('/festivals/'.length);
      return festivals.find((f) => f.slug === slug) ?? null;
    }
    return null;
  }, [currentPath, festivals]);

  const appliedFestival = routeFestival ?? resolution.festival;

  // Apply light/dark + active festival CSS custom properties consistently across the entire site
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    if (appliedFestival?.theme) {
      const t = appliedFestival.theme;
      root.style.setProperty('--fest-bg-page', theme === 'dark' ? t.darkBgPage : t.lightBgPage);
      root.style.setProperty('--fest-bg-surface', theme === 'dark' ? t.darkBgSurface : t.lightBgSurface);
      root.style.setProperty('--fest-header-bg', theme === 'dark' ? t.darkHeaderBg : t.lightHeaderBg);
      root.style.setProperty('--fest-footer-bg', theme === 'dark' ? t.darkFooterBg : t.lightFooterBg);
      root.style.setProperty('--fest-accent', t.primaryAccent);
      root.style.setProperty('--fest-secondary', t.secondaryAccent);
      root.dataset.festival = appliedFestival.slug;
    } else {
      root.style.removeProperty('--fest-bg-page');
      root.style.removeProperty('--fest-bg-surface');
      root.style.removeProperty('--fest-header-bg');
      root.style.removeProperty('--fest-footer-bg');
      root.style.removeProperty('--fest-accent');
      root.style.removeProperty('--fest-secondary');
      delete root.dataset.festival;
    }

    try {
      window.localStorage.setItem(THEME_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme, appliedFestival]);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      window.localStorage.setItem(LANG_KEY, lang);
    } catch {
      // ignore storage errors
    }
  }, [lang]);

  useEffect(() => {
    try {
      window.localStorage.setItem(REGION_KEY, regionFilter);
    } catch {
      // ignore storage errors
    }
  }, [regionFilter]);

  useEffect(() => {
    const onPopState = () => {
      setCurrentPath(window.location.pathname);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const refreshPublicContent = useCallback(async () => {
    try {
      const res = await fetch('/api/cms/public', { headers: { Accept: 'application/json' } });
      if (!res.ok) return;
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) return;
      const data = await res.json();
      if (data?.backendAvailable) {
        setBackendAvailable(true);
        const today = getLocalIsoDate(new Date(), data?.festivalSettings?.defaultTimezone || 'Asia/Kolkata');
        if (Array.isArray(data.festivals) && data.festivals.length > 0) {
          setFestivals(data.festivals.filter((f: FestivalInfo) => isPublishedAt(f, today)));
        }
        if (data.festivalSettings) {
          setFestivalSettings(data.festivalSettings);
        }
        if (data.siteSettings) {
          setSiteSettings({
            ...DEFAULT_SITE_SETTINGS,
            ...data.siteSettings,
            homepageSections: {
              ...DEFAULT_SITE_SETTINGS.homepageSections,
              ...(data.siteSettings.homepageSections || {}),
            },
          });
          try {
            if (!window.localStorage.getItem(LANG_KEY) && (data.siteSettings.defaultLang === 'hi' || data.siteSettings.defaultLang === 'en')) {
              setLangState(data.siteSettings.defaultLang);
            }
          } catch {
            // ignore storage errors
          }
        }
        if (Array.isArray(data.stories)) {
          setStories(data.stories.filter((s: StoryItem) => isPublishedAt(s, today)));
        }
        if (Array.isArray(data.articles)) {
          setArticles(data.articles.filter((a: ArticleItem) => isPublishedAt(a, today)));
        }
        if (Array.isArray(data.wishes)) {
          setWishes(data.wishes);
        }
        if (data.adsense) setAdsense(data.adsense);
      }
    } catch {
      // Static Netlify hosting fallback — bundled festival calendar & content remain active
      setBackendAvailable(false);
    }
  }, []);

  useEffect(() => {
    void refreshPublicContent();
  }, [refreshPublicContent]);

  const navigate = useCallback((to: string) => {
    if (typeof window === 'undefined') return;
    const [pathname, hash] = to.split('#');
    const nextPath = pathname || '/';
    if (window.location.pathname !== nextPath || (hash && window.location.hash !== `#${hash}`)) {
      window.history.pushState({}, '', to);
    }
    setCurrentPath(nextPath);
    if (hash) {
      window.setTimeout(() => {
        document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  }, []);

  const setLang = useCallback((l: Lang) => setLangState(l), []);
  const toggleLang = useCallback(() => setLangState((prev) => (prev === 'hi' ? 'en' : 'hi')), []);
  const toggleTheme = useCallback(() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark')), []);
  const setRegionFilter = useCallback((r: RegionFilter) => setRegionFilterState(r), []);

  const setVisitorPreviewSlug = useCallback((slug: string | null) => {
    setVisitorPreviewSlugState(slug);
  }, []);

  const toggleBookmark = useCallback((storyId: string) => {
    setBookmarks((prev) => {
      const exists = prev.includes(storyId);
      const next = exists ? prev.filter((id) => id !== storyId) : [...prev, storyId];
      try {
        window.localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }, []);

  return (
    <PlatformContext.Provider
      value={{
        lang,
        setLang,
        toggleLang,
        theme,
        toggleTheme,
        regionFilter,
        setRegionFilter,
        currentPath,
        navigate,
        festivals,
        festivalSettings,
        siteSettings,
        effectiveFestival: appliedFestival,
        effectiveSource: routeFestival ? 'visitor-preview' : resolution.source,
        activeMatches: resolution.activeMatches,
        visitorPreviewSlug,
        setVisitorPreviewSlug,
        todayIso: resolution.todayIso,
        timezone,
        stories,
        articles,
        wishes,
        adsense,
        backendAvailable,
        refreshPublicContent,
        bookmarks,
        toggleBookmark,
        searchOpen,
        setSearchOpen,
      }}
    >
      {children}
    </PlatformContext.Provider>
  );
}

export function usePlatform(): PlatformContextValue {
  const ctx = useContext(PlatformContext);
  if (!ctx) throw new Error('usePlatform must be used within PlatformProvider');
  return ctx;
}
