/* item-purge-v552.4 / 5.17.3 — force local delete that actually sticks */
(function(){
  if (window.__itemPurge552v4) return;
  window.__itemPurge552v4 = true;
  window.__itemPurge552 = true;

  function W(){ return (typeof window.S !== 'undefined') ? window.S : (typeof S !== 'undefined' ? S : null); }

  function titleKey(x){
    if (x == null) return '';
    if (typeof x === 'string') return String(x).trim().toLowerCase();
    var t = x.title || x.t || x.name || x.label || x.text || '';
    return String(t).trim().toLowerCase();
  }

  function ensureCol(col){
    var s = W(); if (!s) return {};
    s._v5Tombstones = s._v5Tombstones || {};
    s._v5Tombstones[col] = s._v5Tombstones[col] || {};
    return s._v5Tombstones[col];
  }

  function markDead(col, item){
    var key = titleKey(item);
    var dead = ensureCol(col);
    var stamp = Date.now();
    var id = (item && typeof item === 'object' && item.id != null) ? String(item.id) : '';
    var entry = { _deleted: true, at: stamp, updatedAt: stamp, eventId: 'purge-'+col+'-'+stamp.toString(36), title: key, id: id };
    if (key) dead[key] = entry;
    if (id) dead[id] = entry;
    try{
      listOf(col).forEach(function(x){
        if (!x || typeof x !== 'object' || x.id == null) return;
        if (key && titleKey(x) === key) dead[String(x.id)] = entry;
      });
    }catch(e){}
  }

  function isDead(col, item){
    try{
      var s = W(); if (!s) return false;
      var dead = (s._v5Tombstones || {})[col] || {};
      var key = titleKey(item);
      var id = (item && typeof item === 'object' && item.id != null) ? String(item.id) : '';
      var t = (key && dead[key]) || (id && dead[id]);
      if (!t) return false;
      if (t._deleted === false) return false;
      return !!(t._deleted || t.at || t.updatedAt);
    }catch(e){ return false; }
  }

  function listOf(col){
    var s = W(); if (!s) return [];
    if (col === 'tasks') return Array.isArray(s.tasks) ? s.tasks : [];
    if (col === 'rewards') return Array.isArray(s.rewards) ? s.rewards : [];
    if (col === 'healthItems') return Array.isArray(s.healthItems) ? s.healthItems : [];
    if (col === 'posBehaviors') return Array.isArray(s.posBehaviors) ? s.posBehaviors : [];
    if (col === 'negBehaviors') return Array.isArray(s.negBehaviors) ? s.negBehaviors : [];
    return [];
  }

  function setList(col, arr){
    var s = W(); if (!s) return;
    if (col === 'tasks') s.tasks = arr;
    else if (col === 'rewards') s.rewards = arr;
    else if (col === 'healthItems') s.healthItems = arr;
    else if (col === 'posBehaviors') s.posBehaviors = arr;
    else if (col === 'negBehaviors') s.negBehaviors = arr;
  }

  function persistHard(){
    var s = W(); if (!s) return;
    try{ s.updatedAt = Date.now(); }catch(e){}
    window.__purgeIgnoreRemoteUntil = Date.now() + 5000;
    try{
      if (typeof lsSave === 'function') lsSave();
      else if (window.lsSave) window.lsSave();
    }catch(e){}
    try{
      if (typeof saveProfile === 'function') saveProfile();
      else if (window.saveProfile) window.saveProfile();
    }catch(e){}
    try{
      var keys = [window.LS, 'daftar-sarina-v9', 'daftar-sarina', 'family'].filter(Boolean);
      var raw = JSON.stringify(s);
      keys.forEach(function(k){
        try{ localStorage.setItem(k, raw); }catch(err){}
      });
    }catch(e){}
    try{
      if (window.__sarinaSync && typeof window.__sarinaSync.push === 'function') window.__sarinaSync.push();
      else if (window.__sarinaCoreSync && typeof window.__sarinaCoreSync.push === 'function') window.__sarinaCoreSync.push();
    }catch(e){}
  }

  function hardDeleteById(col, id){
    var s = W(); if (!s) return false;
    id = id == null ? '' : String(id);
    if (!id) return false;
    var list = listOf(col).slice();
    var item = null;
    for (var i=0;i<list.length;i++){
      if (list[i] && typeof list[i] === 'object' && String(list[i].id) === id){ item = list[i]; break; }
    }
    if (item) markDead(col, item);
    else {
      var dead = ensureCol(col);
      var stamp = Date.now();
      dead[id] = { _deleted: true, at: stamp, updatedAt: stamp, eventId: 'purge-id-'+stamp.toString(36), id: id, title: '' };
    }
    var key = item ? titleKey(item) : '';
    var next = list.filter(function(x){
      if (!x) return false;
      if (typeof x === 'object' && String(x.id) === id) return false;
      if (key && titleKey(x) === key) return false;
      if (isDead(col, x)) return false;
      return true;
    });
    setList(col, next);
    if (col === 'tasks' && s.days){
      try{
        Object.keys(s.days).forEach(function(dk){
          var day = s.days[dk];
          if (!day) return;
          if (day.tasks && typeof day.tasks === 'object' && !Array.isArray(day.tasks)){
            if (day.tasks[id]) delete day.tasks[id];
            if (key){
              Object.keys(day.tasks).forEach(function(tid){
                var tt = day.tasks[tid];
                if (tt && titleKey(tt) === key) delete day.tasks[tid];
              });
            }
          }
        });
      }catch(e){}
    }
    persistHard();
    return true;
  }

  function hardDeleteBehavior(col, indexOrText){
    var s = W(); if (!s) return false;
    var list = listOf(col).slice();
    var text = '';
    var idx = parseInt(indexOrText, 10);
    if (!isNaN(idx) && idx >= 0 && idx < list.length) text = titleKey(list[idx]);
    else text = titleKey(indexOrText);
    if (!text) return false;
    markDead(col, text);
    setList(col, list.filter(function(x){ return titleKey(x) !== text; }));
    persistHard();
    return true;
  }

  function sanitizeAll(){
    var s = W(); if (!s) return;
    try{
      ['tasks','rewards','healthItems','posBehaviors','negBehaviors'].forEach(function(col){
        var cur = listOf(col);
        if (!Array.isArray(cur)) return;
        var next = cur.filter(function(x){ return x != null && !isDead(col, x); });
        if (col === 'tasks' || col === 'rewards' || col === 'healthItems'){
          var best = Object.create(null);
          var out = [];
          next.forEach(function(x){
            var k = titleKey(x);
            if (!k){ out.push(x); return; }
            var prev = best[k];
            if (!prev){ best[k] = x; return; }
            var ra = Math.max(Number(x.updatedAt)||0, Number(x.lastDateAt)||0);
            var rb = Math.max(Number(prev.updatedAt)||0, Number(prev.lastDateAt)||0);
            if (ra >= rb) best[k] = x;
          });
          out = out.concat(Object.keys(best).map(function(k){ return best[k]; }));
          next = out;
        }
        setList(col, next);
      });
    }catch(e){}
  }

  function labelFor(act){
    if (act === 'del-task-perm') return 'تسک';
    if (act === 'del-reward') return 'پاداش';
    if (act === 'del-health') return 'سلامت';
    if (act === 'del-pos-beh') return 'رفتار مثبت';
    if (act === 'del-neg-beh') return 'رفتار منفی';
    return 'مورد';
  }

  function forceRender(){
    try{ sanitizeAll(); }catch(e){}
    try{
      if (typeof render === 'function') render();
      else if (window.render) window.render();
    }catch(e){}
  }

  window.__hardDeleteHandle = function(el){
    if (!el) return;
    var a = el.getAttribute('data-act');
    if (!a) return;

    var ok = false;
    if (a === 'del-health' || a === 'del-reward' || a === 'del-task-perm'){
      if (!confirm('حذف کامل «'+labelFor(a)+'»؟')) return;
      var id = el.getAttribute('data-id') || (el.dataset && el.dataset.id) || '';
      var col = a === 'del-task-perm' ? 'tasks' : (a === 'del-reward' ? 'rewards' : 'healthItems');
      ok = hardDeleteById(col, id);
    } else if (a === 'del-pos-beh' || a === 'del-neg-beh'){
      if (!confirm('حذف کامل «'+labelFor(a)+'»؟')) return;
      var col2 = a === 'del-pos-beh' ? 'posBehaviors' : 'negBehaviors';
      var ix = el.getAttribute('data-i') || (el.dataset && el.dataset.i);
      ok = hardDeleteBehavior(col2, ix);
    } else {
      return;
    }

    forceRender();
    try{
      if (typeof showToast === 'function') showToast(ok ? 'حذف شد ✓' : 'حذف انجام نشد');
    }catch(e){}
  };

  function wrapRender(){
    try{
      if (typeof window.render !== 'function' || window.render.__purge552) return false;
      var orig = window.render;
      window.render = function(){
        try{ sanitizeAll(); }catch(e){}
        return orig.apply(this, arguments);
      };
      window.render.__purge552 = true;
      return true;
    }catch(e){ return false; }
  }

  function wrapRemote(){
    try{
      var api = window.__stableCore94api;
      if (!api || typeof api.applyRemote !== 'function' || api.applyRemote.__purge552v4) return false;
      var orig = api.applyRemote;
      api.applyRemote = function(remote){
        if (window.__purgeIgnoreRemoteUntil && Date.now() < window.__purgeIgnoreRemoteUntil){
          var ok = orig.apply(this, arguments);
          try{ sanitizeAll(); persistHard(); }catch(e){}
          return ok;
        }
        var ok2 = orig.apply(this, arguments);
        try{ sanitizeAll(); }catch(e){}
        return ok2;
      };
      api.applyRemote.__purge552v4 = true;
      return true;
    }catch(e){ return false; }
  }

  function wrapGetters(){
    try{
      [['getHealthItems','healthItems'],['getTasks','tasks'],['getPosBehaviors','posBehaviors'],['getNegBehaviors','negBehaviors']].forEach(function(pair){
        var name = pair[0], col = pair[1];
        if (typeof window[name] === 'function' && !window[name].__purge552){
          var orig = window[name];
          window[name] = function(){
            var list = orig.apply(this, arguments);
            return (Array.isArray(list)?list:[]).filter(function(x){ return x != null && !isDead(col, x); });
          };
          window[name].__purge552 = true;
        }
      });
    }catch(e){}
  }

  document.addEventListener('click', function(e){
    var t = e.target && e.target.closest && e.target.closest('[data-act]');
    if (!t) return;
    var a = t.getAttribute('data-act');
    if (!a) return;
    if (a==='del-health'||a==='del-reward'||a==='del-task-perm'||a==='del-pos-beh'||a==='del-neg-beh'){
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      window.__hardDeleteHandle(t);
    }
  }, true);

  var n = 0;
  (function boot(){
    sanitizeAll();
    wrapRender();
    wrapRemote();
    wrapGetters();
    if (++n < 50) setTimeout(boot, 200);
  })();
  setInterval(function(){ sanitizeAll(); wrapRender(); wrapRemote(); wrapGetters(); }, 8000);

  window.__itemPurge552api = {
    hardDeleteById: hardDeleteById,
    hardDeleteBehavior: hardDeleteBehavior,
    sanitizeAll: sanitizeAll,
    isDead: isDead,
    markDead: markDead,
    titleKey: titleKey
  };
  console.log('item-purge-v552.4 active — force delete');
})();
