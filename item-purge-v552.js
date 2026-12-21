/* item-purge-v552.5 / lab — sanitize only; delete owned by early-delete */
(function(){
  if (window.__itemPurge552v5) return;
  window.__itemPurge552v5 = true;
  window.__itemPurge552 = true;

  function W(){ return (typeof window.S !== 'undefined') ? window.S : (typeof S !== 'undefined' ? S : null); }

  function titleKey(x){
    if (x == null) return '';
    if (typeof x === 'string') return String(x).trim().toLowerCase();
    var t = x.title || x.t || x.name || x.label || x.text || '';
    return String(t).trim().toLowerCase();
  }

  function isDead(col, item){
    try{
      var s = W(); if (!s) return false;
      var dead = (s._v5Tombstones || {})[col] || {};
      var key = titleKey(item);
      var id = (item && typeof item === 'object' && item.id != null) ? String(item.id) : '';
      var t = (key && dead[key]) || (id && dead[id]) || (typeof item === 'string' && (dead[item] || dead['@json:' + JSON.stringify(item)]));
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
      if (!api || typeof api.applyRemote !== 'function' || api.applyRemote.__purge552v5) return false;
      var orig = api.applyRemote;
      api.applyRemote = function(remote){
        var ok = orig.apply(this, arguments);
        try{ sanitizeAll(); }catch(e){}
        return ok;
      };
      api.applyRemote.__purge552v5 = true;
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
    sanitizeAll: sanitizeAll,
    isDead: isDead,
    titleKey: titleKey
  };
  console.log('item-purge-v552.5 sanitize-only (lab)');
})();
