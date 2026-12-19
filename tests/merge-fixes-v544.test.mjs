import test from 'node:test';
import assert from 'node:assert/strict';
import { mergeHealthItems, mergeFamily, mergeMap } from '../cloudflare/merge-v5.mjs';
import { createRequire } from 'module';
import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import vm from 'node:vm';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
let clientMerge;
try { clientMerge = require(join(root, 'sync-v5-merge.js')); }
catch {
  const code = readFileSync(join(root, 'sync-v5-merge.js'), 'utf8');
  const sandbox = { module: { exports: {} }, exports: {} };
  vm.runInNewContext(code, sandbox);
  clientMerge = sandbox.module.exports;
}

test('intentional clear: newer lastDateAt with empty lastDate beats older non-empty', () => {
  const got = mergeHealthItems(
    [{ id: 'h1', title: 'chips', lastDate: '2026-12-10', lastDateAt: 100, updatedAt: 500 }],
    [{ id: 'h1', title: 'chips', lastDate: '', lastDateAt: 200, updatedAt: 50 }],
    {}
  );
  assert.equal(got[0].lastDate, '');
  assert.equal(got[0].lastDateAt, 200);
});

test('equal lastDateAt still prefers non-empty on server', () => {
  const got = mergeHealthItems(
    [{ id: 'h1', lastDate: '', lastDateAt: 100, updatedAt: 100 }],
    [{ id: 'h1', lastDate: '2026-12-01', lastDateAt: 100, updatedAt: 90 }],
    {}
  );
  assert.equal(got[0].lastDate, '2026-12-01');
});

test('goal wins with metadata at, then eventId on tie', () => {
  const a = mergeFamily(
    { goal: 10, _fieldMeta: { goal: { at: 100, eventId: 'a' } } },
    { goal: 40, _fieldMeta: { goal: { at: 100, eventId: 'b' } } }
  );
  assert.equal(a.goal, 40);
  const b = mergeFamily(
    { goal: 40, _fieldMeta: { goal: { at: 200, eventId: 'old' } } },
    { goal: 10, _fieldMeta: { goal: { at: 100, eventId: 'new' } } }
  );
  assert.equal(b.goal, 40);
  const c = mergeFamily(
    { goal: 10, _fieldMeta: { goal: { at: 50, eventId: 'x' } } },
    { goal: 25, _fieldMeta: { goal: { at: 80, eventId: 'y' } } }
  );
  assert.equal(c.goal, 25);
});

test('mergeMap ignores __proto__ and constructor keys', () => {
  const left = { ok: { s: 'done', updatedAt: 1 } };
  const right = JSON.parse('{"ok":{"s":"missed","updatedAt":2},"__proto__":{"polluted":true}}');
  const out = mergeMap(left, right);
  assert.equal(out.ok.s, 'missed');
  assert.equal(Object.prototype.polluted, undefined);
});

test('client merge also clears health date on newer lastDateAt', () => {
  const got = clientMerge.mergeHealthItems(
    [{ id: 'h1', lastDate: '2026-12-10', lastDateAt: 100, updatedAt: 900 }],
    [{ id: 'h1', lastDate: '', lastDateAt: 200, updatedAt: 1 }],
    {}
  );
  assert.equal(got[0].lastDate, '');
  assert.equal(got[0].lastDateAt, 200);
});

test('runtime health fix does not restore cleared date with higher at', () => {
  const fixSrc = readFileSync(join(root, 'health-lastdate-fix-v540.js'), 'utf8');
  const ctx = {
    window: { SarinaV5Merge: clientMerge },
    console: { log: () => {} },
    setTimeout: (fn) => { try{fn();}catch(e){} return 0; },
    setInterval: () => 0
  };
  ctx.window = Object.assign(ctx.window, ctx);
  vm.createContext(ctx);
  vm.runInContext(fixSrc, ctx);
  const merge = ctx.window.SarinaV5Merge.mergeHealthItems;
  const out = merge(
    [{ id: 'h1', lastDate: '2026-12-10', lastDateAt: 100, updatedAt: 500 }],
    [{ id: 'h1', lastDate: '', lastDateAt: 200, updatedAt: 10 }],
    {}
  );
  assert.equal(out[0].lastDate, '');
  assert.equal(out[0].lastDateAt, 200);
});

test('3-device: parent clear health, other parent stale non-empty, child sees clear', () => {
  const cloud0 = {
    healthItems: [{ id: 'soda', title: 'soda', lastDate: '2026-12-01', lastDateAt: 100, updatedAt: 100 }]
  };
  const p1 = mergeFamily(cloud0, {
    healthItems: [{ id: 'soda', title: 'soda', lastDate: '', lastDateAt: 300, updatedAt: 300 }]
  });
  assert.equal(p1.healthItems[0].lastDate, '');
  const cloud1 = mergeFamily(p1, {
    healthItems: [{ id: 'soda', title: 'soda', lastDate: '2026-12-01', lastDateAt: 100, updatedAt: 999 }]
  });
  assert.equal(cloud1.healthItems[0].lastDate, '');
  assert.equal(cloud1.healthItems[0].lastDateAt, 300);
  const child = mergeFamily(
    { healthItems: [{ id: 'soda', title: 'soda', lastDate: '2026-12-01', lastDateAt: 100, updatedAt: 100 }] },
    cloud1
  );
  assert.equal(child.healthItems[0].lastDate, '');
});
