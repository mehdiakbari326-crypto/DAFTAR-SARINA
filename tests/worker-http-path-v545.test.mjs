import test from 'node:test';
import assert from 'node:assert/strict';
import { mergeRolePayload, resolveRole, authDiagnostic, isWorkerReady } from '../cloudflare/worker.js';

const PARENT = 'p'.repeat(64);
const CHILD = 'c'.repeat(64);
const env = { FAMILY_PARENT_TOKEN: PARENT, FAMILY_CHILD_TOKEN: CHILD, REQUIRE_LEGACY_IMPORT: 'false', ALLOW_EMPTY_INITIALIZE: 'true' };

function makeFamilyDO() {
  let payload = null;
  return {
    get() { return payload ? JSON.parse(JSON.stringify(payload)) : null; },
    async put(role, incoming) {
      const current = payload || {};
      const saved = mergeRolePayload(current, incoming, role);
      payload = saved;
      return JSON.parse(JSON.stringify(saved));
    }
  };
}

function authReq(token) {
  return new Request('https://example.test/family/sarina', {
    headers: { Authorization: 'Bearer ' + token }
  });
}

test('HTTP-path auth: parent/child accepted, bad token rejected', () => {
  assert.equal(resolveRole(authReq(PARENT), env), 'parent');
  assert.equal(resolveRole(authReq(CHILD), env), 'child');
  assert.equal(resolveRole(authReq('x'.repeat(64)), env), '');
  const diag = authDiagnostic(authReq(PARENT), env);
  assert.equal(diag.check, 'MATCH');
  assert.equal(JSON.stringify(diag).includes(PARENT), false);
});

test('DO-style sequential parent puts: health intentional clear survives stale non-empty', async () => {
  const do_ = makeFamilyDO();
  await do_.put('parent', {
    healthItems: [{ id: 'soda', title: 'soda', lastDate: '2026-12-01', lastDateAt: 100, updatedAt: 100 }],
    _baseUpdatedAt: 0
  });
  let state = await do_.put('parent', {
    healthItems: [{ id: 'soda', title: 'soda', lastDate: '', lastDateAt: 300, updatedAt: 300 }],
    _baseUpdatedAt: do_.get()._updatedAt
  });
  assert.equal(state.healthItems[0].lastDate, '');
  assert.equal(state.healthItems[0].lastDateAt, 300);
  state = await do_.put('parent', {
    healthItems: [{ id: 'soda', title: 'soda', lastDate: '2026-12-01', lastDateAt: 100, updatedAt: 999 }],
    _baseUpdatedAt: 1
  });
  assert.equal(state.healthItems[0].lastDate, '', 'cleared date must survive stale parent put');
  assert.equal(state.healthItems[0].lastDateAt, 300);
});

test('DO-style goal conflict: higher meta at wins across two parent puts', async () => {
  const do_ = makeFamilyDO();
  await do_.put('parent', {
    goal: 10,
    _fieldMeta: { goal: { at: 100, eventId: 'a' } },
    _baseUpdatedAt: 0
  });
  let state = await do_.put('parent', {
    goal: 40,
    _fieldMeta: { goal: { at: 200, eventId: 'b' } },
    _baseUpdatedAt: do_.get()._updatedAt
  });
  assert.equal(state.goal, 40);
  state = await do_.put('parent', {
    goal: 10,
    _fieldMeta: { goal: { at: 100, eventId: 'a' } },
    _baseUpdatedAt: 1
  });
  assert.equal(state.goal, 40);
});

test('child put cannot overwrite healthItems via HTTP-path merge', async () => {
  const do_ = makeFamilyDO();
  await do_.put('parent', {
    healthItems: [{ id: 'h1', lastDate: '2026-12-05', lastDateAt: 50, updatedAt: 50 }],
    pendingChanges: [],
    _baseUpdatedAt: 0
  });
  const state = await do_.put('child', {
    healthItems: [{ id: 'h1', lastDate: '', lastDateAt: 999, updatedAt: 999 }],
    pendingChanges: [{ id: 'p1', type: 'mark', status: 'pending', updatedAt: 1, payload: { k: '2026-12-19', id: 't1' } }],
    _baseUpdatedAt: 1
  });
  const h = (state.healthItems || []).find(x => x && x.id === 'h1');
  if (h) {
    assert.notEqual(h.lastDateAt, 999, 'child must not force health clear');
  }
  assert.ok(Array.isArray(state.pendingChanges));
});

test('worker ready gate after parent initialize', () => {
  assert.equal(isWorkerReady({ initialized: false }, env), false);
  assert.equal(isWorkerReady({ initialized: true, legacyImported: false }, env), true);
});
