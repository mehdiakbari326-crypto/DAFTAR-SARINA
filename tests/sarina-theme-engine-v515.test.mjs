import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const source=fs.readFileSync(new URL('../sarina-theme-engine-v515.js',import.meta.url),'utf8');
function boot({role='child',parentMode=false,saved=null,stale='princess'}={}){
  const values=new Map();if(saved)values.set('sarina-theme',saved);
  const listeners={};
  const attrs={};
  const rootStyle={values:{},setProperty(k,v){this.values[k]=v;}};
  const localStorage={getItem:k=>values.has(k)?values.get(k):null,setItem:(k,v)=>values.set(k,String(v)),removeItem:k=>values.delete(k)};
  const element=()=>({style:{},dataset:{},attributes:{},setAttribute(k,v){this.attributes[k]=String(v);},getAttribute(k){return this.attributes[k]||null;},appendChild(){},remove(){},classList:{toggle(){}}});
  const document={
    readyState:'complete',body:element(),head:{appendChild(){}},documentElement:{style:rootStyle,classList:{add(){}},setAttribute(k,v){attrs[k]=String(v);},getAttribute(k){return attrs[k]||null;}},
    addEventListener(type,fn){(listeners[type]??=[]).push(fn);},
    createElement:element,getElementById(){return null;},querySelectorAll(){return [];}
  };
  class MutationObserver{constructor(fn){this.fn=fn;}observe(){}}
  const window={__sarinaKawaii:{setId(id){values.set('sarina-mascot-v1',id);}}};
  const context={window,document,localStorage,MutationObserver,deviceRole:role,isParent:parentMode||role==='parent',S:{theme:stale},console,setTimeout,clearTimeout};
  vm.runInNewContext(source,context,{filename:'sarina-theme-engine-v515.js'});
  return {api:window.__sarinaThemeEngineV515,values,attrs,rootStyle,context,listeners};
}
test('offers exactly six supported child themes',()=>{
  const {api}=boot();assert.deepEqual(Array.from(api.themes),['unicorn','ocean','forest','lavender','sunset','rainbow']);
});
test('defaults safely and selects/persists every theme',()=>{
  const {api,values,attrs,rootStyle,context}=boot();assert.equal(api.current(),'unicorn');
  const seen=new Set();
  for(const id of api.themes){assert.equal(api.select(id),true);assert.equal(values.get('sarina-theme'),id);assert.equal(attrs['data-theme'],id);assert.equal(context.S.theme,id);assert.ok(rootStyle.values['--bg'],`missing visible background palette for ${id}`);seen.add(rootStyle.values['--bg']);}
  assert.equal(seen.size,6,'all six themes must apply distinct page backgrounds');
});
test('saved choice wins over stale in-memory S.theme after reload',()=>{
  const first=boot();first.api.select('ocean');
  const second=boot({saved:first.values.get('sarina-theme'),stale:'princess'});
  assert.equal(second.api.current(),'ocean');assert.equal(second.attrs['data-theme'],'ocean');
});
test('invalid IDs normalize to the safe default',()=>{
  const {api}=boot();assert.equal(api.validate('unknown-theme'),'unicorn');assert.equal(api.select('unknown-theme'),false);
});
test('parent role cannot change child themes',()=>{
  const {api,values,attrs}=boot({role:'parent',saved:'forest'});
  assert.equal(api.select('ocean'),false);assert.equal(values.get('sarina-theme'),'forest');assert.equal(attrs['data-theme'],undefined);
});
test('fox mascot is selected only as a first-run default',()=>{
  const fresh=boot();assert.equal(fresh.values.get('sarina-mascot-v1'),'coral');
  const existing=boot();existing.values.set('sarina-mascot-v1','sky');existing.api.refresh();
  assert.equal(existing.values.get('sarina-mascot-v1'),'sky');
});
test('child theme picker click persists the selected card',()=>{
  const {listeners,values,attrs}=boot();
  const card={getAttribute(name){return name==='data-t'?'rainbow':null;}};
  const event={target:{closest(){return card;}},preventDefault(){},stopPropagation(){},stopImmediatePropagation(){}};
  listeners.click.forEach(fn=>fn(event));
  assert.equal(values.get('sarina-theme'),'rainbow');
  assert.equal(attrs['data-theme'],'rainbow');
});
test('parent role is left to the legacy parent theme handler',()=>{
  const {api,values,attrs,listeners}=boot({role:'parent',saved:'forest'});
  assert.equal(api.childMode(),false);
  assert.equal(api.select('ocean'),false);
  assert.equal(values.get('sarina-theme'),'forest');
  assert.equal(attrs['data-theme'],undefined);
  assert.equal(listeners.click.length,1);
  let prevented=false;
  const card={getAttribute(name){return name==='data-t'?'ocean':null;}};
  const event={target:{closest(){return card;}},preventDefault(){prevented=true;},stopPropagation(){},stopImmediatePropagation(){}};
  listeners.click.forEach(fn=>fn(event));
  assert.equal(prevented,false);
  assert.equal(values.get('sarina-theme'),'forest');
  assert.equal(attrs['data-theme'],undefined);
});

test('legacy theme handlers are gated and cannot overwrite the new engine',()=>{
  const childUx=fs.readFileSync(new URL('../child-ux-v35.js',import.meta.url),'utf8');
  const world=fs.readFileSync(new URL('../themes-world-v61.js',import.meta.url),'utf8');
  const stable=fs.readFileSync(new URL('../mascot-theme-stable-v62.js',import.meta.url),'utf8');
  assert.match(childUx,/window\.__sarinaThemeEngineV515 && window\.__sarinaThemeEngineV515\.childMode\(\)\) return;/);
  assert.match(world,/window\.__sarinaThemeEngineV515 && window\.__sarinaThemeEngineV515\.childMode\(\)\) return;/);
  assert.match(stable,/localStorage\.getItem\('sarina-theme'\) \|\| \(typeof S/);
});
test('legacy theme CSS has no unscoped card or hero selectors',()=>{
  const css=fs.readFileSync(new URL('../themes-3d-v59.js',import.meta.url),'utf8');
  assert.doesNotMatch(css,/\[data-theme="[^"]+"\]\s+\.card\s*,\s*\.sh-card/);
  assert.doesNotMatch(css,/\[data-theme="[^"]+"\]\s+\.fun-hero\s*,\s*\.hero/);
});

test('legacy theme IDs are normalized and migrated on startup',()=>{
  const {api,values,attrs}=boot({saved:'princess'});
  assert.equal(api.current(),'unicorn');
  assert.equal(values.get('sarina-theme'),'unicorn');
  assert.equal(attrs['data-theme'],'unicorn');
});

test('every legacy child picker exposes only the six supported themes',()=>{
  const childUx=fs.readFileSync(new URL('../child-ux-v35.js',import.meta.url),'utf8');
  const list=childUx.slice(childUx.indexOf('var THEME_LIST = ['),childUx.indexOf('];',childUx.indexOf('var THEME_LIST = [')));
  const ids=Array.from(list.matchAll(/id:'([^']+)'/g)).map(m=>m[1]);
  assert.deepEqual(ids,['unicorn','ocean','forest','lavender','sunset','rainbow']);
});

test('parent mode on the child device disables theme changes',()=>{
  const {api,values}=boot({role:'child',parentMode:true,saved:'forest'});
  assert.equal(api.childMode(),false);
  assert.equal(api.select('ocean'),false);
  assert.equal(values.get('sarina-theme'),'forest');
});
test('theme selection triggers app render to refresh selected indicator',()=>{
  const x=boot();let renders=0;x.context.render=()=>{renders++};
  const card={getAttribute(name){return name==='data-t'?'rainbow':null}};
  const event={target:{closest(){return card}},preventDefault(){},stopPropagation(){},stopImmediatePropagation(){}};
  x.listeners.click.forEach(fn=>fn(event));
  assert.equal(renders,1);
});

test('child theme picker uses illustrated cards with previews and selection state',()=>{
  const childUx=fs.readFileSync(new URL('../child-ux-v35.js',import.meta.url),'utf8');
  assert.match(childUx,/v515-theme-art/);
  assert.match(childUx,/v515-theme-desc/);
  assert.match(childUx,/aria-pressed=/);
  assert.match(childUx,/localStorage\.getItem\('sarina-theme'\)/);
});

test('engine leaves parent-selected theme flow available',()=>{
  const engine=fs.readFileSync(new URL('../sarina-theme-engine-v515.js',import.meta.url),'utf8');
  const childUx=fs.readFileSync(new URL('../child-ux-v35.js',import.meta.url),'utf8');
  assert.match(engine,/activateChildMode\(\);[\s\S]*setInterval\(function\(\)/);
  assert.match(childUx,/localStorage\.setItem\('sarina-theme',tid\)/);
  assert.match(childUx,/window\.__sarinaThemeEngineV515\.childMode\(\)\) return;/);
});
test('parent device does not have child theme engine active',()=>{
  const {api,attrs}=boot({role:'parent',saved:'forest'});
  assert.equal(api.childMode(),false);
  assert.equal(attrs['data-theme'],undefined);
});

test('child UI guard does not expose child controls in parent mode on Sarina device',()=>{
  const childUx=fs.readFileSync(new URL('../child-ux-v35.js',import.meta.url),'utf8');
  assert.match(childUx,/if\(typeof isParent!=='undefined' && isParent\) return false;\s*if\(typeof deviceRole!=='undefined' && deviceRole==='child'\) return true;/);
});

test('theme engine activates after the child role is selected after initial app boot',()=>{
  const values=new Map();
  const attrs={};
  const listeners={};
  let poll=null,cleared=false;
  const localStorage={
    getItem:k=>values.has(k)?values.get(k):null,
    setItem:(k,v)=>values.set(k,String(v)),
    removeItem:k=>values.delete(k)
  };
  const el=()=>({style:{},dataset:{},attributes:{},setAttribute(k,v){this.attributes[k]=String(v);},getAttribute(k){return this.attributes[k]||null;},appendChild(){},remove(){},classList:{toggle(){}}});
  const document={
    readyState:'complete',body:el(),head:{appendChild(){}},
    documentElement:{classList:{add(){}},setAttribute(k,v){attrs[k]=String(v);},getAttribute(k){return attrs[k]||null;}},
    addEventListener(type,fn){(listeners[type]??=[]).push(fn);},
    createElement:el,getElementById(){return null;},querySelectorAll(){return [];}
  };
  class MutationObserver{constructor(fn){this.fn=fn;}observe(){}}
  const window={};
  const context={
    window,document,localStorage,MutationObserver,deviceRole:'',isParent:false,S:{theme:'princess'},console,
    setTimeout,clearTimeout,
    setInterval(fn){poll=fn;return 7;},
    clearInterval(id){if(id===7)cleared=true;}
  };
  vm.runInNewContext(source,context,{filename:'sarina-theme-engine-v515.js'});
  assert.equal(window.__sarinaThemeEngineV515.childMode(),false);
  assert.equal(attrs['data-theme'],undefined);
  values.set('daftar-device-role-v2','child');
  context.deviceRole='child';
  poll();
  assert.equal(cleared,true);
  assert.equal(attrs['data-theme'],'unicorn');
  assert.equal(window.__sarinaThemeEngineV515.select('ocean'),true);
  assert.equal(attrs['data-theme'],'ocean');
  assert.equal(values.get('sarina-theme'),'ocean');
});
