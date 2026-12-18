import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import vm from 'node:vm';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const closedSrc = readFileSync(join(root, 'pending-closed-v540.js'), 'utf8');

function boot(){
  const S = { pendingChanges: [], days: {}, _pendingClosed: {} };
  const ctx = {
    window: {},
    document: { addEventListener: () => {} },
    S,
    console: { log: () => {} },
    setTimeout: (fn) => { try{fn();}catch(e){} return 0; },
    setInterval: () => 0,
    Date,
    todayKey: () => '2026-12-18'
  };
  ctx.window = ctx;
  ctx.window.__stableCore94api = {
    applyRemote: function(r){
      if(r.pendingChanges) S.pendingChanges = r.pendingChanges.slice();
      if(r._pendingClosed) S._pendingClosed = { ...S._pendingClosed, ...r._pendingClosed };
      return true;
    }
  };
  vm.createContext(ctx);
  vm.runInContext(closedSrc, ctx);
  return { ctx, S };
}

test('source has closed ledger API', () => {
  assert.match(closedSrc, /_pendingClosed/);
  assert.match(closedSrc, /markClosed/);
  assert.match(closedSrc, /isClosed/);
});

test('after approve closed, new pending same logicalKey filtered', () => {
  const { ctx, S } = boot();
  const api = ctx.window.__pendingClosed540api;
  S._pendingClosed = {
    'mark|2026-12-18|t1': { status: 'approved', ts: Date.now() - 1000, id: 'old-1' }
  };
  const list = api.filterClosed([
    {
      id: 'new-999',
      type: 'mark',
      status: 'pending',
      ts: Date.now(),
      payload: { k: '2026-12-18', id: 't1', s: 'done', title: 'HW' }
    }
  ]);
  assert.equal(list.filter(p => p.status === 'pending').length, 0);
});

test('after reject closed, same logical request cannot reappear', () => {
  const { ctx } = boot();
  const api = ctx.window.__pendingClosed540api;
  ctx.S._pendingClosed = {
    'mark-beh|2026-12-18|pos|help': { status: 'rejected', ts: Date.now(), id: 'x' }
  };
  const list = api.filterClosed([
    {
      id: 'another',
      type: 'mark-beh',
      status: 'pending',
      payload: { k: '2026-12-18', kind: 'pos', title: 'help', s: 'done' }
    }
  ]);
  assert.equal(list.length, 0);
});

test('unrelated pending still allowed', () => {
  const { ctx } = boot();
  const api = ctx.window.__pendingClosed540api;
  ctx.S._pendingClosed = {
    'mark|2026-12-18|t1': { status: 'approved', ts: Date.now(), id: 'old' }
  };
  const list = api.filterClosed([
    {
      id: 'p2',
      type: 'mark',
      status: 'pending',
      payload: { k: '2026-12-18', id: 't2', s: 'done', title: 'Other' }
    }
  ]);
  assert.equal(list.length, 1);
  assert.equal(list[0].id, 'p2');
});

test('applyRemote merges closed and filters pending', () => {
  const { ctx, S } = boot();
  S.pendingChanges = [
    { id: 'n1', type: 'mark', status: 'pending', payload: { k: '2026-12-18', id: 't1', s: 'done' } }
  ];
  ctx.window.__stableCore94api.applyRemote({
    pendingChanges: S.pendingChanges.slice(),
    _pendingClosed: { 'mark|2026-12-18|t1': { status: 'approved', ts: Date.now(), id: 'old' } }
  });
  assert.equal(S.pendingChanges.filter(p => p.status === 'pending').length, 0);
});
