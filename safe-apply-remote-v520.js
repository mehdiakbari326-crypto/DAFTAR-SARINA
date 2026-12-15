/* safe-apply-remote-v520 — P0: single merge engine (SarinaV5Merge) + localDirty cell guard only
 * Does NOT re-merge notes/weight/bonus with different rules (fixes 5.14.13 deep-review).
 */
(function(){
  if (window.__safeApply520) return;
  window.__safeApply520 = true;

  function M(){ return window.SarinaV5Merge || null; }

  /** Prefer local task/behavior cell only when marked _localDirty and still newer/equal by v5 compare */
  function preferLocalDirtyCell(localCell, mergedCell){
    if (!localCell || typeof localCell !== 'object') return mergedCell;
    if (!localCell._localDirty) return mergedCell;
    if (mergedCell == null) return localCell;
    var eng = M();
    if (eng && typeof eng.compare === 'function') {
      return eng.compare(localCell, mergedCell) >= 0 ? localCell : mergedCell;
    }
    var lt = Number(localCell.updatedAt || localCell.t || 0) || 0;
    var rt = Number((mergedCell && (mergedCell.updatedAt || mergedCell.t)) || 0) || 0;
    return lt >= rt ? localCell : mergedCell;
  }

  function protectLocalDirtyDays(localDays, mergedDays){
    localDays = localDays || {};
    mergedDays = mergedDays || {};
    var out = {};
    var keys = {};
    Object.keys(localDays).forEach(function(k){ keys[k] = 1; });
    Object.keys(mergedDays).forEach(function(k){ keys[k] = 1; });
    Object.keys(keys).forEach(function(k){
      var loc = localDays[k] || {};
      var mer = mergedDays[k] || {};
      var day;
      try { day = JSON.parse(JSON.stringify(mer)); } catch(e){ day = mer || {}; }
      var lt = loc.tasks || {};
      day.tasks = day.tasks || {};
      Object.keys(lt).forEach(function(id){
        if (lt[id] && lt[id]._localDirty) {
          day.tasks[id] = preferLocalDirtyCell(lt[id], day.tasks[id]);
        }
      });
      var lb = loc.behaviors || {};
      if (Object.keys(lb).length) {
        day.behaviors = day.behaviors || {};
        Object.keys(lb).forEach(function(id){
          if (lb[id] && lb[id]._localDirty) {
            day.behaviors[id] = preferLocalDirtyCell(lb[id], day.behaviors[id]);
          }
        });
      }
      out[k] = day;
    });
    return out;
  }

  function mergeDaysOnce(remoteDays, localDays){
    var eng = M();
    if (eng && typeof eng.mergeDays === 'function') {
      return eng.mergeDays(remoteDays || {}, localDays || {});
    }
    var out = {};
    var keys = {};
    Object.keys(localDays || {}).forEach(function(k){ keys[k] = 1; });
    Object.keys(remoteDays || {}).forEach(function(k){ keys[k] = 1; });
    Object.keys(keys).forEach(function(k){
      out[k] = Object.assign({}, (remoteDays || {})[k] || {}, (localDays || {})[k] || {});
    });
    return out;
  }

  function install(){
    try{
      var api = window.__stableCore94api;
      if (!api || typeof api.applyRemote !== 'function' || api.applyRemote.__safe520) return false;
      var orig = api.applyRemote;
      api.applyRemote = function(remote){
        if (!remote || typeof S === 'undefined') return orig.call(api, remote);
        var days = remote.days;
        var localDaysBefore = null;
        try { localDaysBefore = JSON.parse(JSON.stringify(S.days || {})); }
        catch(e){ localDaysBefore = S.days || {}; }
        var copy = {};
        try{
          Object.keys(remote).forEach(function(k){ if (k !== 'days') copy[k] = remote[k]; });
        }catch(e){ copy = remote; days = remote.days; }
        var ok = orig.call(api, copy);
        if (days) {
          try {
            var merged = mergeDaysOnce(days, localDaysBefore || {});
            S.days = protectLocalDirtyDays(localDaysBefore || {}, merged);
          }catch(e){
            try { S.days = mergeDaysOnce(days, localDaysBefore || {}); }catch(err){}
          }
          try { localStorage.setItem('daftar-sarina-v9', JSON.stringify(S)); }catch(e){}
        }
        return ok;
      };
      api.applyRemote.__safe520 = true;
      return true;
    }catch(e){ return false; }
  }

  var n = 0;
  (function boot(){
    n++;
    if (install()) return;
    if (n < 50) setTimeout(boot, 100);
  })();
  console.log('safe-apply-remote-v520: single-engine merge + dirty guard');
})();
