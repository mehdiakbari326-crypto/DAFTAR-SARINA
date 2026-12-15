/* push-nojump-v521 — after hardPush/hardPull use refreshAfterCloud (structSig path) */
(function(){
  if (window.__pushNoJump521) return;
  window.__pushNoJump521 = true;

  function softUi(reason){
    try{
      if (typeof window.refreshAfterCloud === 'function' && window.refreshAfterCloud(reason || 'push-success')) return true;
      if (window.__stableCore94api && typeof window.__stableCore94api.softRefresh === 'function') {
        window.__stableCore94api.softRefresh();
        return true;
      }
      if (typeof window.smartRefresh === 'function' && window.smartRefresh(reason || 'push-success')) return true;
    }catch(e){}
    return false;
  }

  var n2 = 0;
  (function rewrap(){
    n2++;
    try{
      var hp = window.__sarinaHardPush;
      if (typeof hp === 'function' && !hp.__skipFlag521) {
        var inner = hp;
        window.__sarinaHardPush = function(){
          var r = inner.apply(this, arguments);
          try{
            if (r && typeof r.then === 'function') {
              return r.then(function(v){
                softUi('hardPush');
                return v;
              });
            }
          }catch(e){}
          softUi('hardPush');
          return r;
        };
        window.__sarinaHardPush.__skipFlag521 = true;
        try{ if (inner.__childPendingOnly) window.__sarinaHardPush.__childPendingOnly = true; }catch(e){}
        try{ if (inner.__v92) window.__sarinaHardPush.__v92 = true; }catch(e){}
      }
      var hl = window.__sarinaHardPull;
      if (typeof hl === 'function' && !hl.__skipFlag521) {
        var innerL = hl;
        window.__sarinaHardPull = function(){
          var r = innerL.apply(this, arguments);
          try{
            if (r && typeof r.then === 'function') {
              return r.then(function(v){ softUi('hardPull'); return v; });
            }
          }catch(e){}
          softUi('hardPull');
          return r;
        };
        window.__sarinaHardPull.__skipFlag521 = true;
      }
      try{ if (window.__tabletNeuterChildPush) window.__tabletNeuterChildPush(); }catch(e){}
    }catch(e){}
    if (n2 < 40) setTimeout(rewrap, 300);
  })();

  console.log('push-nojump-v521 active (refreshAfterCloud)');
})();
