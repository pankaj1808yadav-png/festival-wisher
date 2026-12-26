import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildPersonalizedUrl,
  buildWhatsAppShareText,
  buildWhatsAppShareUrl,
  sanitizeRecipientName,
} from './shareUtils';

test('sanitizeRecipientName trims, strips angle brackets, and limits length', () => {
  assert.equal(sanitizeRecipientName('  <b>Rahul</b>  '), 'bRahul/b');
  assert.equal(sanitizeRecipientName('A'.repeat(50)).length, 32);
  assert.equal(sanitizeRecipientName(null), '');
});

test('buildPersonalizedUrl sets and clears recipient query param cleanly', () => {
  assert.equal(
    buildPersonalizedUrl('https://example.com/', 'Aman Sharma'),
    'https://example.com/?to=Aman+Sharma'
  );
  assert.equal(
    buildPersonalizedUrl('https://example.com/?to=Old', ''),
    'https://example.com/'
  );
});

test('buildWhatsAppShareUrl encodes Hindi greeting, URL, and sender signature', () => {
  const text = buildWhatsAppShareText('https://example.com/?to=Priya', 'Priya');
  assert.ok(text.includes('Priya'));
  assert.ok(text.includes('मेरी तरफ से'));
  assert.ok(text.includes('https://example.com/?to=Priya'));

  const waUrl = buildWhatsAppShareUrl('https://example.com/', 'Priya');
  assert.ok(waUrl.startsWith('https://wa.me/?text='));
  assert.ok(decodeURIComponent(waUrl).includes('मेरी तरफ से'));
});
