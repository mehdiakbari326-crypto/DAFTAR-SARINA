/* tablet-sync-v92: Sarina tablet MUST mirror cloud
 * - child: never full-push (won't overwrite parent data)
 * - pull every 3s, ignore dirty
 * - force UI rebuild on change
 */
(function(){
  if(window.__tabletSync92) return;
  window.__tabletSync92=true;

  var CLOUD='https://sarina-kv.mehdiakbari326.workers.dev/family/sarina';
  var busy=false;
  var lastSig='';
  var lastOk=0;

  function role(){
    try{
      if(typeof deviceRole!=='undefined' && deviceRole) return deviceRole;
      return localStorage.getItem('daftar-device-role-v2')||'';
    }catch(e){ return ''; }
  }
  function isChild(){ return role()==='child'; }

  function cloudUrl(){
    try{
      var s=localStorage.getItem('daftar-cloud-api');
      if(s && s.indexOf('https://')===0) return s.replace(/\/+$/,'')+'/family/sarina';
    }catch(e){}
    return CLOUD;
  }

  function sigOf(d){
    try{
      return JSON.stringify({
        u:d._updatedAt||0,
        days:d.days||{},
        tasks:(d.tasks||[]).length,
        claims:(d.claims||[]).length,
        pending:(d.pendingChanges||[]).length,
        bonus:d.bonusByDay||{},
        meta:d.bonusMeta||{},
        goal:d.goal,
        health:(d.healthItems||[]).length,
        pos:(d.posBehaviors||[]).length,
        neg:(d.negBehaviors||[]).length,
        rewards:(d.rewards||[]).length
      });
    }catch(e){ return String(Date.now()); }
  }

  function applyCloud(remote){
    if(!remote || typeof remote!=='object') return false;
    if(!remote.tasks && !remote.days) return false;
    if(typeof S==='undefined') return false;

    if(remote.days) S.days = remote.days;
    if(Array.isArray(remote.tasks)) S.tasks = remote.tasks;
    if(Array.isArray(remote.rewards)) S.rewards = remote.rewards;
    if(Array.isArray(remote.claims)) S.claims = remote.claims;
    if(remote.goal!=null) S.goal = remote.goal;
    if(Array.isArray(remote.posBehaviors)) S.posBehaviors = remote.posBehaviors;
    if(Array.isArray(remote.negBehaviors)) S.negBehaviors = remote.negBehaviors;
    if(Array.isArray(remote.healthItems)) S.healthItems = remote.healthItems;
    if(Array.isArray(remote.pendingChanges)) S.pendingChanges = remote.pendingChanges;
    if(remote.play) S.play = remote.play;

    // scores/bonus: cloud is authority (even if empty)
    S.bonusByDay = (remote.bonusByDay && typeof remote.bonusByDay==='object') ? remote.bonusByDay : {};
    S.bonusMeta = (remote.bonusMeta && typeof remote.bonusMeta==='object') ? remote.bonusMeta : {};
    if(Array.isArray(remote.bonusLog)) S.bonusLog = remote.bonusLog;
    try{
      Object.keys(S.bonusByDay||{}).forEach(function(k){
        S.days=S.days||{};
        S.days[k]=S.days[k]||{tasks:{},notes:[],behaviors:{}};
        S.days[k].bonus=Number(S.bonusByDay[k])||0;
      });
    }catch(e){}

    if(remote.streak!=null) S.streak = remote.streak;
    if(remote.lastActive) S.lastActive = remote.lastActive;
    if(remote.name) S.name = remote.name;
    if(remote.parentPin) S.parentPin = remote.parentPin;
    if(Array.isArray(remote.parentTasks)) S.parentTasks = remote.parentTasks;
    if(remote._daysResetAt) S._daysResetAt = remote._daysResetAt;
    if(remote._claimsResetAt!=null) S._claimsResetAt = remote._claimsResetAt;

    try{ localStorage.setItem('daftar-sarina-v9', JSON.stringify(S)); }catch(e){}
    try{ if(typeof lsSave==='function') lsSave(); }catch(e){}
    return true;
  }

  function forceUI(){
    try{
      window.__forceNavRender = true;
      window.__sarinaForceRender = true;
      window.__sarinaMarkLockUntil = 0;
    }catch(e){}
    try{ if(typeof render==='function') render(); }catch(e){}
    try{
      var main = document.querySelector('#app main');
      if(main){
        var v = (typeof view!=='undefined' ? view : 'today');
        var html = null;
        if(v==='today' && typeof todayView==='function') html = todayView();
        else if(v==='health' && typeof healthView==='function') html = healthView();
        else if(v==='report' && typeof reportView==='function') html = reportView();
        else if(v==='rewards' && typeof rewardsView==='function') html = rewardsView();
        else if(v==='settings' && typeof settingsView==='function') html = settingsView();
        else if(typeof parentView==='function') html = parentView();
        if(html!=null) main.innerHTML = html;
      }
    }catch(e){}
  }

  function setDot(ok){
    try{
      document.querySelectorAll('.sync-dot,#syncDot').forEach(function(d){
        d.classList.toggle('on', !!ok);
        d.classList.toggle('off', !ok);
        try{ d.style.background = ok ? '#3ddc97' : '#ff6b6b'; }catch(e){}
      });
    }catch(e){}
    try{
      var b=document.getElementById('tabletSyncBadge');
      if(!b){
        b=document.createElement('div');
        b.id='tabletSyncBadge';
        b.style.cssText='position:fixed;top:8px;left:8px;z-index:9999;font-size:11px;font-weight:800;padding:4px 10px;border-radius:99px;background:#fff;border:1px solid #ddd;box-shadow:0 2px 8px rgba(0,0,0,.12)';
        document.body.appendChild(b);
      }
      if(ok){
        var sec=Math.round((Date.now()-lastOk)/1000);
        b.textContent = '\u2601 ok '+(sec<3?'now':sec+'s');
        b.style.color='#0a7';
      }else{
        b.textContent='\u2601 off';
        b.style.color='#c33';
      }
    }catch(e){}
  }

  function pull(){
    if(busy) return Promise.resolve(false);
    if(document.visibilityState==='hidden') return Promise.resolve(false);
    if(typeof S==='undefined') return Promise.resolve(false);
    busy=true;
    var url=cloudUrl();
    return fetch(url+(url.indexOf('?')>=0?'&':'?')+'t='+Date.now(),{
      method:'GET',
      headers:{'Accept':'application/json'},
      cache:'no-store'
    }).then(function(res){
      if(!res.ok) throw new Error('status '+res.status);
      return res.json();
    }).then(function(remote){
      busy=false;
      var s=sigOf(remote);
      var changed = (s !== lastSig);
      lastSig = s;
      lastOk = Date.now();
      setDot(true);
      if(!applyCloud(remote)) return false;
      if(changed) forceUI();
      return true;
    }).catch(function(){
      busy=false;
      setDot(false);
      return false;
    });
  }

  function pushPendingOnly(){
    if(typeof S==='undefined') return Promise.resolve(false);
    var list=S.pendingChanges||[];
    if(!list.length) return Promise.resolve(true);
    var url=cloudUrl();
    return fetch(url+'?t='+Date.now(),{method:'GET',headers:{'Accept':'application/json'},cache:'no-store'})
      .then(function(r){ return r.json(); })
      .then(function(remote){
        remote=remote||{};
        var map={};
        (remote.pendingChanges||[]).concat(list).forEach(function(p){
          if(p&&p.id) map[p.id]=p;
        });
        var payload=Object.assign({}, remote, {
          pendingChanges: Object.keys(map).map(function(k){ return map[k]; }),
          _updatedAt: Date.now()
        });
        return fetch(url,{
          method:'PUT',
          headers:{'Content-Type':'application/json','Accept':'application/json'},
          body:JSON.stringify(payload)
        }).then(function(res){ return res.ok; });
      }).catch(function(){ return false; });
  }

  function neuterChildPush(){
    if(!isChild()) return;
    try{
      if(window.__sarinaHardPush && !window.__sarinaHardPush.__v92){
        window.__sarinaHardPush=function(){ return pushPendingOnly(); };
        window.__sarinaHardPush.__v92=true;
      }
      if(window.__sarinaSync){
        window.__sarinaSync.push=function(){ return pushPendingOnly(); };
        window.__sarinaSync.pull=function(){ return pull(); };
        window.__sarinaSync.sync=function(){ return pull(); };
      }
      try{
        saveProfile=function(){
          try{ if(typeof lsSave==='function') lsSave(); }catch(e){}
        };
      }catch(e){}
    }catch(e){}
  }

  setInterval(function(){
    neuterChildPush();
    pull();
  }, 3000);

  try{
    document.addEventListener('visibilitychange', function(){
      if(document.visibilityState==='visible') setTimeout(pull, 100);
    });
    window.addEventListener('online', function(){ setTimeout(pull, 200); });
  }catch(e){}

  var n=0;
  (function boot(){
    n++;
    neuterChildPush();
    pull();
    if(n<30) setTimeout(boot, 500);
  })();

  window.__tabletPull = pull;
  console.log('tablet-sync-v92 active role='+role());
})();
