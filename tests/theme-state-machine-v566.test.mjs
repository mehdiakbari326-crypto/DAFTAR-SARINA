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
const roleSrc = readFileSync(join(root, 'role-picker-v45.js'), 'utf8');

test('visibility checks primary panel not host-only', () => {
  assert.match(mgrSrc, /themeHub546/);
  assert.match(mgrSrc, /getClientRects|isElementReallyVisible/);
  assert.match(mgrSrc, /Host-only|host only|themeHubHost546 alone/i);
});

test('ancestor chain includes body', () => {
  assert.match(mgrSrc, /include body|including body/i);
  assert.doesNotMatch(mgrSrc, /if \(p === document\.body\) break;\s*if \(nodeIsHidden/);
});

test('device has strict color sanitize', () => {
  assert.match(devSrc, /sanitizeColor/);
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
      id, style: { display: 'none' }, dataset: {}, innerHTML: '', hidden: false, inert: false,
      querySelector(sel){
        if (sel === '#themeHub546') return els['themeHub546'] || null;
        if (sel === '#shThemePanel') return els['shThemePanel'] || null;
        return null;
      },
      querySelectorAll(){ return []; },
      appendChild(){}, setAttribute(){}, getAttribute(n){
        if (n === 'hidden' && this.hidden) return '';
        if (n === 'inert' && this.inert) return '';
        return null;
      },
      closest(){ return null; },
      classList: { contains(){return false;}, add(){}, remove(){} },
      offsetParent: null,
      parentElement: null, parentNode: null,
      getClientRects(){
        if (this.style && this.style.display === 'none') return [];
        if (this.hidden) return [];
        return [{ width: 100, height: 100 }];
      }
    };
    els[id] = e; return e;
  }
  const body = {
    classList: {
      add(c){ bodyClass.add(c); },
      remove(c){ bodyClass.delete(c); },
      contains(c){ return bodyClass.has(c); }
    },
    style: { overflow: '', display: '' },
    hidden: false,
    setAttribute(k,v){ attrs['body:'+k]=v; },
    getAttribute(k){ return attrs['body:'+k] || ''; },
    appendChild(){}, querySelectorAll(){ return []; },
    querySelector(){ return null; },
    getClientRects(){ return [{ width: 400, height: 800 }]; }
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

  function controlledSetTimeout(fn, ms){
    const id = timerId++;
    pendingTimers.push({ id, fn, ms: ms || 0, cleared: false });
    if (opts.runTimersImmediately) { try{ fn(); }catch(e){} }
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
      const disp = (node.style && node.style.display) || '';
      return {
        display: disp === 'none' ? 'none' : (disp || 'block'),
        visibility: (node.style && node.style.visibility) || 'visible',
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
  return { ctx, bodyClass, el, store, attrs, pendingTimers, flushTimers, body };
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

test('P1: body class + panel display:none → not visible', () => {
  const { ctx, bodyClass, el } = makeCtx({ runTimersImmediately: true });
  const api = ctx.window.__themeManager554api;
  bodyClass.add('theme-hub-open');
  el('themeHub546').style.display = 'none';
  el('shThemePanel').style.display = 'none';
  el('themeHubHost546').style.display = 'none';
  assert.equal(api.isHubPanelVisible(), false);
});

test('P1: host visible but primary panel hidden → not visible', () => {
  const { ctx, bodyClass, el } = makeCtx({ runTimersImmediately: true });
  const api = ctx.window.__themeManager554api;
  bodyClass.add('theme-hub-open');
  el('themeHubHost546').style.display = '';
  el('themeHub546').style.display = 'none';
  el('shThemePanel').style.display = 'none';
  assert.equal(api.isHubPanelVisible(), false, 'host-only must not count');
});

test('P1: parent of primary panel hidden → not visible', () => {
  const { ctx, bodyClass, el } = makeCtx({ runTimersImmediately: true });
  const api = ctx.window.__themeManager554api;
  bodyClass.add('theme-hub-open');
  const parent = {
    style: { display: 'none' }, parentElement: null, parentNode: null,
    hidden: false, getClientRects(){ return []; },
    getAttribute(){ return null; }
  };
  const panel = el('themeHub546');
  panel.style.display = '';
  panel.parentElement = parent;
  panel.parentNode = parent;
  el('shThemePanel').style.display = 'none';
  assert.equal(api.isHubPanelVisible(), false);
});

test('P1: body itself hidden → not visible', () => {
  const { ctx, bodyClass, el, body } = makeCtx({ runTimersImmediately: true });
  const api = ctx.window.__themeManager554api;
  bodyClass.add('theme-hub-open');
  el('themeHub546').style.display = '';
  el('themeHub546').parentElement = body;
  el('themeHub546').parentNode = body;
  body.style.display = 'none';
  assert.equal(api.isHubPanelVisible(), false);
});

test('color sanitize accepts hex/rgb rejects garbage', () => {
  const { ctx } = makeCtx({ runTimersImmediately: true });
  const dapi = ctx.window.__themeDevice564api;
  assert.equal(dapi.sanitizeColor('#AABBCC'), '#aabbcc');
  assert.equal(dapi.sanitizeColor('javascript:alert(1)'), '');
});

function loadRolePicker(store){
  let cancelCount = 0;
  let scheduleCount = 0;
  const ctx = {
    window: {
      localStorage: {
        getItem(k){ return k in store ? store[k] : null; },
        setItem(k,v){ store[k]=String(v); },
        removeItem(k){ delete store[k]; }
      }
    },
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
    MutationObserver: function(){ this.observe=function(){}; },
    cancelAllNotifs(){ cancelCount++; },
    scheduleSarinaReminders(){ scheduleCount++; },
    deviceRole: '',
    showRolePicker: true,
    isParent: false,
  };
  ctx.localStorage = ctx.window.localStorage;
  ctx.window.document = ctx.document;
  ctx.window.cancelAllNotifs = ctx.cancelAllNotifs;
  ctx.window.scheduleSarinaReminders = ctx.scheduleSarinaReminders;
  vm.createContext(ctx);
  // globals used by role-picker without window prefix
  ctx.cancelAllNotifs = ctx.cancelAllNotifs;
  ctx.scheduleSarinaReminders = ctx.scheduleSarinaReminders;
  ctx.deviceRole = '';
  ctx.showRolePicker = true;
  ctx.isParent = false;
  vm.runInContext(roleSrc, ctx);
  return {
    api: ctx.window.__rolePicker45api,
    setDeviceRole: ctx.setDeviceRole,
    counts: () => ({ cancel: cancelCount, schedule: scheduleCount }),
    ctx,
    resetCounts(){ cancelCount = 0; scheduleCount = 0; }
  };
}

test('P1 real path: setDeviceRole child schedules once', () => {
  const { setDeviceRole, counts } = loadRolePicker({});
  assert.equal(typeof setDeviceRole, 'function');
  setDeviceRole('child');
  assert.equal(counts().schedule, 1);
  assert.equal(counts().cancel, 0);
  // same role again via real path — deduped
  setDeviceRole('child');
  assert.equal(counts().schedule, 1);
});

test('P1 real path: setDeviceRole parent cancels once', () => {
  const { setDeviceRole, counts } = loadRolePicker({});
  setDeviceRole('parent');
  assert.equal(counts().cancel, 1);
  assert.equal(counts().schedule, 0);
  setDeviceRole('parent');
  assert.equal(counts().cancel, 1);
});

test('P1 real path: child → parent switches side effect', () => {
  const { setDeviceRole, counts } = loadRolePicker({});
  setDeviceRole('child');
  assert.equal(counts().schedule, 1);
  setDeviceRole('parent');
  assert.equal(counts().cancel, 1);
  assert.equal(counts().schedule, 1);
});

test('P1 real path: parent → child switches side effect', () => {
  const { setDeviceRole, counts } = loadRolePicker({});
  setDeviceRole('parent');
  assert.equal(counts().cancel, 1);
  setDeviceRole('child');
  assert.equal(counts().schedule, 1);
});

test('P1: legacy restore does not fire side effects on boot', () => {
  const store = { 'daftar-device-role-v2': 'child' };
  const { counts, api } = loadRolePicker(store);
  assert.equal(api.getRole(), 'child');
  // boot must not schedule just because role was restored
  assert.equal(counts().schedule, 0);
  assert.equal(counts().cancel, 0);
});

test('role migration from legacy key', () => {
  const store = { 'daftar-device-role': 'parent' };
  const { api } = loadRolePicker(store);
  assert.equal(api.getRole(), 'parent');
  assert.equal(store['daftar-device-role-v2'], 'parent');
});
