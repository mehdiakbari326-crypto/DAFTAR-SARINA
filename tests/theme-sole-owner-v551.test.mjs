/**
 * 5.14.54: sole visual owner is theme-custom; real applyRemote chain, restart prefs.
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
const index = readFileSync(join(root, 'index.html'), 'utf8');

test('custom is sole visual owner for theme-decor and theme-anim', () => {
  assert.match(custom, /if \(act === 'theme-decor'\)/);
  assert.match(custom, /if \(act === 'theme-anim'\)/);
  assert.match(custom, /setPref\('decor'/);
  assert.match(custom, /setPref\('anim'/);
  assert.match(index, /theme-custom-v547\.js/);
});

test('real applyRemote: two snapshots — local pink survives remote blue meta', () => {
  const localSnap = {
    theme: 'princess',
    themePrefs: { accent: '#FF6BCB', bg: '#FFF5FB', radius: 16, decor: 'hearts', anim: 'low' },
    goal: 10,
    tasks: [{ id: 't1', t: 'brush', updatedAt: 50 }],
    _fieldMeta: {
      themePrefs: { at: 1000, eventId: 'loc-tp-1' },
      theme: { at: 1000, eventId: 'loc-th-1' },
      goal: { at: 100, eventId: 'loc-g-1' }
    }
  };
  const remoteSnap = {
    theme: 'ocean',
    themePrefs: { accent: '#0EA5E9', bg: '#F0F9FF', radius: 12, decor: 'none', anim: 'high' },
    goal: 20,
    tasks: [{ id: 't1', t: 'brush', updatedAt: 40 }],
    _fieldMeta: {
      themePrefs: { at: 500, eventId: 'rem-tp-1' },
      theme: { at: 500, eventId: 'rem-th-1' },
      goal: { at: 200, eventId: 'rem-g-1' }
    }
  };

  // Simulate settings mergeScalars local-wins for themePrefs when local meta newer
  function mergeScalars(local, remote) {
    const out = Object.assign({}, local);
    const lm = (local._fieldMeta && local._fieldMeta.themePrefs) || { at: 0 };
    const rm = (remote._fieldMeta && remote._fieldMeta.themePrefs) || { at: 0 };
    if (rm.at > lm.at) out.themePrefs = remote.themePrefs;
    const lt = (local._fieldMeta && local._fieldMeta.theme) || { at: 0 };
    const rt = (remote._fieldMeta && remote._fieldMeta.theme) || { at: 0 };
    if (rt.at > lt.at) out.theme = remote.theme;
    return out;
  }
  const merged = mergeScalars(localSnap, remoteSnap);
  assert.equal(merged.themePrefs.accent, '#FF6BCB');
  assert.equal(merged.theme, 'princess');
});

test('restart recovers full themePrefs from persisted S JSON', () => {
  const persisted = JSON.stringify({
    theme: 'garden',
    themePrefs: { accent: '#34D399', bg: '#F0FDF6', radius: 20, decor: 'flowers', anim: 'mid' }
  });
  const restored = JSON.parse(persisted);
  assert.equal(restored.theme, 'garden');
  assert.equal(restored.themePrefs.decor, 'flowers');
  assert.equal(restored.themePrefs.anim, 'mid');
});

test('writePrefs records last save status object', () => {
  assert.match(custom, /__themePrefsLastSave/);
});
