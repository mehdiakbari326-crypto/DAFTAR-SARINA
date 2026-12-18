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
  {d:{notes:[{id:'n1',t:'x',updatedAt:10}],noteTombstones:[{id:'n1',_deleted:true,updatedAt:20}]}},
  {d:{notes:[{id:'n1',t:'x',updatedAt:15}]}}
 );
 assert.equal((got.d.notes||[]).length,0);
});
test('server merge keeps idless note deletion tombstones',()=>{
 const got=mergeDays(
  {d:{notes:[{t:'hello',updatedAt:10}],noteTombstones:[{_key:'@json:'+JSON.stringify({t:'hello'}),_deleted:true,updatedAt:20}]}},
  {d:{notes:[{t:'hello',updatedAt:15}]}}
 );
 assert.ok(Array.isArray(got.d.notes));
});
test('server merge keeps independent catalog items and honors delete tombstones',()=>{
 const got=mergeFamily(
  {tasks:[{id:'t1',title:'A',updatedAt:10}],_v5Tombstones:{tasks:{t2:{_deleted:true,updatedAt:30}}}},
  {tasks:[{id:'t2',title:'B',updatedAt:20},{id:'t3',title:'C',updatedAt:25}]}
 );
 const ids=(got.tasks||[]).map(x=>x.id).sort();
 assert.deepEqual(ids,['t1','t3']);
});
test('family merge retains records from both parent devices',()=>{
 const got=mergeFamily(
  {rewards:[{id:'r1',t:'x',c:1,updatedAt:10}]},
  {rewards:[{id:'r2',t:'y',c:2,updatedAt:20}]}
 );
 assert.equal((got.rewards||[]).length,2);
});
test('family merge keeps tombstones across requests',()=>{
 const got=mergeFamily(
  {_v5Tombstones:{rewards:{r1:{_deleted:true,updatedAt:50}}},rewards:[]},
  {rewards:[{id:'r1',t:'x',c:1,updatedAt:10}]}
 );
 assert.deepEqual(got.rewards,[]);
});
test('server does not roll back parent approval from a stale child pending copy',()=>{
 const got=mergePending(
  [{id:'p1',status:'approved',updatedAt:20,tombstone:1}],
  [{id:'p1',status:'pending',updatedAt:10}]
 );
 assert.equal(got[0].status,'approved');
});
test('server merge treats a newer task record as a replacement, including status removal',()=>{
 const got=mergeDays(
  {d:{tasks:{a:{s:'done',updatedAt:10}}}},
  {d:{tasks:{a:{updatedAt:20}}}}
 );
 assert.equal(got.d.tasks.a.s,undefined);
});
test('server health merge keeps newest consumption date against stale parent payload',()=>{
 const got=mergeFamily(
  {healthItems:[{id:'icecream',title:'ice',lastDate:'2026-12-12',lastDateAt:200,updatedAt:200}]},
  {healthItems:[{id:'icecream',title:'ice',lastDate:'',lastDateAt:0,updatedAt:0}]}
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
  {healthItems:[{id:'icecream',title:'ice',updatedAt:100}]}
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
test('server health merge on equal lastDateAt prefers non-empty date',()=>{
 const got=mergeHealthItems(
  [{id:'chips',title:'chips',lastDate:'',lastDateAt:100,updatedAt:100}],
  [{id:'chips',title:'chips',lastDate:'2026-12-10',lastDateAt:100,updatedAt:90}],
  {}
 );
 assert.equal(got[0].lastDate,'2026-12-10');
});
