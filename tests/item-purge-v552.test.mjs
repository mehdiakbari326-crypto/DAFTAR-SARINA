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
 * @param {'parent'|'child'|null} role
 * @param {{ authThrow?: boolean, noAuthApi?: boolean, storeRole?: boolean }} opts
 */
function makeCtx(role, opts){
  opts = opts || {};
  const store = {};
  if (opts.storeRole !== false && role) store['daftar-device-role-v2'] = role;

  const S = {
    healthItems: [
      { id: 'h1', title: 'بستنی', updatedAt: 1 },
      { id: 'h2', title: 'بستنی', updatedAt: 2 },
      { id: 'h3', title: 'میوه', updatedAt: 1 }
    ],
    rewards: [
      { id: 'r1', title: 'جایزه', updatedAt: 1 }
    ],
    tasks: [
      { id: 't1', title: 'مطالعه', updatedAt: 1 }
    ],
    days: { '2026-01-01': { tasks: [{ id: 't1', t: 'مطالعه' }] } },
    _v5Tombstones: {}
  };

  const ls = {
    getItem(k){ return k in store ? store[k] : null; },
    setItem(k,v){ store[k]=String(v); },
    removeItem(k){ delete store[k]; }
  };

  function assertParent(){
    if (opts.authThrow) throw new Error('auth boom');
    if (role === 'parent') return 'parent';
    return false;
  }

  const windowObj = {
    localStorage: ls,
    S
  };
  if (!opts.noAuthApi) {
    windowObj.__parentGate = { assertParent, requireParent(){ return { ok: role==='parent', role: role||'', reason: role==='parent'?'':'wrong_role' }; } };
    windowObj.__rolePicker45api = { assertParent, getRole(){ return role || ''; } };
  }

  const ctx = {
    window: windowObj,
    document: { addEventListener(){} },
    localStorage: ls,
    S,
    saveProfile(){},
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
  return { api: ctx.window.__itemPurge552api, S, store, ctx };
}

test('purge module loaded from index + independent parentOk', () => {
  assert.match(index, /item-purge-v552\.js/);
  assert.match(src, /hardDelete/);
  assert.match(src, /markDead/);
  assert.match(src, /parentOk/);
  assert.match(src, /not-parent/);
});

test('Parent hardDelete health removes same-title + tombstone', () => {
  const { api, S } = makeCtx('parent');
  api.sanitizeAll();
  const ice = S.healthItems.find(x => x.title === 'بستنی');
  assert.ok(ice);
  const res = api.hardDelete('healthItems', ice.id);
  assert.equal(res.ok, true);
  assert.equal(S.healthItems.length, 1);
  assert.equal(S.healthItems[0].title, 'میوه');
  assert.ok(Object.keys(S._v5Tombstones.healthItems || {}).length > 0);
});

test('Parent can delete tasks and rewards', () => {
  const { api, S } = makeCtx('parent');
  assert.equal(api.hardDelete('tasks', 't1').ok, true);
  assert.equal(S.tasks.length, 0);
  assert.equal(api.hardDelete('rewards', 'r1').ok, true);
  assert.equal(S.rewards.length, 0);
});

test('Child hardDelete does not remove health', () => {
  const { api, S } = makeCtx('child');
  const before = S.healthItems.length;
  const res = api.hardDelete('healthItems', 'h1');
  assert.equal(res.ok, false);
  assert.equal(res.reason, 'not-parent');
  assert.equal(S.healthItems.length, before);
});

test('Child hardDelete does not remove tasks or rewards', () => {
  const { api, S } = makeCtx('child');
  assert.equal(api.hardDelete('tasks', 't1').ok, false);
  assert.equal(S.tasks.length, 1);
  assert.equal(api.hardDelete('rewards', 'r1').ok, false);
  assert.equal(S.rewards.length, 1);
});

test('Child markDead does not create tombstones', () => {
  const { api, S } = makeCtx('child');
  const ok = api.markDead('healthItems', { id: 'h1', title: 'بستنی' });
  assert.equal(ok, false);
  assert.deepEqual(S._v5Tombstones, {});
});

test('Missing role denied for hardDelete and markDead', () => {
  const { api, S } = makeCtx(null);
  assert.equal(api.hardDelete('tasks', 't1').ok, false);
  assert.equal(S.tasks.length, 1);
  assert.equal(api.markDead('tasks', { id: 't1', title: 'مطالعه' }), false);
  assert.deepEqual(S._v5Tombstones, {});
});

test('Auth API unavailable fails closed (no localStorage parent)', () => {
  const { api, S } = makeCtx(null, { noAuthApi: true, storeRole: false });
  assert.equal(api.hardDelete('rewards', 'r1').ok, false);
  assert.equal(S.rewards.length, 1);
});

test('Auth API throw fails closed', () => {
  const { api, S } = makeCtx('parent', { authThrow: true });
  assert.equal(api.hardDelete('tasks', 't1').ok, false);
  assert.equal(S.tasks.length, 1);
});

test('dedupe keeps single best row per title', () => {
  const { api, S } = makeCtx('parent');
  api.sanitizeAll();
  const iceCount = S.healthItems.filter(x => x.title === 'بستنی').length;
  assert.equal(iceCount, 1);
  assert.equal(S.healthItems.find(x => x.title === 'بستنی').id, 'h2');
});

test('tombstoned title stays out after sanitize (no revive)', () => {
  const { api, S } = makeCtx('parent');
  S._v5Tombstones = {
    healthItems: {
      'شکلات': { _deleted: true, at: 1, updatedAt: 1, title: 'شکلات' }
    }
  };
  S.healthItems = [{ id: 'new', title: 'شکلات', updatedAt: 999 }];
  api.sanitizeAll();
  assert.equal(S.healthItems.length, 0);
});

test('Parent markDead creates tombstone without removing list until hardDelete', () => {
  const { api, S } = makeCtx('parent');
  assert.equal(api.markDead('rewards', { id: 'r1', title: 'جایزه' }), true);
  assert.ok(S._v5Tombstones.rewards['جایزه'] || S._v5Tombstones.rewards['r1']);
  // list still has item until hardDelete/sanitize
  assert.equal(S.rewards.length, 1);
  api.sanitizeAll();
  assert.equal(S.rewards.length, 0);
});
