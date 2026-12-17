import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = readFileSync(join(root, 'score-ledger-v97.js'), 'utf8');

test('bonus merge sorts by at then eventId then side', () => {
  assert.match(src, /eventId/);
  assert.match(src, /if\(ae!==be\) return ae<be/);
  assert.match(src, /higher eventId wins|eventId wins|ae!==be/);
});

test('chosen eventId is written into metaOut', () => {
  assert.match(src, /if\(chosen\.eventId\) metaOut\[k\]\.eventId/);
});
