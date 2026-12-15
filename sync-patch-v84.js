/* Sync Patch v84 — parent/child push with refreshAfterCloud UI path */
(function(){
  'use strict';
  if(window.__syncPatch84) return;
  window.__syncPatch84=true;

  function isChildRole(){
    try{
      if(typeof deviceRole!=='undefined' && deviceRole==='child') return true;
      if(typeof isSarinaDevice==='function' && isSarinaDevice()) return true;
    }catch(e){}
    return false;
  }

  function cloudBase(){
    try{
      if(window.CLOUD_CONFIG && window.CLOUD_CONFIG.base) return window.CLOUD_CONFIG.base;
      if(window.__CLOUD_BASE) return window.__CLOUD_BASE;
      if(window.CLOUD_CONFIG && window.CLOUD_CONFIG.url){
        var u=String(window.CLOUD_CONFIG.url);
        return u.replace(/\/family\/sarina\/?$/,'');
      }
    }catch(e){}
    return '';
  }
  function cloudUrl(){ return cloudBase()+'/family/sarina'; }

  function getToken(){
    try{ if(typeof window.getCloudToken==='function') return window.getCloudToken()||''; }catch(e){}
    try{ return localStorage.getItem('sarina_cloud_token')||localStorage.getItem('cloud_token')||''; }catch(e){}
    return '';
  }

  function headers(){
    var h={'Content-Type':'application/json','Accept':'application/json'};
    var t=getToken();
    if(t) h['Authorization']='Bearer '+t;
    return h;
  }

  function clone(v){
    try{ return JSON.parse(JSON.stringify(v)); }catch(e){ return v; }
  }

  function mergePending(remote,local){
    if(window.SarinaV5Merge) return window.SarinaV5Merge.mergePending(remote||[],local||[]);
    var map={}, order=[];
    function put(x){
      if(!x||x.id==null) return;
      var id=String(x.id);
      if(!map[id]){ map[id]=clone(x); order.push(id); return; }
      var old=map[id];
      var term=function(y){ return !!(y&&(y.status==='approved'||y.status==='rejected')); };
      if(term(old)&&!term(x)) return;
      if(term(x)&&!term(old)){ map[id]=clone(x); return; }
      var at=Number(x.updatedAt||x.ts||0)||0, bt=Number(old.updatedAt||old.ts||0)||0;
      if(at>=bt) map[id]=Object.assign({},clone(old),clone(x));
    }
    (remote||[]).forEach(put); (local||[]).forEach(put);
    return order.map(function(id){ return map[id]; });
  }

  function applyServer(r){
    if(!r||typeof r!=='object') return false;
    try{
      if(window.__stableCore94api && typeof window.__stableCore94api.applyRemote==='function'){
        return window.__stableCore94api.applyRemote(r);
      }
    }catch(e){}
    try{
      if(typeof applyRemote==='function') return applyRemote(r);
    }catch(e){}
    try{
      if(r.days) S.days=r.days;
      if(Array.isArray(r.tasks)) S.tasks=r.tasks;
      if(Array.isArray(r.rewards)) S.rewards=r.rewards;
      if(Array.isArray(r.pendingChanges)) S.pendingChanges=mergePending(r.pendingChanges,S.pendingChanges||[]);
      if(Array.isArray(r.parentTasks)) S.parentTasks=r.parentTasks;
      if(Array.isArray(r.healthItems)) S.healthItems=r.healthItems;
      try{ localStorage.setItem('daftar-sarina-v9', JSON.stringify(S)); }catch(e){}
      return true;
    }catch(e){ return false; }
  }

  function afterCloudUi(){
    try{
      if(typeof window.refreshAfterCloud==='function'){ window.refreshAfterCloud('push-success'); return; }
    }catch(e){}
    try{
      if(window.__stableCore94api && typeof window.__stableCore94api.softRefresh==='function'){
        window.__stableCore94api.softRefresh(); return;
      }
    }catch(e){}
    try{
      if(typeof window.smartRefresh==='function') window.smartRefresh('push-success');
    }catch(e){}
  }

  function buildPayload(){
    try{
      if(typeof window.buildCloudPayload==='function') return window.buildCloudPayload();
    }catch(e){}
    return {
      days:clone(S.days||{}),
      tasks:clone(S.tasks||[]),
      rewards:clone(S.rewards||[]),
      pendingChanges:clone(S.pendingChanges||[]),
      parentTasks:clone(S.parentTasks||[]),
      healthItems:clone(S.healthItems||[]),
      posBehaviors:clone(S.posBehaviors||[]),
      negBehaviors:clone(S.negBehaviors||[]),
      claims:clone(S.claims||[]),
      theme:S.theme||null,
      mascot:S.mascot||null,
      tomanPerStar:S.tomanPerStar,
      _updatedAt:Date.now()
    };
  }

  var dirty=false, pushing=false, pushTimer=null;

  function hardPush(){
    if(pushing) return Promise.resolve(false);
    if(isChildRole()){
      try{
        if(typeof window.pushPendingOnly==='function') return window.pushPendingOnly();
        if(window.__sarinaHardPush && window.__sarinaHardPush.__childPendingOnly){
          /* keep specialized */
        }
      }catch(e){}
    }
    var url=cloudUrl();
    if(!url||url==='/family/sarina') return Promise.resolve(false);
    pushing=true;
    var payload=buildPayload();
    return fetch(url,{method:'GET',headers:headers(),cache:'no-store'})
      .then(function(r){ return r.ok?r.json():null; })
      .catch(function(){ return null; })
      .then(function(remote){
        if(remote && typeof remote==='object'){
          try{
            if(window.SarinaV5Merge && remote.days){
              payload.days=window.SarinaV5Merge.mergeDays(remote.days||{}, payload.days||{});
            }
          }catch(e){}
          payload.pendingChanges=mergePending(remote.pendingChanges||[],payload.pendingChanges||[]);
        }
        return fetch(url,{method:'PUT',headers:headers(),body:JSON.stringify(payload),cache:'no-store'});
      })
      .then(function(r){
        if(!r||!r.ok) throw new Error('push '+(r&&r.status));
        return r.json().catch(function(){ return null; });
      })
      .then(function(data){
        dirty=false;
        if(data&&typeof data==='object'){ try{ applyServer(data); }catch(e){} }
        afterCloudUi();
        return true;
      })
      .catch(function(err){
        try{ console.warn('hardPush', err&&err.message?err.message:err); }catch(e){}
        setTimeout(function(){ if(dirty) hardPush(); }, 3000);
        return false;
      })
      .finally(function(){ pushing=false; });
  }

  function hardPull(show){
    var url=cloudUrl();
    if(!url||url==='/family/sarina') return Promise.resolve(false);
    return fetch(url,{method:'GET',headers:headers(),cache:'no-store'})
      .then(function(r){
        if(!r.ok) throw new Error('pull '+r.status);
        return r.json();
      })
      .then(function(data){
        if(data&&typeof data==='object'){ try{ applyServer(data); }catch(e){} }
        afterCloudUi();
        return true;
      })
      .catch(function(err){
        try{ console.warn('hardPull', err&&err.message?err.message:err); }catch(e){}
        return false;
      });
  }

  function schedulePush(){
    if(pushTimer) clearTimeout(pushTimer);
    pushTimer=setTimeout(function(){ hardPush(); }, 200);
  }

  function install(){
    try{
      window.__sarinaSync=window.__sarinaSync||{};
      window.__sarinaSync.push=function(){ dirty=true; return hardPush(); };
      window.__sarinaSync.pull=function(){ return hardPull(true); };
      window.__sarinaSync.sync=function(){
        if(isChildRole()){
          return (window.__sarinaHardPush?window.__sarinaHardPush():Promise.resolve(false))
            .then(function(){ return hardPull(true); });
        }
        return hardPush().then(function(){ return hardPull(true); });
      };
      try{
        window.__sarinaCoreSync=window.__sarinaCoreSync||{};
        window.__sarinaCoreSync.push=function(){ dirty=true; return hardPush(); };
        window.__sarinaCoreSync.pull=function(){ return hardPull(false); };
      }catch(e){}
      try{ window.__sarinaHardPull=hardPull; }catch(e){}
      if(!isChildRole()){ try{ window.__sarinaHardPush=hardPush; }catch(e){} }
      try{ if(window.__tabletNeuterChildPush) window.__tabletNeuterChildPush(); }catch(e){}
      return true;
    }catch(e){ return false; }
  }

  install();
  try{ window.__sarinaHardPull=hardPull; window.__sarinaHardPush=hardPush; }catch(e){}
  var n=0;(function boot(){ n++; install(); if(n===2){ try{ window.__sarinaHardPull=hardPull; if(!isChildRole()) window.__sarinaHardPush=hardPush; }catch(e){} } if(n<12) setTimeout(boot,300); })();
  console.log('sync-patch-v84 active (refreshAfterCloud)');
})();
