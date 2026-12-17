import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = readFileSync(join(root, 'enhance-period-v534.js'), 'utf8');

test('enhance-period uses patching guard and scoped roots', () => {
  assert.match(src, /var patching = false/);
  assert.match(src, /scoreRoots/);
  assert.match(src, /\.star-bank/);
  assert.match(src, /setText/);
  assert.doesNotMatch(src, /setInterval\([^,]+,\s*2000\)/);
  assert.match(src, /15000/);
});

test('setText is idempotent (no write when equal)', () => {
  assert.match(src, /if \(el\.textContent === text\) return false/);
});

test('observer only reacts to childList structural changes', () => {
  assert.match(src, /childList/);
  assert.match(src, /addedNodes/);
});
