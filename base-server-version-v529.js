/* base-server-version-v529 — inject _baseServerVersion on PUT (single request) */
(function(){
  if (window.__baseServer529) return;
  window.__baseServer529 = true;
  var lastRemoteVer = 0;
  var lastRemoteAt = 0;

  function noteRemote(r){
    try{
      if (r && typeof r === 'object') {
        if (r._serverVersion != null) lastRemoteVer = Number(r._serverVersion) || 0;
        if (r._updatedAt != null) lastRemoteAt = Number(r._updatedAt) || 0;
      }
    }catch(e){}
  }

  var _fetch = window.fetch.bind(window);
  window.fetch = function(input, init){
    init = init || {};
    var method = String(init.method || 'GET').toUpperCase();
    var url = (typeof input === 'string') ? input : ((input && input.url) || '');

    // Prepare body BEFORE any network call — never double-send
    if (method === 'PUT' && /family\/sarina/.test(url) && init.body && typeof init.body === 'string') {
      try {
        var body = JSON.parse(init.body);
        if (body && typeof body === 'object') {
          if (body._baseServerVersion == null) body._baseServerVersion = lastRemoteVer;
          if (body._baseUpdatedAt == null && lastRemoteAt) body._baseUpdatedAt = lastRemoteAt;
          init = Object.assign({}, init, { body: JSON.stringify(body) });
        }
      } catch(e){}
    }

    var p = _fetch(input, init);

    if (method === 'GET' && /family\/sarina/.test(url)) {
      return p.then(function(res){
        try {
          var c = res.clone();
          c.json().then(noteRemote).catch(function(){});
        } catch(e){}
        return res;
      });
    }
    // Learn version from successful PUT response too
    if (method === 'PUT' && /family\/sarina/.test(url)) {
      return p.then(function(res){
        try {
          var c = res.clone();
          c.json().then(noteRemote).catch(function(){});
        } catch(e){}
        return res;
      });
    }
    return p;
  };

  console.log('base-server-version-v529: single-PUT inject _baseServerVersion');
})();
