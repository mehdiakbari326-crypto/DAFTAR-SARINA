import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import vm from 'node:vm';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = readFileSync(join(root, 'item-lifecycle-v541.js'), 'utf8');
const app2 = readFileSync(join(root, 'app2.js'), 'utf8');

test('app2 no longer auto-seeds health presets or default tasks', () => {
  assert.equal(app2.includes('PRESET_HEALTH.map'), false);
  assert.equal(app2.includes("title:'\u0645\u0633\u0648\u0627\u06a9 \u0632\u062f\u0646 \u0635\u0628\u062d'"), false);
  assert.match(app2, /no auto-seed health|no auto-seed tasks/);
});

function boot(seed){
  const S = {
    tasks: seed.tasks || [],
    healthItems: seed.health || [],
    _v5Tombstones: seed.tombs || {}
  };
  const ctx = {
    window: {},
    document: { addEventListener: () => {} },
    S,
    console: { log: () => {} },
    setTimeout: (fn) => { try{fn();}catch(e){} return 0; },
    setInterval: () => 0,
    Date
  };
  ctx.window = ctx;
  ctx.window.__stableCore94api = {
    applyRemote: function(r){
      if(r.tasks) S.tasks = r.tasks.slice();
      if(r.healthItems) S.healthItems = r.healthItems.slice();
      if(r._v5Tombstones) S._v5Tombstones = { ...S._v5Tombstones, ...r._v5Tombstones };
      return true;
    }
  };
  vm.createContext(ctx);
  vm.runInContext(src, ctx);
  return { ctx, S };
}

test('activeTasks hides archived and title-tombstoned items', () => {
  const { ctx } = boot({
    tasks: [
      { id: '1', title: 'task-a', active: true },
      { id: '2', title: 'old', archived: true },
      { id: '3', title: 'gone', active: true }
    ]
  });
  const api = ctx.window.__itemLifecycle541api;
  api.markTitleDeleted('tasks', { id: '3', title: 'gone' });
  const live = api.activeTasks();
  assert.equal(live.length, 1);
  assert.equal(live[0].id, '1');
});

test('deleted title does not reappear after remote push with new id', () => {
  const { ctx, S } = boot({
    tasks: [{ id: 'a', title: 'soda', active: true }]
  });
  const api = ctx.window.__itemLifecycle541api;
  api.softDeleteTask('a');
  assert.equal(S.tasks.length, 0);
  const incoming = api.filterMergedTasks([
    { id: 'brand-new', title: 'soda', active: true }
  ]);
  assert.equal(incoming.length, 0);
});

test('health title tombstone blocks re-seed with different id', () => {
  const { ctx } = boot({ health: [] });
  const api = ctx.window.__itemLifecycle541api;
  api.markTitleDeleted('healthItems', { id: 'old', title: 'chips' });
  const list = api.filterMergedHealth([
    { id: 'new1', title: 'chips', cooldownDays: 10 },
    { id: 'ok', title: 'fruit', cooldownDays: 1 }
  ]);
  assert.equal(list.length, 1);
  assert.equal(list[0].title, 'fruit');
});

test('applyRemote filters tasks after merge', () => {
  const { ctx, S } = boot({
    tasks: [],
    tombs: {
      tasks: {
        'brush': { _deleted: true, at: Date.now(), title: 'brush' }
      }
    }
  });
  ctx.window.__stableCore94api.applyRemote({
    tasks: [
      { id: 'x', title: 'brush', active: true },
      { id: 'y', title: 'homework', active: true }
    ]
  });
  assert.equal(S.tasks.length, 1);
  assert.equal(S.tasks[0].title, 'homework');
});
