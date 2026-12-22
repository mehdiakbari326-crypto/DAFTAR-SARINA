import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import vm from 'node:vm';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const roleSrc = readFileSync(join(root, 'role-picker-v45.js'), 'utf8');

test('source: filter not user-filter; requireRole; verified storage', () => {
  assert.match(roleSrc, /filter:blur/);
  assert.doesNotMatch(roleSrc, /user-filter/);
  assert.match(roleSrc, /requireRole/);
  assert.match(roleSrc, /storageSet|verify/i);
});

function loadRole(store, opts){
  opts = opts || {};
  let cancelCount = 0;
  let scheduleCount = 0;
  let mainCalls = 0;
  const bodyKids = [];
  const docElAttrs = {};
  const listeners = {};

  const body = {
    style: { overflow: '' },
    appendChild(n){ bodyKids.push(n); n.parentNode = body; return n; },
    removeChild(n){
      const i = bodyKids.indexOf(n);
      if (i >= 0) bodyKids.splice(i, 1);
      n.parentNode = null;
    },
    classList: { contains(){ return false; } },
    querySelector(){ return null; },
    querySelectorAll(){ return []; }
  };

  function makeBtn(r){
    return {
      getAttribute(n){ return n === 'data-r' ? r : (n === 'data-act' ? 'pick-role' : null); },
      closest(sel){
        if (sel === '[data-act="pick-role"]') return this;
        return null;
      },
      focus(){}
    };
  }

  const document = {
    body,
    documentElement: {
      setAttribute(k,v){ docElAttrs[k]=v; },
      removeAttribute(k){ delete docElAttrs[k]; },
      getAttribute(k){ return docElAttrs[k] || null; }
    },
    head: { appendChild(){} },
    getElementById(id){
      if (id === 'roleGateCss45') return { id };
      if (id === 'rolePickBackdrop') return bodyKids.find(x => x.id === 'rolePickBackdrop') || null;
      if (id === 'rolePickError') return { style: { display: 'none' }, textContent: '' };
      return null;
    },
    querySelector(sel){
      if (sel === '#rolePickBackdrop [data-act="pick-role"]') return makeBtn('child');
      if (sel === 'main') return null;
      return null;
    },
    querySelectorAll(){ return []; },
    createElement(tag){
      const el = {
        tagName: tag, id: '', style: {}, textContent: '',
        innerHTML: '',
        firstChild: null,
        setAttribute(){},
        appendChild(){},
        querySelector(s){
          if (String(s).indexOf('pick-role') >= 0) return makeBtn('child');
          return null;
        },
        querySelectorAll(s){
          if (String(s).indexOf('button') >= 0) return [makeBtn('child'), makeBtn('parent')];
          return [];
        }
      };
      Object.defineProperty(el, 'innerHTML', {
        set(v){
          this._html = v;
          if (String(v).indexOf('rolePickBackdrop') >= 0) {
            this.firstChild = {
              id: 'rolePickBackdrop',
              parentNode: null,
              querySelector: el.querySelector.bind(el),
              querySelectorAll: el.querySelectorAll.bind(el),
              contains(){ return true; }
            };
          }
        },
        get(){ return this._html || ''; }
      });
      return el;
    },
    addEventListener(type, fn){
      listeners[type] = listeners[type] || [];
      listeners[type].push(fn);
    },
    readyState: 'complete',
    activeElement: null
  };

  const ls = {
    getItem(k){
      if (opts.lsThrow) throw new Error('ls down');
      return k in store ? store[k] : null;
    },
    setItem(k,v){
      if (opts.lsThrow || opts.lsWriteFail) throw new Error('ls write fail');
      store[k] = String(v);
    },
    removeItem(k){ delete store[k]; }
  };

  const ctx = {
    window: { localStorage: ls, __roleSideEffectSuppress: false },
    document,
    localStorage: ls,
    setTimeout(fn){ try{ fn(); }catch(e){} return 1; },
    clearTimeout(){},
    setInterval(fn){ return 1; },
    clearInterval(){},
    console: { log(){}, warn(){} },
    MutationObserver: function(){ this.observe=function(){}; this.disconnect=function(){}; },
    cancelAllNotifs(){ cancelCount++; },
    scheduleSarinaReminders(){ scheduleCount++; },
    deviceRole: '',
    showRolePicker: true,
    isParent: false,
    setDeviceRole(role){
      mainCalls++;
      // legacy main also fires notifs unless suppressed
      if (role === 'parent') ctx.cancelAllNotifs();
      else if (role === 'child') ctx.scheduleSarinaReminders();
    }
  };
  ctx.window.document = document;
  ctx.window.cancelAllNotifs = function(){ cancelCount++; };
  ctx.window.scheduleSarinaReminders = function(){ scheduleCount++; };
  ctx.cancelAllNotifs = ctx.window.cancelAllNotifs;
  ctx.scheduleSarinaReminders = ctx.window.scheduleSarinaReminders;

  vm.createContext(ctx);
  vm.runInContext(roleSrc, ctx);

  return {
    api: ctx.window.__rolePicker45api,
    setDeviceRole: ctx.setDeviceRole,
    counts: () => ({ cancel: cancelCount, schedule: scheduleCount, main: mainCalls }),
    docElAttrs,
    bodyKids,
    store,
    listeners,
    ctx
  };
}

test('install: no role => gate open (data-role-gate)', () => {
  const { api, docElAttrs } = loadRole({});
  assert.equal(api.getRole(), '');
  assert.equal(api.hasValidRole(), false);
  assert.equal(docElAttrs['data-role-gate'], '1');
});

test('install: requireRole empty blocks operational path', () => {
  const { api } = loadRole({});
  assert.equal(api.requireRole(), '');
});

test('pick child: saves and clears gate', () => {
  const { api, setDeviceRole, store, docElAttrs } = loadRole({});
  const r = setDeviceRole('child');
  assert.equal(r, 'child');
  assert.equal(store['daftar-device-role-v2'], 'child');
  assert.equal(api.getRole(), 'child');
  assert.equal(api.hasValidRole(), true);
  // gate attribute removed
  assert.ok(!docElAttrs['data-role-gate']);
});

test('pick parent: saves and clears gate', () => {
  const { api, setDeviceRole, store } = loadRole({});
  setDeviceRole('parent');
  assert.equal(store['daftar-device-role-v2'], 'parent');
  assert.equal(api.getRole(), 'parent');
});

test('restart with saved role: no gate', () => {
  const store = { 'daftar-device-role-v2': 'parent' };
  const { api, docElAttrs, counts } = loadRole(store);
  assert.equal(api.getRole(), 'parent');
  assert.ok(!docElAttrs['data-role-gate']);
  assert.equal(counts().cancel, 0);
  assert.equal(counts().schedule, 0);
});

test('invalid stored role rejected', () => {
  const store = { 'daftar-device-role-v2': 'hacker' };
  const { api, docElAttrs } = loadRole(store);
  assert.equal(api.getRole(), '');
  assert.equal(docElAttrs['data-role-gate'], '1');
});

test('legacy key migrates after successful save path', () => {
  const store = { 'daftar-device-role': 'child' };
  const { api, store: s } = loadRole(store);
  assert.equal(api.getRole(), 'child');
  assert.equal(s['daftar-device-role-v2'], 'child');
});

test('storage write failure does not apply role or side effects', () => {
  const { api, setDeviceRole, counts } = loadRole({}, { lsWriteFail: true });
  const r = setDeviceRole('child');
  assert.equal(r, '');
  assert.equal(api.getRole(), '');
  assert.equal(counts().schedule, 0);
});

test('side effect once on real change; not on reselect', () => {
  const { setDeviceRole, counts } = loadRole({});
  setDeviceRole('child');
  assert.equal(counts().schedule, 1);
  setDeviceRole('child');
  assert.equal(counts().schedule, 1);
  setDeviceRole('parent');
  assert.equal(counts().cancel, 1);
  setDeviceRole('parent');
  assert.equal(counts().cancel, 1);
  setDeviceRole('child');
  assert.equal(counts().schedule, 2);
});

test('main setDeviceRole path does not double notifs', () => {
  const { setDeviceRole, counts } = loadRole({});
  setDeviceRole('parent');
  assert.equal(counts().main, 1);
  assert.equal(counts().cancel, 1);
});

test('normalize aliases', () => {
  const { api } = loadRole({});
  assert.equal(api.normalizeRole('sarina'), 'child');
  assert.equal(api.normalizeRole('mom'), 'parent');
  assert.equal(api.normalizeRole('x'), '');
});
