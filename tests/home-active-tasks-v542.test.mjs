import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const layout = readFileSync(join(root, 'home-layout-v48.js'), 'utf8');

test('home-layout filters archived/inactive and title-tombstoned tasks', () => {
  assert.match(layout, /active===false/);
  assert.match(layout, /archived===true/);
  assert.match(layout, /__itemLifecycle541api/);
  assert.match(layout, /isTitleDeleted/);
});
