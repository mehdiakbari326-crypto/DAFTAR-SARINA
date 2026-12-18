import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import vm from 'node:vm';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = readFileSync(join(root, 'pending-closed-v540.js'), 'utf8');

test('source has localStorage closed persist', () => {
  assert.match(src, /daftar-pending-closed-v9/);
  assert.match(src, /persistClosed/);
  assert.match(src, /restoreClosed/);
});

function boot(store){
  const S = { pendingChanges: [], _pendingClosed: {} };
  const ls = store || {};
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
  ctx.window.__stableCore94api = { applyRemote: () => true };
  vm.createContext(ctx);
  vm.runInContext(src, ctx);
  return { ctx, S, ls };
}

test('markClosed writes localStorage and restore after restart', () => {
  const { ctx, ls } = boot({});
  const api = ctx.window.__pendingClosed540api;
  api.markClosed({
    id: 'p1', type: 'mark', status: 'approved',
    payload: { k: '2026-12-18', id: 't1', s: 'done' }
  }, 'approved');
  assert.ok(ls['daftar-pending-closed-v9']);
  const data = JSON.parse(ls['daftar-pending-closed-v9']);
  assert.ok(data['mark|2026-12-18|t1']);
  assert.equal(data['mark|2026-12-18|t1'].status, 'approved');

  const again = boot(ls);
  const api2 = again.ctx.window.__pendingClosed540api;
  const list = api2.filterClosed([
    { id: 'new', type: 'mark', status: 'pending', payload: { k: '2026-12-18', id: 't1', s: 'done' } }
  ]);
  assert.equal(list.length, 0);
});
