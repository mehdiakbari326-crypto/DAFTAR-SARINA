/* safe-apply-remote-v520 — prevent late cloud pull from wiping local edits */
(function(){
  if (window.__safeApply520) return;
  window.__safeApply520 = true;

  function mergeStatusCell(localCell, remoteCell){
    if (remoteCell == null) return localCell;
    if (localCell == null) return remoteCell;
    var lt = Number((localCell && (localCell.updatedAt || localCell.t || localCell.ts)) || 0) || 0;
    var rt = Number((remoteCell && (remoteCell.updatedAt || remoteCell.t || remoteCell.ts)) || 0) || 0;
    if (localCell && localCell._localDirty && lt >= rt) return localCell;
    if (rt > lt) return remoteCell;
    if (lt > rt) return localCell;
    var ls = localCell && localCell.s, rs = remoteCell && remoteCell.s;
    if (ls && !rs) return localCell;
    if (rs && !ls) return remoteCell;
    return remoteCell;
  }

  function mergeDayMaps(localDay, remoteDay){
    localDay = localDay || {}; remoteDay = remoteDay || {};
    // Preserve unknown day metadata (weightAt, weightEventId, _rev, _wRev, ...)
    var out = Object.assign({}, remoteDay, localDay);
    var tids = {};
    Object.keys(localDay.tasks || {}).forEach(function(id){ tids[id] = 1; });
    Object.keys(remoteDay.tasks || {}).forEach(function(id){ tids[id] = 1; });
    out.tasks = {};
    Object.keys(tids).forEach(function(id){
      out.tasks[id] = mergeStatusCell((localDay.tasks || {})[id], (remoteDay.tasks || {})[id]);
    });
    var tombs = (localDay.taskTombstones || []).concat(remoteDay.taskTombstones || []);
    var tombIds = {};
    tombs.forEach(function(x){
      if (!x || x.id == null) return;
      var id = String(x.id);
      var ta = Number(x.updatedAt || 0) || 0;
      if (!tombIds[id] || ta >= tombIds[id]) tombIds[id] = ta;
    });
    Object.keys(tombIds).forEach(function(id){
      var cell = out.tasks[id];
      var ct = Number((cell && (cell.updatedAt || cell.t || cell.ts)) || 0) || 0;
      if (!cell || tombIds[id] >= ct) delete out.tasks[id];
    });
    if (tombs.length) out.taskTombstones = tombs;
    var bids = {};
    Object.keys(localDay.behaviors || {}).forEach(function(id){ bids[id] = 1; });
    Object.keys(remoteDay.behaviors || {}).forEach(function(id){ bids[id] = 1; });
    if (Object.keys(bids).length) {
      out.behaviors = {};
      Object.keys(bids).forEach(function(id){
        out.behaviors[id] = mergeStatusCell((localDay.behaviors || {})[id], (remoteDay.behaviors || {})[id]);
      });
    }
    var seen = {}, notes = [];
    ((localDay.notes) || []).concat((remoteDay.notes) || []).forEach(function(n){
      if (!n) return;
      var id = n.id != null ? String(n.id) : JSON.stringify(n);
      if (seen[id]) return; seen[id] = 1; notes.push(n);
    });
    out.notes = notes;
    var ntombs = (localDay.noteTombstones || []).concat(remoteDay.noteTombstones || []);
    if (ntombs.length) {
      out.noteTombstones = ntombs;
      var ntMap = {};
      ntombs.forEach(function(x){
        if (!x || !x._deleted) return;
        var k = x.id != null ? String(x.id) : (x._key || '');
        if (!k) return;
        var ta = Number(x.updatedAt || 0) || 0;
        if (!ntMap[k] || ta >= ntMap[k]) ntMap[k] = ta;
      });
      out.notes = out.notes.filter(function(n){
        if (!n) return false;
        var k = n.id != null ? String(n.id) : '';
        if (!k || ntMap[k] == null) return true;
        var nt = Number(n.updatedAt || n.t || 0) || 0;
        return ntMap[k] < nt; // keep note only if newer than tombstone
      });
    }
    var bonus = Math.max(Number(localDay.bonus || 0) || 0, Number(remoteDay.bonus || 0) || 0);
    if (bonus) out.bonus = bonus;
    if (remoteDay.weight != null && localDay.weight != null) {
      var lw = Number(localDay._wRev || localDay._rev || 0) || 0;
      var rw = Number(remoteDay._wRev || remoteDay._rev || 0) || 0;
      out.weight = lw >= rw ? localDay.weight : remoteDay.weight;
    } else {
      out.weight = localDay.weight != null ? localDay.weight : remoteDay.weight;
    }
    return out;
  }

  function mergeDaysLocalRemote(localDays, remoteDays){
    localDays = localDays || {}; remoteDays = remoteDays || {};
    var keys = {}, out = {};
    Object.keys(localDays).forEach(function(k){ keys[k] = 1; });
    Object.keys(remoteDays).forEach(function(k){ keys[k] = 1; });
    Object.keys(keys).forEach(function(k){
      out[k] = mergeDayMaps(localDays[k], remoteDays[k]);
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
        try { localDaysBefore = JSON.parse(JSON.stringify(S.days || {})); }catch(e){ localDaysBefore = S.days || {}; }
        var copy = {};
        try{
          Object.keys(remote).forEach(function(k){ if (k !== 'days') copy[k] = remote[k]; });
        }catch(e){ copy = remote; days = remote.days; }
        var ok = orig.call(api, copy);
        if (days) {
          try {
            var merged;
            if (window.SarinaV5Merge && typeof window.SarinaV5Merge.mergeDays === 'function') {
              merged = window.SarinaV5Merge.mergeDays(days, localDaysBefore || {});
            } else {
              merged = mergeDaysLocalRemote(localDaysBefore || {}, days);
            }
            S.days = mergeDaysLocalRemote(localDaysBefore || {}, merged);
          }catch(e){
            try { S.days = mergeDaysLocalRemote(localDaysBefore || {}, days); }catch(err){}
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
  console.log('safe-apply-remote-v520 pending/active');
})();
