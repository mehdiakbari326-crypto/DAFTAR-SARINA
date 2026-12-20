import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const src = fs.readFileSync(path.join(root, 'theme-personal-v562.js'), 'utf8');
const index = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

test('theme-personal-v562 syntax ok', () => {
  const r = spawnSync('node', ['--check', path.join(root, 'theme-personal-v562.js')], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr || r.stdout);
});

test('theme-personal supports named slots save load delete', () => {
  assert.match(src, /p562-save/);
  assert.match(src, /p562-load/);
  assert.match(src, /p562-del/);
  // slots are device-local (legacy S.themePersonalSlots is deleted, not written)
  assert.match(src, /sarina-device-personal-slots/);
  assert.match(src, /MAX_SLOTS\s*=\s*4/);
});

test('theme-personal supports reset to defaults', () => {
  assert.match(src, /p562-reset/);
  assert.match(src, /resetDefaults/);
  assert.match(src, /accent:\s*''/);
});

test('theme-personal supports global fx intensity', () => {
  assert.match(src, /p562-fx/);
  assert.match(src, /data-fx/);
  assert.match(src, /sarina-device-fx/);
  assert.match(src, /id:\s*'off'/);
  assert.match(src, /id:\s*'high'/);
});

test('theme-personal does not own openHub', () => {
  assert.doesNotMatch(src, /openHub\s*\(/);
  assert.doesNotMatch(src, /__themeHubOpenCount\s*\+/);
});

test('index loads theme-personal after theme-unify', () => {
  assert.match(index, /theme-personal-v562\.js/);
  const a = index.indexOf('theme-unify-v561.js');
  const b = index.indexOf('theme-personal-v562.js');
  assert.ok(a >= 0 && b > a);
});
