import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const src = fs.readFileSync(path.join(root, 'theme-unify-v561.js'), 'utf8');
const index = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

test('theme-unify-v561 syntax ok', () => {
  const r = spawnSync('node', ['--check', path.join(root, 'theme-unify-v561.js')], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr || r.stdout);
});

test('theme-unify defines card opacity and shadow controls', () => {
  assert.match(src, /c561-opacity/);
  assert.match(src, /c561-shadow/);
  assert.match(src, /cardOpacity/);
  assert.match(src, /cardShadow/);
  assert.match(src, /data-card561/);
});

test('theme-unify applies global surface selectors', () => {
  assert.match(src, /health-card/);
  assert.match(src, /reward-card/);
  assert.match(src, /task-card/);
  assert.match(src, /score-card/);
});

test('theme-unify refreshes live preview without owning open', () => {
  assert.match(src, /refreshLivePreview/);
  assert.doesNotMatch(src, /openHub\s*\(/);
  assert.doesNotMatch(src, /__themeHubOpenCount\s*=\s*\(/);
});

test('index loads theme-unify after theme-studio', () => {
  assert.match(index, /theme-unify-v561\.js/);
  const a = index.indexOf('theme-studio-v560.js');
  const b = index.indexOf('theme-unify-v561.js');
  assert.ok(a >= 0 && b > a);
});
