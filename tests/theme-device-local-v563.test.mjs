import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');

const custom = read('theme-custom-v547.js');
const unify = read('theme-unify-v561.js');
const personal = read('theme-personal-v562.js');
const studio = read('theme-studio-v560.js');
const bus = read('theme-panel-bus-v563.js');
const index = read('index.html');

test('syntax of theme modules', () => {
  for (const f of ['theme-custom-v547.js','theme-unify-v561.js','theme-personal-v562.js','theme-studio-v560.js','theme-panel-bus-v563.js']) {
    const r = spawnSync('node', ['--check', path.join(root, f)], { encoding: 'utf8' });
    assert.equal(r.status, 0, f + ' ' + (r.stderr || r.stdout));
  }
});

test('device-local card/fx/slots never written into S.themePrefs', () => {
  assert.match(unify, /sarina-device-card-opacity/);
  assert.match(unify, /delete S\.themePrefs\.cardOpacity/);
  assert.doesNotMatch(unify, /S\.themePrefs\.cardOpacity\s*=/);
  assert.match(personal, /sarina-device-fx/);
  assert.match(personal, /sarina-device-personal-slots/);
  assert.doesNotMatch(personal, /S\.themePrefs\.fx\s*=/);
  assert.doesNotMatch(personal, /S\.themePersonalSlots\s*=/);
  assert.match(custom, /DENY/);
  assert.match(custom, /delete next\.fx/);
});

test('no permanent setInterval in studio/unify/personal', () => {
  assert.equal((studio.match(/setInterval\s*\(/g) || []).length, 0);
  assert.equal((unify.match(/setInterval\s*\(/g) || []).length, 0);
  assert.equal((personal.match(/setInterval\s*\(/g) || []).length, 0);
  assert.match(bus, /onHub/);
  assert.match(studio, /__themePanelBus563api/);
  assert.match(unify, /__themePanelBus563api/);
  assert.match(personal, /__themePanelBus563api/);
});

test('reset restores default themeId princess via deviceAppearance only', () => {
  assert.match(personal, /DEFAULT_THEME\s*=\s*'princess'/);
  assert.match(personal, /resetDefaults/);
  // reset must go through deviceAppearance — never family saveProfile / writePrefs save
  assert.match(personal, /__themeDevice564api/);
  assert.match(personal, /applyVisualOnly/);
  // ignore comments; only fail on real call sites
  const code = personal.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  assert.doesNotMatch(code, /writePrefs\s*\([^)]*save\s*:\s*true/);
  assert.doesNotMatch(code, /\bsaveProfile\s*\(/);
});

test('index loads panel-bus after manager and before studio consumers', () => {
  assert.match(index, /theme-panel-bus-v563\.js/);
  const a = index.indexOf('theme-manager-v554.js');
  const b = index.indexOf('theme-panel-bus-v563.js');
  const c = index.indexOf('theme-studio-v560.js');
  const d = index.indexOf('theme-unify-v561.js');
  const e = index.indexOf('theme-personal-v562.js');
  assert.ok(a >= 0 && b > a && c > b && d > c && e > d);
});
