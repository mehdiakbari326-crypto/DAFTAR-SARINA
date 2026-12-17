/* local-wins-v534 — snapshot scalars BEFORE applyRemote so Local-Wins cannot be overwritten
   v534.1: re-persist after restore so values survive app restart (was only in-memory) */
(function(){
  if (window.__localWins534) return;
  window.__localWins534 = true;

  var FIELDS = ['goal','name','parentPin','tomanPerStar','theme','mascot','streak','lastActive'];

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

  function snapshot(){
    if (typeof S === 'undefined') return null;
    var out = { values: {}, meta: {}, play: null, playMeta: null };
    try {
      FIELDS.forEach(function(k){
        if (Object.prototype.hasOwnProperty.call(S, k)) out.values[k] = S[k];
      });
      out.meta = JSON.parse(JSON.stringify(S._fieldMeta || {}));
      if (S.play && typeof S.play === 'object') {
        try { out.play = JSON.parse(JSON.stringify(S.play)); } catch(e){ out.play = S.play; }
      }
      out.playMeta = (S._fieldMeta && S._fieldMeta.play) ? JSON.parse(JSON.stringify(S._fieldMeta.play)) : null;
    } catch(e){}
    return out;
  }

  function persistLocal(){
    if (typeof S === 'undefined') return;
    try { localStorage.setItem('daftar-sarina-v9', JSON.stringify(S)); } catch(e){}
    try { localStorage.setItem('daftar-sarina-backup-v9', JSON.stringify(S)); } catch(e){}
    try { if (typeof lsSave === 'function') lsSave(); } catch(e){}
  }

  function applyLocalWins(snap, remote){
    if (!snap || typeof S === 'undefined' || !remote) return false;
    var lm = snap.meta || {};
    var rm = remote._fieldMeta || {};
    var restored = false;
    FIELDS.forEach(function(k){
      if (!Object.prototype.hasOwnProperty.call(remote, k) && !rm[k] && !lm[k]) return;
      var side = pick(rm[k], lm[k]);
      if (side === 'local' && Object.prototype.hasOwnProperty.call(snap.values, k)) {
        if (S[k] !== snap.values[k]) restored = true;
        S[k] = snap.values[k];
        S._fieldMeta = S._fieldMeta || {};
        if (lm[k]) S._fieldMeta[k] = lm[k];
      } else if (side === 'remote' && Object.prototype.hasOwnProperty.call(remote, k)) {
        S[k] = remote[k];
        S._fieldMeta = S._fieldMeta || {};
        if (rm[k]) S._fieldMeta[k] = rm[k];
      }
    });
    if (remote.play && typeof remote.play === 'object') {
      var sideP = pick(rm.play, snap.playMeta || lm.play);
      if (sideP === 'local' && snap.play) {
        try {
          if (JSON.stringify(S.play) !== JSON.stringify(snap.play)) restored = true;
        } catch(e){ restored = true; }
        S.play = snap.play;
        S._fieldMeta = S._fieldMeta || {};
        if (snap.playMeta) S._fieldMeta.play = snap.playMeta;
      } else if (sideP === 'remote') {
        try { S.play = JSON.parse(JSON.stringify(remote.play)); } catch(e){ S.play = remote.play; }
        if (rm.play) { S._fieldMeta = S._fieldMeta || {}; S._fieldMeta.play = rm.play; }
      }
    }
    return restored;
  }

  function install(){
    try {
      var api = window.__stableCore94api;
      if (!api || typeof api.applyRemote !== 'function') return false;
      if (api.applyRemote.__lw534) return true;
      var orig = api.applyRemote;
      api.applyRemote = function(remote){
        var snap = snapshot();
        var ok = orig(remote);
        try {
          var restored = applyLocalWins(snap, remote);
          // core applyRemote already wrote remote values to localStorage;
          // if we restored any local-wins, re-persist the final in-memory S
          // so restart does not resurrect the overwritten remote values.
          if (restored) {
            persistLocal();
            // queue a push so cloud also receives the winning local scalars + _fieldMeta
            try {
              if (window.__sarinaSync && typeof window.__sarinaSync.push === 'function') {
                setTimeout(function(){ try { window.__sarinaSync.push(); } catch(e){} }, 1200);
              }
            } catch(e){}
          }
        } catch(e){}
        return ok;
      };
      api.applyRemote.__lw534 = true;
      window.__localWins534api = { snapshot: snapshot, applyLocalWins: applyLocalWins, pick: pick, persistLocal: persistLocal };
      return true;
    } catch(e){ return false; }
  }

  var n = 0;
  (function boot(){
    if (install()) return;
    if (++n < 60) setTimeout(boot, 100);
  })();
  setInterval(install, 3000);
  console.log('local-wins-v534 active (persist-after-restore)');
})();
