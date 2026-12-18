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

test('object vs string same key prefers object', () => {
  const ctx = load();
  const eng = ctx.window.SarinaV5Merge;
  const left = [{ id: 'b1', t: 'kind', pts: 3, at: 100 }];
  const right = ['b1'];
  const out = eng.mergeArray(left, right, {}, 'posBehaviors');
  const hit = out.find(x => (typeof x === 'object' && x.id === 'b1') || x === 'b1');
  assert.equal(typeof hit, 'object');
  assert.equal(hit.pts, 3);
});

test('object conflict prefers higher at', () => {
  const ctx = load();
  const eng = ctx.window.SarinaV5Merge;
  const left = [{ id: 'b1', t: 'A', pts: 1, at: 5000 }];
  const right = [{ id: 'b1', t: 'A', pts: 9, at: 1000 }];
  const out = eng.mergeArray(left, right, {}, 'posBehaviors');
  assert.equal(out.length, 1);
  assert.equal(out[0].pts, 1, 'left object with higher at wins');
});

test('tombstone still blocks both object and string forms', () => {
  const ctx = load();
  const eng = ctx.window.SarinaV5Merge;
  const tombs = { posBehaviors: { b1: { at: 1, _deleted: true } } };
  const out = eng.mergeArray(
    [{ id: 'b1', t: 'X' }],
    ['b1', 'b2'],
    tombs,
    'posBehaviors'
  );
  function itemKeyish(x){
    if(typeof x==='string') return x;
    if(x && x.id!=null) return String(x.id);
    return '';
  }
  assert.equal(out.some(x => itemKeyish(x) === 'b1'), false);
  assert.equal(out.some(x => itemKeyish(x) === 'b2'), true);
});
