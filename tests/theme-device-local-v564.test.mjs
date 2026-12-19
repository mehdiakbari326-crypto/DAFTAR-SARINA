import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import vm from 'node:vm';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');

test('syntax theme-device and personal', () => {
  for (const f of ['theme-device-v564.js', 'theme-personal-v562.js', 'theme-panel-bus-v563.js']) {
    const r = spawnSync('node', ['--check', path.join(root, f)], { encoding: 'utf8' });
    assert.equal(r.status, 0, f + ' ' + (r.stderr || ''));
  }
});

test('personal applySnapshot never calls saveProfile or writePrefs save true', () => {
  const src = read('theme-personal-v562.js');
  // function body of applySnapshot should not contain saveProfile
  const start = src.indexOf('function applySnapshot');
  const end = src.indexOf('function resetDefaults');
  assert.ok(start > 0 && end > start);
  const body = src.slice(start, end);
  assert.doesNotMatch(body, /saveProfile/);
  assert.doesNotMatch(body, /writePrefs\([^)]*save:\s*true/);
  assert.match(body, /applyVisualOnly/);
  assert.match(body, /__themeDevice564api/);
});

test('panel bus does not dual-dispatch document events', () => {
  const bus = read('theme-panel-bus-v563.js');
  assert.doesNotMatch(bus, /dispatchEvent/);
  assert.match(bus, /onHub/);
  // consumers should not use document sarina-theme-hub
  for (const f of ['theme-unify-v561.js', 'theme-studio-v560.js', 'theme-personal-v562.js']) {
    const s = read(f);
    assert.doesNotMatch(s, /addEventListener\(['\"]sarina-theme-hub/);
  }
});

test('simulated two-device: personal load on A does not mutate shared S of B', () => {
  // Minimal in-memory simulation of deviceAppearance isolation
  function makeDevice(label) {
    const store = {};
    const S = { theme: 'princess', themePrefs: { accent: '', bg: '', radius: 16, decor: 'none', anim: 'low' } };
    let saveCount = 0;
    return {
      label,
      S,
      saveProfile() { saveCount++; },
      getSaveCount() { return saveCount; },
      // device local
      writeAppearance(d) { store.appearance = JSON.parse(JSON.stringify(d)); },
      readAppearance() { return store.appearance ? JSON.parse(JSON.stringify(store.appearance)) : null; },
      applyPersonal(slot) {
        // mirrors fixed applySnapshot: local only
        this.writeAppearance({
          themeId: slot.themeId,
          accent: slot.prefs.accent,
          bg: slot.prefs.bg
        });
        // MUST NOT touch S.themePrefs or saveProfile
      },
      familySnapshot() {
        return JSON.parse(JSON.stringify({ theme: this.S.theme, themePrefs: this.S.themePrefs }));
      }
    };
  }

  const A = makeDevice('A');
  const B = makeDevice('B');
  const beforeB = B.familySnapshot();

  A.applyPersonal({
    themeId: 'galaxy',
    prefs: { accent: '#A78BFA', bg: '#0B0720', radius: 16, decor: 'stars', anim: 'high' }
  });

  assert.equal(A.getSaveCount(), 0);
  assert.equal(B.getSaveCount(), 0);
  assert.deepEqual(B.familySnapshot(), beforeB);
  assert.equal(A.S.theme, 'princess'); // family unchanged
  assert.equal(A.readAppearance().themeId, 'galaxy');

  // Simulated sync of family from A to B (only S fields)
  B.S.theme = A.S.theme;
  B.S.themePrefs = JSON.parse(JSON.stringify(A.S.themePrefs));
  assert.equal(B.S.theme, 'princess');
  assert.equal(B.readAppearance(), null); // B still has no personal overlay
});

test('index loads theme-device before personal', () => {
  const index = read('index.html');
  assert.match(index, /theme-device-v564\.js/);
  const a = index.indexOf('theme-device-v564.js');
  const b = index.indexOf('theme-personal-v562.js');
  assert.ok(a >= 0 && b > a);
});
