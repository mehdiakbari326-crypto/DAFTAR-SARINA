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
const lwSrc = readFileSync(join(root, 'local-wins-v534.js'), 'utf8');

function makeDevice(initial){
  const store = {};
  const S = JSON.parse(JSON.stringify(initial));
  const ctx = {
    window: {},
    document: { addEventListener: () => {} },
    console: { log: () => {} },
    setTimeout: (fn) => { try { if(typeof fn==='function') fn(); } catch(e){} return 0; },
    setInterval: () => 0,
    S,
    localStorage: {
      setItem(k,v){ store[k]=String(v); },
      getItem(k){ return store[k]||null; }
    }
  };
  ctx.window = ctx;
  ctx.window.SarinaV5Merge = mergeApi;
  ctx.window.__stableCore94api = {
    applyRemote: function(r){
      Object.keys(r||{}).forEach(function(k){
        if(k==='_fieldMeta') return;
        try { S[k]=JSON.parse(JSON.stringify(r[k])); } catch(e){ S[k]=r[k]; }
      });
      if(r && r._fieldMeta) S._fieldMeta = JSON.parse(JSON.stringify(r._fieldMeta));
      store['daftar-sarina-v9'] = JSON.stringify(S);
      return true;
    }
  };
  vm.createContext(ctx);
  vm.runInContext(behSrc, ctx);
  vm.runInContext(lwSrc, ctx);
  return { S, store, ctx };
}
function cloudPut(cloud, d){
  cloud.doc = JSON.parse(JSON.stringify({
    posBehaviors: d.S.posBehaviors,
    goal: d.S.goal,
    _fieldMeta: d.S._fieldMeta || {},
    _v5Tombstones: d.S._v5Tombstones || {},
    _updatedAt: Date.now()
  }));
}
function cloudPull(cloud, d){
  const remote = JSON.parse(JSON.stringify(cloud.doc));
  const tombs = mergeApi.mergeTombstones(d.S._v5Tombstones || {}, remote._v5Tombstones || {});
  d.S._v5Tombstones = tombs;
  remote.posBehaviors = d.ctx.window.SarinaV5Merge.mergeArray(
    d.S.posBehaviors || [], remote.posBehaviors || [], tombs, 'posBehaviors'
  );
  d.ctx.window.__stableCore94api.applyRemote(remote);
}

test('merge engine exposes compare with eventId', () => {
  assert.ok(mergeApi && typeof mergeApi.compare === 'function');
  const a = { updatedAt: 10, eventId: 'a' };
  const b = { updatedAt: 10, eventId: 'b' };
  assert.ok(mergeApi.compare(b, a) > 0);
});

test('3-device with real merge: delete propagates', () => {
  const cloud = {};
  const seed = {
    posBehaviors: ['A', 'B'], goal: 10,
    _fieldMeta: { goal: { at: 1, eventId: 's' } }, _v5Tombstones: {}
  };
  const p1 = makeDevice(seed);
  const p2 = makeDevice(seed);
  const child = makeDevice(seed);
  cloudPut(cloud, p1);
  p1.ctx.window.__behaviorDelete533api.markDeleted('posBehaviors', 'A');
  p1.S.posBehaviors = ['B'];
  cloudPut(cloud, p1);
  cloudPull(cloud, child);
  cloudPull(cloud, p2);
  assert.equal(child.S.posBehaviors.includes('A'), false);
  assert.equal(p2.S.posBehaviors.includes('A'), false);
  assert.equal(child.S.posBehaviors.includes('B'), true);
});

test('3-device with real merge: local-wins goal not lost on pull', () => {
  const cloud = {};
  const seed = {
    posBehaviors: ['X'], goal: 10,
    _fieldMeta: { goal: { at: 100, eventId: 'old' } }, _v5Tombstones: {}
  };
  const p2 = makeDevice(seed);
  p2.S.goal = 44;
  p2.S._fieldMeta = { goal: { at: 8000, eventId: 'p2' } };
  cloud.doc = {
    posBehaviors: ['X'], goal: 10,
    _fieldMeta: { goal: { at: 100, eventId: 'old' } }, _v5Tombstones: {}
  };
  cloudPull(cloud, p2);
  assert.equal(p2.S.goal, 44);
  assert.equal(JSON.parse(p2.store['daftar-sarina-v9']).goal, 44);
});
