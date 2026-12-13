/* pending-stable-v73: approve sticks; no resurrect; one pending per task/day */
(function(){
  function forcePush(){
    try{ if(typeof lsSave==='function') lsSave(); }catch(e){}
    try{
      if(window.__sarinaSync){
        if(typeof window.__sarinaSync.push==='function') window.__sarinaSync.push();
        else if(typeof window.__sarinaSync.forcePush==='function') window.__sarinaSync.forcePush();
      }
    }catch(e){}
    try{ if(typeof schedulePush==='function') schedulePush(); }catch(e){}
    try{ if(typeof saveProfile==='function') saveProfile(); }catch(e){}
  }

  function logicalKey(p){
    if(!p) return '';
    var pl=p.payload||{};
    var k=pl.k||'';
    if(p.type==='mark') return 'mark|'+k+'|'+(pl.id||'');
    if(p.type==='mark-beh') return 'mark-beh|'+k+'|'+(pl.kind||'')+'|'+(pl.title||'');
    if(p.type==='weight') return 'weight|'+k;
    if(p.type==='health-log' || p.type==='log-health') return 'health|'+(pl.id||pl.title||'')+'|'+k;
    if(p.type==='note') return 'note|'+k+'|'+(pl.noteId||pl.t||'');
    return (p.type||'')+'|'+(p.id||'');
  }

  function statusRank(st){
    if(st==='approved'||st==='rejected') return 2;
    if(st==='pending'||!st) return 1;
    return 0;
  }

  function isAppliedInDays(p){
    try{
      if(!p||!p.payload) return false;
      var pl=p.payload;
      var k=pl.k||(typeof todayKey==='function'?todayKey():'');
      var day=((window.S&&S.days)||{})[k]||{};
      if(p.type==='mark'){
        var t=(day.tasks||{})[pl.id];
        if(t && t.s) return true;
        if((pl.s==null || pl.s===undefined || pl.s==='') && t && !t.s) return true;
        return false;
      }
      if(p.type==='mark-beh'){
        var key=(pl.kind||'pos')+':'+pl.title;
        var b=(day.behaviors||{})[key];
        if(b && b.s) return true;
        if((pl.s==null || pl.s===undefined || pl.s==='') && (!b || !b.s)) return true;
        return false;
      }
      if(p.type==='weight'){
        return day.weight!=null && Number(day.weight)===Number(pl.w);
      }
    }catch(e){}
    return false;
  }

  function normalizePending(list){
    list=Array.isArray(list)?list.slice():[];
    var now=Date.now();
    list=list.filter(function(p){
      if(!p) return false;
      if(p.status==='rejected'||p.status==='approved'){
        var age=now-(p.ts||0);
        return p.tombstone && age<48*3600*1000;
      }
      if(isAppliedInDays(p)) return false;
      return true;
    });
    var map={};
    var stones=[];
    list.forEach(function(p){
      if(p.tombstone || p.status==='approved' || p.status==='rejected'){
        stones.push(p); return;
      }
      var lk=logicalKey(p);
      if(!lk){ map[p.id||Math.random()]=p; return; }
      var prev=map[lk];
      if(!prev){ map[lk]=p; return; }
      var pt=p.ts||p.createdAt||0;
      var vt=prev.ts||prev.createdAt||0;
      if(statusRank(p.status)>statusRank(prev.status)) map[lk]=p;
      else if(statusRank(p.status)===statusRank(prev.status) && pt>=vt) map[lk]=p;
    });
    return Object.keys(map).map(function(k){ return map[k]; }).concat(stones);
  }

  function applyItem(item){
    if(!item) return;
    var p=item.payload||{};
    if(item.type==='mark'){
      var k=p.k||todayKey();
      var d=JSON.parse(JSON.stringify(typeof getDay==='function'?getDay(k):((S.days||{})[k]||{tasks:{},notes:[],behaviors:{}})));
      d.tasks=d.tasks||{};
      if(!d.tasks[p.id]) d.tasks[p.id]={t:p.title||''};
      if(p.s) d.tasks[p.id].s=p.s;
      else if(d.tasks[p.id]) delete d.tasks[p.id].s;
      S.days=S.days||{};
      S.days[k]=d;
    }else if(item.type==='mark-beh'){
      var k2=p.k||todayKey();
      var d2=JSON.parse(JSON.stringify(typeof getDay==='function'?getDay(k2):((S.days||{})[k2]||{tasks:{},notes:[],behaviors:{}})));
      d2.behaviors=d2.behaviors||{};
      var bk=(p.kind||'pos')+':'+p.title;
      if(p.s) d2.behaviors[bk]={s:p.s, title:p.title, kind:p.kind||'pos'};
      else delete d2.behaviors[bk];
      S.days=S.days||{};
      S.days[k2]=d2;
    }else if(item.type==='note'){
      var k3=p.k||todayKey();
      var d3=JSON.parse(JSON.stringify(typeof getDay==='function'?getDay(k3):((S.days||{})[k3]||{tasks:{},notes:[]})));
      d3.notes=d3.notes||[];
      var exists=d3.notes.some(function(n){return n.id===(p.noteId||'');});
      if(!exists) d3.notes.push({id:p.noteId||(typeof uid==='function'?uid():String(Date.now())),t:p.t,type:p.noteType,ts:p.ts||Date.now()});
      S.days[k3]=d3;
    }else if(item.type==='weight'){
      var k4=p.k||todayKey();
      var d4=JSON.parse(JSON.stringify(typeof getDay==='function'?getDay(k4):((S.days||{})[k4]||{})));
      var w=parseFloat(p.w);
      if(!isNaN(w)&&w>0){ d4.weight=Math.round(w*10)/10; d4.weightAt=Math.max(Date.now(),(Number(d4.weightAt)||0)+1); d4.weightEventId='weight-'+d4.weightAt.toString(36)+'-'+Math.random().toString(36).slice(2,8); S.days[k4]=d4; }
    }else if(item.type==='health-log' || item.type==='log-health'){
      try{
        var items=S.healthItems||[];
        var it=items.find(function(x){return x.id===p.id || x.title===p.title;});
        if(it){
          var healthStamp=Math.max(Date.now(),(Number(it.updatedAt)||0)+1,(Number(it.lastDateAt)||0)+1);
          it.lastDate=p.date||(typeof todayKey==='function'?todayKey():'');
          it.lastDateAt=healthStamp;
          it.updatedAt=healthStamp;
          it.eventId='health-'+healthStamp.toString(36)+'-'+Math.random().toString(36).slice(2,8);
        }
      }catch(e){}
    }else if(item.type==='suggest-reward'){
      S.rewards=S.rewards||[];
      if(p.t) S.rewards.push({id:typeof uid==='function'?uid():String(Date.now()), t:p.t, c:p.c||0});
    }
    try{ if(typeof updateStreak==='function') updateStreak(); }catch(e){}
  }

  function approveById(id){
    S.pendingChanges=S.pendingChanges||[];
    var item=S.pendingChanges.find(function(p){return p && p.id===id;});
    if(!item) return;
    applyItem(item);
    var approvedStones=[];
    S.pendingChanges.forEach(function(p){
      if(!p)return;
      if(p.id===id || logicalKey(p)===logicalKey(item)){
        approvedStones.push({
          id:p.id,type:p.type,payload:p.payload||{},
          status:'approved',ts:Date.now(),tombstone:1
        });
      }
    });
    S.pendingChanges=S.pendingChanges.filter(function(p){
      if(!p) return false;
      if(p.id===id) return false;
      if(logicalKey(p)===logicalKey(item)) return false;
      return true;
    }).concat(approvedStones);
    S.pendingChanges=normalizePending(S.pendingChanges);
    forcePush();
    try{ if(typeof showToast==='function') showToast('\u062a\u0623\u06cc\u06cc\u062f \u0634\u062f \u2705'); }catch(e){}
    try{ if(typeof render==='function') render(); }catch(e){}
  }

  function rejectById(id){
    S.pendingChanges=S.pendingChanges||[];
    var item=S.pendingChanges.find(function(p){return p && p.id===id;});
    var stones=[];
    S.pendingChanges.forEach(function(p){
      if(!p) return;
      if(p.id===id || (item && logicalKey(p)===logicalKey(item))){
        stones.push({
          id:p.id,
          type:p.type,
          payload:p.payload||{},
          status:'rejected',
          ts:Date.now(),
          tombstone:1
        });
      }
    });
    var next=S.pendingChanges.filter(function(p){
      if(!p) return false;
      if(p.id===id) return false;
      if(item && logicalKey(p)===logicalKey(item)) return false;
      return true;
    });
    S.pendingChanges=normalizePending(next).concat(stones);
    forcePush();
    try{ if(typeof showToast==='function') showToast('\u0631\u062f \u0634\u062f'); }catch(e){}
    try{ if(typeof render==='function') render(); }catch(e){}
  }

  function patchApproveFns(){
    try{
      window.approvePending=approveById;
      window.rejectPending=rejectById;
      if(typeof approvePending!=='undefined') approvePending=approveById;
      if(typeof rejectPending!=='undefined') rejectPending=rejectById;
    }catch(e){}
  }

  function patchAddPending(){
    if(typeof addPending!=='function') return false;
    if(addPending.__pend73) return true;
    var _ap=addPending;
    addPending=function(type, payload, label){
      try{
        S.pendingChanges=S.pendingChanges||[];
        var fake={type:type, payload:payload||{}, status:'pending', ts:Date.now()};
        var lk=logicalKey(fake);
        S.pendingChanges=S.pendingChanges.filter(function(p){
          return p && logicalKey(p)!==lk;
        });
      }catch(e){}
      var ret=_ap.apply(this, arguments);
      try{ S.pendingChanges=normalizePending(S.pendingChanges||[]); }catch(e){}
      return ret;
    };
    addPending.__pend73=true;
    return true;
  }

  function mergePendingLists(remoteList, localList){
    var all=(remoteList||[]).concat(localList||[]);
    var terminal={};
    all.forEach(function(p){
      if(!p) return;
      if(p.status==='approved'||p.status==='rejected'){
        terminal[logicalKey(p)]=p.status;
      }
    });
    var filtered=all.filter(function(p){
      if(!p) return false;
      if(p.status==='approved'||p.status==='rejected') return !!p.tombstone;
      var lk=logicalKey(p);
      if(terminal[lk]) return false;
      if(isAppliedInDays(p)) return false;
      return true;
    });
    return normalizePending(filtered);
  }

  function patchPullMerge(){
    try{
      var a=window.__sarinaSync;
      if(!a || a.__pend73) return !!a;
      if(typeof a.applyRemote==='function'){
        var _ar=a.applyRemote.bind(a);
        a.applyRemote=function(r){
          var localPend=(window.S&&S.pendingChanges)||[];
          var out=_ar(r);
          try{
            if(r && window.S){
              S.pendingChanges=mergePendingLists(r.pendingChanges||[], localPend);
            }
          }catch(e){}
          return out;
        };
      }
      a.__pend73=true;
      return true;
    }catch(e){ return false; }
  }

  function patchRenderPrune(){
    if(typeof render!=='function') return false;
    if(render.__pend73) return true;
    var _r=render;
    render=function(){
      try{
        if(window.S){
          var before=JSON.stringify(S.pendingChanges||[]);
          S.pendingChanges=normalizePending(S.pendingChanges||[]);
          var after=JSON.stringify(S.pendingChanges||[]);
          if(before!==after){
            try{ if(typeof lsSave==='function') lsSave(); }catch(e){}
            try{ forcePush(); }catch(e){}
          }
        }
      }catch(e){}
      return _r.apply(this, arguments);
    };
    render.__pend73=true;
    return true;
  }

  document.addEventListener('click', function(e){
    var t=e.target && e.target.closest && e.target.closest('[data-act]');
    if(!t) return;
    var a=t.getAttribute('data-act');
    if(a==='approve-pending' || a==='approve'){
      var id=t.getAttribute('data-id')||t.dataset.id;
      if(id){
        e.preventDefault();
        e.stopPropagation();
        approveById(id);
      }
    }
    if(a==='reject-pending' || a==='reject'){
      var id2=t.getAttribute('data-id')||t.dataset.id;
      if(id2){
        e.preventDefault();
        e.stopPropagation();
        rejectById(id2);
      }
    }
  }, true);

  function patchBuildPayload(){
    try{
      var a=window.__sarinaSync;
      if(!a||a.__pend73payload) return !!a;
      if(typeof a.buildPayload==='function'){
        var _bp=a.buildPayload.bind(a);
        a.buildPayload=function(){
          try{ S.pendingChanges=normalizePending(S.pendingChanges||[]); }catch(e){}
          return _bp();
        };
      }
      a.__pend73payload=true;
    }catch(e){}
  }

  var n=0;
  (function wait(){
    n++;
    patchApproveFns();
    patchAddPending();
    patchPullMerge();
    patchRenderPrune();
    patchBuildPayload();
    if(n<60) setTimeout(wait, 120);
  })();

  setInterval(function(){
    try{
      if(!window.S) return;
      var before=(S.pendingChanges||[]).filter(function(p){return p && p.status!=='approved' && p.status!=='rejected';}).length;
      S.pendingChanges=normalizePending(S.pendingChanges||[]);
      var after=(S.pendingChanges||[]).filter(function(p){return p && p.status!=='approved' && p.status!=='rejected';}).length;
      if(after!==before){
        try{ if(typeof lsSave==='function') lsSave(); }catch(e){}
        forcePush();
        try{ if(typeof render==='function') render(); }catch(e){}
      }
    }catch(e){}
  }, 8000);

  window.__sarinaVisiblePending=function(){
    try{
      return (S.pendingChanges||[]).filter(function(p){
        return p && p.status!=='approved' && p.status!=='rejected' && !p.tombstone;
      });
    }catch(e){ return []; }
  };
  console.log('pending-stable-v73 active');
})();
