import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import merge from '../sync-v5-merge.js';

const app2 = fs.readFileSync(new URL('../app2.js', import.meta.url), 'utf8');
const adapter = fs.readFileSync(new URL('../sync-v5-adapter.js', import.meta.url), 'utf8');

function makeApp(){
  const state = {
    tasks:[{id:'homework',title:'انجام تکالیف'},{id:'reading',title:'کتاب خواندن'}],
    days:{d:{tasks:{
      homework:{t:'انجام تکالیف',s:'done'},
      reading:{t:'کتاب خواندن',s:'done'}
    },notes:[]}}
  };
  const handlers=[];
  const ctx={
    window:{S:state,SarinaV5Merge:merge},
    S:state, deviceRole:'parent', isParent:true, curKey:'d',
    app:{contains(){return true;}},
    document:{addEventListener(name,fn,capture){handlers.push({name,fn,capture});}},
    localStorage:{getItem(){return null;}},
    getDay(k){return state.days[k]||{tasks:{},notes:[]};},
    mutDay(k,fn){const d=JSON.parse(JSON.stringify(state.days[k]||{tasks:{},notes:[]}));fn(d);state.days[k]=d;},
    updateStreak(){}, saveProfile(){}, render(){}, showToast(){},
    uid(){return 'generated-'+Date.now();},
    Date,Math,JSON,Object,Array,Promise,console:{log(){},warn(){}}
  };
  const start=app2.indexOf("document.addEventListener('click',function(e){");
  assert.notEqual(start,-1,'app2 task click handler exists');
  const end=app2.indexOf('},true);',start);
  assert.notEqual(end,-1,'app2 task click handler end exists');
  vm.runInNewContext(app2.slice(start,end+8),ctx);
  vm.runInNewContext(adapter,ctx);
  const clickHandler=handlers[0].fn;
  function click(id,status){
    const target={
      dataset:{id,s:status},
      getAttribute(name){return name==='data-act'?'mark':null;},
      closest(){return this;}
    };
    clickHandler({target,preventDefault(){}});
  }
  function score(){
    const tasks=state.days.d.tasks||{};
    return state.tasks.reduce((sum,t)=>{
      const s=tasks[t.id]&&tasks[t.id].s;
      return sum+(s==='done'?1:s==='missed'?-1:0);
    },0);
  }
  return {state,click,score};
}

test('real app2 task click handler applies every signed status transition once',()=>{
  const app=makeApp();
  assert.equal(app.score(),2);
  app.click('homework','missed');
  assert.equal(app.state.days.d.tasks.homework.s,'missed');
  assert.equal(app.score(),0); // +1 -> -1, delta -2
  app.click('homework','done');
  assert.equal(app.state.days.d.tasks.homework.s,'done');
  assert.equal(app.score(),2); // -1 -> +1, delta +2
  app.click('homework','done');
  assert.equal(app.state.days.d.tasks.homework.s,undefined);
  assert.equal(app.score(),1); // +1 -> 0, delta -1
  app.click('homework','missed');
  assert.equal(app.state.days.d.tasks.homework.s,'missed');
  assert.equal(app.score(),0); // 0 -> -1, delta -1
  app.click('homework','missed');
  assert.equal(app.state.days.d.tasks.homework.s,undefined);
  assert.equal(app.score(),1); // -1 -> 0, delta +1
  assert.equal(app.state.days.d.tasks.reading.s,'done'); // other task is untouched
});

test('same task identity cannot mutate another task status',()=>{
  const app=makeApp();
  app.click('homework','missed');
  assert.equal(app.state.days.d.tasks.homework.s,'missed');
  assert.equal(app.state.days.d.tasks.reading.s,'done');
});
