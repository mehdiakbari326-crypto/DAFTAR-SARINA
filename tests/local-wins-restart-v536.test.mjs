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
      if(r._fieldMeta) S._fieldMeta = r._fieldMeta;
      store['daftar-sarina-v9'] = JSON.stringify({
        goal: r.goal, theme: r.theme, name: r.name, _fieldMeta: r._fieldMeta
      });
      return true;
    }
  };
  vm.createContext(ctx);
  vm.runInContext(src, ctx);
  return ctx;
}

test('module exposes loadFromStorage and persistLocal', () => {
  assert.match(src, /loadFromStorage/);
  assert.match(src, /persistLocal/);
  assert.match(src, /daftar-sarina-backup-v9/);
});

test('restart after local-wins keeps winning goal from storage', () => {
  const store = {};
  const S = {
    goal: 25,
    theme: 'purple',
    name: 'sarina',
    _fieldMeta: {
      goal: { at: 5000, eventId: 'local-g' },
      theme: { at: 1000, eventId: 'local-t' }
    }
  };
  const remote = {
    goal: 10,
    theme: 'blue',
    name: 'remote',
    _fieldMeta: {
      goal: { at: 1000, eventId: 'remote-g' },
      theme: { at: 9000, eventId: 'remote-t' }
    }
  };
  const ctx = boot(S, store);
  ctx.window.__stableCore94api.applyRemote(remote);
  assert.equal(S.goal, 25, 'local goal wins in memory');
  assert.equal(S.theme, 'blue', 'newer remote theme wins');
  const saved = JSON.parse(store['daftar-sarina-v9']);
  assert.equal(saved.goal, 25, 'storage has local goal');
  assert.ok(saved._fieldMeta && saved._fieldMeta.goal);
  assert.equal(saved._fieldMeta.goal.at, 5000);
  const S2 = JSON.parse(store['daftar-sarina-v9']);
  assert.equal(S2.goal, 25, 'after restart goal still local-wins');
  assert.equal(S2.theme, 'blue', 'after restart theme is remote winner');
});

test('loadFromStorage API returns persisted object', () => {
  const store = {};
  const S = {
    goal: 7,
    _fieldMeta: { goal: { at: 9, eventId: 'x' } }
  };
  const remote = {
    goal: 1,
    _fieldMeta: { goal: { at: 1, eventId: 'y' } }
  };
  const ctx = boot(S, store);
  ctx.window.__stableCore94api.applyRemote(remote);
  const api = ctx.window.__localWins534api;
  assert.ok(api && typeof api.loadFromStorage === 'function');
  const loaded = api.loadFromStorage();
  assert.ok(loaded);
  assert.equal(loaded.goal, 7);
});
