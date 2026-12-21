/* Sarina Daftar v5 merge primitives. */
(function(root){
  'use strict';
  function clone(v){return v==null?v:JSON.parse(JSON.stringify(v));}
  function isDangerousKey(k){k=String(k);return k==='__proto__'||k==='constructor'||k==='prototype';}
  function clock(x){
    if(!x||typeof x!=='object')return 0;
    return Number(x.updatedAt||x.lastDateAt||x._updatedAt||x.ts||x.timestamp||x.t||x.at||0)||0;
  }
  function compare(a,b){
    var ca=clock(a),cb=clock(b);
    if(ca!==cb)return ca>cb?1:-1;
    var ea=String(a&&a.eventId||''),eb=String(b&&b.eventId||'');
    if(ea!==eb)return ea>eb?1:-1;
    return 0;
  }
  function keyOf(x){
    if(x&&x.id!=null)return String(x.id);
    if(x&&x._key!=null)return String(x._key);
    return '@json:'+JSON.stringify(x);
  }
  function mergeById(left,right){
    var map=Object.create(null),order=[];
    function put(x){
      if(!x||typeof x!=='object')return;
      var id=keyOf(x);
      if(!Object.prototype.hasOwnProperty.call(map,id)){map[id]=clone(x);order.push(id);return;}
      var old=map[id],cmp=compare(x,old);
      if(cmp>0)map[id]=Object.assign({},clone(old),clone(x));
      else if(cmp===0)map[id]=Object.assign({},clone(old),clone(x));
    }
    (Array.isArray(left)?left:[]).forEach(put);
    (Array.isArray(right)?right:[]).forEach(put);
    return order.map(function(id){return map[id];});
  }
  function mergeMap(left,right){
    var out=Object.create(null),keys=Object.create(null);
    Object.keys(left||{}).forEach(function(k){if(!isDangerousKey(k))keys[k]=1;});
    Object.keys(right||{}).forEach(function(k){if(!isDangerousKey(k))keys[k]=1;});
    Object.keys(keys).forEach(function(k){
      var a=left&&left[k],b=right&&right[k];
      if(a==null)out[k]=clone(b);
      else if(b==null)out[k]=clone(a);
      else if(typeof a!=='object'||typeof b!=='object')out[k]=clone(b);
      else out[k]=clone(compare(b,a)>=0?b:a);
    });
    return out;
  }
  function mergePending(left,right){
    var map=Object.create(null),order=[];
    function terminal(x){return !!(x&&(x.status==='approved'||x.status==='rejected'));}
    function put(x){
      if(!x||x.id==null)return;
      var id=String(x.id);
      if(!Object.prototype.hasOwnProperty.call(map,id)){map[id]=clone(x);order.push(id);return;}
      var old=map[id];
      if(terminal(old)&&!terminal(x))return;
      if(terminal(x)&&!terminal(old)){map[id]=clone(x);return;}
      if(compare(x,old)>=0)map[id]=Object.assign({},clone(old),clone(x));
    }
    (Array.isArray(left)?left:[]).forEach(put);
    (Array.isArray(right)?right:[]).forEach(put);
    return order.map(function(id){return map[id];});
  }
  function mergeTombstones(left,right){
    var out={},collections=Object.create(null);
    Object.keys(left||{}).forEach(function(k){if(!isDangerousKey(k))collections[k]=1;});
    Object.keys(right||{}).forEach(function(k){if(!isDangerousKey(k))collections[k]=1;});
    Object.keys(collections).forEach(function(k){
      var a=(left||{})[k]||{},b=(right||{})[k]||{},ids=Object.create(null),m={};
      Object.keys(a).forEach(function(id){if(!isDangerousKey(id))ids[id]=1;});
      Object.keys(b).forEach(function(id){if(!isDangerousKey(id))ids[id]=1;});
      Object.keys(ids).forEach(function(id){
        if(a[id]==null)m[id]=clone(b[id]);
        else if(b[id]==null)m[id]=clone(a[id]);
        else m[id]=compare(b[id],a[id])>=0?clone(b[id]):clone(a[id]);
      });
      out[k]=m;
    });
    return out;
  }
  function titleKey(x){
    if(x==null)return '';
    if(typeof x==='string')return String(x).trim().toLowerCase();
    return String(x.title||x.t||x.name||x.label||x.text||'').trim().toLowerCase();
  }
  function isTombActive(dead,x){
    if(!dead||x==null)return false;
    var keys=[];
    if(typeof x==='string'){
      var s=String(x).trim();
      keys.push(s,s.toLowerCase(),'@json:'+JSON.stringify(x),'@json:'+JSON.stringify(s));
    }else if(typeof x==='object'){
      if(x.id!=null)keys.push(String(x.id));
      var tk=titleKey(x);
      if(tk)keys.push(tk);
    }
    for(var i=0;i<keys.length;i++){
      var tomb=dead[keys[i]];
      if(!tomb||tomb._deleted===false)continue;
      if(typeof x==='object'&&x.id!=null){
        if(compare(tomb,x)>=0||tomb._deleted||tomb.at||tomb.updatedAt)return true;
      }else if(tomb._deleted||tomb.at||tomb.updatedAt||tomb.eventId)return true;
    }
    return false;
  }
  function mergeArray(left,right,tombstones,collection){
    left=Array.isArray(left)?left:[];
    right=Array.isArray(right)?right:[];
    var dead=(tombstones||{})[collection]||{};
    var hasString=left.some(function(x){return typeof x==='string';})||right.some(function(x){return typeof x==='string';});
    var hasObject=left.some(function(x){return x&&typeof x==='object';})||right.some(function(x){return x&&typeof x==='object';});
    if(hasString && !hasObject){
      var seen=Object.create(null),out=[];
      function addStr(arr){
        (Array.isArray(arr)?arr:[]).forEach(function(x){
          if(typeof x!=='string')return;
          var s=String(x).trim();
          if(!s||seen[s])return;
          if(isTombActive(dead,s)||isTombActive(dead,x))return;
          seen[s]=1;
          out.push(s);
        });
      }
      addStr(left);addStr(right);
      return out;
    }
    if(hasString && hasObject){
      return mergeArray(left.filter(function(x){return typeof x==='string';}), right.filter(function(x){return typeof x==='string';}), tombstones, collection)
        .concat(mergeArray(left.filter(function(x){return x&&typeof x==='object';}), right.filter(function(x){return x&&typeof x==='object';}), tombstones, collection));
    }
    var arr=mergeById(left,right);
    return arr.filter(function(x){
      if(!x)return false;
      if(x.id!=null){
        var tomb=dead[String(x.id)];
        if(tomb && tomb._deleted!==false && (compare(tomb,x)>=0 || tomb._deleted || tomb.at || tomb.updatedAt)) return false;
        return true;
      }
      if(isTombActive(dead,x))return false;
      return true;
    });
  }
  function mergeHealthItems(left,right,tombstones){
    left=Array.isArray(left)?left:[];
    right=Array.isArray(right)?right:[];
    var ids=Object.create(null),order=[];
    left.concat(right).forEach(function(x){
      if(!x||x.id==null)return;
      var id=String(x.id);
      if(!ids[id]){ids[id]=1;order.push(id);}
    });
    var out=[];
    order.forEach(function(id){
      var a=left.find(function(x){return x&&String(x.id)===id;});
      var b=right.find(function(x){return x&&String(x.id)===id;});
      var winner=!a?b:(!b?a:(compare(b,a)>=0?b:a));
      var merged=Object.assign({},clone(winner||{}));
      var ta=Number(a&&a.lastDateAt)||0,tb=Number(b&&b.lastDateAt)||0;
      var dateSource;
      if(!a) dateSource=b;
      else if(!b) dateSource=a;
      else if(tb>ta) dateSource=b;
      else if(ta>tb) dateSource=a;
      else {
        var aHas=!!(a.lastDate && String(a.lastDate).trim());
        var bHas=!!(b.lastDate && String(b.lastDate).trim());
        if(bHas && !aHas) dateSource=b;
        else if(aHas && !bHas) dateSource=a;
        else dateSource=compare(b,a)>=0?b:a;
      }
      if(dateSource && (dateSource.lastDateAt!=null || Object.prototype.hasOwnProperty.call(dateSource,'lastDate'))){
        if(Object.prototype.hasOwnProperty.call(dateSource,'lastDate'))
          merged.lastDate = dateSource.lastDate==null ? '' : String(dateSource.lastDate);
        if(dateSource.lastDateAt!=null)merged.lastDateAt=Number(dateSource.lastDateAt)||0;
      }
      merged.updatedAt=Math.max(Number(a&&a.updatedAt)||0,Number(b&&b.updatedAt)||0,ta,tb);
      var tomb=((tombstones||{}).healthItems||{})[id];
      if(!tomb||compare(tomb,merged)<0)out.push(merged);
    });
    return out;
  }
  function mergeDays(left,right){
    var out={},keys=Object.create(null);
    Object.keys(left||{}).forEach(function(k){if(!isDangerousKey(k))keys[k]=1;});
    Object.keys(right||{}).forEach(function(k){if(!isDangerousKey(k))keys[k]=1;});
    Object.keys(keys).forEach(function(k){
      var a=(left&&left[k])||{},b=(right&&right[k])||{},d={};
      Object.keys(a).forEach(function(p){
        if(!['tasks','behaviors','notes','noteTombstones','taskTombstones','weight','weightAt','weightEventId'].includes(p))d[p]=clone(a[p]);
      });
      Object.keys(b).forEach(function(p){
        if(!['tasks','behaviors','notes','noteTombstones','taskTombstones','weight','weightAt','weightEventId'].includes(p)){
          if(a[p]==null)d[p]=clone(b[p]);
        }
      });
      var wa=Number(a.weightAt)||0, wb=Number(b.weightAt)||0;
      var bWeightWins=b.weight!=null&&(a.weight==null||wb>wa||(wb===wa&&String(b.weightEventId||'')>String(a.weightEventId||'')));
      if(bWeightWins){d.weight=b.weight;d.weightAt=wb;d.weightEventId=b.weightEventId||'';}
      else if(a.weight!=null){d.weight=a.weight;d.weightAt=wa;d.weightEventId=a.weightEventId||'';}
      d.tasks=mergeMap(a.tasks,b.tasks);
      d.behaviors=mergeMap(a.behaviors,b.behaviors);
      d.notes=mergeById(a.notes,b.notes);
      d.noteTombstones=mergeById(a.noteTombstones,b.noteTombstones);
      d.taskTombstones=mergeById(a.taskTombstones,b.taskTombstones);
      var nt=Object.create(null),tt=Object.create(null);
      d.noteTombstones.forEach(function(x){if(x&&x._deleted)nt[keyOf(x)]=x;});
      d.taskTombstones.forEach(function(x){if(x&&x._deleted&&x.id!=null)tt[String(x.id)]=x;});
      d.notes=d.notes.filter(function(n){
        var tomb=nt[keyOf(n)];
        return !tomb||compare(tomb,n)<0;
      });
      Object.keys(d.tasks).forEach(function(id){
        var tomb=tt[id];
        if(tomb&&compare(tomb,d.tasks[id])>=0)delete d.tasks[id];
      });
      out[k]=d;
    });
    return out;
  }
  var api={version:'5.0.4',clock:clock,compare:compare,keyOf:keyOf,mergeById:mergeById,mergeMap:mergeMap,mergeArray:mergeArray,mergeTombstones:mergeTombstones,mergePending:mergePending,mergeDays:mergeDays,mergeHealthItems:mergeHealthItems};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  if(root)root.SarinaV5Merge=api;
})(typeof window!=='undefined'?window:(typeof globalThis!=='undefined'?globalThis:this));
