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
