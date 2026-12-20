import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const src = fs.readFileSync(path.join(root, 'theme-studio-v560.js'), 'utf8');
const index = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

const EIGHT = ['princess', 'galaxy', 'rainbow', 'garden', 'ocean', 'strawberry', 'winter', 'sunset'];

test('theme-studio-v560 defines all eight professional theme ids', () => {
  for (const id of EIGHT) {
    // allow id:'x' or id: 'x'
    assert.match(src, new RegExp("id:\\s*'" + id + "'"));
  }
});

test('theme-studio-v560 injects full visual identity CSS vars', () => {
  assert.match(src, /--hero:/);
  assert.match(src, /--card-bg:/);
  assert.match(src, /--accent-deep:/);
  assert.match(src, /buildIdentityCss/);
  assert.match(src, /theme-studio-v560-css/);
});

test('theme-studio-v560 enhances hub sections without owning open', () => {
  assert.match(src, /enhanceHubSections/);
  assert.match(src, /studio-hero/);
  // source stores Persian as unicode escapes
  assert.match(src, /\\u06af\\u0627\\u0644\\u0631\\u06cc/);
  assert.match(src, /\\u0627\\u0633\\u062a\\u0648\\u062f\\u06cc\\u0648\\u06cc/);
  assert.doesNotMatch(src, /openHub\s*\(/);
  assert.doesNotMatch(src, /__themeHubOpenCount\s*=\s*\(/);
});

test('index.html loads theme-studio-v560 after theme-effects', () => {
  assert.match(index, /theme-studio-v560\.js/);
  const iEffects = index.indexOf('theme-effects-v558.js');
  const iStudio = index.indexOf('theme-studio-v560.js');
  assert.ok(iEffects >= 0 && iStudio > iEffects);
});

test('theme-studio does not rewrite themePrefs metadata on boot', () => {
  assert.doesNotMatch(src, /_fieldMeta\.themePrefs/);
  assert.doesNotMatch(src, /saveProfile\s*\(/);
});
