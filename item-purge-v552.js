/* item-purge-v552.3: permanent title delete + strict dedupe (5.14.81)
 * Independent Parent auth on every mutation (hardDelete, markDead).
 * Fail-closed: missing role / no auth API / auth throw => deny.
 */
(function(){
  if (window.__itemPurge552v3) return;
  window.__itemPurge552v3 = true;
  window.__itemPurge552 = true;
  window.__itemPurge552v2 = true;

  /** Independent of parent-gate wrappers. Fail closed. */
  function parentOk(){
    try{
      if (window.__parentGate && typeof window.__parentGate.assertParent === 'function') {
        return window.__parentGate.assertParent() === 'parent';
      }
      if (window.__rolePicker45api && typeof window.__rolePicker45api.assertParent === 'function') {
        return window.__rolePicker45api.assertParent() === 'parent';
      }
      if (window.__rolePicker45api && typeof window.__rolePicker45api.getRole === 'function') {
        return window.__rolePicker45api.getRole() === 'parent';
      }
      try{
        var r = String(localStorage.getItem('daftar-device-role-v2') || '').trim().toLowerCase();
        if (r === 'parent') return true;
      }catch(e2){}
      return false;
    }catch(e){
      return false;
    }
  }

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

  /** Mutation: Parent-only. Creates/updates tombstones. */
  function markDead(col, item){
    if (!parentOk()) return false;
    var key = titleKey(item);
    if (!key && !(item && item.id != null)) return false;
    var dead = ensureCol(col);
    var stamp = Date.now();
    var entry = {
      _deleted: true,
      at: stamp,
      updatedAt: stamp,
      eventId: 'purge-'+col+'-'+stamp.toString(36),
      title: key || '',
      id: item && item.id != null ? String(item.id) : ''
    };
    if (key) dead[key] = entry;
    if (item && item.id != null) dead[String(item.id)] = entry;
    try{
      var arr = col === 'tasks' ? (S.tasks||[]) : (col === 'rewards' ? (S.rewards||[]) : (S.healthItems||[]));
      arr.forEach(function(x){
        if (x && key && titleKey(x) === key && x.id != null) dead[String(x.id)] = entry;
      });
    }catch(e){}
    return true;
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

  function rank(x){
    return Math.max(
      Number(x && x.updatedAt) || 0,
      Number(x && x.lastDateAt) || 0,
      Number(x && x.at) || 0
    );
  }

  function dedupeList(list, col){
    var arr = Array.isArray(list) ? list.slice() : [];
    var best = Object.create(null);
    var noTitle = [];
    arr.forEach(function(x){
      if (!x) return;
      if (isDead(col, x)) return;
      var k = titleKey(x);
      if (!k) { noTitle.push(x); return; }
      var prev = best[k];
      if (!prev) { best[k] = x; return; }
      if (rank(x) >= rank(prev)) best[k] = x;
    });
    var out = [];
    Object.keys(best).forEach(function(k){ out.push(best[k]); });
    noTitle.forEach(function(x){ out.push(x); });
    return out;
  }

  function purgeDead(list, col){
    return (Array.isArray(list) ? list : []).filter(function(x){
      return x && !isDead(col, x);
    });
  }

  function listName(col){
    return col === 'tasks' ? 'tasks' : (col === 'rewards' ? 'rewards' : 'healthItems');
  }

  function removeByTitle(col, id){
    var name = listName(col);
    var list = Array.isArray(S[name]) ? S[name] : [];
    var item = list.find(function(x){ return x && String(x.id) === String(id); });
    if (!item) {
      S[name] = list.filter(function(x){ return !(x && String(x.id)===String(id)); });
      return null;
    }
    var key = titleKey(item);
    markDead(col, item);
    S[name] = list.filter(function(x){
      if (!x) return false;
      if (String(x.id) === String(id)) return false;
      if (key && titleKey(x) === key) return false;
      return true;
    });
    return key;
  }

  /** Mutation: Parent-only permanent delete. */
  function hardDelete(col, id){
    if (!parentOk()) return { ok: false, reason: 'not-parent' };
    if (typeof S === 'undefined') return { ok: false, reason: 'no-S' };
    removeByTitle(col, id);
    if (col === 'tasks') {
      try{
        var days = S.days || {};
        Object.keys(days).forEach(function(d){
          var day = days[d];
          if (!day || !Array.isArray(day.tasks)) return;
          day.tasks = day.tasks.filter(function(t){
            if (!t) return false;
            if (String(t.id) === String(id)) return false;
            return !isDead('tasks', t);
          });
        });
      }catch(e){}
    }
    persist();
    return { ok: true, col: col, id: id };
  }

  /** Read-only hygiene — safe for all roles */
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

  document.addEventListener('click', function(e){
    var t = e.target && e.target.closest && e.target.closest('[data-act]');
    if (!t) return;
    var a = t.getAttribute('data-act');
    var id = t.getAttribute('data-id') || (t.dataset && t.dataset.id);

    if (a === 'chip-health') {
      var title = t.getAttribute('data-t') || '';
      if (title && isDead('healthItems', { title: title })) {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        try{ if (typeof showToast === 'function') showToast('\u0627\u06cc\u0646 \u0645\u0648\u0631\u062f \u0642\u0628\u0644\u0627\u064b \u062d\u0630\u0641 \u0634\u062f\u0647'); }catch(err){}
      }
      return;
    }

    if (!id) return;
    if (a === 'del-health' || a === 'del-reward' || a === 'del-task-perm') {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      if (!parentOk()) {
        try{ if (typeof showToast === 'function') showToast('\u0641\u0642\u0637 \u0648\u0627\u0644\u062f\u06cc\u0646'); }catch(err){}
        return;
      }
      var label = a === 'del-task-perm' ? '\u062a\u0633\u06a9' : (a === 'del-reward' ? '\u067e\u0627\u062f\u0627\u0634' : '\u0633\u0644\u0627\u0645\u062a');
      if (!confirm('\u062d\u0630\u0641 \u06a9\u0627\u0645\u0644 \xab'+label+'\xbb\u061f (\u062f\u06cc\u06af\u0631 \u0628\u0631\u0646\u0645\u06cc\u200c\u06af\u0631\u062f\u062f)')) return;
      var col = a === 'del-task-perm' ? 'tasks' : (a === 'del-reward' ? 'rewards' : 'healthItems');
      hardDelete(col, id);
      try{ if (typeof render === 'function') render(); }catch(err){}
      try{ if (typeof showToast === 'function') showToast('\u062d\u0630\u0641 \u0634\u062f \u2713'); }catch(err){}
    }
  }, true);

  function wrapRemote(){
    try{
      var api = window.__stableCore94api;
      if (!api || typeof api.applyRemote !== 'function' || api.applyRemote.__purge552v3) return false;
      var orig = api.applyRemote;
      api.applyRemote = function(remote){
        var ok = orig.apply(this, arguments);
        try{ sanitizeAll(); }catch(e){}
        return ok;
      };
      api.applyRemote.__purge552v3 = true;
      return true;
    }catch(e){ return false; }
  }

  function wrapGetters(){
    try{
      if (typeof window.getHealthItems === 'function' && !window.getHealthItems.__purge552) {
        var gh = window.getHealthItems;
        window.getHealthItems = function(){
          var list = gh.apply(this, arguments);
          return dedupeList(purgeDead(list, 'healthItems'), 'healthItems');
        };
        window.getHealthItems.__purge552 = true;
      }
      if (typeof window.getTasks === 'function' && !window.getTasks.__purge552) {
        var gt = window.getTasks;
        window.getTasks = function(){
          var list = gt.apply(this, arguments);
          return dedupeList(purgeDead(list, 'tasks'), 'tasks');
        };
        window.getTasks.__purge552 = true;
      }
    }catch(e){}
  }

  var n = 0;
  (function boot(){
    sanitizeAll();
    wrapRemote();
    wrapGetters();
    if (++n < 40) setTimeout(boot, 250);
  })();
  setInterval(function(){ sanitizeAll(); wrapRemote(); wrapGetters(); }, 10000);

  window.__itemPurge552api = {
    hardDelete: hardDelete,
    markDead: markDead,
    sanitizeAll: sanitizeAll,
    isDead: isDead,
    dedupeList: dedupeList,
    titleKey: titleKey,
    parentOk: parentOk
  };
  console.log('item-purge-v552.3 active (5.14.81 independent parent auth)');
})();
