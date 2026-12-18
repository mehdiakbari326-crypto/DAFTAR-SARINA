import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'module';
import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import vm from 'node:vm';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
let mergeApi;
try { mergeApi = require(join(root, 'sync-v5-merge.js')); }
catch(e) {
  const code = readFileSync(join(root, 'sync-v5-merge.js'), 'utf8');
  const sandbox = { module: { exports: {} }, exports: {} };
  vm.runInNewContext(code, sandbox);
  mergeApi = sandbox.module.exports;
}

test('mergeHealthItems prefers side with lastDate when timestamps equal', () => {
  const left = [{ id: 'h1', title: 'chips', lastDate: '', lastDateAt: 100, updatedAt: 100 }];
  const right = [{ id: 'h1', title: 'chips', lastDate: '2026-12-10', lastDateAt: 100, updatedAt: 90 }];
  const out = mergeApi.mergeHealthItems(left, right, {});
  assert.equal(out.length, 1);
  assert.equal(out[0].lastDate, '2026-12-10');
});

test('mergeHealthItems prefers higher lastDateAt', () => {
  const left = [{ id: 'h1', title: 'cake', lastDate: '2026-12-01', lastDateAt: 50, updatedAt: 50 }];
  const right = [{ id: 'h1', title: 'cake', lastDate: '2026-12-15', lastDateAt: 200, updatedAt: 200 }];
  const out = mergeApi.mergeHealthItems(left, right, {});
  assert.equal(out[0].lastDate, '2026-12-15');
  assert.equal(out[0].lastDateAt, 200);
});

test('empty lastDate does not wipe non-empty on equal at', () => {
  const left = [{ id: 'h2', title: 'fruit', lastDate: '2026-12-17', lastDateAt: 10, updatedAt: 10 }];
  const right = [{ id: 'h2', title: 'fruit', lastDate: '', lastDateAt: 10, updatedAt: 99 }];
  const out = mergeApi.mergeHealthItems(left, right, {});
  assert.equal(out[0].lastDate, '2026-12-17');
});
