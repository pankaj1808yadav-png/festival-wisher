import { useCallback, useEffect, useState } from 'react';
import { Calendar, CheckCircle2, Lock, LogOut, Palette, Plus, ShieldCheck, Trash2 } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { usePlatform } from '../context/PlatformContext';
import type {
  AdSenseConfig,
  AmbientEffectType,
  ArticleItem,
  CalendarType,
  EngineMode,
  FestivalEngineSettings,
  FestivalInfo,
  InteractiveExperienceType,
  Lang,
  SiteSettings,
  StoryItem,
  WishItem,
} from '../types/platform';

const AMBIENTS: AmbientEffectType[] = ['snow', 'diyas', 'holi-splash', 'fireworks', 'crescent', 'petals', 'tricolor', 'lanterns', 'sparkles', 'none'];
const STUDIOS: InteractiveExperienceType[] = [
  'heritage-studio',
  'gratitude-studio',
  'diwali-studio',
  'holi-studio',
  'new-year-studio',
  'eid-studio',
  'rakhi-studio',
  'patriotic-studio',
  'halloween-studio',
  'santa-surprise',
];

export function AdminPage() {
  const { refreshPublicContent, setVisitorPreviewSlug, navigate } = usePlatform();
  // Session token stays strictly in React memory — NEVER localStorage
  const [token, setToken] = useState<string | null>(null);
  const [statusLoading, setStatusLoading] = useState(true);
  const [backendOnline, setBackendOnline] = useState(false);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState('');

  const [tab, setTab] = useState<'overview' | 'festivals' | 'stories' | 'articles' | 'wishes' | 'adsense' | 'settings'>('overview');
  const [festivals, setFestivals] = useState<FestivalInfo[]>([]);
  const [settings, setSettings] = useState<FestivalEngineSettings | null>(null);
  const [siteSettings, setSiteSettings] = useState<SiteSettings | null>(null);
  const [stories, setStories] = useState<StoryItem[]>([]);
  const [articles, setArticles] = useState<ArticleItem[]>([]);
  const [wishes, setWishes] = useState<WishItem[]>([]);
  const [adsense, setAdsense] = useState<AdSenseConfig | null>(null);
  const [feedback, setFeedback] = useState('');

  // Add Festival form
  const [fNameEn, setFNameEn] = useState('');
  const [fNameHi, setFNameHi] = useState('');
  const [fDescEn, setFDescEn] = useState('');
  const [fCalType, setFCalType] = useState<CalendarType>('fixed');
  const [fRegion, setFRegion] = useState<'india' | 'international' | 'both'>('india');
  const [fStart, setFStart] = useState('2026-07-15');
  const [fEnd, setFEnd] = useState('2026-07-16');
  const [fMain, setFMain] = useState('2026-07-15');
  const [fPriority, setFPriority] = useState(85);
  const [fAccent, setFAccent] = useState('#D97706');
  const [fSecondary, setFSecondary] = useState('#EAB308');
  const [fAmbient, setFAmbient] = useState<AmbientEffectType>('sparkles');
  const [fStudio, setFStudio] = useState<InteractiveExperienceType>('heritage-studio');
  const [fImage, setFImage] = useState('');
  const [fPublishAt, setFPublishAt] = useState('');

  // Add Story form
  const [newTitleEn, setNewTitleEn] = useState('');
  const [newTitleHi, setNewTitleHi] = useState('');
  const [newFestivalSlug, setNewFestivalSlug] = useState('christmas');
  const [newExcerptEn, setNewExcerptEn] = useState('');
  const [newBodyEn, setNewBodyEn] = useState('');
  const [newPublishAt, setNewPublishAt] = useState('');

  // Add Wish form
  const [wishCat, setWishCat] = useState('christmas');
  const [wishHi, setWishHi] = useState('');
  const [wishEn, setWishEn] = useState('');

  const checkStatus = useCallback(async (authToken?: string | null) => {
    setStatusLoading(true);
    try {
      const res = await fetch('/api/admin/status', {
        headers: authToken ? { Authorization: `Bearer ${authToken}` } : {},
      });
      const ct = res.headers.get('content-type') || '';
      if (!res.ok || !ct.includes('application/json')) {
        setBackendOnline(false);
        setStatusLoading(false);
        return;
      }
      const data = await res.json();
      setBackendOnline(true);
      setNeedsSetup(Boolean(data.needsSetup));
      if (!data.authenticated && authToken) setToken(null);
    } catch {
      setBackendOnline(false);
    } finally {
      setStatusLoading(false);
    }
  }, []);

  const loadAdminContent = useCallback(async (authToken: string) => {
    const res = await fetch('/api/admin/content', {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    if (!res.ok) return;
    const data = await res.json();
    setFestivals(data.festivals || []);
    setSettings(data.festivalSettings || null);
    setSiteSettings(data.siteSettings || null);
    setStories(data.stories || []);
    setArticles(data.articles || []);
    setWishes(data.wishes || []);
    setAdsense(data.adsense || null);
  }, []);

  useEffect(() => {
    void checkStatus(null);
  }, [checkStatus]);

  useEffect(() => {
    if (token) void loadAdminContent(token);
  }, [token, loadAdminContent]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    const endpoint = needsSetup ? '/api/admin/setup' : '/api/admin/login';
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passcode }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setAuthError(data.error || 'Authentication failed.');
      return;
    }
    setPasscode('');
    setNeedsSetup(false);
    setToken(data.token);
  };

  const handleLogout = async () => {
    if (token) {
      await fetch('/api/admin/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {});
    }
    setToken(null);
  };

  const handleSaveEngineSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !settings) return;
    const res = await fetch('/api/admin/festival-settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(settings),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setFeedback(data.error || 'Could not update festival engine mode.');
      return;
    }
    setSettings(data);
    setFeedback(`Festival Engine saved (${data.mode.toUpperCase()} mode).`);
    await refreshPublicContent();
  };

  const handleBannerUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 240_000) {
      setFeedback('Please choose an image under 240 KB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setFImage(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleAddFestival = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !fNameEn.trim()) return;
    const res = await fetch('/api/admin/festivals', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        name: { en: fNameEn.trim(), hi: fNameHi.trim() || fNameEn.trim() },
        shortDesc: { en: fDescEn.trim(), hi: fDescEn.trim() },
        calendarType: fCalType,
        regions: fRegion === 'both' ? ['india', 'international'] : [fRegion],
        startDate: fStart,
        endDate: fEnd,
        mainDate: fMain,
        priority: Number(fPriority),
        accentColor: fAccent,
        secondaryColor: fSecondary,
        ambientEffect: fAmbient,
        interactiveType: fStudio,
        image: fImage.trim() || undefined,
        publishAt: fPublishAt || undefined,
        published: true,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setFeedback(data.error || 'Could not add festival.');
      return;
    }
    setFNameEn('');
    setFNameHi('');
    setFDescEn('');
    setFImage('');
    setFPublishAt('');
    setFeedback(`Festival "${data.name.en}" added to the all-year calendar!`);
    await loadAdminContent(token);
    await refreshPublicContent();
  };

  const handleUpdateFestivalPriority = async (f: FestivalInfo, priority: number) => {
    if (!token) return;
    await fetch(`/api/admin/festivals/${f.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ priority }),
    });
    await loadAdminContent(token);
    await refreshPublicContent();
    setFeedback(`Updated priority for ${f.name.en}.`);
  };

  const handleToggleFestivalPublished = async (f: FestivalInfo) => {
    if (!token) return;
    await fetch(`/api/admin/festivals/${f.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ published: f.published === false }),
    });
    await loadAdminContent(token);
    await refreshPublicContent();
  };

  const handleDeleteFestival = async (f: FestivalInfo) => {
    if (!token || !window.confirm(`Delete festival "${f.name.en}"?`)) return;
    const res = await fetch(`/api/admin/festivals/${f.id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      await loadAdminContent(token);
      await refreshPublicContent();
      setFeedback(`Deleted ${f.name.en}.`);
    }
  };

  const handleAddStory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !newTitleEn.trim()) return;
    const res = await fetch('/api/admin/stories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        title: { en: newTitleEn.trim(), hi: newTitleHi.trim() || newTitleEn.trim() },
        excerpt: { en: newExcerptEn.trim(), hi: newExcerptEn.trim() },
        bodyEn: newBodyEn.trim(),
        bodyHi: newBodyEn.trim(),
        category: 'festival',
        festivalSlug: newFestivalSlug,
        publishAt: newPublishAt || undefined,
        published: true,
      }),
    });
    if (res.ok) {
      setNewTitleEn('');
      setNewTitleHi('');
      setNewExcerptEn('');
      setNewBodyEn('');
      setNewPublishAt('');
      setFeedback('Story added and saved.');
      await loadAdminContent(token);
      await refreshPublicContent();
    }
  };

  const handleToggleStory = async (s: StoryItem) => {
    if (!token) return;
    await fetch(`/api/admin/stories/${s.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ published: !s.published }),
    });
    await loadAdminContent(token);
    await refreshPublicContent();
  };

  const handleDeleteStory = async (s: StoryItem) => {
    if (!token || !window.confirm(`Delete "${s.title.en}"?`)) return;
    await fetch(`/api/admin/stories/${s.id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    await loadAdminContent(token);
    await refreshPublicContent();
  };

  const handleAddWish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !wishHi.trim() || !wishEn.trim()) return;
    const res = await fetch('/api/admin/wishes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ category: wishCat, hi: wishHi.trim(), en: wishEn.trim(), published: true }),
    });
    if (res.ok) {
      setWishHi('');
      setWishEn('');
      setFeedback('Wish added.');
      await loadAdminContent(token);
      await refreshPublicContent();
    }
  };

  const handleSaveAdSense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !adsense) return;
    const res = await fetch('/api/admin/adsense', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(adsense),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setFeedback(data.error || 'Could not save AdSense settings.');
      return;
    }
    setAdsense(data);
    setFeedback('AdSense settings saved.');
    await refreshPublicContent();
  };

  const handleSaveSiteSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !siteSettings) return;
    const res = await fetch('/api/admin/site-settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(siteSettings),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setFeedback(data.error || 'Could not save website settings.');
      return;
    }
    setSiteSettings(data);
    setFeedback('Website settings & homepage sections saved.');
    await refreshPublicContent();
  };

  if (statusLoading) {
    return (
      <div className="mx-auto max-w-xl px-5 py-20 text-center text-sm text-[#43574B] dark:text-[#C2D1C5]">
        Checking admin backend status...
      </div>
    );
  }

  if (!backendOnline) {
    return (
      <div className="mx-auto max-w-2xl px-5 py-16">
        <SeoHead title="Admin CMS | Festival Wisher" description="Owner-only content management." path="/admin" />
        <div className="rounded-2xl border border-[#EAB308]/35 bg-white dark:bg-[#0E1E15] p-6 sm:p-8">
          <h1 className="font-display text-2xl font-bold text-[#14221A] dark:text-[#F8F5EE]">
            Admin CMS Requires Server Backend
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#43574B] dark:text-[#C2D1C5]">
            This page is currently running on static hosting (such as Netlify free tier) without the Express API server (<code className="rounded bg-black/5 dark:bg-white/10 px-1 py-0.5 font-mono text-xs">server.ts</code>). No fake login or insecure frontend password is used.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-[#43574B] dark:text-[#C2D1C5]">
            To enable live owner-only CMS editing in production, run <code className="rounded bg-black/5 dark:bg-white/10 px-1 py-0.5 font-mono text-xs">server.ts</code> on a Node host with <code className="rounded bg-black/5 dark:bg-white/10 px-1 py-0.5 font-mono text-xs">ADMIN_PASSCODE</code> set, or connect a free-tier backend such as Supabase or Firebase Auth + Firestore.
          </p>
        </div>
      </div>
    );
  }

  if (!token) {
    return (
      <div className="mx-auto max-w-md px-5 py-16">
        <SeoHead title="Owner Login | Festival Wisher" description="Owner-only admin login." path="/admin" />
        <form
          onSubmit={handleAuthSubmit}
          className="rounded-2xl border border-[#14221A]/15 dark:border-[#EAB308]/30 bg-white dark:bg-[#0E1E15] p-6 sm:p-8"
        >
          <div className="mb-4 flex items-center gap-2 text-[#B45309] dark:text-[#EAB308]">
            <Lock className="h-5 w-5" />
            <span className="text-xs font-semibold">Owner Only · No Public Registration</span>
          </div>
          <h1 className="font-display text-2xl font-bold text-[#14221A] dark:text-[#F8F5EE]">
            {needsSetup ? 'First-Run Owner Setup' : 'Admin Sign In'}
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-[#43574B] dark:text-[#C2D1C5]">
            {needsSetup
              ? 'No ADMIN_PASSCODE env var is set yet. Create your owner passcode (min 8 chars). Once claimed, this setup form locks permanently.'
              : 'Enter your server-verified owner passcode to manage the Festival Engine, stories, wishes, and AdSense settings.'}
          </p>
          <label htmlFor="admin-passcode" className="mt-5 block text-xs font-medium text-[#14221A] dark:text-[#F8F5EE]">
            {needsSetup ? 'Choose Owner Passcode' : 'Owner Passcode'}
          </label>
          <input
            id="admin-passcode"
            type="password"
            required
            minLength={needsSetup ? 8 : 1}
            value={passcode}
            onChange={(e) => setPasscode(e.target.value)}
            className="mt-1.5 w-full min-h-[44px] rounded-xl border border-[#14221A]/15 dark:border-[#F8F5EE]/15 bg-[#F7F4EE] dark:bg-[#060D09] px-4 text-sm text-[#14221A] dark:text-[#F8F5EE]"
          />
          {authError && <p className="mt-2 text-xs text-[#DC2626]">{authError}</p>}
          <button
            type="submit"
            className="mt-5 w-full min-h-[44px] rounded-xl bg-[#DC2626] px-4 py-2 text-sm font-semibold text-white hover:bg-[#B91C1C] cursor-pointer"
          >
            {needsSetup ? 'Claim Owner Access' : 'Sign In'}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-5 py-12">
      <SeoHead title="Admin Dashboard | Festival Wisher" description="Manage festival engine, content, and AdSense." path="/admin" />

      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#14221A]/10 dark:border-white/10 pb-5">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#16A34A]">
            <ShieldCheck className="h-4 w-4" /> Authenticated Owner Session
          </p>
          <h1 className="font-display text-3xl font-bold text-[#14221A] dark:text-[#F8F5EE]">
            Festival Wisher CMS
          </h1>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[#14221A]/20 dark:border-white/20 px-4 py-2 text-sm cursor-pointer"
        >
          <LogOut className="h-4 w-4" /> Sign Out
        </button>
      </div>

      {feedback && (
        <p role="status" className="mt-4 rounded-lg bg-[#16A34A]/15 px-4 py-2 text-xs font-medium text-[#15803D] dark:text-[#4ADE80]">
          {feedback}
        </p>
      )}

      <div className="mt-6 flex flex-wrap gap-2">
        {(['overview', 'festivals', 'stories', 'articles', 'wishes', 'adsense', 'settings'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => {
              setTab(t);
              setFeedback('');
            }}
            className={`rounded-lg px-4 py-2 text-xs font-semibold capitalize cursor-pointer ${
              tab === t
                ? 'bg-[#EAB308] text-[#060D09]'
                : 'border border-[#14221A]/15 dark:border-white/15 text-[#43574B] dark:text-[#C2D1C5]'
            }`}
          >
            {t === 'festivals' ? 'Festival Engine' : t === 'settings' ? 'Site Settings' : t}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="mt-8 space-y-6">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-xl border border-[#14221A]/12 dark:border-white/12 festival-bg-surface p-5">
              <p className="text-xs text-[#43574B] dark:text-[#C2D1C5]">Festivals</p>
              <p className="font-score mt-1 text-3xl font-bold">{festivals.length}</p>
            </div>
            <div className="rounded-xl border border-[#14221A]/12 dark:border-white/12 festival-bg-surface p-5">
              <p className="text-xs text-[#43574B] dark:text-[#C2D1C5]">Stories</p>
              <p className="font-score mt-1 text-3xl font-bold">{stories.length}</p>
            </div>
            <div className="rounded-xl border border-[#14221A]/12 dark:border-white/12 festival-bg-surface p-5">
              <p className="text-xs text-[#43574B] dark:text-[#C2D1C5]">Articles &amp; Guides</p>
              <p className="font-score mt-1 text-3xl font-bold">{articles.length}</p>
            </div>
            <div className="rounded-xl border border-[#14221A]/12 dark:border-white/12 festival-bg-surface p-5">
              <p className="text-xs text-[#43574B] dark:text-[#C2D1C5]">Engine Mode</p>
              <p className="font-score mt-1 text-2xl font-bold uppercase text-[#EAB308]">{settings?.mode || 'auto'}</p>
            </div>
          </div>

          <div className="rounded-2xl border border-[#14221A]/12 dark:border-[#EAB308]/25 festival-bg-surface p-6">
            <h2 className="font-display text-xl font-bold">Google AdSense Readiness Checklist</h2>
            <ul className="mt-4 space-y-2 text-sm text-[#43574B] dark:text-[#C2D1C5]">
              {[
                'All-year automatic Festival Calendar Engine with verified 2026–2027 dates',
                '20+ original bilingual stories and 20+ original celebration guides',
                'All 6 legal pages (About, Contact, Privacy, Terms, Disclaimer, Cookie Policy)',
                'Cookie consent banner, robots.txt, sitemap.xml, and ads.txt template present',
                'AdSense script remains unloaded until a real ca-pub ID is configured',
              ].map((item, i) => (
                <li key={i} className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#16A34A]" /> {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {tab === 'festivals' && (
        <div className="mt-8 space-y-8">
          {/* Mode Switcher */}
          {settings && (
            <form onSubmit={handleSaveEngineSettings} className="rounded-2xl border border-[#EAB308]/35 festival-bg-surface p-6 space-y-4">
              <h2 className="font-display text-xl font-bold inline-flex items-center gap-2">
                <Calendar className="h-5 w-5 text-[#EAB308]" /> Global Festival Engine Mode
              </h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <label className="block text-xs font-medium">
                  Active Mode
                  <select
                    value={settings.mode}
                    onChange={(e) => setSettings({ ...settings, mode: e.target.value as EngineMode })}
                    className="mt-1 w-full rounded-xl border border-[#14221A]/15 dark:border-white/20 bg-transparent px-3 py-2 text-sm"
                  >
                    <option value="auto" className="text-black">Automatic (By Calendar Date)</option>
                    <option value="manual" className="text-black">Manual Override</option>
                    <option value="normal" className="text-black">Normal Homepage</option>
                  </select>
                </label>

                {settings.mode === 'manual' && (
                  <label className="block text-xs font-medium">
                    Manual Festival
                    <select
                      value={settings.manualFestivalSlug || ''}
                      onChange={(e) => setSettings({ ...settings, manualFestivalSlug: e.target.value || null })}
                      className="mt-1 w-full rounded-xl border border-[#14221A]/15 dark:border-white/20 bg-transparent px-3 py-2 text-sm"
                    >
                      <option value="" className="text-black">Select festival...</option>
                      {festivals.map((f) => (
                        <option key={f.id} value={f.slug} className="text-black">
                          {f.name.en}
                        </option>
                      ))}
                    </select>
                  </label>
                )}

                <label className="block text-xs font-medium">
                  Default Timezone
                  <select
                    value={settings.defaultTimezone}
                    onChange={(e) => setSettings({ ...settings, defaultTimezone: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-[#14221A]/15 dark:border-white/20 bg-transparent px-3 py-2 text-sm"
                  >
                    <option value="Asia/Kolkata" className="text-black">Asia/Kolkata (IST)</option>
                    <option value="UTC" className="text-black">UTC</option>
                    <option value="America/New_York" className="text-black">America/New_York</option>
                    <option value="America/Los_Angeles" className="text-black">America/Los_Angeles</option>
                    <option value="Europe/London" className="text-black">Europe/London</option>
                  </select>
                </label>
              </div>
              <button type="submit" className="rounded-xl bg-[#EAB308] px-5 py-2 text-sm font-semibold text-[#060D09] cursor-pointer">
                Save Engine Mode
              </button>
            </form>
          )}

          {/* Add New Festival Form */}
          <form onSubmit={handleAddFestival} className="rounded-2xl border border-[#14221A]/12 dark:border-white/12 festival-bg-surface p-6 space-y-4">
            <h2 className="font-display text-lg font-bold inline-flex items-center gap-2">
              <Plus className="h-4 w-4" /> Add New Festival
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <input required placeholder="English Name *" value={fNameEn} onChange={(e) => setFNameEn(e.target.value)} className="rounded-xl border border-[#14221A]/15 dark:border-white/20 bg-transparent px-3 py-2 text-sm" />
              <input placeholder="Hindi Name" value={fNameHi} onChange={(e) => setFNameHi(e.target.value)} className="rounded-xl border border-[#14221A]/15 dark:border-white/20 bg-transparent px-3 py-2 text-sm" />
              <input placeholder="Short Description" value={fDescEn} onChange={(e) => setFDescEn(e.target.value)} className="rounded-xl border border-[#14221A]/15 dark:border-white/20 bg-transparent px-3 py-2 text-sm" />
              <select value={fCalType} onChange={(e) => setFCalType(e.target.value as CalendarType)} className="rounded-xl border border-[#14221A]/15 dark:border-white/20 bg-transparent px-3 py-2 text-sm">
                <option value="fixed" className="text-black">Fixed Gregorian</option>
                <option value="lunar" className="text-black">Lunar Calendar</option>
                <option value="solar" className="text-black">Solar Calendar</option>
                <option value="relative" className="text-black">Relative (e.g. 2nd Sunday)</option>
              </select>
              <select value={fRegion} onChange={(e) => setFRegion(e.target.value as 'india' | 'international' | 'both')} className="rounded-xl border border-[#14221A]/15 dark:border-white/20 bg-transparent px-3 py-2 text-sm">
                <option value="india" className="text-black">India</option>
                <option value="international" className="text-black">International</option>
                <option value="both" className="text-black">Both Regions</option>
              </select>
              <input type="number" min={1} max={100} value={fPriority} onChange={(e) => setFPriority(Number(e.target.value))} placeholder="Priority (1-100)" className="rounded-xl border border-[#14221A]/15 dark:border-white/20 bg-transparent px-3 py-2 text-sm" />
              <label className="text-[11px] font-medium">Start Date<input type="date" value={fStart} onChange={(e) => setFStart(e.target.value)} className="mt-0.5 w-full rounded-xl border border-[#14221A]/15 dark:border-white/20 bg-transparent px-3 py-1.5 text-sm" /></label>
              <label className="text-[11px] font-medium">Main Date<input type="date" value={fMain} onChange={(e) => setFMain(e.target.value)} className="mt-0.5 w-full rounded-xl border border-[#14221A]/15 dark:border-white/20 bg-transparent px-3 py-1.5 text-sm" /></label>
              <label className="text-[11px] font-medium">End Date<input type="date" value={fEnd} onChange={(e) => setFEnd(e.target.value)} className="mt-0.5 w-full rounded-xl border border-[#14221A]/15 dark:border-white/20 bg-transparent px-3 py-1.5 text-sm" /></label>
              <label className="text-[11px] font-medium">Accent Color<input type="color" value={fAccent} onChange={(e) => setFAccent(e.target.value)} className="mt-0.5 h-9 w-full rounded-xl border border-white/20 bg-transparent" /></label>
              <label className="text-[11px] font-medium">Secondary Color<input type="color" value={fSecondary} onChange={(e) => setFSecondary(e.target.value)} className="mt-0.5 h-9 w-full rounded-xl border border-white/20 bg-transparent" /></label>
              <label className="text-[11px] font-medium">Ambient Effect
                <select value={fAmbient} onChange={(e) => setFAmbient(e.target.value as AmbientEffectType)} className="mt-0.5 w-full rounded-xl border border-[#14221A]/15 dark:border-white/20 bg-transparent px-3 py-2 text-sm">
                  {AMBIENTS.map((a) => <option key={a} value={a} className="text-black">{a}</option>)}
                </select>
              </label>
              <label className="text-[11px] font-medium">Interactive Studio
                <select value={fStudio} onChange={(e) => setFStudio(e.target.value as InteractiveExperienceType)} className="mt-0.5 w-full rounded-xl border border-[#14221A]/15 dark:border-white/20 bg-transparent px-3 py-2 text-sm">
                  {STUDIOS.map((st) => <option key={st} value={st} className="text-black">{st}</option>)}
                </select>
              </label>
              <label className="text-[11px] font-medium">Schedule Publish Date (optional)
                <input type="date" value={fPublishAt} onChange={(e) => setFPublishAt(e.target.value)} className="mt-0.5 w-full rounded-xl border border-[#14221A]/15 dark:border-white/20 bg-transparent px-3 py-1.5 text-sm" />
              </label>
              <label className="text-[11px] font-medium">Banner Upload (&lt;240 KB)
                <input type="file" accept="image/png,image/jpeg,image/webp" onChange={handleBannerUpload} className="mt-1 block w-full text-xs" />
              </label>
            </div>
            <input placeholder="Or paste https:// banner URL (optional)" value={fImage.startsWith('data:') ? '' : fImage} onChange={(e) => setFImage(e.target.value)} className="w-full rounded-xl border border-[#14221A]/15 dark:border-white/20 bg-transparent px-3 py-2 text-sm" />
            <button type="submit" className="rounded-xl bg-[#DC2626] px-5 py-2 text-sm font-semibold text-white cursor-pointer">
              Add Festival to Calendar
            </button>
          </form>

          {/* Manage Existing Festivals */}
          <div className="divide-y divide-[#14221A]/10 dark:divide-white/10 rounded-2xl border border-[#14221A]/12 dark:border-white/12 festival-bg-surface">
            {festivals.map((f) => (
              <div key={f.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div className="flex items-center gap-3">
                  <span className="h-4 w-4 rounded-full shrink-0" style={{ backgroundColor: f.accentColor }} />
                  <div>
                    <p className="text-sm font-semibold">{f.name.en} <span className="opacity-65">({f.calendarType})</span></p>
                    <p className="text-xs text-[#43574B] dark:text-[#C2D1C5]">
                      {f.date2026} · Priority: {f.priority} · {f.published === false ? 'Hidden' : 'Published'}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="number"
                    min={1}
                    max={100}
                    defaultValue={f.priority}
                    aria-label={`Priority for ${f.name.en}`}
                    onBlur={(e) => {
                      const val = Number(e.target.value);
                      if (val !== f.priority && val >= 1 && val <= 100) {
                        void handleUpdateFestivalPriority(f, val);
                      }
                    }}
                    className="w-16 rounded-lg border border-[#14221A]/20 dark:border-white/20 bg-transparent px-2 py-1 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setVisitorPreviewSlug(f.slug);
                      navigate('/');
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#EAB308]/50 px-2.5 py-1 text-xs cursor-pointer"
                  >
                    <Palette className="h-3 w-3" /> Preview
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleToggleFestivalPublished(f)}
                    className="rounded-lg border border-[#14221A]/20 dark:border-white/20 px-2.5 py-1 text-xs cursor-pointer"
                  >
                    {f.published === false ? 'Publish' : 'Hide'}
                  </button>
                  {f.id !== 'christmas' && (
                    <button
                      type="button"
                      onClick={() => void handleDeleteFestival(f)}
                      aria-label={`Delete ${f.name.en}`}
                      className="rounded-lg border border-[#DC2626]/40 p-1.5 text-[#DC2626] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'stories' && (
        <div className="mt-8 space-y-8">
          <form onSubmit={handleAddStory} className="rounded-2xl border border-[#14221A]/12 dark:border-white/12 festival-bg-surface p-6 space-y-3">
            <h2 className="font-display text-lg font-bold inline-flex items-center gap-2">
              <Plus className="h-4 w-4" /> Add New Story
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input placeholder="English Title *" required value={newTitleEn} onChange={(e) => setNewTitleEn(e.target.value)} className="rounded-xl border border-[#14221A]/15 dark:border-white/15 bg-transparent px-3 py-2 text-sm" />
              <input placeholder="Hindi Title" value={newTitleHi} onChange={(e) => setNewTitleHi(e.target.value)} className="rounded-xl border border-[#14221A]/15 dark:border-white/15 bg-transparent px-3 py-2 text-sm" />
              <select value={newFestivalSlug} onChange={(e) => setNewFestivalSlug(e.target.value)} className="rounded-xl border border-[#14221A]/15 dark:border-white/15 bg-transparent px-3 py-2 text-sm">
                {festivals.map((f) => <option key={f.id} value={f.slug} className="text-black">{f.name.en}</option>)}
              </select>
              <input type="date" aria-label="Schedule publish date" value={newPublishAt} onChange={(e) => setNewPublishAt(e.target.value)} className="rounded-xl border border-[#14221A]/15 dark:border-white/15 bg-transparent px-3 py-2 text-sm" />
            </div>
            <input placeholder="Short Excerpt" value={newExcerptEn} onChange={(e) => setNewExcerptEn(e.target.value)} className="w-full rounded-xl border border-[#14221A]/15 dark:border-white/15 bg-transparent px-3 py-2 text-sm" />
            <textarea placeholder="Story body text..." rows={3} value={newBodyEn} onChange={(e) => setNewBodyEn(e.target.value)} className="w-full rounded-xl border border-[#14221A]/15 dark:border-white/15 bg-transparent px-3 py-2 text-sm" />
            <button type="submit" className="rounded-xl bg-[#DC2626] px-5 py-2 text-sm font-semibold text-white cursor-pointer">
              Publish Story
            </button>
          </form>

          <div className="divide-y divide-[#14221A]/10 dark:divide-white/10 rounded-2xl border border-[#14221A]/12 dark:border-white/12 festival-bg-surface">
            {stories.map((s) => (
              <div key={s.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div>
                  <p className="font-medium text-sm">{s.title.en}</p>
                  <p className="text-xs text-[#43574B] dark:text-[#C2D1C5]">{s.festivalSlug} · {s.published ? 'Published' : 'Draft'}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => handleToggleStory(s)} className="rounded-lg border border-[#14221A]/20 dark:border-white/20 px-3 py-1 text-xs cursor-pointer">
                    {s.published ? 'Unpublish' : 'Publish'}
                  </button>
                  <button type="button" onClick={() => handleDeleteStory(s)} aria-label={`Delete ${s.title.en}`} className="rounded-lg border border-[#DC2626]/40 p-1.5 text-[#DC2626] cursor-pointer">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'articles' && (
        <div className="mt-8 divide-y divide-[#14221A]/10 dark:divide-white/10 rounded-2xl border border-[#14221A]/12 dark:border-white/12 festival-bg-surface">
          {articles.map((a) => (
            <div key={a.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div>
                <p className="font-medium text-sm">{a.title.en}</p>
                <p className="text-xs text-[#43574B] dark:text-[#C2D1C5]">{a.festivalSlug} · {a.published ? 'Published' : 'Draft'}</p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await fetch(`/api/admin/articles/${a.id}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                    body: JSON.stringify({ published: !a.published }),
                  });
                  await loadAdminContent(token);
                  await refreshPublicContent();
                }}
                className="rounded-lg border border-[#14221A]/20 dark:border-white/20 px-3 py-1 text-xs cursor-pointer"
              >
                {a.published ? 'Unpublish' : 'Publish'}
              </button>
            </div>
          ))}
        </div>
      )}

      {tab === 'wishes' && (
        <div className="mt-8 space-y-6">
          <form onSubmit={handleAddWish} className="rounded-2xl border border-[#14221A]/12 dark:border-white/12 festival-bg-surface p-6 space-y-3">
            <h2 className="font-display text-lg font-bold">Add Wish</h2>
            <select value={wishCat} onChange={(e) => setWishCat(e.target.value)} className="rounded-xl border border-[#14221A]/15 dark:border-white/15 bg-transparent px-3 py-2 text-sm">
              {festivals.map((f) => <option key={f.id} value={f.slug} className="text-black">{f.slug}</option>)}
              <option value="birthday" className="text-black">birthday</option>
              <option value="friendship" className="text-black">friendship</option>
              <option value="family" className="text-black">family</option>
            </select>
            <input required placeholder="Hindi wish text" value={wishHi} onChange={(e) => setWishHi(e.target.value)} className="w-full rounded-xl border border-[#14221A]/15 dark:border-white/15 bg-transparent px-3 py-2 text-sm" />
            <input required placeholder="English wish text" value={wishEn} onChange={(e) => setWishEn(e.target.value)} className="w-full rounded-xl border border-[#14221A]/15 dark:border-white/15 bg-transparent px-3 py-2 text-sm" />
            <button type="submit" className="rounded-xl bg-[#DC2626] px-5 py-2 text-sm font-semibold text-white cursor-pointer">
              Save Wish
            </button>
          </form>
        </div>
      )}

      {tab === 'adsense' && adsense && (
        <form onSubmit={handleSaveAdSense} className="mt-8 max-w-2xl rounded-2xl border border-[#14221A]/12 dark:border-white/12 festival-bg-surface p-6 space-y-4">
          <h2 className="font-display text-xl font-bold">Google AdSense Configuration</h2>
          <label className="flex items-center gap-2.5 text-sm font-medium">
            <input
              type="checkbox"
              checked={adsense.enabled}
              onChange={(e) => setAdsense({ ...adsense, enabled: e.target.checked })}
            />
            Enable Google AdSense Globally (loads script only with valid ca-pub ID)
          </label>
          <div>
            <label htmlFor="pub-id" className="block text-xs font-medium">
              Publisher ID (e.g. ca-pub-1234567890123456)
            </label>
            <input
              id="pub-id"
              value={adsense.publisherId}
              onChange={(e) => setAdsense({ ...adsense, publisherId: e.target.value })}
              placeholder="ca-pub-XXXXXXXXXXXXXXXX"
              className="mt-1.5 w-full rounded-xl border border-[#14221A]/15 dark:border-white/15 bg-transparent px-3 py-2 text-sm"
            />
          </div>
          <div className="space-y-2 border-t border-[#14221A]/10 dark:border-white/10 pt-4">
            <p className="text-xs font-semibold text-[#B45309] dark:text-[#EAB308]">Placements</p>
            {(Object.keys(adsense.placements) as (keyof AdSenseConfig['placements'])[]).map((k) => (
              <div key={k} className="flex items-center justify-between gap-3">
                <label className="flex items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={adsense.placements[k]}
                    onChange={(e) =>
                      setAdsense({
                        ...adsense,
                        placements: { ...adsense.placements, [k]: e.target.checked },
                      })
                    }
                  />
                  {k}
                </label>
                <input
                  placeholder="Slot ID"
                  value={adsense.slots[k]}
                  onChange={(e) =>
                    setAdsense({
                      ...adsense,
                      slots: { ...adsense.slots, [k]: e.target.value },
                    })
                  }
                  className="w-40 rounded-lg border border-[#14221A]/15 dark:border-white/15 bg-transparent px-2.5 py-1 text-xs"
                />
              </div>
            ))}
          </div>
          <button type="submit" className="rounded-xl bg-[#EAB308] px-5 py-2.5 text-sm font-semibold text-[#060D09] cursor-pointer">
            Save AdSense Settings
          </button>
        </form>
      )}

      {tab === 'settings' && siteSettings && (
        <form onSubmit={handleSaveSiteSettings} className="mt-8 max-w-2xl rounded-2xl border border-[#14221A]/12 dark:border-white/12 festival-bg-surface p-6 space-y-5">
          <h2 className="font-display text-xl font-bold">Website Settings &amp; Homepage Sections</h2>

          <label className="block text-xs font-medium">
            Default Visitor Language (for first-time visitors)
            <select
              value={siteSettings.defaultLang}
              onChange={(e) => setSiteSettings({ ...siteSettings, defaultLang: e.target.value as Lang })}
              className="mt-1.5 w-full rounded-xl border border-[#14221A]/15 dark:border-white/15 bg-transparent px-3 py-2 text-sm"
            >
              <option value="hi" className="text-black">Hindi (हिंदी)</option>
              <option value="en" className="text-black">English</option>
            </select>
          </label>

          <div>
            <label htmlFor="seo-title" className="block text-xs font-medium">
              Default Homepage SEO Title
            </label>
            <input
              id="seo-title"
              value={siteSettings.seoTitle}
              onChange={(e) => setSiteSettings({ ...siteSettings, seoTitle: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-[#14221A]/15 dark:border-white/15 bg-transparent px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label htmlFor="seo-desc" className="block text-xs font-medium">
              Default Homepage SEO Description
            </label>
            <textarea
              id="seo-desc"
              rows={3}
              value={siteSettings.seoDescription}
              onChange={(e) => setSiteSettings({ ...siteSettings, seoDescription: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-[#14221A]/15 dark:border-white/15 bg-transparent px-3 py-2 text-sm"
            />
          </div>

          <div className="space-y-2.5 border-t border-[#14221A]/10 dark:border-white/10 pt-4">
            <p className="text-xs font-semibold text-[#B45309] dark:text-[#EAB308]">Homepage Sections Visibility</p>
            {(
              [
                ['upcoming', 'Upcoming Festivals & Countdowns'],
                ['stories', 'Featured Stories'],
                ['wishes', 'Popular Wishes'],
                ['guides', 'Latest Festival Guides'],
                ['cardMakerPromo', 'Greeting Card Maker Callout'],
                ['ideasPromo', 'Celebration Ideas Callout'],
                ['games', 'Interactive Mini-Games Hub'],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="flex items-center gap-2.5 text-sm">
                <input
                  type="checkbox"
                  checked={siteSettings.homepageSections[key]}
                  onChange={(e) =>
                    setSiteSettings({
                      ...siteSettings,
                      homepageSections: {
                        ...siteSettings.homepageSections,
                        [key]: e.target.checked,
                      },
                    })
                  }
                />
                {label}
              </label>
            ))}
          </div>

          <button type="submit" className="rounded-xl bg-[#EAB308] px-5 py-2.5 text-sm font-semibold text-[#060D09] cursor-pointer">
            Save Website Settings
          </button>
        </form>
      )}
    </div>
  );
}
