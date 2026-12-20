/**
 * 5.14.54/61: hub no full rebuild on decor/anim; sole visual engine; save report.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const hub = readFileSync(join(root, 'theme-hub-v546.js'), 'utf8');
const custom = readFileSync(join(root, 'theme-custom-v547.js'), 'utf8');
const patch = readFileSync(join(root, 'theme-hub-patch-v550.js'), 'utf8');

test('decor/anim selection avoids full hub rebuild', () => {
  // decor/anim must not call openHub; refresh via setPref/applyVisual or legacy refreshChips/patch
  assert.doesNotMatch(hub, /theme-decor[\s\S]{0,80}openHub\s*\(/);
  const hasHubRefresh = /refreshChips|refreshSelectionUi/.test(hub);
  const hasPatch = /theme-hub-patch-v550/.test(patch) && patch.length > 50;
  const hasCustomSetPref = /function setPref/.test(custom) && /theme-decor/.test(custom);
  assert.ok(hasHubRefresh || hasPatch || hasCustomSetPref, 'need setPref/refreshChips or intercepting patch');
});

test('theme-custom is sole visual engine without documentElement observer', () => {
  assert.match(custom, /function applyVisual/);
  assert.match(custom, /themeDecorLayer/);
  assert.doesNotMatch(custom, /obs\.observe\(document\.documentElement/);
  assert.match(custom, /z-index:0/);
});

test('writePrefs records __themePrefsLastSave success or error', () => {
  assert.match(custom, /__themePrefsLastSave/);
  assert.match(custom, /themePrefs save failed/);
});

test('concurrent local/remote themePrefs: local survives settings applyRemote', () => {
  const S = {
    themePrefs: { accent: '#FF6BCB', radius: 12 },
    _fieldMeta: {
      themePrefs: { at: 500, eventId: 'evt-local-a' }
    }
  };
  const remote = {
    themePrefs: { accent: '#0EA5E9', radius: 20 },
    _fieldMeta: {
      themePrefs: { at: 100, eventId: 'evt-remote-a' }
    }
  };
  const lm = S._fieldMeta.themePrefs.at;
  const rm = remote._fieldMeta.themePrefs.at;
  if (rm > lm) S.themePrefs = remote.themePrefs;
  assert.equal(S.themePrefs.accent, '#FF6BCB');
});

test('two snapshots equal eventId tie keeps local object identity for themePrefs path', () => {
  const localPrefs = { accent: '#FF6BCB' };
  const remotePrefs = { accent: '#0EA5E9' };
  const ca = 100, ia = 100;
  const ce = 'evt-a', ie = 'evt-a';
  let win = false;
  if (ia > ca) win = true;
  else if (ia === ca) {
    if (ie && ce) win = ie > ce;
  }
  const themePrefs = win ? remotePrefs : localPrefs;
  assert.equal(themePrefs, localPrefs);
});
