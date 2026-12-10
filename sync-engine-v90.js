/* sync-engine-v90 — single sync + child-aware cadence */
(function(){
  if(window.__syncEngineV90) return;
  window.__syncEngineV90=true;
  window.__syncEngineV89=true;

  function isChild(){
    try{
      if(typeof deviceRole!=='undefined' && deviceRole==='child') return true;
      return (localStorage.getItem('daftar-device-role-v2')||'')==='child';
    }catch(e){ return false; }
  }

  var pullBusy=false, lastPullAt=0, engineTimer=null;

  function canPull(force){
    if(document.visibilityState==='hidden') return false;
    if(pullBusy) return false;
    var minGap=isChild()?4000:8000;
    if(!force && lastPullAt && (Date.now()-lastPullAt)<minGap) return false;
    return true;
  }

  function pullOnce(force){
    if(!canPull(!!force)) return Promise.resolve(false);
    pullBusy=true;
    lastPullAt=Date.now();
    var p=Promise.resolve(false);
    try{
      if(window.__sarinaHardPull) p=window.__sarinaHardPull(false);
      else if(window.__sarinaSync && window.__sarinaSync.pull) p=window.__sarinaSync.pull();
    }catch(e){}
    return Promise.resolve(p).then(function(r){ pullBusy=false; return r; })
      .catch(function(){ pullBusy=false; return false; });
  }

  function startEngine(){
    if(engineTimer) clearInterval(engineTimer);
    engineTimer=setInterval(function(){ pullOnce(false); }, isChild()?5000:10000);
    window.__sarinaEngine={ pull:function(){ return pullOnce(true); }, start:startEngine,
      stop:function(){ if(engineTimer) clearInterval(engineTimer); engineTimer=null; } };
  }

  function killForeignTimers(){
    ['__sarinaCorePullTimer','__sarinaUnifiedPullTimer','__sarinaFixPullTimer'].forEach(function(k){
      try{ if(window[k]){ clearInterval(window[k]); window[k]=null; } }catch(e){}
    });
  }
  killForeignTimers();
  setInterval(killForeignTimers, 20000);
  startEngine();
  var n=0;(function boot(){ n++; if(n===1||n===4) pullOnce(true); if(n===5) startEngine(); if(n<10) setTimeout(boot,500); })();
  console.log('sync-engine-v90 ready');
})();
