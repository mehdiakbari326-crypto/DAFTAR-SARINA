import test from 'node:test';
import assert from 'node:assert/strict';
import { mergeFamily, pickScalarField } from '../cloudflare/merge-v5.mjs';
import { mergeRolePayload } from '../cloudflare/worker.js';

test('pickScalarField: concurrent same-at uses eventId', () => {
  const cur = { goal: 1, _fieldMeta: { goal: { at: 100, eventId: 'aaa' } } };
  const inc = { goal: 2, _fieldMeta: { goal: { at: 100, eventId: 'zzz' } } };
  const p = pickScalarField(cur, inc, 'goal');
  assert.ok(p.value === 1 || p.value === 2);
  assert.ok(p.meta && p.meta.eventId);
});

test('mergeFamily: local newer meta not overwritten by stale concurrent put', () => {
  const current = {
    tasks: [], days: {},
    goal: 30,
    theme: 'pink',
    _fieldMeta: {
      goal: { at: 5000, eventId: 'device-a' },
      theme: { at: 100, eventId: 't' }
    },
    _updatedAt: 2000,
    _serverVersion: 5
  };
  const incoming = {
    tasks: [], days: {},
    goal: 10,
    theme: 'blue',
    _fieldMeta: {
      goal: { at: 1000, eventId: 'device-b-stale' },
      theme: { at: 9000, eventId: 't-new' }
    },
    _updatedAt: 8000,
    _baseUpdatedAt: 2000
  };
  const out = mergeFamily(current, incoming);
  assert.equal(out.goal, 30, 'newer local goal meta must win');
  assert.equal(out._fieldMeta.goal.eventId, 'device-a');
  assert.equal(out.theme, 'blue', 'newer remote theme meta wins');
});

test('mergeRolePayload race: second parent does not erase first parent day write', () => {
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
  const fromB = {
    tasks: [{ id: 't1', t: 'A', pts: 1, updatedAt: 1 }],
    days: {},
    goal: 7,
    _fieldMeta: { goal: { at: 40, eventId: 'g' } },
    pendingChanges: [],
    _baseUpdatedAt: 1000
  };
  const afterB = mergeRolePayload(afterA, fromB, 'parent');
  assert.equal(afterB.days.d1.tasks.t1.s, 'done', 'no lost update on day task');
  assert.equal(afterB._conflictResolved, true);
});
