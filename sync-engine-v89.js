/* sync-engine-v89 — SINGLE sync coordinator
 * - one pull loop
 * - push stays event-driven (sync-patch schedule/hardPush)
 * - disables parallel loops from older overlays
 */
(function(){
  if(window.__syncEngineV89) return;
  window.__syncEngineV89=true;

  var PULL_MS=10000;
  var pullBusy=false;
  var lastPullAt=0;
  var engineTimer=null;

  function isTyping(){
    try{
      var ae=document.activeElement;
      if(!ae) return false;
      var t=ae.tagName;
      if(t==='INPUT'||t==='TEXTAREA'||t==='SELECT') return true;
      if(ae.isContentEditable) return true;
    }catch(e){}
    return false;
  }

  function markLocked(){
    try{
      if(window.__sarinaMarkLockUntil && Date.now()<window.__sarinaMarkLockUntil) return true;
    }catch(e){}
    return false;
  }

  function canPull(){
    if(document.visibilityState==='hidden') return false;
    if(isTyping()) return false;
    if(markLocked()) return false;
    if(pullBusy) return false;
    if(lastPullAt && (Date.now()-lastPullAt)<8000) return false;
    return true;
  }

  function pullOnce(force){
    if(!force && !canPull()) return Promise.resolve(false);
    if(pullBusy) return Promise.resolve(false);
    pullBusy=true;
    lastPullAt=Date.now();
    var p=Promise.resolve(false);
    try{
      if(window.__sarinaHardPull) p=window.__sarinaHardPull(false);
      else if(window.__sarinaSync && window.__sarinaSync.pull) p=window.__sarinaSync.pull();
      else if(window.__sarinaCoreSync && window.__sarinaCoreSync.pull) p=window.__sarinaCoreSync.pull({render:false});
    }catch(e){}
    return Promise.resolve(p).then(function(r){
      pullBusy=false;
      return r;
    }).catch(function(){
      pullBusy=false;
      return false;
    });
  }

  function startEngine(){
    if(engineTimer) clearInterval(engineTimer);
    engineTimer=setInterval(function(){ pullOnce(false); }, PULL_MS);
    window.__sarinaEngine={
      pull: function(){ return pullOnce(true); },
      start: startEngine,
      stop: function(){ if(engineTimer) clearInterval(engineTimer); engineTimer=null; }
    };
  }

  function wrapPublicPull(){
    try{
      if(window.__sarinaSync && typeof window.__sarinaSync.pull==='function' && !window.__sarinaSync.pull.__eng89){
        var _p=window.__sarinaSync.pull;
        window.__sarinaSync.pull=function(){
          return pullOnce(true).then(function(r){
            if(r!==false) return r;
            return _p.apply(window.__sarinaSync, arguments);
          });
        };
        window.__sarinaSync.pull.__eng89=true;
      }
    }catch(e){}
  }

  try{
    document.addEventListener('visibilitychange', function(){
      if(document.visibilityState==='visible') setTimeout(function(){ pullOnce(true); }, 300);
    });
    window.addEventListener('online', function(){
      setTimeout(function(){ pullOnce(true); }, 400);
    });
  }catch(e){}

  function killForeignTimers(){
    ['__sarinaCorePullTimer','__sarinaUnifiedPullTimer','__sarinaFixPullTimer'].forEach(function(k){
      try{ if(window[k]){ clearInterval(window[k]); window[k]=null; } }catch(e){}
    });
  }
  killForeignTimers();
  setInterval(killForeignTimers, 15000);
  startEngine();
  var n=0;
  (function boot(){
    n++;
    wrapPublicPull();
    if(n===2) pullOnce(true);
    if(n<15) setTimeout(boot, 400);
  })();

  console.log('sync-engine-v89: single pull loop @'+PULL_MS+'ms');
})();
