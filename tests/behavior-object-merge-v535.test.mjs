import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import vm from 'node:vm';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = readFileSync(join(root, 'behavior-delete-v533.js'), 'utf8');

function load(){
  const ctx = {
    window: {},
    document: { addEventListener: () => {} },
    console: { log: () => {} },
    setTimeout: () => 0,
    setInterval: () => 0,
    S: { posBehaviors: [], negBehaviors: [], _v5Tombstones: {} }
  };
  ctx.window = ctx;
  ctx.window.SarinaV5Merge = { mergeArray: function(l,r){ return (r||l||[]); } };
  vm.createContext(ctx);
  vm.runInContext(src, ctx);
  return ctx;
}

test('object behaviors keep structure after merge', () => {
  const ctx = load();
  const eng = ctx.window.SarinaV5Merge;
  const left = [{ id: 'b1', t: '\u0645\u0647\u0631\u0628\u0627\u0646\u06cc', pts: 2 }];
  const right = [{ id: 'b1', t: '\u0645\u0647\u0631\u0628\u0627\u0646\u06cc', pts: 2 }, { id: 'b2', title: '\u06af\u0648\u0634 \u062f\u0627\u062f\u0646', pts: 1 }];
  const out = eng.mergeArray(left, right, {}, 'posBehaviors');
  assert.equal(out.length, 2);
  const o1 = out.find(x => typeof x === 'object' && x.id === 'b1');
  assert.ok(o1, 'object with id b1 must remain object');
  assert.equal(o1.pts, 2);
  assert.equal(typeof o1, 'object');
});

test('string behaviors still merge as strings', () => {
  const ctx = load();
  const eng = ctx.window.SarinaV5Merge;
  const out = eng.mergeArray(['A','B'], ['B','C'], {}, 'posBehaviors');
  assert.deepEqual([...out].sort(), ['A','B','C']);
  out.forEach(function(x){ assert.equal(typeof x, 'string'); });
});

test('two-device delete then re-add uses revive tomb', () => {
  const ctx = load();
  const api = ctx.window.__behaviorDelete533api;
  const eng = ctx.window.SarinaV5Merge;
  const tombs = { posBehaviors: {} };
  ctx.S._v5Tombstones = tombs;
  api.markDeleted('posBehaviors', '\u0645\u0647\u0631\u0628\u0627\u0646');
  tombs.posBehaviors = ctx.S._v5Tombstones.posBehaviors;
  let merged = eng.mergeArray(['\u0645\u0647\u0631\u0628\u0627\u0646','\u0635\u0628\u0648\u0631'], ['\u0645\u0647\u0631\u0628\u0627\u0646','\u0635\u0628\u0648\u0631'], tombs, 'posBehaviors');
  assert.equal(merged.includes('\u0645\u0647\u0631\u0628\u0627\u0646'), false);
  api.markRevived('posBehaviors', '\u0645\u0647\u0631\u0628\u0627\u0646');
  tombs.posBehaviors = ctx.S._v5Tombstones.posBehaviors;
  merged = eng.mergeArray(['\u0635\u0628\u0648\u0631'], ['\u0635\u0628\u0648\u0631','\u0645\u0647\u0631\u0628\u0627\u0646'], tombs, 'posBehaviors');
  assert.equal(merged.includes('\u0645\u0647\u0631\u0628\u0627\u0646'), true);
});
