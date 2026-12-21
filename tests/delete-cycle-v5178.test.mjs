import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import vm from 'node:vm';
import merge from '../sync-v5-merge.js';
import * as cf from '../cloudflare/merge-v5.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const earlySrc = readFileSync(join(root, 'early-delete-v5175.js'), 'utf8');

function loadEarlyDelete(initialS) {
  const store = { 'daftar-sarina-v9': JSON.stringify(initialS) };
  const context = {
    window: { S: initialS },
    S: initialS,
    localStorage: {
      getItem: (k) => (k in store ? store[k] : null),
      setItem: (k, v) => { store[k] = String(v); },
      removeItem: (k) => { delete store[k]; }
    },
    document: {
      addEventListener() {},
      querySelector() { return null; }
    },
    console: { log() {}, warn() {}, error() {} },
    setTimeout,
    clearTimeout,
    Date,
    Math,
    JSON,
    Object,
    Array,
    String,
    Number,
    isNaN,
    parseInt
  };
  context.window.S = initialS;
  context.window.localStorage = context.localStorage;
  context.window.document = context.document;
  context.window.console = context.console;
  vm.createContext(context);
  vm.runInContext(earlySrc, context);
  return { context, store, api: context.window.__earlyDeleteApi };
}

test('delById removes only matching id; same-title sibling kept', () => {
  const s = {
    tasks: [
      { id: 'a1', title: 'مشق', updatedAt: 1 },
      { id: 'a2', title: 'مشق', updatedAt: 2 },
      { id: 'b1', title: 'ورزش', updatedAt: 3 }
    ],
    days: {},
    _v5Tombstones: {}
  };
  const { api, context } = loadEarlyDelete(s);
  assert.ok(api && typeof api.delById === 'function', 'real delById exported');
  const res = api.delById('tasks', 'a1');
  assert.equal(res.ok, true);
  assert.equal(res.after, 2);
  const tasks = context.window.S.tasks;
  assert.ok(!tasks.find(t => t.id === 'a1'));
  assert.ok(tasks.find(t => t.id === 'a2'), 'same-title sibling must remain');
  assert.ok(tasks.find(t => t.id === 'b1'));
  const tombs = context.window.S._v5Tombstones.tasks;
  assert.ok(tombs.a1 || tombs['a1']);
});

test('real scrubTaskFromDays only removes target id and keeps day score', () => {
  const s = {
    tasks: [{ id: 'a', title: 'A' }],
    days: {
      d1: { tasks: { a: { s: 'done' }, b: { s: 'missed' } }, score: 3 },
      d2: { tasks: { a: { s: 'done' } }, score: 1 }
    },
    _v5Tombstones: {}
  };
  const { api, context } = loadEarlyDelete(s);
  api.scrubTaskFromDays(context.window.S, 'a');
  assert.equal(context.window.S.days.d1.tasks.a, undefined);
  assert.equal(context.window.S.days.d1.tasks.b.s, 'missed');
  assert.equal(context.window.S.days.d1.score, 3);
  assert.equal(context.window.S.days.d2.tasks.a, undefined);
  assert.equal(context.window.S.days.d2.score, 1);
});

test('full cycle: delete → tombstone → merge with stale cloud → item stays gone (client)', () => {
  const s = {
    tasks: [
      { id: 'gone', title: 'حذف‌شونده', updatedAt: 5 },
      { id: 'keep', title: 'مانده', updatedAt: 5 }
    ],
    rewards: [{ id: 'r1', title: 'بستنی', updatedAt: 5 }],
    healthItems: [{ id: 'h1', title: 'ویتامین', updatedAt: 5 }],
    days: { d1: { tasks: { gone: { s: 'done' }, keep: { s: 'missed' } }, score: 2 } },
    _v5Tombstones: {}
  };
  const { api, context, store } = loadEarlyDelete(s);

  api.delById('tasks', 'gone');
  api.delById('rewards', 'r1');
  api.delById('healthItems', 'h1');

  const local = context.window.S;
  assert.ok(!local.tasks.find(t => t.id === 'gone'));
  assert.ok(local.tasks.find(t => t.id === 'keep'));
  assert.equal(local.rewards.length, 0);
  assert.equal(local.healthItems.length, 0);
  assert.equal(local.days.d1.tasks.gone, undefined);
  assert.equal(local.days.d1.tasks.keep.s, 'missed');
  assert.equal(local.days.d1.score, 2);

  const disk = JSON.parse(store['daftar-sarina-v9']);
  assert.ok(disk._v5Tombstones.tasks.gone || disk._v5Tombstones.tasks['gone']);

  const cloud = {
    tasks: [
      { id: 'gone', title: 'حذف‌شونده', updatedAt: 1 },
      { id: 'keep', title: 'مانده', updatedAt: 5 },
      { id: 'cloud-only', title: 'ابری', updatedAt: 8 }
    ],
    rewards: [{ id: 'r1', title: 'بستنی', updatedAt: 1 }],
    healthItems: [{ id: 'h1', title: 'ویتامین', updatedAt: 1 }],
    _v5Tombstones: {}
  };

  const tombs = merge.mergeTombstones(local._v5Tombstones, cloud._v5Tombstones);
  const tasks = merge.mergeArray(local.tasks, cloud.tasks, tombs, 'tasks');
  const rewards = merge.mergeArray(local.rewards, cloud.rewards, tombs, 'rewards');
  const health = merge.mergeArray(local.healthItems, cloud.healthItems, tombs, 'healthItems');

  assert.ok(!tasks.find(t => t.id === 'gone'), 'task must not revive');
  assert.ok(tasks.find(t => t.id === 'keep'));
  assert.ok(tasks.find(t => t.id === 'cloud-only'));
  assert.ok(!rewards.find(r => r.id === 'r1'));
  assert.ok(!health.find(h => h.id === 'h1'));
});

test('full cycle on Worker mergeFamily: local delete beats stale cloud list', () => {
  const local = {
    tasks: [{ id: 'keep', title: 'K', updatedAt: 20 }],
    posBehaviors: ['خوب'],
    _v5Tombstones: {
      tasks: { gone: { _deleted: true, updatedAt: 30, title: 'gone-title' } },
      posBehaviors: {
        'بد': { _deleted: true, updatedAt: 30 },
        '@json:"بد"': { _deleted: true, updatedAt: 30 }
      }
    },
    _updatedAt: 30
  };
  const cloud = {
    tasks: [
      { id: 'gone', title: 'gone-title', updatedAt: 10 },
      { id: 'keep', title: 'K', updatedAt: 10 }
    ],
    posBehaviors: ['خوب', 'بد'],
    _updatedAt: 10
  };
  const got = cf.mergeFamily(local, cloud);
  assert.ok(!got.tasks.find(t => t.id === 'gone'));
  assert.ok(got.tasks.find(t => t.id === 'keep'));
  assert.ok(!got.posBehaviors.includes('بد'));
  assert.ok(got.posBehaviors.includes('خوب'));
  assert.ok(got._v5Tombstones.tasks.gone);
});

test('rewards and health delete are ID-only (same title sibling kept)', () => {
  const s = {
    rewards: [
      { id: 'r1', title: 'بستنی', updatedAt: 1 },
      { id: 'r2', title: 'بستنی', updatedAt: 2 }
    ],
    healthItems: [
      { id: 'h1', title: 'آب', updatedAt: 1 },
      { id: 'h2', title: 'آب', updatedAt: 2 }
    ],
    tasks: [],
    days: {},
    _v5Tombstones: {}
  };
  const { api, context } = loadEarlyDelete(s);
  api.delById('rewards', 'r1');
  api.delById('healthItems', 'h1');
  assert.deepEqual(context.window.S.rewards.map(x => x.id), ['r2']);
  assert.deepEqual(context.window.S.healthItems.map(x => x.id), ['h2']);
});
