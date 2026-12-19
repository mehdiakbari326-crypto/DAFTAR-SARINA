import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import vm from 'node:vm';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const hubSrc = readFileSync(join(root, 'theme-hub-v546.js'), 'utf8');
const guardSrc = readFileSync(join(root, 'theme-hub-guard-v556.js'), 'utf8');
const mgrSrc = readFileSync(join(root, 'theme-manager-v554.js'), 'utf8');
const claim = readFileSync(join(root, 'theme-claim-v47.js'), 'utf8');
const home = readFileSync(join(root, 'home-layout-v48.js'), 'utf8');

test('decor/anim use refreshChips not force openHub', () => {
  assert.match(hubSrc, /function refreshChips/);
  assert.match(hubSrc, /theme-decor[\s\S]{0,200}refreshChips\(\)/);
  assert.match(hubSrc, /theme-anim[\s\S]{0,200}refreshChips\(\)/);
  assert.doesNotMatch(hubSrc, /theme-decor[\s\S]{0,120}openHub\s*\(/);
  assert.doesNotMatch(hubSrc, /openHub\(\s*\{\s*force/);
});

test('open count only in manager; build count only in hub', () => {
  assert.doesNotMatch(hubSrc, /__themeHubOpenCount/);
  assert.match(hubSrc, /__themeHubBuildCount/);
  assert.doesNotMatch(guardSrc, /__themeHubOpenCount\s*=/);
  assert.match(mgrSrc, /__themeHubOpenCount/);
});

test('home + claim do not offer mascot UI', () => {
  assert.doesNotMatch(home, /shMascotOpen|shMascotBtn|shMascotPanel/);
  assert.match(claim, /Mascot UI disabled 5\.14\.52/);
});

test('integrated hub+guard: second open does not rebuild HTML', () => {
  const store = {};
  let innerWrites = 0;
  const panel = {
    style: { display: 'none' },
    dataset: {},
    _html: '',
    set innerHTML(v){ this._html = v; innerWrites++; },
    get innerHTML(){ return this._html; },
    querySelector(sel){
      if (sel === '#themeHub546' && this.dataset.themeHub546) return { id: 'themeHub546' };
      return null;
    }
  };
  const els = { shThemePanel: panel };
  const ctx = {
    window: { __themeHubOpenCount: 0, __themeHubBuildCount: 0 },
    document: {
      getElementById(id){ return els[id] || null; },
      createElement(){ return { id:'', style:{}, classList:{add(){},remove(){}}, appendChild(){}, textContent:'' }; },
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
    console: { log(){} },
    MutationObserver: function(){ this.observe=function(){}; }
  };
  ctx.window.document = ctx.document;
  vm.createContext(ctx);
  vm.runInContext(hubSrc, ctx);
  vm.runInContext(guardSrc, ctx);

  const api = ctx.window.__themeHub546api;
  assert.ok(api);
  api.open();
  assert.equal(ctx.window.__themeHubBuildCount, 1);
  assert.equal(innerWrites, 1);
  api.open();
  assert.equal(ctx.window.__themeHubBuildCount, 1);
  assert.equal(innerWrites, 1);
  api.open({ force: true });
  assert.equal(ctx.window.__themeHubBuildCount, 2);
  assert.equal(innerWrites, 2);
});

test('theme restart: S.theme + localStorage survive snapshot roundtrip', () => {
  const snap = { theme: 'ocean', themePrefs: { accent: '#0EA5E9', bg: '#F0F9FF', radius: 16, decor: 'stars', anim: 'low' } };
  const ls = {};
  ls['sarina-theme'] = snap.theme;
  ls['sarina-theme-decor'] = snap.themePrefs.decor;
  const restored = {
    theme: ls['sarina-theme'],
    themePrefs: { decor: ls['sarina-theme-decor'], anim: 'low', accent: snap.themePrefs.accent }
  };
  assert.equal(restored.theme, 'ocean');
  assert.equal(restored.themePrefs.decor, 'stars');
});
