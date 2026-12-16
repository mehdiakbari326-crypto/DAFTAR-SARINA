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
 return mergeById(left,right).filter(x=>{
  if(!x||x.id==null)return true;
  const t=(tombs[collection]||{})[String(x.id)];
  return !t||compare(t,x)<0;
 });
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
  const tomb=(tombstones.healthItems||{})[id];
  if(!tomb||compare(tomb,merged)<0)out.push(merged);
 }
 return out;
}

function fieldClock(meta){
  meta = meta || {};
  return { at: Number(meta.at || meta.updatedAt || 0) || 0, eventId: String(meta.eventId || '') };
}
/** Pick scalar by per-field meta (at, eventId); fallback to document LWW */
export function pickScalarField(current, incoming, key){
  current = current || {}; incoming = incoming || {};
  const cm = fieldClock((current._fieldMeta || {})[key]);
  const im = fieldClock((incoming._fieldMeta || {})[key]);
  const hasC = Object.prototype.hasOwnProperty.call(current, key);
  const hasI = Object.prototype.hasOwnProperty.call(incoming, key);
  if (im.at > cm.at) return { value: hasI ? incoming[key] : current[key], meta: (incoming._fieldMeta || {})[key] || null };
  if (cm.at > im.at) return { value: hasC ? current[key] : incoming[key], meta: (current._fieldMeta || {})[key] || null };
  if (im.eventId && im.eventId > cm.eventId) return { value: hasI ? incoming[key] : current[key], meta: (incoming._fieldMeta || {})[key] || null };
  if (cm.eventId && cm.eventId > im.eventId) return { value: hasC ? current[key] : incoming[key], meta: (current._fieldMeta || {})[key] || null };
  const ca = Number(current._updatedAt || 0), ia = Number(incoming._updatedAt || 0);
  if (hasI && (!hasC || ia >= ca)) return { value: incoming[key], meta: (incoming._fieldMeta || {})[key] || null };
  if (hasC) return { value: current[key], meta: (current._fieldMeta || {})[key] || null };
  return { value: undefined, meta: null };
}

export function mergeFieldMetaMaps(left, right){
  const out = { ...(left || {}) };
  const r = right || {};
  for (const k of Object.keys(r)) {
    const lc = fieldClock(out[k]);
    const rc = fieldClock(r[k]);
    if (rc.at > lc.at || (rc.at === lc.at && rc.eventId > lc.eventId)) out[k] = r[k];
    else if (!out[k]) out[k] = r[k];
  }
  return out;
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
 const nameP=pickScalarField(current,incoming,'name');
 const goalP=pickScalarField(current,incoming,'goal');
 const pinP=pickScalarField(current,incoming,'parentPin');
 const tomanP=pickScalarField(current,incoming,'tomanPerStar');
 const themeP=pickScalarField(current,incoming,'theme');
 const mascotP=pickScalarField(current,incoming,'mascot');
 const streakP=pickScalarField(current,incoming,'streak');
 const lastP=pickScalarField(current,incoming,'lastActive');
 const playP=pickScalarField(current,incoming,'play');
 const fieldMeta=mergeFieldMetaMaps(current._fieldMeta,incoming._fieldMeta);
 if(nameP.meta) fieldMeta.name=nameP.meta;
 if(goalP.meta) fieldMeta.goal=goalP.meta;
 if(pinP.meta) fieldMeta.parentPin=pinP.meta;
 if(tomanP.meta) fieldMeta.tomanPerStar=tomanP.meta;
 if(themeP.meta) fieldMeta.theme=themeP.meta;
 if(mascotP.meta) fieldMeta.mascot=mascotP.meta;
 if(streakP.meta) fieldMeta.streak=streakP.meta;
 if(lastP.meta) fieldMeta.lastActive=lastP.meta;
 if(playP.meta) fieldMeta.play=playP.meta;
 return {
  ...clone(older),...clone(newer),
  name:(nameP.value!=null&&nameP.value!=='')?nameP.value:(newer.name||older.name||'سارینا'),
  tasks:mergeArray(current.tasks,incoming.tasks,tombs,'tasks'),
  days,
  rewards:mergeArray(current.rewards,incoming.rewards,tombs,'rewards'),
  claims,
  goal:goalP.value!=null?goalP.value:(newer.goal!=null?newer.goal:(older.goal!=null?older.goal:15)),
  tomanPerStar:tomanP.value!=null?tomanP.value:(newer.tomanPerStar!=null?newer.tomanPerStar:older.tomanPerStar),
  theme:themeP.value!=null?themeP.value:(Object.prototype.hasOwnProperty.call(newer,'theme')?newer.theme:older.theme),
  mascot:mascotP.value!=null?mascotP.value:(Object.prototype.hasOwnProperty.call(newer,'mascot')?newer.mascot:older.mascot),
  streak:streakP.value!=null?streakP.value:(newer.streak!=null?newer.streak:older.streak),
  lastActive:lastP.value!=null?lastP.value:(newer.lastActive||older.lastActive||''),
  parentTasks:mergeArray(current.parentTasks,incoming.parentTasks,tombs,'parentTasks'),
  parentPin:pinP.value||newer.parentPin||older.parentPin||'1234',
  posBehaviors:mergeArray(current.posBehaviors,incoming.posBehaviors,tombs,'posBehaviors'),
  negBehaviors:mergeArray(current.negBehaviors,incoming.negBehaviors,tombs,'negBehaviors'),
  healthItems:mergeHealthItems(current.healthItems||[],incoming.healthItems||[],tombs),
  pendingChanges:mergePending(current.pendingChanges,incoming.pendingChanges),
  bonusLog:mergeById(current.bonusLog,incoming.bonusLog),
  bonusByDay:mergeMap(older.bonusByDay,newer.bonusByDay),
  bonusMeta:mergeMap(older.bonusMeta,newer.bonusMeta),
  play:playP.meta ? (playP.value && typeof playP.value==='object' ? playP.value : Object.assign({},current.play||{},incoming.play||{})) : Object.assign({},current.play||{},incoming.play||{}),
  _fieldMeta:fieldMeta,
  _v5Tombstones:tombs,
  _daysResetAt:mergeMap(older._daysResetAt,newer._daysResetAt),
  _claimsResetAt:Math.max(ccr,icr)||undefined,
  _updatedAt:Math.max(ca,ia,Date.now()),
  _device:incoming._device||current._device||''
 };
}
