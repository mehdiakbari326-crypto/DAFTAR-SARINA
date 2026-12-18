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
catch {
  const code = readFileSync(join(root, 'sync-v5-merge.js'), 'utf8');
  const sandbox = { module: { exports: {} }, exports: {} };
  vm.runInNewContext(code, sandbox);
  mergeApi = sandbox.module.exports;
}

const lifeSrc = readFileSync(join(root, 'item-lifecycle-v541.js'), 'utf8');
const closedSrc = readFileSync(join(root, 'pending-closed-v540.js'), 'utf8');
const healthFixSrc = readFileSync(join(root, 'health-lastdate-fix-v540.js'), 'utf8');

function bootRuntime(seedLs){
  const S = {
    tasks: [], healthItems: [], pendingChanges: [],
    _pendingClosed: {}, _v5Tombstones: {}
  };
  const ls = seedLs ? { ...seedLs } : {};
  const ctx = {
    window: {},
    document: { addEventListener: () => {} },
    S,
    localStorage: {
      getItem(k){ return Object.prototype.hasOwnProperty.call(ls,k) ? ls[k] : null; },
      setItem(k,v){ ls[k]=String(v); }
    },
    console: { log: () => {} },
    setTimeout: (fn) => { try{fn();}catch(e){} return 0; },
    setInterval: () => 0,
    Date
  };
  ctx.window = ctx;
  ctx.window.__stableCore94api = {
    applyRemote(r){
      if(r.tasks) S.tasks = r.tasks.slice();
      if(r.healthItems) S.healthItems = r.healthItems.slice();
      if(r.pendingChanges) S.pendingChanges = r.pendingChanges.slice();
      if(r._pendingClosed) Object.assign(S._pendingClosed, r._pendingClosed);
      if(r._v5Tombstones) S._v5Tombstones = { ...S._v5Tombstones, ...r._v5Tombstones };
      return true;
    }
  };
  vm.createContext(ctx);
  vm.runInContext(lifeSrc, ctx);
  vm.runInContext(closedSrc, ctx);
  return { ctx, S, ls };
}

test('3-device catalog: deleted title stays dead across merges', () => {
  const { ctx, S } = bootRuntime();
  const life = ctx.window.__itemLifecycle541api;
  S.tasks = [{ id: 'a', title: 'soda', active: true }];
  life.softDeleteTask('a');
  assert.equal(S.tasks.length, 0);
  const p2 = [{ id: 'b', title: 'soda', active: true, updatedAt: Date.now() }];
  const merged = life.filterMergedTasks(
    mergeApi.mergeArray(S.tasks, p2, S._v5Tombstones, 'tasks')
  );
  assert.equal(merged.filter(t => (t.title||'').toLowerCase()==='soda').length, 0);
});

test('pendingClosed + restart blocks reopened mark', () => {
  const first = bootRuntime();
  const api = first.ctx.window.__pendingClosed540api;
  api.markClosed({
    id: 'p1', type: 'mark', status: 'approved',
    payload: { k: '2026-12-18', id: 'task1', s: 'done' }
  }, 'approved');
  const again = bootRuntime(first.ls);
  const api2 = again.ctx.window.__pendingClosed540api;
  const out = api2.filterClosed([
    { id: 'new', type: 'mark', status: 'pending', payload: { k: '2026-12-18', id: 'task1', s: 'done' } }
  ]);
  assert.equal(out.length, 0);
});

test('health lastDate runtime fix prefers non-empty on equal at', () => {
  const ctx = {
    window: { SarinaV5Merge: mergeApi },
    console: { log: () => {} },
    setTimeout: (fn) => { try{fn();}catch(e){} return 0; },
    setInterval: () => 0
  };
  ctx.window = Object.assign(ctx.window, ctx);
  vm.createContext(ctx);
  vm.runInContext(healthFixSrc, ctx);
  const merge = ctx.window.SarinaV5Merge.mergeHealthItems;
  const out = merge(
    [{ id: 'h1', title: 'x', lastDate: '', lastDateAt: 50, updatedAt: 50 }],
    [{ id: 'h1', title: 'x', lastDate: '2026-12-01', lastDateAt: 50, updatedAt: 40 }],
    {}
  );
  assert.equal(out[0].lastDate, '2026-12-01');
});
