/* child-sync-v82: one-shot pull on visibility — loop owned by sync-engine-v89 */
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
      if(window.__sarinaEngine && window.__sarinaEngine.pull)
        return window.__sarinaEngine.pull();
    }catch(e){}
    try{
      if(window.__sarinaHardPull) return window.__sarinaHardPull(!!force);
    }catch(e){}
    try{
      if(window.__sarinaSync && window.__sarinaSync.pull)
        return window.__sarinaSync.pull();
    }catch(e){}
    return Promise.resolve(false);
  }

  try{
    document.addEventListener('visibilitychange', function(){
      if(document.visibilityState==='visible' && isChild()){
        setTimeout(function(){ doPull(true); }, 400);
      }
    });
    window.addEventListener('online', function(){
      if(isChild()) setTimeout(function(){ doPull(true); }, 400);
    });
  }catch(e){}

  var n=0;
  (function boot(){
    n++;
    if(isChild()) doPull(true);
    if(n<4) setTimeout(boot, 1000);
  })();

  console.log('child-sync-v82: no interval (engine owns pull)');
})();
