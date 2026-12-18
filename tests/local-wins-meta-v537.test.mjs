import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import vm from 'node:vm';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = readFileSync(join(root, 'local-wins-v534.js'), 'utf8');

function boot(S, store){
  const ctx = {
    window: {},
    S,
    console: { log: () => {} },
    setTimeout: (fn) => { try { fn(); } catch(e){} return 0; },
    setInterval: () => 0,
    localStorage: {
      setItem(k, v){ store[k] = String(v); },
      getItem(k){ return store[k] || null; }
    }
  };
  ctx.window = ctx;
  ctx.window.__stableCore94api = {
    applyRemote: function(r){
      Object.keys(r).forEach(function(k){
        if(k === '_fieldMeta') return;
        S[k] = r[k];
      });
      if(r._fieldMeta) S._fieldMeta = JSON.parse(JSON.stringify(r._fieldMeta));
      store['daftar-sarina-v9'] = JSON.stringify({
        goal: S.goal, theme: S.theme, _fieldMeta: S._fieldMeta
      });
      return true;
    }
  };
  vm.createContext(ctx);
  vm.runInContext(src, ctx);
  return ctx;
}

test('source includes metaEqual and metadata-only restore path', () => {
  assert.match(src, /metaEqual/);
  assert.match(src, /metadata-only|meta-detect|!metaEqual/);
});

test('metadata-only: same value but older remote meta restores local meta + persist', () => {
  const store = {};
  const S = {
    goal: 20,
    theme: 'a',
    _fieldMeta: {
      goal: { at: 9000, eventId: 'local-new' },
      theme: { at: 100, eventId: 't0' }
    }
  };
  const remote = {
    goal: 20,
    theme: 'a',
    _fieldMeta: {
      goal: { at: 1000, eventId: 'remote-old' },
      theme: { at: 100, eventId: 't0' }
    }
  };
  const ctx = boot(S, store);
  ctx.window.__stableCore94api.applyRemote(remote);
  assert.equal(S.goal, 20);
  assert.equal(S._fieldMeta.goal.at, 9000, 'local meta must be restored');
  assert.equal(S._fieldMeta.goal.eventId, 'local-new');
  const saved = JSON.parse(store['daftar-sarina-v9']);
  assert.equal(saved._fieldMeta.goal.at, 9000, 'persisted meta is local');
  assert.equal(saved._fieldMeta.goal.eventId, 'local-new');
});

test('restart after metadata-only restore keeps local meta', () => {
  const store = {};
  const S = {
    goal: 5,
    _fieldMeta: { goal: { at: 50, eventId: 'L' } }
  };
  const remote = {
    goal: 5,
    _fieldMeta: { goal: { at: 10, eventId: 'R' } }
  };
  const ctx = boot(S, store);
  ctx.window.__stableCore94api.applyRemote(remote);
  const S2 = JSON.parse(store['daftar-sarina-v9']);
  assert.equal(S2.goal, 5);
  assert.equal(S2._fieldMeta.goal.eventId, 'L');
  assert.equal(S2._fieldMeta.goal.at, 50);
});
