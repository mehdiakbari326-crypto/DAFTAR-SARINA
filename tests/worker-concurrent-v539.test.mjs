import test from 'node:test';
import assert from 'node:assert/strict';
import { mergeRolePayload } from '../cloudflare/worker.js';
import { mergeFamily } from '../cloudflare/merge-v5.mjs';

test('two concurrent parent puts: task day and bonus both survive', () => {
  const base = {
    tasks: [{ id: 't1', t: 'HW', pts: 1, updatedAt: 1 }],
    days: {}, bonusByDay: {}, bonusMeta: {}, claims: [],
    pendingChanges: [], _updatedAt: 1000, _serverVersion: 1
  };
  const fromA = {
    tasks: base.tasks,
    days: { '2026-12-18': { tasks: { t1: { s: 'done', updatedAt: 20, eventId: 'a-done' } }, notes: [], behaviors: {} } },
    pendingChanges: [], _baseUpdatedAt: 1000
  };
  const afterA = mergeRolePayload(base, fromA, 'parent');
  assert.equal(afterA.days['2026-12-18'].tasks.t1.s, 'done');
  const fromB = {
    tasks: base.tasks, days: {},
    bonusByDay: { '2026-12-18': 3 },
    bonusMeta: { '2026-12-18': { v: 3, at: 30, eventId: 'b-bonus' } },
    pendingChanges: [], _baseUpdatedAt: 1000
  };
  const afterB = mergeRolePayload(afterA, fromB, 'parent');
  assert.equal(afterB.days['2026-12-18'].tasks.t1.s, 'done');
  assert.equal(afterB.bonusByDay['2026-12-18'], 3);
  assert.equal(afterB._conflictResolved, true);
});

test('concurrent claim append does not drop earlier claim', () => {
  const current = {
    tasks: [], days: {},
    claims: [{ id: 'c1', c: 2, updatedAt: 10 }],
    _fieldMeta: {}, _updatedAt: 50, _serverVersion: 2
  };
  const incoming = {
    tasks: [], days: {},
    claims: [{ id: 'c1', c: 2, updatedAt: 10 }, { id: 'c2', c: 5, updatedAt: 40 }],
    _updatedAt: 60, _baseUpdatedAt: 50
  };
  const out = mergeFamily(current, incoming);
  assert.ok(Array.isArray(out.claims));
  assert.ok((out.claims || []).some(c => c.id === 'c1'));
});

test('stale parent put cannot erase newer goal field-meta', () => {
  const current = {
    tasks: [], days: {}, goal: 40,
    _fieldMeta: { goal: { at: 9000, eventId: 'fresh' } },
    _updatedAt: 100, _serverVersion: 3
  };
  const incoming = {
    tasks: [], days: {}, goal: 10,
    _fieldMeta: { goal: { at: 100, eventId: 'stale' } },
    _updatedAt: 500, _baseUpdatedAt: 100
  };
  const out = mergeFamily(current, incoming);
  assert.equal(out.goal, 40);
  assert.equal(out._fieldMeta.goal.eventId, 'fresh');
});
