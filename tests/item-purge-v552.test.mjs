import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import vm from 'node:vm';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = readFileSync(join(root, 'item-purge-v552.js'), 'utf8');
const index = readFileSync(join(root, 'index.html'), 'utf8');

test('purge module loaded from index', () => {
  assert.match(index, /item-purge-v552\.js/);
  assert.match(src, /hardDelete/);
  assert.match(src, /dedupeList/);
  assert.match(src, /del-reward/);
});

test('delete by title removes all same-title rows and marks tombstone', () => {
  const S = {
    healthItems: [
      { id: 'a', title: '\u0628\u0633\u062a\u0646\u06cc', updatedAt: 1 },
      { id: 'b', title: '\u0628\u0633\u062a\u0646\u06cc', updatedAt: 2 },
      { id: 'c', title: '\u0645\u06cc\u0648\u0647', updatedAt: 1 }
    ],
    rewards: [],
    tasks: [],
    _v5Tombstones: {}
  };
  const ctx = {
    window: {},
    document: { addEventListener(){} },
    S,
    saveProfile(){},
    console: { log(){} },
    setTimeout: (fn)=>{ try{fn();}catch(e){} return 0; },
    setInterval: ()=>0,
    confirm: ()=>true
  };
  ctx.window = Object.assign(ctx.window, { document: ctx.document });
  vm.createContext(ctx);
  vm.runInContext(src, ctx);
  ctx.window.__itemPurge552api.sanitizeAll();
  const ice = S.healthItems.find(x => x.title === '\u0628\u0633\u062a\u0646\u06cc');
  assert.ok(ice);
  ctx.window.__itemPurge552api.hardDelete('healthItems', ice.id);
  assert.equal(S.healthItems.length, 1);
  assert.equal(S.healthItems[0].title, '\u0645\u06cc\u0648\u0647');
  const dead = S._v5Tombstones.healthItems;
  assert.ok(Object.keys(dead).length > 0);
});

test('dedupe keeps single best row per title', () => {
  const S = {
    healthItems: [
      { id: '1', title: '\u0646\u0648\u0634\u0627\u0628\u0647', updatedAt: 10 },
      { id: '2', title: '\u0646\u0648\u0634\u0627\u0628\u0647', updatedAt: 50 },
      { id: '3', title: '\u0686\u06cc\u067e\u0633', updatedAt: 1 }
    ],
    rewards: [],
    tasks: [],
    _v5Tombstones: {}
  };
  const ctx = {
    window: {},
    document: { addEventListener(){} },
    S,
    saveProfile(){},
    console: { log(){} },
    setTimeout: (fn)=>{ try{fn();}catch(e){} return 0; },
    setInterval: ()=>0,
    confirm: ()=>true
  };
  ctx.window = Object.assign(ctx.window, { document: ctx.document });
  vm.createContext(ctx);
  vm.runInContext(src, ctx);
  ctx.window.__itemPurge552api.sanitizeAll();
  assert.equal(S.healthItems.length, 2);
  const n = S.healthItems.find(x => x.title === '\u0646\u0648\u0634\u0627\u0628\u0647');
  assert.equal(n.id, '2');
});

test('tombstoned title stays out after sanitize (simulates sync revive attempt)', () => {
  const S = {
    healthItems: [
      { id: 'new', title: '\u0634\u06a9\u0644\u0627\u062a', updatedAt: 999 }
    ],
    rewards: [],
    tasks: [],
    _v5Tombstones: {
      healthItems: {
        '\u0634\u06a9\u0644\u0627\u062a': { _deleted: true, at: 1, updatedAt: 1, title: '\u0634\u06a9\u0644\u0627\u062a' }
      }
    }
  };
  const ctx = {
    window: {},
    document: { addEventListener(){} },
    S,
    saveProfile(){},
    console: { log(){} },
    setTimeout: (fn)=>{ try{fn();}catch(e){} return 0; },
    setInterval: ()=>0,
    confirm: ()=>true
  };
  ctx.window = Object.assign(ctx.window, { document: ctx.document });
  vm.createContext(ctx);
  vm.runInContext(src, ctx);
  ctx.window.__itemPurge552api.sanitizeAll();
  assert.equal(S.healthItems.length, 0);
});
