import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FESTIVALS } from '../data/festivals.ts';
import {
  DEFAULT_ENGINE_SETTINGS,
  diffCalendarDays,
  filterByFestival,
  getActiveFestivals,
  getLocalIsoDate,
  getUpcomingFestivals,
  isPublishedAt,
  resolveEffectiveFestival,
} from './festivalEngine.ts';
import type { FestivalInfo } from '../types/platform.ts';

test('Christmas activates automatically on 2026-12-25', () => {
  const res = resolveEffectiveFestival({
    festivals: FESTIVALS,
    settings: { ...DEFAULT_ENGINE_SETTINGS, mode: 'auto' },
    now: new Date('2026-12-25T10:00:00Z'),
    timeZone: 'Asia/Kolkata',
  });
  assert.equal(res.source, 'auto');
  assert.equal(res.festival?.slug, 'christmas');
});

test('Diwali activates automatically on 2026-11-08', () => {
  const res = resolveEffectiveFestival({
    festivals: FESTIVALS,
    settings: { ...DEFAULT_ENGINE_SETTINGS, mode: 'auto' },
    now: new Date('2026-11-08T10:00:00Z'),
    timeZone: 'Asia/Kolkata',
  });
  assert.equal(res.source, 'auto');
  assert.equal(res.festival?.slug, 'diwali');
});

test('Holi activates automatically on 2026-03-04', () => {
  const res = resolveEffectiveFestival({
    festivals: FESTIVALS,
    settings: { ...DEFAULT_ENGINE_SETTINGS, mode: 'auto' },
    now: new Date('2026-03-04T08:00:00Z'),
    timeZone: 'Asia/Kolkata',
  });
  assert.equal(res.source, 'auto');
  assert.equal(res.festival?.slug, 'holi');
});

test('New Year activates automatically on 2027-01-01', () => {
  const res = resolveEffectiveFestival({
    festivals: FESTIVALS,
    settings: { ...DEFAULT_ENGINE_SETTINGS, mode: 'auto' },
    now: new Date('2027-01-01T06:00:00Z'),
    timeZone: 'Asia/Kolkata',
  });
  assert.equal(res.source, 'auto');
  assert.equal(res.festival?.slug, 'new-year');
});

test('Normal homepage restores when no festival is active', () => {
  const res = resolveEffectiveFestival({
    festivals: FESTIVALS,
    settings: { ...DEFAULT_ENGINE_SETTINGS, mode: 'auto' },
    now: new Date('2026-07-10T10:00:00Z'),
    timeZone: 'Asia/Kolkata',
  });
  assert.equal(res.festival, null);
  assert.equal(res.source, 'normal');
});

test('Manual mode overrides automatic date detection', () => {
  const res = resolveEffectiveFestival({
    festivals: FESTIVALS,
    settings: { ...DEFAULT_ENGINE_SETTINGS, mode: 'manual', manualFestivalSlug: 'eid' },
    now: new Date('2026-12-25T10:00:00Z'),
    timeZone: 'Asia/Kolkata',
  });
  assert.equal(res.source, 'manual');
  assert.equal(res.festival?.slug, 'eid');
});

test('Normal mode disables automatic festival activation', () => {
  const res = resolveEffectiveFestival({
    festivals: FESTIVALS,
    settings: { ...DEFAULT_ENGINE_SETTINGS, mode: 'normal' },
    now: new Date('2026-12-25T10:00:00Z'),
    timeZone: 'Asia/Kolkata',
  });
  assert.equal(res.source, 'normal');
  assert.equal(res.festival, null);
});

test('Visitor preview overrides theme locally without altering global settings', () => {
  const settings = { ...DEFAULT_ENGINE_SETTINGS, mode: 'auto' as const };
  const res = resolveEffectiveFestival({
    festivals: FESTIVALS,
    settings,
    visitorPreviewSlug: 'holi',
    now: new Date('2026-12-25T10:00:00Z'),
    timeZone: 'Asia/Kolkata',
  });
  assert.equal(res.source, 'visitor-preview');
  assert.equal(res.festival?.slug, 'holi');
  assert.equal(settings.mode, 'auto');
});

test('Priority system resolves overlapping festivals cleanly', () => {
  const customA: FestivalInfo = {
    ...FESTIVALS[0],
    id: 'custom-low',
    slug: 'custom-low',
    priority: 50,
    windows: [{ year: 2026, startDate: '2026-07-10', endDate: '2026-07-12', mainDate: '2026-07-11' }],
  };
  const customB: FestivalInfo = {
    ...FESTIVALS[0],
    id: 'custom-high',
    slug: 'custom-high',
    priority: 99,
    windows: [{ year: 2026, startDate: '2026-07-10', endDate: '2026-07-12', mainDate: '2026-07-11' }],
  };
  const matches = getActiveFestivals([customA, customB], new Date('2026-07-11T10:00:00Z'), 'Asia/Kolkata');
  assert.equal(matches[0].festival.slug, 'custom-high');
});

test('Timezone handling distinguishes Asia/Kolkata and America/Los_Angeles', () => {
  // 2026-12-24 20:00 UTC is 2026-12-25 01:30 IST, but 2026-12-24 12:00 PST
  const instant = new Date('2026-12-24T20:00:00Z');
  assert.equal(getLocalIsoDate(instant, 'Asia/Kolkata'), '2026-12-25');
  assert.equal(getLocalIsoDate(instant, 'America/Los_Angeles'), '2026-12-24');
});

test('Upcoming festival countdown computes exact remaining days', () => {
  assert.equal(diffCalendarDays('2026-12-20', '2026-12-25'), 5);
  const upcoming = getUpcomingFestivals(FESTIVALS, new Date('2026-12-20T10:00:00Z'), 'Asia/Kolkata', 'all', 5);
  assert.ok(upcoming.length > 0);
  const christmas = upcoming.find((u) => u.festival.slug === 'christmas');
  assert.ok(christmas);
  assert.equal(christmas?.isActive, true);
  assert.equal(christmas?.daysRemaining, 5);
});

test('Scheduled publication hides future items and filterByFestival isolates content', () => {
  assert.equal(isPublishedAt({ published: true, publishAt: '2027-01-01' }, '2026-12-25'), false);
  assert.equal(isPublishedAt({ published: true, publishAt: '2026-12-20' }, '2026-12-25'), true);
  const items = [
    { id: '1', festivalSlug: 'christmas' },
    { id: '2', festivalSlug: 'diwali' },
  ];
  const diwaliOnly = filterByFestival(items, 'diwali');
  assert.equal(diwaliOnly.length, 1);
  assert.equal(diwaliOnly[0].id, '2');
});
