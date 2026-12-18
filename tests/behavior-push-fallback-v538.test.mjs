/**
 * P1: Behavior Sync must push via fallback when __sarinaSync is absent.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import vm from 'node:vm';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = readFileSync(join(root, 'behavior-delete-v533.js'), 'utf8');

test('source has central queueBehaviorPush with core and hardPush fallbacks', () => {
  assert.match(src, /function queueBehaviorPush/);
  assert.match(src, /__sarinaCoreSync/);
  assert.match(src, /hardPush/);
  assert.match(src, /queueBehaviorPush\(\)/);
});

function load(opts){
  const pushes = [];
  const S = {
    posBehaviors: opts.pos || ['A', 'B'],
    negBehaviors: [],
    _v5Tombstones: {}
  };
  const ctx = {
    window: {},
    document: { addEventListener: () => {} },
    console: { log: () => {} },
    setTimeout: () => 0,
    setInterval: () => 0,
    S,
    hardPush: opts.hardPush ? function(){ pushes.push('hardPush'); } : undefined
  };
  ctx.window = ctx;
  ctx.window.SarinaV5Merge = { mergeArray: (l,r)=>r||l||[] };
  if (opts.sarinaSync) {
    ctx.window.__sarinaSync = { push: () => pushes.push('sarinaSync') };
  }
  if (opts.coreSync) {
    ctx.window.__sarinaCoreSync = { push: () => pushes.push('sarinaCoreSync') };
  }
  if (opts.stableCore) {
    ctx.window.__stableCore94api = { push: () => pushes.push('stableCore') };
  }
  vm.createContext(ctx);
  vm.runInContext(src, ctx);
  return { ctx, S, pushes };
}

test('applyAdd uses __sarinaCoreSync when __sarinaSync missing', () => {
  const { ctx, S, pushes } = load({ coreSync: true, sarinaSync: false });
  const api = ctx.window.__behaviorDelete533api;
  assert.ok(api && typeof api.applyAdd === 'function');
  assert.ok(api.queueBehaviorPush);
  const ok = api.applyAdd('posBehaviors', 'NEW');
  assert.equal(ok, true);
  assert.ok(S.posBehaviors.includes('NEW') || S.posBehaviors.some(x => String(x).includes('NEW')));
  assert.deepEqual(pushes, ['sarinaCoreSync']);
});

test('applyDelete uses hardPush when only hardPush exists', () => {
  const { ctx, pushes } = load({
    pos: ['A', 'B'],
    sarinaSync: false,
    coreSync: false,
    hardPush: true
  });
  const api = ctx.window.__behaviorDelete533api;
  const ok = api.applyDelete('posBehaviors', 0);
  assert.equal(ok, true);
  assert.deepEqual(pushes, ['hardPush']);
});

test('priority: __sarinaSync preferred over core and hardPush', () => {
  const { ctx, pushes } = load({
    sarinaSync: true,
    coreSync: true,
    hardPush: true
  });
  const path = ctx.window.__behaviorDelete533api.queueBehaviorPush();
  assert.equal(path, 'sarinaSync');
  assert.deepEqual(pushes, ['sarinaSync']);
});

test('priority: core over hardPush when sarinaSync absent', () => {
  const { ctx, pushes } = load({
    sarinaSync: false,
    coreSync: true,
    hardPush: true
  });
  const path = ctx.window.__behaviorDelete533api.queueBehaviorPush();
  assert.equal(path, 'sarinaCoreSync');
  assert.deepEqual(pushes, ['sarinaCoreSync']);
});

test('returns null when no push path available (no throw)', () => {
  const { ctx, pushes } = load({
    sarinaSync: false,
    coreSync: false,
    hardPush: false
  });
  const path = ctx.window.__behaviorDelete533api.queueBehaviorPush();
  assert.equal(path, null);
  assert.deepEqual(pushes, []);
});
