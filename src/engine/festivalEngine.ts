import type {
  FestivalEngineSettings,
  FestivalInfo,
  FestivalWindow,
  RegionFilter,
} from '../types/platform';

export const DEFAULT_ENGINE_SETTINGS: FestivalEngineSettings = {
  mode: 'auto',
  manualFestivalSlug: null,
  defaultTimezone: 'Asia/Kolkata',
  updatedAt: '2026-01-01T00:00:00.000Z',
};

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function isValidIsoDate(value: string): boolean {
  if (!ISO_DATE_RE.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

export function normalizeTimezone(tz?: string): string {
  const candidate = (tz || '').trim();
  if (!candidate) return 'Asia/Kolkata';
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: candidate }).format(new Date());
    return candidate;
  } catch {
    return 'Asia/Kolkata';
  }
}

/** Returns YYYY-MM-DD for the given instant inside the specified IANA timezone. */
export function getLocalIsoDate(now: Date = new Date(), timeZone = 'Asia/Kolkata'): string {
  const tz = normalizeTimezone(timeZone);
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: tz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);
  const y = parts.find((p) => p.type === 'year')?.value || '2026';
  const m = parts.find((p) => p.type === 'month')?.value || '01';
  const d = parts.find((p) => p.type === 'day')?.value || '01';
  return `${y}-${m}-${d}`;
}

/** Whole day difference (target - from) between two YYYY-MM-DD calendar strings. */
export function diffCalendarDays(fromIso: string, targetIso: string): number {
  const [fy, fm, fd] = fromIso.split('-').map(Number);
  const [ty, tm, td] = targetIso.split('-').map(Number);
  const fromUtc = Date.UTC(fy, fm - 1, fd);
  const targetUtc = Date.UTC(ty, tm - 1, td);
  return Math.round((targetUtc - fromUtc) / 86_400_000);
}

/** Checks whether a record is published and past any optional scheduled publishAt date. */
export function isPublishedAt(
  item: { published?: boolean; publishAt?: string },
  todayIso: string
): boolean {
  if (item.published === false) return false;
  if (item.publishAt && isValidIsoDate(item.publishAt)) {
    return item.publishAt <= todayIso;
  }
  return true;
}

export function matchesRegion(festival: FestivalInfo, region: RegionFilter): boolean {
  if (region === 'all') return true;
  if (!Array.isArray(festival.regions) || festival.regions.length === 0) return true;
  return festival.regions.includes(region);
}

export interface ActiveFestivalMatch {
  festival: FestivalInfo;
  window: FestivalWindow;
  daysToMain: number;
}

/**
 * Finds all published festivals whose configured [startDate, endDate] window includes today.
 * Sorted by admin priority DESC, then closeness to mainDate ASC.
 */
export function getActiveFestivals(
  festivals: FestivalInfo[],
  now: Date = new Date(),
  timeZone = 'Asia/Kolkata',
  region: RegionFilter = 'all'
): ActiveFestivalMatch[] {
  const today = getLocalIsoDate(now, timeZone);
  const matches: ActiveFestivalMatch[] = [];

  for (const festival of festivals) {
    if (!isPublishedAt(festival, today)) continue;
    if (!matchesRegion(festival, region)) continue;
    const hit = festival.windows.find(
      (w) =>
        isValidIsoDate(w.startDate) &&
        isValidIsoDate(w.endDate) &&
        w.startDate <= today &&
        today <= w.endDate
    );
    if (hit) {
      matches.push({
        festival,
        window: hit,
        daysToMain: diffCalendarDays(today, hit.mainDate),
      });
    }
  }

  matches.sort((a, b) => {
    if (b.festival.priority !== a.festival.priority) {
      return b.festival.priority - a.festival.priority;
    }
    return Math.abs(a.daysToMain) - Math.abs(b.daysToMain);
  });

  return matches;
}

export interface EffectiveFestivalResolution {
  festival: FestivalInfo | null;
  source: 'visitor-preview' | 'manual' | 'auto' | 'normal';
  activeMatches: ActiveFestivalMatch[];
  todayIso: string;
}

/**
 * Resolves which festival theme governs the current view.
 * Precedence:
 *   1. Visitor local preview (does NOT change global settings)
 *   2. Normal mode -> null (regular homepage)
 *   3. Manual mode -> owner-selected festival
 *   4. Auto mode -> highest-priority active festival for today
 */
export function resolveEffectiveFestival(params: {
  festivals: FestivalInfo[];
  settings: FestivalEngineSettings;
  visitorPreviewSlug?: string | null;
  now?: Date;
  timeZone?: string;
  region?: RegionFilter;
}): EffectiveFestivalResolution {
  const tz = normalizeTimezone(params.timeZone || params.settings.defaultTimezone);
  const now = params.now ?? new Date();
  const todayIso = getLocalIsoDate(now, tz);
  const region = params.region ?? 'all';
  const activeMatches = getActiveFestivals(params.festivals, now, tz, region);

  // 1. Visitor local preview
  if (params.visitorPreviewSlug === '__normal__') {
    return { festival: null, source: 'visitor-preview', activeMatches, todayIso };
  }
  if (params.visitorPreviewSlug) {
    const preview = params.festivals.find(
      (f) => f.slug === params.visitorPreviewSlug && isPublishedAt(f, todayIso)
    );
    if (preview) {
      return { festival: preview, source: 'visitor-preview', activeMatches, todayIso };
    }
  }

  // 2. Owner Normal Mode
  if (params.settings.mode === 'normal') {
    return { festival: null, source: 'normal', activeMatches, todayIso };
  }

  // 3. Owner Manual Mode
  if (params.settings.mode === 'manual' && params.settings.manualFestivalSlug) {
    const manual = params.festivals.find((f) => f.slug === params.settings.manualFestivalSlug);
    if (manual) {
      return { festival: manual, source: 'manual', activeMatches, todayIso };
    }
  }

  // 4. Automatic calendar mode
  if (activeMatches.length > 0) {
    return {
      festival: activeMatches[0].festival,
      source: 'auto',
      activeMatches,
      todayIso,
    };
  }

  return { festival: null, source: 'normal', activeMatches, todayIso };
}

export interface UpcomingFestivalEntry {
  festival: FestivalInfo;
  window: FestivalWindow;
  daysRemaining: number;
  isActive: boolean;
}

/**
 * Returns upcoming and currently active festivals sorted chronologically by next main date.
 * If a festival's 2027 window is also past, projects its next fixed Gregorian occurrence safely
 * without inventing lunar dates.
 */
export function getUpcomingFestivals(
  festivals: FestivalInfo[],
  now: Date = new Date(),
  timeZone = 'Asia/Kolkata',
  region: RegionFilter = 'all',
  limit = 8
): UpcomingFestivalEntry[] {
  const today = getLocalIsoDate(now, timeZone);
  const currentYear = Number(today.slice(0, 4));
  const entries: UpcomingFestivalEntry[] = [];

  for (const festival of festivals) {
    if (!isPublishedAt(festival, today)) continue;
    if (!matchesRegion(festival, region)) continue;

    // 1. Check active or future configured window
    const sorted = [...festival.windows]
      .filter((w) => isValidIsoDate(w.mainDate) && isValidIsoDate(w.endDate))
      .sort((a, b) => a.mainDate.localeCompare(b.mainDate));

    let chosen = sorted.find((w) => w.endDate >= today);

    // 2. For strictly fixed Gregorian festivals only, roll forward if all configured windows passed
    if (!chosen && festival.calendarType === 'fixed' && sorted.length > 0) {
      const ref = sorted[sorted.length - 1];
      const nextYear = Math.max(currentYear, ref.year + 1);
      const mdStart = ref.startDate.slice(5);
      const mdEnd = ref.endDate.slice(5);
      const mdMain = ref.mainDate.slice(5);
      const startDate = `${nextYear}-${mdStart}`;
      const endDate = `${nextYear}-${mdEnd}`;
      const mainDate = `${nextYear}-${mdMain}`;
      if (endDate >= today) {
        chosen = { year: nextYear, startDate, endDate, mainDate, label: ref.label };
      } else {
        chosen = {
          year: nextYear + 1,
          startDate: `${nextYear + 1}-${mdStart}`,
          endDate: `${nextYear + 1}-${mdEnd}`,
          mainDate: `${nextYear + 1}-${mdMain}`,
          label: ref.label,
        };
      }
    }

    if (!chosen) continue;

    const isActive = chosen.startDate <= today && today <= chosen.endDate;
    const daysRemaining = diffCalendarDays(today, chosen.mainDate);

    entries.push({
      festival,
      window: chosen,
      daysRemaining: Math.max(0, daysRemaining),
      isActive,
    });
  }

  entries.sort((a, b) => {
    if (a.isActive && !b.isActive) return -1;
    if (!a.isActive && b.isActive) return 1;
    if (a.daysRemaining !== b.daysRemaining) return a.daysRemaining - b.daysRemaining;
    return b.festival.priority - a.festival.priority;
  });

  return entries.slice(0, limit);
}

export interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  reached: boolean;
}

/** Live countdown to midnight of a YYYY-MM-DD date in the target timezone offset approximation. */
export function getCountdownParts(targetIsoDate: string, now: Date = new Date()): CountdownParts {
  if (!isValidIsoDate(targetIsoDate)) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, reached: true };
  }
  const [y, m, d] = targetIsoDate.split('-').map(Number);
  // Target local midnight
  const target = new Date(y, m - 1, d, 0, 0, 0, 0);
  const diffMs = target.getTime() - now.getTime();
  if (diffMs <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, reached: true };
  }
  const totalSec = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  return { days, hours, minutes, seconds, reached: false };
}

/** Strictly filter stories/articles/wishes to a festival without leaking unrelated festivals. */
export function filterByFestival<T extends { festivalSlug?: string; category?: string }>(
  items: T[],
  festivalSlug: string,
  field: 'festivalSlug' | 'category' = 'festivalSlug'
): T[] {
  return items.filter((item) => item[field] === festivalSlug);
}

export function formatReadableDate(iso: string, lang: 'hi' | 'en'): string {
  if (!isValidIsoDate(iso)) return iso;
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return new Intl.DateTimeFormat(lang === 'hi' ? 'hi-IN' : 'en-US', {
    timeZone: 'UTC',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(dt);
}
