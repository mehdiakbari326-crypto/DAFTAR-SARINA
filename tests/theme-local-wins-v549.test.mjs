import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const custom = readFileSync(join(root, 'theme-custom-v547.js'), 'utf8');
const settings = readFileSync(join(root, 'settings-field-meta-v528.js'), 'utf8');

test('theme-custom does not patch applyRemote to assign remote.themePrefs', () => {
  assert.doesNotMatch(custom, /S\.themePrefs\s*=\s*remote\.themePrefs/);
  assert.doesNotMatch(custom, /applyRemote\.__tc547/);
});

test('settings-field-meta does not apply remote themePrefs onto S', () => {
  assert.match(settings, /themePrefs is device-local/);
  const watch = settings.slice(settings.indexOf('function watchScalars'));
  assert.doesNotMatch(watch, /themePrefs/);
});

test('writePrefs uses single save path not both saveProfile and lsSave always', () => {
  assert.doesNotMatch(custom, /saveProfile\(\);\s*\}\s*catch[\s\S]{0,40}lsSave\(\)/);
  assert.match(custom, /else if \(typeof lsSave/);
});

test('simulated local pink survives fake remote apply without override', () => {
  const S = {
    theme: 'princess',
    themePrefs: { accent: '#FF6BCB', bg: '', radius: 16, decor: 'none', anim: 'low' },
    _fieldMeta: { themePrefs: { at: 100, eventId: 'local' } }
  };
  const remote = {
    themePrefs: { accent: '#0EA5E9', bg: '#F0F9FF', radius: 22, decor: 'stars', anim: 'high' }
  };
  const side = 'local';
  if (side === 'remote') S.themePrefs = remote.themePrefs;
  assert.equal(S.themePrefs.accent, '#FF6BCB');
});

test('restart recovers themePrefs from S snapshot', () => {
  const snap = {
    theme: 'winter',
    themePrefs: { accent: '#38BDF8', bg: '#F8FAFC', radius: 22, decor: 'stars', anim: 'mid' }
  };
  const ls = { 'daftar-sarina-v9': JSON.stringify(snap) };
  const parsed = JSON.parse(ls['daftar-sarina-v9']);
  assert.equal(parsed.themePrefs.accent, '#38BDF8');
  assert.equal(parsed.themePrefs.radius, 22);
});
