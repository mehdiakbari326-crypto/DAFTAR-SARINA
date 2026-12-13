import test from 'node:test';
import assert from 'node:assert/strict';
import { authDiagnostic, isWorkerReady, mergeRolePayload, resolveRole } from '../worker.js';

test('worker requires a valid parent or child bearer token',()=>{
 const req=(token)=>new Request('https://example.test/family/sarina',{headers:token?{Authorization:'Bearer '+token}:{}});
 const env={FAMILY_PARENT_TOKEN:'p'.repeat(64),FAMILY_CHILD_TOKEN:'c'.repeat(64)};
 assert.equal(resolveRole(req('p'.repeat(64)),env),'parent');
 assert.equal(resolveRole(req('c'.repeat(64)),env),'child');
 assert.equal(resolveRole(req('x'.repeat(64)),env),'');
 assert.equal(resolveRole(req(''),env),'');
 assert.equal(resolveRole(req('p'.repeat(64)),{...env,FAMILY_CHILD_TOKEN:'p'.repeat(64)}),'');
 assert.equal(resolveRole(req('p'.repeat(47)),{...env,FAMILY_PARENT_TOKEN:'p'.repeat(47)}),'');
});

test('auth diagnostic reports only match state and never returns credential values',()=>{
 const env={FAMILY_PARENT_TOKEN:'p'.repeat(55),FAMILY_CHILD_TOKEN:'c'.repeat(55)};
 const req=(token)=>new Request('https://example.test/_diagnostics/auth-check',{headers:token?{Authorization:'Bearer '+token}:{}});
 const good=authDiagnostic(req('p'.repeat(55)),env);
 assert.deepEqual(good,{ok:true,check:'MATCH',matchedRole:'parent',authorizationReceived:true,parentPresent:true,childPresent:true,parentLength:55,childLength:55,tokensEqual:false});
 assert.equal(JSON.stringify(good).includes('p'.repeat(55)),false);
 const bad=authDiagnostic(req('x'.repeat(55)),env);
 assert.deepEqual(bad,{ok:true,check:'NO_MATCH',matchedRole:null,authorizationReceived:true,parentPresent:true,childPresent:true,parentLength:55,childLength:55,tokensEqual:false});
 const invalid=authDiagnostic(req('p'.repeat(55)),{...env,FAMILY_CHILD_TOKEN:'p'.repeat(55)});
 assert.equal(invalid.check,'CONFIG_INVALID');
});

test('empty test mode is ready only after first parent initialization',()=>{
 assert.equal(isWorkerReady({initialized:false,legacyImported:false},{ALLOW_EMPTY_INITIALIZE:'true'}),false);
 assert.equal(isWorkerReady({initialized:true,legacyImported:false},{REQUIRE_LEGACY_IMPORT:'false'}),true);
 assert.equal(isWorkerReady({initialized:true,legacyImported:false},{REQUIRE_LEGACY_IMPORT:'true'}),false);
 assert.equal(isWorkerReady({initialized:true,legacyImported:true},{REQUIRE_LEGACY_IMPORT:'true'}),true);
});

test('child writes only pending requests and cannot change family data',()=>{
 const current={name:'Sarina',parentPin:'9876',days:{d:{tasks:{t:{s:'done'}}}},pendingChanges:[{id:'p1',status:'approved',ts:10}]};
 const result=mergeRolePayload(current,{name:'tampered',parentPin:'0000',days:{},pendingChanges:[{id:'p1',status:'pending',ts:20},{id:'p2',status:'pending',ts:21}]},'child');
 assert.equal(result.name,'Sarina');
 assert.equal(result.parentPin,'9876');
 assert.deepEqual(result.days,current.days);
 assert.equal(result.pendingChanges.find(x=>x.id==='p1').status,'approved');
 assert.equal(result.pendingChanges.find(x=>x.id==='p2').status,'pending');
});

test('child cannot submit a full family write without pendingChanges',()=>{
 assert.throws(()=>mergeRolePayload({days:{}},{days:{tampered:true}},'child'),/only submit pendingChanges/);
});

test('parent writes go through conflict-aware family merge',()=>{
 const result=mergeRolePayload(
  {tasks:[{id:'a',title:'A'}],days:{d:{tasks:{a:{s:'done',updatedAt:10}}}},_updatedAt:10},
  {tasks:[{id:'b',title:'B'}],days:{d:{tasks:{b:{s:'done',updatedAt:20}}}},_updatedAt:20},
  'parent'
 );
 assert.deepEqual(result.tasks.map(x=>x.id).sort(),['a','b']);
 assert.ok(result.days.d.tasks.a&&result.days.d.tasks.b);
});
