import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import merge from '../sync-v5-merge.js';

test('merges independent IDs without dropping either side',()=>{
 const got=merge.mergeById([{id:'a',title:'A'}],[{id:'b',title:'B'}]);
 assert.deepEqual(got.map(x=>x.id),['a','b']);
});
test('newer record wins for the same ID',()=>{
 const got=merge.mergeById([{id:'x',value:'old',updatedAt:10}],[{id:'x',value:'new',updatedAt:20}]);
 assert.equal(got.length,1);assert.equal(got[0].value,'new');
});
test('newer tombstone suppresses deleted note',()=>{
 const got=merge.mergeDays({d:{notes:[{id:'n',t:'gone',ts:10}]}},{d:{notes:[],noteTombstones:[{id:'n',_deleted:true,updatedAt:20}]}});
 assert.deepEqual(got.d.notes,[]);
});
test('newer task tombstone suppresses removed task',()=>{
 const got=merge.mergeDays({d:{tasks:{t1:{s:'done',updatedAt:10}}}},{d:{taskTombstones:[{id:'t1',_deleted:true,updatedAt:20}]}});
 assert.equal(got.d.tasks.t1,undefined);
});
test('newer task status wins across devices',()=>{
 const got=merge.mergeDays({d:{tasks:{t1:{s:'missed',updatedAt:10}}}},{d:{tasks:{t1:{s:'done',updatedAt:20}}}});
 assert.equal(got.d.tasks.t1.s,'done');
});
test('legacy primitive task status remains primitive and local wins ties',()=>{
 const got=merge.mergeDays({d:{tasks:{t1:'missed'}}},{d:{tasks:{t1:'done'}}});
 assert.equal(got.d.tasks.t1,'done');
});
test('preserves legacy notes without IDs',()=>{
 const got=merge.mergeDays({d:{notes:[{t:'one'}]}},{d:{notes:[{t:'two'}]}});
 assert.equal(got.d.notes.length,2);
});
test('merges days, behaviors and notes independently',()=>{
 const got=merge.mergeDays({d:{tasks:{a:{s:'done',updatedAt:3}},notes:[{id:'n1',t:'one'}]}},{d:{behaviors:{b:{s:'yes',updatedAt:4}},notes:[{id:'n2',t:'two'}]}});
 assert.equal(got.d.tasks.a.s,'done');assert.equal(got.d.behaviors.b.s,'yes');assert.deepEqual(got.d.notes.map(x=>x.id),['n1','n2']);
});
test('merge does not mutate inputs',()=>{
 const a=[{id:'a',nested:{v:1}}],b=[{id:'b'}];merge.mergeById(a,b);
 assert.deepEqual(a,[{id:'a',nested:{v:1}}]);assert.deepEqual(b,[{id:'b'}]);
});

test('legacy notes without IDs are removed by a stable tombstone key',()=>{
 const source={d:{notes:[{t:'old',type:'pos',ts:5}]}};
 const note=source.d.notes[0], key=merge.keyOf(note);
 const got=merge.mergeDays(source,{d:{notes:[],noteTombstones:[{_key:key,_deleted:true,updatedAt:10}]}});
 assert.equal(got.d.notes.length,0);
});

test('array merge keeps independent records but honors deletion markers',()=>{
 const tombs={tasks:{gone:{_deleted:true,updatedAt:30}}};
 const got=merge.mergeArray([{id:'keep',title:'K'} ,{id:'gone',title:'G'}],[{id:'local',title:'L'}],tombs,'tasks');
 assert.deepEqual(got.map(x=>x.id),['keep','local']);
});
test('tombstone merge preserves deletions from both devices',()=>{
 const got=merge.mergeTombstones({tasks:{a:{_deleted:true,updatedAt:10}}},{tasks:{b:{_deleted:true,updatedAt:20}}});
 assert.deepEqual(Object.keys(got.tasks).sort(),['a','b']);
});

test('mutation adapter stamps task edits and note deletion tombstones',()=>{
 const state={days:{d:{tasks:{t1:{s:'done',t:'Task'}},notes:[{id:'n1',t:'old',ts:1}]}}};
 const context={
  window:{SarinaV5Merge:merge},
  S:state,
  localStorage:{getItem:()=>null},
  document:{addEventListener:()=>{}},
  console:{log:()=>{},warn:()=>{}},
  Date,Math,JSON,Object,Array,Promise,
  mutDay:function(k,fn){const d=JSON.parse(JSON.stringify(state.days[k]));fn(d);state.days[k]=d;},
  setTimeout
 };
 vm.runInNewContext(readFileSync(new URL('../sync-v5-adapter.js',import.meta.url),'utf8'),context);
 context.mutDay('d',day=>{day.tasks.t1.s='missed';day.notes=[];});
 assert.ok(state.days.d.tasks.t1.updatedAt>0);
 assert.equal(state.days.d.noteTombstones.length,1);
 assert.equal(state.days.d.noteTombstones[0].id,'n1');
});

test('child pending copy cannot undo a parent approval',()=>{
 const got=merge.mergePending([{id:'p1',status:'approved',ts:10}],[{id:'p1',status:'pending',ts:20}]);
 assert.equal(got[0].status,'approved');
});
test('new terminal rejection supersedes a pending request',()=>{
 const got=merge.mergePending([{id:'p1',status:'pending',ts:10}],[{id:'p1',status:'rejected',ts:20}]);
 assert.equal(got[0].status,'rejected');
});

test('task status transitions preserve the signed score across every direction',()=>{
 const state={days:{d:{tasks:{homework:{t:'انجام تکالیف',s:'done'}},notes:[]}}};
 const ctx={
  window:{SarinaV5Merge:merge}, S:state,
  localStorage:{getItem:()=>null}, document:{addEventListener:()=>{}},
  Date,Math,JSON,Object,Array,Promise,console:{log:()=>{},warn:()=>{}},
  getDay:k=>state.days[k]||{tasks:{},notes:[]},
  updateStreak(){},saveProfile(){},render(){},
  mutDay(k,fn){const d=JSON.parse(JSON.stringify(state.days[k]||{tasks:{},notes:[]}));fn(d);state.days[k]=d;}
 };
 vm.runInNewContext(readFileSync(new URL('../sync-v5-adapter.js',import.meta.url),'utf8'),ctx);
 function score(){
  const r=state.days.d.tasks.homework||{};
  return (r.s==='done'?1:0)-(r.s==='missed'?1:0);
 }
 function choose(status){
  ctx.mutDay('d',day=>{
   if(!day.tasks.homework)day.tasks.homework={t:'انجام تکالیف'};
   if(day.tasks.homework.s===status)delete day.tasks.homework.s;
   else day.tasks.homework.s=status;
  });
 }
 let remote=JSON.parse(JSON.stringify(state.days));
 assert.equal(score(),1);
 choose('missed');
 assert.equal(score(),-1);
 let merged=merge.mergeDays(remote,state.days);
 assert.equal(merged.d.tasks.homework.s,'missed');
 remote=JSON.parse(JSON.stringify(merged));
 choose('done');
 assert.equal(score(),1);
 merged=merge.mergeDays(remote,state.days);
 assert.equal(merged.d.tasks.homework.s,'done');
 remote=JSON.parse(JSON.stringify(merged));
 choose('done');
 assert.equal(score(),0);
 merged=merge.mergeDays(remote,state.days);
 assert.equal(merged.d.tasks.homework.s,undefined);
 remote=JSON.parse(JSON.stringify(merged));
 choose('missed');
 assert.equal(score(),-1);
 merged=merge.mergeDays(remote,state.days);
 assert.equal(merged.d.tasks.homework.s,'missed');
 remote=JSON.parse(JSON.stringify(merged));
 choose('missed');
 assert.equal(score(),0);
 merged=merge.mergeDays(remote,state.days);
 assert.equal(merged.d.tasks.homework.s,undefined);
});

test('a task edit is stamped before save and render are called',()=>{
 const state={days:{d:{tasks:{t1:{t:'Task',s:'done',updatedAt:100}},notes:[]}}};
 const order=[];
 const ctx={
  window:{SarinaV5Merge:merge},S:state,localStorage:{getItem:()=>null},
  document:{addEventListener:()=>{}},Date,Math,JSON,Object,Array,Promise,
  getDay:k=>state.days[k],updateStreak(){order.push('streak');},
  saveProfile(){order.push('save');assert.ok(state.days.d.tasks.t1.updatedAt>100);},
  render(){order.push('render');assert.ok(state.days.d.tasks.t1.updatedAt>100);},
  mutDay(k,fn){const d=JSON.parse(JSON.stringify(state.days[k]));fn(d);state.days[k]=d;}
 };
 vm.runInNewContext(readFileSync(new URL('../sync-v5-adapter.js',import.meta.url),'utf8'),ctx);
 ctx.mutDay('d',d=>{d.tasks.t1.s='missed';});
 assert.deepEqual(order,['streak','save','render']);
});

test('a local task edit can be rebased above a remote device clock',()=>{
 const source=readFileSync(new URL('../sync-patch-v84.js',import.meta.url),'utf8');
 assert.match(source,/rebaseDirtyTaskEdits\(remote\.days\|\|\{\}, payload\.days\|\|\{\}\)/);
 assert.match(source,/remoteClock\+1/);
});

test('legacy v81 writer is disabled whenever v5 sync owns writes',()=>{
 const source=readFileSync(new URL('../sync-core-v81.js',import.meta.url),'utf8');
 assert.match(source,/function corePush\(\)\s*\{\s*if\(window\.__SARINA_V5_SYNC_OWNER\) return Promise\.resolve\(false\)/);
 assert.match(source,/function schedulePush\(\)\s*\{\s*if\(window\.__SARINA_V5_SYNC_OWNER\) return/);
 assert.match(source,/function patchLegacy\(\)\s*\{\s*if\(window\.__SARINA_V5_SYNC_OWNER\) return false/);
});

test('newer task record can intentionally clear a previous status',()=>{
 const got=merge.mergeDays(
  {d:{tasks:{homework:{t:'انجام تکالیف',s:'done',updatedAt:10,eventId:'old'}}}},
  {d:{tasks:{homework:{t:'انجام تکالیف',updatedAt:20,eventId:'clear'}}}}
 );
 assert.equal(got.d.tasks.homework.s,undefined);
 assert.equal(got.d.tasks.homework.updatedAt,20);
});


test('health consumption date from cloud wins over stale device copy in either merge direction',()=>{
 const cloud=[{id:'icecream',title:'بستنی',lastDate:'2026-12-12',lastDateAt:200,updatedAt:200,eventId:'new'}];
 const stale=[{id:'icecream',title:'بستنی',lastDate:'',lastDateAt:0,updatedAt:0}];
 assert.equal(merge.mergeHealthItems(cloud,stale)[0].lastDate,'2026-12-12');
 assert.equal(merge.mergeHealthItems(stale,cloud)[0].lastDate,'2026-12-12');
});

test('newer health date clear propagates instead of resurrecting an older date',()=>{
 const old=[{id:'icecream',lastDate:'2026-12-10',lastDateAt:100,updatedAt:100}];
 const cleared=[{id:'icecream',lastDate:'',lastDateAt:200,updatedAt:200}];
 const got=merge.mergeHealthItems(old,cleared);
 assert.equal(got[0].lastDate,'');
 assert.equal(got[0].lastDateAt,200);
});

test('health metadata edit and consumption date merge independently',()=>{
 const metadata=[{id:'icecream',title:'بستنی ویژه',cooldownDays:14,updatedAt:300,lastDate:'2026-12-10',lastDateAt:100}];
 const consumption=[{id:'icecream',title:'بستنی',cooldownDays:7,updatedAt:200,lastDate:'2026-12-12',lastDateAt:250}];
 const got=merge.mergeHealthItems(metadata,consumption)[0];
 assert.equal(got.title,'بستنی ویژه');
 assert.equal(got.cooldownDays,14);
 assert.equal(got.lastDate,'2026-12-12');
 assert.equal(got.lastDateAt,250);
});

test('health deletion tombstone prevents deleted item resurrection',()=>{
 const tombs={healthItems:{icecream:{_deleted:true,updatedAt:300,eventId:'delete'}}};
 const got=merge.mergeHealthItems([{id:'icecream',title:'بستنی',updatedAt:100}],[],tombs);
 assert.deepEqual(got,[]);
});

test('daily weight uses the newer edit timestamp across devices',()=>{
 const cloud={d:{weight:25,weightAt:300,weightEventId:'cloud'}};
 const stale={d:{weight:24,weightAt:200,weightEventId:'old'}};
 assert.equal(merge.mergeDays(cloud,stale).d.weight,25);
 assert.equal(merge.mergeDays(stale,cloud).d.weight,25);
});

test('approved health request stamps the item and leaves a terminal approval marker',()=>{
 const state={healthItems:[{id:'icecream',title:'بستنی'}],pendingChanges:[{
  id:'p1',type:'health-log',payload:{id:'icecream',date:'2026-12-12'},status:'pending',ts:10
 }]};
 const ctx={
  window:{S:state,__sarinaSync:{push(){return Promise.resolve(true);}}},
  S:state,document:{addEventListener(){}},localStorage:{getItem(){return null;}},
  Date,Math,JSON,Object,Array,Promise,console:{log(){},warn(){}},
  setInterval(){return 1;},setTimeout(fn){fn();return 1;},
  lsSave(){},saveProfile(){},render(){},showToast(){}
 };
 vm.runInNewContext(readFileSync(new URL('../pending-stable-v73.js',import.meta.url),'utf8'),ctx);
 ctx.window.approvePending('p1');
 assert.equal(state.healthItems[0].lastDate,'2026-12-12');
 assert.ok(state.healthItems[0].lastDateAt>0);
 assert.ok(state.healthItems[0].updatedAt>0);
 assert.equal(state.pendingChanges.some(p=>p.status==='approved'&&p.tombstone===1),true);
});


test('parent direct health log stamps the consumption date for synchronization',()=>{
 const item={id:'icecream',lastDate:'2026-12-10',lastDateAt:10,updatedAt:10};
 const state={healthItems:[item]};
 const ctx={
  window:{__sarinaSync:{push(){return Promise.resolve(true);}}},
  S:state,isParent:true,deviceRole:'parent',
  document:{addEventListener(){}},Date,Math,JSON,Object,Array,Promise,
  logHealth(id){state.healthItems[0].lastDate='2026-12-12';},
  lsSave(){},console:{log(){}}
 };
 vm.runInNewContext(readFileSync(new URL('../health-date-sync-v34.js',import.meta.url),'utf8'),ctx);
 ctx.logHealth('icecream');
 assert.equal(item.lastDate,'2026-12-12');
 assert.ok(item.lastDateAt>10);
 assert.ok(item.updatedAt>10);
});

test('child health request does not falsely timestamp its stale local consumption date',()=>{
 const item={id:'icecream',lastDate:'2026-12-10',lastDateAt:10,updatedAt:10};
 const state={healthItems:[item]};
 const ctx={
  window:{},S:state,isParent:false,deviceRole:'child',
  document:{addEventListener(){}},Date,Math,JSON,Object,Array,Promise,
  logHealth(){},console:{log(){}}
 };
 vm.runInNewContext(readFileSync(new URL('../health-date-sync-v34.js',import.meta.url),'utf8'),ctx);
 ctx.logHealth('icecream');
 assert.equal(item.lastDate,'2026-12-10');
 assert.equal(item.lastDateAt,10);
 assert.equal(item.updatedAt,10);
});
