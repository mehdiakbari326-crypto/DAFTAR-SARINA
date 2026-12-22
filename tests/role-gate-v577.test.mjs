import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import vm from 'node:vm';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const roleSrc = readFileSync(join(root, 'role-picker-v45.js'), 'utf8');

test('source: parent-only change; requireParent; storage codes', () => {
  assert.match(roleSrc, /assertRole\('parent'\)\s*!==\s*'parent'/);
  assert.match(roleSrc, /requireParent/);
  assert.match(roleSrc, /changeDeviceRole/);
  assert.match(roleSrc, /readback_fail/);
  assert.match(roleSrc, /write_fail/);
  assert.match(roleSrc, /read_fail/);
});

function loadRole(store, opts){
  opts = opts || {};
  let cancelCount = 0;
  let scheduleCount = 0;
  let mainCalls = 0;
  let notifThrow = !!opts.notifThrow;
  const bodyKids = [];
  const docElAttrs = {};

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
    querySelectorAll(sel){
      if (sel === '#rolePickBackdrop') return bodyKids.filter(x => x.id === 'rolePickBackdrop');
      return [];
    }
  };

  function makeBtn(r){
    return {
      getAttribute(n){ return n === 'data-r' ? r : (n === 'data-act' ? 'pick-role' : null); },
      closest(sel){ return sel === '[data-act="pick-role"]' ? this : null; },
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
      if (sel === 'main button, #app button, [data-act]') return makeBtn('child');
      return null;
    },
    querySelectorAll(sel){
      if (sel === '#rolePickBackdrop') return bodyKids.filter(x => x.id === 'rolePickBackdrop');
      return [];
    },
    createElement(tag){
      const el = {
        tagName: tag, id: '', style: {}, textContent: '', _html: '', firstChild: null,
        setAttribute(){}, appendChild(){},
        querySelector(s){ return String(s).indexOf('pick-role') >= 0 ? makeBtn('child') : null; },
        querySelectorAll(s){ return String(s).indexOf('button') >= 0 ? [makeBtn('child'), makeBtn('parent')] : []; }
      };
      Object.defineProperty(el, 'innerHTML', {
        set(v){
          this._html = v;
          if (String(v).indexOf('rolePickBackdrop') >= 0) {
            this.firstChild = {
              id: 'rolePickBackdrop', parentNode: null,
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
    addEventListener(){},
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
      if (opts.lsReadbackFail) return; // pretend write succeeded but not persisted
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
    setInterval(){ return 1; },
    clearInterval(){},
    console: { log(){}, warn(){} },
    MutationObserver: function(){ this.observe=function(){}; this.disconnect=function(){}; },
    cancelAllNotifs(){
      if (notifThrow) throw new Error('notif fail');
      cancelCount++;
    },
    scheduleSarinaReminders(){
      if (notifThrow) throw new Error('notif fail');
      scheduleCount++;
    },
    deviceRole: '',
    showRolePicker: true,
    isParent: false,
    setDeviceRole(role){
      mainCalls++;
      if (role === 'parent') ctx.cancelAllNotifs();
      else if (role === 'child') ctx.scheduleSarinaReminders();
    }
  };
  ctx.window.document = document;
  ctx.window.cancelAllNotifs = function(){ if (notifThrow) throw new Error('notif fail'); cancelCount++; };
  ctx.window.scheduleSarinaReminders = function(){ if (notifThrow) throw new Error('notif fail'); scheduleCount++; };
  ctx.cancelAllNotifs = ctx.window.cancelAllNotifs;
  ctx.scheduleSarinaReminders = ctx.window.scheduleSarinaReminders;

  vm.createContext(ctx);
  vm.runInContext(roleSrc, ctx);

  return {
    api: ctx.window.__rolePicker45api,
    setDeviceRole: ctx.setDeviceRole,
    counts: () => ({ cancel: cancelCount, schedule: scheduleCount, main: mainCalls }),
    docElAttrs,
    store,
    setNotifThrow(v){ notifThrow = v; },
    ctx
  };
}

test('install: no role => gate open', () => {
  const { api, docElAttrs } = loadRole({});
  assert.equal(api.getRole(), '');
  assert.equal(api.hasValidRole(), false);
  assert.equal(docElAttrs['data-role-gate'], '1');
  assert.equal(api.requireRole().ok, false);
});

test('pick child/parent saves and clears gate', () => {
  const a = loadRole({});
  assert.equal(a.setDeviceRole('child'), 'child');
  assert.equal(a.api.getRole(), 'child');
  assert.ok(!a.docElAttrs['data-role-gate']);
  const b = loadRole({});
  assert.equal(b.setDeviceRole('parent'), 'parent');
  assert.equal(b.api.getRole(), 'parent');
});

test('restart with saved role: no gate, no side effects', () => {
  const { api, docElAttrs, counts } = loadRole({ 'daftar-device-role-v2': 'parent' });
  assert.equal(api.getRole(), 'parent');
  assert.ok(!docElAttrs['data-role-gate']);
  assert.equal(counts().cancel, 0);
});

test('legacy migrates only when write+readback succeed', () => {
  const store = { 'daftar-device-role': 'child' };
  const { api, store: s } = loadRole(store);
  assert.equal(api.getRole(), 'child');
  assert.equal(s['daftar-device-role-v2'], 'child');
  assert.ok(!('daftar-device-role' in s));
});

test('legacy write fail => no stable role (gate stays open)', () => {
  const store = { 'daftar-device-role': 'parent' };
  const { api, docElAttrs } = loadRole(store, { lsWriteFail: true });
  assert.equal(api.getRole(), '');
  assert.equal(api.lastMigrateError(), 'write_fail');
  assert.equal(docElAttrs['data-role-gate'], '1');
});

test('legacy readback fail => no stable role', () => {
  const store = { 'device-role': 'child' };
  const { api } = loadRole(store, { lsReadbackFail: true });
  assert.equal(api.getRole(), '');
  assert.equal(api.lastMigrateError(), 'readback_fail');
});

test('conflicting legacy keys => no auto role', () => {
  const store = { 'daftar-device-role': 'parent', 'device-role': 'child' };
  const { api, docElAttrs } = loadRole(store);
  assert.equal(api.getRole(), '');
  assert.equal(api.lastMigrateError(), 'conflict');
  assert.equal(docElAttrs['data-role-gate'], '1');
});

test('storage write failure on pick does not apply role', () => {
  const { api, setDeviceRole, counts } = loadRole({}, { lsWriteFail: true });
  assert.equal(setDeviceRole('child'), '');
  assert.equal(api.getRole(), '');
  assert.equal(counts().schedule, 0);
});

test('requireRole / assertRole block without role', () => {
  const { api } = loadRole({});
  assert.equal(api.requireRole().ok, false);
  assert.equal(api.assertRole(), false);
});

test('requireRole ok after pick', () => {
  const { api, setDeviceRole } = loadRole({});
  setDeviceRole('parent');
  const r = api.requireRole();
  assert.equal(r.ok, true);
  assert.equal(r.role, 'parent');
  assert.equal(api.assertRole('parent'), 'parent');
  assert.equal(api.requireRole('child').ok, false);
});

test('P0: child cannot change device role via changeDeviceRole', () => {
  const { api, setDeviceRole, store } = loadRole({});
  setDeviceRole('child');
  assert.equal(api.getRole(), 'child');
  assert.equal(api.changeDeviceRole('parent'), '');
  assert.equal(api.getRole(), 'child');
  assert.equal(store['daftar-device-role-v2'], 'child');
});

test('P0: child cannot change role via setDeviceRole', () => {
  const { api, setDeviceRole } = loadRole({});
  setDeviceRole('child');
  assert.equal(setDeviceRole('parent'), '');
  assert.equal(api.getRole(), 'child');
});

test('P0: parent can change device role', () => {
  const { api, setDeviceRole } = loadRole({});
  setDeviceRole('parent');
  assert.equal(api.changeDeviceRole('child'), 'child');
  assert.equal(api.getRole(), 'child');
});

test('P0: invalid role cannot change device role', () => {
  const { api } = loadRole({});
  assert.equal(api.changeDeviceRole('parent'), '');
  assert.equal(api.assertParent(), false);
});

test('requireParent rejects child', () => {
  const { api, setDeviceRole } = loadRole({});
  setDeviceRole('child');
  assert.equal(api.requireParent().ok, false);
  assert.equal(api.assertParent(), false);
});

test('side effects once; reselect no-op; change fires again', () => {
  const { setDeviceRole, counts, api } = loadRole({});
  setDeviceRole('parent');
  assert.equal(counts().cancel, 1);
  // parent changes to child
  assert.equal(api.changeDeviceRole('child'), 'child');
  assert.equal(counts().schedule, 1);
  // same role no-op side effect
  api.changeDeviceRole('child');
  assert.equal(counts().schedule, 1);
});

test('side effect failure allows retry', () => {
  const env = loadRole({});
  env.setNotifThrow(true);
  env.setDeviceRole('parent');
  assert.ok(env.api.lastSideEffectError());
  assert.equal(env.counts().cancel, 0);
  env.setNotifThrow(false);
  env.setDeviceRole('parent');
  assert.equal(env.counts().cancel, 1);
});

test('main path does not double notifs', () => {
  const { setDeviceRole, counts } = loadRole({});
  setDeviceRole('parent');
  assert.equal(counts().main, 1);
  assert.equal(counts().cancel, 1);
});

test('invalid stored role rejected', () => {
  const { api, docElAttrs } = loadRole({ 'daftar-device-role-v2': 'admin' });
  assert.equal(api.getRole(), '');
  assert.equal(docElAttrs['data-role-gate'], '1');
});

test('normalize aliases', () => {
  const { api } = loadRole({});
  assert.equal(api.normalizeRole('sarina'), 'child');
  assert.equal(api.normalizeRole('mom'), 'parent');
  assert.equal(api.normalizeRole('x'), '');
});
