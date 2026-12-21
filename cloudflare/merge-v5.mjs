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
function mergeById(left,right){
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
 // String arrays (pos/neg behaviors): do NOT use mergeById (it drops primitives)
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
 // Object arrays: id-merge then tomb + title dedupe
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
