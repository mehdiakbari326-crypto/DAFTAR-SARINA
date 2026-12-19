import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import vm from 'node:vm';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = readFileSync(join(root, 'enhance-period-v534.js'), 'utf8');

test('enhance-period uses patching guard and no 2s poll', () => {
  assert.match(src, /var patching = false/);
  assert.match(src, /if \(patching\) return/);
  assert.doesNotMatch(src, /setInterval\([^,]+,\s*2000\)/);
  assert.match(src, /15000/);
});

test('simulated observer does not recurse when setText mutates DOM', () => {
  let patchCount = 0;
  let patching = false;
  const calls = [];

  function setText(el, text) {
    if (el.textContent === text) return;
    el.textContent = text;
    onMutate();
  }

  function patchDom() {
    if (patching) return;
    patching = true;
    patchCount++;
    try {
      const gold = { textContent: '0' };
      setText(gold, '5');
      setText(gold, '5');
    } finally {
      patching = false;
    }
  }

  function onMutate() {
    if (patching) {
      calls.push('skipped-while-patching');
      return;
    }
    calls.push('would-patch');
    patchDom();
  }

  patchDom();
  assert.equal(patchCount, 1);
  assert.ok(calls.includes('skipped-while-patching'));
  assert.equal(calls.filter(c => c === 'would-patch').length, 0);
});

test('module installs without throwing in vm sandbox', () => {
  const ctx = {
    window: {},
    document: {
      body: {},
      querySelector: () => null,
      querySelectorAll: () => [],
      addEventListener: () => {},
      getElementById: () => null
    },
    MutationObserver: function () {
      this.observe = () => {};
      this.disconnect = () => {};
    },
    setTimeout: (fn) => { try { fn(); } catch (e) {} return 0; },
    setInterval: () => 0,
    console: { log: () => {} },
    S: { claims: [], days: {}, bonusByDay: {}, bonusMeta: {} },
    lifetimeScore: () => 0,
    safeAvailable: () => 0,
    monthScore: () => 0,
    faSafe: (x) => String(x)
  };
  ctx.window = Object.assign(ctx.window, ctx);
  vm.createContext(ctx);
  assert.doesNotThrow(() => vm.runInContext(src, ctx));
});
