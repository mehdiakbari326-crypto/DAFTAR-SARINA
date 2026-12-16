import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import { mergeRolePayload } from '../cloudflare/worker.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

test('score-adjust setBonus writes eventId into bonusMeta and sticky', () => {
  const src = readFileSync(join(root, 'score-adjust-v95.js'), 'utf8');
  assert.match(src, /eventId:eventId/);
  assert.match(src, /function newEventId/);
});

test('client sends _baseServerVersion (sync-patch or fetch injector)', () => {
  const patch = readFileSync(join(root, 'sync-patch-v84.js'), 'utf8');
  let injector = '';
  try { injector = readFileSync(join(root, 'base-server-version-v529.js'), 'utf8'); } catch (e) {}
  const ok = /_baseServerVersion/.test(patch) || /_baseServerVersion/.test(injector);
  assert.equal(ok, true, 'expected _baseServerVersion in sync-patch-v84.js or base-server-version-v529.js');
});

test('worker race uses _serverVersion before _updatedAt', () => {
  const src = readFileSync(join(root, 'cloudflare/worker.js'), 'utf8');
  assert.match(src, /_baseServerVersion/);
  assert.match(src, /baseVer !== curVer/);
});

test('stale baseServerVersion marks conflictResolved and keeps merged days', () => {
  const cur = {
    tasks: [{ id: 't1', updatedAt: 1 }],
    days: { d1: { tasks: { t1: { s: 'done', updatedAt: 2, eventId: 'e1' } }, notes: [], behaviors: {} } },
    _updatedAt: 2000,
    _serverVersion: 5
  };
  const inc = {
    tasks: [{ id: 't1', updatedAt: 1 }],
    days: {},
    bonusMeta: { d1: { v: 3, at: 10, eventId: 'b1' } },
    _baseServerVersion: 4,
    _baseUpdatedAt: 1000
  };
  const out = mergeRolePayload(cur, inc, 'parent');
  assert.equal(out._conflictResolved, true);
  assert.equal(out._serverVersion, 6);
  assert.equal(out.days.d1.tasks.t1.s, 'done');
});
