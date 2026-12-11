import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../cloud-auth-v5.js',import.meta.url),'utf8');
function setup(role,token){
 const sent=[],store=new Map([['daftar-device-role-v2',role],['daftar-family-'+role+'-token-v1',token]]);
 const window={Capacitor:{isNativePlatform:()=>false},location:{href:'https://app.example/'},fetch:(input,init)=>{sent.push({input,init});return Promise.resolve({ok:true,status:200});},dispatchEvent(){}};
 const ctx={window,document:{addEventListener(){}},localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},Headers,Request,URL,Promise,CustomEvent:class{},console:{log(){},warn(){}},setTimeout(){}};
 vm.createContext(ctx);return {ctx,sent};
}
test('child cloud GET attaches child token',async()=>{const {ctx,sent}=setup('child','CHILD_TOKEN_SIMULATION_123456789012345678901234567890123456789012');vm.runInContext(source,ctx);await ctx.window.fetch('https://sarina-daftar-v9.mehdiakbari326.workers.dev/family/sarina');assert.equal(new Headers(sent[0].init.headers).get('Authorization'),'Bearer CHILD_TOKEN_SIMULATION_123456789012345678901234567890123456789012');});
test('parent cloud PUT attaches parent token',async()=>{const {ctx,sent}=setup('parent','PARENT_TOKEN_SIMULATION_123456789012345678901234567890123456789012');vm.runInContext(source,ctx);await ctx.window.fetch('https://sarina-daftar-v9.mehdiakbari326.workers.dev/family/sarina',{method:'PUT'});assert.equal(new Headers(sent[0].init.headers).get('Authorization'),'Bearer PARENT_TOKEN_SIMULATION_123456789012345678901234567890123456789012');});
test('missing child token fails closed without network request',async()=>{const {ctx,sent}=setup('child','');vm.runInContext(source,ctx);await assert.rejects(ctx.window.fetch('https://sarina-daftar-v9.mehdiakbari326.workers.dev/family/sarina'));assert.equal(sent.length,0);});