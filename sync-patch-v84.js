/* sync-patch-v84 — push/pull with refreshAfterCloud (structSig-aware) */
(function(){
  'use strict';
  if (window.__syncPatch84) return;
  window.__syncPatch84 = true;

  function isChildRole(){
    try{
      if (typeof deviceRole !== 'undefined' && deviceRole === 'child') return true;
      if (typeof isSarinaDevice === 'function' && isSarinaDevice()) return true;
    }catch(e){}
    return false;
  }

  var dirty = false;
  var pushTimer = null;
  var pushing = false;

  function markDirty(){
    dirty = true;
    schedulePush();
  }

  function schedulePush(){
    if (pushTimer) clearTimeout(pushTimer);
    pushTimer = setTimeout(function(){ hardPush(); }, 200);
  }

  function getToken(){
    try{
      if (typeof window.getCloudToken === 'function') return window.getCloudToken();
    }catch(e){}
    try{ return localStorage.getItem('sarina_cloud_token') || ''; }catch(e){}
    return '';
  }

  function cloudUrl(){
    try{
      if (window.CLOUD_CONFIG && window.CLOUD_CONFIG.url) return window.CLOUD_CONFIG.url;
      if (window.__CLOUD_URL) return window.__CLOUD_URL;
    }catch(e){}
    return '';
  }

  function payload(){
    try{
      if (typeof window.buildCloudPayload === 'function') return window.buildCloudPayload();
    }catch(e){}
    try{
      return JSON.parse(JSON.stringify(S));
    }catch(e){
      return S;
    }
  }

  function applyServer(data){
    try{
      if (window.__stableCore94api && typeof window.__stableCore94api.applyRemote === 'function') {
        return window.__stableCore94api.applyRemote(data);
      }
    }catch(e){}
    try{
      if (typeof applyRemote === 'function') return applyRemote(data);
    }catch(e){}
    return false;
  }

  function afterCloudUi(){
    try{
      if (typeof window.refreshAfterCloud === 'function') {
        window.refreshAfterCloud('push-success');
        return;
      }
    }catch(e){}
    try{
      if (window.__stableCore94api && typeof window.__stableCore94api.softRefresh === 'function') {
        window.__stableCore94api.softRefresh();
        return;
      }
    }catch(e){}
    try{
      if (typeof window.smartRefresh === 'function') window.smartRefresh('push-success');
    }catch(e){}
  }

  function hardPush(){
    if (pushing) return Promise.resolve(false);
    if (isChildRole()) {
      // child path handled by tablet-sync / pending only
      try{
        if (window.__sarinaHardPush && window.__sarinaHardPush.__childPendingOnly) {
          /* allow specialized child push */
        } else if (typeof window.pushPendingOnly === 'function') {
          return window.pushPendingOnly();
        }
      }catch(e){}
    }
    var url = cloudUrl();
    if (!url) return Promise.resolve(false);
    pushing = true;
    var body;
    try{ body = JSON.stringify(payload()); }catch(e){ pushing = false; return Promise.resolve(false); }
    var headers = { 'Content-Type': 'application/json', 'Accept': 'application/json' };
    var tok = getToken();
    if (tok) headers['Authorization'] = 'Bearer ' + tok;
    return fetch(url, { method: 'PUT', headers: headers, body: body, cache: 'no-store' })
      .then(function(r){
        if (!r.ok) throw new Error('push ' + r.status);
        return r.json().catch(function(){ return null; });
      })
      .then(function(data){
        dirty = false;
        if (data && typeof data === 'object') {
          try{ applyServer(data); }catch(e){}
        }
        afterCloudUi();
        return true;
      })
      .catch(function(err){
        try{ console.warn('hardPush', err && err.message ? err.message : err); }catch(e){}
        setTimeout(function(){ if(dirty) hardPush(); }, 3000);
        return false;
      })
      .finally(function(){ pushing = false; });
  }

  function hardPull(show){
    var url = cloudUrl();
    if (!url) return Promise.resolve(false);
    var headers = { 'Accept': 'application/json' };
    var tok = getToken();
    if (tok) headers['Authorization'] = 'Bearer ' + tok;
    return fetch(url, { method: 'GET', headers: headers, cache: 'no-store' })
      .then(function(r){
        if (!r.ok) throw new Error('pull ' + r.status);
        return r.json();
      })
      .then(function(data){
        if (data && typeof data === 'object') {
          try{ applyServer(data); }catch(e){}
        }
        afterCloudUi();
        return true;
      })
      .catch(function(err){
        try{ console.warn('hardPull', err && err.message ? err.message : err); }catch(e){}
        return false;
      });
  }

  function install(){
    try{
      window.__sarinaSync = window.__sarinaSync || {};
      window.__sarinaSync.push = function(){ dirty = true; return hardPush(); };
      window.__sarinaSync.pull = function(){ return hardPull(true); };
      window.__sarinaSync.sync = function(){
        if (isChildRole()) {
          return (window.__sarinaHardPush ? window.__sarinaHardPush() : Promise.resolve(false))
            .then(function(){ return hardPull(true); });
        }
        return hardPush().then(function(){ return hardPull(true); });
      };
      try{
        window.__sarinaCoreSync = window.__sarinaCoreSync || {};
        window.__sarinaCoreSync.push = function(){ dirty = true; return hardPush(); };
        window.__sarinaCoreSync.pull = function(){ return hardPull(false); };
      }catch(e){}
      try{ window.__sarinaHardPull = hardPull; }catch(e){}
      if (!isChildRole()) {
        try{ window.__sarinaHardPush = hardPush; }catch(e){}
      }
      try{ window.__sarinaMarkDirty = markDirty; }catch(e){}
      return true;
    }catch(e){ return false; }
  }

  install();
  try{ window.__sarinaHardPull = hardPull; window.__sarinaHardPush = hardPush; }catch(e){}
  var n = 0;
  (function boot(){
    n++;
    install();
    if (n === 2) {
      try{
        window.__sarinaHardPull = hardPull;
        if (!isChildRole()) window.__sarinaHardPush = hardPush;
      }catch(e){}
    }
    if (n < 12) setTimeout(boot, 300);
  })();
  console.log('sync-patch-v84 active (refreshAfterCloud)');
})();
