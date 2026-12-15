import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import merge from '../sync-v5-merge.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function loadSafeApply(){
  const src = fs.readFileSync(path.join(__dirname, '../safe-apply-remote-v520.js'), 'utf8');
  const window = { SarinaV5Merge: merge };
  const fn = new Function('window', 'console', 'setTimeout', src + '\n;return window.__safeApply520api;');
  return fn(window, { log(){} }, function(f){ f(); return 0; });
}

test('localDirty task cannot revive after newer taskTombstone', () => {
  const api = loadSafeApply();
  assert.ok(api && api.protectLocalDirtyDays);
  const localDays = {
    d1: {
      tasks: { t1: { s: 'done', updatedAt: 1000, _localDirty: true, eventId: 'L1' } },
      taskTombstones: []
    }
  };
  const mergedDays = {
    d1: {
      tasks: {},
      taskTombstones: [{ id: 't1', _deleted: true, updatedAt: 2000, eventId: 'DEL1' }]
    }
  };
  const out = api.protectLocalDirtyDays(localDays, mergedDays);
  assert.equal(out.d1.tasks.t1, undefined);
});

test('localDirty task wins when no tombstone and newer than remote cell', () => {
  const api = loadSafeApply();
  const localDays = {
    d1: {
      tasks: { t1: { s: 'done', updatedAt: 3000, _localDirty: true, eventId: 'L2' } }
    }
  };
  const mergedDays = {
    d1: {
      tasks: { t1: { s: 'missed', updatedAt: 1000, eventId: 'R1' } },
      taskTombstones: []
    }
  };
  const out = api.protectLocalDirtyDays(localDays, mergedDays);
  assert.equal(out.d1.tasks.t1.s, 'done');
});

test('localDirty loses when remote cell is newer and no tombstone', () => {
  const api = loadSafeApply();
  const localDays = {
    d1: {
      tasks: { t1: { s: 'done', updatedAt: 1000, _localDirty: true, eventId: 'L3' } }
    }
  };
  const mergedDays = {
    d1: {
      tasks: { t1: { s: 'missed', updatedAt: 5000, eventId: 'R2' } },
      taskTombstones: []
    }
  };
  const out = api.protectLocalDirtyDays(localDays, mergedDays);
  assert.equal(out.d1.tasks.t1.s, 'missed');
});
