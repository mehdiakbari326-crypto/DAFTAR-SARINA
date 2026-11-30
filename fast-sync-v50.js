/* fast-sync-v50: near-instant multi-device sync
 * - push almost immediately after local change
 * - pull every 2s while visible
 * - pull on focus / visibility / online
 */
(function(){
  var PULL_MS = 2000;
  var PUSH_MS = 60;
  var pullTimer = null;
  var pushTimer = null;
  var lastPullAt = 0;

  function api(){ return window.__sarinaSync || null; }

  function forcePush(){
    var a = api();
    if(!a || typeof a.push !== 'function') return Promise.resolve(false);
    try{
      return Promise.resolve(a.push()).catch(function(){ return false; });
    }catch(e){ return Promise.resolve(false); }
  }

  function forcePull(){
    var a = api();
    if(!a || typeof a.pull !== 'function') return Promise.resolve(false);
    var now = Date.now();
    if(now - lastPullAt < 400) return Promise.resolve(false);
    lastPullAt = now;
    try{
      return Promise.resolve(a.pull()).catch(function(){ return false; });
    }catch(e){ return Promise.resolve(false); }
  }

  function scheduleFastPush(){
    if(pushTimer) clearTimeout(pushTimer);
    pushTimer = setTimeout(function(){
      forcePush().then(function(){ setTimeout(forcePull, 300); });
    }, PUSH_MS);
  }

  function startPullLoop(){
    if(pullTimer) clearInterval(pullTimer);
    pullTimer = setInterval(function(){
      try{
        if(document.visibilityState !== 'visible') return;
        forcePull();
      }catch(e){}
    }, PULL_MS);
  }

  document.addEventListener('click', function(e){
    var t = e.target && e.target.closest && e.target.closest('[data-act]');
    if(!t) return;
    var a = t.getAttribute('data-act');
    if(!a) return;
    if(a==='mark' || a==='mark-beh' || a==='claim' || a==='del-note' ||
       a==='approve' || a==='reject' || a==='approve-all' || a==='reject-all' ||
       a==='log-health' || a==='del-task-perm' || a==='del-reward' ||
       a==='del-health' || a==='del-pos-beh' || a==='del-neg-beh'){
      setTimeout(scheduleFastPush, 30);
      setTimeout(scheduleFastPush, 200);
    }
  }, true);

  document.addEventListener('submit', function(){
    setTimeout(scheduleFastPush, 40);
    setTimeout(scheduleFastPush, 250);
  }, true);

  function hookSave(){
    try{
      if(typeof saveProfile === 'function' && !saveProfile.__fast50){
        var _sp = saveProfile;
        saveProfile = function(){
          var r = _sp.apply(this, arguments);
          scheduleFastPush();
          return r;
        };
        saveProfile.__fast50 = true;
      }
    }catch(e){}
    try{
      if(typeof schedulePush === 'function' && !schedulePush.__fast50){
        var _sch = schedulePush;
        schedulePush = function(){
          try{ _sch.apply(this, arguments); }catch(e){}
          scheduleFastPush();
        };
        schedulePush.__fast50 = true;
      }
    }catch(e){}
  }

  try{
    document.addEventListener('visibilitychange', function(){
      if(document.visibilityState === 'visible') forcePull();
    });
    window.addEventListener('focus', function(){ forcePull(); });
    window.addEventListener('online', function(){ setTimeout(function(){ forcePush(); forcePull(); }, 200); });
  }catch(e){}

  function boot(){
    hookSave();
    startPullLoop();
    forcePull();
  }
  setTimeout(boot, 400);
  setTimeout(boot, 1200);
  setTimeout(hookSave, 2000);

  window.__fastSync50 = { push: forcePush, pull: forcePull, schedule: scheduleFastPush };
  console.log('fast-sync-v50 active (pull '+PULL_MS+'ms, push '+PUSH_MS+'ms)');
})();
