/* safe-apply-remote-v520 — single SarinaV5Merge + localDirty guard that respects taskTombstones (P0 5.14.16) */
(function(){
  if (window.__safeApply520) return;
  window.__safeApply520 = true;

  function M(){ return window.SarinaV5Merge || null; }

  function compareCells(a, b){
    var eng = M();
    if (eng && typeof eng.compare === 'function') return eng.compare(a, b);
    var at = Number((a && (a.updatedAt || a.at || a.t)) || 0) || 0;
    var bt = Number((b && (b.updatedAt || b.at || b.t)) || 0) || 0;
    if (at !== bt) return at > bt ? 1 : -1;
    var ea = String((a && a.eventId) || '');
    var eb = String((b && b.eventId) || '');
    if (ea !== eb) return ea > eb ? 1 : -1;
    return 0;
  }

  /** True when a task tombstone wins over the local cell */
  function taskTombstoneWins(mergedDay, taskId, localCell){
    var tombs = (mergedDay && mergedDay.taskTombstones) || [];
    if (!Array.isArray(tombs) || !tombs.length) return false;
    var id = String(taskId);
    for (var i = 0; i < tombs.length; i++) {
      var t = tombs[i];
      if (!t || !t._deleted) continue;
      if (String(t.id) !== id) continue;
      if (compareCells(t, localCell) >= 0) return true;
    }
    return false;
  }

  function preferLocalDirtyCell(localCell, mergedCell){
    if (!localCell || typeof localCell !== 'object') return mergedCell;
    if (!localCell._localDirty) return mergedCell;
    if (mergedCell == null) return localCell;
    return compareCells(localCell, mergedCell) >= 0 ? localCell : mergedCell;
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
      day.tasks = day.tasks || {};
      var lt = loc.tasks || {};
      Object.keys(lt).forEach(function(id){
        if (!lt[id] || !lt[id]._localDirty) return;
        if (taskTombstoneWins(day, id, lt[id])) {
          try { delete day.tasks[id]; } catch(e){}
          return;
        }
        day.tasks[id] = preferLocalDirtyCell(lt[id], day.tasks[id]);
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
      api.__safeApplyProtect = protectLocalDirtyDays;
      api.__safeApplyMergeDays = mergeDaysOnce;
      return true;
    }catch(e){ return false; }
  }

  window.__safeApply520api = {
    protectLocalDirtyDays: protectLocalDirtyDays,
    taskTombstoneWins: taskTombstoneWins,
    mergeDaysOnce: mergeDaysOnce
  };

  var n = 0;
  (function boot(){
    n++;
    if (install()) return;
    if (n < 50) setTimeout(boot, 100);
  })();
  console.log('safe-apply-remote-v520: tombstone-aware dirty guard');
})();
