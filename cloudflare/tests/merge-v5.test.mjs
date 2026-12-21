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
  {d:{notes:[{id:'n1',t:'x',ts:1}],noteTombstones:[{id:'n1',_deleted:true,updatedAt:5}]}},
  {d:{notes:[{id:'n1',t:'x',ts:1}]}}
 );
 assert.equal(got.d.notes.length,0);
});
test('server merge keeps idless note deletion tombstones',()=>{
 const note={t:'old',type:'pos',ts:5};
 const key='@json:'+JSON.stringify(note);
 const got=mergeDays(
  {d:{notes:[note]}},
  {d:{notes:[],noteTombstones:[{_key:key,_deleted:true,updatedAt:10}]}}
 );
 assert.equal(got.d.notes.length,0);
});
test('server merge keeps independent catalog items and honors delete tombstones',()=>{
 const got=mergeArray(
  [{id:'a',title:'A'},{id:'gone',title:'G'}],
  [{id:'b',title:'B'}],
  {tasks:{gone:{_deleted:true,updatedAt:30}}},
  'tasks'
 );
 assert.deepEqual(got.map(x=>x.id).sort(),['a','b']);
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

// --- v5.17.7: string behaviors + tombstones on Worker ---
test('string posBehaviors are merged (not dropped by mergeById)', ()=>{
  const got = mergeArray(
    ['کمک به مادر', 'مرتب کردن اتاق'],
    ['کمک به مادر', 'خواندن کتاب'],
    {},
    'posBehaviors'
  );
  assert.deepEqual(got.sort(), ['خواندن کتاب', 'کمک به مادر', 'مرتب کردن اتاق'].sort());
});

test('title tombstone removes deleted string behavior on server merge', ()=>{
  const tombs = {
    posBehaviors: {
      'کمک به مادر': { _deleted: true, at: 100, updatedAt: 100 },
      '@json:"کمک به مادر"': { _deleted: true, at: 100, updatedAt: 100 }
    }
  };
  const got = mergeArray(
    ['کمک به مادر', 'مرتب کردن اتاق'],
    ['کمک به مادر', 'خواندن کتاب'],
    tombs,
    'posBehaviors'
  );
  assert.ok(!got.includes('کمک به مادر'));
  assert.ok(got.includes('مرتب کردن اتاق'));
  assert.ok(got.includes('خواندن کتاب'));
});

test('family merge keeps string behavior tombstone against stale cloud list', ()=>{
  const got = mergeFamily(
    {
      posBehaviors: ['مرتب کردن اتاق'],
      _v5Tombstones: {
        posBehaviors: {
          'کمک به مادر': { _deleted: true, updatedAt: 500 },
          '@json:"کمک به مادر"': { _deleted: true, updatedAt: 500 }
        }
      },
      _updatedAt: 500
    },
    {
      posBehaviors: ['کمک به مادر', 'خواندن کتاب'],
      _updatedAt: 100
    }
  );
  assert.ok(!got.posBehaviors.includes('کمک به مادر'));
  assert.ok(got.posBehaviors.includes('خواندن کتاب') || got.posBehaviors.includes('مرتب کردن اتاق'));
  assert.ok(got._v5Tombstones.posBehaviors['کمک به مادر']);
});

test('two devices delete different string behaviors; both stay deleted', ()=>{
  const got = mergeFamily(
    {
      posBehaviors: ['C'],
      _v5Tombstones: { posBehaviors: { 'A': { _deleted: true, updatedAt: 10 } } },
      _updatedAt: 10
    },
    {
      posBehaviors: ['C'],
      _v5Tombstones: { posBehaviors: { 'B': { _deleted: true, updatedAt: 20 } } },
      _updatedAt: 20
    }
  );
  assert.ok(!got.posBehaviors.includes('A'));
  assert.ok(!got.posBehaviors.includes('B'));
  assert.ok(got.posBehaviors.includes('C'));
  assert.ok(got._v5Tombstones.posBehaviors.A);
  assert.ok(got._v5Tombstones.posBehaviors.B);
});
