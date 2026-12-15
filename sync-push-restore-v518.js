/* sync-push-restore-v518 — ensure push works under pull-owner flag */
(function(){
  if (window.__pushRestore518) return;
  window.__pushRestore518 = true;

  function wrapPush(obj, name){
    try{
      if (!obj || typeof obj[name] !== 'function') return;
      if (obj[name].__pr518) return;
      var orig = obj[name];
      obj[name] = function(){
        var prev = window.__SARINA_V5_SYNC_OWNER;
        try{
          window.__SARINA_V5_SYNC_OWNER = false;
          return orig.apply(this, arguments);
        } finally {
          window.__SARINA_V5_SYNC_OWNER = prev;
        }
      };
      obj[name].__pr518 = true;
    }catch(e){}
  }

  function install(){
    try{ wrapPush(window.__sarinaSync, 'push'); }catch(e){}
    try{ wrapPush(window.__sarinaCoreSync, 'push'); }catch(e){}
    try{ wrapPush(window.__sarinaUnifiedSync, 'push'); }catch(e){}
    try{ wrapPush(window.__sarinaUnifiedSync, 'schedulePush'); }catch(e){}
  }

  var n=0;
  (function boot(){
    n++;
    install();
    if(n<40) setTimeout(boot, 200);
  })();
  setInterval(install, 10000);
  console.log('sync-push-restore-v518 active');
})();
