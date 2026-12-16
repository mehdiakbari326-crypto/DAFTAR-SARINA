import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = readFileSync(join(root, 'sync-patch-v84.js'), 'utf8');

test('sharedPayload includes tomanPerStar theme mascot', () => {
  assert.match(src, /tomanPerStar:S\.tomanPerStar/);
  assert.match(src, /theme:S\.theme/);
  assert.match(src, /mascot:S\.mascot/);
});

test('hardPush explicitly re-applies settings fields onto payload', () => {
  assert.match(src, /payload\.tomanPerStar=S\.tomanPerStar/);
  assert.match(src, /payload\.theme=\(S\.theme!=null\)\?S\.theme:''/);
  assert.match(src, /payload\.mascot=\(S\.mascot!=null\)\?S\.mascot:''/);
});

test('hardPush assigns theme/mascot even when empty string', () => {
  assert.match(src, /payload\.theme=\(S\.theme!=null\)\?S\.theme:''/);
  assert.match(src, /payload\.mascot=\(S\.mascot!=null\)\?S\.mascot:''/);
});
