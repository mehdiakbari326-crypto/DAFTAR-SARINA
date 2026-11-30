/* fast-sync-v50b: quiet near-instant sync — no toast spam, no flicker */
(function(){
  var PULL_MS = 3000;
  var PUSH_MS = 80;
  var pullTimer = null;
  var pushTimer = null;
  var lastPullAt = 0;

  function api(){ return window.__sarinaSync || null; }

  function forcePush(){
    var a = api();
    if(!a || typeof a.push !== 'function') return Promise.resolve(false);
    try{ return Promise.resolve(a.push()).catch(function(){ return false; }); }
    catch(e){ return Promise.resolve(false); }
  }

  function silentPull(){
    var a = api();
    if(!a) return Promise.resolve(false);
    var now = Date.now();
    if(now - lastPullAt < 800) return Promise.resolve(false);
    lastPullAt = now;
    try{
      if(typeof a.pullSilent === 'function'){
        return Promise.resolve(a.pullSilent()).catch(function(){ return false; });
      }
      var _toast = null, muted = false;
      try{
        if(typeof showToast === 'function'){
          _toast = showToast;
          showToast = function(msg){
            var m = String(msg||'');
            if(m.indexOf('دریافت') >= 0 || m.indexOf('همگام') >= 0) return;
            return _toast.apply(this, arguments);
          };
          muted = true;
        }
      }catch(e){}
      return Promise.resolve(a.pull()).then(function(ok){
        if(muted){ try{ showToast = _toast; }catch(e){} }
        return ok;
      }).catch(function(){
        if(muted){ try{ showToast = _toast; }catch(e){} }
        return false;
      });
    }catch(e){ return Promise.resolve(false); }
  }

  function scheduleFastPush(){
    if(pushTimer) clearTimeout(pushTimer);
    pushTimer = setTimeout(function(){
      forcePush().then(function(){ setTimeout(silentPull, 400); });
    }, PUSH_MS);
  }

  function startPullLoop(){
    if(pullTimer) clearInterval(pullTimer);
    pullTimer = setInterval(function(){
      try{
        if(document.visibilityState !== 'visible') return;
        silentPull();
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
      setTimeout(scheduleFastPush, 40);
      setTimeout(scheduleFastPush, 220);
    }
  }, true);

  document.addEventListener('submit', function(){
    setTimeout(scheduleFastPush, 50);
    setTimeout(scheduleFastPush, 280);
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
      if(document.visibilityState === 'visible') silentPull();
    });
    window.addEventListener('focus', function(){ silentPull(); });
    window.addEventListener('online', function(){ setTimeout(function(){ forcePush(); silentPull(); }, 250); });
  }catch(e){}

  try{
    setInterval(function(){
      document.querySelectorAll('.toast').forEach(function(el){
        var t = el.textContent || '';
        if(t.indexOf('دریافت') >= 0 || t.indexOf('همگام') >= 0){
          try{ el.remove(); }catch(e){}
        }
      });
    }, 1200);
  }catch(e){}

  function boot(){
    hookSave();
    startPullLoop();
    silentPull();
  }
  setTimeout(boot, 500);
  setTimeout(boot, 1500);
  setTimeout(hookSave, 2200);

  window.__fastSync50 = { push: forcePush, pull: silentPull, schedule: scheduleFastPush };
  console.log('fast-sync-v50b quiet active');
})();
