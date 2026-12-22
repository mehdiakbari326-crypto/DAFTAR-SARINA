import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import vm from 'node:vm';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = readFileSync(join(root, 'item-purge-v552.js'), 'utf8');
const index = readFileSync(join(root, 'index.html'), 'utf8');

/**
 * @param {'parent'|'child'|null|'invalid'} role
 * @param {{ authThrow?: boolean, noAuthApi?: boolean, lsParent?: boolean, lsChild?: boolean, saveThrow?: boolean }} opts
 */
function makeCtx(role, opts){
  opts = opts || {};
  const store = {};
  if (opts.lsParent) store['daftar-device-role-v2'] = 'parent';
  if (opts.lsChild) store['daftar-device-role-v2'] = 'child';

  const S = {
    healthItems: [
      { id: 'h1', title: 'بستنی', updatedAt: 1 },
      { id: 'h2', title: 'بستنی', updatedAt: 2 },
      { id: 'h3', title: 'میوه', updatedAt: 1 }
    ],
    rewards: [{ id: 'r1', title: 'جایزه', updatedAt: 1 }],
    tasks: [{ id: 't1', title: 'مطالعه', updatedAt: 1 }],
    days: { '2026-01-01': { tasks: [{ id: 't1', t: 'مطالعه' }] } },
    _v5Tombstones: {}
  };

  const ls = {
    getItem(k){
      if (opts.lsReadFail) throw new Error('ls read fail');
      return k in store ? store[k] : null;
    },
    setItem(k,v){
      if (opts.saveThrow) throw new Error('ls write fail');
      store[k]=String(v);
    },
    removeItem(k){ delete store[k]; }
  };

  function assertParent(){
    if (opts.authThrow) throw new Error('auth boom');
    if (role === 'parent') return 'parent';
    return false;
  }
  function getRole(){
    if (opts.authThrow) throw new Error('auth boom');
    if (role === 'invalid') return 'admin';
    return role || '';
  }
  function requireParent(){
    if (opts.authThrow) throw new Error('auth boom');
    if (role === 'parent') return { ok: true, role: 'parent', reason: '' };
    if (!role) return { ok: false, role: '', reason: 'no_role' };
    if (role === 'invalid') return { ok: false, role: 'admin', reason: 'wrong_role' };
    return { ok: false, role: role, reason: 'wrong_role' };
  }

  const windowObj = { localStorage: ls, S };
  if (!opts.noAuthApi) {
    windowObj.__parentGate = { assertParent, requireParent, getRole };
    windowObj.__rolePicker45api = { assertParent, requireParent, getRole };
  }

  let saveCalls = 0;
  const ctx = {
    window: windowObj,
    document: { addEventListener(){} },
    localStorage: ls,
    S,
    saveProfile(){
      saveCalls++;
      if (opts.saveThrow) throw new Error('save fail');
    },
    console: { log(){}, warn(){} },
    setTimeout: (fn)=>{ try{fn();}catch(e){} return 0; },
    setInterval: ()=>0,
    confirm: ()=>true,
    showToast(){}
  };
  ctx.window.document = ctx.document;
  ctx.window.S = S;
  vm.createContext(ctx);
  vm.runInContext(src, ctx);
  return { api: ctx.window.__itemPurge552api, S, store, ctx, saveCalls: () => saveCalls };
}

test('source: fail-closed and strict cols markers', () => {
  assert.match(index, /item-purge-v552\.js/);
  assert.match(src, /auth_api_unavailable|authorization_denied/);
  assert.match(src, /invalid_collection/);
  assert.match(src, /sync_pending|local_save_failed|not_found/);
});

test('Parent hardDelete health removes same-title + tombstone', () => {
  const { api, S } = makeCtx('parent');
  api.sanitizeAll();
  const ice = S.healthItems.find(x => x.title === 'بستنی');
  const res = api.hardDelete('healthItems', ice.id);
  assert.equal(res.ok, true);
  assert.ok(['deleted_local', 'sync_pending'].includes(res.reason));
  assert.equal(res.syncConfirmed, false);
  assert.equal(S.healthItems.length, 1);
  assert.equal(S.healthItems[0].title, 'میوه');
});

test('Parent can delete tasks and rewards', () => {
  const { api, S } = makeCtx('parent');
  assert.equal(api.hardDelete('tasks', 't1').ok, true);
  assert.equal(S.tasks.length, 0);
  assert.equal(api.hardDelete('rewards', 'r1').ok, true);
  assert.equal(S.rewards.length, 0);
});

test('Child hardDelete denied for all collections', () => {
  const { api, S } = makeCtx('child');
  const healthBefore = S.healthItems.length;
  const tasksBefore = S.tasks.length;
  const rewardsBefore = S.rewards.length;
  assert.equal(api.hardDelete('healthItems', 'h1').ok, false);
  assert.equal(api.hardDelete('tasks', 't1').ok, false);
  assert.equal(api.hardDelete('rewards', 'r1').ok, false);
  assert.equal(S.healthItems.length, healthBefore);
  assert.equal(S.tasks.length, tasksBefore);
  assert.equal(S.rewards.length, rewardsBefore);
});

test('Child markDead does not create tombstones', () => {
  const { api, S } = makeCtx('child');
  const res = api.markDead('healthItems', { id: 'h1', title: 'بستنی' });
  assert.equal(res.ok, false);
  assert.deepEqual(S._v5Tombstones, {});
});

test('Missing role denied', () => {
  const { api, S } = makeCtx(null);
  const res = api.hardDelete('tasks', 't1');
  assert.equal(res.ok, false);
  assert.ok(['authorization_denied', 'missing_role'].includes(res.reason));
  assert.equal(S.tasks.length, 1);
});

test('No auth API + LS parent still denied (no LS fallback)', () => {
  const { api, S } = makeCtx(null, { noAuthApi: true, lsParent: true });
  const res = api.hardDelete('tasks', 't1');
  assert.equal(res.ok, false);
  assert.equal(res.reason, 'auth_api_unavailable');
  assert.equal(S.tasks.length, 1);
});

test('No auth API + LS child denied', () => {
  const { api, S } = makeCtx(null, { noAuthApi: true, lsChild: true });
  assert.equal(api.hardDelete('rewards', 'r1').ok, false);
  assert.equal(S.rewards.length, 1);
});

test('Auth API throw fails closed', () => {
  const { api, S } = makeCtx('parent', { authThrow: true });
  const res = api.hardDelete('tasks', 't1');
  assert.equal(res.ok, false);
  assert.equal(res.reason, 'authorization_failure');
  assert.equal(S.tasks.length, 1);
});

test('Invalid role denied', () => {
  const { api, S } = makeCtx('invalid');
  const res = api.hardDelete('tasks', 't1');
  assert.equal(res.ok, false);
  assert.ok(['authorization_denied', 'invalid_role'].includes(res.reason));
  assert.equal(S.tasks.length, 1);
});

test('Invalid collection cannot mutate data', () => {
  const { api, S } = makeCtx('parent');
  const snap = JSON.stringify(S);
  const res = api.hardDelete('notes', 't1');
  assert.equal(res.ok, false);
  assert.equal(res.reason, 'invalid_collection');
  assert.equal(api.markDead('secret', { id: 'x', title: 'y' }).ok, false);
  assert.equal(JSON.stringify(S), snap);
});

test('local save failure does not report success', () => {
  const { api } = makeCtx('parent', { saveThrow: true });
  const res = api.hardDelete('tasks', 't1');
  assert.equal(res.ok, false);
  assert.equal(res.reason, 'local_save_failed');
  assert.equal(res.syncConfirmed, false);
});

test('dedupe keeps single best row per title', () => {
  const { api, S } = makeCtx('parent');
  api.sanitizeAll();
  assert.equal(S.healthItems.filter(x => x.title === 'بستنی').length, 1);
  assert.equal(S.healthItems.find(x => x.title === 'بستنی').id, 'h2');
});

test('tombstoned title stays out after sanitize (no revive)', () => {
  const { api, S } = makeCtx('parent');
  S._v5Tombstones = {
    healthItems: { 'شکلات': { _deleted: true, at: 1, updatedAt: 1, title: 'شکلات' } }
  };
  S.healthItems = [{ id: 'new', title: 'شکلات', updatedAt: 999 }];
  api.sanitizeAll();
  assert.equal(S.healthItems.length, 0);
});

test('remote old copy cannot revive deleted task (tombstone wins)', () => {
  const { api, S } = makeCtx('parent');
  assert.equal(api.hardDelete('tasks', 't1').ok, true);
  assert.equal(S.tasks.length, 0);
  S.tasks.push({ id: 't1', title: 'مطالعه', updatedAt: 1 });
  api.sanitizeAll();
  assert.equal(S.tasks.length, 0);
  assert.ok(S._v5Tombstones.tasks['t1'] || S._v5Tombstones.tasks['مطالعه']);
});

test('unrelated new item with different id not removed by delete', () => {
  const { api, S } = makeCtx('parent');
  S.tasks.push({ id: 't9', title: 'ورزش', updatedAt: 50 });
  assert.equal(api.hardDelete('tasks', 't1').ok, true);
  assert.equal(S.tasks.length, 1);
  assert.equal(S.tasks[0].id, 't9');
});

test('duplicate hardDelete does not explode and keeps tombstone', () => {
  const { api, S } = makeCtx('parent');
  const a = api.hardDelete('rewards', 'r1');
  const b = api.hardDelete('rewards', 'r1');
  assert.equal(a.ok, true);
  assert.equal(S.rewards.length, 0);
  assert.ok(b.ok === true || b.reason === 'not_found');
});
