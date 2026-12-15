/* tombstone-merge-v519 — keep taskTombstones/noteTombstones through mergeDays */
(function(){
  if (window.__tombstoneMerge519) return;
  window.__tombstoneMerge519 = true;

  function mergeTomb(aArr, bArr){
    var map = {}, arr = (aArr || []).concat(bArr || []);
    arr.forEach(function(x){
      if (!x) return;
      var id = x.id != null ? String(x.id) : (x._key || JSON.stringify(x));
      var prev = map[id];
      if (!prev) { map[id] = x; return; }
      var ta = Number(prev.updatedAt || 0) || 0;
      var tb = Number(x.updatedAt || 0) || 0;
      if (tb >= ta) map[id] = x;
    });
    return Object.keys(map).map(function(k){ return map[k]; });
  }

  function wrapMergeDays(obj, name){
    try{
      if (!obj || typeof obj[name] !== 'function' || obj[name].__tm519) return;
      var orig = obj[name];
      obj[name] = function(a, b){
        var out = orig.apply(this, arguments);
        try{
          var keys = {};
          Object.keys(a || {}).forEach(function(k){ keys[k] = 1; });
          Object.keys(b || {}).forEach(function(k){ keys[k] = 1; });
          Object.keys(keys).forEach(function(k){
            var da = (a && a[k]) || {}, db = (b && b[k]) || {};
            if (!out[k]) out[k] = {};
            var tt = mergeTomb(da.taskTombstones, db.taskTombstones);
            var nt = mergeTomb(da.noteTombstones, db.noteTombstones);
            if (tt.length) out[k].taskTombstones = tt;
            if (nt.length) out[k].noteTombstones = nt;
          });
        }catch(e){}
        return out;
      };
      obj[name].__tm519 = true;
    }catch(e){}
  }

  function install(){
    try{ wrapMergeDays(window.__sarinaCoreSync, 'mergeDays'); }catch(e){}
    try{
      if (window.__sarinaSync && typeof window.__sarinaSync.mergeDays === 'function')
        wrapMergeDays(window.__sarinaSync, 'mergeDays');
    }catch(e){}
  }

  var n = 0;
  (function boot(){
    n++;
    install();
    if (n < 40) setTimeout(boot, 150);
  })();
  console.log('tombstone-merge-v519 active');
})();
