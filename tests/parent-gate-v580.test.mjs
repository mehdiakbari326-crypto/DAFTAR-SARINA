import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import vm from 'node:vm';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const gateSrc = readFileSync(join(root, 'parent-gate-v580.js'), 'utf8');
const roleSrc = readFileSync(join(root, 'role-picker-v45.js'), 'utf8');
const earlySrc = readFileSync(join(root, 'early-delete-v5175.js'), 'utf8');
const purgeSrc = readFileSync(join(root, 'item-purge-v552.js'), 'utf8');
const approveSrc = readFileSync(join(root, 'approve-fix.js'), 'utf8');

test('source wires parent gate', () => {
  assert.match(gateSrc, /assertParent/);
  assert.match(gateSrc, /del-task-perm/);
  assert.match(gateSrc, /approve-pending/);
  assert.match(gateSrc, /trapWindowProp|defineProperty/);
  assert.match(earlySrc, /parentOk|assertParent/);
  assert.match(purgeSrc, /parentOk|assertParent/);
  assert.match(approveSrc, /parentOk|assertParent/);
});

function loadStack(role){
  const store = {};
  if (role) store['daftar-device-role-v2'] = role;
  const bodyKids = [];
  const listeners = [];

  const document = {
    body: {
      appendChild(n){ bodyKids.push(n); return n; },
      style: {},
      classList: { contains(){ return false; } }
    },
    documentElement: { setAttribute(){}, removeAttribute(){}, getAttribute(){ return ''; } },
    head: { appendChild(){} },
    getElementById(){ return null; },
    querySelector(){ return null; },
    querySelectorAll(){ return []; },
    createElement(){ return { innerHTML: '', firstChild: null, style: {}, id: '' }; },
    addEventListener(type, fn, opts){ listeners.push({ type, fn, opts }); },
    readyState: 'complete'
  };

  const ls = {
    getItem(k){ return k in store ? store[k] : null; },
    setItem(k,v){ store[k]=String(v); },
    removeItem(k){ delete store[k]; }
  };

  const S = {
    tasks: [{ id: 't1', title: 'A' }],
    rewards: [{ id: 'r1', title: 'R' }],
    healthItems: [{ id: 'h1', title: 'H' }],
    posBehaviors: ['good'],
    negBehaviors: ['bad'],
    days: {},
    pendingChanges: [{ id: 'p1', status: 'pending', type: 'mark', payload: {} }],
    _v5Tombstones: {}
  };

  const ctx = {
    window: { localStorage: ls, S, __roleSideEffectSuppress: false },
    document,
    localStorage: ls,
    S,
    setTimeout(fn){ try{ fn(); }catch(e){} return 1; },
    clearTimeout(){},
    setInterval(){ return 1; },
    clearInterval(){},
    console: { log(){}, warn(){} },
    MutationObserver: function(){ this.observe=function(){}; this.disconnect=function(){}; },
    cancelAllNotifs(){},
    scheduleSarinaReminders(){},
    deviceRole: role || '',
    showRolePicker: !role,
    isParent: role === 'parent',
    showToast(){},
    render(){},
    saveProfile(){},
    lsSave(){},
    todayKey(){ return '2026-01-01'; },
    getDay(){ return { tasks: {}, notes: [] }; },
    uid(){ return 'u1'; },
    updateStreak(){},
    confirm(){ return true; }
  };
  ctx.window.document = document;
  ctx.window.S = S;
  ctx.window.localStorage = ls;

  vm.createContext(ctx);
  vm.runInContext(roleSrc, ctx);
  vm.runInContext(gateSrc, ctx);
  vm.runInContext(earlySrc, ctx);
  vm.runInContext(purgeSrc, ctx);
  vm.runInContext(approveSrc, ctx);

  return {
    gate: ctx.window.__parentGate,
    early: ctx.window.__earlyDeleteApi,
    purge: ctx.window.__itemPurge552api,
    S,
    store,
    approvePending: ctx.approvePending || ctx.window.approvePending
  };
}

test('child blocked from delById', () => {
  const env = loadStack('child');
  const res = env.early.delById('tasks', 't1');
  // Outer gate may return undefined; inner parentOk returns {ok:false}
  assert.ok(!res || res.ok === false);
  assert.equal(env.S.tasks.length, 1);
});

test('parent can delById', () => {
  const env = loadStack('parent');
  const res = env.early.delById('tasks', 't1');
  assert.equal(res.ok, true);
  assert.equal(env.S.tasks.length, 0);
});

test('child blocked from hardDelete', () => {
  const env = loadStack('child');
  env.purge.hardDelete('rewards', 'r1');
  assert.equal(env.S.rewards.length, 1);
});

test('parent can hardDelete', () => {
  const env = loadStack('parent');
  env.purge.hardDelete('rewards', 'r1');
  assert.equal(env.S.rewards.length, 0);
});

test('child blocked from approvePending', () => {
  const env = loadStack('child');
  if (typeof env.approvePending === 'function') env.approvePending('p1');
  assert.equal(env.S.pendingChanges[0].status, 'pending');
});

test('gate assertParent false for child', () => {
  const env = loadStack('child');
  assert.equal(env.gate.assertParent(), false);
  assert.equal(env.gate.requireParent().ok, false);
});

test('gate assertParent true for parent', () => {
  const env = loadStack('parent');
  assert.equal(env.gate.assertParent(), 'parent');
  assert.equal(env.gate.requireParent().ok, true);
});

test('isParentOnlyAct lists management ops', () => {
  const env = loadStack('parent');
  assert.equal(env.gate.isParentOnlyAct('del-task-perm'), true);
  assert.equal(env.gate.isParentOnlyAct('approve-pending'), true);
  assert.equal(env.gate.isParentOnlyAct('mark'), false);
});
