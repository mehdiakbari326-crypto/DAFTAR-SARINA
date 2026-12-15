/* sync-simple-v96 — PHASE C facade */
(function(){
  if(window.__syncSimple96) return;
  window.__syncSimple96=true;

  function api(){
    return {
      pull: function(){
        if(window.__stablePull) return window.__stablePull(true);
        if(window.__sarinaHardPull) return window.__sarinaHardPull(false);
        return Promise.resolve(false);
      },
      push: function(){
        if(window.__sarinaHardPush) return window.__sarinaHardPush();
        if(window.__sarinaSync && window.__sarinaSync.push) return window.__sarinaSync.push();
        return Promise.resolve(false);
      },
      sync: function(){
        var self=this;
        return self.push().then(function(){ return self.pull(); });
      }
    };
  }

  function isChildRole(){
    try{
      if(typeof deviceRole!=='undefined' && deviceRole==='child') return true;
      return (localStorage.getItem('daftar-device-role-v2')||'')==='child';
    }catch(e){ return false; }
  }
  function install(){
    var a=api();
    window.__sarinaSync = window.__sarinaSync || {};
    window.__sarinaSync.pull = a.pull;
    // Child: leave push to tablet-sync pending-only; do not reclaim
    if(!isChildRole()){
      window.__sarinaSync.push = a.push;
      window.__sarinaSync.sync = a.sync;
    }else{
      try{ if(window.__tabletNeuterChildPush) window.__tabletNeuterChildPush(); }catch(e){}
    }
    window.__sarinaSimpleSync = a;
  }
  install();
  setInterval(install, 8000);
  console.log('sync-simple-v96: PHASE C facade');
})();
