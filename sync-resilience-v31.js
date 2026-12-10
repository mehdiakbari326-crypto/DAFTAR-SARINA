/* sync-resilience-v31: health dot only — pull/push owned by sync-unified-v80 */
(function(){
  function setDot(on){
    try{
      if(typeof syncStatus!=='undefined') syncStatus=on?'online':'offline';
      if(typeof updateSyncDot==='function') updateSyncDot();
      document.querySelectorAll('.sync-dot,#syncDot').forEach(function(d){
        d.classList.toggle('on',!!on);
        d.classList.toggle('off',!on);
        try{ d.style.background = on ? '#3ddc97' : '#ff6b6b'; }catch(e){}
      });
    }catch(e){}
  }
  function healthPing(){
    try{
      var base=(window.CLOUD_API||'https://sarina-kv.mehdiakbari326.workers.dev').replace(/\/+$/,'');
      return fetch(base+'/health?t='+Date.now(),{cache:'no-store'})
        .then(function(r){ setDot(!!r.ok); return r.ok; })
        .catch(function(){ setDot(false); return false; });
    }catch(e){ setDot(false); return Promise.resolve(false); }
  }
  function boot(){
    healthPing();
    setInterval(healthPing, 15000);
  }
  if(document.readyState==='loading')
    document.addEventListener('DOMContentLoaded', function(){ setTimeout(boot, 700); });
  else setTimeout(boot, 700);
  console.log('sync-resilience-v31 health-only');
})();
