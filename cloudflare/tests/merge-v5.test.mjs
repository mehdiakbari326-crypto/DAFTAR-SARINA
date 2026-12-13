import test from 'node:test';
import assert from 'node:assert/strict';
import {mergeDays,mergeFamily,mergeArray,mergeTombstones,mergePending,mergeHealthItems} from '../merge-v5.mjs';

test('server merge keeps independent task edits and chooses newest status',()=>{
 const got=mergeDays(
  {d:{tasks:{a:{s:'done',updatedAt:10},b:{s:'missed',updatedAt:10}}}},
  {d:{tasks:{a:{s:'missed',updatedAt:20},c:{s:'done',updatedAt:15}}}}
 );
 assert.equal(got.d.tasks.a.s,'missed');
 assert.equal(got.d.tasks.b.s,'missed');
 assert.equal(got.d.tasks.c.s,'done');
});
test('server merge does not resurrect deleted notes',()=>{
 const got=mergeDays(
  {d:{notes:[{id:'n1',t:'deleted',ts:5}]}},
  {d:{notes:[],noteTombstones:[{id:'n1',_deleted:true,updatedAt:10}]}}
 );
 assert.equal(got.d.notes.length,0);
});
test('server merge keeps idless note deletion tombstones',()=>{
 const n={t:'old',type:'pos',ts:5};
 const got=mergeDays({d:{notes:[n]}},{d:{noteTombstones:[{_key:'@json:'+JSON.stringify(n),_deleted:true,updatedAt:10}]}});
 assert.equal(got.d.notes.length,0);
});
test('server merge keeps independent catalog items and honors delete tombstones',()=>{
 const tombs=mergeTombstones({tasks:{gone:{_deleted:true,updatedAt:10}}},{tasks:{alsoGone:{_deleted:true,updatedAt:20}}});
 const got=mergeArray([{id:'keep'},{id:'gone'}],[{id:'new'}],tombs,'tasks');
 assert.deepEqual(got.map(x=>x.id),['keep','new']);
});
test('family merge retains records from both parent devices',()=>{
 const got=mergeFamily(
  {tasks:[{id:'a',title:'A'}],rewards:[{id:'r1',t:'one'}],days:{d:{tasks:{a:{s:'done',updatedAt:1}}}},_updatedAt:10},
  {tasks:[{id:'b',title:'B'}],rewards:[{id:'r2',t:'two'}],days:{d:{tasks:{b:{s:'done',updatedAt:2}}}},_updatedAt:20}
 );
 assert.deepEqual(got.tasks.map(x=>x.id).sort(),['a','b']);
 assert.deepEqual(got.rewards.map(x=>x.id).sort(),['r1','r2']);
 assert.ok(got.days.d.tasks.a&&got.days.d.tasks.b);
});
test('family merge keeps tombstones across requests',()=>{
 const got=mergeFamily(
  {_v5Tombstones:{tasks:{a:{_deleted:true,updatedAt:10}}},tasks:[{id:'a',title:'A'}]},
  {tasks:[{id:'b',title:'B'}]}
 );
 assert.deepEqual(got.tasks.map(x=>x.id),['b']);
 assert.ok(got._v5Tombstones.tasks.a);
});

test('server does not roll back parent approval from a stale child pending copy',()=>{
 const got=mergePending([{id:'p1',status:'approved',ts:10}],[{id:'p1',status:'pending',ts:20}]);
 assert.equal(got[0].status,'approved');
});

test('server merge treats a newer task record as a replacement, including status removal',()=>{
 const got=mergeDays(
  {d:{tasks:{homework:{t:'انجام تکالیف',s:'done',updatedAt:10,eventId:'old'}}}},
  {d:{tasks:{homework:{t:'انجام تکالیف',updatedAt:20,eventId:'clear'}}}}
 );
 assert.equal(got.d.tasks.homework.s,undefined);
 assert.equal(got.d.tasks.homework.updatedAt,20);
});


test('server health merge keeps newest consumption date against stale parent payload',()=>{
 const got=mergeFamily(
  {healthItems:[{id:'icecream',title:'بستنی',lastDate:'2026-12-12',lastDateAt:200,updatedAt:200}]},
  {healthItems:[{id:'icecream',title:'بستنی',lastDate:'',lastDateAt:0,updatedAt:0}]}
 );
 assert.equal(got.healthItems[0].lastDate,'2026-12-12');
});

test('server health merge propagates a newer cleared consumption date',()=>{
 const got=mergeFamily(
  {healthItems:[{id:'icecream',lastDate:'2026-12-10',lastDateAt:100,updatedAt:100}]},
  {healthItems:[{id:'icecream',lastDate:'',lastDateAt:200,updatedAt:200}]}
 );
 assert.equal(got.healthItems[0].lastDate,'');
 assert.equal(got.healthItems[0].lastDateAt,200);
});

test('server health merge applies health item deletion tombstones',()=>{
 const got=mergeFamily(
  {_v5Tombstones:{healthItems:{icecream:{_deleted:true,updatedAt:300}}},healthItems:[]},
  {healthItems:[{id:'icecream',title:'بستنی',updatedAt:100}]}
 );
 assert.deepEqual(got.healthItems,[]);
});

test('server weight merge prefers newest timestamp, not last writer',()=>{
 const got=mergeDays(
  {d:{weight:25,weightAt:300,weightEventId:'new'}},
  {d:{weight:24,weightAt:200,weightEventId:'old'}}
 );
 assert.equal(got.d.weight,25);
});
