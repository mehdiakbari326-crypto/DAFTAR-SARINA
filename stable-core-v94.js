/* stable-core-v94 — PHASE A single pull owner + quiet UI
 * STEP1 (5.14.6): cloud pull updates memory only — NO full render()
 * STEP2 (5.14.7): softRefresh → smartRefresh partial UI
 * STEP3 (5.14.8): full render only when list structure changes
 * STEP4 (5.14.9): _updatedAt alone does not trigger softRefresh
 * STEP5 (5.14.10): single pull owner; foreign loops neutralized
 * STEP6 (5.14.17): deferred softRefresh when userUntil/isTyping blocks UI
 */
(function(){
  if(window.__stableCore94) return;
  window.__stableCore94=true;
  window.__PHASE_A_STABLE=true;
  window.__SARINA_V5_SYNC_OWNER=true;
  window.__SARINA_STABLE_PULL_OWNER=true;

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

  /** STEP4: content signature — _updatedAt alone must NOT count as change */
  function sigOf(d){
    try{
      return JSON.stringify(d.bonusByDay||{})+'|'+JSON.stringify(d.bonusMeta||{})+'|'
        +JSON.stringify(d.days||{})+'|'+JSON.stringify(d.tasks||[])+'|'+JSON.stringify(d.rewards||[])+'|'
        +JSON.stringify(d.posBehaviors||[])+'|'+JSON.stringify(d.negBehaviors||[])+'|'+JSON.stringify(d.healthItems||[])+'|'
        +JSON.stringify(d.parentTasks||[])+'|'+JSON.stringify(d._v5Tombstones||{})+'|'
        +(d.pendingChanges||[]).length+'|'+(d.claims||[]).length+'|'
        +String(d.tomanPerStar!=null?d.tomanPerStar:'')+'|'+String(d.weekGoal!=null?d.weekGoal:'')+'|'
        +String((d.theme||''))+'|'+String((d.mascot||''));
    }catch(e){ return String(Date.now()); }
  }

  var lastStructSig='';

  /* Deferred UI refresh: if interaction gate blocks, retry after gate opens */
  var pendingSoftTimer=null;
  function scheduleSoftRefresh(delay){
    try{
      if(pendingSoftTimer) clearTimeout(pendingSoftTimer);
      var wait=typeof delay==='number'?delay:400;
      if(Date.now()<userUntil) wait=Math.max(wait, userUntil-Date.now()+60);
      if(wait<120) wait=120;
      if(wait>2500) wait=2500;
      pendingSoftTimer=setTimeout(function(){
        pendingSoftTimer=null;
        softRefresh(true);
      }, wait);
    }catch(e){}
  }

  function softRefresh(fromPending){
    if(Date.now()<userUntil || isTyping()){
      scheduleSoftRefresh(fromPending?500:400);
      return false;
    }
    try{
      var st='';
      try{
        if(typeof window.structSigOf==='function') st=window.structSigOf(S);
        else if(window.__smartRefresh516api && window.__smartRefresh516api.structSig)
          st=window.__smartRefresh516api.structSig(S);
      }catch(e){}

      if(st && lastStructSig && st!==lastStructSig){
        lastStructSig=st;
        try{
          if(typeof render==='function'){
            window.__sarinaForceRender=true;
            render();
            return true;
          }
        }catch(e){}
      }
      if(st && !lastStructSig) lastStructSig=st;

      if(typeof window.smartRefresh==='function'){
        var ok=window.smartRefresh('cloud');
        if(ok) return true;
        /* partial UI missed some nodes — retry once shortly */
        if(!fromPending) scheduleSoftRefresh(700);
      }
      try{
        if(window.__sarinaQalak && typeof window.__sarinaQalak.paint==='function')
          window.__sarinaQalak.paint();
      }catch(e){}
      try{
        document.querySelectorAll('.sync-dot,#syncDot').forEach(function(d){
          d.classList.add('on'); d.classList.remove('off');
          try{ d.style.background='#3ddc97'; }catch(err){}
        });
      }catch(e){}
      return true;
    }catch(e){
      if(!fromPending) scheduleSoftRefresh(800);
      return false;
    }
  }

  function applyRemote(remote){
    if(!remote||typeof remote!=='object') return false;
    try{
      if(window.__tabletApplyCloud && typeof window.__tabletApplyCloud==='function'){
        return !!window.__tabletApplyCloud(remote);
      }
    }catch(e){}
    if(typeof S==='undefined') return false;
    try{
      /* Prefer merge engines when present — never blind overwrite when possible */
      if(window.SarinaV5Merge && typeof window.SarinaV5Merge.mergeDays==='function' && remote.days){
        S.days=window.SarinaV5Merge.mergeDays(remote.days||{}, S.days||{});
      }else if(remote.days){
        S.days=remote.days;
      }
      if(Array.isArray(remote.tasks)) S.tasks=remote.tasks;
      if(Array.isArray(remote.rewards)) S.rewards=remote.rewards;
      if(Array.isArray(remote.claims)) S.claims=remote.claims;
      if(remote.goal!=null) S.goal=remote.goal;
      if(Array.isArray(remote.parentTasks)) S.parentTasks=remote.parentTasks;
      if(remote.parentPin) S.parentPin=remote.parentPin;
      if(Array.isArray(remote.posBehaviors)) S.posBehaviors=remote.posBehaviors;
      if(Array.isArray(remote.negBehaviors)) S.negBehaviors=remote.negBehaviors;
      if(Array.isArray(remote.healthItems)) S.healthItems=remote.healthItems;
      if(Array.isArray(remote.pendingChanges)) S.pendingChanges=remote.pendingChanges;
      if(remote.play&&typeof remote.play==='object') S.play=remote.play;
      if(remote.bonusByDay) S.bonusByDay=remote.bonusByDay;
      if(remote.bonusMeta) S.bonusMeta=remote.bonusMeta;
      if(Array.isArray(remote.bonusLog)) S.bonusLog=remote.bonusLog;
      if(remote._v5Tombstones) S._v5Tombstones=remote._v5Tombstones;
      if(remote.tomanPerStar!=null) S.tomanPerStar=remote.tomanPerStar;
      if(remote.theme) S.theme=remote.theme;
      if(remote.mascot) S.mascot=remote.mascot;
      if(remote._updatedAt!=null) S._updatedAt=remote._updatedAt;
      try{ localStorage.setItem('daftar-sarina-v9', JSON.stringify(S)); }catch(e){}
      try{ if(typeof lsSave==='function') lsSave(); }catch(e){}
      return true;
    }catch(e){ return false; }
  }

  function pull(force){
    if(busy) return Promise.resolve({ok:false,busy:true});
    if(!force && Date.now()-lastPullAt<2000) return Promise.resolve({ok:false,throttled:true});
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
      if(!remote||(!remote.tasks&&!remote.days)) return {ok:false};
      var before=sigOf(S);
      applyRemote(remote);
      var after=sigOf(S);
      var changed=before!==after;
      if(changed) softRefresh();
      else {
        try{
          document.querySelectorAll('.sync-dot,#syncDot').forEach(function(d){
            d.classList.add('on'); d.classList.remove('off');
            try{ d.style.background='#3ddc97'; }catch(e){}
          });
        }catch(e){}
      }
      return {ok:true, changed:changed};
    }).catch(function(){
      busy=false;
      return {ok:false};
    });
  }

  function killForeign(){
    try{
      window.__SARINA_V5_SYNC_OWNER=true;
      window.__PHASE_A_STABLE=true;
      window.__SARINA_STABLE_PULL_OWNER=true;
    }catch(e){}
    ['__sarinaCorePullTimer','__sarinaUnifiedPullTimer','__sarinaFixPullTimer',
     '__sarinaPullTimer','__syncPullTimer','__cloudPullTimer'].forEach(function(k){
      try{ if(window[k]){ clearInterval(window[k]); clearTimeout(window[k]); window[k]=null; } }catch(e){}
    });
    try{ if(window.__sarinaEngine && window.__sarinaEngine.stop) window.__sarinaEngine.stop(); }catch(e){}
    try{
      if(window.__sarinaSync && !window.__sarinaSync.__owner517){
        var _pull = function(){ return pull(true); };
        window.__sarinaSync.pull = _pull;
        window.__sarinaSync.pullSilent = function(){ return pull(false); };
        window.__sarinaSync.sync = function(){ return pull(true); };
        window.__sarinaSync.__owner517 = true;
      }
    }catch(e){}
    try{
      if(window.__sarinaCoreSync && !window.__sarinaCoreSync.__owner517){
        window.__sarinaCoreSync.pull = function(){ return pull(true); };
        window.__sarinaCoreSync.__owner517 = true;
      }
    }catch(e){}
    try{
      if(window.__sarinaUnifiedSync && !window.__sarinaUnifiedSync.__owner517){
        window.__sarinaUnifiedSync.pull = function(){ return pull(true); };
        window.__sarinaUnifiedSync.__owner517 = true;
      }
    }catch(e){}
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

  window.__stableCore94api = {
    softRefresh: softRefresh,
    scheduleSoftRefresh: scheduleSoftRefresh,
    applyRemote: applyRemote,
    sigOf: sigOf
  };

  console.log('stable-core-v94: STEP1-5 + deferred softRefresh @'+PULL_MS+'ms');
})();
