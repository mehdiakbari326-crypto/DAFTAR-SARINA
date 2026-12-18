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
  assert.match(src, /queueBehaviorPush\(/);
  assert.match(src, /coalesced|BEH_PUSH_COALESCE/);
});

function load(opts){
  const pushes = [];
  const timers = [];
  const S = {
    posBehaviors: opts.pos || ['A', 'B'],
    negBehaviors: [],
    _v5Tombstones: {}
  };
  const ctx = {
    window: {},
    document: { addEventListener: () => {} },
    console: { log: () => {} },
    setTimeout: (fn, ms) => { timers.push({fn, ms}); return timers.length; },
    clearTimeout: () => {},
    setInterval: () => 0,
    Date,
    S,
    hardPush: opts.hardPush ? function(){ pushes.push('hardPush'); } : undefined
  };
  ctx.window = ctx;
  ctx.window.SarinaV5Merge = { mergeArray: (l,r)=>r||l||[] };
  if (opts.sarinaSync) ctx.window.__sarinaSync = { push: () => pushes.push('sarinaSync') };
  if (opts.coreSync) ctx.window.__sarinaCoreSync = { push: () => pushes.push('sarinaCoreSync') };
  if (opts.stableCore) ctx.window.__stableCore94api = { push: () => pushes.push('stableCore') };
  vm.createContext(ctx);
  vm.runInContext(src, ctx);
  return { ctx, S, pushes, timers };
}

test('applyAdd uses __sarinaCoreSync when __sarinaSync missing', () => {
  const { ctx, S, pushes } = load({ coreSync: true, sarinaSync: false });
  const api = ctx.window.__behaviorDelete533api;
  assert.equal(api.applyAdd('posBehaviors', 'NEW'), true);
  assert.ok(S.posBehaviors.includes('NEW'));
  assert.deepEqual(pushes, ['sarinaCoreSync']);
});

test('applyDelete uses hardPush when only hardPush exists', () => {
  const { ctx, pushes } = load({ pos: ['A', 'B'], sarinaSync: false, coreSync: false, hardPush: true });
  assert.equal(ctx.window.__behaviorDelete533api.applyDelete('posBehaviors', 0), true);
  assert.deepEqual(pushes, ['hardPush']);
});

test('priority: __sarinaSync preferred over core and hardPush', () => {
  const { ctx, pushes } = load({ sarinaSync: true, coreSync: true, hardPush: true });
  assert.equal(ctx.window.__behaviorDelete533api.queueBehaviorPush(), 'sarinaSync');
  assert.deepEqual(pushes, ['sarinaSync']);
});

test('priority: core over hardPush when sarinaSync absent', () => {
  const { ctx, pushes } = load({ sarinaSync: false, coreSync: true, hardPush: true });
  assert.equal(ctx.window.__behaviorDelete533api.queueBehaviorPush(), 'sarinaCoreSync');
  assert.deepEqual(pushes, ['sarinaCoreSync']);
});

test('returns null when no push path available (no throw)', () => {
  const { ctx, pushes } = load({ sarinaSync: false, coreSync: false, hardPush: false });
  assert.equal(ctx.window.__behaviorDelete533api.queueBehaviorPush(), null);
  assert.deepEqual(pushes, []);
});

test('rapid second queueBehaviorPush is coalesced (no double push)', () => {
  const { ctx, pushes } = load({ sarinaSync: true });
  const api = ctx.window.__behaviorDelete533api;
  assert.equal(api.queueBehaviorPush(), 'sarinaSync');
  assert.equal(api.queueBehaviorPush(), 'coalesced');
  assert.deepEqual(pushes, ['sarinaSync']);
});
