import test from 'node:test';
import assert from 'node:assert/strict';
import merge from '../sync-v5-merge.js';

test('merges independent IDs without dropping either side',()=>{
  const got=merge.mergeById([{id:'a',title:'A'}],[{id:'b',title:'B'}]);
  assert.deepEqual(got.map(x=>x.id),['a','b']);
});
test('newer record wins for the same ID',()=>{
  const got=merge.mergeById([{id:'x',value:'old',updatedAt:10}],[{id:'x',value:'new',updatedAt:20}]);
  assert.equal(got.length,1); assert.equal(got[0].value,'new');
});
test('deletion tombstone is retained and newer tombstone wins',()=>{
  const got=merge.mergeById([{id:'x',value:'live',updatedAt:10}],[{id:'x',_deleted:true,updatedAt:20}]);
  assert.deepEqual(got,[{id:'x',value:'live',_deleted:true,updatedAt:20}]);
});
test('older remote status cannot overwrite newer local status',()=>{
  const got=merge.mergeMap({task:{s:'done',updatedAt:30}},{task:{s:'missed',updatedAt:20}});
  assert.equal(got.task.s,'done');
});
test('merges days, behaviors and notes independently',()=>{
  const got=merge.mergeDays(
    {'2026-12-10':{tasks:{a:{s:'done',updatedAt:3}},notes:[{id:'n1',text:'one'}]}},
    {'2026-12-10':{behaviors:{b:{s:'yes',updatedAt:4}},notes:[{id:'n2',text:'two'}]}}
  );
  const day=got['2026-12-10'];
  assert.equal(day.tasks.a.s,'done'); assert.equal(day.behaviors.b.s,'yes');
  assert.deepEqual(day.notes.map(x=>x.id),['n1','n2']);
});
test('merge does not mutate either input',()=>{
  const a=[{id:'a',nested:{v:1}}], b=[{id:'b'}];
  merge.mergeById(a,b);
  assert.deepEqual(a,[{id:'a',nested:{v:1}}]); assert.deepEqual(b,[{id:'b'}]);
});

test('preserves legacy notes that have no ID',()=>{
  const got=merge.mergeDays({'d':{notes:[{text:'legacy note'}]}},{'d':{notes:[{text:'another note'}] }});
  assert.equal(got.d.notes.length,2);
});
