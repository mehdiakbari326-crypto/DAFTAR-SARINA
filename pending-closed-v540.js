/* pending-closed-v540.1: closed-ledger + localStorage persist across restart */
(function(){
  if(window.__pendingClosed540) return;
  window.__pendingClosed540 = true;

  function logicalKey(p){
    if(!p) return '';
    var pl=p.payload||{};
    var k=pl.k||'';
    if(p.type==='mark') return 'mark|'+k+'|'+(pl.id||'');
    if(p.type==='mark-beh') return 'mark-beh|'+k+'|'+(pl.kind||'')+'|'+(pl.title||'');
    if(p.type==='weight') return 'weight|'+k;
    if(p.type==='health-log' || p.type==='log-health') return 'health|'+(pl.id||pl.title||'')+'|'+k;
    if(p.type==='note') return 'note|'+k+'|'+(pl.noteId||pl.t||'');
    return (p.type||'')+'|'+(p.id||'');
  }

  function ensureClosed(){
    try{
      if(typeof S==='undefined') return {};
      S._pendingClosed = S._pendingClosed || {};
      return S._pendingClosed;
    }catch(e){ return {}; }
  }

  var CLOSED_LS_KEY='daftar-pending-closed-v9';
  function persistClosed(){
    try{
      var c=ensureClosed();
      localStorage.setItem(CLOSED_LS_KEY, JSON.stringify(c));
    }catch(e){}
  }
  function restoreClosed(){
    try{
      var raw=localStorage.getItem(CLOSED_LS_KEY);
      if(!raw) return;
      var data=JSON.parse(raw);
      if(data && typeof data==='object') mergeClosed(data);
    }catch(e){}
  }

  function markClosed(p, status){
    if(!p) return;
    var lk = logicalKey(p) || ('id|'+(p.id||''));
    var closed = ensureClosed();
    var ts = Date.now();
    var prev = closed[lk];
    if(prev && (Number(prev.ts)||0) > ts) return;
    closed[lk] = {
      status: status || p.status || 'approved',
      ts: ts,
      id: p.id || '',
      eventId: 'closed-'+ts.toString(36)+'-'+Math.random().toString(36).slice(2,7)
    };
    try{ persistClosed(); }catch(e){}
  }

  function isClosed(p){
    try{
      var lk = logicalKey(p);
      if(!lk) return false;
      var c = ensureClosed()[lk];
      if(!c) return false;
      var st = c.status || '';
      if(st!=='approved' && st!=='rejected') return false;
      return (Date.now() - (Number(c.ts)||0)) < 14*24*3600*1000;
    }catch(e){ return false; }
  }

  function mergeClosed(remote){
    try{
      if(!remote || typeof remote!=='object') return;
      var local = ensureClosed();
      Object.keys(remote).forEach(function(k){
        var r = remote[k];
        if(!r) return;
        var l = local[k];
        if(!l || (Number(r.ts)||0) >= (Number(l.ts)||0)){
          local[k] = { status:r.status, ts:Number(r.ts)||0, id:r.id||'', eventId:r.eventId||'' };
        }
      });
      try{ persistClosed(); }catch(e){}
    }catch(e){}
  }

  function filterClosed(list){
    list = Array.isArray(list) ? list.slice() : [];
    list.forEach(function(p){
      if(p && (p.status==='approved' || p.status==='rejected')) markClosed(p, p.status);
    });
    return list.filter(function(p){
      if(!p) return false;
      if(p.status==='approved' || p.status==='rejected') return !!p.tombstone;
      return !isClosed(p);
    });
  }

  function wrapNormalize(){
    try{
      if(typeof window.__pendingStableNormalize==='function' && !window.__pendingStableNormalize.__c540){
        var orig = window.__pendingStableNormalize;
        window.__pendingStableNormalize = function(list){
          return filterClosed(orig(list));
        };
        window.__pendingStableNormalize.__c540 = true;
      }
    }catch(e){}
  }

  function wrapApproveReject(){
    try{
      function wrap(name, status){
        var fn = window[name];
        if(typeof fn!=='function' || fn.__c540) return;
        window[name] = function(id){
          try{
            var item = ((typeof S!=='undefined' && S.pendingChanges)||[]).find(function(p){ return p && p.id===id; });
            if(item) markClosed(item, status);
          }catch(e){}
          var r = fn.apply(this, arguments);
          try{
            if(typeof S!=='undefined'){
              S.pendingChanges = filterClosed(S.pendingChanges||[]);
              if(typeof window.__pendingStableNormalize==='function')
                S.pendingChanges = window.__pendingStableNormalize(S.pendingChanges);
            }
          }catch(e){}
          return r;
        };
        window[name].__c540 = true;
      }
      wrap('approvePending', 'approved');
      wrap('rejectPending', 'rejected');
    }catch(e){}
  }

  function wrapApplyRemote(){
    try{
      var api = window.__stableCore94api;
      if(!api || typeof api.applyRemote!=='function' || api.applyRemote.__c540) return;
      var orig = api.applyRemote;
      api.applyRemote = function(remote){
        try{ if(remote && remote._pendingClosed) mergeClosed(remote._pendingClosed); }catch(e){}
        var ok = orig.apply(this, arguments);
        try{
          if(remote && remote._pendingClosed) mergeClosed(remote._pendingClosed);
          if(typeof S!=='undefined'){
            S.pendingChanges = filterClosed(S.pendingChanges||[]);
            if(typeof window.__pendingStableNormalize==='function')
              S.pendingChanges = window.__pendingStableNormalize(S.pendingChanges);
          }
        }catch(e){}
        return ok;
      };
      api.applyRemote.__c540 = true;
    }catch(e){}
  }

  function wrapSharedPayload(){
    try{
      var sp = null;
      try{ if(typeof sharedPayload==='function') sp = sharedPayload; }catch(e){}
      if(typeof sp==='function' && !sp.__c540){
        var orig = sp;
        var wrapped = function(){
          var p = orig.apply(this, arguments) || {};
          try{ p._pendingClosed = JSON.parse(JSON.stringify((typeof S!=='undefined' && S._pendingClosed)||{})); }catch(e){}
          return p;
        };
        wrapped.__c540 = true;
        try{ sharedPayload = wrapped; }catch(e){}
        try{ window.sharedPayload = wrapped; }catch(e){}
      }
    }catch(e){}
  }

  function install(){
    try{ restoreClosed(); }catch(e){}
    wrapNormalize();
    wrapApproveReject();
    wrapApplyRemote();
    wrapSharedPayload();
    try{
      if(typeof S!=='undefined' && Array.isArray(S.pendingChanges))
        S.pendingChanges = filterClosed(S.pendingChanges);
    }catch(e){}
  }

  var n=0;
  (function boot(){ install(); if(++n<50) setTimeout(boot, 120); })();
  setInterval(install, 3000);
  window.__pendingClosed540api = { logicalKey:logicalKey, markClosed:markClosed, isClosed:isClosed, filterClosed:filterClosed, mergeClosed:mergeClosed, persistClosed:persistClosed, restoreClosed:restoreClosed };
  console.log('pending-closed-v540 active');
})();
