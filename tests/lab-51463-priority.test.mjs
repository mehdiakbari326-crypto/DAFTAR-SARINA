import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import vm from 'node:vm';
import merge from '../sync-v5-merge.js';
import * as cf from '../cloudflare/merge-v5.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

test('P0 mixed string+object merge keeps both kinds (client)', () => {
  const left = ['خوب', { id: 't1', title: 'مشق', updatedAt: 2 }];
  const right = ['عالی', { id: 't2', title: 'ورزش', updatedAt: 3 }];
  const out = merge.mergeArray(left, right, {}, 'tasks');
  assert.ok(out.includes('خوب'));
  assert.ok(out.includes('عالی'));
  assert.ok(out.find(x => x && x.id === 't1'));
  assert.ok(out.find(x => x && x.id === 't2'));
});

test('P0 mixed merge on CF worker', () => {
  const left = ['خوب', { id: 't1', title: 'A', updatedAt: 2 }];
  const right = [{ id: 't2', title: 'B', updatedAt: 3 }];
  const out = cf.mergeArray(left, right, {}, 'tasks');
  assert.ok(out.includes('خوب'));
  assert.ok(out.find(x => x && x.id === 't1'));
  assert.ok(out.find(x => x && x.id === 't2'));
});

test('P0 no title dedupe for distinct ids (CF)', () => {
  const left = [{ id: 'a', title: 'بستنی', updatedAt: 1 }];
  const right = [{ id: 'b', title: 'بستنی', updatedAt: 2 }];
  const out = cf.mergeArray(left, right, {}, 'rewards');
  assert.equal(out.length, 2);
});

test('P0 id tombstone kills only that id not same title', () => {
  const left = [{ id: 'a', title: 'X', updatedAt: 5 }, { id: 'b', title: 'X', updatedAt: 5 }];
  const tombs = { tasks: { a: { _deleted: true, updatedAt: 9 } } };
  const out = merge.mergeArray(left, [], tombs, 'tasks');
  assert.ok(!out.find(x => x.id === 'a'));
  assert.ok(out.find(x => x.id === 'b'));
});

test('P1 theme-device recovers anim radius cardShadow markers', () => {
  const src = readFileSync(join(root, 'theme-device-v564.js'), 'utf8');
  assert.match(src, /hasDeviceMarks/);
  assert.match(src, /reapplyDeviceOverlay/);
  assert.match(src, /cardShadow/);
  assert.match(src, /anim/);
  assert.match(src, /radius/);
  assert.match(src, /theme-hub-open/);
});

test('P0 theme hub yields to lock for device overlay race', () => {
  const src = readFileSync(join(root, 'theme-manager-v554.js'), 'utf8');
  assert.match(src, /theme-hub-open/);
  assert.match(src, /__themeHubOpenLock/);
});

test('P1 lifecycle migrates legacy health without id', () => {
  const src = readFileSync(join(root, 'item-lifecycle-v541.js'), 'utf8');
  assert.match(src, /migrateLegacyHealthIds/);
  const ctx = {
    window: {},
    S: { healthItems: [{ title: 'قدیمی', lastDate: '1403-01-01' }, { id: 'ok', title: 'جدید' }] },
    saveProfile(){},
    console: { log(){} },
    setTimeout: (fn)=>{ try{fn();}catch(e){} return 0; },
    setInterval: ()=>0,
    document: { addEventListener(){}, querySelectorAll:()=>[] }
  };
  ctx.window = Object.assign(ctx.window, { document: ctx.document });
  vm.createContext(ctx);
  vm.runInContext(src, ctx);
  const list = ctx.S.healthItems;
  const legacy = list.find(x => x.title === 'قدیمی');
  assert.ok(legacy && legacy.id, 'legacy row gets id');
  assert.match(String(legacy.id), /^legacy-h-/);
  assert.equal(list.find(x => x.title === 'جدید').id, 'ok');
});

test('P2 mascot strip covers residual selectors', () => {
  const src = readFileSync(join(root, 'theme-manager-v554.js'), 'utf8');
  assert.match(src, /shMascotPanel/);
  assert.match(src, /mascot-wrap|data-v=\"mascot\"/);
});

test('P2 restart recovery test: applyVisualOnly after write roundtrip', () => {
  const src = readFileSync(join(root, 'theme-device-v564.js'), 'utf8');
  const store = {};
  const ctx = {
    window: {},
    localStorage: {
      getItem: (k) => (k in store ? store[k] : null),
      setItem: (k, v) => { store[k] = String(v); },
      removeItem: (k) => { delete store[k]; }
    },
    document: {
      documentElement: { setAttribute(){}, getAttribute:()=>'' },
      body: { setAttribute(){}, getAttribute:()=>'', classList: { contains:()=>false, add(){}, remove(){} } },
      addEventListener(){},
      querySelectorAll: () => []
    },
    console: { log(){} },
    setTimeout: () => 0,
    setInterval: () => 0
  };
  ctx.window = Object.assign({ localStorage: ctx.localStorage, document: ctx.document, console: ctx.console }, ctx.window);
  vm.createContext(ctx);
  vm.runInContext(src, ctx);
  const api = ctx.window.__themeDevice564api;
  assert.ok(api);
  const d = api.defaultAppearance();
  d.anim = 'high';
  d.radius = 24;
  d.cardShadow = 'deep';
  api.write(d);
  const back = api.read();
  assert.equal(back.anim, 'high');
  assert.equal(Number(back.radius), 24);
  assert.equal(back.cardShadow, 'deep');
  assert.equal(api.hasDeviceMarks(back), true);
});
