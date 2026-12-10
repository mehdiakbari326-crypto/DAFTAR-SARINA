/* sync-engine-v90 — single sync + reliable child/tablet updates */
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

  var PULL_MS_PARENT=10000;
  var PULL_MS_CHILD=5000;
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

  function canPull(force){
    if(document.visibilityState==='hidden') return false;
    if(!force && isTyping()) return false;
    if(pullBusy) return false;
    var minGap=isChild()?4000:8000;
    if(!force && lastPullAt && (Date.now()-lastPullAt)<minGap) return false;
    return true;
  }

  function refreshUI(){
    try{
      window.__forceNavRender=true;
      window.__sarinaForceRender=true;
      if(typeof render==='function') render();
    }catch(e){}
    try{
      if(typeof todayView==='function' && document.querySelector('#app main')){
        var v=(typeof view!=='undefined'?view:'today');
        var html=null;
        if(v==='today') html=todayView();
        else if(v==='health' && typeof healthView==='function') html=healthView();
        else if(v==='report' && typeof reportView==='function') html=reportView();
        else if(v==='rewards' && typeof rewardsView==='function') html=rewardsView();
        else if(v==='settings' && typeof settingsView==='function') html=settingsView();
        else if(typeof parentView==='function') html=parentView();
        var main=document.querySelector('#app main');
        if(main && html!=null) main.innerHTML=html;
      }
    }catch(e){}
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
    return Promise.resolve(p).then(function(r){
      pullBusy=false;
      if(r) refreshUI();
      return r;
    }).catch(function(){ pullBusy=false; return false; });
  }

  function startEngine(){
    if(engineTimer) clearInterval(engineTimer);
    var ms=isChild()?PULL_MS_CHILD:PULL_MS_PARENT;
    engineTimer=setInterval(function(){ pullOnce(false); }, ms);
    window.__sarinaEngine={
      pull: function(){ return pullOnce(true); },
      onPulled: refreshUI,
      start: startEngine,
      stop: function(){ if(engineTimer) clearInterval(engineTimer); engineTimer=null; }
    };
  }

  function killForeignTimers(){
    ['__sarinaCorePullTimer','__sarinaUnifiedPullTimer','__sarinaFixPullTimer'].forEach(function(k){
      try{ if(window[k]){ clearInterval(window[k]); window[k]=null; } }catch(e){}
    });
  }

  try{
    document.addEventListener('visibilitychange', function(){
      if(document.visibilityState==='visible') setTimeout(function(){ pullOnce(true); }, 200);
    });
    window.addEventListener('online', function(){
      setTimeout(function(){ pullOnce(true); }, 300);
    });
  }catch(e){}

  killForeignTimers();
  setInterval(killForeignTimers, 20000);
  startEngine();

  var n=0;
  (function boot(){
    n++;
    if(n===1 || n===3 || n===6) pullOnce(true);
    if(n===5) startEngine();
    if(n<12) setTimeout(boot, 500);
  })();

  console.log('sync-engine-v90: single pull, child='+isChild());
})();
