import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const hub = readFileSync(join(root, 'theme-hub-v546.js'), 'utf8');
const stable = readFileSync(join(root, 'theme-stable-v514.js'), 'utf8');
const mgr = readFileSync(join(root, 'theme-manager-v554.js'), 'utf8');
const nav = readFileSync(join(root, 'child-nav-v59.js'), 'utf8');

test('theme-hub no longer opens on data-special=theme', () => {
  assert.match(hub, /External theme open owned solely by theme-manager/);
  assert.doesNotMatch(hub, /data-special'\) === 'theme'\) \{\s*e\.preventDefault\(\); e\.stopPropagation\(\); openHub\(\)/);
});

test('theme-stable is inert and not sole owner', () => {
  assert.match(stable, /inert/);
  assert.match(stable, /__themeOwner514 = false/);
  assert.doesNotMatch(stable, /rebuildThemeGrid/);
  assert.doesNotMatch(stable, /setInterval/);
  assert.doesNotMatch(stable, /unicorn/);
});

test('only manager defines openHubOnce lock', () => {
  assert.match(mgr, /openHubOnce/);
  assert.match(mgr, /__themeHubOpenLock/);
  assert.doesNotMatch(hub, /__themeHubOpenLock/);
});

test('child-nav does not open hub', () => {
  assert.match(nav, /owned solely by theme-manager/);
  const i = nav.indexOf("kind==='theme'");
  assert.ok(i >= 0);
  assert.doesNotMatch(nav.slice(i, i + 180), /openHub|__themeHub546api/);
});
