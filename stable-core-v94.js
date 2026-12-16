/* stable-core-v94 — PHASE A single pull owner + quiet UI
 * STEP8 (5.14.19): no tablet divert; bonus LWW
 * STEP9 (5.14.21): sigOf streak/reset; play merge; empty theme/mascot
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

  function sigOf(d){
    try{
      return JSON.stringify(d.bonusByDay||{})+'|'+JSON.stringify(d.bonusMeta||{})+'|'
        +JSON.stringify(d.days||{})+'|'+JSON.stringify(d.tasks||[])+'|'+JSON.stringify(d.rewards||[])+'|'
        +JSON.stringify(d.posBehaviors||[])+'|'+JSON.stringify(d.negBehaviors||[])+'|'+JSON.stringify(d.healthItems||[])+'|'
        +JSON.stringify(d.parentTasks||[])+'|'+JSON.stringify(d._v5Tombstones||{})+'|'
        +JSON.stringify(d.pendingChanges||[])+'|'+JSON.stringify(d.claims||[])+'|'
        +JSON.stringify(d.bonusLog||[])+'|'+JSON.stringify(d.play||{})+'|'
        +String(d.goal!=null?d.goal:'')+'|'
        +String(d.tomanPerStar!=null?d.tomanPerStar:'')+'|'+String(d.weekGoal!=null?d.weekGoal:'')+'|'
        +String((d.theme!=null?d.theme:''))+'|'+String((d.mascot!=null?d.mascot:''))+'|'+String((d.name||''))+'|'
        +String((d.parentPin||''))+'|'+String(d.streak!=null?d.streak:'')+'|'+String(d.lastActive||'')+'|'
        +JSON.stringify(d._daysResetAt||{})+'|'+String(d._claimsResetAt!=null?d._claimsResetAt:'');
    }catch(e){ return String(Date.now()); }
  }

  var lastStructSig='';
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

  function mergeEng(){ return window.SarinaV5Merge || null; }

  function applyRemote(remote){
    if(!remote||typeof remote!=='object') return false;
    /* v5.14.19: do NOT divert to __tabletApplyCloud — single merge path for all roles */
    if(typeof S==='undefined') return false;
    if(!remote.tasks&&!remote.days&&!remote._v5Tombstones) return false;
    try{
      var eng = mergeEng();
      function mdays(a,b){
        if(eng && typeof eng.mergeDays==='function') return eng.mergeDays(a||{}, b||{});
        return Object.assign({}, a||{}, b||{});
      }
      function marr(a,b,tombs,col){
        if(eng && typeof eng.mergeArray==='function') return eng.mergeArray(a||[], b||[], tombs||{}, col);
        return (b&&b.length?b:a)||[];
      }
      function mpend(a,b){
        if(eng && typeof eng.mergePending==='function') return eng.mergePending(a||[], b||[]);
        return (a||[]).concat(b||[]);
      }
      function mtomb(a,b){
        if(eng && typeof eng.mergeTombstones==='function') return eng.mergeTombstones(a||{}, b||{});
        return Object.assign({}, a||{}, b||{});
      }
      function mbyid(a,b){
        if(eng && typeof eng.mergeById==='function') return eng.mergeById(a||[], b||[]);
        return (b&&b.length?b:a)||[];
      }
      function mhealth(a,b,tombs){
        if(eng && typeof eng.mergeHealthItems==='function') return eng.mergeHealthItems(a||[], b||[], tombs||{});
        return marr(a,b,tombs,'healthItems');
      }

      S._v5Tombstones = mtomb(remote._v5Tombstones, S._v5Tombstones||{});
      if(remote.days) S.days = mdays(remote.days||{}, S.days||{});
      if(Array.isArray(remote.tasks)) S.tasks = marr(remote.tasks, S.tasks, S._v5Tombstones, 'tasks');
      if(Array.isArray(remote.rewards)) S.rewards = marr(remote.rewards, S.rewards, S._v5Tombstones, 'rewards');
      if(Array.isArray(remote.claims)) S.claims = marr(remote.claims, S.claims, S._v5Tombstones, 'claims');
      if(remote.goal!=null) S.goal = remote.goal;
      if(Array.isArray(remote.parentTasks)) S.parentTasks = mbyid(remote.parentTasks, S.parentTasks||[]);
      if(remote.parentPin) S.parentPin = remote.parentPin;
      if(Array.isArray(remote.posBehaviors)) S.posBehaviors = marr(remote.posBehaviors, S.posBehaviors, S._v5Tombstones, 'posBehaviors');
      if(Array.isArray(remote.negBehaviors)) S.negBehaviors = marr(remote.negBehaviors, S.negBehaviors, S._v5Tombstones, 'negBehaviors');
      if(Array.isArray(remote.healthItems)) S.healthItems = mhealth(remote.healthItems, S.healthItems, S._v5Tombstones);
      if(Array.isArray(remote.pendingChanges)) S.pendingChanges = mpend(remote.pendingChanges, S.pendingChanges||[]);
      if(remote.play&&typeof remote.play==='object'){
        try{
          var rp=JSON.parse(JSON.stringify(remote.play));
          var lp=(S.play&&typeof S.play==='object')?S.play:{};
          S.play=Object.assign({}, rp, lp);
        }catch(e){ S.play=Object.assign({}, remote.play, S.play||{}); }
      }
      S.bonusMeta = S.bonusMeta || {};
      S.bonusByDay = S.bonusByDay || {};
      if(eng && typeof eng.mergeMap==='function'){
        if(remote.bonusMeta&&typeof remote.bonusMeta==='object')
          S.bonusMeta = eng.mergeMap(remote.bonusMeta, S.bonusMeta||{});
        if(remote.bonusByDay&&typeof remote.bonusByDay==='object')
          S.bonusByDay = eng.mergeMap(remote.bonusByDay, S.bonusByDay||{});
      }else if(remote.bonusMeta&&typeof remote.bonusMeta==='object'){
        Object.keys(remote.bonusMeta).forEach(function(k){
          var rm=remote.bonusMeta[k], lm=S.bonusMeta[k];
          var rAt=(rm&&(rm.at||rm.updatedAt))||0, lAt=(lm&&(lm.at||lm.updatedAt))||0;
          var rEv=String((rm&&rm.eventId)||''), lEv=String((lm&&lm.eventId)||'');
          if(!lm || rAt>lAt || (rAt===lAt && rEv>=lEv)) S.bonusMeta[k]=rm;
        });
      }
      try{
        var sticky=window.__bonusSticky||{};
        Object.keys(sticky).forEach(function(k){
          if(sticky[k]&&sticky[k].until>Date.now())
            S.bonusMeta[k]={v:sticky[k].val,at:Date.now(),eventId:sticky[k].eventId||('sticky-'+k)};
        });
      }catch(e){}
      Object.keys(S.bonusMeta).forEach(function(k){
        var m=S.bonusMeta[k]; if(!m) return;
        var v=Number(m.v)||0;
        S.bonusByDay[k]=v;
        S.days[k]=S.days[k]||{tasks:{},notes:[],behaviors:{}};
        S.days[k].bonus=v;
      });
      Object.keys(S.bonusByDay||{}).forEach(function(k){
        if(S.bonusMeta[k]) return;
        var v=Number(S.bonusByDay[k])||0;
        S.bonusMeta[k]={v:v,at:0};
        S.days[k]=S.days[k]||{tasks:{},notes:[],behaviors:{}};
        S.days[k].bonus=v;
      });
      if(Array.isArray(remote.bonusLog)) S.bonusLog = mbyid(remote.bonusLog, S.bonusLog||[]);
      if(remote.tomanPerStar!=null) S.tomanPerStar = remote.tomanPerStar;
      if(Object.prototype.hasOwnProperty.call(remote,'theme')) S.theme = remote.theme;
      if(Object.prototype.hasOwnProperty.call(remote,'mascot')) S.mascot = remote.mascot;
      if(remote.name) S.name = remote.name;
      if(remote._updatedAt!=null) S._updatedAt = remote._updatedAt;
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

  console.log('stable-core-v94: sigOf+play merge+empty theme @'+PULL_MS+'ms');
})();
