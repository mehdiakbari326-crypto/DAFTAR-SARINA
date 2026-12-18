/* local-wins-v534 — snapshot scalars BEFORE applyRemote so Local-Wins cannot be overwritten
   v534.1: re-persist after restore so values survive app restart
   v534.2: persist final S+_fieldMeta; loadFromStorage; mark sync dirty
   v534.3: metadata-only change detection — restore when meta wins even if value equal */
(function(){
  if (window.__localWins534) return;
  window.__localWins534 = true;

  var FIELDS = ['goal','name','parentPin','tomanPerStar','theme','mascot','streak','lastActive'];
  var STORE_KEY = 'daftar-sarina-v9';
  var BACKUP_KEY = 'daftar-sarina-backup-v9';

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

  function metaEqual(a, b){
    if (!a && !b) return true;
    if (!a || !b) return false;
    var aAt = Number(a.at) || 0;
    var bAt = Number(b.at) || 0;
    if (aAt !== bAt) return false;
    return String(a.eventId || '') === String(b.eventId || '');
  }

  function valuesEqual(a, b){
    if (a === b) return true;
    if (a == null || b == null) return a == b;
    if (typeof a === 'object' || typeof b === 'object') {
      try { return JSON.stringify(a) === JSON.stringify(b); } catch(e){ return false; }
    }
    return String(a) === String(b);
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
    if (typeof S === 'undefined') return false;
    var ok = false;
    try {
      var payload = JSON.stringify(S);
      localStorage.setItem(STORE_KEY, payload);
      localStorage.setItem(BACKUP_KEY, payload);
      ok = true;
    } catch(e){}
    try { if (typeof lsSave === 'function') lsSave(); } catch(e){}
    return ok;
  }

  function loadFromStorage(){
    try {
      var raw = localStorage.getItem(STORE_KEY) || localStorage.getItem(BACKUP_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch(e){ return null; }
  }

  function markSyncDirty(){
    try {
      if (window.__sarinaSync && typeof window.__sarinaSync.push === 'function') {
        setTimeout(function(){ try { window.__sarinaSync.push(); } catch(e){} }, 1200);
      } else if (window.__sarinaCoreSync && typeof window.__sarinaCoreSync.push === 'function') {
        setTimeout(function(){ try { window.__sarinaCoreSync.push(); } catch(e){} }, 1200);
      }
    } catch(e){}
  }

  function applyLocalWins(snap, remote){
    if (!snap || typeof S === 'undefined' || !remote) return false;
    var lm = snap.meta || {};
    var rm = remote._fieldMeta || {};
    var restored = false;
    S._fieldMeta = S._fieldMeta || {};

    FIELDS.forEach(function(k){
      if (!Object.prototype.hasOwnProperty.call(remote, k) && !rm[k] && !lm[k]) return;
      var side = pick(rm[k], lm[k]);
      if (side === 'local' && Object.prototype.hasOwnProperty.call(snap.values, k)) {
        if (!valuesEqual(S[k], snap.values[k])) restored = true;
        if (lm[k] && !metaEqual(S._fieldMeta[k], lm[k])) restored = true;
        S[k] = snap.values[k];
        if (lm[k]) S._fieldMeta[k] = lm[k];
      } else if (side === 'remote' && Object.prototype.hasOwnProperty.call(remote, k)) {
        S[k] = remote[k];
        if (rm[k]) S._fieldMeta[k] = rm[k];
      }
    });

    if (remote.play && typeof remote.play === 'object') {
      var sideP = pick(rm.play, snap.playMeta || lm.play);
      if (sideP === 'local' && snap.play) {
        try {
          if (!valuesEqual(S.play, snap.play)) restored = true;
        } catch(e){ restored = true; }
        if (snap.playMeta && !metaEqual(S._fieldMeta.play, snap.playMeta)) restored = true;
        S.play = snap.play;
        if (snap.playMeta) S._fieldMeta.play = snap.playMeta;
      } else if (sideP === 'remote') {
        try { S.play = JSON.parse(JSON.stringify(remote.play)); } catch(e){ S.play = remote.play; }
        if (rm.play) S._fieldMeta.play = rm.play;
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
          if (restored) {
            persistLocal();
            markSyncDirty();
          }
        } catch(e){}
        return ok;
      };
      api.applyRemote.__lw534 = true;
      window.__localWins534api = {
        snapshot: snapshot,
        applyLocalWins: applyLocalWins,
        pick: pick,
        metaEqual: metaEqual,
        valuesEqual: valuesEqual,
        persistLocal: persistLocal,
        loadFromStorage: loadFromStorage,
        FIELDS: FIELDS.slice(),
        STORE_KEY: STORE_KEY
      };
      return true;
    } catch(e){ return false; }
  }

  var n = 0;
  (function boot(){
    if (install()) return;
    if (++n < 60) setTimeout(boot, 100);
  })();
  setInterval(install, 3000);
  console.log('local-wins-v534 active (meta-detect+persist)');
})();
