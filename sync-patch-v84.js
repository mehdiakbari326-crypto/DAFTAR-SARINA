/* sync-patch-v84: hard override push/pull — durable task status + LWW bonus */
(function(){
  if(window.__syncPatch84) return;
  window.__syncPatch84=true;

  var DEFAULT_CLOUD='https://sarina-kv.mehdiakbari326.workers.dev';
  var CFG_KEY='daftar-cloud-api';
  var writing=false, dirty=false, pushTimer=null;

  function cloudBase(){
    try{ var s=localStorage.getItem(CFG_KEY); if(s&&s.indexOf('https://')===0) return s.replace(/\/+$/,''); }catch(e){}
    return DEFAULT_CLOUD;
  }
  function cloudUrl(){ return cloudBase()+'/family/sarina'; }
  function clone(o){ try{ return JSON.parse(JSON.stringify(o)); }catch(e){ return o; } }

  function statusOf(v){
    if(v==null) return '';
    if(typeof v==='string') return v;
    if(typeof v==='object') return v.s||v.status||'';
    return '';
  }
  function mergeStatus(a,b){
    var sb=statusOf(b), sa=statusOf(a);
    if(sb) return (typeof b==='object'&&b)?Object.assign({},typeof a==='object'&&a?a:{},b):b;
    if(sa) return a;
    return b!=null?b:a;
  }
  function mergeDays(a,b){
    var out={}, keys={};
    Object.keys(a||{}).forEach(function(k){keys[k]=1;});
    Object.keys(b||{}).forEach(function(k){keys[k]=1;});
    Object.keys(keys).forEach(function(k){
      var da=(a&&a[k])||{}, db=(b&&b[k])||{};
      var tids={};
      Object.keys(da.tasks||{}).forEach(function(id){tids[id]=1;});
      Object.keys(db.tasks||{}).forEach(function(id){tids[id]=1;});
      var tasks={};
      Object.keys(tids).forEach(function(id){
        tasks[id]=mergeStatus((da.tasks||{})[id],(db.tasks||{})[id]);
      });
      var seen={}, notes=[];
      ((da.notes)||[]).concat((db.notes)||[]).forEach(function(n){
        var id=n&&n.id; if(id&&seen[id]) return; if(id) seen[id]=1; notes.push(n);
      });
      var weight=db.weight!=null?db.weight:da.weight;
      var bids={};
      Object.keys(da.behaviors||{}).forEach(function(id){bids[id]=1;});
      Object.keys(db.behaviors||{}).forEach(function(id){bids[id]=1;});
      var behaviors={};
      Object.keys(bids).forEach(function(id){
        behaviors[id]=mergeStatus((da.behaviors||{})[id],(db.behaviors||{})[id]);
      });
      var bonus=null;
      if(db.bonus!=null&&db.bonus!=='') bonus=Number(db.bonus)||0;
      else if(da.bonus!=null&&da.bonus!=='') bonus=Number(da.bonus)||0;
      out[k]={tasks:tasks,notes:notes};
      if(weight!=null) out[k].weight=weight;
      if(Object.keys(behaviors).length) out[k].behaviors=behaviors;
      if(bonus!=null) out[k].bonus=bonus;
    });
    return out;
  }

  function buildBonusPayload(remote){
    var bb={}, meta={};
    var rm=(remote&&remote.bonusMeta)||{}, lm=(S&&S.bonusMeta)||{};
    var rb=(remote&&remote.bonusByDay)||{}, lb=(S&&S.bonusByDay)||{};
    var ks={};
    [rm,lm,rb,lb].forEach(function(o){ Object.keys(o||{}).forEach(function(k){ks[k]=1;}); });
    Object.keys(ks).forEach(function(k){
      var rAt=(rm[k]&&rm[k].at)||0, lAt=(lm[k]&&lm[k].at)||0;
      if(lAt>=rAt && (lm[k]||lb[k]!=null)){
        var lv=lm[k]?Number(lm[k].v):(Number(lb[k]||0)||0);
        meta[k]={v:lv,at:lAt||Date.now()}; bb[k]=lv;
      }else if(rm[k]||rb[k]!=null){
        var rv=rm[k]?Number(rm[k].v):(Number(rb[k]||0)||0);
        meta[k]={v:rv,at:rAt||0}; bb[k]=rv;
      }
    });
    var sticky=window.__bonusSticky||{};
    Object.keys(sticky).forEach(function(k){
      if(sticky[k]&&sticky[k].until>Date.now()){
        bb[k]=sticky[k].val; meta[k]={v:sticky[k].val,at:Date.now()};
      }
    });
    return {bb:bb, meta:meta};
  }

  function applyRemoteFixed(r){
    if(!r||typeof r!=='object') return false;
    if(!r.tasks&&!r.days) return false;
    var mergedDays=mergeDays(r.days||{}, (S&&S.days)||{});
    S.days=mergedDays;
    if(Array.isArray(r.tasks)) S.tasks=clone(r.tasks);
    if(Array.isArray(r.rewards)) S.rewards=clone(r.rewards);
    if(Array.isArray(r.claims)) S.claims=clone(r.claims);
    if(r.goal!=null) S.goal=r.goal;
    if(Array.isArray(r.posBehaviors)) S.posBehaviors=clone(r.posBehaviors);
    if(Array.isArray(r.negBehaviors)) S.negBehaviors=clone(r.negBehaviors);
    if(Array.isArray(r.healthItems)) S.healthItems=clone(r.healthItems);
    if(Array.isArray(r.pendingChanges)) S.pendingChanges=clone(r.pendingChanges);
    if(r.play&&typeof r.play==='object') S.play=clone(r.play);
    S.bonusMeta=S.bonusMeta||{};
    S.bonusByDay=S.bonusByDay||{};
    if(r.bonusMeta&&typeof r.bonusMeta==='object'){
      Object.keys(r.bonusMeta).forEach(function(k){
        var rm=r.bonusMeta[k], lm=S.bonusMeta[k];
        if(!lm||((rm&&rm.at)||0)>=((lm&&lm.at)||0)) S.bonusMeta[k]=rm;
      });
    }
    var sticky=window.__bonusSticky||{};
    Object.keys(sticky).forEach(function(k){
      if(sticky[k]&&sticky[k].until>Date.now())
        S.bonusMeta[k]={v:sticky[k].val,at:Date.now()};
    });
    Object.keys(S.bonusMeta).forEach(function(k){
      var m=S.bonusMeta[k]; if(!m) return;
      var v=Number(m.v)||0;
      S.bonusByDay[k]=v;
      S.days[k]=S.days[k]||{tasks:{},notes:[],behaviors:{}};
      S.days[k].bonus=v;
    });
    if(Array.isArray(r.bonusLog)) S.bonusLog=r.bonusLog;
    try{ localStorage.setItem('daftar-sarina-v9', JSON.stringify(S)); }catch(e){}
    try{ if(typeof lsSave==='function') lsSave(); }catch(e){}
    return true;
  }

  function sharedPayload(){
    return {
      name:S.name, tasks:clone(S.tasks||[]), days:clone(S.days||{}),
      rewards:clone(S.rewards||[]), claims:clone(S.claims||[]),
      goal:S.goal!=null?S.goal:15,
      parentTasks:clone(S.parentTasks||[]), parentPin:S.parentPin||'1234',
      posBehaviors:clone(S.posBehaviors||[]), negBehaviors:clone(S.negBehaviors||[]),
      streak:S.streak||0, lastActive:S.lastActive||'',
      pendingChanges:clone(S.pendingChanges||[]),
      healthItems:clone(S.healthItems||[]), play:clone(S.play||{}),
      bonusByDay:clone(S.bonusByDay||{}), bonusMeta:clone(S.bonusMeta||{}),
      bonusLog:clone(S.bonusLog||[]),
      _daysResetAt:clone(S._daysResetAt||{}), _claimsResetAt:S._claimsResetAt||0
    };
  }

  function setDot(on){
    try{
      document.querySelectorAll('.sync-dot,#syncDot').forEach(function(d){
        d.classList.toggle('on',!!on); d.classList.toggle('off',!on);
        try{ d.style.background=on?'#3ddc97':'#ff6b6b'; }catch(e){}
      });
    }catch(e){}
  }

  function hardPush(){
    if(writing||typeof S==='undefined') return Promise.resolve(false);
    var url=cloudUrl();
    writing=true;
    return fetch(url+(url.indexOf('?')>=0?'&':'?')+'t='+Date.now(),{method:'GET',headers:{'Accept':'application/json'},cache:'no-store'})
      .then(function(res){ if(!res.ok) throw new Error('GET '+res.status); return res.json(); })
      .then(function(remote){
        setDot(true);
        remote=remote||{};
        var payload=sharedPayload();
        payload.days=mergeDays(remote.days||{}, payload.days||{});
        var bp=buildBonusPayload(remote);
        payload.bonusByDay=bp.bb;
        payload.bonusMeta=bp.meta;
        try{
          var map={};
          (remote.pendingChanges||[]).concat(payload.pendingChanges||[]).forEach(function(p){ if(p&&p.id) map[p.id]=p; });
          payload.pendingChanges=Object.keys(map).map(function(k){return map[k];});
        }catch(e){}
        payload._updatedAt=Date.now();
        return fetch(url,{
          method:'PUT',
          headers:{'Content-Type':'application/json','Accept':'application/json'},
          body:JSON.stringify(payload)
        }).then(function(res){
          if(!res.ok) throw new Error('PUT '+res.status);
          return res.json().catch(function(){ return payload; });
        }).then(function(saved){
          writing=false; dirty=false;
          if(saved&&typeof saved==='object'){
            saved.days=mergeDays(saved.days||{}, payload.days||{});
            saved.bonusByDay=payload.bonusByDay;
            saved.bonusMeta=payload.bonusMeta;
            applyRemoteFixed(saved);
          }else applyRemoteFixed(payload);
          try{ if(typeof render==='function') render(); }catch(e){}
          return true;
        });
      }).catch(function(){
        writing=false; dirty=true; setDot(false);
        setTimeout(function(){ if(dirty) hardPush(); }, 3000);
        return false;
      });
  }

  function hardPull(show){
    if(typeof S==='undefined') return Promise.resolve(false);
    if(writing||dirty){ if(dirty&&!writing) schedule(); return Promise.resolve(false); }
    var url=cloudUrl();
    return fetch(url+(url.indexOf('?')>=0?'&':'?')+'t='+Date.now(),{method:'GET',headers:{'Accept':'application/json'},cache:'no-store'})
      .then(function(res){ if(!res.ok) throw new Error('GET '+res.status); return res.json(); })
      .then(function(remote){
        setDot(true);
        if(!remote||(!remote.tasks&&!remote.days)) return false;
        applyRemoteFixed(remote);
        try{ if(typeof render==='function') render(); }catch(e){}
        return true;
      }).catch(function(){ setDot(false); return false; });
  }

  function schedule(){
    dirty=true;
    try{ if(typeof lsSave==='function') lsSave(); }catch(e){}
    if(pushTimer) clearTimeout(pushTimer);
    pushTimer=setTimeout(function(){ hardPush(); }, 200);
  }

  function install(){
    try{
      window.__sarinaSync=window.__sarinaSync||{};
      window.__sarinaSync.push=function(){ dirty=true; return hardPush(); };
      window.__sarinaSync.pull=function(){ return hardPull(true); };
      window.__sarinaSync.sync=function(){ return hardPush().then(function(){ return hardPull(true); }); };
      if(window.__sarinaCoreSync){
        window.__sarinaCoreSync.push=function(){ dirty=true; return hardPush(); };
        window.__sarinaCoreSync.pull=function(){ return hardPull(false); };
      }
      try{ saveProfile=function(){ schedule(); }; }catch(e){}
      try{ window.__sarinaHardPull=hardPull; window.__sarinaHardPush=hardPush; }catch(e){}
    }catch(e){}
  }

  document.addEventListener('click', function(e){
    var t=e.target&&e.target.closest&&e.target.closest('[data-act]');
    if(!t) return;
    var a=t.getAttribute('data-act');
    if(a==='mark'||a==='mark-beh'||a==='adj-score'||a==='approve-pending'||a==='claim'||
       a==='del-task-perm'||a==='del-reward'||a==='del-health'||a==='del-pos-beh'||a==='del-neg-beh'){
      setTimeout(function(){ schedule(); }, 150);
    }
  }, true);

  // v89: no parallel pull loop — only install hooks + export
  try{ window.__sarinaHardPull=hardPull; window.__sarinaHardPush=hardPush; }catch(e){}
  setInterval(install, 5000);

  var n=0;(function boot(){ n++; install(); if(n===2){ try{ window.__sarinaHardPull=hardPull; window.__sarinaHardPush=hardPush; }catch(e){} } if(n===5) hardPush(); if(n<12) setTimeout(boot,300); })();
  console.log('sync-patch-v84: hooks only (pull owned by sync-engine-v89)');
})();
