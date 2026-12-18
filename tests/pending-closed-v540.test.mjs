import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import vm from 'node:vm';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = readFileSync(join(root, 'pending-stable-v73.js'), 'utf8');

function boot(){
  const S = { pendingChanges: [], days: {}, _pendingClosed: {} };
  const ctx = {
    window: {},
    document: { addEventListener: () => {} },
    S,
    console: { log: () => {} },
    setTimeout: () => 0,
    setInterval: () => 0,
    Date,
    todayKey: () => '2026-12-18',
    showToast: () => {},
    render: () => {},
    lsSave: () => {},
    saveProfile: () => {}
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
  vm.runInContext(src, ctx);
  return { ctx, S };
}

test('source has closed ledger helpers', () => {
  assert.match(src, /_pendingClosed/);
  assert.match(src, /markClosed/);
  assert.match(src, /isClosed/);
});

test('after approve, new pending with same logicalKey is dropped by normalize', () => {
  const { ctx, S } = boot();
  const norm = ctx.window.__pendingStableNormalize;
  assert.ok(typeof norm === 'function');
  S._pendingClosed = {
    'mark|2026-12-18|t1': { status: 'approved', ts: Date.now() - 1000, id: 'old-1' }
  };
  const list = norm([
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

test('after reject, same logical request cannot reappear pending', () => {
  const { ctx, S } = boot();
  const norm = ctx.window.__pendingStableNormalize;
  S._pendingClosed = {
    'mark-beh|2026-12-18|pos|\u06a9\u0645\u06a9': { status: 'rejected', ts: Date.now(), id: 'x' }
  };
  const list = norm([
    {
      id: 'another',
      type: 'mark-beh',
      status: 'pending',
      payload: { k: '2026-12-18', kind: 'pos', title: '\u06a9\u0645\u06a9', s: 'done' }
    }
  ]);
  assert.equal(list.length, 0);
});

test('unrelated pending still allowed', () => {
  const { ctx, S } = boot();
  const norm = ctx.window.__pendingStableNormalize;
  S._pendingClosed = {
    'mark|2026-12-18|t1': { status: 'approved', ts: Date.now(), id: 'old' }
  };
  const list = norm([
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
