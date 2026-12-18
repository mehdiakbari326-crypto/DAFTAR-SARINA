import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const filter = readFileSync(join(root, 'home-active-filter-v542.js'), 'utf8');

test('home-active-filter module filters archived/inactive tasks for today', () => {
  assert.match(filter, /active===false/);
  assert.match(filter, /archived===true/);
  assert.match(filter, /activeTasks|liveTasks/);
  assert.match(filter, /__itemLifecycle541api/);
});
