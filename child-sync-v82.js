/* child-sync-v82: Sarina tablet must always receive cloud updates */
(function(){
  if(window.__childSync82) return;
  window.__childSync82=true;

  function isChild(){
    try{
      if(typeof deviceRole!=='undefined' && deviceRole==='child') return true;
      var r=localStorage.getItem('daftar-device-role-v2')||'';
      return r==='child';
    }catch(e){ return false; }
  }

  function doPull(force){
    try{
      if(window.__sarinaCoreSync && window.__sarinaCoreSync.pull)
        return window.__sarinaCoreSync.pull({force:!!force, render:true});
    }catch(e){}
    try{
      if(window.__sarinaSync && window.__sarinaSync.pull)
        return window.__sarinaSync.pull();
    }catch(e){}
    return Promise.resolve(false);
  }

  function tick(){
    if(!isChild()) return;
    if(document.visibilityState==='hidden') return;
    doPull(false).then(function(ok){
      try{
        if(ok && typeof render==='function' && !window.__prizeRefreshLock){
          var ae=document.activeElement;
          var typing=ae && (ae.tagName==='INPUT'||ae.tagName==='TEXTAREA');
          if(!typing){
            window.__sarinaForceRender=true;
            render();
          }
        }
      }catch(e){}
    }).catch(function(){});
  }

  setInterval(tick, 3500);

  try{
    document.addEventListener('visibilitychange', function(){
      if(document.visibilityState==='visible' && isChild()){
        setTimeout(function(){ doPull(true); }, 200);
        setTimeout(function(){ doPull(true); }, 1500);
      }
    });
    window.addEventListener('online', function(){
      if(isChild()) setTimeout(function(){ doPull(true); }, 400);
    });
  }catch(e){}

  var n=0;
  (function boot(){
    n++;
    if(isChild()){
      doPull(true);
      if(n===3){
        try{ if(typeof showToast==='function') showToast('\u062f\u0631 \u062d\u0627\u0644 \u062f\u0631\u06cc\u0627\u0641\u062a \u0627\u0632 \u0627\u0628\u0631...'); }catch(e){}
      }
    }
    if(n<12) setTimeout(boot, 800);
  })();

  console.log('child-sync-v82: aggressive pull for Sarina tablet');
})();
