import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import vm from 'node:vm';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = readFileSync(join(root, 'theme-hub-v546.js'), 'utf8');

test('theme hub defines 8 named presets', () => {
  const ids = ['princess','galaxy','rainbow','garden','ocean','strawberry','winter','sunset'];
  ids.forEach(id => assert.match(src, new RegExp("id: '"+id+"'")));
});

test('mascot UI is hidden and blocked', () => {
  assert.match(src, /shMascotOpen/);
  assert.match(src, /display:none!important/);
  assert.match(src, /hideMascotUi/);
});

test('theme persists to localStorage and S.theme', () => {
  assert.match(src, /sarina-theme/);
  assert.match(src, /S\.theme/);
});

test('module boots in sandbox without throwing', () => {
  const ls = {};
  const ctx = {
    window: {},
    document: {
      documentElement: { setAttribute(){}, getAttribute(){ return ''; } },
      body: { classList: { add(){}, remove(){} }, setAttribute(){} },
      head: { appendChild(){} },
      getElementById(){ return null; },
      querySelector(){ return null; },
      querySelectorAll(){ return []; },
      addEventListener(){},
      createElement(){ return { id:'', textContent:'', style:{} }; }
    },
    localStorage: {
      getItem(k){ return Object.prototype.hasOwnProperty.call(ls,k)?ls[k]:null; },
      setItem(k,v){ ls[k]=String(v); }
    },
    S: { theme: 'princess' },
    console: { log(){} },
    setTimeout: (fn)=>{ try{fn();}catch(e){} return 0; },
    setInterval: ()=>0
  };
  ctx.window = Object.assign(ctx.window, ctx);
  vm.createContext(ctx);
  assert.doesNotThrow(() => vm.runInContext(src, ctx));
  assert.equal(ls['sarina-theme'], 'princess');
});
