/* Sarina Daftar v5 merge primitives.
 * Pure functions only: no network, storage, timers, or UI side effects.
 * Tombstones are retained so a future event/outbox layer can propagate deletes.
 */
(function(root){
  'use strict';
  function clone(v){ return v==null?v:JSON.parse(JSON.stringify(v)); }
  function clock(x){
    if(!x || typeof x!=='object') return 0;
    return Number(x.updatedAt||x._updatedAt||x.ts||x.t||x._rev||0)||0;
  }
  function compare(a,b){
    var ca=clock(a), cb=clock(b);
    if(ca!==cb) return ca>cb?1:-1;
    var ea=String((a&&a.eventId)||''), eb=String((b&&b.eventId)||'');
    if(ea!==eb) return ea>eb?1:-1;
    return 0;
  }
  function mergeById(left,right){
    var map=Object.create(null), order=[];
    function put(x){
      if(!x) return;
      var id=x.id==null?'@json:'+JSON.stringify(x):String(x.id);
      if(!Object.prototype.hasOwnProperty.call(map,id)){ map[id]=clone(x); order.push(id); return; }
      if(compare(x,map[id])>0) map[id]=Object.assign({},map[id],clone(x));
      else if(compare(x,map[id])===0) map[id]=Object.assign({},clone(x),map[id]);
    }
    (Array.isArray(left)?left:[]).forEach(put);
    (Array.isArray(right)?right:[]).forEach(put);
    return order.map(function(id){return map[id];});
  }
  function mergeMap(left,right){
    var out=Object.create(null), keys=Object.create(null);
    Object.keys(left||{}).forEach(function(k){keys[k]=1;});
    Object.keys(right||{}).forEach(function(k){keys[k]=1;});
    Object.keys(keys).forEach(function(k){
      var a=left&&left[k], b=right&&right[k];
      if(a==null) out[k]=clone(b);
      else if(b==null) out[k]=clone(a);
      else out[k]=compare(b,a)>0?Object.assign({},clone(a),clone(b)):Object.assign({},clone(b),clone(a));
    });
    return out;
  }
  function mergeDays(left,right){
    var out={}, keys=Object.create(null);
    Object.keys(left||{}).forEach(function(k){keys[k]=1;});
    Object.keys(right||{}).forEach(function(k){keys[k]=1;});
    Object.keys(keys).forEach(function(k){
      var a=(left&&left[k])||{}, b=(right&&right[k])||{}, d={};
      Object.keys(a).forEach(function(p){ if(p!=='tasks'&&p!=='behaviors'&&p!=='notes') d[p]=clone(a[p]); });
      Object.keys(b).forEach(function(p){ if(p!=='tasks'&&p!=='behaviors'&&p!=='notes'&&(a[p]==null||compare(b[p],a[p])>0)) d[p]=clone(b[p]); });
      d.tasks=mergeMap(a.tasks,b.tasks);
      d.behaviors=mergeMap(a.behaviors,b.behaviors);
      d.notes=mergeById(a.notes,b.notes);
      out[k]=d;
    });
    return out;
  }
  var api={version:'5.0.0-primitives',clock:clock,compare:compare,mergeById:mergeById,mergeMap:mergeMap,mergeDays:mergeDays};
  if(typeof module!=='undefined'&&module.exports) module.exports=api;
  if(root) root.SarinaV5Merge=api;
})(typeof window!=='undefined'?window:(typeof globalThis!=='undefined'?globalThis:this));
