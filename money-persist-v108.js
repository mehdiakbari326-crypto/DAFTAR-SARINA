/* money-persist-v108
 * Persist tomanPerStar (قلک) to:
 *  1) dedicated localStorage key (survives profile reshape)
 *  2) S.tomanPerStar + saveProfile
 *  3) cloud PUT body / cloud GET apply
 */
(function(){
  if (window.__moneyPersist108) return;
  window.__moneyPersist108 = true;

  var LS_KEY = 'daftar-toman-per-star-v1';

  function readLocal(){
    try{
      var n = Math.floor(Number(localStorage.getItem(LS_KEY)));
      return isFinite(n) && n > 0 ? n : 0;
    }catch(e){ return 0; }
  }

  function writeLocal(v){
    v = Math.max(0, Math.floor(Number(v) || 0));
    try{ localStorage.setItem(LS_KEY, String(v)); }catch(e){}
    return v;
  }

  function applyToS(v){
    try{
      if (typeof S === 'undefined' || !S) return;
      S.tomanPerStar = v;
      S.updatedAt = Date.now();
    }catch(e){}
  }

  function persist(v, save){
    v = writeLocal(v);
    applyToS(v);
    if (save !== false) {
      try{
        if (typeof saveProfile === 'function') saveProfile();
        else if (typeof lsSave === 'function') lsSave();
        else localStorage.setItem('daftar-sarina-v9', JSON.stringify(S));
      }catch(e){}
    }
    return v;
  }

  function hydrate(){
    try{
      if (typeof S === 'undefined' || !S) return;
      var ls = readLocal();
      var cur = Number(S.tomanPerStar);
      if (isFinite(cur) && cur > 0) {
        if (ls !== cur) writeLocal(cur);
      } else if (ls > 0) {
        S.tomanPerStar = ls;
      }
    }catch(e){}
  }

  function familyUrl(url){
    try{
      url = String(url || '');
      return url.indexOf('/family/sarina') >= 0 || (url.indexOf('workers.dev') >= 0 && url.indexOf('family') >= 0);
    }catch(e){ return false; }
  }

  var originalFetch = window.fetch.bind(window);
  window.fetch = function(input, init){
    var url = '';
    try{ url = typeof input === 'string' ? input : (input && input.url) || ''; }catch(e){}
    init = init || {};
    var method = 'GET';
    try{ method = String(init.method || (input && input.method) || 'GET').toUpperCase(); }catch(e){}

    if (familyUrl(url) && method === 'PUT') {
      try{
        var body = init.body;
        if (typeof body === 'string' && body) {
          var data = JSON.parse(body);
          if (data && typeof data === 'object') {
            hydrate();
            var rate = 0;
            try{ rate = Number(S && S.tomanPerStar) || readLocal(); }catch(e){ rate = readLocal(); }
            data.tomanPerStar = rate > 0 ? rate : (data.tomanPerStar || 0);
            init = Object.assign({}, init, { body: JSON.stringify(data) });
          }
        }
      }catch(e){}
    }

    return originalFetch(input, init).then(function(res){
      if (!familyUrl(url) || method !== 'GET') return res;
      try{
        var clone = res.clone();
        clone.json().then(function(data){
          if (!data || typeof data !== 'object') return;
          if (data.tomanPerStar != null && Number(data.tomanPerStar) > 0) {
            persist(data.tomanPerStar, true);
          } else {
            hydrate();
          }
        }).catch(function(){});
      }catch(e){}
      return res;
    });
  };

  document.addEventListener('click', function(e){
    var t = e.target && e.target.closest && e.target.closest('[data-act="save-toman-rate"]');
    if (!t) return;
    setTimeout(function(){
      try{
        var inp = document.getElementById('tomanPerStarIn');
        var v = inp ? inp.value : (S && S.tomanPerStar);
        persist(v, true);
        try{
          if (window.__sarinaSync && typeof window.__sarinaSync.push === 'function') window.__sarinaSync.push();
        }catch(err){}
      }catch(err){}
    }, 30);
  }, true);

  function patchSave(){
    try{
      if (typeof lsSave === 'function' && !lsSave.__money108) {
        var _ls = lsSave;
        lsSave = function(){
          hydrate();
          return _ls.apply(this, arguments);
        };
        lsSave.__money108 = true;
      }
    }catch(e){}
    try{
      if (typeof saveProfile === 'function' && !saveProfile.__money108) {
        var _sp = saveProfile;
        saveProfile = function(){
          hydrate();
          return _sp.apply(this, arguments);
        };
        saveProfile.__money108 = true;
      }
    }catch(e){}
  }

  window.__sarinaMoney = {
    get: function(){ hydrate(); try{ return Number(S.tomanPerStar)||readLocal(); }catch(e){ return readLocal(); } },
    set: function(v){ return persist(v, true); },
    hydrate: hydrate
  };

  var n = 0;
  (function boot(){
    n++;
    hydrate();
    patchSave();
    if (n < 40) setTimeout(boot, 100);
  })();

  setInterval(function(){
    try{
      if (typeof S === 'undefined' || !S) return;
      var ls = readLocal();
      var cur = Number(S.tomanPerStar) || 0;
      if (ls > 0 && cur !== ls) {
        if (cur === 0) S.tomanPerStar = ls;
        else writeLocal(cur);
      }
    }catch(e){}
  }, 3000);

  console.log('money-persist-v108 active');
})();
