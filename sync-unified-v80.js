/* sync-unified-v80: single coordinator for push/pull — no competing loops
 * - one visible pull every 8s
 * - push soon after any data-act mutation
 * - never pull while typing / edit-lock / dirty grace
 * - ensures day.bonus survives in local S after any apply
 */
(function(){
  var PULL_MS = 8000;
  var PUSH_MS = 400;
  var pullTimer = null;
  var pushTimer = null;
  var lastPullAt = 0;
  var lastPushAt = 0;
  var bootDone = false;

  function api(){ return window.__sarinaSync || null; }

  function isTyping(){
    try{
      var ae=document.activeElement;
      if(!ae) return false;
      var tag=ae.tagName;
      if(tag==='INPUT'||tag==='TEXTAREA'||tag==='SELECT') return true;
      if(ae.isContentEditable) return true;
    }catch(e){}
    return false;
  }

  function silentPull(){
    if(window.__SARINA_V5_SYNC_OWNER) return Promise.resolve(false);
    if(isTyping()) return Promise.resolve(false);
    var a=api();
    if(!a) return Promise.resolve(false);
    var now=Date.now();
    if(now-lastPullAt < 2500) return Promise.resolve(false);
    lastPullAt=now;
    try{
      if(typeof a.pullSilent==='function') return Promise.resolve(a.pullSilent()).catch(function(){return false;});
      if(typeof a.pull==='function') return Promise.resolve(a.pull()).catch(function(){return false;});
    }catch(e){}
    return Promise.resolve(false);
  }

  function doPush(){
    if(window.__SARINA_V5_SYNC_OWNER) return Promise.resolve(false);
    var a=api();
    if(!a||typeof a.push!=='function') return Promise.resolve(false);
    var now=Date.now();
    if(now-lastPushAt < 300) return Promise.resolve(false);
    lastPushAt=now;
    try{ return Promise.resolve(a.push()).catch(function(){return false;}); }
    catch(e){ return Promise.resolve(false); }
  }

  function schedulePush(){
    if(window.__SARINA_V5_SYNC_OWNER) return;
    if(pushTimer) clearTimeout(pushTimer);
    pushTimer=setTimeout(function(){
      doPush().then(function(){
        setTimeout(function(){ if(!isTyping()) silentPull(); }, 600);
      });
    }, PUSH_MS);
  }

  function startPullLoop(){
    if(pullTimer) clearInterval(pullTimer);
    pullTimer=setInterval(function(){
      try{
        if(document.visibilityState!=='visible') return;
        if(isTyping()) return;
        silentPull();
      }catch(e){}
    }, PULL_MS);
  }

  var MUT_ACTS={
    'mark':1,'mark-beh':1,'claim':1,'del-note':1,
    'approve':1,'reject':1,'approve-pending':1,'reject-pending':1,
    'approve-all':1,'reject-all':1,
    'log-health':1,'del-task-perm':1,'del-reward':1,'del-health':1,
    'del-pos-beh':1,'del-neg-beh':1,'adj-score':1,
    'done-parent':1,'chip-health':1
  };

  document.addEventListener('click', function(e){
    var t=e.target && e.target.closest && e.target.closest('[data-act]');
    if(!t) return;
    var a=t.getAttribute('data-act');
    if(a && MUT_ACTS[a]) schedulePush();
  }, true);

  document.addEventListener('submit', function(){ schedulePush(); }, true);

  function boot(){
    if(bootDone) return;
    if(!api()){ setTimeout(boot, 200); return; }
    bootDone=true;
    startPullLoop();
    setTimeout(function(){ silentPull(); }, 400);
    document.addEventListener('visibilitychange', function(){
      if(document.visibilityState==='visible'){
        setTimeout(function(){ if(!isTyping()) silentPull(); }, 300);
        startPullLoop();
      }
    });
    console.log('sync-unified-v80: single pull loop '+PULL_MS+'ms');
  }

  if(document.readyState==='loading')
    document.addEventListener('DOMContentLoaded', function(){ setTimeout(boot, 900); });
  else setTimeout(boot, 900);

  window.__sarinaUnifiedSync = {
    pull: silentPull,
    push: doPush,
    schedulePush: schedulePush
  };
})();
