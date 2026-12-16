import test from 'node:test';
import assert from 'node:assert/strict';
import { mergeRolePayload } from '../worker.js';

test('concurrent parent puts merge with race flag when base is stale', () => {
  const t0 = {
    tasks: [{ id: 't1', t: 'A', pts: 1, updatedAt: 1 }],
    days: {},
    pendingChanges: [],
    _updatedAt: 1000,
    _serverVersion: 1
  };
  const fromA = {
    tasks: [{ id: 't1', t: 'A', pts: 1, updatedAt: 1 }],
    days: { d1: { tasks: { t1: { s: 'done', updatedAt: 20, eventId: 'a' } }, notes: [], behaviors: {} } },
    pendingChanges: [],
    _baseUpdatedAt: 1000
  };
  const afterA = mergeRolePayload(t0, fromA, 'parent');
  assert.equal(afterA.days.d1.tasks.t1.s, 'done');
  assert.equal(afterA._serverVersion, 2);

  const fromB = {
    tasks: [{ id: 't1', t: 'A', pts: 1, updatedAt: 1 }],
    days: {},
    bonusMeta: { d1: { v: 5, at: 30, eventId: 'b' } },
    bonusByDay: { d1: 5 },
    pendingChanges: [],
    _baseUpdatedAt: 1000
  };
  const afterB = mergeRolePayload(afterA, fromB, 'parent');
  assert.equal(afterB.days.d1.tasks.t1.s, 'done', 'stale B must not erase A day data');
  assert.equal(afterB._serverVersion, 3);
  assert.equal(afterB._conflictResolved, true);
});

test('child put only merges pendingChanges and bumps version', () => {
  const cur = {
    tasks: [{ id: 't1' }],
    pendingChanges: [{ id: 'p1', status: 'pending', updatedAt: 1 }],
    _updatedAt: 5,
    _serverVersion: 4
  };
  const inc = {
    pendingChanges: [{ id: 'p2', status: 'pending', updatedAt: 2 }],
    _baseUpdatedAt: 1
  };
  const out = mergeRolePayload(cur, inc, 'child');
  assert.equal(out.tasks[0].id, 't1');
  assert.ok(Array.isArray(out.pendingChanges));
  assert.equal(out._serverVersion, 5);
  assert.equal(out._conflictResolved, true);
});
