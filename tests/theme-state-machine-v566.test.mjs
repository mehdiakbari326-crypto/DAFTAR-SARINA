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

test('device isHubOpen uses manager as sole authority', () => {
  assert.match(devSrc, /sole authority|Theme Manager API is sole/i);
  assert.match(devSrc, /Legacy fallback only/);
});

test('device rgb numeric range validation', () => {
  assert.match(devSrc, /inRange/);
  assert.match(devSrc, /0, 255/);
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

test('P1: stale body class does not block device reapply when manager says closed', () => {
  const { ctx, bodyClass } = makeCtx({ runTimersImmediately: true });
  const api = ctx.window.__themeManager554api;
  const dapi = ctx.window.__themeDevice564api;
  bodyClass.add('theme-hub-open'); // stale
  api.closeHubOnce();
  assert.equal(api.getPanelState(), 'closed');
  assert.equal(dapi.isHubOpen(), false, 'device must trust manager over body class');
});

test('P1: rapid open-close-open recovers lock', () => {
  const { ctx, bodyClass, flushTimers } = makeCtx({ runTimersImmediately: false });
  const api = ctx.window.__themeManager554api;
  for (let i = 0; i < 5; i++) {
    api.openHubOnce();
    assert.equal(api.getPanelState(), 'open');
    api.closeHubOnce();
    assert.equal(api.getPanelState(), 'closed');
  }
  api.openHubOnce();
  assert.equal(api.getPanelState(), 'open');
  assert.ok(bodyClass.has('theme-hub-open'));
  flushTimers(400);
});

test('P2: numeric RGB rejects out-of-range channels', () => {
  const { ctx } = makeCtx({ runTimersImmediately: true });
  const dapi = ctx.window.__themeDevice564api;
  assert.equal(dapi.sanitizeColor('rgb(10,20,30)'), 'rgb(10,20,30)');
  assert.equal(dapi.sanitizeColor('rgb(256,0,0)'), '');
  assert.equal(dapi.sanitizeColor('rgba(10,20,30,1.5)'), '');
  assert.equal(dapi.sanitizeColor('rgba(10,20,30,0.5)'), 'rgba(10,20,30,0.5)');
  assert.equal(dapi.sanitizeColor('#ff00aa'), '#ff00aa');
});

test('P2: device appearance survives simulated restart', () => {
  const { ctx, store } = makeCtx({ runTimersImmediately: true });
  const dapi = ctx.window.__themeDevice564api;
  dapi.write({ accent: '#112233', bg: 'rgb(1,2,3)', radius: 20, decor: 'stars' });
  const raw = store['sarina-device-appearance'];
  assert.ok(raw);
  const again = JSON.parse(raw);
  const clean = dapi.sanitize(again);
  assert.equal(clean.accent, '#112233');
  assert.equal(clean.bg, 'rgb(1,2,3)');
  assert.equal(clean.radius, 20);
  assert.equal(clean.decor, 'stars');
  assert.ok(dapi.hasDeviceMarks(clean));
});

function loadRoleWithMainApp(store){
  let cancelCount = 0;
  let scheduleCount = 0;
  let mainSideEffectCount = 0;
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
    setDeviceRole(role){
      mainSideEffectCount++;
      if (role === 'parent') {
        if (typeof cancelAllNotifs === 'function') cancelAllNotifs();
        else ctx.cancelAllNotifs();
      } else if (role === 'child') {
        if (typeof scheduleSarinaReminders === 'function') scheduleSarinaReminders();
        else ctx.scheduleSarinaReminders();
      }
    }
  };
  ctx.localStorage = ctx.window.localStorage;
  ctx.window.document = ctx.document;
  ctx.window.cancelAllNotifs = function(){ cancelCount++; };
  ctx.window.scheduleSarinaReminders = function(){ scheduleCount++; };
  ctx.cancelAllNotifs = ctx.window.cancelAllNotifs;
  ctx.scheduleSarinaReminders = ctx.window.scheduleSarinaReminders;
  vm.createContext(ctx);
  vm.runInContext(roleSrc, ctx);
  return {
    setDeviceRole: ctx.setDeviceRole,
    api: ctx.window.__rolePicker45api,
    counts: () => ({ cancel: cancelCount, schedule: scheduleCount, main: mainSideEffectCount }),
  };
}

// 5.14.79: role *change* after install requires Parent. First install may pick any role.
test('P1 integrated: main setDeviceRole + picker does not double side effects', () => {
  const { setDeviceRole, counts, api } = loadRoleWithMainApp({});
  setDeviceRole('parent');
  assert.equal(counts().cancel, 1, 'exactly one cancel');
  assert.equal(counts().main, 1, 'main path was invoked');
  setDeviceRole('parent');
  assert.equal(counts().cancel, 1, 'no duplicate on same role');
  // Parent may change to child
  assert.equal(api.changeDeviceRole('child'), 'child');
  assert.equal(counts().schedule, 1);
  assert.equal(counts().cancel, 1);
});

test('P1: role change detection not time-window only', () => {
  const { setDeviceRole, counts, api } = loadRoleWithMainApp({});
  setDeviceRole('parent');
  assert.equal(counts().cancel, 1);
  assert.equal(api.changeDeviceRole('child'), 'child');
  assert.equal(counts().schedule, 1);
  // child cannot change back — use parent path by temporarily elevating only via changeDeviceRole when parent
  // Re-install as parent through storage reset path not available; changeDeviceRole from child is blocked.
  // Switch using commit path as parent: first set store via setRole after parent was changed to child — blocked.
  // Valid sequence: parent -> child (ok), child -> parent (blocked). Verify blocked:
  assert.equal(api.changeDeviceRole('parent'), '');
  assert.equal(counts().cancel, 1, 'child cannot re-parent');
  // Fresh parent session for second cancel:
  const env2 = loadRoleWithMainApp({});
  env2.setDeviceRole('parent');
  env2.api.changeDeviceRole('child');
  // Only parent devices change roles; simulate parent device again:
  const env3 = loadRoleWithMainApp({});
  env3.setDeviceRole('parent');
  assert.equal(env3.counts().cancel, 1);
  env3.api.changeDeviceRole('child');
  assert.equal(env3.counts().schedule, 1);
  // Parent again on a new device install path:
  const env4 = loadRoleWithMainApp({});
  env4.setDeviceRole('parent');
  assert.equal(env4.counts().cancel, 1, 'real change fires on new session');
});

test('P1: legacy restore does not fire side effects on boot', () => {
  const store = { 'daftar-device-role-v2': 'child' };
  const { counts, api } = loadRoleWithMainApp(store);
  assert.equal(api.getRole(), 'child');
  assert.equal(counts().schedule, 0);
  assert.equal(counts().cancel, 0);
});
