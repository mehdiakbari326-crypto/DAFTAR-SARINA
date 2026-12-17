import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';

const source = fs.readFileSync(new URL('../score-ledger-v97.js', import.meta.url), 'utf8');
function setup(){
  const today='2026-12-11';
  const stats={
    '2026-12-11':{done:2,missed:1,pos:1,neg:0},
    '2026-12-10':{done:1,missed:0,pos:0,neg:1},
    '2026-12-09':{done:0,missed:1,pos:0,neg:0}
  };
  const S={
    days:Object.fromEntries(Object.keys(stats).map(k=>[k,{tasks:{},notes:[],behaviors:{}}])),
    bonusByDay:{'2026-12-11':2,'2026-12-10':-1},
    bonusMeta:{'2026-12-11':{v:2,at:10},'2026-12-10':{v:-1,at:10}},
    claims:[{id:'c1',c:3}]
  };
  const ctx={
    S,
    todayKey:()=>today,
    addDays:(key,n)=>{const d=new Date(key+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);},
    dayStats:k=>({...stats[k]}),
    score:st=>rawScore(st)+(Number(st&&st._bonus)||0),
    setTimeout:()=>0,
    setInterval:()=>0,
    console:{log:()=>{}}
  };
  function rawScore(st){return (st.done||0)+(st.pos||0)-(st.missed||0)-(st.neg||0);}
  ctx.score.__raw=rawScore;
  ctx.window=ctx;
  vm.createContext(ctx);
  vm.runInContext(source,ctx);
  return ctx;
}

test('signed daily, weekly and lifetime totals include bonus exactly once',()=>{
  const c=setup();
  assert.equal(c.dayTotal('2026-12-11'),4); // 2 + 1 - 1 + 2
  assert.equal(c.weekScore(),2); // day 11:4, day 10:-1, day 9:-1
  assert.equal(c.lifetimeScore(),2); // gross lifetime 4 - 1 - 1
  assert.equal(c.safeTotalScore(),0); // net after claim cost 3
});

test('spendable score subtracts claims and never becomes negative',()=>{
  const c=setup();
  assert.equal(c.availablePoints(),0); // lifetime 2 less claim cost 3 is clamped at zero
  c.S.claims=[{id:'a',c:99}];
  assert.equal(c.availablePoints(),0);
});

test('claim costs with distinct claim ids remain independently countable',()=>{
  const c=setup();
  c.S.claims=[{id:'reward-claim-1',rewardId:'reward-1',c:2},{id:'reward-claim-2',rewardId:'reward-1',c:2}];
  assert.equal(c.__scoreLedger97.spent(),4);
});
