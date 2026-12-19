/* settings-field-meta-v528 — per-field clocks for scalar settings + play */
(function(){
  if (window.__settingsFieldMeta528) return;
  window.__settingsFieldMeta528 = true;

  function eid(){
    return 'f-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,9);
  }
  function ensure(){
    if (typeof S === 'undefined') return null;
    S._fieldMeta = S._fieldMeta || {};
    return S._fieldMeta;
  }
  function touch(field, extra){
    var m = ensure();
    if (!m) return;
    m[field] = Object.assign({ at: Date.now(), eventId: eid() }, extra || {});
  }
  function pick(remoteMeta, localMeta){
    remoteMeta = remoteMeta || {};
    localMeta = localMeta || {};
    var rAt = Number(remoteMeta.at) || 0;
    var lAt = Number(localMeta.at) || 0;
    if (lAt > rAt) return 'local';
    if (rAt > lAt) return 'remote';
    var rEv = String(remoteMeta.eventId || '');
    var lEv = String(localMeta.eventId || '');
    if (lEv > rEv) return 'local';
    if (rEv > lEv) return 'remote';
    return 'local';
  }
  function mergeScalars(remote){
    if (!remote || typeof S === 'undefined') return;
    var lm = S._fieldMeta || {};
    var rm = remote._fieldMeta || {};
    ['goal','name','parentPin','tomanPerStar','theme','mascot','streak','lastActive'].forEach(function(k){
      if (!Object.prototype.hasOwnProperty.call(remote, k) && !rm[k]) return;
      var side = pick(rm[k], lm[k]);
      if (side === 'remote' && Object.prototype.hasOwnProperty.call(remote, k)) {
        S[k] = remote[k];
        if (rm[k]) { S._fieldMeta = S._fieldMeta || {}; S._fieldMeta[k] = rm[k]; }
      }
    });
    // themePrefs is device-local: never overwrite from remote after Local-Wins
    if (remote.play && typeof remote.play === 'object') {
      var sideP = pick(rm.play, lm.play);
      if (sideP === 'remote') {
        try { S.play = JSON.parse(JSON.stringify(remote.play)); } catch(e){ S.play = remote.play; }
        if (rm.play) { S._fieldMeta = S._fieldMeta || {}; S._fieldMeta.play = rm.play; }
      } else {
        S.play = Object.assign({}, remote.play || {}, S.play || {});
      }
    }
  }

  function install(){
    try{
      var api = window.__stableCore94api;
      if (!api || typeof api.applyRemote !== 'function' || api.applyRemote.__fm528) return false;
      var orig = api.applyRemote;
      api.applyRemote = function(remote){
        var ok = orig(remote);
        try { mergeScalars(remote); } catch(e){}
        return ok;
      };
      api.applyRemote.__fm528 = true;
      return true;
    }catch(e){ return false; }
  }

  document.addEventListener('change', function(e){
    var t = e.target;
    if (!t || !t.getAttribute) return;
    var name = t.getAttribute('data-field') || t.name || '';
    if (/goal|name|pin|toman|theme|mascot/i.test(name)) {
      try {
        if (/goal/i.test(name)) touch('goal');
        if (/name/i.test(name)) touch('name');
        if (/pin/i.test(name)) touch('parentPin');
        if (/toman/i.test(name)) touch('tomanPerStar');
        if (/theme/i.test(name)) touch('theme');
        if (/mascot/i.test(name)) touch('mascot');
      } catch(err){}
    }
  }, true);

  window.__sarinaTouchField = touch;
  window.__sarinaMergeFieldMeta = mergeScalars;

  var _prev = {};
  function watchScalars(){
    if (typeof S === 'undefined') return;
    ['goal','name','parentPin','tomanPerStar','theme','mascot','streak','lastActive'].forEach(function(k){
      var cur = S[k];
      var prev = _prev[k];
      if (prev === undefined) { _prev[k] = cur; return; }
      try {
        var same = (typeof cur === 'object') ? JSON.stringify(cur) === JSON.stringify(prev) : cur === prev;
        if (!same) {
          touch(k);
          _prev[k] = (typeof cur === 'object') ? JSON.parse(JSON.stringify(cur)) : cur;
        }
      } catch(e){ _prev[k] = cur; }
    });
    try {
      var playCur = S.play ? JSON.stringify(S.play) : '';
      if (_prev.__play === undefined) _prev.__play = playCur;
      else if (_prev.__play !== playCur) { touch('play'); _prev.__play = playCur; }
    } catch(e){}
  }
  setInterval(watchScalars, 1500);

  var n = 0;
  (function boot(){
    n++;
    if (install()) return;
    if (n < 40) setTimeout(boot, 100);
  })();
  console.log('settings-field-meta-v528 active');
})();
