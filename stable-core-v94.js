/* stable-core-v94
 * v5.32: cloud softRefresh uses smartRefresh (no full page rebuild)
 * v5.17.4: applyRemote merges tombstones and filters deleted catalog items
 */
(function(){
  if (window.__stableCore94) return;
  window.__stableCore94 = true;

  var busy=false;
  var userUntil=0;
  var pullTimer=null;

  function markUser(){ userUntil=Date.now()+1500; }

  function isTyping(){
    try{
      var a=document.activeElement;
      if(!a) return false;
      var tag=(a.tagName||'').toLowerCase();
      return tag==='input'||tag==='textarea'||a.isContentEditable;
    }catch(e){ return false; }
  }

  function softRefresh(){
    if(Date.now()<userUntil) return;
    if(isTyping()) return;
    try{
      // Root-cause fix: cloud data change must NOT rebuild whole page.
      // Prefer targeted widget refresh (tasks/scores/money). Full render only
      // if smartRefresh is unavailable or explicitly fails open on empty UI.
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

    // Merge tombstones: never drop a local delete that is newer/absent on remote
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
    busy=true;
    try{
      if(window.__sarinaCoreSync && typeof window.__sarinaCoreSync.pull==='function'){
        return window.__sarinaCoreSync.pull(force).then(function(res){
          busy=false;
          return res;
        }).catch(function(err){
          busy=false;
          return {ok:false,error:err};
        });
      }
    }catch(e){ busy=false; }
    busy=false;
    return Promise.resolve({ok:false,reason:'no-sync'});
  }

  // expose
  window.__stableCore94api = {
    applyRemote: applyRemote,
    softRefresh: softRefresh,
    pull: pull,
    markUser: markUser
  };

  // periodic soft pull hooks if present
  try{
    if(window.__sarinaCoreSync){
      var prev = window.__sarinaCoreSync.onRemote;
      window.__sarinaCoreSync.onRemote = function(remote){
        try{ applyRemote(remote); }catch(e){}
        try{ softRefresh(); }catch(e){}
        if(typeof prev==='function') try{ prev(remote); }catch(e){}
      };
    }
  }catch(e){}

  console.log('stable-core-v94 ready (tombstone-aware applyRemote)');
})();
