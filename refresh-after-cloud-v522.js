/* refresh-after-cloud-v522 — single UI path after push/pull + deferred catch-up */
(function(){
  if (window.__refreshAfterCloud522) return;
  window.__refreshAfterCloud522 = true;

  var followTimer = null;

  function scheduleFollowUp(){
    try{
      if (followTimer) clearTimeout(followTimer);
      followTimer = setTimeout(function(){
        followTimer = null;
        try{
          if (window.__stableCore94api && typeof window.__stableCore94api.softRefresh === 'function') {
            window.__stableCore94api.softRefresh(true);
            return;
          }
          if (typeof window.smartRefresh === 'function') window.smartRefresh('cloud-deferred');
        }catch(e){}
      }, 1500);
    }catch(e){}
  }

  function refreshAfterCloud(reason){
    var ok = false;
    try{
      if (window.__stableCore94api && typeof window.__stableCore94api.softRefresh === 'function') {
        ok = !!window.__stableCore94api.softRefresh();
      } else if (typeof window.smartRefresh === 'function') {
        ok = !!window.smartRefresh(reason || 'cloud');
      } else {
        try{
          if (window.__sarinaQalak && typeof window.__sarinaQalak.paint === 'function')
            window.__sarinaQalak.paint();
        }catch(e){}
      }
    }catch(e){ ok = false; }
    /* Always queue a deferred catch-up: covers userUntil/isTyping gates and partial UI misses */
    scheduleFollowUp();
    return ok;
  }

  window.refreshAfterCloud = refreshAfterCloud;
  console.log('refresh-after-cloud-v522: deferred catch-up active');
})();
