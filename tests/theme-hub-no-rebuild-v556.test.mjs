import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import vm from 'node:vm';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const hub = readFileSync(join(root, 'theme-hub-v546.js'), 'utf8');
const home = readFileSync(join(root, 'home-layout-v48.js'), 'utf8');
const custom = readFileSync(join(root, 'theme-custom-v547.js'), 'utf8');
const guard = readFileSync(join(root, 'theme-hub-guard-v556.js'), 'utf8');
const index = readFileSync(join(root, 'index.html'), 'utf8');

test('guard loaded and prevents rebuild', () => {
  assert.match(index, /theme-hub-guard-v556\.js/);
  assert.match(guard, /__guard556/);
  assert.match(guard, /built && !opts\.force/);
});

test('render wrapper does not call openHub', () => {
  assert.match(hub, /Do NOT rebuild theme panel on render/);
  const m = hub.match(/render\.__themeHub546[\s\S]{0,400}/);
  assert.ok(m);
  assert.doesNotMatch(m[0], /openHub\s*\(/);
});

test('openHub skips rebuild when panel already built', () => {
  assert.match(hub, /opts\.force \|\| !panel\.dataset\.themeHub546/);
  assert.match(hub, /__themeHubBuildCount/);
});

test('home-layout no longer emits mascot controls', () => {
  assert.doesNotMatch(home, /id=\"shMascotOpen\"/);
  assert.doesNotMatch(home, /id=\"shMascotBtn\"/);
  assert.doesNotMatch(home, /id=\"shMascotPanel\"/);
});

test('theme-custom persists via writePrefs + saveProfile path', () => {
  assert.match(custom, /function writePrefs/);
  assert.match(custom, /saveProfile/);
  assert.match(custom, /schedulePersist/);
  assert.match(custom, /__themePrefsLastSave/);
});

test('openHub build count only on first/force build (vm)', () => {
  const store = {};
  const panel = {
    style: { display: 'none' },
    dataset: {},
    innerHTML: '',
    querySelector(sel){ return sel === '#themeHub546' && this.dataset.themeHub546 ? {} : null; }
  };
  const els = { shThemePanel: panel };
  const ctx = {
    window: { __themeHubBuildCount: 0 },
    document: {
      getElementById(id){ return els[id] || null; },
      createElement(){ return { id:'', style:{}, appendChild(){}, textContent:'' }; },
      head: { appendChild(){} },
      body: { classList: { add(){}, remove(){} }, setAttribute(){} },
      documentElement: { setAttribute(){}, getAttribute(){ return 'princess'; } },
      querySelectorAll(){ return []; },
      querySelector(){ return null; },
      addEventListener(){}
    },
    localStorage: {
      getItem(k){ return store[k] || null; },
      setItem(k,v){ store[k]=String(v); },
      removeItem(k){ delete store[k]; }
    },
    setTimeout(fn){ try{fn();}catch(e){} return 0; },
    console: { log(){} }
  };
  ctx.window.document = ctx.document;
  vm.createContext(ctx);
  vm.runInContext(hub, ctx);
  const api = ctx.window.__themeHub546api;
  assert.ok(api && api.open);
  api.open();
  api.open();
  assert.equal(ctx.window.__themeHubBuildCount, 1);
  assert.equal(panel.dataset.themeHub546, '1');
});
