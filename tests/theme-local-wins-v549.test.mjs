import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import vm from 'node:vm';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const custom = readFileSync(join(root, 'theme-custom-v547.js'), 'utf8');
const settings = readFileSync(join(root, 'settings-field-meta-v528.js'), 'utf8');

test('observer skips work while rendering and only reacts to hub open', () => {
  assert.match(custom, /if \(rendering\) return/);
  assert.match(custom, /lastHubSeen/);
  assert.match(custom, /lastRenderKey/);
  assert.doesNotMatch(custom, /S\.themePrefs\s*=\s*remote\.themePrefs/);
});

test('setPref schedules persist (not only save:false)', () => {
  assert.match(custom, /schedulePersist/);
  assert.match(custom, /visibilitychange/);
  assert.match(custom, /writePrefs\(readPrefs\(\),\s*\{\s*save:\s*true/);
});

test('settings never applies remote themePrefs', () => {
  assert.match(settings, /themePrefs is device-local/);
  const watch = settings.slice(settings.indexOf('function watchScalars'));
  assert.doesNotMatch(watch, /themePrefs/);
  assert.doesNotMatch(settings, /S\.themePrefs\s*=\s*remote/);
});

test('real applyRemote chain keeps local themePrefs (settings mergeScalars)', () => {
  const ls = {};
  const S = {
    theme: 'princess',
    themePrefs: { accent: '#FF6BCB', bg: '', radius: 16, decor: 'none', anim: 'low' },
    _fieldMeta: { themePrefs: { at: 100, eventId: 'local-pink' }, theme: { at: 100, eventId: 't1' } },
    goal: 10
  };
  const remote = {
    theme: 'ocean',
    themePrefs: { accent: '#0EA5E9', bg: '#F0F9FF', radius: 22, decor: 'stars', anim: 'high' },
    _fieldMeta: { themePrefs: { at: 999, eventId: 'remote-blue' }, theme: { at: 999, eventId: 't2' }, goal: { at: 999, eventId: 'g2' } },
    goal: 99
  };
  const api = {
    applyRemote: function(r){
      if (r && r.goal != null) S.goal = r.goal;
      return true;
    }
  };
  const ctx = {
    window: { __stableCore94api: api },
    document: {
      documentElement: {},
      body: { setAttribute(){}, classList: { add(){}, remove(){} } },
      head: { appendChild(){} },
      getElementById(){ return null; },
      querySelector(){ return null; },
      querySelectorAll(){ return []; },
      addEventListener(){},
      createElement(){ return { id:'', style:{}, textContent:'' }; },
      visibilityState: 'visible'
    },
    localStorage: {
      getItem(k){ return Object.prototype.hasOwnProperty.call(ls,k)?ls[k]:null; },
      setItem(k,v){ ls[k]=String(v); },
      removeItem(k){ delete ls[k]; }
    },
    S,
    console: { log(){} },
    setTimeout: (fn)=>{ try{fn();}catch(e){} return 0; },
    setInterval: ()=>0,
    clearTimeout: ()=>{},
    MutationObserver: function(){ this.observe=function(){}; }
  };
  ctx.window = Object.assign(ctx.window, { document: ctx.document, localStorage: ctx.localStorage });
  vm.createContext(ctx);
  vm.runInContext(settings, ctx);
  assert.equal(typeof api.applyRemote, 'function');
  api.applyRemote(remote);
  assert.equal(S.themePrefs.accent, '#FF6BCB');
});

test('renderCustomSection is skipped when prefs key unchanged', () => {
  assert.match(custom, /if \(!force && sec && lastRenderKey === key\) return/);
});
