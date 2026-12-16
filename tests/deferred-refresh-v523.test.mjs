import test from 'node:test';
import assert from 'node:assert/strict';

/**
 * Deferred refresh semantics (mirrors stable-core-v94 softRefresh gates)
 */
function createSoftRefreshHarness(){
  let userUntil = 0;
  let pendingSoftTimer = null;
  let refreshCount = 0;
  let lastFromPending = null;

  function isTyping(flag){ return !!flag; }

  function scheduleSoftRefresh(delay, typingFlag){
    if(pendingSoftTimer) clearTimeout(pendingSoftTimer);
    let wait = typeof delay === 'number' ? delay : 400;
    if(Date.now() < userUntil) wait = Math.max(wait, userUntil - Date.now() + 60);
    if(wait < 120) wait = 120;
    if(wait > 2500) wait = 2500;
    pendingSoftTimer = setTimeout(() => {
      pendingSoftTimer = null;
      softRefresh(true, typingFlag);
    }, wait);
  }

  function softRefresh(fromPending, typingFlag){
    if(Date.now() < userUntil || isTyping(typingFlag)){
      scheduleSoftRefresh(fromPending ? 500 : 400, false);
      return false;
    }
    refreshCount += 1;
    lastFromPending = !!fromPending;
    return true;
  }

  function markUser(ms){ userUntil = Date.now() + ms; }

  return {
    markUser,
    softRefresh,
    get refreshCount(){ return refreshCount; },
    get lastFromPending(){ return lastFromPending; },
    flush(){
      return new Promise((resolve) => {
        const id = setInterval(() => {
          if(!pendingSoftTimer){ clearInterval(id); resolve(); }
        }, 20);
        setTimeout(() => { clearInterval(id); resolve(); }, 3000);
      });
    }
  };
}

test('deferred softRefresh runs after userUntil gate opens', async () => {
  const h = createSoftRefreshHarness();
  h.markUser(200);
  const first = h.softRefresh(false, false);
  assert.equal(first, false);
  assert.equal(h.refreshCount, 0);
  await h.flush();
  assert.ok(h.refreshCount >= 1, 'expected at least one deferred refresh');
  assert.equal(h.lastFromPending, true);
});

test('typing blocks refresh then deferred catch-up executes', async () => {
  const h = createSoftRefreshHarness();
  const first = h.softRefresh(false, true);
  assert.equal(first, false);
  await h.flush();
  assert.ok(h.refreshCount >= 1);
});

test('sigOf changes when pendingChanges content changes not only length', async () => {
  function sigOf(d){
    return JSON.stringify(d.pendingChanges||[])+'|'+JSON.stringify(d.claims||[])+'|'+String(d.goal??'')+'|'+JSON.stringify(d.play||{});
  }
  const a = { pendingChanges: [{ id:'1', status:'pending' }], claims: [], goal: 15, play: {} };
  const b = { pendingChanges: [{ id:'1', status:'approved' }], claims: [], goal: 15, play: {} };
  const c = { pendingChanges: [{ id:'1', status:'pending' }, { id:'2', status:'pending' }], claims: [], goal: 15, play: {} };
  assert.notEqual(sigOf(a), sigOf(b), 'status change must change sig');
  assert.notEqual(sigOf(a), sigOf(c), 'length+content change must change sig');
});

test('unified apply prefers mergeArray over blind tasks overwrite', async () => {
  const { createRequire } = await import('module');
  const require = createRequire(import.meta.url);
  const M = require('../sync-v5-merge.js');
  const local = {
    tasks: [{ id:'t1', t:'A', updatedAt: 100 }],
    _v5Tombstones: { tasks: { t2: { id:'t2', _deleted:true, updatedAt: 500 } } },
    days: {}
  };
  const remote = {
    tasks: [{ id:'t1', t:'A', updatedAt: 100 }, { id:'t2', t:'resurrect', updatedAt: 100 }],
    days: { d: { tasks: {} } },
    _v5Tombstones: {}
  };
  const tombs = M.mergeTombstones(remote._v5Tombstones, local._v5Tombstones);
  const tasks = M.mergeArray(remote.tasks, local.tasks, tombs, 'tasks');
  assert.equal(tasks.find(t => t.id === 't2'), undefined, 'tombstone must block resurrection');
  assert.ok(tasks.find(t => t.id === 't1'));
});
