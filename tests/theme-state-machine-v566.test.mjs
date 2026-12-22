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
const customSrc = readFileSync(join(root, 'theme-custom-v547.js'), 'utf8');
const busSrc = readFileSync(join(root, 'theme-panel-bus-v563.js'), 'utf8');
const roleSrc = readFileSync(join(root, 'role-picker-v45.js'), 'utf8');

test('manager has applyFinalAppearance coordinator', () => {
  assert.match(mgrSrc, /applyFinalAppearance/);
});

test('hub single boot — no 8x tick loop', () => {
  assert.match(hubSrc, /bootOnce|state\.booted/);
  assert.doesNotMatch(hubSrc, /\+\+n < 8/);
});

test('custom single boot — no multi-stage tick', () => {
  assert.match(customSrc, /bootOnce|booted/);
  assert.doesNotMatch(customSrc, /\+\+n < 6/);
  assert.match(customSrc, /hasMeaningfulPrefs/);
});

test('device skips default overlay rewrite', () => {
  assert.match(devSrc, /overlay_skip_defaults|hasDeviceMarks/);
  assert.match(devSrc, /if \(!hasDeviceMarks/);
});

test('manager gates overlay on hasDeviceMarks', () => {
  assert.match(mgrSrc, /hasDeviceMarks/);
});

test('hub does NOT handle theme-pick', () => {
  assert.doesNotMatch(hubSrc, /act === 'theme-pick'[\s\S]{0,120}apply/);
  assert.match(hubSrc, /External theme open owned solely by theme-manager/);
});

test('manager owns theme-pick with stopImmediatePropagation', () => {
  assert.match(mgrSrc, /act === 'theme-pick'/);
  assert.match(mgrSrc, /stopImmediatePropagation/);
});

test('manager has real visibility parent-chain check', () => {
  assert.match(mgrSrc, /parentElement|getComputedStyle/);
  assert.match(mgrSrc, /allHidden/);
});

test('device has strict color sanitize', () => {
  assert.match(devSrc, /sanitizeColor/);
  assert.match(devSrc, /#\(\[0-9a-fA-F\]/);
});

test('role picker single side-effect path', () => {
  assert.match(roleSrc, /commitRole|lastSideEffectRole/);
  assert.match(roleSrc, /single side-effect|single-fire/i);
});

function makeCtx(opts){
  opts = opts || {};
  const store = {};
  const bodyClass = new Set();
  const els = {};
  const attrs = {};
  const pendingTimers = [];
  let timerId = 1;

  function el(id){
    if (els[id]) return els[id];
    const e = {
      id, style: { display: 'none' }, dataset: {}, innerHTML: '', hidden: false,
      querySelector(sel){
        if (sel === '#themeHub546' && this.innerHTML.includes('themeHub546')) return { id: 'themeHub546' };
        return null;
      },
      querySelectorAll(){ return []; },
      appendChild(){}, setAttribute(){}, getAttribute(){ return null; }, closest(){ return null; },
      classList: { contains(){return false;}, add(){}, remove(){} }, offsetParent: null,
      parentElement: null, parentNode: null
    };
    els[id] = e; return e;
  }
  const body = {
    classList: {
      add(c){ bodyClass.add(c); },
      remove(c){ bodyClass.delete(c); },
      contains(c){ return bodyClass.has(c); }
    },
    style: { overflow: '' },
    setAttribute(k,v){ attrs['body:'+k]=v; },
    getAttribute(k){ return attrs['body:'+k] || ''; },
    appendChild(){}, querySelectorAll(){ return []; },
    querySelector(){ return null; }
  };
  const document = {
    body,
    documentElement: {
      setAttribute(k,v){ attrs['html:'+k]=v; },
      getAttribute(k){ return attrs['html:'+k] || 'princess'; },
      removeAttribute(){}
    },
    head: { appendChild(){} },
    getElementById(id){
      if (id === 'shThemePanel' || id === 'themeHubHost546' || id === 'shThemeOpen' || id === 'app' || id === 'themeHub546') return el(id);
      if (id === 'rolePickBackdrop') return els[id] || null;
      return null;
    },
    querySelector(){ return null; },
    querySelectorAll(){ return []; },
    createElement(tag){
      return { tagName: tag, style: {}, id: '', textContent: '', innerHTML: '', setAttribute(){}, appendChild(){}, firstChild: null };
    },
    addEventListener(){},
    readyState: 'complete',
    visibilityState: 'visible'
  };
  Object.defineProperty(el('shThemePanel'), 'offsetParent', {
    get(){ return this.style.display === 'none' ? null : body; }
  });

  function controlledSetTimeout(fn, ms){
    const id = timerId++;
    pendingTimers.push({ id, fn, ms: ms || 0, cleared: false });
    if (opts.runTimersImmediately) {
      try{ fn(); }catch(e){}
    }
    return id;
  }
  function controlledClearTimeout(id){
    const t = pendingTimers.find(x => x.id === id);
    if (t) t.cleared = true;
  }
  function flushTimers(maxMs){
    const due = pendingTimers.filter(t => !t.cleared && t.ms <= (maxMs == null ? Infinity : maxMs));
    due.forEach(t => { t.cleared = true; try{ t.fn(); }catch(e){} });
    return due.length;
  }

  const windowObj = {
    __themeHubOpenLock: false, __themeHubOpenCount: 0,
    localStorage: {
      getItem(k){ return k in store ? store[k] : null; },
      setItem(k,v){ store[k]=String(v); },
      removeItem(k){ delete store[k]; }
    },
    document, console: { log(){}, warn(){} },
    setTimeout: controlledSetTimeout,
    clearTimeout: controlledClearTimeout,
    setInterval(){ return 0; },
    addEventListener(){},
    MutationObserver: function(){ return { observe(){}, disconnect(){} }; },
    getComputedStyle(node){
      if (!node) return { display: 'none', visibility: 'hidden', opacity: '0', position: 'static' };
      const disp = (node.style && node.style.display) || 'block';
      return {
        display: disp === 'none' ? 'none' : 'block',
        visibility: 'visible',
        opacity: '1',
        position: 'static'
      };
    }
  };
  windowObj.window = windowObj;
  const ctx = {
    window: windowObj, document, console: windowObj.console,
    setTimeout: controlledSetTimeout, clearTimeout: controlledClearTimeout,
    setInterval: windowObj.setInterval, localStorage: windowObj.localStorage,
    MutationObserver: windowObj.MutationObserver, S: { theme: 'princess' },
  };
  ctx.window = Object.assign(ctx.window, { document, localStorage: ctx.localStorage, S: ctx.S, console: ctx.console });
  vm.createContext(ctx);
  vm.runInContext(hubSrc, ctx);
  vm.runInContext(mgrSrc, ctx);
  vm.runInContext(busSrc, ctx);
  vm.runInContext(devSrc, ctx);
  return { ctx, bodyClass, el, store, attrs, pendingTimers, flushTimers };
}

test('open/close cycle', () => {
  const { ctx, bodyClass } = makeCtx({ runTimersImmediately: true });
  const api = ctx.window.__themeManager554api;
  api.openHubOnce();
  assert.ok(bodyClass.has('theme-hub-open'));
  api.closeHubOnce();
  assert.equal(bodyClass.has('theme-hub-open'), false);
  assert.equal(api.getPanelState(), 'closed');
});

test('pickTheme updates family theme', () => {
  const { ctx, attrs } = makeCtx({ runTimersImmediately: true });
  const api = ctx.window.__themeManager554api;
  api.pickTheme('galaxy', { save: false });
  assert.equal(ctx.S.theme, 'galaxy');
  assert.equal(attrs['html:data-theme'], 'galaxy');
});

test('device hasDeviceMarks ignores pure defaults', () => {
  const { ctx } = makeCtx({ runTimersImmediately: true });
  const dapi = ctx.window.__themeDevice564api;
  assert.equal(dapi.hasDeviceMarks({}), false);
  assert.equal(dapi.hasDeviceMarks({ themeId: 'galaxy' }), false);
  assert.equal(dapi.applyOverlayPrefs({}), false);
  assert.equal(dapi.hasDeviceMarks({ accent: '#f00' }), true);
});

test('color sanitize accepts hex/rgb rejects garbage', () => {
  const { ctx } = makeCtx({ runTimersImmediately: true });
  const dapi = ctx.window.__themeDevice564api;
  assert.equal(dapi.sanitizeColor('#abc'), '#abc');
  assert.equal(dapi.sanitizeColor('#AABBCC'), '#aabbcc');
  assert.equal(dapi.sanitizeColor('rgb(1,2,3)'), 'rgb(1,2,3)');
  assert.equal(dapi.sanitizeColor('javascript:alert(1)'), '');
  assert.equal(dapi.sanitizeColor('red'), '');
  assert.equal(dapi.sanitizeColor(''), '');
  const clean = dapi.sanitize({ accent: 'not-a-color', bg: '#ff00aa', radius: 99 });
  assert.equal(clean.accent, '');
  assert.equal(clean.bg, '#ff00aa');
  assert.equal(clean.radius, 32); // clamped
});

test('visibility: body class open but all panels display:none → not visible', () => {
  const { ctx, bodyClass, el } = makeCtx({ runTimersImmediately: true });
  const api = ctx.window.__themeManager554api;
  bodyClass.add('theme-hub-open');
  el('shThemePanel').style.display = 'none';
  el('themeHubHost546').style.display = 'none';
  el('themeHub546').style.display = 'none';
  assert.equal(api.isHubPanelVisible(), false, 'explicit hide beats body class');
});

test('controlled timer: open then close before lock timeout still reopens', () => {
  const { ctx, bodyClass, flushTimers } = makeCtx({ runTimersImmediately: false });
  const api = ctx.window.__themeManager554api;
  api.openHubOnce();
  assert.equal(api.getPanelState(), 'open');
  assert.ok(bodyClass.has('theme-hub-open'));
  api.closeHubOnce();
  assert.equal(api.getPanelState(), 'closed');
  assert.equal(bodyClass.has('theme-hub-open'), false);
  api.openHubOnce();
  assert.equal(api.getPanelState(), 'open');
  assert.ok(bodyClass.has('theme-hub-open'));
  flushTimers(400);
});

test('controlled timer: rapid double-open is idempotent', () => {
  const { ctx, flushTimers } = makeCtx({ runTimersImmediately: false });
  const api = ctx.window.__themeManager554api;
  let opens = 0;
  const orig = ctx.window.__themeHub546api.open;
  ctx.window.__themeHub546api.open = function(){ opens++; if (orig) orig(); };
  api.openHubOnce();
  api.openHubOnce();
  api.openHubOnce();
  assert.equal(opens, 1);
  flushTimers(400);
});

test('normalizeThemeId rejects invalid ids', () => {
  const { ctx } = makeCtx({ runTimersImmediately: true });
  const api = ctx.window.__themeManager554api;
  assert.equal(api.normalizeThemeId('galaxy'), 'galaxy');
  assert.equal(api.normalizeThemeId('UNICORN'), 'princess');
  assert.equal(api.normalizeThemeId('<script>'), 'princess');
  assert.equal(api.normalizeThemeId('not-a-theme'), 'princess');
  assert.equal(api.isValidThemeId('galaxy'), true);
  assert.equal(api.isValidThemeId('evil'), false);
});

test('role migration from legacy key', () => {
  const store = {};
  const ctx = {
    window: { localStorage: {
      getItem(k){ return k in store ? store[k] : null; },
      setItem(k,v){ store[k]=String(v); },
      removeItem(k){ delete store[k]; }
    }},
    document: {
      body: { style: {}, appendChild(){}, classList: { contains(){return false;} } },
      documentElement: { setAttribute(){}, removeAttribute(){}, getAttribute(){return '';} },
      getElementById(){ return null; },
      querySelector(){ return null; },
      querySelectorAll(){ return []; },
      createElement(){ return { innerHTML: '', firstChild: null, style: {} }; },
      addEventListener(){},
      readyState: 'complete'
    },
    localStorage: null,
    setTimeout(fn){ try{fn();}catch(e){} return 0; },
    console: { log(){} },
    MutationObserver: function(){ this.observe=function(){}; }
  };
  ctx.localStorage = ctx.window.localStorage;
  ctx.window.document = ctx.document;
  store['daftar-device-role'] = 'parent';
  vm.createContext(ctx);
  vm.runInContext(roleSrc, ctx);
  const api = ctx.window.__rolePicker45api;
  assert.equal(api.getRole(), 'parent');
  assert.equal(store['daftar-device-role-v2'], 'parent');
});

test('role normalize maps aliases; rejects garbage', () => {
  const store = {};
  const ctx = {
    window: { localStorage: {
      getItem(k){ return k in store ? store[k] : null; },
      setItem(k,v){ store[k]=String(v); },
      removeItem(k){ delete store[k]; }
    }},
    document: {
      body: { style: {}, appendChild(){}, classList: { contains(){return false;} } },
      documentElement: { setAttribute(){}, removeAttribute(){}, getAttribute(){return '';} },
      getElementById(){ return null; },
      querySelector(){ return null; },
      querySelectorAll(){ return []; },
      createElement(){ return { innerHTML: '', firstChild: null, style: {} }; },
      addEventListener(){},
      readyState: 'complete'
    },
    localStorage: null,
    setTimeout(fn){ try{fn();}catch(e){} return 0; },
    console: { log(){} },
    MutationObserver: function(){ this.observe=function(){}; }
  };
  ctx.localStorage = ctx.window.localStorage;
  ctx.window.document = ctx.document;
  vm.createContext(ctx);
  vm.runInContext(roleSrc, ctx);
  const api = ctx.window.__rolePicker45api;
  assert.equal(api.normalizeRole('sarina'), 'child');
  assert.equal(api.normalizeRole('mom'), 'parent');
  assert.equal(api.normalizeRole('hacker'), '');
  assert.equal(api.normalizeRole(''), '');
});
