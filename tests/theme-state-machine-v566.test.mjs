import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import vm from 'node:vm';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const mgrSrc = readFileSync(join(root, 'theme-manager-v554.js'), 'utf8');
const hubSrc = readFileSync(join(root, 'theme-hub-v546.js'), 'utf8');
const devSrc = readFileSync(join(root, 'theme-device-v564.js'), 'utf8');
const busSrc = readFileSync(join(root, 'theme-panel-bus-v563.js'), 'utf8');

test('manager has applyFinalAppearance coordinator', () => {
  assert.match(mgrSrc, /applyFinalAppearance/);
  assert.match(mgrSrc, /Family theme|family theme/i);
});

test('hub single boot — no 8x tick loop', () => {
  assert.match(hubSrc, /bootOnce|state\.booted/);
  assert.doesNotMatch(hubSrc, /\+\+n < 8/);
  assert.doesNotMatch(hubSrc, /if \(\+\+n < 8\)/);
});

test('hub does NOT handle theme-pick or theme-close (sole manager owner)', () => {
  assert.doesNotMatch(hubSrc, /act === 'theme-pick'[\s\S]{0,120}apply/);
  assert.doesNotMatch(hubSrc, /act === 'theme-close'[\s\S]{0,80}closeHub/);
  assert.doesNotMatch(hubSrc, /act === 'theme-save'/);
  assert.match(hubSrc, /intentionally NOT handled here|UI-only/);
  assert.match(hubSrc, /External theme open owned solely by theme-manager/);
});

test('manager owns theme-pick with stopImmediatePropagation', () => {
  assert.match(mgrSrc, /act === 'theme-pick'/);
  assert.match(mgrSrc, /stopImmediatePropagation/);
  assert.match(mgrSrc, /pickTheme/);
});

test('device overlay never sets data-theme', () => {
  assert.match(devSrc, /applyOverlayPrefs/);
  // applyOverlayPrefs body must not assign data-theme
  const i = devSrc.indexOf('function applyOverlayPrefs');
  assert.ok(i >= 0);
  const body = devSrc.slice(i, i + 900);
  assert.doesNotMatch(body, /setAttribute\(\s*['\"]data-theme['\"]/);
  assert.doesNotMatch(devSrc, /saveProfile/);
  assert.doesNotMatch(devSrc, /_fieldMeta/);
});

test('hub CSS open-only visibility + scroll', () => {
  assert.match(hubSrc, /theme-hub-open/);
  assert.match(hubSrc, /overflow-y:auto/);
  assert.match(hubSrc, /display:none/);
});

function makeCtx(){
  const store = {};
  const bodyClass = new Set();
  const els = {};
  const attrs = {};
  function el(id){
    if (els[id]) return els[id];
    const e = {
      id,
      style: { display: 'none' },
      dataset: {},
      innerHTML: '',
      hidden: false,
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
    setAttribute(k,v){ attrs['body:'+k]=v; },
    getAttribute(k){ return attrs['body:'+k] || ''; },
    appendChild(){},
    querySelectorAll(){ return []; }
  };
  const document = {
    body,
    documentElement: {
      setAttribute(k,v){ attrs['html:'+k]=v; },
      getAttribute(k){ return attrs['html:'+k] || 'princess'; }
    },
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
    clearTimeout(){},
    setInterval(){ return 0; },
    MutationObserver: function(){ return { observe(){}, disconnect(){} }; },
  };
  windowObj.window = windowObj;
  const ctx = {
    window: windowObj,
    document,
    console: windowObj.console,
    setTimeout: windowObj.setTimeout,
    clearTimeout: windowObj.clearTimeout,
    setInterval: windowObj.setInterval,
    localStorage: windowObj.localStorage,
    MutationObserver: windowObj.MutationObserver,
    S: { theme: 'princess' },
  };
  ctx.window = Object.assign(ctx.window, { document, localStorage: ctx.localStorage, S: ctx.S, console: ctx.console });
  vm.createContext(ctx);
  vm.runInContext(hubSrc, ctx);
  vm.runInContext(mgrSrc, ctx);
  vm.runInContext(busSrc, ctx);
  vm.runInContext(devSrc, ctx);
  return { ctx, bodyClass, el, store, attrs };
}

test('state machine: open then close returns closed', () => {
  const { ctx, bodyClass } = makeCtx();
  const api = ctx.window.__themeManager554api;
  api.openHubOnce();
  assert.ok(bodyClass.has('theme-hub-open'));
  api.closeHubOnce();
  assert.equal(bodyClass.has('theme-hub-open'), false);
  assert.equal(api.getPanelState(), 'closed');
  assert.equal(ctx.window.__themeHubOpenLock, false);
});

test('multi-cycle open/close 8x stays consistent', () => {
  const { ctx, bodyClass } = makeCtx();
  const api = ctx.window.__themeManager554api;
  for (let i = 0; i < 8; i++) {
    api.openHubOnce();
    assert.equal(bodyClass.has('theme-hub-open'), true, 'open ' + i);
    api.closeHubOnce();
    assert.equal(bodyClass.has('theme-hub-open'), false, 'close ' + i);
    assert.equal(ctx.window.__themeHubOpenLock, false, 'lock ' + i);
  }
});

test('pickTheme + applyFinalAppearance updates family theme', () => {
  const { ctx, attrs } = makeCtx();
  const api = ctx.window.__themeManager554api;
  api.pickTheme('galaxy', { save: false });
  assert.equal(ctx.S.theme, 'galaxy');
  assert.equal(attrs['html:data-theme'], 'galaxy');
  assert.ok(typeof api.applyFinalAppearance === 'function');
});

test('device hasDeviceMarks ignores pure family themeId', () => {
  const { ctx } = makeCtx();
  const dapi = ctx.window.__themeDevice564api;
  assert.equal(dapi.hasDeviceMarks({ themeId: 'galaxy' }), false);
  assert.equal(dapi.hasDeviceMarks({ accent: '#f00' }), true);
});
