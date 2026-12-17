import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');

test('safeTotalScore uses available net of claims', () => {
  const src = readFileSync(join(root, 'score-ledger-v97.js'), 'utf8');
  assert.match(src, /window\.safeTotalScore=available/);
  assert.match(src, /window\.lifetimeScore=lifetime/);
});

test('enhance monthPts subtracts claims', () => {
  const src = readFileSync(join(root, 'enhance.js'), 'utf8');
  assert.match(src, /monthPts=Math\.max\(0,monthPts-allSpent\)/);
});

test('stage uses safeTotalScore (net via ledger)', () => {
  const src = readFileSync(join(root, 'stage-showcase-v72.js'), 'utf8');
  assert.match(src, /safeTotalScore/);
});
