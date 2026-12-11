import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';

function harness(fetchImpl){
 const store=new Map();
 const listeners={};
 const window={
  location:{href:'https://app.example/'},
  fetch:fetchImpl,
  addEventListener:(n,fn)=>{(listeners[n]||(listeners[n]=[])).push(fn);},
  dispatchEvent:(event)=>{(listeners[event.type]||[]).forEach(fn=>fn(event));}
 };
 const context={
  window, URL, Promise, Date, JSON, String, Number, CustomEvent:function(type,options){this.type=type;this.detail=options&&options.detail;},
  localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)},
  document:{getElementById:()=>null},
  console:{log:()=>{}}
 };
 vm.runInNewContext(fs.readFileSync(new URL('../cloud-diagnostics-v1.js',import.meta.url),'utf8'),context);
 return {window,store};
}

test('records successful family request without storing headers or payload',async()=>{
 const h=harness(async()=>new Response('{}',{status:200}));
 await h.window.fetch('https://sarina-daftar-v9.mehdiakbari326.workers.dev/family/sarina',{method:'PUT',headers:{Authorization:'Bearer SUPER_SECRET'}});
 const d=h.window.__sarinaCloudDiagnostic.getLast();
 assert.equal(d.category,'HTTP_OK');
 assert.equal(d.method,'PUT');
 assert.equal(d.status,200);
 assert.equal(JSON.stringify(d).includes('SUPER_SECRET'),false);
});

test('categorizes authorization and server failures',async()=>{
 for(const [status,category] of [[401,'HTTP_401'],[403,'HTTP_403'],[503,'HTTP_5XX']]){
  const h=harness(async()=>new Response('{}',{status}));
  await h.window.fetch('https://sarina-daftar-v9.mehdiakbari326.workers.dev/family/sarina');
  assert.equal(h.window.__sarinaCloudDiagnostic.getLast().category,category);
 }
});

test('does not intercept health or unrelated hosts',async()=>{
 let calls=0;
 const h=harness(async()=>{calls++;return new Response('{}',{status:503});});
 await h.window.fetch('https://sarina-daftar-v9.mehdiakbari326.workers.dev/health');
 await h.window.fetch('https://example.com/family/sarina');
 assert.equal(calls,2);
 assert.equal(h.window.__sarinaCloudDiagnostic.getLast(),null);
});

test('records network errors without exposing error details',async()=>{
 const h=harness(async()=>{throw new Error('offline');});
 await assert.rejects(h.window.fetch('https://sarina-daftar-v9.mehdiakbari326.workers.dev/family/sarina'));
 assert.equal(h.window.__sarinaCloudDiagnostic.getLast().category,'NETWORK_ERROR');
});

test('records safe role and token metadata without secret values',async()=>{
 let h;
 h=harness(async()=>{
  h.window.dispatchEvent(new CustomEvent('sarina-cloud-auth-diagnostic',{detail:{
   role:'parent',tokenPresent:true,tokenLength:55,authorizationAttached:true
  }}));
  return new Response('{}',{status:401});
 });
 await h.window.fetch('https://sarina-daftar-v9.mehdiakbari326.workers.dev/family/sarina');
 const d=h.window.__sarinaCloudDiagnostic.getLast();
 assert.equal(d.category,'HTTP_401');
 assert.equal(d.role,'parent');
 assert.equal(d.tokenPresent,true);
 assert.equal(d.tokenLength,55);
 assert.equal(d.authorizationAttached,true);
 assert.equal(JSON.stringify(d).includes('Bearer'),false);
});
