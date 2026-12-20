/* item-purge-v552.3 / 5.17.1: permanent delete + tombstone for tasks/health/rewards/behaviors; single confirm */
(function(){
  if (window.__itemPurge552v3) return;
  window.__itemPurge552v3 = true;
  window.__itemPurge552 = true;

  function titleKey(x){
    if (x == null) return '';
    if (typeof x === 'string') return x.trim().toLowerCase();
    var t = x.title || x.t || x.name || x.label || x.text || '';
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
      id: item && typeof item === 'object' && item.id != null ? String(item.id) : ''
    };
    dead[key] = entry;
    if (item && typeof item === 'object' && item.id != null) dead[String(item.id)] = entry;
    try{
      var arr = listOf(col);
      arr.forEach(function(x){
        if (!x) return;
        if (titleKey(x) === key && typeof x === 'object' && x.id != null) dead[String(x.id)] = entry;
      });
    }catch(e){}
  }

  function isDead(col, item){
    try{
      var dead = ((S && S._v5Tombstones) || {})[col] || {};
      var key = titleKey(item);
      var t = (key && dead[key]) || (item && typeof item === 'object' && item.id != null && dead[String(item.id)]);
      if (!t) return false;
      if (t._deleted === false) return false;
      return !!(t._deleted || t.at || t.updatedAt);
    }catch(e){ return false; }
  }

  function listOf(col){
    if (typeof S === 'undefined') return [];
    if (col === 'tasks') return Array.isArray(S.tasks) ? S.tasks : [];
    if (col === 'rewards') return Array.isArray(S.rewards) ? S.rewards : [];
    if (col === 'healthItems') return Array.isArray(S.healthItems) ? S.healthItems : [];
    if (col === 'posBehaviors') return Array.isArray(S.posBehaviors) ? S.posBehaviors : [];
    if (col === 'negBehaviors') return Array.isArray(S.negBehaviors) ? S.negBehaviors : [];
    return [];
  }

  function setList(col, arr){
    if (col === 'tasks') S.tasks = arr;
    else if (col === 'rewards') S.rewards = arr;
    else if (col === 'healthItems') S.healthItems = arr;
    else if (col === 'posBehaviors') S.posBehaviors = arr;
    else if (col === 'negBehaviors') S.negBehaviors = arr;
  }

  function rank(x){
    if (typeof x !== 'object' || !x) return 0;
    return Math.max(Number(x.updatedAt)||0, Number(x.lastDateAt)||0, Number(x.at)||0);
  }

  function dedupeList(list, col){
    var arr = Array.isArray(list) ? list.slice() : [];
    var best = Object.create(null);
    var noTitle = [];
    arr.forEach(function(x){
      if (x == null) return;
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
      return x != null && !isDead(col, x);
    });
  }

  function persist(){
    try{
      if (typeof S !== 'undefined') S.updatedAt = Date.now();
      if (typeof saveProfile === 'function') saveProfile();
      else if (typeof lsSave === 'function') lsSave();
    }catch(e){}
    try{
      if (window.__sarinaSync && typeof window.__sarinaSync.push === 'function') window.__sarinaSync.push();
      else if (window.__sarinaCoreSync && typeof window.__sarinaCoreSync.push === 'function') window.__sarinaCoreSync.push();
    }catch(e){}
  }

  function hardDeleteById(col, id){
    if (typeof S === 'undefined') return;
    var list = listOf(col);
    var item = list.find(function(x){ return x && typeof x === 'object' && String(x.id) === String(id); });
    if (item) markDead(col, item);
    else markDead(col, { id: id, title: '' });
    var key = item ? titleKey(item) : '';
    setList(col, list.filter(function(x){
      if (x == null) return false;
      if (typeof x === 'object' && String(x.id) === String(id)) return false;
      if (key && titleKey(x) === key) return false;
      return !isDead(col, x);
    }));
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
  }

  function hardDeleteBehavior(col, indexOrText){
    if (typeof S === 'undefined') return;
    var list = listOf(col).slice();
    var text = '';
    if (typeof indexOrText === 'number' || (/^\d+$/.test(String(indexOrText)))) {
      var i = +indexOrText;
      if (i >= 0 && i < list.length) text = titleKey(list[i]);
    } else {
      text = titleKey(indexOrText);
    }
    if (!text) {
      var j = +indexOrText;
      if (j >= 0 && j < list.length) {
        text = titleKey(list[j]);
      }
    }
    if (!text) return;
    markDead(col, text);
    setList(col, list.filter(function(x){ return titleKey(x) !== text && !isDead(col, x); }));
    persist();
  }

  function sanitizeAll(){
    if (typeof S === 'undefined') return;
    try{
      if (Array.isArray(S.healthItems)) S.healthItems = dedupeList(purgeDead(S.healthItems, 'healthItems'), 'healthItems');
      if (Array.isArray(S.rewards)) S.rewards = dedupeList(purgeDead(S.rewards, 'rewards'), 'rewards');
      if (Array.isArray(S.tasks)) S.tasks = dedupeList(purgeDead(S.tasks, 'tasks'), 'tasks');
      if (Array.isArray(S.posBehaviors)) S.posBehaviors = purgeDead(S.posBehaviors, 'posBehaviors');
      if (Array.isArray(S.negBehaviors)) S.negBehaviors = purgeDead(S.negBehaviors, 'negBehaviors');
    }catch(e){}
  }

  function labelFor(act){
    if (act === 'del-task-perm') return '\u062a\u0633\u06a9';
    if (act === 'del-reward') return '\u067e\u0627\u062f\u0627\u0634';
    if (act === 'del-health') return '\u0633\u0644\u0627\u0645\u062a';
    if (act === 'del-pos-beh') return '\u0631\u0641\u062a\u0627\u0631 \u0645\u062b\u0628\u062a';
    if (act === 'del-neg-beh') return '\u0631\u0641\u062a\u0627\u0631 \u0645\u0646\u0641\u06cc';
    return '\u0645\u0648\u0631\u062f';
  }

  window.__hardDeleteHandle = function(el){
    if (!el) return;
    var a = el.getAttribute('data-act');
    if (!a) return;

    if (a === 'chip-health') {
      var title = el.getAttribute('data-t') || '';
      if (title && isDead('healthItems', { title: title })) {
        try{ if (typeof showToast === 'function') showToast('\u0627\u06cc\u0646 \u0645\u0648\u0631\u062f \u0642\u0628\u0644\u0627\u064b \u062d\u0630\u0641 \u0634\u062f\u0647'); }catch(err){}
      }
      return;
    }

    if (!confirm('\u062d\u0630\u0641 \u06a9\u0627\u0645\u0644 \xab'+labelFor(a)+'\xbb\u061f')) return;

    if (a === 'del-health') hardDeleteById('healthItems', el.getAttribute('data-id'));
    else if (a === 'del-reward') hardDeleteById('rewards', el.getAttribute('data-id'));
    else if (a === 'del-task-perm') hardDeleteById('tasks', el.getAttribute('data-id'));
    else if (a === 'del-pos-beh') hardDeleteBehavior('posBehaviors', el.getAttribute('data-i'));
    else if (a === 'del-neg-beh') hardDeleteBehavior('negBehaviors', el.getAttribute('data-i'));
    else return;

    try{ if (typeof render === 'function') render(); }catch(err){}
    try{ if (typeof showToast === 'function') showToast('\u062d\u0630\u0641 \u0634\u062f \u2713'); }catch(err){}
  };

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
      [['getHealthItems','healthItems'],['getTasks','tasks'],['getPosBehaviors','posBehaviors'],['getNegBehaviors','negBehaviors']].forEach(function(pair){
        var name = pair[0], col = pair[1];
        if (typeof window[name] === 'function' && !window[name].__purge552) {
          var orig = window[name];
          window[name] = function(){
            var list = orig.apply(this, arguments);
            if (col === 'posBehaviors' || col === 'negBehaviors') return purgeDead(list, col);
            return dedupeList(purgeDead(list, col), col);
          };
          window[name].__purge552 = true;
        }
      });
    }catch(e){}
  }

  var n = 0;
  (function boot(){
    sanitizeAll();
    wrapRemote();
    wrapGetters();
    if (++n < 40) setTimeout(boot, 250);
  })();
  setInterval(function(){ sanitizeAll(); wrapRemote(); wrapGetters(); }, 12000);

  window.__itemPurge552api = {
    hardDeleteById: hardDeleteById,
    hardDeleteBehavior: hardDeleteBehavior,
    sanitizeAll: sanitizeAll,
    isDead: isDead,
    markDead: markDead,
    dedupeList: dedupeList,
    titleKey: titleKey
  };
  console.log('item-purge-v552.3 active (tasks/health/rewards/behaviors + single confirm)');
})();
