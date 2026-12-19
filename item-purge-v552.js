/* item-purge-v552: permanent title delete + dedupe health/rewards/tasks (no revive) */
(function(){
  if (window.__itemPurge552) return;
  window.__itemPurge552 = true;

  function titleKey(x){
    if (x == null) return '';
    if (typeof x === 'string') return x.trim().toLowerCase();
    var t = x.title || x.t || x.name || x.label || '';
    return String(t).trim().toLowerCase();
  }

  function ensureCol(col){
    if (typeof S === 'undefined') return {};
    S._v5Tombstones = S._v5Tombstones || {};
    S._v5Tombstones[col] = S._v5Tombstones[col] || {};
    return S._v5Tombstones[col];
  }

  function markDead(col, item){
    var key = titleKey(item);
    if (!key) return;
    var dead = ensureCol(col);
    var stamp = Date.now();
    var entry = {
      _deleted: true,
      at: stamp,
      updatedAt: stamp,
      eventId: 'purge-'+col+'-'+stamp.toString(36),
      title: key,
      id: item && item.id != null ? String(item.id) : ''
    };
    dead[key] = entry;
    if (item && item.id != null) dead[String(item.id)] = entry;
    try{
      var arr = col === 'tasks' ? (S.tasks||[]) : (col === 'rewards' ? (S.rewards||[]) : (S.healthItems||[]));
      arr.forEach(function(x){
        if (x && titleKey(x) === key && x.id != null) dead[String(x.id)] = entry;
      });
    }catch(e){}
  }

  function isDead(col, item){
    try{
      var dead = ((S && S._v5Tombstones) || {})[col] || {};
      var key = titleKey(item);
      var t = (key && dead[key]) || (item && item.id != null && dead[String(item.id)]);
      if (!t) return false;
      if (t._deleted === false) return false;
      return !!(t._deleted || t.at || t.updatedAt);
    }catch(e){ return false; }
  }

  function dedupeList(list, col){
    var arr = Array.isArray(list) ? list.slice() : [];
    var best = Object.create(null);
    arr.forEach(function(x){
      if (!x) return;
      var k = titleKey(x);
      if (!k) return;
      if (isDead(col, x)) return;
      var prev = best[k];
      if (!prev) { best[k] = x; return; }
      var pa = Number(prev.updatedAt || prev.lastDateAt || 0) || 0;
      var xa = Number(x.updatedAt || x.lastDateAt || 0) || 0;
      if (xa >= pa) best[k] = x;
    });
    var out = [];
    Object.keys(best).forEach(function(k){ out.push(best[k]); });
    arr.forEach(function(x){
      if (!x) return;
      if (!titleKey(x) && !isDead(col, x)) out.push(x);
    });
    return out;
  }

  function purgeDead(list, col){
    return (Array.isArray(list)?list:[]).filter(function(x){
      return x && !isDead(col, x);
    });
  }

  function persist(){
    try{
      S.updatedAt = Date.now();
      if (typeof saveProfile === 'function') saveProfile();
      else if (typeof lsSave === 'function') lsSave();
    }catch(e){}
    try{
      if (window.__sarinaSync && typeof window.__sarinaSync.push === 'function') window.__sarinaSync.push();
      else if (window.__sarinaCoreSync && typeof window.__sarinaCoreSync.push === 'function') window.__sarinaCoreSync.push();
    }catch(e){}
  }

  function removeByTitle(col, id){
    var listName = col === 'tasks' ? 'tasks' : (col === 'rewards' ? 'rewards' : 'healthItems');
    var list = Array.isArray(S[listName]) ? S[listName] : [];
    var item = list.find(function(x){ return x && String(x.id) === String(id); });
    if (!item) {
      S[listName] = list.filter(function(x){ return !(x && String(x.id)===String(id)); });
      return null;
    }
    var key = titleKey(item);
    markDead(col, item);
    S[listName] = list.filter(function(x){
      if (!x) return false;
      if (String(x.id) === String(id)) return false;
      if (key && titleKey(x) === key) return false;
      return true;
    });
    return key;
  }

  function hardDelete(col, id){
    if (typeof S === 'undefined') return;
    removeByTitle(col, id);
    if (col === 'tasks') {
      try{
        var days = S.days || {};
        Object.keys(days).forEach(function(d){
          var day = days[d];
          if (!day || !day.tasks) return;
          if (Array.isArray(day.tasks)) {
            day.tasks = day.tasks.filter(function(x){ return !(x && String(x.id)===String(id)); });
          } else if (typeof day.tasks === 'object') {
            delete day.tasks[id];
          }
        });
      }catch(e){}
    }
    persist();
  }

  function sanitizeAll(){
    if (typeof S === 'undefined') return;
    try{
      if (Array.isArray(S.healthItems)) {
        S.healthItems = dedupeList(purgeDead(S.healthItems, 'healthItems'), 'healthItems');
      }
      if (Array.isArray(S.rewards)) {
        S.rewards = dedupeList(purgeDead(S.rewards, 'rewards'), 'rewards');
      }
      if (Array.isArray(S.tasks)) {
        S.tasks = dedupeList(purgeDead(S.tasks, 'tasks'), 'tasks');
      }
    }catch(e){}
  }

  document.addEventListener('click', function(e){
    var t = e.target && e.target.closest && e.target.closest('[data-act]');
    if (!t) return;
    var a = t.getAttribute('data-act');
    var id = t.getAttribute('data-id') || (t.dataset && t.dataset.id);
    if (!id) return;

    if (a === 'del-health' || a === 'del-reward' || a === 'del-task-perm') {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      var label = a === 'del-task-perm' ? '\u062a\u0633\u06a9' : (a === 'del-reward' ? '\u067e\u0627\u062f\u0627\u0634' : '\u0633\u0644\u0627\u0645\u062a');
      if (!confirm('\u062d\u0630\u0641 \u06a9\u0627\u0645\u0644 \xab'+label+'\xbb\u061f (\u062f\u06cc\u06af\u0631 \u0628\u0631\u0646\u0645\u06cc\u200c\u06af\u0631\u062f\u062f)')) return;
      var col = a === 'del-task-perm' ? 'tasks' : (a === 'del-reward' ? 'rewards' : 'healthItems');
      hardDelete(col, id);
      try{ if (typeof render === 'function') render(); }catch(err){}
      try{ if (typeof showToast === 'function') showToast('\u062d\u0630\u0641 \u0634\u062f \u2713'); }catch(err){}
      return;
    }

    if (a === 'chip-health') {
      var title = t.getAttribute('data-t') || '';
      if (title && isDead('healthItems', { title: title })) {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        try{ if (typeof showToast === 'function') showToast('\u0627\u06cc\u0646 \u0645\u0648\u0631\u062f \u0642\u0628\u0644\u0627\u064b \u062d\u0630\u0641 \u0634\u062f\u0647'); }catch(err){}
      }
    }
  }, true);

  function wrapRemote(){
    try{
      var api = window.__stableCore94api;
      if (!api || typeof api.applyRemote !== 'function' || api.applyRemote.__purge552) return false;
      var orig = api.applyRemote;
      api.applyRemote = function(remote){
        var ok = orig.apply(this, arguments);
        try{ sanitizeAll(); }catch(e){}
        return ok;
      };
      api.applyRemote.__purge552 = true;
      return true;
    }catch(e){ return false; }
  }

  var n = 0;
  (function boot(){
    sanitizeAll();
    wrapRemote();
    if (++n < 30) setTimeout(boot, 200);
  })();
  setInterval(function(){ sanitizeAll(); wrapRemote(); }, 8000);

  window.__itemPurge552api = {
    hardDelete: hardDelete,
    sanitizeAll: sanitizeAll,
    isDead: isDead,
    markDead: markDead,
    dedupeList: dedupeList
  };
  console.log('item-purge-v552 active (permanent title delete + dedupe)');
})();
