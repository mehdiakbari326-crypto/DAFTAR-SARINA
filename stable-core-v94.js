/* stable-core-v94
 * v5.32: cloud softRefresh uses smartRefresh (no full page rebuild)
 * v5.17.4: applyRemote merges tombstones; never revive deleted catalog items
 */
(function(){
  if(window.__stableCore94) return;
  window.__stableCore94=true;

  var PULL_MS=12000;
  var busy=false;
  var userUntil=0;
  var lastSig='';

  function markUser(){ userUntil=Date.now()+1500; }
  function isTyping(){
    try{
      var a=document.activeElement;
      if(!a) return false;
      var tag=(a.tagName||'').toLowerCase();
      return tag==='input'||tag==='textarea'||!!a.isContentEditable;
    }catch(e){ return false; }
  }

  function cloudUrl(){
    try{
      if(window.__cloudUrl) return window.__cloudUrl;
      if(window.CLOUD_URL) return window.CLOUD_URL;
      if(window.cloudConfig && window.cloudConfig.url) return window.cloudConfig.url;
    }catch(e){}
    return '';
  }

  function sigOf(remote){
    try{
      return JSON.stringify({
        t:(remote.tasks||[]).length,
        r:(remote.rewards||[]).length,
        h:(remote.healthItems||[]).length,
        p:(remote.posBehaviors||[]).length,
        n:(remote.negBehaviors||[]).length,
        u:remote.updatedAt||remote._updatedAt||0,
        g:remote.goal,
        m:remote.tomanPerStar
      });
    }catch(e){ return String(Date.now()); }
  }

  function softRefresh(){
    if(Date.now()<userUntil) return;
    if(isTyping()) return;
    try{
      if(typeof window.smartRefresh==='function'){
        var handled=window.smartRefresh({source:'cloud'});
        if(handled) return;
      }
    }catch(e){}
    try{
      if(typeof render==='function') render();
    }catch(e2){}
  }

  function applyRemote(remote){
    if(window.__tabletApplyCloud) return window.__tabletApplyCloud(remote);
    if(typeof S==='undefined'||!remote) return false;

    function mergeTombs(localT, remoteT){
      var out = {};
      localT = localT || {}; remoteT = remoteT || {};
      Object.keys(remoteT).forEach(function(col){
        out[col] = Object.assign({}, remoteT[col] || {});
      });
      Object.keys(localT).forEach(function(col){
        out[col] = out[col] || {};
        var L = localT[col] || {}, R = out[col];
        Object.keys(L).forEach(function(k){
          var lv = L[k], rv = R[k];
          if (!rv) { R[k] = lv; return; }
          var lt = Number(lv && (lv.at || lv.updatedAt)) || 0;
          var rt = Number(rv && (rv.at || rv.updatedAt)) || 0;
          var lDel = !!(lv && lv._deleted);
          var rDel = !!(rv && rv._deleted);
          if (lDel && !rDel) R[k] = lv;
          else if (!lDel && rDel) R[k] = rv;
          else R[k] = lt >= rt ? lv : rv;
        });
      });
      return out;
    }
    function titleKey(x){
      if (x == null) return '';
      if (typeof x === 'string') return String(x).trim().toLowerCase();
      return String(x.title || x.t || x.name || x.label || x.text || '').trim().toLowerCase();
    }
    function isDead(tombs, col, item){
      var dead = (tombs && tombs[col]) || {};
      var key = titleKey(item);
      var id = (item && typeof item === 'object' && item.id != null) ? String(item.id) : '';
      var t = (key && dead[key]) || (id && dead[id]) || (typeof item === 'string' && dead['@json:' + JSON.stringify(item)]);
      if (!t) return false;
      if (t._deleted === false) return false;
      return !!(t._deleted || t.at || t.updatedAt);
    }
    function filterArr(arr, tombs, col){
      return (Array.isArray(arr) ? arr : []).filter(function(x){ return x != null && !isDead(tombs, col, x); });
    }

    var tombs = mergeTombs(S._v5Tombstones, remote._v5Tombstones);
    S._v5Tombstones = tombs;

    if(remote.days) S.days=remote.days;
    if(Array.isArray(remote.tasks)) S.tasks=filterArr(remote.tasks, tombs, 'tasks');
    if(remote.bonusByDay) S.bonusByDay=remote.bonusByDay;
    if(remote.bonusMeta) S.bonusMeta=remote.bonusMeta;
    if(Array.isArray(remote.rewards)) S.rewards=filterArr(remote.rewards, tombs, 'rewards');
    if(Array.isArray(remote.claims)) S.claims=filterArr(remote.claims, tombs, 'claims');
    if(Array.isArray(remote.posBehaviors)) S.posBehaviors=filterArr(remote.posBehaviors, tombs, 'posBehaviors');
    if(Array.isArray(remote.negBehaviors)) S.negBehaviors=filterArr(remote.negBehaviors, tombs, 'negBehaviors');
    if(Array.isArray(remote.healthItems)) S.healthItems=filterArr(remote.healthItems, tombs, 'healthItems');
    if(Array.isArray(remote.parentTasks)) S.parentTasks=filterArr(remote.parentTasks, tombs, 'parentTasks');
    if(remote.goal!=null) S.goal=remote.goal;
    if(remote.tomanPerStar!=null) S.tomanPerStar=remote.tomanPerStar;
    try{ if(typeof lsSave==='function') lsSave(); }catch(e){}
    return true;
  }

  function pull(force){
    if(busy && !force) return Promise.resolve({ok:false,reason:'busy'});
    if(typeof S==='undefined') return Promise.resolve({ok:false,reason:'no-S'});
    var url=cloudUrl();
    if(!url) return Promise.resolve({ok:false,reason:'no-url'});
    busy=true;
    var headers={};
    try{
      if(window.__cloudHeaders) headers=window.__cloudHeaders;
      else if(window.cloudConfig && window.cloudConfig.headers) headers=window.cloudConfig.headers;
    }catch(e){}
    return fetch(url,{method:'GET',headers:headers,cache:'no-store'}).then(function(r){
      if(!r.ok) throw new Error('http '+r.status);
      return r.json();
    }).then(function(remote){
      busy=false;
      if(!remote||typeof remote!=='object') return {ok:false};
      var s=sigOf(remote);
      var changed=(s!==lastSig);
      if(changed){
        lastSig=s;
        applyRemote(remote);
        softRefresh();
      }
      try{
        document.querySelectorAll('.sync-dot,#syncDot').forEach(function(d){
          d.classList.add('on'); d.classList.remove('off');
          try{ d.style.background='#3ddc97'; }catch(e){}
        });
      }catch(e){}
      return {ok:true, changed:changed};
    }).catch(function(){
      busy=false;
      return {ok:false};
    });
  }

  function killForeign(){
    ['__sarinaCorePullTimer','__sarinaUnifiedPullTimer','__sarinaFixPullTimer'].forEach(function(k){
      try{ if(window[k]){ clearInterval(window[k]); window[k]=null; } }catch(e){}
    });
    try{ if(window.__sarinaEngine && window.__sarinaEngine.stop) window.__sarinaEngine.stop(); }catch(e){}
  }

  killForeign();
  setInterval(killForeign, 20000);
  setInterval(function(){ pull(false); }, PULL_MS);

  try{
    document.addEventListener('visibilitychange', function(){
      if(document.visibilityState==='visible') setTimeout(function(){ pull(true); }, 400);
    });
    window.addEventListener('online', function(){ setTimeout(function(){ pull(true); }, 500); });
  }catch(e){}

  setTimeout(function(){ pull(true); }, 800);
  setTimeout(function(){ pull(true); }, 3000);

  window.__stablePull = pull;
  window.__stableCore94api = { applyRemote: applyRemote, softRefresh: softRefresh, pull: pull, markUser: markUser };
  window.__sarinaEngine = {
    pull: function(){ return pull(true); },
    stop: function(){},
    start: function(){}
  };

  console.log('stable-core-v94: tombstone-aware applyRemote @'+PULL_MS+'ms');
})();
