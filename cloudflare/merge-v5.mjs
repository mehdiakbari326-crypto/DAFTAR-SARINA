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
 left=Array.isArray(left)?left:[];
 right=Array.isArray(right)?right:[];
 const dead=(tombs||{})[collection]||{};
 const titleKey=x=>{
  if(x==null) return '';
  if(typeof x==='string') return String(x).trim().toLowerCase();
  const tt=x.title||x.t||x.name||x.label||'';
  return String(tt).trim().toLowerCase();
 };
 const isDead=x=>{
  if(x==null) return true;
  const keys=[];
  if(typeof x==='string'){
    const s=String(x).trim();
    keys.push(s, s.toLowerCase(), '@json:'+JSON.stringify(x), '@json:'+JSON.stringify(s));
  }else if(typeof x==='object'){
    if(x.id!=null) keys.push(String(x.id));
    const tk=titleKey(x);
    if(tk) keys.push(tk);
  }
  for(const k of keys){
    const t=dead[k];
    if(!t) continue;
    if(t._deleted===false) continue;
    if(t._deleted||t.at||t.updatedAt||t.eventId) return true;
  }
  return false;
 };
 const hasString=left.some(x=>typeof x==='string')||right.some(x=>typeof x==='string');
 if(hasString){
  const seen=Object.create(null);
  const out=[];
  const add=arr=>{
   for(const x of (Array.isArray(arr)?arr:[])){
    if(typeof x!=='string') continue;
    const s=String(x).trim();
    if(!s||seen[s]) continue;
    if(isDead(s)||isDead(x)) continue;
    seen[s]=1;
    out.push(s);
   }
  };
  add(left);
  add(right);
  return out;
 }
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
  const a=(left&&left[k])||{},b=(right&&right[k])||{},d={};
  for(const p of Object.keys(a)){
   if(!['tasks','behaviors','notes','noteTombstones','taskTombstones','weight','weightAt','weightEventId'].includes(p)) d[p]=clone(a[p]);
  }
  for(const p of Object.keys(b)){
   if(['tasks','behaviors','notes','noteTombstones','taskTombstones','weight','weightAt','weightEventId'].includes(p)) continue;
   if(d[p]==null) d[p]=clone(b[p]);
   else if(typeof d[p]==='object'&&typeof b[p]==='object') d[p]=compare(b[p],d[p])>=0?clone(b[p]):d[p];
   else d[p]=b[p];
  }
  d.tasks=mergeMap(a.tasks||{},b.tasks||{});
  d.behaviors=mergeMap(a.behaviors||{},b.behaviors||{});
  const notes=mergeById(a.notes||[],b.notes||[]);
  const noteTombs=mergeById(a.noteTombstones||[],b.noteTombstones||[]);
  const deadNotes=new Set();
  for(const t of noteTombs){
   if(t&&t.id!=null) deadNotes.add(String(t.id));
   if(t&&t._key!=null) deadNotes.add(String(t._key));
  }
  d.notes=notes.filter(n=>{
   if(!n) return false;
   if(n.id!=null&&deadNotes.has(String(n.id))) return false;
   if(deadNotes.has(keyOf(n))) return false;
   return true;
  });
  d.noteTombstones=noteTombs;
  const taskTombs=mergeById(a.taskTombstones||[],b.taskTombstones||[]);
  d.taskTombstones=taskTombs;
  for(const t of taskTombs){
   if(t&&t.id!=null&&d.tasks[String(t.id)]&&compare(t,d.tasks[String(t.id)])>=0) delete d.tasks[String(t.id)];
  }
  // weight LWW by weightAt
  const wa=Number(a.weightAt)||0,wb=Number(b.weightAt)||0;
  if(wb>wa){ d.weight=b.weight; d.weightAt=b.weightAt; d.weightEventId=b.weightEventId; }
  else if(wa>0){ d.weight=a.weight; d.weightAt=a.weightAt; d.weightEventId=a.weightEventId; }
  else if(b.weight!=null){ d.weight=b.weight; d.weightAt=b.weightAt; d.weightEventId=b.weightEventId; }
  out[k]=d;
 }
 return out;
}
export function mergeHealthItems(left,right,tombstones={}){
 left=Array.isArray(left)?left:[];
 right=Array.isArray(right)?right:[];
 const dead=(tombstones||{}).healthItems||{};
 const ids=new Map();
 for(const x of left.concat(right)){
  if(!x||x.id==null) continue;
  const id=String(x.id);
  if(!ids.has(id)) ids.set(id,[]);
  ids.get(id).push(x);
 }
 const out=[];
 for(const [id,arr] of ids){
  let winner=arr[0];
  for(const x of arr) if(compare(x,winner)>=0) winner=x;
  const merged=clone(winner);
  let bestDate=null,bestAt=-1;
  for(const x of arr){
   const at=Number(x.lastDateAt)||0;
   if(at>bestAt){ bestAt=at; bestDate=x; }
  }
  if(bestDate){
   merged.lastDate=bestDate.lastDate||'';
   if(bestDate.lastDateAt!=null) merged.lastDateAt=Number(bestDate.lastDateAt)||0;
  }
  const tomb=dead[id]||(merged.title&&dead[String(merged.title).trim().toLowerCase()]);
  if(tomb&&(tomb._deleted||tomb.at||tomb.updatedAt)) continue;
  out.push(merged);
 }
 return out;
}
export function mergeFamily(current,incoming){
 current=current||{}; incoming=incoming||{};
 const ca=Number(current._updatedAt)||0, ia=Number(incoming._updatedAt)||0;
 const older=ca<=ia?current:incoming;
 const newer=ca<=ia?incoming:current;
 const tombs=mergeTombstones(current._v5Tombstones,incoming._v5Tombstones);
 const claims=mergeById(current.claims,incoming.claims);
 const ccr=Number(current._claimsResetAt)||0, icr=Number(incoming._claimsResetAt)||0;
 return {
  name:newer.name||older.name||'',
  tasks:mergeArray(current.tasks,incoming.tasks,tombs,'tasks'),
  days:mergeDays(current.days,incoming.days),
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
