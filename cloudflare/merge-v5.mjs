function clone(x){return x==null?x:JSON.parse(JSON.stringify(x));}
function clock(x){
 if(!x||typeof x!=='object')return 0;
 return Number(x.updatedAt||x.lastDateAt||x._updatedAt||x.ts||x.timestamp||x.t||x.at||0)||0;
}
function compare(a,b){
 const aa=clock(a),bb=clock(b);
 if(aa!==bb)return aa>bb?1:-1;
 const ae=String(a&&a.eventId||''),be=String(b&&b.eventId||'');
 return ae===be?0:(ae>be?1:-1);
}
function keyOf(x){
 if(x&&x.id!=null)return String(x.id);
 if(x&&x._key!=null)return String(x._key);
 return '@json:'+JSON.stringify(x);
}
export function mergeById(left,right){
 const map=new Map(),order=[];
 function put(x){
  if(!x||typeof x!=='object')return;
  const k=keyOf(x);
  if(!map.has(k)){map.set(k,clone(x));order.push(k);return;}
  const old=map.get(k);
  map.set(k,Object.assign({},compare(x,old)>=0?old:x,compare(x,old)>=0?x:old));
 }
 (Array.isArray(left)?left:[]).forEach(put);
 (Array.isArray(right)?right:[]).forEach(put);
 return order.map(k=>map.get(k));
}
export function mergeMap(left,right){
 const out={},keys=new Set([...Object.keys(left||{}),...Object.keys(right||{})]);
 for(const k of keys){
  const a=left&&left[k],b=right&&right[k];
  if(a==null)out[k]=clone(b);
  else if(b==null)out[k]=clone(a);
  else if(typeof a!=='object'||typeof b!=='object')out[k]=clone(b);
  else out[k]=clone(compare(b,a)>=0?b:a);
 }
 return out;
}
export function mergePending(left,right){
 const map=new Map(),order=[];
 const terminal=x=>!!(x&&(x.status==='approved'||x.status==='rejected'));
 function put(x){
  if(!x||x.id==null)return;
  const id=String(x.id),old=map.get(id);
  if(!old){map.set(id,clone(x));order.push(id);return;}
  if(terminal(old)&&!terminal(x))return;
  if(terminal(x)&&!terminal(old)){map.set(id,clone(x));return;}
  if(compare(x,old)>=0)map.set(id,Object.assign({},clone(old),clone(x)));
 }
 (Array.isArray(left)?left:[]).forEach(put);
 (Array.isArray(right)?right:[]).forEach(put);
 return order.map(id=>map.get(id));
}
export function mergeTombstones(left,right){
 const out={},collections=new Set([...Object.keys(left||{}),...Object.keys(right||{})]);
 for(const c of collections)out[c]=mergeMap((left||{})[c]||{},(right||{})[c]||{});
 return out;
}
export function mergeArray(left,right,tombs={},collection){
 const dead=(tombs||{})[collection]||{};
 const titleKey=x=>{
  if(x==null) return '';
  if(typeof x==='string') return x.trim().toLowerCase();
  const tt=x.title||x.t||x.name||x.label||'';
  return String(tt).trim().toLowerCase();
 };
 const isDead=x=>{
  if(!x) return true;
  const byId=x.id!=null?dead[String(x.id)]:null;
  const byTitle=titleKey(x)?dead[titleKey(x)]:null;
  const t=byId||byTitle;
  if(!t) return false;
  if(t._deleted===false) return false;
  return !!(t._deleted||t.at||t.updatedAt);
 };
 const live=mergeById(left,right).filter(x=>x && !isDead(x));
 const best=Object.create(null);
 const out=[];
 for(const x of live){
  const k=titleKey(x);
  if(!k){ out.push(x); continue; }
  const prev=best[k];
  if(!prev || compare(x,prev)>=0) best[k]=x;
 }
 Object.keys(best).forEach(k=>out.push(best[k]));
 return out;
}
export function mergeDays(left,right){
 const out={},keys=new Set([...Object.keys(left||{}),...Object.keys(right||{})]);
 for(const k of keys){
  const a=(left&&left[k])||{},b=(right&&right[k])||{},d={...clone(a||{})};
  Object.keys(b).forEach(p=>{
   if(!['tasks','behaviors','notes','noteTombstones','taskTombstones','weight','weightAt','weightEventId'].includes(p))d[p]=clone(b[p]);
  });
  const wa=Number(a.weightAt)||0,wb=Number(b.weightAt)||0;
  const bWeightWins=b.weight!=null&&(a.weight==null||wb>wa||(wb===wa&&(wb===0||String(b.weightEventId||'')>String(a.weightEventId||''))));
  if(bWeightWins){d.weight=b.weight;d.weightAt=wb;d.weightEventId=b.weightEventId||'';}
  d.tasks=mergeMap(a.tasks||{},b.tasks||{});
  d.behaviors=mergeMap(a.behaviors||{},b.behaviors||{});
  d.notes=mergeById(a.notes||[],b.notes||[]);
  d.noteTombstones=mergeById(a.noteTombstones||[],b.noteTombstones||[]);
  d.taskTombstones=mergeById(a.taskTombstones||[],b.taskTombstones||[]);
  const noteDead=new Map(d.noteTombstones.filter(x=>x&&x._deleted).map(x=>[keyOf(x),x]));
  d.notes=d.notes.filter(n=>{
   const t=noteDead.get(keyOf(n));return !t||compare(t,n)<0;
  });
  const taskDead=new Map(d.taskTombstones.filter(x=>x&&x._deleted&&x.id!=null).map(x=>[String(x.id),x]));
  Object.keys(d.tasks).forEach(id=>{
   const t=taskDead.get(id);if(t&&compare(t,d.tasks[id])>=0)delete d.tasks[id];
  });
  out[k]=d;
 }
 return out;
}
export function mergeHealthItems(left,right,tombstones={}){
 left=Array.isArray(left)?left:[];
 right=Array.isArray(right)?right:[];
 const ids=new Set([...left,...right].filter(x=>x&&x.id!=null).map(x=>String(x.id)));
 const out=[];
 for(const id of ids){
  const a=left.find(x=>x&&String(x.id)===id);
  const b=right.find(x=>x&&String(x.id)===id);
  const winner=!a?b:(!b?a:(compare(b,a)>=0?b:a));
  const merged=Object.assign({},clone(winner||{}));
  const ta=Number(a&&a.lastDateAt)||0,tb=Number(b&&b.lastDateAt)||0;
  const dateSource=!a?b:(!b?a:(tb>ta?b:(ta>tb?a:(compare(b,a)>=0?b:a))));
  if(dateSource&&(dateSource.lastDateAt!=null||Object.prototype.hasOwnProperty.call(dateSource,'lastDate'))){
   merged.lastDate=dateSource.lastDate||'';
   if(dateSource.lastDateAt!=null)merged.lastDateAt=Number(dateSource.lastDateAt)||0;
  }
  merged.updatedAt=Math.max(Number(a&&a.updatedAt)||0,Number(b&&b.updatedAt)||0,ta,tb);
  const dead=tombstones.healthItems||{};
  const tombById=dead[id];
  const tk=String(merged.title||merged.t||merged.name||'').trim().toLowerCase();
  const tombByTitle=tk?dead[tk]:null;
  const tomb=tombById||tombByTitle;
  if(tomb && tomb._deleted!==false){
    continue;
  }
  out.push(merged);
 }
 const best=Object.create(null);
 const deduped=[];
 for(const x of out){
  const k=String(x.title||x.t||x.name||'').trim().toLowerCase();
  if(!k){ deduped.push(x); continue; }
  const prev=best[k];
  if(!prev || compare(x,prev)>=0) best[k]=x;
 }
 Object.keys(best).forEach(k=>deduped.push(best[k]));
 return deduped;
}

export function mergeFamily(current,incoming){
 current=current||{};incoming=incoming||{};
 const ca=Number(current._updatedAt||0),ia=Number(incoming._updatedAt||Date.now());
 const newer=ia>=ca?incoming:current,older=ia>=ca?current:incoming;
 const tombs=mergeTombstones(current._v5Tombstones,incoming._v5Tombstones);
 const cr=Number(current._daysResetAt&&current._daysResetAt._all||0);
 const ir=Number(incoming._daysResetAt&&incoming._daysResetAt._all||0);
 let days;
 if(ir>cr)days=clone(incoming.days||{});
 else if(cr>ir)days=clone(current.days||{});
 else{
  days=mergeDays(current.days||{},incoming.days||{});
  const resets={...(current._daysResetAt||{}),...(incoming._daysResetAt||{})};
  for(const dk of Object.keys(resets)){
   if(dk==='_all')continue;
   const ia2=Number(incoming._daysResetAt&&incoming._daysResetAt[dk]||0);
   const ca2=Number(current._daysResetAt&&current._daysResetAt[dk]||0);
   if(ia2>ca2)days[dk]=clone(incoming.days&&incoming.days[dk]||{tasks:{},notes:[],behaviors:{}});
   else if(ca2>ia2)days[dk]=clone(current.days&&current.days[dk]||{tasks:{},notes:[],behaviors:{}});
  }
 }
 const icr=Number(incoming._claimsResetAt||0),ccr=Number(current._claimsResetAt||0);
 const claims=icr>ccr?mergeArray([],incoming.claims,tombs,'claims')
  :ccr>icr?mergeArray([],current.claims,tombs,'claims')
  :mergeArray(current.claims,incoming.claims,tombs,'claims');
 return {
  ...clone(older),...clone(newer),
  name:newer.name||older.name||'سارینا',
  tasks:mergeArray(current.tasks,incoming.tasks,tombs,'tasks'),
  days,
  rewards:mergeArray(current.rewards,incoming.rewards,tombs,'rewards'),
  claims,
  goal:newer.goal!=null?newer.goal:(older.goal!=null?older.goal:15),
  parentTasks:mergeArray(current.parentTasks,incoming.parentTasks,tombs,'parentTasks'),
  parentPin:newer.parentPin||older.parentPin||'1234',
  posBehaviors:mergeArray(current.posBehaviors,incoming.posBehaviors,tombs,'posBehaviors'),
  negBehaviors:mergeArray(current.negBehaviors,incoming.negBehaviors,tombs,'negBehaviors'),
  healthItems:mergeHealthItems(current.healthItems||[],incoming.healthItems||[],tombs),
  pendingChanges:mergePending(current.pendingChanges,incoming.pendingChanges),
  bonusLog:mergeById(current.bonusLog,incoming.bonusLog),
  bonusByDay:mergeMap(older.bonusByDay,newer.bonusByDay),
  bonusMeta:mergeMap(older.bonusMeta,newer.bonusMeta),
  play:Object.assign({},current.play||{},incoming.play||{}),
  _v5Tombstones:tombs,
  _daysResetAt:mergeMap(older._daysResetAt,newer._daysResetAt),
  _claimsResetAt:Math.max(ccr,icr)||undefined,
  _updatedAt:Math.max(ca,ia,Date.now()),
  _device:incoming._device||current._device||''
 };
}
