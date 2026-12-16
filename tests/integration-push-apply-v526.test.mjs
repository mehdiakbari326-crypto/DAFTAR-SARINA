import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'module';
import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const require = createRequire(import.meta.url);
const M = require('../sync-v5-merge.js');
const root = join(dirname(fileURLToPath(import.meta.url)), '..');

function pickBonusMeta(remoteMeta, localMeta, remoteVal, localVal){
  let rm = remoteMeta;
  let lm = localMeta;
  if(!rm && remoteVal!=null) rm = { v: Number(remoteVal)||0, at: 0, eventId: '' };
  if(!lm && localVal!=null) lm = { v: Number(localVal)||0, at: 0, eventId: '' };
  if(!rm) return lm||null;
  if(!lm) return rm;
  const rAt = Number(rm.at||rm.updatedAt||0)||0;
  const lAt = Number(lm.at||lm.updatedAt||0)||0;
  if(lAt>rAt) return lm;
  if(rAt>lAt) return rm;
  const rEv = String(rm.eventId||'');
  const lEv = String(lm.eventId||'');
  if(lEv>rEv) return lm;
  if(rEv>lEv) return rm;
  return lm;
}

function cloudPut(cloud, payload){
  const out = { ...cloud };
  out._v5Tombstones = M.mergeTombstones(cloud._v5Tombstones||{}, payload._v5Tombstones||{});
  out.tasks = M.mergeArray(cloud.tasks||[], payload.tasks||[], out._v5Tombstones, 'tasks');
  out.days = M.mergeDays(cloud.days||{}, payload.days||{});
  out.pendingChanges = M.mergePending(cloud.pendingChanges||[], payload.pendingChanges||[]);
  out.bonusMeta = M.mergeMap(cloud.bonusMeta||{}, payload.bonusMeta||{});
  out.bonusByDay = {};
  Object.keys(out.bonusMeta).forEach((k)=>{
    const v = Number(out.bonusMeta[k].v)||0;
    out.bonusByDay[k]=v;
    out.days[k]=out.days[k]||{tasks:{},notes:[],behaviors:{}};
    out.days[k].bonus=v;
  });
  if(payload.tomanPerStar!=null) out.tomanPerStar=payload.tomanPerStar;
  if(Object.prototype.hasOwnProperty.call(payload,'theme')) out.theme=payload.theme;
  if(Object.prototype.hasOwnProperty.call(payload,'mascot')) out.mascot=payload.mascot;
  out.play = Object.assign({}, cloud.play||{}, payload.play||{});
  return out;
}

function devicePull(local, remote){
  const S = { ...local };
  S._v5Tombstones = M.mergeTombstones(remote._v5Tombstones||{}, local._v5Tombstones||{});
  S.tasks = M.mergeArray(remote.tasks||[], local.tasks||[], S._v5Tombstones, 'tasks');
  S.days = M.mergeDays(remote.days||{}, local.days||{});
  S.pendingChanges = M.mergePending(remote.pendingChanges||[], local.pendingChanges||[]);
  S.bonusMeta = M.mergeMap(remote.bonusMeta||{}, local.bonusMeta||{});
  S.bonusByDay = {};
  Object.keys(S.bonusMeta).forEach((k)=>{
    const v = Number(S.bonusMeta[k].v)||0;
    S.bonusByDay[k]=v;
    S.days[k]=S.days[k]||{tasks:{},notes:[],behaviors:{}};
    S.days[k].bonus=v;
  });
  if(remote.tomanPerStar!=null) S.tomanPerStar=remote.tomanPerStar;
  if(Object.prototype.hasOwnProperty.call(remote,'theme')) S.theme=remote.theme;
  if(Object.prototype.hasOwnProperty.call(remote,'mascot')) S.mascot=remote.mascot;
  S.play = Object.assign({}, remote.play||{}, local.play||{});
  return S;
}

test('bonus equal timestamp uses eventId then local', () => {
  const a = pickBonusMeta({v:5,at:100,eventId:'a'}, {v:9,at:100,eventId:'b'}, 5, 9);
  assert.equal(a.v, 9);
  const b = pickBonusMeta({v:5,at:100,eventId:'z'}, {v:9,at:100,eventId:'a'}, 5, 9);
  assert.equal(b.v, 5);
  const c = pickBonusMeta({v:5,at:100,eventId:'x'}, {v:9,at:100,eventId:'x'}, 5, 9);
  assert.equal(c.v, 9);
});

test('integration three devices: mark, settings, bonus converge', () => {
  let cloud = {
    tasks: [{id:'t1',t:'مسواک',pts:2,updatedAt:1}],
    days: {},
    _v5Tombstones: {},
    bonusMeta: {},
    bonusByDay: {},
    pendingChanges: [],
    tomanPerStar: 1000,
    theme: 'unicorn',
    mascot: 'cat',
    play: { level: 1 }
  };
  let A = JSON.parse(JSON.stringify(cloud));
  let B = JSON.parse(JSON.stringify(cloud));
  let C = JSON.parse(JSON.stringify(cloud));

  A.days['2026-12-16'] = { tasks: { t1: { s:'done', updatedAt: 10, eventId:'e1' } }, notes: [], behaviors: {} };
  A.tomanPerStar = 2500;
  A.bonusMeta = { '2026-12-16': { v: 3, at: 50, eventId: 'b1' } };
  cloud = cloudPut(cloud, A);

  B = devicePull(B, cloud);
  B.bonusMeta = { '2026-12-16': { v: 7, at: 50, eventId: 'b9' } };
  const picked = pickBonusMeta(cloud.bonusMeta['2026-12-16'], B.bonusMeta['2026-12-16'], cloud.bonusByDay['2026-12-16'], 7);
  B.bonusMeta['2026-12-16'] = picked;
  cloud = cloudPut(cloud, B);

  C.play = { level: 1, stars: 4 };
  C = devicePull(C, cloud);
  A = devicePull(A, cloud);
  B = devicePull(B, cloud);

  assert.equal(cloud.days['2026-12-16'].tasks.t1.s, 'done');
  assert.equal(cloud.tomanPerStar, 2500);
  assert.equal(A.tomanPerStar, 2500);
  assert.equal(B.tomanPerStar, 2500);
  assert.equal(C.tomanPerStar, 2500);
  assert.equal(cloud.bonusByDay['2026-12-16'], 7);
  assert.equal(cloud.days['2026-12-16'].bonus, 7);
  assert.equal(C.days['2026-12-16'].bonus, 7);
  assert.equal(C.play.stars, 4);
  assert.equal(C.play.level, 1);
});

test('empty theme string is applied on pull path', () => {
  const local = { theme: 'rainbow', mascot: 'cat', tasks: [], days: {}, _v5Tombstones: {} };
  const remote = { theme: '', mascot: '', tasks: [], days: {}, _v5Tombstones: {} };
  const S = devicePull(local, remote);
  assert.equal(S.theme, '');
  assert.equal(S.mascot, '');
});

test('stable-core source covers expanded sigOf fields', () => {
  const src = readFileSync(join(root, 'stable-core-v94.js'), 'utf8');
  assert.match(src, /d\.streak/);
  assert.match(src, /d\.lastActive/);
  assert.match(src, /_daysResetAt/);
  assert.match(src, /_claimsResetAt/);
  assert.match(src, /hasOwnProperty\.call\(remote,'theme'\)/);
});

test('sync-patch buildBonusPayload uses eventId on equal at', () => {
  const src = readFileSync(join(root, 'sync-patch-v84.js'), 'utf8');
  assert.match(src, /function pickBonusMeta/);
  assert.match(src, /lc\.eventId>rc\.eventId/);
});
