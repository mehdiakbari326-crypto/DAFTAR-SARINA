import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import vm from 'node:vm';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = readFileSync(join(root, 'local-wins-v534.js'), 'utf8');

test('local-wins module snapshots before applyRemote', () => {
  assert.match(src, /snapshot/);
  assert.match(src, /applyLocalWins/);
  assert.match(src, /__lw534/);
});

test('newer local goal survives remote overwrite path', () => {
  const S = {
    goal: 20,
    theme: 'purple',
    _fieldMeta: {
      goal: { at: 2000, eventId: 'local-goal' },
      theme: { at: 1000, eventId: 'local-theme' }
    }
  };
  const remote = {
    goal: 10,
    theme: 'blue',
    _fieldMeta: {
      goal: { at: 1000, eventId: 'remote-goal' },
      theme: { at: 3000, eventId: 'remote-theme' }
    }
  };
  const ctx = {
    window: {},
    S,
    console: { log: () => {} },
    setTimeout: () => 0,
    setInterval: () => 0
  };
  ctx.window = ctx;
  ctx.window.__stableCore94api = {
    applyRemote: function(r){
      S.goal = r.goal;
      S.theme = r.theme;
      return true;
    }
  };
  vm.createContext(ctx);
  vm.runInContext(src, ctx);
  ctx.window.__stableCore94api.applyRemote(remote);
  assert.equal(S.goal, 20);
  assert.equal(S.theme, 'blue');
});
