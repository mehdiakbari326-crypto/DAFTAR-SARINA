/* child-sync-v82-fix — one initial pull; stable-core owns recurring pulls */
(function(){
  if(window.__childSync82) return;
  window.__childSync82=true;

  function isChild(){
    try{
      if(typeof deviceRole!=='undefined' && deviceRole==='child') return true;
      return (localStorage.getItem('daftar-device-role-v2')||'')==='child';
    }catch(e){ return false; }
  }

  function doPull(force){
    try{
      if(window.__sarinaEngine && window.__sarinaEngine.pull)
        return window.__sarinaEngine.pull();
    }catch(e){}
    try{
      if(window.__stablePull) return window.__stablePull(!!force);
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

  // Wait until stable-core-v94 has been loaded; do not issue repeated startup pulls.
  setTimeout(function(){
    if(isChild()) doPull(true);
  }, 1800);

  console.log('child-sync-v82-fix: one startup pull; recurring pull delegated');
})();