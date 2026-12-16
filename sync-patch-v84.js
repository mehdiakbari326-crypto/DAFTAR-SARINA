/* sync-patch-v84: hard override push/pull — durable task status + LWW bonus */
(function(){
  if(window.__syncPatch84) return;
  window.__syncPatch84=true;

  var DEFAULT_CLOUD='https://sarina-daftar-v9.mehdiakbari326.workers.dev';
  var CFG_KEY='daftar-cloud-api';
  var writing=false, dirty=false, pushTimer=null;

  function cloudBase(){
    try{ var s=localStorage.getItem(CFG_KEY); if(s&&s.indexOf('https://')===0) return s.replace(/\/+$/,''); }catch(e){}
    return DEFAULT_CLOUD;
  }
  function cloudUrl(){ return cloudBase()+'/family/sarina'; }
  function clone(o){ try{ return JSON.parse(JSON.stringify(o)); }catch(e){ return o; } }

  function statusOf(v){
    if(v==null) return '';
    if(typeof v==='string') return v;
    if(typeof v==='object') return v.s||v.status||'';
    return '';
  }
  function mergeStatus(a,b){
    var sb=statusOf(b), sa=statusOf(a);
    if(sb) return (typeof b==='object'&&b)?Object.assign({},typeof a==='object'&&a?a:{},b):b;
    if(sa) return a;
    return b!=null?b:a;
  }
  function mergeDays(a,b){
    if(window.SarinaV5Merge && typeof window.SarinaV5Merge.mergeDays==='function'){
      return window.SarinaV5Merge.mergeDays(a||{},b||{});
    }
    var out={}, keys={};
    Object.keys(a||{}).forEach(function(k){keys[k]=1;});
    Object.keys(b||{}).forEach(function(k){keys[k]=1;});
    Object.keys(keys).forEach(function(k){
      var da=(a&&a[k])||{}, db=(b&&b[k])||{}, d={};
      Object.keys(da).forEach(function(p){d[p]=clone(da[p]);});
      Object.keys(db).forEach(function(p){if(d[p]==null)d[p]=clone(db[p]);});
      d.tasks=Object.assign({},da.tasks||{},db.tasks||{});
      d.behaviors=Object.assign({},da.behaviors||{},db.behaviors||{});
      d.notes=(da.notes||[]).concat(db.notes||[]);
      out[k]=d;
    });
    return out;
  }

  function mergeArray(remote,local,tombs,collection){
    if(window.SarinaV5Merge) return window.SarinaV5Merge.mergeArray(remote||[],local||[],tombs||{},collection);
    return (local&&local.length?local:remote)||[];
  }
  function mergePending(remote,local){
    if(window.SarinaV5Merge) return window.SarinaV5Merge.mergePending(remote||[],local||[]);
    return (remote||[]).concat(local||[]);
  }
  function mergeTombstones(remote,local){
    if(window.SarinaV5Merge) return window.SarinaV5Merge.mergeTombstones(remote||{},local||{});
    return Object.assign({},remote||{},local||{});
  }
  function bonusClock(m){
    if(!m||typeof m!=='object') return {at:0,eventId:''};
    return {at:Number(m.at||m.updatedAt||0)||0, eventId:String(m.eventId||'')};
  }
  function pickBonusMeta(remoteMeta, localMeta, remoteVal, localVal){
    var rm=remoteMeta;
    var lm=localMeta;
    if(!rm && remoteVal!=null) rm={v:Number(remoteVal)||0,at:0,eventId:''};
    if(!lm && localVal!=null) lm={v:Number(localVal)||0,at:0,eventId:''};
    if(!rm) return lm||null;
    if(!lm) return rm;
    var rc=bonusClock(rm), lc=bonusClock(lm);
    if(lc.at>rc.at) return lm;
    if(rc.at>lc.at) return rm;
    if(lc.eventId>rc.eventId) return lm;
    if(rc.eventId>lc.eventId) return rm;
    return lm;
  }
  function buildBonusPayload(remote){
    var bb={}, meta={};
    var rm=(remote&&remote.bonusMeta)||{}, lm=(S&&S.bonusMeta)||{};
    var rb=(remote&&remote.bonusByDay)||{}, lb=(S&&S.bonusByDay)||{};
    var ks={};
    [rm,lm,rb,lb].forEach(function(o){ Object.keys(o||{}).forEach(function(k){ks[k]=1;}); });
    Object.keys(ks).forEach(function(k){
      var picked=pickBonusMeta(rm[k], lm[k], rb[k], lb[k]);
      if(!picked) return;
      var v=Number(picked.v!=null?picked.v:(lb[k]!=null?lb[k]:rb[k]))||0;
      var at=Number(picked.at||picked.updatedAt||0)||0;
      var eventId=String(picked.eventId||'');
      meta[k]={v:v,at:at,eventId:eventId}; bb[k]=v;
    });
    var sticky=window.__bonusSticky||{};
    Object.keys(sticky).forEach(function(k){
      if(sticky[k]&&sticky[k].until>Date.now()){
        bb[k]=sticky[k].val;
        meta[k]={v:sticky[k].val,at:Date.now(),eventId:sticky[k].eventId||('sticky-'+k)};
      }
    });
    return {bb:bb, meta:meta};
  }

  function applyRemoteFixed(r){
    if(!r||typeof r!=='object') return false;
    if(!r.tasks&&!r.days) return false;
    try{
      if(window.__stableCore94api && typeof window.__stableCore94api.applyRemote==='function'){
        return !!window.__stableCore94api.applyRemote(r);
      }
    }catch(e){}
    var mergedDays=mergeDays(r.days||{}, (S&&S.days)||{});
    S.days=mergedDays;
    S._v5Tombstones=mergeTombstones(r._v5Tombstones,S._v5Tombstones||{});
    if(Array.isArray(r.tasks)) S.tasks=mergeArray(r.tasks,S.tasks,S._v5Tombstones,'tasks');
    if(Array.isArray(r.rewards)) S.rewards=mergeArray(r.rewards,S.rewards,S._v5Tombstones,'rewards');
    if(Array.isArray(r.claims)) S.claims=mergeArray(r.claims,S.claims,S._v5Tombstones,'claims');
    if(r.goal!=null) S.goal=r.goal;
    if(Array.isArray(r.parentTasks)) S.parentTasks=window.SarinaV5Merge?window.SarinaV5Merge.mergeById(r.parentTasks,S.parentTasks||[]):clone(r.parentTasks);
    if(r.parentPin) S.parentPin=r.parentPin;
    if(Array.isArray(r.posBehaviors)) S.posBehaviors=mergeArray(r.posBehaviors,S.posBehaviors,S._v5Tombstones,'posBehaviors');
    if(Array.isArray(r.negBehaviors)) S.negBehaviors=mergeArray(r.negBehaviors,S.negBehaviors,S._v5Tombstones,'negBehaviors');
    if(Array.isArray(r.healthItems)) S.healthItems=window.SarinaV5Merge&&window.SarinaV5Merge.mergeHealthItems?window.SarinaV5Merge.mergeHealthItems(r.healthItems,S.healthItems,S._v5Tombstones):mergeArray(r.healthItems,S.healthItems,S._v5Tombstones,'healthItems');
    if(Array.isArray(r.pendingChanges)) S.pendingChanges=mergePending(r.pendingChanges,S.pendingChanges||[]);
    if(r.play&&typeof r.play==='object') S.play=Object.assign({}, clone(r.play), S.play||{});
    S.bonusMeta=S.bonusMeta||{};
    S.bonusByDay=S.bonusByDay||{};
    if(r.bonusMeta&&typeof r.bonusMeta==='object'){
      Object.keys(r.bonusMeta).forEach(function(k){
        var picked=pickBonusMeta(r.bonusMeta[k], S.bonusMeta[k], null, null);
        if(picked) S.bonusMeta[k]=picked;
      });
    }
    var sticky=window.__bonusSticky||{};
    Object.keys(sticky).forEach(function(k){
      if(sticky[k]&&sticky[k].until>Date.now())
        S.bonusMeta[k]={v:sticky[k].val,at:Date.now(),eventId:sticky[k].eventId||('sticky-'+k)};
    });
    Object.keys(S.bonusMeta).forEach(function(k){
      var m=S.bonusMeta[k]; if(!m) return;
      var v=Number(m.v)||0;
      S.bonusByDay[k]=v;
      S.days[k]=S.days[k]||{tasks:{},notes:[],behaviors:{}};
      S.days[k].bonus=v;
    });
    if(Array.isArray(r.bonusLog)) S.bonusLog=r.bonusLog;
    if(r.tomanPerStar!=null) S.tomanPerStar=r.tomanPerStar;
    if(Object.prototype.hasOwnProperty.call(r,'theme')) S.theme=r.theme;
    if(Object.prototype.hasOwnProperty.call(r,'mascot')) S.mascot=r.mascot;
    if(r._fieldMeta&&typeof r._fieldMeta==='object'){
      S._fieldMeta=Object.assign({},S._fieldMeta||{},r._fieldMeta);
    }
    try{ localStorage.setItem('daftar-sarina-v9', JSON.stringify(S)); }catch(e){}
    try{ if(typeof lsSave==='function') lsSave(); }catch(e){}
    return true;
  }

  function sharedPayload(){
    return {
      name:S.name, tasks:clone(S.tasks||[]), days:clone(S.days||{}),
      rewards:clone(S.rewards||[]), claims:clone(S.claims||[]),
      goal:S.goal!=null?S.goal:15,
      tomanPerStar:S.tomanPerStar!=null?S.tomanPerStar:null,
      theme:S.theme||'',
      mascot:S.mascot||'',
      parentTasks:clone(S.parentTasks||[]), parentPin:S.parentPin||'1234', _v5Tombstones:clone(S._v5Tombstones||{}),
      posBehaviors:clone(S.posBehaviors||[]), negBehaviors:clone(S.negBehaviors||[]),
      streak:S.streak||0, lastActive:S.lastActive||'',
      pendingChanges:clone(S.pendingChanges||[]),
      healthItems:clone(S.healthItems||[]), play:clone(S.play||{}),
      bonusByDay:clone(S.bonusByDay||{}), bonusMeta:clone(S.bonusMeta||{}),
      bonusLog:clone(S.bonusLog||[]),
      _daysResetAt:clone(S._daysResetAt||{}), _claimsResetAt:S._claimsResetAt||0,
      _fieldMeta:clone(S._fieldMeta||{})
    };
  }

  function setDot(on){
    try{
      document.querySelectorAll('.sync-dot,#syncDot').forEach(function(d){
        d.classList.toggle('on',!!on); d.classList.toggle('off',!on);
        try{ d.style.background=on?'#3ddc97':'#ff6b6b'; }catch(e){}
      });
    }catch(e){}
  }

  function rebaseDirtyTaskEdits(remoteDays, localDays){
    Object.keys(localDays||{}).forEach(function(dayKey){
      var localDay=localDays[dayKey]||{}, remoteDay=(remoteDays||{})[dayKey]||{};
      var localTasks=localDay.tasks||{}, remoteTasks=remoteDay.tasks||{};
      Object.keys(localTasks).forEach(function(id){
        var item=localTasks[id];
        if(!item||typeof item!=='object'||!item._localDirty) return;
        var remote=remoteTasks[id]||{};
        var remoteClock=Number(remote.updatedAt)||0;
        var localClock=Number(item.updatedAt)||0;
        item.updatedAt=Math.max(Date.now(),remoteClock+1,localClock+1);
        item.eventId='srv-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8);
        item._localDirty=false;
      });
    });
  }

  function hardPush(){
    if(writing||typeof S==='undefined') return Promise.resolve(false);
    var url=cloudUrl();
    writing=true;
    return fetch(url+(url.indexOf('?')>=0?'&':'?')+'t='+Date.now(),{method:'GET',headers:{'Accept':'application/json'},cache:'no-store'})
      .then(function(res){ if(!res.ok) throw new Error('GET '+res.status); return res.json(); })
      .then(function(remote){
        setDot(true);
        remote=remote||{};
        var payload=sharedPayload();
        payload._baseUpdatedAt=Number(remote._updatedAt)||0;
        payload._baseServerVersion=Number(remote._serverVersion)||0;
        payload._v5Tombstones=mergeTombstones(remote._v5Tombstones,payload._v5Tombstones);
        payload.tasks=mergeArray(remote.tasks,payload.tasks,payload._v5Tombstones,'tasks');
        payload.rewards=mergeArray(remote.rewards,payload.rewards,payload._v5Tombstones,'rewards');
        payload.claims=mergeArray(remote.claims,payload.claims,payload._v5Tombstones,'claims');
        payload.posBehaviors=mergeArray(remote.posBehaviors,payload.posBehaviors,payload._v5Tombstones,'posBehaviors');
        payload.negBehaviors=mergeArray(remote.negBehaviors,payload.negBehaviors,payload._v5Tombstones,'negBehaviors');
        payload.healthItems=window.SarinaV5Merge&&window.SarinaV5Merge.mergeHealthItems?window.SarinaV5Merge.mergeHealthItems(remote.healthItems,payload.healthItems,payload._v5Tombstones):mergeArray(remote.healthItems,payload.healthItems,payload._v5Tombstones,'healthItems');
        payload.parentTasks=window.SarinaV5Merge?window.SarinaV5Merge.mergeById(remote.parentTasks||[],payload.parentTasks||[]):payload.parentTasks;
        payload.pendingChanges=mergePending(remote.pendingChanges||[],payload.pendingChanges||[]);
        payload.bonusLog=window.SarinaV5Merge?window.SarinaV5Merge.mergeById(remote.bonusLog||[],payload.bonusLog||[]):payload.bonusLog;
        payload.bonusByDay=window.SarinaV5Merge?window.SarinaV5Merge.mergeMap(remote.bonusByDay||{},payload.bonusByDay||{}):Object.assign({},remote.bonusByDay||{},payload.bonusByDay||{});
        payload.bonusMeta=window.SarinaV5Merge?window.SarinaV5Merge.mergeMap(remote.bonusMeta||{},payload.bonusMeta||{}):Object.assign({},remote.bonusMeta||{},payload.bonusMeta||{});
        payload.play=Object.assign({},remote.play||{},payload.play||{});
        rebaseDirtyTaskEdits(remote.days||{}, payload.days||{});
        payload.days=mergeDays(remote.days||{}, payload.days||{});
        var bp=buildBonusPayload(remote);
        payload.bonusByDay=bp.bb;
        payload.bonusMeta=bp.meta;
        payload.pendingChanges=mergePending(remote.pendingChanges||[],payload.pendingChanges||[]);
        if(S.tomanPerStar!=null) payload.tomanPerStar=S.tomanPerStar;
        payload.theme=(S.theme!=null)?S.theme:'';
        payload.mascot=(S.mascot!=null)?S.mascot:'';
        payload._updatedAt=Date.now();
        return fetch(url,{
          method:'PUT',
          headers:{'Content-Type':'application/json','Accept':'application/json'},
          body:JSON.stringify(payload)
        }).then(function(res){
          if(!res.ok) throw new Error('PUT '+res.status);
          return res.json().catch(function(){ return payload; });
        }).then(function(saved){
          writing=false; dirty=false;
          if(saved&&typeof saved==='object'){
            saved.days=mergeDays(saved.days||{}, payload.days||{});
            saved.bonusByDay=payload.bonusByDay;
            saved.bonusMeta=payload.bonusMeta;
            applyRemoteFixed(saved);
            if(saved._conflictResolved){
              try{ setTimeout(function(){ try{ hardPull(false); }catch(e){} }, 350); }catch(e){}
            }
          }else applyRemoteFixed(payload);
          try{
            if(typeof window.refreshAfterCloud==='function') window.refreshAfterCloud('push-success');
            else if(window.__stableCore94api && typeof window.__stableCore94api.softRefresh==='function') window.__stableCore94api.softRefresh();
            else if(typeof window.smartRefresh==='function') window.smartRefresh('push-success');
          }catch(e){}
          return true;
        });
      }).catch(function(){
        writing=false; dirty=true; setDot(false);
        setTimeout(function(){ if(dirty) hardPush(); }, 3000);
        return false;
      });
  }

  function hardPull(show){
    if(typeof S==='undefined') return Promise.resolve(false);
    if(writing||dirty){ if(dirty&&!writing) schedule(); return Promise.resolve(false); }
    var url=cloudUrl();
    return fetch(url+(url.indexOf('?')>=0?'&':'?')+'t='+Date.now(),{method:'GET',headers:{'Accept':'application/json'},cache:'no-store'})
      .then(function(res){ if(!res.ok) throw new Error('GET '+res.status); return res.json(); })
      .then(function(remote){
        setDot(true);
        if(!remote||(!remote.tasks&&!remote.days)) return false;
        applyRemoteFixed(remote);
        try{
            if(typeof window.refreshAfterCloud==='function') window.refreshAfterCloud('push-success');
            else if(window.__stableCore94api && typeof window.__stableCore94api.softRefresh==='function') window.__stableCore94api.softRefresh();
            else if(typeof window.smartRefresh==='function') window.smartRefresh('push-success');
          }catch(e){}
        return true;
      }).catch(function(){ setDot(false); return false; });
  }

  function schedule(){
    dirty=true;
    try{ if(typeof lsSave==='function') lsSave(); }catch(e){}
    if(pushTimer) clearTimeout(pushTimer);
    pushTimer=setTimeout(function(){ hardPush(); }, 200);
  }

  function isChildRole(){
    try{
      if(typeof deviceRole!=='undefined' && deviceRole==='child') return true;
      return (localStorage.getItem('daftar-device-role-v2')||'')==='child';
    }catch(e){ return false; }
  }
  function install(){
    try{
      window.__sarinaSync=window.__sarinaSync||{};
      if(!isChildRole()){
        window.__sarinaSync.push=function(){ dirty=true; return hardPush(); };
        if(window.__sarinaCoreSync){
          window.__sarinaCoreSync.push=function(){ dirty=true; return hardPush(); };
        }
        try{ saveProfile=function(){ schedule(); }; }catch(e){}
        try{ window.__sarinaHardPush=hardPush; }catch(e){}
      }else{
        try{ if(window.__tabletNeuterChildPush) window.__tabletNeuterChildPush(); }catch(e){}
      }
      window.__sarinaSync.pull=function(){ return hardPull(true); };
      window.__sarinaSync.sync=function(){
        if(isChildRole()) return (window.__sarinaHardPush?window.__sarinaHardPush():Promise.resolve(false)).then(function(){ return hardPull(true); });
        return hardPush().then(function(){ return hardPull(true); });
      };
      if(window.__sarinaCoreSync){
        window.__sarinaCoreSync.pull=function(){ return hardPull(false); };
      }
      try{ window.__sarinaHardPull=hardPull; }catch(e){}
      if(!isChildRole()){ try{ window.__sarinaHardPush=hardPush; }catch(e){} }
    }catch(e){}
  }

  document.addEventListener('click', function(e){
    var t=e.target&&e.target.closest&&e.target.closest('[data-act]');
    if(!t) return;
    var a=t.getAttribute('data-act');
    if(a==='adj-score'||
       a==='del-task-perm'||a==='del-reward'||a==='del-health'||a==='del-pos-beh'||a==='del-neg-beh'){
      setTimeout(function(){ schedule(); }, 150);
    }
  }, true);

  try{ window.__sarinaHardPull=hardPull; window.__sarinaHardPush=hardPush; }catch(e){}
  setInterval(install, 5000);

  var n=0;(function boot(){ n++; install(); if(n===2){ try{ window.__sarinaHardPull=hardPull; if(!isChildRole()) window.__sarinaHardPush=hardPush; }catch(e){} } if(n<12) setTimeout(boot,300); })();
  console.log('sync-patch-v84: fieldMeta + baseServerVersion');
})();
