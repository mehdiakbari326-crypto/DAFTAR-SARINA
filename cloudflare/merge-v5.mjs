function clone(x){return x==null?x:JSON.parse(JSON.stringify(x));}
function clock(x){
 if(!x||typeof x!=='object')return 0;
 return Number(x.updatedAt||x.lastDateAt||x._updatedAt||x.ts||x.timestamp||x.t||x.at||0)||0;
}
function compare(a,b){
 const ca=clock(a),cb=clock(b);
 if(ca!==cb)return ca>cb?1:-1;
 const ea=String(a&&a.eventId||''),eb=String(b&&b.eventId||'');
 if(ea!==eb)return ea>eb?1:-1;
 return 0;
}
function keyOf(x){
 if(x&&x.id!=null)return String(x.id);
 if(x&&x._key!=null)return String(x._key);
 return '@json:'+JSON.stringify(x);
}
export function mergeById(left,right){
 const map=Object.create(null),order=[];
 function put(x){
  if(!x||typeof x!=='object')return;
  const id=keyOf(x);
  if(!Object.prototype.hasOwnProperty.call(map,id)){map[id]=clone(x);order.push(id);return;}
  const old=map[id],cmp=compare(x,old);
  if(cmp>0)map[id]=Object.assign({},clone(old),clone(x));
  else if(cmp===0)map[id]=Object.assign({},clone(old),clone(x));
 }
 (Array.isArray(left)?left:[]).forEach(put);
 (Array.isArray(right)?right:[]).forEach(put);
 return order.map(id=>map[id]);
}
export function mergeMap(left,right){
 const out=Object.create(null),keys=Object.create(null);
 Object.keys(left||{}).forEach(k=>keys[k]=1);
 Object.keys(right||{}).forEach(k=>keys[k]=1);
 Object.keys(keys).forEach(k=>{
  const a=left&&left[k],b=right&&right[k];
  if(a==null)out[k]=clone(b);
  else if(b==null)out[k]=clone(a);
  else if(typeof a!=='object'||typeof b!=='object')out[k]=clone(b);
  else out[k]=clone(compare(b,a)>=0?b:a);
 });
 return out;
}
export function mergePending(left,right){
 const map=Object.create(null),order=[];
 const terminal=x=>!!(x&&(x.status==='approved'||x.status==='rejected'));
 function put(x){
  if(!x||x.id==null)return;
  const id=String(x.id);
  if(!Object.prototype.hasOwnProperty.call(map,id)){map[id]=clone(x);order.push(id);return;}
  const old=map[id];
  if(terminal(old)&&!terminal(x))return;
  if(terminal(x)&&!terminal(old)){map[id]=clone(x);return;}
  if(compare(x,old)>=0)map[id]=Object.assign({},clone(old),clone(x));
 }
 (Array.isArray(left)?left:[]).forEach(put);
 (Array.isArray(right)?right:[]).forEach(put);
 return order.map(id=>map[id]);
}
export function mergeTombstones(left,right){
 const out={},collections=Object.create(null);
 Object.keys(left||{}).forEach(k=>collections[k]=1);
 Object.keys(right||{}).forEach(k=>collections[k]=1);
 Object.keys(collections).forEach(k=>{
  const a=(left||{})[k]||{},b=(right||{})[k]||{},ids=Object.create(null),m={};
  Object.keys(a).forEach(id=>ids[id]=1);
  Object.keys(b).forEach(id=>ids[id]=1);
  Object.keys(ids).forEach(id=>{
   if(a[id]==null)m[id]=clone(b[id]);
   else if(b[id]==null)m[id]=clone(a[id]);
   else m[id]=compare(b[id],a[id])>=0?clone(b[id]):clone(a[id]);
  });
  out[k]=m;
 });
 return out;
}
export function mergeArray(left,right,tombstones={},collection='items'){
 const arr=mergeById(left,right), dead=(tombstones||{})[collection]||{};
 return arr.filter(x=>{
  if(!x||x.id==null)return true;
  const tomb=dead[String(x.id)];
  return !tomb||compare(tomb,x)<0;
 });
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
  let dateSource;
  if(!a) dateSource=b;
  else if(!b) dateSource=a;
  else if(tb>ta) dateSource=b;
  else if(ta>tb) dateSource=a;
  else {
    const aHas=!!(a.lastDate && String(a.lastDate).trim());
    const bHas=!!(b.lastDate && String(b.lastDate).trim());
    if(bHas && !aHas) dateSource=b;
    else if(aHas && !bHas) dateSource=a;
    else dateSource=compare(b,a)>=0?b:a;
  }
  if(dateSource&&(dateSource.lastDateAt!=null||Object.prototype.hasOwnProperty.call(dateSource,'lastDate'))){
   if(dateSource.lastDate!=null && String(dateSource.lastDate).trim()!=='')
     merged.lastDate=dateSource.lastDate;
   else if(merged.lastDate==null) merged.lastDate='';
   if(dateSource.lastDateAt!=null)merged.lastDateAt=Number(dateSource.lastDateAt)||0;
  }
  merged.updatedAt=Math.max(Number(a&&a.updatedAt)||0,Number(b&&b.updatedAt)||0,ta,tb);
  const tomb=(tombstones.healthItems||{})[id];
  if(!tomb||compare(tomb,merged)<0)out.push(merged);
 }
 return out;
}
export function mergeDays(left,right){
 const out={},keys=Object.create(null);
 Object.keys(left||{}).forEach(k=>keys[k]=1);
 Object.keys(right||{}).forEach(k=>keys[k]=1);
 Object.keys(keys).forEach(k=>{
  const a=(left&&left[k])||{},b=(right&&right[k])||{},d={};
  Object.keys(a).forEach(p=>{
   if(!['tasks','behaviors','notes','noteTombstones','taskTombstones','weight','weightAt','weightEventId'].includes(p))d[p]=clone(a[p]);
  });
  Object.keys(b).forEach(p=>{
   if(!['tasks','behaviors','notes','noteTombstones','taskTombstones','weight','weightAt','weightEventId'].includes(p)){
    if(a[p]==null)d[p]=clone(b[p]);
   }
  });
  const wa=Number(a.weightAt)||0, wb=Number(b.weightAt)||0;
  const bWeightWins=b.weight!=null&&(a.weight==null||wb>wa||(wb===wa&&String(b.weightEventId||'')>String(a.weightEventId||'')));
  if(bWeightWins){d.weight=b.weight;d.weightAt=wb;d.weightEventId=b.weightEventId||'';}
  else if(a.weight!=null){d.weight=a.weight;d.weightAt=wa;d.weightEventId=a.weightEventId||'';}
  d.tasks=mergeMap(a.tasks,b.tasks);
  d.behaviors=mergeMap(a.behaviors,b.behaviors);
  d.notes=mergeById(a.notes,b.notes);
  d.noteTombstones=mergeById(a.noteTombstones,b.noteTombstones);
  d.taskTombstones=mergeById(a.taskTombstones,b.taskTombstones);
  const nt=Object.create(null),tt=Object.create(null);
  d.noteTombstones.forEach(x=>{if(x&&x._deleted)nt[keyOf(x)]=x;});
  d.taskTombstones.forEach(x=>{if(x&&x._deleted&&x.id!=null)tt[String(x.id)]=x;});
  d.notes=d.notes.filter(n=>{
   const tomb=nt[keyOf(n)];
   return !tomb||compare(tomb,n)<0;
  });
  Object.keys(d.tasks).forEach(id=>{
   const tomb=tt[id];
   if(tomb&&compare(tomb,d.tasks[id])>=0)delete d.tasks[id];
  });
  out[k]=d;
 });
 return out;
}
function fieldClock(meta){
  meta = meta || {};
  return { at: Number(meta.at || meta.updatedAt || 0) || 0, eventId: String(meta.eventId || '') };
}
export function mergeFamily(current,incoming){
  current=current||{}; incoming=incoming||{};
  const tombs=mergeTombstones(current._v5Tombstones,incoming._v5Tombstones);
  return {
  days:mergeDays(current.days||{},incoming.days||{}),
  tasks:mergeArray(current.tasks||[],incoming.tasks||[],tombs,'tasks'),
  rewards:mergeArray(current.rewards||[],incoming.rewards||[],tombs,'rewards'),
  claims:mergeArray(current.claims||[],incoming.claims||[],tombs,'claims'),
  parentTasks:mergeById(current.parentTasks||[],incoming.parentTasks||[]),
  posBehaviors:mergeArray(current.posBehaviors||[],incoming.posBehaviors||[],tombs,'posBehaviors'),
  negBehaviors:mergeArray(current.negBehaviors||[],incoming.negBehaviors||[],tombs,'negBehaviors'),
  healthItems:mergeHealthItems(current.healthItems||[],incoming.healthItems||[],tombs),
  pendingChanges:mergePending(current.pendingChanges||[],incoming.pendingChanges||[]),
  goal:incoming.goal!=null?incoming.goal:current.goal,
  parentPin:incoming.parentPin||current.parentPin,
  play:Object.assign({},current.play||{},incoming.play||{}),
  bonusMeta:Object.assign({},current.bonusMeta||{},incoming.bonusMeta||{}),
  bonusByDay:Object.assign({},current.bonusByDay||{},incoming.bonusByDay||{}),
  _v5Tombstones:tombs,
  _fieldMeta:Object.assign({},current._fieldMeta||{},incoming._fieldMeta||{}),
  _pendingClosed:Object.assign({},current._pendingClosed||{},incoming._pendingClosed||{})
 };
}
