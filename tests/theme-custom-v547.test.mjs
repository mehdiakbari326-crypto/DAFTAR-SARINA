import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import { mergeFamily } from '../cloudflare/merge-v5.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = readFileSync(join(root, 'theme-custom-v547.js'), 'utf8');

test('custom module has accent bg radius decor', () => {
  assert.match(src, /c547-accent/);
  assert.match(src, /c547-bg/);
  assert.match(src, /c547-radius/);
  assert.match(src, /themeDecorLayer/);
});

test('writePrefs preserves extended themePrefs fields', () => {
  assert.match(src, /Preserve extended fields/);
  assert.match(src, /Object\.keys\(prev\)/);
  // must not fully replace with only core keys
  assert.doesNotMatch(src, /S\.themePrefs\s*=\s*\{\s*accent:/);
});

test('theme field merges independently of tasks', () => {
  const out = mergeFamily(
    { theme: 'princess', tasks: [{ id: 't1', t: 'A', updatedAt: 1 }], _fieldMeta: { theme: { at: 10, eventId: 'a' } } },
    { theme: 'winter', tasks: [{ id: 't1', t: 'A', updatedAt: 1 }], _fieldMeta: { theme: { at: 20, eventId: 'b' } } }
  );
  assert.equal(out.theme, 'winter');
  assert.equal(out.tasks[0].t, 'A');
});
