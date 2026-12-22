/* item-purge-v552.4 (5.14.82)
 * - Strict fail-closed Parent auth (no LocalStorage fallback)
 * - Only tasks|rewards|healthItems collections
 * - Delete result: authorization_denied|invalid_collection|not_found|
 *   deleted_local|local_save_failed|sync_pending
 */
(function(){
  if (window.__itemPurge552v4) return;
  window.__itemPurge552v4 = true;
  window.__itemPurge552 = true;
  window.__itemPurge552v2 = true;
  window.__itemPurge552v3 = true;

  var VALID_COLS = { tasks: 1, rewards: 1, healthItems: 1 };

  /**
   * Authoritative Parent check only via role/parent-gate API.
   * Never trusts raw LocalStorage alone.
   * @returns {{ok:boolean, reason:string}}
   */
  function authParent(){
    try{
      var gate = null;
      try{ gate = window.__parentGate; }catch(e){}
      var roleApi = null;
      try{ roleApi = window.__rolePicker45api; }catch(e){}

      if (gate && typeof gate.assertParent === 'function') {
        try{
          if (gate.assertParent() === 'parent') return { ok: true, reason: 'ok' };
          return { ok: false, reason: 'authorization_denied' };
        }catch(e){
          return { ok: false, reason: 'authorization_failure' };
        }
      }

      if (roleApi && typeof roleApi.assertParent === 'function') {
        try{
          if (roleApi.assertParent() === 'parent') return { ok: true, reason: 'ok' };
          return { ok: false, reason: 'authorization_denied' };
        }catch(e){
          return { ok: false, reason: 'authorization_failure' };
        }
      }

      if (roleApi && typeof roleApi.requireParent === 'function') {
        try{
          var r = roleApi.requireParent();
          if (r && r.ok && r.role === 'parent') return { ok: true, reason: 'ok' };
          if (r && r.reason === 'no_role') return { ok: false, reason: 'missing_role' };
          return { ok: false, reason: 'authorization_denied' };
        }catch(e){
          return { ok: false, reason: 'authorization_failure' };
        }
      }

      if (roleApi && typeof roleApi.getRole === 'function') {
        try{
          var role = roleApi.getRole();
          if (role === 'parent') return { ok: true, reason: 'ok' };
          if (!role) return { ok: false, reason: 'missing_role' };
          if (role !== 'parent' && role !== 'child') return { ok: false, reason: 'invalid_role' };
          return { ok: false, reason: 'authorization_denied' };
        }catch(e){
          return { ok: false, reason: 'authorization_failure' };
        }
      }

      // No authoritative API available — fail closed (do NOT read LocalStorage)
      return { ok: false, reason: 'auth_api_unavailable' };
    }catch(e){
      return { ok: false, reason: 'authorization_failure' };
    }
  }

  function parentOk(){
    return authParent().ok;
  }

  function isValidCol(col){
    return !!(col && VALID_COLS[col]);
  }

  function listName(col){
    if (!isValidCol(col)) return null;
    return col;
  }

  function titleKey(x){
    if (x == null) return '';
    if (typeof x === 'string') return x.trim().toLowerCase();
    var t = x.title || x.t || x.name || x.label || '';
    return String(t).trim().toLowerCase();
  }

  function ensureCol(col){
    if (typeof S === 'undefined' || !isValidCol(col)) return null;
    S._v5Tombstones = S._v5Tombstones || {};
    S._v5Tombstones[col] = S._v5Tombstones[col] || {};
    return S._v5Tombstones[col];
  }

  function markDead(col, item){
    var auth = authParent();
    if (!auth.ok) return { ok: false, reason: auth.reason };
    if (!isValidCol(col)) return { ok: false, reason: 'invalid_collection' };
    var key = titleKey(item);
    if (!key && !(item && item.id != null)) return { ok: false, reason: 'not_found' };
    var dead = ensureCol(col);
    if (!dead) return { ok: false, reason: 'invalid_collection' };
    var stamp = Date.now();
    var idStr = item && item.id != null ? String(item.id) : '';
    var eventId = 'purge-'+col+'-'+stamp.toString(36)+'-'+(idStr || key || 'x').slice(0, 12);
    // Prevent duplicate delete events for same id+col within same ms bucket
    try{
      if (idStr && dead[idStr] && dead[idStr]._deleted && dead[idStr].eventId) {
        // refresh timestamp but keep original eventId
        dead[idStr].updatedAt = stamp;
        if (key) dead[key] = dead[idStr];
        return { ok: true, reason: 'deleted_local', eventId: dead[idStr].eventId, duplicate: true };
      }
    }catch(e){}
    var entry = {
      _deleted: true,
      at: stamp,
      updatedAt: stamp,
      eventId: eventId,
      title: key || '',
      id: idStr
    };
    if (key) dead[key] = entry;
    if (idStr) dead[idStr] = entry;
    try{
      var name = listName(col);
      var arr = name && Array.isArray(S[name]) ? S[name] : [];
      arr.forEach(function(x){
        if (x && key && titleKey(x) === key && x.id != null) dead[String(x.id)] = entry;
      });
    }catch(e){}
    return { ok: true, reason: 'deleted_local', eventId: eventId };
  }

  function isDead(col, item){
    try{
      if (!isValidCol(col)) return false;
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
    if (!isValidCol(col)) return Array.isArray(list) ? list.slice() : [];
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
    if (!isValidCol(col)) return Array.isArray(list) ? list.slice() : [];
    return (Array.isArray(list) ? list : []).filter(function(x){
      return x && !isDead(col, x);
    });
  }

  /**
   * @returns {{ok:boolean, reason:string, saved?:boolean}}
   */
  function persist(){
    try{
      S.updatedAt = Date.now();
      var wrote = false;
      try{
        if (typeof saveProfile === 'function') { saveProfile(); wrote = true; }
        else if (typeof lsSave === 'function') { lsSave(); wrote = true; }
        else {
          try{
            var key = (typeof LS === 'string' && LS) ? LS : 'daftar-sarina-v9';
            localStorage.setItem(key, JSON.stringify(S));
            wrote = true;
          }catch(e2){
            return { ok: false, reason: 'local_save_failed', saved: false };
          }
        }
      }catch(e){
        return { ok: false, reason: 'local_save_failed', saved: false };
      }
      var syncQueued = false;
      try{
        if (window.__sarinaSync && typeof window.__sarinaSync.push === 'function') {
          window.__sarinaSync.push();
          syncQueued = true;
        } else if (window.__sarinaCoreSync && typeof window.__sarinaCoreSync.push === 'function') {
          window.__sarinaCoreSync.push();
          syncQueued = true;
        }
      }catch(e){}
      return {
        ok: true,
        reason: syncQueued ? 'sync_pending' : 'deleted_local',
        saved: wrote,
        syncConfirmed: false
      };
    }catch(e){
      return { ok: false, reason: 'local_save_failed', saved: false };
    }
  }

  function removeByTitle(col, id){
    var name = listName(col);
    if (!name) return { found: false, key: null };
    var list = Array.isArray(S[name]) ? S[name] : [];
    var item = list.find(function(x){ return x && String(x.id) === String(id); });
    if (!item) {
      var before = list.length;
      S[name] = list.filter(function(x){ return !(x && String(x.id)===String(id)); });
      return { found: before !== S[name].length, key: null, item: null };
    }
    var key = titleKey(item);
    markDead(col, item);
    S[name] = list.filter(function(x){
      if (!x) return false;
      if (String(x.id) === String(id)) return false;
      if (key && titleKey(x) === key) return false;
      return true;
    });
    return { found: true, key: key, item: item };
  }

  function hardDelete(col, id){
    var auth = authParent();
    if (!auth.ok) return { ok: false, reason: auth.reason, syncConfirmed: false };
    if (!isValidCol(col)) return { ok: false, reason: 'invalid_collection', syncConfirmed: false };
    if (typeof S === 'undefined') return { ok: false, reason: 'not_found', syncConfirmed: false };
    id = id == null ? '' : String(id);
    if (!id) return { ok: false, reason: 'not_found', syncConfirmed: false };

    var name = listName(col);
    var beforeLen = Array.isArray(S[name]) ? S[name].length : 0;
    var rm = removeByTitle(col, id);
    if (!rm.found && beforeLen === (Array.isArray(S[name]) ? S[name].length : 0)) {
      // Still place tombstone for id so remote cannot revive
      markDead(col, { id: id, title: '' });
      var p0 = persist();
      if (!p0.ok) return { ok: false, reason: 'local_save_failed', syncConfirmed: false };
      return { ok: true, reason: 'not_found', tombstoned: true, syncConfirmed: false };
    }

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

    var p = persist();
    if (!p.ok) {
      return { ok: false, reason: 'local_save_failed', syncConfirmed: false };
    }
    return {
      ok: true,
      reason: p.reason === 'sync_pending' ? 'sync_pending' : 'deleted_local',
      col: col,
      id: id,
      syncConfirmed: false
    };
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
      var res = hardDelete(col, id);
      try{
        if (typeof showToast === 'function') {
          if (res.ok) showToast('\u062d\u0630\u0641 \u0634\u062f \u2713');
          else showToast('\u062d\u0630\u0641 \u0646\u0634\u062f: '+(res.reason||''));
        }
      }catch(err){}
      try{ if (typeof render === 'function') render(); }catch(err){}
    }
  }, true);

  function wrapRemote(){
    try{
      var api = window.__stableCore94api;
      if (!api || typeof api.applyRemote !== 'function' || api.applyRemote.__purge552v4) return false;
      var orig = api.applyRemote;
      api.applyRemote = function(remote){
        var ok = orig.apply(this, arguments);
        try{ sanitizeAll(); }catch(e){}
        return ok;
      };
      api.applyRemote.__purge552v4 = true;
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
    parentOk: parentOk,
    authParent: authParent,
    isValidCol: isValidCol,
    VALID_COLS: VALID_COLS
  };
  console.log('item-purge-v552.4 active (5.14.82 fail-closed + strict cols)');
})();
