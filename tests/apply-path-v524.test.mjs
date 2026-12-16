import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'module';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const require = createRequire(import.meta.url);
const M = require('../sync-v5-merge.js');
const root = join(dirname(fileURLToPath(import.meta.url)), '..');

test('stable-core applyRemote source does not call __tabletApplyCloud', () => {
  const src = readFileSync(join(root, 'stable-core-v94.js'), 'utf8');
  assert.match(src, /do NOT divert to __tabletApplyCloud/);
  assert.equal(src.includes('return !!window.__tabletApplyCloud'), false);
  assert.equal(src.includes('window.__tabletApplyCloud(remote)'), false);
});

test('tablet applyCloud source delegates to stable-core applyRemote', () => {
  const src = readFileSync(join(root, 'tablet-sync-v92.js'), 'utf8');
  assert.match(src, /__stableCore94api\.applyRemote/);
});

test('bonus LWW uses at+eventId and aligns bonusByDay with days.bonus', () => {
  const remoteMeta = { '2026-12-16': { v: 5, at: 100, eventId: 'a' } };
  const localMeta = { '2026-12-16': { v: 12, at: 200, eventId: 'b' } };
  const meta = M.mergeMap(remoteMeta, localMeta);
  assert.equal(meta['2026-12-16'].v, 12);

  const days = {};
  const bonusByDay = {};
  Object.keys(meta).forEach((k) => {
    const v = Number(meta[k].v) || 0;
    bonusByDay[k] = v;
    days[k] = days[k] || { tasks: {}, notes: [], behaviors: {} };
    days[k].bonus = v;
  });
  assert.equal(bonusByDay['2026-12-16'], 12);
  assert.equal(days['2026-12-16'].bonus, 12);
});

test('three-device: task mark converges without resurrecting tombstoned task', () => {
  let cloud = {
    tasks: [
      { id: 't1', t: 'مسواک', pts: 2, updatedAt: 1 },
      { id: 't2', t: 'خواب', pts: 3, updatedAt: 1 },
    ],
    days: {},
    _v5Tombstones: {},
    bonusMeta: {},
    bonusByDay: {},
    pendingChanges: [],
  };

  function put(payload) {
    const out = { ...cloud };
    out._v5Tombstones = M.mergeTombstones(cloud._v5Tombstones, payload._v5Tombstones || {});
    out.tasks = M.mergeArray(cloud.tasks, payload.tasks || cloud.tasks, out._v5Tombstones, 'tasks');
    out.days = M.mergeDays(cloud.days || {}, payload.days || {});
    out.bonusMeta = M.mergeMap(cloud.bonusMeta || {}, payload.bonusMeta || {});
    out.bonusByDay = {};
    Object.keys(out.bonusMeta).forEach((k) => {
      const v = Number(out.bonusMeta[k].v) || 0;
      out.bonusByDay[k] = v;
      out.days[k] = out.days[k] || { tasks: {}, notes: [], behaviors: {} };
      out.days[k].bonus = v;
    });
    out.pendingChanges = M.mergePending(cloud.pendingChanges || [], payload.pendingChanges || []);
    cloud = out;
  }

  put({
    tasks: cloud.tasks,
    days: { '2026-12-16': { tasks: { t1: { s: 'done', updatedAt: 10, eventId: 'e1' } }, notes: [], behaviors: {} } },
    _v5Tombstones: {},
  });

  put({
    tasks: cloud.tasks.filter((t) => t.id !== 't2'),
    _v5Tombstones: { tasks: { t2: { id: 't2', _deleted: true, updatedAt: 20, eventId: 'del' } } },
    days: cloud.days,
  });

  put({
    tasks: [
      { id: 't1', t: 'مسواک', pts: 2, updatedAt: 1 },
      { id: 't2', t: 'خواب', pts: 3, updatedAt: 1 },
    ],
    days: cloud.days,
    _v5Tombstones: {},
  });

  put({
    tasks: cloud.tasks,
    days: cloud.days,
    bonusMeta: { '2026-12-16': { v: 8, at: 30, eventId: 'b1' } },
  });

  assert.equal(cloud.days['2026-12-16'].tasks.t1.s, 'done');
  assert.equal(cloud.tasks.find((t) => t.id === 't2'), undefined);
  assert.equal(cloud.bonusByDay['2026-12-16'], 8);
  assert.equal(cloud.days['2026-12-16'].bonus, 8);
});
