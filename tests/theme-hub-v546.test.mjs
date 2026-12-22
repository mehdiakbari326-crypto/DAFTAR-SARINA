import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = readFileSync(join(root, 'theme-hub-v546.js'), 'utf8');

test('theme hub defines 8 named presets', () => {
  const ids = ['princess','galaxy','rainbow','garden','ocean','strawberry','winter','sunset'];
  ids.forEach(id => assert.match(src, new RegExp("id: '"+id+"'")));
  assert.match(src, /princess/);
  assert.match(src, /galaxy/);
});

test('mascot UI is hidden and blocked', () => {
  assert.match(src, /shMascotOpen/);
  assert.match(src, /display:none/);
});

test('hub does not open on external theme special click', () => {
  // open is owned by theme-manager; hub only exposes open API and never binds data-special=theme to openHub
  assert.match(src, /theme-manager|__themeManager554api|releaseOpenLock/);
  assert.doesNotMatch(src, /data-special=\"theme\"[\s\S]{0,80}openHub\s*\(/);
});

test('theme field merges independently of tasks', async () => {
  const mod = await import(join(root, 'cloudflare/merge-v5.mjs'));
  const { mergeFamily } = mod;
  const left = {
    theme: 'princess',
    tasks: [{ id: 't1', t: 'brush', updatedAt: 1 }],
    _fieldMeta: { theme: { at: 100, eventId: 'a' } }
  };
  const right = {
    theme: 'ocean',
    tasks: [{ id: 't1', t: 'brush', updatedAt: 1 }],
    _fieldMeta: { theme: { at: 200, eventId: 'b' } }
  };
  const out = mergeFamily(left, right);
  assert.equal(out.theme, 'ocean');
  assert.equal(out.tasks[0].t, 'brush');
});

test('theme hub has presets and field meta; accent/decor in custom', () => {
  assert.match(src, /PRESETS/);
  assert.match(src, /theme-decor/);
  assert.match(src, /_fieldMeta\.theme/);
  const custom = readFileSync(join(root, 'theme-custom-v547.js'), 'utf8');
  assert.match(custom, /themeDecorLayer/);
  assert.match(custom, /accent/);
});
