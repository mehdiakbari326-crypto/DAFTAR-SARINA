import test from 'node:test';
import assert from 'node:assert/strict';
import { mergeFamily, pickScalarField } from '../cloudflare/merge-v5.mjs';
import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

test('pickScalarField prefers higher field meta timestamp', () => {
  const cur = { goal: 10, _fieldMeta: { goal: { at: 100, eventId: 'a' } }, _updatedAt: 500 };
  const inc = { goal: 20, _fieldMeta: { goal: { at: 200, eventId: 'b' } }, _updatedAt: 100 };
  const p = pickScalarField(cur, inc, 'goal');
  assert.equal(p.value, 20);
});

test('mergeFamily keeps older document goal when local field meta is newer', () => {
  const current = {
    tasks: [], days: {},
    goal: 12,
    _fieldMeta: { goal: { at: 3000, eventId: 'local' } },
    _updatedAt: 1000
  };
  const incoming = {
    tasks: [], days: {},
    goal: 99,
    _fieldMeta: { goal: { at: 1000, eventId: 'remote' } },
    _updatedAt: 9000
  };
  const out = mergeFamily(current, incoming);
  assert.equal(out.goal, 12);
  assert.equal(out._fieldMeta.goal.eventId, 'local');
});

test('sharedPayload includes _fieldMeta', () => {
  const src = readFileSync(join(root, 'sync-patch-v84.js'), 'utf8');
  assert.match(src, /_fieldMeta:clone\(S\._fieldMeta/);
});
