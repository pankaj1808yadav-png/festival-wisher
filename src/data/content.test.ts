import test from 'node:test';
import assert from 'node:assert/strict';
import { FESTIVALS } from './festivals';
import { INITIAL_STORIES } from './stories';
import { INITIAL_ARTICLES } from './articles';
import { INITIAL_WISHES, WISH_CATEGORIES } from './wishes';

test('content libraries meet platform volume and bilingual completeness', () => {
  assert.ok(FESTIVALS.length >= 10, `Expected >= 10 festivals, got ${FESTIVALS.length}`);
  assert.ok(INITIAL_STORIES.length >= 20, `Expected >= 20 stories, got ${INITIAL_STORIES.length}`);
  assert.ok(INITIAL_ARTICLES.length >= 20, `Expected >= 20 articles, got ${INITIAL_ARTICLES.length}`);
  assert.ok(WISH_CATEGORIES.length >= 12);
  assert.ok(INITIAL_WISHES.length >= 12);

  for (const s of INITIAL_STORIES) {
    assert.ok(s.title.hi.length > 0 && s.title.en.length > 0);
    assert.ok(s.paragraphs.hi.length > 0 && s.paragraphs.en.length > 0);
    assert.ok(s.seoTitle.length > 0 && s.seoDescription.length > 0);
  }
  for (const a of INITIAL_ARTICLES) {
    assert.ok(a.title.hi.length > 0 && a.title.en.length > 0);
    assert.ok(a.sections.length > 0);
  }
});

test('all festival, story, and article slugs are unique', () => {
  const fSlugs = new Set(FESTIVALS.map((f) => f.slug));
  const sSlugs = new Set(INITIAL_STORIES.map((s) => s.slug));
  const aSlugs = new Set(INITIAL_ARTICLES.map((a) => a.slug));
  assert.equal(fSlugs.size, FESTIVALS.length);
  assert.equal(sSlugs.size, INITIAL_STORIES.length);
  assert.equal(aSlugs.size, INITIAL_ARTICLES.length);
});
