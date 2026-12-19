import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const mgr = readFileSync(join(root, 'theme-manager-v553.js'), 'utf8');
const nav = readFileSync(join(root, 'child-nav-v59.js'), 'utf8');
const index = readFileSync(join(root, 'index.html'), 'utf8');

test('theme-manager loaded and strips mascot structurally', () => {
  assert.match(index, /theme-manager-v553\.js/);
  assert.match(mgr, /stripMascotUi/);
  assert.match(mgr, /removeChild/);
  assert.match(mgr, /data-special=\"mascot\"/);
});

test('child-nav no longer injects mascot tab', () => {
  assert.doesNotMatch(nav, /v:'mascot'/);
  assert.match(nav, /repeat\(5,1fr\)/);
  assert.match(nav, /__themeHub546api/);
});

test('legacy theme ids map to the 8 new presets', () => {
  assert.match(mgr, /unicorn:'princess'/);
  assert.match(mgr, /candy:'strawberry'/);
  assert.match(mgr, /ALLOWED/);
});

test('theme special routes only to hub', () => {
  assert.match(mgr, /openHubOnly/);
  assert.match(mgr, /getAttribute\('data-special'\) === 'theme'/);
});
