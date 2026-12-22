import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import vm from 'node:vm';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const hubSrc = readFileSync(join(root, 'theme-hub-v546.js'), 'utf8');
const mgrSrc = readFileSync(join(root, 'theme-manager-v554.js'), 'utf8');

function makeDom(){
  const store = {};
  const bodyClass = new Set();
  const els = {};
  function el(id){
    if (els[id]) return els[id];
    const e = {
      id,
      style: { display: 'none' },
      dataset: {},
      innerHTML: '',
      querySelector(sel){
        if (sel === '#themeHub546' && this.innerHTML.includes('themeHub546')) return { id: 'themeHub546' };
        return null;
      },
      querySelectorAll(){ return []; },
      appendChild(){},
      setAttribute(){},
      getAttribute(){ return null; },
      closest(){ return null; },
      classList: { contains(){return false;}, add(){}, remove(){} },
      offsetParent: null
    };
    els[id] = e;
    return e;
  }
  const body = {
    classList: {
      add(c){ bodyClass.add(c); },
      remove(c){ bodyClass.delete(c); },
      contains(c){ return bodyClass.has(c); }
    },
    setAttribute(){},
    getAttribute(){ return ''; },
    appendChild(){},
    querySelectorAll(){ return []; }
  };
  const document = {
    body,
    documentElement: { setAttribute(){}, getAttribute(){ return ''; } },
    head: { appendChild(){} },
    getElementById(id){
      if (id === 'shThemePanel' || id === 'themeHubHost546' || id === 'shThemeOpen' || id === 'app') return el(id);
      return null;
    },
    querySelector(){ return null; },
    querySelectorAll(){ return []; },
    createElement(tag){
      return { tagName: tag, style: {}, id: '', textContent: '', setAttribute(){}, appendChild(){} };
    },
    addEventListener(){},
  };
  Object.defineProperty(el('shThemePanel'), 'offsetParent', {
    get(){ return this.style.display === 'none' ? null : {}; }
  });
  const windowObj = {
    __themeHubOpenLock: false,
    __themeHubOpenCount: 0,
    localStorage: {
      getItem(k){ return k in store ? store[k] : null; },
      setItem(k,v){ store[k]=String(v); },
      removeItem(k){ delete store[k]; }
    },
    document,
    console: { log(){} },
    setTimeout(fn){ try{ fn(); }catch(e){} return 0; },
    setInterval(){ return 0; },
    MutationObserver: function(){ return { observe(){}, disconnect(){} }; },
  };
  windowObj.window = windowObj;
  return { windowObj, document, bodyClass, el, store };
}

function loadModules(){
  const { windowObj, document, bodyClass, el, store } = makeDom();
  el('shThemePanel').style.display = 'none';
  const ctx = {
    window: windowObj,
    document,
    console: windowObj.console,
    setTimeout: windowObj.setTimeout,
    setInterval: windowObj.setInterval,
    localStorage: windowObj.localStorage,
    MutationObserver: windowObj.MutationObserver,
    S: { theme: 'princess' },
  };
  ctx.window = Object.assign(ctx.window, { document, localStorage: ctx.localStorage, S: ctx.S, console: ctx.console });
  vm.createContext(ctx);
  vm.runInContext(hubSrc, ctx);
  vm.runInContext(mgrSrc, ctx);
  return { ctx, bodyClass, el, store };
}

test('closeHub releases __themeHubOpenLock', () => {
  const { ctx } = loadModules();
  ctx.window.__themeHubOpenLock = true;
  ctx.window.__themeHub546api.close();
  assert.equal(ctx.window.__themeHubOpenLock, false);
});

test('open then close then open again succeeds', () => {
  const { ctx, bodyClass } = loadModules();
  const api = ctx.window.__themeManager554api;
  api.openHubOnce();
  assert.equal(bodyClass.has('theme-hub-open'), true);
  ctx.window.__themeHubOpenLock = true;
  ctx.window.__themeHub546api.close();
  assert.equal(bodyClass.has('theme-hub-open'), false);
  assert.equal(ctx.window.__themeHubOpenLock, false);
  api.openHubOnce();
  assert.equal(bodyClass.has('theme-hub-open'), true);
});

test('10 consecutive open/close cycles all succeed', () => {
  const { ctx, bodyClass } = loadModules();
  const api = ctx.window.__themeManager554api;
  for (let i = 0; i < 10; i++) {
    api.openHubOnce();
    assert.equal(bodyClass.has('theme-hub-open'), true, 'open #' + (i+1));
    ctx.window.__themeHub546api.close();
    assert.equal(bodyClass.has('theme-hub-open'), false, 'close #' + (i+1));
    assert.equal(ctx.window.__themeHubOpenLock, false, 'unlocked #' + (i+1));
  }
});

test('stuck lock with closed panel is recovered on next open', () => {
  const { ctx, bodyClass } = loadModules();
  ctx.window.__themeHubOpenLock = true;
  ctx.window.__themeHubOpenLockAt = Date.now(); // recent lock
  bodyClass.delete('theme-hub-open');
  ctx.window.__themeManager554api.openHubOnce();
  assert.equal(bodyClass.has('theme-hub-open'), true);
});

test('stuck lock even with age<400 recovers when panel not visible', () => {
  const { ctx, bodyClass } = loadModules();
  // Simulate: lock set 100ms ago, panel closed (DOM says closed)
  ctx.window.__themeHubOpenLock = true;
  ctx.window.__themeHubOpenLockAt = Date.now() - 100;
  bodyClass.delete('theme-hub-open');
  const api = ctx.window.__themeManager554api;
  api.openHubOnce();
  assert.equal(bodyClass.has('theme-hub-open'), true, 'must recover stuck lock');
});

test('theme apply + reopen still works', () => {
  const { ctx, bodyClass } = loadModules();
  const api = ctx.window.__themeManager554api;
  api.openHubOnce();
  ctx.window.__themeHub546api.apply('galaxy', { save: true });
  ctx.window.__themeHub546api.close();
  assert.equal(ctx.window.__themeHubOpenLock, false);
  api.openHubOnce();
  assert.equal(bodyClass.has('theme-hub-open'), true);
});

test('source: closeHub clears lock; openHubOnce recovers stuck lock', () => {
  assert.match(hubSrc, /__themeHubOpenLock\s*=\s*false/);
  assert.match(mgrSrc, /isHubPanelVisible|releaseHubLock/);
  assert.match(mgrSrc, /age < 400/);
  // 2nd condition must gate on visible, not lock alone
  assert.match(mgrSrc, /visible\s*&&\s*age\s*<\s*400/);
});

test('state machine syncs with DOM on isHubPanelVisible', () => {
  const { ctx, bodyClass } = loadModules();
  const api = ctx.window.__themeManager554api;
  assert.equal(api.getPanelState(), 'closed');
  api.openHubOnce();
  assert.equal(api.getPanelState(), 'open');
  assert.equal(bodyClass.has('theme-hub-open'), true);
  api.closeHubOnce();
  assert.equal(api.getPanelState(), 'closed');
  assert.equal(bodyClass.has('theme-hub-open'), false);
});
