import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import vm from 'node:vm';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const mgr = readFileSync(join(root, 'theme-manager-v554.js'), 'utf8');
const nav = readFileSync(join(root, 'child-nav-v59.js'), 'utf8');
const index = readFileSync(join(root, 'index.html'), 'utf8');

test('manager v554 loaded; no 4s purge interval', () => {
  assert.match(index, /theme-manager-v554\.js/);
  assert.doesNotMatch(mgr, /setInterval\s*\(/);
  assert.match(mgr, /openHubOnce/);
  assert.match(mgr, /__themeHubOpenLock/);
});

test('child-nav does not open hub on theme', () => {
  const i = nav.indexOf("kind==='theme'");
  assert.ok(i >= 0);
  const slice = nav.slice(i, i + 220);
  assert.doesNotMatch(slice, /__themeHub546api/);
  assert.match(slice, /owned solely by theme-manager/);
});

test('normalizeThemeId executes for legacy ids', () => {
  const ctx = {
    window: { __themeHubOpenLock: false },
    document: {
      addEventListener(){},
      querySelectorAll(){ return []; },
      getElementById(){ return null; },
      documentElement: { setAttribute(){}, getAttribute(){ return ''; } }
    },
    localStorage: { getItem(){ return 'unicorn'; }, setItem(){} },
    setTimeout(fn){ try{fn();}catch(e){} return 0; },
    console: { log(){} },
    MutationObserver: function(){ this.observe=function(){}; }
  };
  ctx.window.document = ctx.document;
  vm.createContext(ctx);
  vm.runInContext(mgr, ctx);
  const api = ctx.window.__themeManager554api;
  assert.equal(api.normalizeThemeId('unicorn'), 'princess');
  assert.equal(api.normalizeThemeId('candy'), 'strawberry');
  assert.equal(api.normalizeThemeId('galaxy'), 'galaxy');
  assert.equal(api.normalizeThemeId('winter'), 'winter');
});

test('openHubOnce is idempotent under double call', () => {
  let opens = 0;
  const ctx = {
    window: {
      __themeHub546api: { open(){ opens++; } },
      __themeHubOpenLock: false
    },
    document: {
      addEventListener(){},
      querySelectorAll(){ return []; },
      getElementById(){ return null; },
      documentElement: { setAttribute(){}, getAttribute(){ return ''; } }
    },
    localStorage: { getItem(){ return null; }, setItem(){} },
    setTimeout(){ return 0; },
    console: { log(){} },
    MutationObserver: function(){ this.observe=function(){}; }
  };
  ctx.window.document = ctx.document;
  vm.createContext(ctx);
  vm.runInContext(mgr, ctx);
  ctx.window.__themeManager554api.openHubOnce();
  ctx.window.__themeManager554api.openHubOnce();
  assert.equal(opens, 1);
});
