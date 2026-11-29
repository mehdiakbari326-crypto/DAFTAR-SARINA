/* reset-today-v38: reliable "reset today only" without breaking full reset */
(function(){
  var CLOUD = 'https://sarina-kv.mehdiakbari326.workers.dev/family/sarina';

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

  function resetTodayHard(){
    if(typeof S === 'undefined') return;
    var k = today();
    var stamp = Date.now();
    if(!S.days) S.days = {};
    S.days[k] = {tasks:{}, notes:[], behaviors:{}, _reset: stamp};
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
    try{ if(typeof saveProfile === 'function') saveProfile(); }catch(e){}
    try{ if(window.__sarinaSync && window.__sarinaSync.push) window.__sarinaSync.push(); }catch(e){}

    try{
      var body = clone(S);
      body.days = body.days || {};
      body.days[k] = {tasks:{}, notes:[], behaviors:{}, _reset: stamp};
      body._daysResetAt = Object.assign({}, body._daysResetAt || {}, S._daysResetAt || {});
      body._daysResetAt[k] = stamp;
      body._updatedAt = Date.now() + 8000;
      body._device = 'reset-today-v38';
      fetch(CLOUD, {
        method: 'PUT',
        headers: {'Content-Type':'application/json','Accept':'application/json'},
        body: JSON.stringify(body),
        cache: 'no-store'
      }).then(function(r){ return r.json(); }).then(function(){
        try{
          S.days[k] = {tasks:{}, notes:[], behaviors:{}, _reset: stamp};
          S._daysResetAt[k] = stamp;
          if(typeof lsSave === 'function') lsSave();
          if(typeof render === 'function') render();
        }catch(e){}
      }).catch(function(){});
    }catch(e){}

    try{ if(typeof showToast === 'function') showToast('ثبت‌ها و جوایز امروز پاک شد'); }catch(e){}
    try{ if(typeof render === 'function') render(); }catch(e){}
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

  try{ window.__sarinaResetToday = resetTodayHard; }catch(e){}
  console.log('reset-today-v38 active');
})();
