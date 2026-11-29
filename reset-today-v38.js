/* reset-today-v38b: today wipe that survives sync mergeDays */
(function(){
  var CLOUD = 'https://sarina-kv.mehdiakbari326.workers.dev/family/sarina';
  var BLOCK_TODAY_UNTIL = 0;
  var BLOCKED_DAY = '';

  function isParentDev(){
    try{
      if(typeof deviceRole !== 'undefined' && deviceRole === 'parent') return true;
      if(typeof isParent !== 'undefined' && isParent) return true;
      var r = localStorage.getItem('daftar-device-role-v2') || '';
      return r === 'parent';
    }catch(e){ return false; }
  }

  function today(){
    try{ if(typeof todayKey === 'function') return todayKey(); }catch(e){}
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0');
  }

  function clone(o){
    try{ return JSON.parse(JSON.stringify(o)); }catch(e){ return o; }
  }

  function emptyDay(stamp){
    return {tasks:{}, notes:[], behaviors:{}, _reset: stamp};
  }

  function forceLocalEmpty(k, stamp){
    if(typeof S === 'undefined') return;
    S.days = S.days || {};
    S.days[k] = emptyDay(stamp);
    S.claims = (S.claims || []).filter(function(c){ return c && c.k !== k; });
    try{
      S.pendingChanges = (S.pendingChanges || []).filter(function(p){
        if(!p || !p.payload) return true;
        if((p.type === 'mark' || p.type === 'mark-beh') && p.payload.k === k) return false;
        return true;
      });
    }catch(e){}
    S._daysResetAt = S._daysResetAt || {};
    S._daysResetAt[k] = stamp;
    try{ if(typeof lsSave === 'function') lsSave(); }catch(e){}
    try{ localStorage.setItem('daftar-sarina-v9', JSON.stringify(S)); }catch(e){}
  }

  function resetTodayHard(){
    if(typeof S === 'undefined') return;
    var k = today();
    var stamp = Date.now();
    BLOCK_TODAY_UNTIL = stamp + 20000;
    BLOCKED_DAY = k;
    forceLocalEmpty(k, stamp);

    try{ if(typeof saveProfile === 'function') saveProfile(); }catch(e){}

    try{
      var body = clone(S);
      body.days = body.days || {};
      body.days[k] = emptyDay(stamp);
      body._daysResetAt = Object.assign({}, body._daysResetAt || {}, S._daysResetAt || {});
      body._daysResetAt[k] = stamp;
      body._updatedAt = Date.now() + 10000;
      body._device = 'reset-today-v38b';
      fetch(CLOUD, {
        method: 'PUT',
        headers: {'Content-Type':'application/json','Accept':'application/json'},
        body: JSON.stringify(body),
        cache: 'no-store'
      }).then(function(r){ return r.json(); }).then(function(saved){
        forceLocalEmpty(k, stamp);
        try{
          if(saved && saved.days && saved.days[k] && saved.days[k].tasks && Object.keys(saved.days[k].tasks).length){
            var body2 = clone(saved);
            body2.days[k] = emptyDay(stamp);
            body2._daysResetAt = Object.assign({}, body2._daysResetAt||{}, {});
            body2._daysResetAt[k] = stamp + 1;
            body2._updatedAt = Date.now() + 15000;
            return fetch(CLOUD,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(body2),cache:'no-store'});
          }
        }catch(e){}
      }).then(function(){
        forceLocalEmpty(k, stamp);
        try{ if(typeof render === 'function') render(); }catch(e){}
      }).catch(function(){});
    }catch(e){}

    setTimeout(function(){
      try{ forceLocalEmpty(k, stamp); }catch(e){}
      try{ if(window.__sarinaSync && window.__sarinaSync.push) window.__sarinaSync.push(); }catch(e){}
    }, 300);

    try{ if(typeof showToast === 'function') showToast('ثبت‌ها و جوایز امروز پاک شد'); }catch(e){}
    try{ if(typeof render === 'function') render(); }catch(e){}
  }

  function patchApply(){
    try{
      if(!window.__sarinaSync || !window.__sarinaSync.applyRemote) return;
      if(window.__sarinaSync.__todayResetPatched) return;
      var orig = window.__sarinaSync.applyRemote;
      window.__sarinaSync.applyRemote = function(r){
        if(Date.now() < BLOCK_TODAY_UNTIL && r && typeof r === 'object' && BLOCKED_DAY){
          try{
            r = clone(r);
            r.days = r.days || {};
            r.days[BLOCKED_DAY] = emptyDay((S && S._daysResetAt && S._daysResetAt[BLOCKED_DAY]) || Date.now());
            r._daysResetAt = Object.assign({}, r._daysResetAt||{}, S && S._daysResetAt || {});
            r._daysResetAt[BLOCKED_DAY] = (S && S._daysResetAt && S._daysResetAt[BLOCKED_DAY]) || Date.now();
          }catch(e){}
        }
        var res = orig.call(this, r);
        if(Date.now() < BLOCK_TODAY_UNTIL && typeof S !== 'undefined' && BLOCKED_DAY){
          forceLocalEmpty(BLOCKED_DAY, (S._daysResetAt && S._daysResetAt[BLOCKED_DAY]) || Date.now());
        }
        return res;
      };
      window.__sarinaSync.__todayResetPatched = true;
    }catch(e){}
  }

  document.addEventListener('click', function(e){
    var t = e.target && e.target.closest && e.target.closest('[data-act]');
    if(!t) return;
    if(t.getAttribute('data-act') !== 'reset-today') return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if(!isParentDev()){
      try{ showToast('فقط والدین'); }catch(err){}
      return;
    }
    if(confirm('ثبت‌ها و جوایز امروز پاک شود؟')) resetTodayHard();
  }, true);

  setTimeout(patchApply, 200);
  setTimeout(patchApply, 1000);
  setTimeout(patchApply, 2500);

  try{ window.__sarinaResetToday = resetTodayHard; }catch(e){}
  console.log('reset-today-v38b active');
})();
