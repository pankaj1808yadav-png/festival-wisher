import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express, { type Request, type Response, type NextFunction } from 'express';
import { INITIAL_ARTICLES } from './src/data/articles.ts';
import { createTheme, DEFAULT_FESTIVAL_FEATURES, FESTIVALS } from './src/data/festivals.ts';
import { INITIAL_STORIES } from './src/data/stories.ts';
import { INITIAL_WISHES } from './src/data/wishes.ts';
import { DEFAULT_ENGINE_SETTINGS, isValidIsoDate, normalizeTimezone } from './src/engine/festivalEngine.ts';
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
} from './src/types/platform.ts';

dotenv.config();

const PORT = Number(process.env.PORT || 3000);
const ROOT_DIR = path.resolve(process.cwd());
const DATA_DIR = path.resolve(ROOT_DIR, 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'cms-store.json');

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

const DEFAULT_SITE_SETTINGS: SiteSettings = {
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

interface AdminCredentialRecord {
  salt: string;
  hash: string;
  createdAt: string;
}

interface CmsStore {
  admin: AdminCredentialRecord | null;
  festivals: FestivalInfo[];
  festivalSettings: FestivalEngineSettings;
  siteSettings: SiteSettings;
  stories: StoryItem[];
  articles: ArticleItem[];
  wishes: WishItem[];
  adsense: AdSenseConfig;
}

function ensureStoreInsideDataDir(targetPath: string): boolean {
  const normalizedBase = DATA_DIR.endsWith(path.sep) ? DATA_DIR : `${DATA_DIR}${path.sep}`;
  return targetPath.startsWith(normalizedBase);
}

function loadStore(): CmsStore {
  if (!ensureStoreInsideDataDir(STORE_PATH)) {
    throw new Error('Invalid store path');
  }
  try {
    if (fs.existsSync(STORE_PATH)) {
      const raw = fs.readFileSync(STORE_PATH, 'utf-8');
      const parsed = JSON.parse(raw) as Partial<CmsStore>;
      return {
        admin: parsed.admin ?? null,
        festivals:
          Array.isArray(parsed.festivals) && parsed.festivals.length > 0 ? parsed.festivals : [...FESTIVALS],
        festivalSettings: parsed.festivalSettings
          ? { ...DEFAULT_ENGINE_SETTINGS, ...parsed.festivalSettings }
          : { ...DEFAULT_ENGINE_SETTINGS },
        siteSettings: parsed.siteSettings
          ? {
              ...DEFAULT_SITE_SETTINGS,
              ...parsed.siteSettings,
              homepageSections: {
                ...DEFAULT_SITE_SETTINGS.homepageSections,
                ...(parsed.siteSettings.homepageSections || {}),
              },
            }
          : { ...DEFAULT_SITE_SETTINGS, homepageSections: { ...DEFAULT_SITE_SETTINGS.homepageSections } },
        stories: Array.isArray(parsed.stories) ? parsed.stories : [...INITIAL_STORIES],
        articles: Array.isArray(parsed.articles) ? parsed.articles : [...INITIAL_ARTICLES],
        wishes: Array.isArray(parsed.wishes) ? parsed.wishes : [...INITIAL_WISHES],
        adsense: parsed.adsense ? { ...DEFAULT_ADSENSE, ...parsed.adsense } : { ...DEFAULT_ADSENSE },
      };
    }
  } catch (err) {
    console.warn('Could not read CMS store, initializing defaults:', err);
  }
  return {
    admin: null,
    festivals: [...FESTIVALS],
    festivalSettings: { ...DEFAULT_ENGINE_SETTINGS },
    siteSettings: { ...DEFAULT_SITE_SETTINGS, homepageSections: { ...DEFAULT_SITE_SETTINGS.homepageSections } },
    stories: [...INITIAL_STORIES],
    articles: [...INITIAL_ARTICLES],
    wishes: [...INITIAL_WISHES],
    adsense: { ...DEFAULT_ADSENSE },
  };
}

function saveStore(store: CmsStore): void {
  if (!ensureStoreInsideDataDir(STORE_PATH)) {
    throw new Error('Invalid store path');
  }
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2), 'utf-8');
}

let cmsStore = loadStore();

// In-memory session store (cleared on restart; never stored in localStorage)
const SESSIONS = new Map<string, { expiresAt: number }>();
const SESSION_TTL_MS = 1000 * 60 * 60 * 8;

function hashPasscode(passcode: string, salt = crypto.randomBytes(16).toString('hex')): { salt: string; hash: string } {
  const hash = crypto.scryptSync(passcode, salt, 64).toString('hex');
  return { salt, hash };
}

function safeCompareStrings(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf-8');
  const bufB = Buffer.from(b, 'utf-8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function verifyPasscode(input: string): boolean {
  const envPass = (process.env.ADMIN_PASSCODE || '').trim();
  if (envPass.length > 0) {
    return safeCompareStrings(input, envPass);
  }
  if (!cmsStore.admin) return false;
  const candidate = hashPasscode(input, cmsStore.admin.salt).hash;
  return safeCompareStrings(candidate, cmsStore.admin.hash);
}

function isSetupNeeded(): boolean {
  const envPass = (process.env.ADMIN_PASSCODE || '').trim();
  if (envPass.length > 0) return false;
  return cmsStore.admin === null;
}

function createSessionToken(): string {
  const token = crypto.randomBytes(32).toString('hex');
  SESSIONS.set(token, { expiresAt: Date.now() + SESSION_TTL_MS });
  return token;
}

function extractBearerToken(req: Request): string | null {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return null;
  const token = auth.slice(7).trim();
  return token.length > 10 ? token : null;
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!token) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }
  const session = SESSIONS.get(token);
  if (!session || session.expiresAt < Date.now()) {
    if (session) SESSIONS.delete(token);
    res.status(401).json({ error: 'Session expired. Please sign in again.' });
    return;
  }
  next();
}

function cleanStr(val: unknown, maxLen = 400): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function sanitizeSlug(raw: string): string {
  return (
    raw
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 80) || `item-${Date.now()}`
  );
}

function sanitizeHexColor(val: unknown, fallback: string): string {
  const s = typeof val === 'string' ? val.trim() : '';
  return /^#[0-9a-fA-F]{6}$/.test(s) ? s : fallback;
}

function sanitizeImageUrl(val: unknown): string | undefined {
  if (typeof val !== 'string') return undefined;
  const trimmed = val.trim();
  if (!trimmed) return undefined;
  if (trimmed.startsWith('/src/assets/')) return trimmed.slice(0, 260);
  if (/^https?:\/\//i.test(trimmed)) return trimmed.slice(0, 400);
  // Allow small base64 PNG/JPEG/WEBP uploads from owner CMS only (capped at 350KB)
  if (/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(trimmed) && trimmed.length <= 350_000) {
    return trimmed;
  }
  return undefined;
}

function isValidPublisherId(id: string): boolean {
  if (!id) return true;
  return /^ca-pub-\d{10,20}$/.test(id.trim());
}

const VALID_AMBIENTS: AmbientEffectType[] = [
  'snow',
  'diyas',
  'holi-splash',
  'fireworks',
  'crescent',
  'petals',
  'tricolor',
  'lanterns',
  'sparkles',
  'none',
];

const VALID_STUDIOS: InteractiveExperienceType[] = [
  'santa-surprise',
  'diwali-studio',
  'holi-studio',
  'new-year-studio',
  'eid-studio',
  'rakhi-studio',
  'patriotic-studio',
  'halloween-studio',
  'gratitude-studio',
  'heritage-studio',
];

const VALID_CALENDAR_TYPES: CalendarType[] = ['fixed', 'lunar', 'solar', 'relative'];

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Public CMS read endpoint (only returns published items)
  app.get('/api/cms/public', (_req, res) => {
    res.json({
      backendAvailable: true,
      festivals: cmsStore.festivals.filter((f) => f.published !== false),
      festivalSettings: cmsStore.festivalSettings,
      siteSettings: cmsStore.siteSettings,
      stories: cmsStore.stories.filter((s) => s.published),
      articles: cmsStore.articles.filter((a) => a.published),
      wishes: cmsStore.wishes.filter((w) => w.published),
      adsense: cmsStore.adsense,
    });
  });

  // Admin auth status
  app.get('/api/admin/status', (req, res) => {
    const token = extractBearerToken(req);
    const session = token ? SESSIONS.get(token) : undefined;
    const authenticated = Boolean(session && session.expiresAt >= Date.now());
    res.json({
      needsSetup: isSetupNeeded(),
      envOverride: Boolean((process.env.ADMIN_PASSCODE || '').trim()),
      authenticated,
    });
  });

  app.post('/api/admin/setup', (req, res) => {
    if (!isSetupNeeded()) {
      res.status(403).json({ error: 'Admin password is already configured.' });
      return;
    }
    const passcode = cleanStr(req.body?.passcode, 128);
    if (passcode.length < 8) {
      res.status(400).json({ error: 'Passcode must be at least 8 characters long.' });
      return;
    }
    const record = hashPasscode(passcode);
    cmsStore = {
      ...cmsStore,
      admin: { salt: record.salt, hash: record.hash, createdAt: new Date().toISOString() },
    };
    saveStore(cmsStore);
    const token = createSessionToken();
    res.json({ token, message: 'Owner passcode configured successfully.' });
  });

  app.post('/api/admin/login', (req, res) => {
    if (isSetupNeeded()) {
      res.status(400).json({ error: 'Please complete initial admin setup first.' });
      return;
    }
    const passcode = cleanStr(req.body?.passcode, 128);
    if (!passcode || !verifyPasscode(passcode)) {
      res.status(401).json({ error: 'Invalid owner passcode.' });
      return;
    }
    const token = createSessionToken();
    res.json({ token });
  });

  app.post('/api/admin/logout', (req, res) => {
    const token = extractBearerToken(req);
    if (token) SESSIONS.delete(token);
    res.json({ ok: true });
  });

  // Protected full CMS read
  app.get('/api/admin/content', requireAdmin, (_req, res) => {
    res.json({
      festivals: cmsStore.festivals,
      festivalSettings: cmsStore.festivalSettings,
      siteSettings: cmsStore.siteSettings,
      stories: cmsStore.stories,
      articles: cmsStore.articles,
      wishes: cmsStore.wishes,
      adsense: cmsStore.adsense,
    });
  });

  // Global Festival Engine Settings (Auto / Manual / Normal + Timezone)
  app.put('/api/admin/festival-settings', requireAdmin, (req, res) => {
    const b = req.body || {};
    const mode: EngineMode = ['auto', 'manual', 'normal'].includes(b.mode) ? b.mode : 'auto';
    const manualFestivalSlug = cleanStr(b.manualFestivalSlug, 80) || null;
    if (mode === 'manual' && manualFestivalSlug) {
      const exists = cmsStore.festivals.some((f) => f.slug === manualFestivalSlug);
      if (!exists) {
        res.status(400).json({ error: 'Selected manual festival does not exist.' });
        return;
      }
    }
    cmsStore.festivalSettings = {
      mode,
      manualFestivalSlug,
      defaultTimezone: normalizeTimezone(cleanStr(b.defaultTimezone, 64)),
      updatedAt: new Date().toISOString(),
    };
    saveStore(cmsStore);
    res.json(cmsStore.festivalSettings);
  });

  // Festival Create
  app.post('/api/admin/festivals', requireAdmin, (req, res) => {
    const b = req.body || {};
    const nameEn = cleanStr(b?.name?.en, 100);
    const nameHi = cleanStr(b?.name?.hi, 120) || nameEn;
    if (!nameEn) {
      res.status(400).json({ error: 'English festival name is required.' });
      return;
    }
    const slug = sanitizeSlug(cleanStr(b.slug, 80) || nameEn);
    if (cmsStore.festivals.some((f) => f.slug === slug)) {
      res.status(409).json({ error: 'A festival with this slug already exists.' });
      return;
    }

    const startDate = cleanStr(b.startDate, 10);
    const endDate = cleanStr(b.endDate, 10) || startDate;
    const mainDate = cleanStr(b.mainDate, 10) || startDate;
    const windows =
      isValidIsoDate(startDate) && isValidIsoDate(endDate) && isValidIsoDate(mainDate)
        ? [{ year: Number(mainDate.slice(0, 4)), startDate, endDate, mainDate, approx: Boolean(b.approx) }]
        : [];

    const accentColor = sanitizeHexColor(b.accentColor, '#D97706');
    const secondaryColor = sanitizeHexColor(b.secondaryColor, '#EAB308');
    const ambientEffect: AmbientEffectType = VALID_AMBIENTS.includes(b.ambientEffect) ? b.ambientEffect : 'sparkles';
    const interactiveType: InteractiveExperienceType = VALID_STUDIOS.includes(b.interactiveType)
      ? b.interactiveType
      : 'heritage-studio';
    const calendarType: CalendarType = VALID_CALENDAR_TYPES.includes(b.calendarType) ? b.calendarType : 'fixed';
    const regions: ('india' | 'international')[] = Array.isArray(b.regions)
      ? b.regions.filter((r: unknown): r is 'india' | 'international' => r === 'india' || r === 'international')
      : ['india'];
    const publishAt = cleanStr(b.publishAt, 10);

    const festival: FestivalInfo = {
      id: slug,
      slug,
      name: { hi: nameHi, en: nameEn },
      shortDesc: {
        hi: cleanStr(b?.shortDesc?.hi, 240) || `${nameHi} का विशेष उत्सव।`,
        en: cleanStr(b?.shortDesc?.en, 240) || `Celebrating ${nameEn}.`,
      },
      intro: {
        hi: cleanStr(b?.intro?.hi, 1200) || cleanStr(b?.shortDesc?.hi, 240) || nameHi,
        en: cleanStr(b?.intro?.en, 1200) || cleanStr(b?.shortDesc?.en, 240) || nameEn,
      },
      culturalBackground: {
        hi: cleanStr(b?.culturalBackground?.hi, 1200) || 'पारंपरिक और सांस्कृतिक महत्व के साथ मनाया जाने वाला पर्व।',
        en: cleanStr(b?.culturalBackground?.en, 1200) || 'Observed with community warmth and shared cultural traditions.',
      },
      calendarType,
      regions: regions.length > 0 ? regions : ['india'],
      date2026: cleanStr(b.date2026, 60) || (mainDate || 'Configurable'),
      date2027: cleanStr(b.date2027, 60) || 'Configurable',
      dateNote: {
        hi: cleanStr(b?.dateNote?.hi, 160) || 'एडमिन द्वारा कॉन्फ़िगर की गई तिथि',
        en: cleanStr(b?.dateNote?.en, 160) || 'Date configured by administrator',
      },
      windows,
      priority: Math.max(1, Math.min(100, Number(b.priority) || 75)),
      accentColor,
      secondaryColor,
      bannerGradient: 'from-[#0C1410] via-[#13211B] to-[#1A160B]',
      image: sanitizeImageUrl(b.image),
      theme: createTheme({
        darkBgPage: sanitizeHexColor(b.darkBgPage, '#0A100D'),
        darkBgSurface: sanitizeHexColor(b.darkBgSurface, '#131F19'),
        darkHeaderBg: sanitizeHexColor(b.darkBgPage, '#0A100D'),
        darkFooterBg: sanitizeHexColor(b.darkBgPage, '#070C09'),
        lightBgPage: sanitizeHexColor(b.lightBgPage, '#F7F5F0'),
        lightBgSurface: '#FFFFFF',
        lightHeaderBg: sanitizeHexColor(b.lightBgPage, '#F7F5F0'),
        lightFooterBg: '#ECE7DC',
        primaryAccent: accentColor,
        secondaryAccent: secondaryColor,
        ambientEffect,
        soundPreset: 'chime',
      }),
      enabledFeatures: {
        ...DEFAULT_FESTIVAL_FEATURES,
        ...(b.enabledFeatures && typeof b.enabledFeatures === 'object'
          ? {
              ambientEffect: b.enabledFeatures.ambientEffect !== false,
              interactiveExperience: b.enabledFeatures.interactiveExperience !== false,
              countdown: b.enabledFeatures.countdown !== false,
              wishes: b.enabledFeatures.wishes !== false,
              stories: b.enabledFeatures.stories !== false,
              games: b.enabledFeatures.games !== false,
            }
          : {}),
      },
      interactiveType,
      celebrationIdeas: [],
      faqs: [],
      relatedGameIds: ['guess-festival', 'memory-match', 'spin-wheel'],
      featured: Boolean(b.featured),
      published: b.published !== false,
      publishAt: isValidIsoDate(publishAt) ? publishAt : undefined,
    };

    cmsStore.festivals = [...cmsStore.festivals, festival];
    saveStore(cmsStore);
    res.status(201).json(festival);
  });

  // Festival Update
  app.put('/api/admin/festivals/:id', requireAdmin, (req, res) => {
    const id = cleanStr(req.params.id, 80);
    const idx = cmsStore.festivals.findIndex((f) => f.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Festival not found.' });
      return;
    }
    const existing = cmsStore.festivals[idx];
    const b = req.body || {};

    const accentColor = sanitizeHexColor(b.accentColor, existing.accentColor);
    const secondaryColor = sanitizeHexColor(b.secondaryColor, existing.secondaryColor);
    const ambientEffect: AmbientEffectType = VALID_AMBIENTS.includes(b.ambientEffect)
      ? b.ambientEffect
      : existing.theme.ambientEffect;
    const interactiveType: InteractiveExperienceType = VALID_STUDIOS.includes(b.interactiveType)
      ? b.interactiveType
      : existing.interactiveType;

    let windows = existing.windows;
    if (b.startDate && b.endDate && b.mainDate) {
      const s = cleanStr(b.startDate, 10);
      const e = cleanStr(b.endDate, 10);
      const m = cleanStr(b.mainDate, 10);
      if (isValidIsoDate(s) && isValidIsoDate(e) && isValidIsoDate(m)) {
        const yr = Number(m.slice(0, 4));
        windows = [...existing.windows.filter((w) => w.year !== yr), { year: yr, startDate: s, endDate: e, mainDate: m, approx: Boolean(b.approx) }];
      }
    }

    const img = b.image !== undefined ? sanitizeImageUrl(b.image) : existing.image;
    const publishAt = b.publishAt !== undefined ? cleanStr(b.publishAt, 10) : existing.publishAt;

    const updated: FestivalInfo = {
      ...existing,
      name: {
        hi: cleanStr(b?.name?.hi, 120) || existing.name.hi,
        en: cleanStr(b?.name?.en, 100) || existing.name.en,
      },
      priority: b.priority !== undefined ? Math.max(1, Math.min(100, Number(b.priority) || existing.priority)) : existing.priority,
      accentColor,
      secondaryColor,
      image: img,
      windows,
      date2026: cleanStr(b.date2026, 60) || existing.date2026,
      date2027: cleanStr(b.date2027, 60) || existing.date2027,
      interactiveType,
      theme: {
        ...existing.theme,
        primaryAccent: accentColor,
        secondaryAccent: secondaryColor,
        ambientEffect,
      },
      enabledFeatures: b.enabledFeatures
        ? { ...existing.enabledFeatures, ...b.enabledFeatures }
        : existing.enabledFeatures,
      published: typeof b.published === 'boolean' ? b.published : existing.published,
      publishAt: publishAt && isValidIsoDate(publishAt) ? publishAt : undefined,
    };

    cmsStore.festivals[idx] = updated;
    saveStore(cmsStore);
    res.json(updated);
  });

  app.delete('/api/admin/festivals/:id', requireAdmin, (req, res) => {
    const id = cleanStr(req.params.id, 80);
    if (id === 'christmas') {
      res.status(400).json({ error: 'Primary Christmas entry cannot be deleted.' });
      return;
    }
    const before = cmsStore.festivals.length;
    cmsStore.festivals = cmsStore.festivals.filter((f) => f.id !== id);
    if (cmsStore.festivals.length === before) {
      res.status(404).json({ error: 'Festival not found.' });
      return;
    }
    if (cmsStore.festivalSettings.manualFestivalSlug === id) {
      cmsStore.festivalSettings.manualFestivalSlug = null;
      cmsStore.festivalSettings.mode = 'auto';
    }
    saveStore(cmsStore);
    res.json({ ok: true });
  });

  // Story CRUD
  app.post('/api/admin/stories', requireAdmin, (req, res) => {
    const b = req.body || {};
    const titleEn = cleanStr(b?.title?.en, 160);
    const titleHi = cleanStr(b?.title?.hi, 160) || titleEn;
    if (!titleEn) {
      res.status(400).json({ error: 'English story title is required.' });
      return;
    }
    const slug = sanitizeSlug(cleanStr(b.slug, 80) || titleEn);
    const publishAt = cleanStr(b.publishAt, 10);
    const story: StoryItem = {
      id: `story-${Date.now()}`,
      slug,
      festivalSlug: cleanStr(b.festivalSlug, 60) || 'christmas',
      category: ['festival', 'funny', 'inspirational', 'friendship', 'family'].includes(b.category)
        ? b.category
        : 'festival',
      title: { hi: titleHi, en: titleEn },
      excerpt: { hi: cleanStr(b?.excerpt?.hi, 320), en: cleanStr(b?.excerpt?.en, 320) },
      paragraphs: {
        hi: Array.isArray(b?.paragraphs?.hi)
          ? b.paragraphs.hi.map((p: unknown) => cleanStr(p, 2000)).filter(Boolean)
          : [cleanStr(b?.bodyHi, 4000)].filter(Boolean),
        en: Array.isArray(b?.paragraphs?.en)
          ? b.paragraphs.en.map((p: unknown) => cleanStr(p, 2000)).filter(Boolean)
          : [cleanStr(b?.bodyEn, 4000)].filter(Boolean),
      },
      moral: { hi: cleanStr(b?.moral?.hi, 240), en: cleanStr(b?.moral?.en, 240) },
      readTimeMin: Math.max(1, Math.min(30, Number(b.readTimeMin) || 3)),
      publishedDate: new Date().toISOString().slice(0, 10),
      publishAt: isValidIsoDate(publishAt) ? publishAt : undefined,
      featured: Boolean(b.featured),
      published: b.published !== false,
      seoTitle: cleanStr(b.seoTitle, 80) || `${titleEn} | Festival Wisher`,
      seoDescription: cleanStr(b.seoDescription, 165) || cleanStr(b?.excerpt?.en, 160),
    };
    cmsStore.stories = [story, ...cmsStore.stories];
    saveStore(cmsStore);
    res.status(201).json(story);
  });

  app.put('/api/admin/stories/:id', requireAdmin, (req, res) => {
    const id = cleanStr(req.params.id, 64);
    const idx = cmsStore.stories.findIndex((s) => s.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Story not found.' });
      return;
    }
    const existing = cmsStore.stories[idx];
    const b = req.body || {};
    const updated: StoryItem = {
      ...existing,
      title: {
        hi: cleanStr(b?.title?.hi, 160) || existing.title.hi,
        en: cleanStr(b?.title?.en, 160) || existing.title.en,
      },
      excerpt: {
        hi: b?.excerpt?.hi !== undefined ? cleanStr(b.excerpt.hi, 320) : existing.excerpt.hi,
        en: b?.excerpt?.en !== undefined ? cleanStr(b.excerpt.en, 320) : existing.excerpt.en,
      },
      published: typeof b.published === 'boolean' ? b.published : existing.published,
      featured: typeof b.featured === 'boolean' ? b.featured : existing.featured,
      seoTitle: cleanStr(b.seoTitle, 80) || existing.seoTitle,
      seoDescription: cleanStr(b.seoDescription, 165) || existing.seoDescription,
    };
    cmsStore.stories[idx] = updated;
    saveStore(cmsStore);
    res.json(updated);
  });

  app.delete('/api/admin/stories/:id', requireAdmin, (req, res) => {
    const id = cleanStr(req.params.id, 64);
    const before = cmsStore.stories.length;
    cmsStore.stories = cmsStore.stories.filter((s) => s.id !== id);
    if (cmsStore.stories.length === before) {
      res.status(404).json({ error: 'Story not found.' });
      return;
    }
    saveStore(cmsStore);
    res.json({ ok: true });
  });

  // Wish CRUD
  app.post('/api/admin/wishes', requireAdmin, (req, res) => {
    const b = req.body || {};
    const hi = cleanStr(b.hi, 400);
    const en = cleanStr(b.en, 400);
    if (!hi || !en) {
      res.status(400).json({ error: 'Both Hindi and English wish texts are required.' });
      return;
    }
    const wish: WishItem = {
      id: `wish-${Date.now()}`,
      category: cleanStr(b.category, 60),
      tag: {
        hi: cleanStr(b?.tag?.hi, 40) || 'शुभकामना',
        en: cleanStr(b?.tag?.en, 40) || 'Wish',
      },
      hi,
      en,
      published: b.published !== false,
    };
    cmsStore.wishes = [wish, ...cmsStore.wishes];
    saveStore(cmsStore);
    res.status(201).json(wish);
  });

  app.delete('/api/admin/wishes/:id', requireAdmin, (req, res) => {
    const id = cleanStr(req.params.id, 64);
    cmsStore.wishes = cmsStore.wishes.filter((w) => w.id !== id);
    saveStore(cmsStore);
    res.json({ ok: true });
  });

  // Article publish toggle
  app.put('/api/admin/articles/:id', requireAdmin, (req, res) => {
    const id = cleanStr(req.params.id, 64);
    const idx = cmsStore.articles.findIndex((a) => a.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Article not found.' });
      return;
    }
    const b = req.body || {};
    cmsStore.articles[idx] = {
      ...cmsStore.articles[idx],
      published: typeof b.published === 'boolean' ? b.published : cmsStore.articles[idx].published,
      seoTitle: cleanStr(b.seoTitle, 80) || cmsStore.articles[idx].seoTitle,
      seoDescription: cleanStr(b.seoDescription, 165) || cmsStore.articles[idx].seoDescription,
    };
    saveStore(cmsStore);
    res.json(cmsStore.articles[idx]);
  });

  // AdSense configuration update
  app.put('/api/admin/adsense', requireAdmin, (req, res) => {
    const b = req.body || {};
    const publisherId = cleanStr(b.publisherId, 40);
    if (!isValidPublisherId(publisherId)) {
      res.status(400).json({ error: 'Publisher ID must match format ca-pub-XXXXXXXXXXXXXXXX' });
      return;
    }
    cmsStore.adsense = {
      enabled: Boolean(b.enabled),
      publisherId,
      slots: {
        homeAfterIntro: cleanStr(b?.slots?.homeAfterIntro, 32),
        betweenArticles: cleanStr(b?.slots?.betweenArticles, 32),
        belowStories: cleanStr(b?.slots?.belowStories, 32),
        belowGames: cleanStr(b?.slots?.belowGames, 32),
        footerAdjacent: cleanStr(b?.slots?.footerAdjacent, 32),
      },
      placements: {
        homeAfterIntro: Boolean(b?.placements?.homeAfterIntro),
        betweenArticles: Boolean(b?.placements?.betweenArticles),
        belowStories: Boolean(b?.placements?.belowStories),
        belowGames: Boolean(b?.placements?.belowGames),
        footerAdjacent: Boolean(b?.placements?.footerAdjacent),
      },
    };
    saveStore(cmsStore);
    res.json(cmsStore.adsense);
  });

  // Website settings & homepage section visibility
  app.put('/api/admin/site-settings', requireAdmin, (req, res) => {
    const b = req.body || {};
    const defaultLang: Lang = b.defaultLang === 'en' ? 'en' : 'hi';
    const seoTitle = cleanStr(b.seoTitle, 120) || DEFAULT_SITE_SETTINGS.seoTitle;
    const seoDescription = cleanStr(b.seoDescription, 220) || DEFAULT_SITE_SETTINGS.seoDescription;
    const sections = b.homepageSections && typeof b.homepageSections === 'object' ? b.homepageSections : {};
    cmsStore.siteSettings = {
      defaultLang,
      seoTitle,
      seoDescription,
      homepageSections: {
        upcoming: sections.upcoming !== false,
        stories: sections.stories !== false,
        wishes: sections.wishes !== false,
        guides: sections.guides !== false,
        games: sections.games !== false,
        cardMakerPromo: sections.cardMakerPromo !== false,
        ideasPromo: sections.ideasPromo !== false,
      },
      updatedAt: new Date().toISOString(),
    };
    saveStore(cmsStore);
    res.json(cmsStore.siteSettings);
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(ROOT_DIR, 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Festival Wisher server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
