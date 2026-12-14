/* stable-core-v94 — PHASE A single pull owner + quiet UI
 * v5.32: cloud softRefresh uses smartRefresh (no full page rebuild)
 */
(function(){
  if(window.__stableCore94) return;
  window.__stableCore94=true;
  window.__PHASE_A_STABLE=true;

  var PULL_MS=15000;
  var busy=false;
  var lastSig='';
  var lastPullAt=0;
  var userUntil=0;
  var CLOUD='https://sarina-daftar-v9.mehdiakbari326.workers.dev/family/sarina';

  function markUser(){ userUntil=Date.now()+1200; }
  try{
    document.addEventListener('click', markUser, true);
    document.addEventListener('touchstart', markUser, true);
    document.addEventListener('keydown', markUser, true);
    document.addEventListener('scroll', function(){ userUntil=Date.now()+800; }, true);
  }catch(e){}

  function isTyping(){
    try{
      var ae=document.activeElement;
      if(!ae) return false;
      var t=ae.tagName;
      if(t==='INPUT'||t==='TEXTAREA'||t==='SELECT') return true;
      if(ae.isContentEditable) return true;
    }catch(e){}
    return false;
  }

  function cloudUrl(){
    try{
      var s=localStorage.getItem('daftar-cloud-api');
      if(s && s.indexOf('https://')===0) return s.replace(/\/+$/,'')+'/family/sarina';
    }catch(e){}
    return CLOUD;
  }

  function sigOf(d){
    try{
      return String(d._updatedAt||0)+'|'+JSON.stringify(d.bonusByDay||{})+'|'+JSON.stringify(d.bonusMeta||{})+'|'
        +JSON.stringify(d.days||{})+'|'+JSON.stringify(d.tasks||[])+'|'+JSON.stringify(d.rewards||[])+'|'
        +JSON.stringify(d.posBehaviors||[])+'|'+JSON.stringify(d.negBehaviors||[])+'|'+JSON.stringify(d.healthItems||[])+'|'
        +JSON.stringify(d.parentTasks||[])+'|'+JSON.stringify(d._v5Tombstones||{})+'|'
        +(d.pendingChanges||[]).length+'|'+(d.claims||[]).length;
    }catch(e){ return String(Date.now()); }
  }

  function softRefresh(){
    if(Date.now()<userUntil) return;
    if(isTyping()) return;
    try{
      // Root-cause fix: cloud data change must NOT rebuild whole page.
      // Prefer targeted widget refresh (tasks/scores/money). Full render only
      // if smartRefresh is unavailable or explicitly fails open on empty UI.
      if(typeof window.smartRefresh==='function'){
        var handled=window.smartRefresh('cloud');
        if(handled) return;
      }
      // Fallback: coalesced render, never force flag (avoids fighting gates)
      if(typeof scheduleRender==='function'){ scheduleRender('cloud-fallback'); return; }
      if(typeof render==='function') render();
    }catch(e){}
  }

  function applyRemote(remote){
    if(window.__tabletApplyCloud) return window.__tabletApplyCloud(remote);
    if(typeof S==='undefined'||!remote) return false;
    if(remote.days) S.days=remote.days;
    if(Array.isArray(remote.tasks)) S.tasks=remote.tasks;
    if(remote.bonusByDay) S.bonusByDay=remote.bonusByDay;
    if(remote.bonusMeta) S.bonusMeta=remote.bonusMeta;
    if(Array.isArray(remote.rewards)) S.rewards=remote.rewards;
    if(Array.isArray(remote.claims)) S.claims=remote.claims;
    if(Array.isArray(remote.posBehaviors)) S.posBehaviors=remote.posBehaviors;
    if(Array.isArray(remote.negBehaviors)) S.negBehaviors=remote.negBehaviors;
    if(Array.isArray(remote.healthItems)) S.healthItems=remote.healthItems;
    if(Array.isArray(remote.parentTasks)) S.parentTasks=remote.parentTasks;
    if(remote._v5Tombstones) S._v5Tombstones=remote._v5Tombstones;
    if(remote.goal!=null) S.goal=remote.goal;
    if(remote.tomanPerStar!=null) S.tomanPerStar=remote.tomanPerStar;
    try{ if(typeof lsSave==='function') lsSave(); }catch(e){}
    return true;
  }

  function pull(force){
    if(busy && !force) return Promise.resolve({ok:false,reason:'busy'});
    if(typeof S==='undefined') return Promise.resolve({ok:false,reason:'noS'});
    busy=true;
    lastPullAt=Date.now();
    var url=cloudUrl();
    return fetch(url+(url.indexOf('?')>=0?'&':'?')+'t='+Date.now(),{
      method:'GET', headers:{'Accept':'application/json'}, cache:'no-store'
    }).then(function(res){
      if(!res.ok) throw new Error('GET '+res.status);
      return res.json();
    }).then(function(remote){
      busy=false;
      if(!remote) return {ok:false};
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
  window.__sarinaEngine = {
    pull: function(){ return pull(true); },
    stop: function(){},
    start: function(){}
  };

  console.log('stable-core-v94: smartRefresh soft path @'+PULL_MS+'ms');
})();
