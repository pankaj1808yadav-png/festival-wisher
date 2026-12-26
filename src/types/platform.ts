export type Lang = 'hi' | 'en';
export type ThemeMode = 'dark' | 'light';
export type RegionFilter = 'all' | 'india' | 'international';
export type EngineMode = 'auto' | 'manual' | 'normal';

export type CalendarType = 'fixed' | 'lunar' | 'solar' | 'relative';

export type AmbientEffectType =
  | 'snow'
  | 'diyas'
  | 'holi-splash'
  | 'fireworks'
  | 'crescent'
  | 'petals'
  | 'tricolor'
  | 'lanterns'
  | 'sparkles'
  | 'none';

export type InteractiveExperienceType =
  | 'santa-surprise'
  | 'diwali-studio'
  | 'holi-studio'
  | 'new-year-studio'
  | 'eid-studio'
  | 'rakhi-studio'
  | 'patriotic-studio'
  | 'halloween-studio'
  | 'gratitude-studio'
  | 'heritage-studio';

export interface LocalizedText {
  hi: string;
  en: string;
}

export interface FestivalWindow {
  year: number;
  startDate: string; // YYYY-MM-DD (inclusive)
  endDate: string; // YYYY-MM-DD (inclusive)
  mainDate: string; // YYYY-MM-DD
  approx?: boolean;
  label?: string;
}

export interface FestivalFaq {
  q: LocalizedText;
  a: LocalizedText;
}

export interface FestivalThemeConfig {
  darkBgPage: string;
  darkBgSurface: string;
  darkHeaderBg: string;
  darkFooterBg: string;
  lightBgPage: string;
  lightBgSurface: string;
  lightHeaderBg: string;
  lightFooterBg: string;
  primaryAccent: string;
  secondaryAccent: string;
  ambientEffect: AmbientEffectType;
  soundPreset: 'bells' | 'chime' | 'sparkle' | 'calm' | 'celebration' | 'none';
}

export interface FestivalFeatureFlags {
  ambientEffect: boolean;
  interactiveExperience: boolean;
  countdown: boolean;
  wishes: boolean;
  stories: boolean;
  games: boolean;
}

export interface FestivalInfo {
  id: string;
  slug: string;
  name: LocalizedText;
  shortDesc: LocalizedText;
  intro: LocalizedText;
  culturalBackground: LocalizedText;
  calendarType: CalendarType;
  regions: ('india' | 'international')[];
  date2026: string;
  date2027: string;
  dateNote: LocalizedText;
  windows: FestivalWindow[];
  priority: number; // higher wins when festivals overlap
  accentColor: string;
  secondaryColor: string;
  bannerGradient: string;
  image?: string;
  theme: FestivalThemeConfig;
  enabledFeatures: FestivalFeatureFlags;
  interactiveType: InteractiveExperienceType;
  celebrationIdeas: LocalizedText[];
  faqs: FestivalFaq[];
  relatedGameIds: string[];
  featured: boolean;
  published?: boolean;
  publishAt?: string; // optional ISO date YYYY-MM-DD for scheduled release
}

export interface FestivalEngineSettings {
  mode: EngineMode;
  manualFestivalSlug: string | null;
  defaultTimezone: string;
  updatedAt: string;
}

export type StoryCategory =
  | 'festival'
  | 'funny'
  | 'inspirational'
  | 'friendship'
  | 'family';

export interface StoryItem {
  id: string;
  slug: string;
  festivalSlug: string;
  category: StoryCategory;
  title: LocalizedText;
  excerpt: LocalizedText;
  paragraphs: { hi: string[]; en: string[] };
  moral: LocalizedText;
  readTimeMin: number;
  publishedDate: string;
  publishAt?: string;
  featured: boolean;
  published: boolean;
  seoTitle: string;
  seoDescription: string;
}

export type ArticleCategory =
  | 'decorations'
  | 'guides'
  | 'family'
  | 'party'
  | 'gifts'
  | 'traditions'
  | 'history'
  | 'safety'
  | 'diy';

export interface ArticleSection {
  heading: LocalizedText;
  body: LocalizedText;
}

export interface ArticleItem {
  id: string;
  slug: string;
  festivalSlug: string;
  category: ArticleCategory;
  title: LocalizedText;
  excerpt: LocalizedText;
  sections: ArticleSection[];
  takeaways: LocalizedText[];
  readTimeMin: number;
  publishedDate: string;
  publishAt?: string;
  featured: boolean;
  published: boolean;
  seoTitle: string;
  seoDescription: string;
}

export type WishCategory =
  | 'christmas'
  | 'new-year'
  | 'diwali'
  | 'holi'
  | 'birthday'
  | 'friendship'
  | 'family'
  | 'raksha-bandhan'
  | 'eid'
  | 'valentines-day'
  | 'halloween'
  | 'independence-day'
  | string;

export interface WishItem {
  id: string;
  category: WishCategory;
  tag: LocalizedText;
  hi: string;
  en: string;
  published: boolean;
}

export interface AdPlacementConfig {
  homeAfterIntro: boolean;
  betweenArticles: boolean;
  belowStories: boolean;
  belowGames: boolean;
  footerAdjacent: boolean;
}

export interface AdSenseConfig {
  enabled: boolean;
  publisherId: string; // ca-pub-XXXXXXXXXXXXXXXX
  slots: {
    homeAfterIntro: string;
    betweenArticles: string;
    belowStories: string;
    belowGames: string;
    footerAdjacent: string;
  };
  placements: AdPlacementConfig;
}

export interface HomepageSectionsConfig {
  upcoming: boolean;
  stories: boolean;
  wishes: boolean;
  guides: boolean;
  games: boolean;
  cardMakerPromo: boolean;
  ideasPromo: boolean;
}

export interface SiteSettings {
  defaultLang: Lang;
  seoTitle: string;
  seoDescription: string;
  homepageSections: HomepageSectionsConfig;
  updatedAt?: string;
}

export interface PublicCmsPayload {
  festivals?: FestivalInfo[];
  festivalSettings?: FestivalEngineSettings;
  siteSettings?: SiteSettings;
  stories: StoryItem[];
  articles: ArticleItem[];
  wishes: WishItem[];
  adsense: AdSenseConfig;
  backendAvailable: boolean;
}
