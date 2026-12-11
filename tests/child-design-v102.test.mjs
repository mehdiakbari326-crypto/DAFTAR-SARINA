import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../child-design-v102.js',import.meta.url),'utf8');
function contextFor(role='child'){
 const styles=[],classes=new Set(),ctx={};
 const body={classList:{toggle:(k,v)=>v?classes.add(k):classes.delete(k)}};
 const document={body,head:{appendChild:x=>styles.push(x)},createElement:()=>({}),getElementById:id=>styles.find(x=>x.id===id)||null};
 const store=new Map([['daftar-device-role-v2',role]]);
 Object.assign(ctx,{window:{},document,localStorage:{getItem:k=>store.get(k)||null},deviceRole:role,isParent:role==='parent',
  S:{tasks:[{id:'a'},{id:'b'},{id:'c'}]},curKey:'today',dayStats:()=>({done:2}),todayKey:()=> 'today',
  todayView:()=>'<div class="level-card">level</div><div class="datebar">date</div><li class="task s-done">task</li>',
  render(){ctx.lastHtml=ctx.todayView();},console:{log(){},warn(){}},Promise,Math,Number,Array,String,Object,JSON});
 vm.createContext(ctx);return {ctx,classes,styles};
}
test('child sees adventure card and real app selectors receive styles',()=>{
 const {ctx,classes,styles}=contextFor();vm.runInContext(source,ctx);
 assert.ok(classes.has('sh-child'));assert.match(ctx.lastHtml,/class="sh-adventure102"/);assert.match(ctx.lastHtml,/2\/3/);
 const css=styles[0].textContent;for(const x of ['.hero','#mainTabs','.card','.task','.seg','.level-card'])assert.ok(css.includes(x));
 assert.ok(!css.includes('.sh-hero'));
});
test('parent mode never receives child-only class or card',()=>{
 const {ctx,classes}=contextFor('parent');vm.runInContext(source,ctx);
 assert.ok(!classes.has('sh-child'));assert.ok(!ctx.todayView().includes('sh-adventure102'));
});
test('design layer leaves network and sync APIs untouched and installs no observer',()=>{
 const {ctx}=contextFor();const fetch=()=>Promise.resolve({ok:true});ctx.window.fetch=fetch;
 ctx.MutationObserver=class{constructor(){throw Error('not expected')}};
 vm.runInContext(source,ctx);assert.equal(ctx.window.fetch,fetch);assert.equal(ctx.window.__sarinaSync,undefined);
 assert.doesNotMatch(source,/MutationObserver/);
});