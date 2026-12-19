import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import { mergeFamily } from '../cloudflare/merge-v5.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const custom = readFileSync(join(root, 'theme-custom-v547.js'), 'utf8');
const index = readFileSync(join(root, 'index.html'), 'utf8');

test('themePrefs merges by fieldMeta and keeps tasks', () => {
  const out = mergeFamily(
    {
      theme: 'princess',
      themePrefs: { accent: '#FF6BCB', bg: '', radius: 12, decor: 'none', anim: 'low' },
      tasks: [{ id: 't1', t: 'brush', updatedAt: 1 }],
      _fieldMeta: { themePrefs: { at: 10, eventId: 'a' }, theme: { at: 10, eventId: 'a' } }
    },
    {
      theme: 'winter',
      themePrefs: { accent: '#38BDF8', bg: '#F8FAFC', radius: 22, decor: 'stars', anim: 'mid' },
      tasks: [{ id: 't1', t: 'brush', updatedAt: 1 }],
      _fieldMeta: { themePrefs: { at: 20, eventId: 'b' }, theme: { at: 20, eventId: 'b' } }
    }
  );
  assert.equal(out.theme, 'winter');
  assert.equal(out.themePrefs.accent, '#38BDF8');
  assert.equal(out.themePrefs.radius, 22);
  assert.equal(out.tasks[0].t, 'brush');
});

test('custom module writes S.themePrefs and unified meta before save', () => {
  assert.match(custom, /S\.themePrefs/);
  assert.match(custom, /_fieldMeta\.themePrefs/);
  assert.match(custom, /writePrefs/);
  assert.doesNotMatch(custom, /setInterval\([^,]+,\s*4000\)/);
});

test('mascot scripts not loaded from index', () => {
  assert.doesNotMatch(index, /mascot-kawaii-v60\.js/);
  assert.doesNotMatch(index, /mascot-theme-stable-v62\.js/);
  assert.match(index, /theme-custom-v547\.js/);
});

test('CSS override targets html and body data-theme together', () => {
  assert.match(custom, /html\[data-theme\]/);
  assert.match(custom, /!important/);
});
