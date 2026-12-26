import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  checkPuzzleAnswer,
  getWordsForDifficulty,
  pointsForDifficulty,
  scrambleWord,
} from './wordPuzzleRules.ts';

test('scrambleWord alters letter order while preserving exact characters', () => {
  const word = 'RANGOLI';
  const scrambled = scrambleWord(word, 2);
  assert.notEqual(scrambled, word);
  assert.equal(scrambled.split('').sort().join(''), word.split('').sort().join(''));
});

test('checkPuzzleAnswer matches case-insensitively with trimming', () => {
  assert.equal(checkPuzzleAnswer('  diya ', 'DIYA'), true);
  assert.equal(checkPuzzleAnswer('HOLI', 'DIYA'), false);
});

test('difficulty helpers return distinct pools and ascending points', () => {
  assert.ok(getWordsForDifficulty('easy').length >= 3);
  assert.ok(getWordsForDifficulty('medium').length >= 3);
  assert.ok(getWordsForDifficulty('hard').length >= 3);
  assert.ok(pointsForDifficulty('hard') > pointsForDifficulty('medium'));
  assert.ok(pointsForDifficulty('medium') > pointsForDifficulty('easy'));
});
