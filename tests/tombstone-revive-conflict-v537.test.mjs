import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import vm from 'node:vm';
import { createRequire } from 'module';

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
const behSrc = readFileSync(join(root, 'behavior-delete-v533.js'), 'utf8');

function loadBeh(){
  const ctx = {
    window: {},
    document: { addEventListener: () => {} },
    console: { log: () => {} },
    setTimeout: () => 0,
    setInterval: () => 0,
    S: { posBehaviors: [], _v5Tombstones: {} }
  };
  ctx.window = ctx;
  ctx.window.SarinaV5Merge = mergeApi;
  vm.createContext(ctx);
  vm.runInContext(behSrc, ctx);
  return ctx;
}

test('tombstone wins over older object (time conflict)', () => {
  const ctx = loadBeh();
  const eng = ctx.window.SarinaV5Merge;
  const tombs = { posBehaviors: { b1: { at: 5000, updatedAt: 5000, _deleted: true, eventId: 'del-late' } } };
  const left = [{ id: 'b1', t: 'old', at: 1000, eventId: 'obj-old' }];
  const out = eng.mergeArray(left, left, tombs, 'posBehaviors');
  assert.equal(out.some(x => (x && x.id === 'b1') || x === 'b1'), false);
});

test('newer object after tomb is allowed (revive-by-newer-item)', () => {
  const ctx = loadBeh();
  const eng = ctx.window.SarinaV5Merge;
  const tombs = { posBehaviors: { b1: { at: 1000, _deleted: true, eventId: 'del' } } };
  const right = [{ id: 'b1', t: 'new', at: 9000, eventId: 'rev-item' }];
  const out = eng.mergeArray([], right, tombs, 'posBehaviors');
  assert.equal(out.length, 1);
  assert.equal(out[0].id, 'b1');
});

test('mergeTombstones prefers higher at then eventId', () => {
  const left = { posBehaviors: { x: { at: 10, eventId: 'a', _deleted: true } } };
  const right = { posBehaviors: { x: { at: 10, eventId: 'b', _deleted: false } } };
  const m = mergeApi.mergeTombstones(left, right);
  assert.equal(m.posBehaviors.x.eventId, 'b');
  assert.equal(m.posBehaviors.x._deleted, false);
});

test('object comparator uses eventId when at equal', () => {
  const ctx = loadBeh();
  const eng = ctx.window.SarinaV5Merge;
  const left = [{ id: 'z', t: 'Z', at: 50, eventId: 'aaa', pts: 1 }];
  const right = [{ id: 'z', t: 'Z', at: 50, eventId: 'zzz', pts: 9 }];
  const out = eng.mergeArray(left, right, {}, 'posBehaviors');
  assert.equal(out.length, 1);
  assert.equal(out[0].pts, 9, 'higher eventId wins on equal at');
});
