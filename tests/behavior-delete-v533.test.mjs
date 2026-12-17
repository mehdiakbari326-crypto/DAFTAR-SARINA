import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import vm from 'node:vm';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = readFileSync(join(root, 'behavior-delete-v533.js'), 'utf8');

test('behavior delete module records string tombstones', () => {
  assert.match(src, /posBehaviors/);
  assert.match(src, /_v5Tombstones/);
  assert.match(src, /mergeStringArray/);
});

test('mergeStringArray drops tombstoned behavior strings', () => {
  const ctx = {
    window: {},
    document: { addEventListener: () => {} },
    console: { log: () => {} },
    setTimeout: () => 0,
    setInterval: () => 0,
    S: {
      posBehaviors: ['A','B','C'],
      negBehaviors: ['X'],
      _v5Tombstones: { posBehaviors: { B: { updatedAt: Date.now(), _deleted: true } } }
    }
  };
  ctx.window = ctx;
  ctx.window.SarinaV5Merge = {
    mergeArray: function(l,r){ return (r||l||[]); }
  };
  vm.createContext(ctx);
  vm.runInContext(src, ctx);
  const eng = ctx.window.SarinaV5Merge;
  const out = eng.mergeArray(['A','B','C','D'], ['A','C'], ctx.S._v5Tombstones, 'posBehaviors');
  assert.equal(out.join('|'), 'A|C|D');
  assert.equal(out.includes('B'), false);
});
