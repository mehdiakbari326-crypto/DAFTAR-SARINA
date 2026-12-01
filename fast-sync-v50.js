/* fast-sync-v50c: quiet sync — 5s silent pull, no forced render, no jump */
(function(){
  var PULL_MS = 5000;
  var PUSH_MS = 100;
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
    if(now - lastPullAt < 2000) return Promise.resolve(false);
    lastPullAt = now;
    var y = 0;
    try{ y = window.scrollY || window.pageYOffset || 0; }catch(e){}
    try{
      var p;
      if(typeof a.pullSilent === 'function') p = Promise.resolve(a.pullSilent());
      else if(typeof a.pull === 'function'){
        var _t = typeof showToast==='function' ? showToast : null;
        if(_t){
          showToast = function(msg){
            var m=String(msg||'');
            if(m.indexOf('دریافت')>=0 || m.indexOf('همگام')>=0) return;
            return _t.apply(this, arguments);
          };
        }
        p = Promise.resolve(a.pull()).then(function(ok){
          if(_t) try{ showToast=_t; }catch(e){}
          return ok;
        }).catch(function(){ if(_t) try{ showToast=_t; }catch(e){} return false; });
      } else return Promise.resolve(false);
      return p.then(function(ok){
        try{ window.scrollTo(0, y); }catch(e){}
        return ok;
      });
    }catch(e){ return Promise.resolve(false); }
  }

  function scheduleFastPush(){
    if(pushTimer) clearTimeout(pushTimer);
    pushTimer = setTimeout(function(){
      forcePush().then(function(){ setTimeout(silentPull, 500); });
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
      setTimeout(scheduleFastPush, 50);
      setTimeout(scheduleFastPush, 250);
    }
  }, true);

  document.addEventListener('submit', function(){
    setTimeout(scheduleFastPush, 60);
    setTimeout(scheduleFastPush, 300);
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
    window.addEventListener('online', function(){ setTimeout(function(){ forcePush(); silentPull(); }, 300); });
  }catch(e){}

  try{
    setInterval(function(){
      document.querySelectorAll('.toast').forEach(function(el){
        var t = el.textContent || '';
        if(t.indexOf('دریافت') >= 0 || t.indexOf('همگام') >= 0){
          try{ el.remove(); }catch(e){}
        }
      });
    }, 2000);
  }catch(e){}

  function boot(){
    hookSave();
    startPullLoop();
    silentPull();
  }
  setTimeout(boot, 600);
  setTimeout(boot, 1800);
  setTimeout(hookSave, 2500);

  window.__fastSync50 = { push: forcePush, pull: silentPull, schedule: scheduleFastPush };
  console.log('fast-sync-v50c quiet 5s active');
})();
