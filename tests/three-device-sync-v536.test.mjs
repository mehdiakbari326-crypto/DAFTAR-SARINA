/**
 * Simulated 3-device sync: Parent1, Parent2, Child share one cloud blob.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import vm from 'node:vm';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const behSrc = readFileSync(join(root, 'behavior-delete-v533.js'), 'utf8');
const lwSrc = readFileSync(join(root, 'local-wins-v534.js'), 'utf8');

function makeDevice(name, initial){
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
  ctx.window.SarinaV5Merge = {
    mergeArray: function(l,r,t,c){ return (r||l||[]); }
  };
  ctx.window.__stableCore94api = {
    applyRemote: function(r){
      Object.keys(r||{}).forEach(function(k){
        if(k==='_fieldMeta') return;
        S[k]=JSON.parse(JSON.stringify(r[k]));
      });
      if(r && r._fieldMeta) S._fieldMeta = JSON.parse(JSON.stringify(r._fieldMeta));
      store['daftar-sarina-v9'] = JSON.stringify(S);
      return true;
    }
  };
  vm.createContext(ctx);
  vm.runInContext(behSrc, ctx);
  vm.runInContext(lwSrc, ctx);
  return { name, S, store, ctx };
}

function cloudPut(cloud, device){
  cloud.doc = JSON.parse(JSON.stringify({
    posBehaviors: device.S.posBehaviors,
    negBehaviors: device.S.negBehaviors,
    goal: device.S.goal,
    theme: device.S.theme,
    _fieldMeta: device.S._fieldMeta || {},
    _v5Tombstones: device.S._v5Tombstones || {}
  }));
}

function cloudPull(cloud, device){
  const remote = JSON.parse(JSON.stringify(cloud.doc));
  const eng = device.ctx.window.SarinaV5Merge;
  const tombs = remote._v5Tombstones || device.S._v5Tombstones || {};
  remote.posBehaviors = eng.mergeArray(
    device.S.posBehaviors || [],
    remote.posBehaviors || [],
    tombs,
    'posBehaviors'
  );
  device.S._v5Tombstones = device.S._v5Tombstones || {};
  Object.keys(tombs).forEach(function(col){
    device.S._v5Tombstones[col] = Object.assign({}, device.S._v5Tombstones[col]||{}, tombs[col]||{});
  });
  device.ctx.window.__stableCore94api.applyRemote(remote);
}

test('three-device: delete on Parent1 reaches Child and Parent2', () => {
  const cloud = { doc: null };
  const seed = {
    posBehaviors: ['kind', 'patient', 'tidy'],
    negBehaviors: [],
    goal: 15,
    theme: 'pink',
    _fieldMeta: { goal: { at: 100, eventId: 'seed' } },
    _v5Tombstones: {}
  };
  const p1 = makeDevice('parent1', seed);
  const p2 = makeDevice('parent2', seed);
  const child = makeDevice('child', seed);
  cloudPut(cloud, p1);
  const api1 = p1.ctx.window.__behaviorDelete533api;
  api1.markDeleted('posBehaviors', 'kind');
  p1.S.posBehaviors = p1.S.posBehaviors.filter(x => x !== 'kind');
  cloudPut(cloud, p1);
  cloudPull(cloud, child);
  cloudPull(cloud, p2);
  assert.equal(child.S.posBehaviors.includes('kind'), false, 'child dropped deleted');
  assert.equal(p2.S.posBehaviors.includes('kind'), false, 'parent2 dropped deleted');
  assert.equal(child.S.posBehaviors.includes('patient'), true);
});

test('three-device: revive on Parent1 restores item on others', () => {
  const cloud = { doc: null };
  const seed = {
    posBehaviors: ['A', 'B'],
    negBehaviors: [],
    goal: 15,
    theme: 'pink',
    _fieldMeta: {},
    _v5Tombstones: { posBehaviors: { A: { at: 1, _deleted: true } } }
  };
  const p1 = makeDevice('parent1', seed);
  const child = makeDevice('child', seed);
  p1.S.posBehaviors = ['B'];
  child.S.posBehaviors = ['B'];
  cloudPut(cloud, p1);
  const api1 = p1.ctx.window.__behaviorDelete533api;
  api1.markRevived('posBehaviors', 'A');
  p1.S.posBehaviors = ['B', 'A'];
  cloudPut(cloud, p1);
  cloudPull(cloud, child);
  assert.equal(child.S.posBehaviors.includes('A'), true, 'child sees revived A');
});

test('three-device: Parent2 local-wins goal survives Child cloud pull', () => {
  const cloud = { doc: null };
  const seed = {
    posBehaviors: ['X'],
    goal: 10,
    theme: 'a',
    _fieldMeta: { goal: { at: 100, eventId: 'old' } },
    _v5Tombstones: {}
  };
  const p2 = makeDevice('parent2', seed);
  p2.S.goal = 30;
  p2.S._fieldMeta = { goal: { at: 9000, eventId: 'p2-local' } };
  cloud.doc = {
    posBehaviors: ['X'],
    goal: 10,
    theme: 'a',
    _fieldMeta: { goal: { at: 100, eventId: 'old' } },
    _v5Tombstones: {}
  };
  cloudPull(cloud, p2);
  assert.equal(p2.S.goal, 30, 'local-wins goal kept after pull');
  const saved = JSON.parse(p2.store['daftar-sarina-v9']);
  assert.equal(saved.goal, 30, 'persisted after local-wins for restart');
});
