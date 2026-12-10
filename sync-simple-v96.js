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

  function install(){
    var a=api();
    window.__sarinaSync = window.__sarinaSync || {};
    window.__sarinaSync.pull = a.pull;
    window.__sarinaSync.push = a.push;
    window.__sarinaSync.sync = a.sync;
    window.__sarinaSimpleSync = a;
  }
  install();
  setInterval(install, 8000);
  console.log('sync-simple-v96: PHASE C facade');
})();
