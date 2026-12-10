/* child-sync-v82: Sarina tablet cloud pull (softened for stable-ui-v85) */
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
        return window.__sarinaCoreSync.pull({force:!!force, render:false});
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
    doPull(false);
  }

  setInterval(tick, 15000);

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
    if(isChild()) doPull(true);
    if(n<8) setTimeout(boot, 800);
  })();

  console.log('child-sync-v82: soft pull for Sarina tablet');
})();
