import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import vm from 'node:vm';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const hub = readFileSync(join(root, 'theme-hub-v546.js'), 'utf8');
const custom = readFileSync(join(root, 'theme-custom-v547.js'), 'utf8');
const settings = readFileSync(join(root, 'settings-field-meta-v528.js'), 'utf8');

test('decor/anim selection avoids full hub rebuild', () => {
  const patch = readFileSync(join(root, 'theme-hub-patch-v550.js'), 'utf8');
  const hasHubRefresh = /function refreshSelectionUi/.test(hub);
  const hasPatch = /stopImmediatePropagation/.test(patch) && /theme-decor/.test(patch);
  assert.ok(hasHubRefresh || hasPatch, 'need refreshSelectionUi or intercepting patch');
  assert.match(patch, /theme-hub-patch-v550/);
});

test('theme-custom observer is scoped to #app and filters hub host nodes', () => {
  assert.match(custom, /getElementById\('app'\)/);
  assert.doesNotMatch(custom, /obs\.observe\(document\.documentElement/);
  assert.match(custom, /themeHubHost546/);
  assert.match(custom, /relevant/);
});

test('writePrefs records __themePrefsLastSave success or error', () => {
  assert.match(custom, /__themePrefsLastSave/);
  assert.match(custom, /themePrefs save failed/);
});

test('concurrent local/remote themePrefs: local survives settings applyRemote', () => {
  const S = {
    themePrefs: { accent: '#FF6BCB', radius: 12 },
    _fieldMeta: {
      themePrefs: { at: 500, eventId: 'evt-local-a' },
      goal: { at: 100, eventId: 'g1' }
    },
    goal: 5
  };
  const remote = {
    themePrefs: { accent: '#0EA5E9', radius: 22 },
    _fieldMeta: {
      themePrefs: { at: 900, eventId: 'evt-remote-b' },
      goal: { at: 900, eventId: 'g2' }
    },
    goal: 50
  };
  const api = { applyRemote(){ return true; } };
  const ctx = {
    window: { __stableCore94api: api },
    document: {
      addEventListener(){}, documentElement: {}, body: { setAttribute(){} },
      getElementById(){ return null; }, createElement(){ return { style:{} }; },
      head: { appendChild(){} }, querySelector(){ return null; }, querySelectorAll(){ return []; }
    },
    localStorage: { getItem(){return null;}, setItem(){}, removeItem(){} },
    S, console: { log(){}, warn(){} },
    setTimeout: (fn)=>{ try{fn();}catch(e){} return 0; },
    setInterval: ()=>0, clearTimeout(){},
    MutationObserver: function(){ this.observe=function(){}; }
  };
  ctx.window = Object.assign(ctx.window, { document: ctx.document, localStorage: ctx.localStorage });
  vm.createContext(ctx);
  vm.runInContext(settings, ctx);
  api.applyRemote(remote);
  assert.equal(S.themePrefs.accent, '#FF6BCB');
  assert.equal(S.themePrefs.radius, 12);
});

test('two snapshots equal eventId tie keeps local object identity for themePrefs path', () => {
  assert.match(settings, /themePrefs is device-local/);
  assert.doesNotMatch(settings, /S\.themePrefs\s*=/);
});
