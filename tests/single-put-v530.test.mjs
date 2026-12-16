import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = readFileSync(join(root, 'base-server-version-v529.js'), 'utf8');

test('v529 does not call _fetch before preparing PUT body', () => {
  const putBlock = src.slice(src.indexOf("method === 'PUT'"), src.indexOf('var p = _fetch'));
  assert.match(putBlock, /_baseServerVersion/);
  const firstFetch = src.indexOf('var p = _fetch');
  const putPrep = src.indexOf("method === 'PUT'");
  assert.ok(putPrep < firstFetch, 'PUT body prep must run before first _fetch');
  assert.doesNotMatch(src, /var p = _fetch[\s\S]*return _fetch/);
});

test('sync-patch hardPush sets _baseServerVersion', () => {
  const patch = readFileSync(join(root, 'sync-patch-v84.js'), 'utf8');
  assert.match(patch, /payload\._baseServerVersion=Number\(remote\._serverVersion\)/);
});
