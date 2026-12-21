function clone(x){return x==null?x:JSON.parse(JSON.stringify(x));}
function isDangerousKey(k){
 k=String(k);
 return k==='__proto__'||k==='constructor'||k==='prototype';
}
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
 const map=new Map();
 const order=[];
 function put(x){
  if(!x||typeof x!=='object')return;
  const id=keyOf(x);
  if(!map.has(id)){map.set(id,clone(x));order.push(id);return;}
  const old=map.get(id);const c=compare(x,old);
  if(c>0)map.set(id,Object.assign({},clone(old),clone(x)));
  else if(c===0)map.set(id,Object.assign({},clone(old),clone(x)));
 }
 (Array.isArray(left)?left:[]).forEach(put);
 (Array.isArray(right)?right:[]).forEach(put);
 return order.map(id=>map.get(id));
}
export function mergeMap(left,right){
 const out={};
 const keys=new Set([...Object.keys(left||{}),...Object.keys(right||{})].filter(k=>!isDangerousKey(k)));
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
 const map=new Map();const order=[];
 const terminal=x=>!!(x&&(x.status==='approved'||x.status==='rejected'));
 function put(x){
  if(!x||x.id==null)return;
  const id=String(x.id);
  if(!map.has(id)){map.set(id,clone(x));order.push(id);return;}
  const old=map.get(id);
  if(terminal(old)&&!terminal(x))return;
  if(terminal(x)&&!terminal(old)){map.set(id,clone(x));return;}
  if(compare(x,old)>=0)map.set(id,Object.assign({},clone(old),clone(x)));
 }
 (Array.isArray(left)?left:[]).forEach(put);
 (Array.isArray(right)?right:[]).forEach(put);
 return order.map(id=>map.get(id));
}
export function mergeTombstones(left,right){
 const out={};const cols=new Set([...Object.keys(left||{}),...Object.keys(right||{})].filter(k=>!isDangerousKey(k)));
 for(const k of cols){
  const a=(left||{})[k]||{},b=(right||{})[k]||{},m={};
  const ids=new Set([...Object.keys(a),...Object.keys(b)].filter(id=>!isDangerousKey(id)));
  for(const id of ids){
   if(a[id]==null)m[id]=clone(b[id]);
   else if(b[id]==null)m[id]=clone(a[id]);
   else m[id]=compare(b[id],a[id])>=0?clone(b[id]):clone(a[id]);
  }
  out[k]=m;
 }
 return out;
}
export function mergeArray(left,right,tombstones={},collection='items'){
 left=Array.isArray(left)?left:[];
 right=Array.isArray(right)?right:[];
 const dead=(tombstones||{})[collection]||{};
 const titleKey=x=>{
  if(x==null) return '';
  if(typeof x==='string') return String(x).trim().toLowerCase();
  const t=x.title||x.t||x.name||x.label||'';
  return String(t).trim().toLowerCase();
 };
 const isDead=x=>{
  if(x==null) return true;
  const keys=[];
  if(typeof x==='string'){
    const s=String(x).trim();
    keys.push(s,s.toLowerCase(),'@json:'+JSON.stringify(x),'@json:'+JSON.stringify(s));
  }else if(typeof x==='object'){
    if(x.id!=null) keys.push(String(x.id));
    const tk=titleKey(x);
    if(tk) keys.push(tk);
  }
  for(const k of keys){
    const tomb=dead[k];
    if(!tomb) continue;
    if(tomb._deleted===false) continue;
    if(tomb._deleted||tomb.at||tomb.updatedAt||tomb.eventId) return true;
  }
  return false;
 };
 const hasString=left.some(x=>typeof x==='string')||right.some(x=>typeof x==='string');
 if(hasString){
  const seen=Object.create(null), out=[];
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
  add(left); add(right);
  return out;
 }
 const arr=mergeById(left,right);
 const live=arr.filter(x=>x && !isDead(x));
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
   if(Object.prototype.hasOwnProperty.call(dateSource,'lastDate'))
     merged.lastDate = dateSource.lastDate==null ? '' : String(dateSource.lastDate);
   if(dateSource.lastDateAt!=null)merged.lastDateAt=Number(dateSource.lastDateAt)||0;
  }
  merged.updatedAt=Math.max(Number(a&&a.updatedAt)||0,Number(b&&b.updatedAt)||0,ta,tb);
  const dead=tombstones.healthItems||{};
  const tombById=dead[id];
  const tk=String(merged.title||merged.t||merged.name||'').trim().toLowerCase();
  const tombByTitle=tk?dead[tk]:null;
  const tomb=tombById||tombByTitle;
  if(tomb && tomb._deleted!==false && !(compare(merged,tomb)>0 && tomb._deleted===false)){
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
export function mergeDays(left,right){
 const out=Object.create(null);
 const keys=new Set([...Object.keys(left||{}),...Object.keys(right||{})].filter(k=>!isDangerousKey(k)));
 for(const k of keys){
  const a=(left&&left[k])||{},b=(right&&right[k])||{},d={};
  for(const p of Object.keys(a)){
   if(!['tasks','behaviors','notes','noteTombstones','taskTombstones','weight','weightAt','weightEventId'].includes(p))d[p]=clone(a[p]);
  }
  for(const p of Object.keys(b)){
   if(!['tasks','behaviors','notes','noteTombstones','taskTombstones','weight','weightAt','weightEventId'].includes(p)){
    if(a[p]==null)d[p]=clone(b[p]);
   }
  }
  const wa=Number(a.weightAt)||0,wb=Number(b.weightAt)||0;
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
  d.notes=d.notes.filter(n=>{const tomb=nt[keyOf(n)];return !tomb||compare(tomb,n)<0;});
  Object.keys(d.tasks).forEach(id=>{const tomb=tt[id];if(tomb&&compare(tomb,d.tasks[id])>=0)delete d.tasks[id];});
  out[k]=d;
 }
 return out;
}
function metaAt(m){return Number((m&&m.at)||(m&&m.updatedAt)||0)||0;}
function metaId(m){return String((m&&m.eventId)||'');}
function pickMeta(a,b){
 if(!a)return clone(b);
 if(!b)return clone(a);
 const aa=metaAt(a),bb=metaAt(b);
 if(bb>aa)return clone(b);
 if(aa>bb)return clone(a);
 return metaId(b)>=metaId(a)?clone(b):clone(a);
}
export function mergeFieldMeta(left,right){
 const out=Object.create(null);
 const keys=new Set([...Object.keys(left||{}),...Object.keys(right||{})].filter(k=>!isDangerousKey(k)));
 for(const k of keys) out[k]=pickMeta(left&&left[k],right&&right[k]);
 return out;
}
export function mergeFamily(current,incoming){
 current=current||{};incoming=incoming||{};
 const tombs=mergeTombstones(current._v5Tombstones,incoming._v5Tombstones);
 const fieldMeta=mergeFieldMeta(current._fieldMeta,incoming._fieldMeta);
 let goal=current.goal;
 const cMeta=current._fieldMeta&&current._fieldMeta.goal;
 const iMeta=incoming._fieldMeta&&incoming._fieldMeta.goal;
 if(iMeta||incoming.goal!=null){
  const ca=metaAt(cMeta), ia=metaAt(iMeta);
  const ce=metaId(cMeta), ie=metaId(iMeta);
  let incomingWins=false;
  if(ia>ca) incomingWins=true;
  else if(ia===ca){
    if(ie&&ce) incomingWins = ie>=ce;
    else if(ie&&!ce) incomingWins=true;
    else if(!ie&&!ce && incoming.goal!=null) incomingWins=true;
  }
  if(incomingWins) goal = incoming.goal!=null ? incoming.goal : current.goal;
  else if(current.goal==null && incoming.goal!=null) goal=incoming.goal;
 }
 let theme=current.theme;
 const ctMeta=current._fieldMeta&&current._fieldMeta.theme;
 const itMeta=incoming._fieldMeta&&incoming._fieldMeta.theme;
 if(itMeta||incoming.theme!=null){
  const ca=metaAt(ctMeta), ia=metaAt(itMeta);
  const ce=metaId(ctMeta), ie=metaId(itMeta);
  let win=false;
  if(ia>ca) win=true;
  else if(ia===ca){
    if(ie&&ce) win=ie>=ce;
    else if(ie&&!ce) win=true;
    else if(!ie&&!ce && incoming.theme!=null) win=true;
  }
  if(win) theme = incoming.theme!=null ? incoming.theme : current.theme;
  else if(current.theme==null && incoming.theme!=null) theme=incoming.theme;
 }
 let themePrefs=current.themePrefs;
 const ctp=current._fieldMeta&&current._fieldMeta.themePrefs;
 const itp=incoming._fieldMeta&&incoming._fieldMeta.themePrefs;
 if(itp||incoming.themePrefs!=null){
  const ca=metaAt(ctp), ia=metaAt(itp);
  const ce=metaId(ctp), ie=metaId(itp);
  let win=false;
  if(ia>ca) win=true;
  else if(ia===ca){
    if(ie&&ce) win=ie>=ce;
    else if(ie&&!ce) win=true;
    else if(!ie&&!ce && incoming.themePrefs!=null) win=true;
  }
  if(win) themePrefs = incoming.themePrefs!=null ? clone(incoming.themePrefs) : current.themePrefs;
  else if(current.themePrefs==null && incoming.themePrefs!=null) themePrefs=clone(incoming.themePrefs);
 }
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
  goal:goal,
  theme:theme,
  themePrefs:themePrefs,
  parentPin:incoming.parentPin||current.parentPin,
  play:Object.assign({},current.play||{},incoming.play||{}),
  bonusMeta:Object.assign({},current.bonusMeta||{},incoming.bonusMeta||{}),
  bonusByDay:Object.assign({},current.bonusByDay||{},incoming.bonusByDay||{}),
  _v5Tombstones:tombs,
  _fieldMeta:fieldMeta,
  _pendingClosed:Object.assign({},current._pendingClosed||{},incoming._pendingClosed||{})
 };
}
