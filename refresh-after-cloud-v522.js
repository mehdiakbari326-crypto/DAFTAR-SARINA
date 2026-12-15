/* refresh-after-cloud-v522 — single UI path after push/pull: structSig → softRefresh */
(function(){
  if (window.__refreshAfterCloud522) return;
  window.__refreshAfterCloud522 = true;

  function refreshAfterCloud(reason){
    try{
      if (window.__stableCore94api && typeof window.__stableCore94api.softRefresh === 'function') {
        window.__stableCore94api.softRefresh();
        return true;
      }
      if (typeof window.smartRefresh === 'function') {
        return !!window.smartRefresh(reason || 'cloud');
      }
      try{
        if (window.__sarinaQalak && typeof window.__sarinaQalak.paint === 'function')
          window.__sarinaQalak.paint();
      }catch(e){}
      return false;
    }catch(e){ return false; }
  }

  window.refreshAfterCloud = refreshAfterCloud;
  console.log('refresh-after-cloud-v522 active');
})();
