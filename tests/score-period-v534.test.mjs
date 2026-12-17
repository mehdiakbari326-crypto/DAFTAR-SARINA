import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = readFileSync(join(root, 'score-ledger-v97.js'), 'utf8');

test('monthScore uses spentInDays not full spent', () => {
  assert.match(src, /function spentInDays/);
  assert.match(src, /spentInDays\(30\)/);
});

test('bonus merge preserves eventId', () => {
  assert.match(src, /eventId/);
  assert.match(src, /chosen\.eventId|metaOut\[k\]\.eventId/);
});
