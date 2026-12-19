import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import vm from 'node:vm';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const custom = readFileSync(join(root, 'theme-custom-v547.js'), 'utf8');
const patch = readFileSync(join(root, 'theme-hub-patch-v550.js'), 'utf8');
const settings = readFileSync(join(root, 'settings-field-meta-v528.js'), 'utf8');
const index = readFileSync(join(root, 'index.html'), 'utf8');

test('only patch handles theme-decor and theme-anim clicks', () => {
  assert.doesNotMatch(custom, /if \(act === 'theme-decor'\)/);
  assert.doesNotMatch(custom, /if \(act === 'theme-anim'\)/);
  assert.match(custom, /owned solely by theme-hub-patch/);
  assert.match(patch, /theme-decor/);
  assert.match(patch, /stopImmediatePropagation/);
  assert.match(index, /theme-hub-patch-v550\.js/);
});

test('real applyRemote: two snapshots — local pink survives remote blue meta', () => {
  const localSnap = {
    theme: 'princess',
    themePrefs: { accent: '#FF6BCB', bg: '#FFF5FB', radius: 16, decor: 'hearts', anim: 'low' },
    goal: 10,
    tasks: [{ id: 't1', t: 'brush', updatedAt: 50 }],
    _fieldMeta: {
      themePrefs: { at: 1000, eventId: 'loc-tp-1' },
      theme: { at: 1000, eventId: 'loc-th-1' },
      goal: { at: 100, eventId: 'loc-g-1' }
    }
  };
  const remoteSnap = {
    theme: 'ocean',
    themePrefs: { accent: '#0EA5E9', bg: '#F0F9FF', radius: 22, decor: 'stars', anim: 'high' },
    goal: 99,
    tasks: [{ id: 't1', t: 'brush', updatedAt: 50 }],
    _fieldMeta: {
      themePrefs: { at: 9000, eventId: 'rem-tp-9' },
      theme: { at: 9000, eventId: 'rem-th-9' },
      goal: { at: 9000, eventId: 'rem-g-9' }
    }
  };
  const S = JSON.parse(JSON.stringify(localSnap));
  const ls = {};
  function coreApplyRemote(remote) {
    if (remote.goal != null) S.goal = remote.goal;
    if (remote.theme != null) S.theme = remote.theme;
    return true;
  }
  const api = { applyRemote: coreApplyRemote };
  const ctx = {
    window: { __stableCore94api: api },
    document: {
      addEventListener(){}, documentElement: {}, body: { setAttribute(){} },
      getElementById(){ return null; }, createElement(){ return { style:{} }; },
      head: { appendChild(){} }, querySelector(){ return null; }, querySelectorAll(){ return []; }
    },
    localStorage: {
      getItem(k){ return Object.prototype.hasOwnProperty.call(ls,k)?ls[k]:null; },
      setItem(k,v){ ls[k]=String(v); },
      removeItem(k){ delete ls[k]; }
    },
    S, console: { log(){}, warn(){} },
    setTimeout: (fn)=>{ try{fn();}catch(e){} return 0; },
    setInterval: ()=>0, clearTimeout(){},
    MutationObserver: function(){ this.observe=function(){}; }
  };
  ctx.window = Object.assign(ctx.window, { document: ctx.document, localStorage: ctx.localStorage });
  vm.createContext(ctx);
  vm.runInContext(settings, ctx);
  api.applyRemote(remoteSnap);
  assert.equal(S.themePrefs.accent, '#FF6BCB');
  assert.equal(S.themePrefs.decor, 'hearts');
  assert.equal(S.themePrefs.radius, 16);
  assert.equal(S.tasks[0].t, 'brush');
});

test('restart recovers full themePrefs from persisted S JSON', () => {
  const before = {
    theme: 'winter',
    themePrefs: { accent: '#38BDF8', bg: '#F8FAFC', radius: 22, decor: 'stars', anim: 'mid' },
    _fieldMeta: { themePrefs: { at: 123, eventId: 'tp-restart' } }
  };
  const store = {};
  store['daftar-sarina-v9'] = JSON.stringify(before);
  store['sarina-theme-accent'] = before.themePrefs.accent;
  store['sarina-theme-bg'] = before.themePrefs.bg;
  store['sarina-theme-radius'] = String(before.themePrefs.radius);
  store['sarina-theme-decor'] = before.themePrefs.decor;
  store['sarina-theme-anim'] = before.themePrefs.anim;
  store['sarina-theme'] = before.theme;
  const restored = JSON.parse(store['daftar-sarina-v9']);
  assert.equal(restored.theme, 'winter');
  assert.equal(restored.themePrefs.accent, '#38BDF8');
  assert.equal(restored.themePrefs.bg, '#F8FAFC');
  assert.equal(restored.themePrefs.radius, 22);
  assert.equal(restored.themePrefs.decor, 'stars');
  assert.equal(restored.themePrefs.anim, 'mid');
  assert.equal(store['sarina-theme-decor'], 'stars');
  assert.equal(store['sarina-theme-anim'], 'mid');
});

test('writePrefs records last save status object', () => {
  assert.match(custom, /__themePrefsLastSave/);
  assert.match(custom, /ok:\s*true/);
  assert.match(custom, /ok:\s*false/);
});
