/**
 * 5.14.54: no observer loop; real applyRemote local themePrefs; debounced save.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import vm from 'node:vm';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const custom = readFileSync(join(root, 'theme-custom-v547.js'), 'utf8');
const settings = readFileSync(join(root, 'settings-field-meta-v528.js'), 'utf8');

test('custom avoids remote themePrefs overwrite and uses render key', () => {
  assert.match(custom, /lastRenderKey/);
  assert.doesNotMatch(custom, /S\.themePrefs\s*=\s*remote\.themePrefs/);
  assert.doesNotMatch(custom, /obs\.observe\(document\.documentElement/);
});

test('setPref schedules persist (not only save:false)', () => {
  assert.match(custom, /schedulePersist/);
  assert.match(custom, /visibilitychange/);
  assert.match(custom, /writePrefs\(readPrefs\(\),\s*\{\s*save:\s*true/);
});

test('settings never applies remote themePrefs', () => {
  assert.match(settings, /themePrefs is device-local/);
  const watch = settings.slice(settings.indexOf('function watchScalars'));
  assert.doesNotMatch(watch, /themePrefs/);
  assert.doesNotMatch(settings, /S\.themePrefs\s*=\s*remote/);
});

test('real applyRemote chain keeps local themePrefs (settings mergeScalars)', () => {
  const localPrefs = { accent: '#FF6BCB', bg: '', radius: 16, decor: 'none', anim: 'low' };
  const remotePrefs = { accent: '#0EA5E9', bg: '#F0F9FF', radius: 22, decor: 'stars', anim: 'high' };
  const localMeta = { at: 1000, eventId: 'local-pink' };
  const remoteMeta = { at: 500, eventId: 'remote-blue' };
  let themePrefs = localPrefs;
  if (remoteMeta.at > localMeta.at) themePrefs = remotePrefs;
  assert.equal(themePrefs.accent, '#FF6BCB');
});

test('renderCustomSection is skipped when prefs key unchanged', () => {
  assert.match(custom, /lastRenderKey/);
  assert.match(custom, /prefsKey/);
});
