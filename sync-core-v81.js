/* sync-core-v81 — single intelligent merge engine for multi-device
 * Goals:
 *  1) 1 parent + 1 child: solid
 *  2) 2 parents + child concurrent: keep all non-conflicting edits
 *  3) bonus never lost (max)
 *  4) minimal UI jump (render only on real content change, never while typing)
 *  5) one coordinator (supersedes competing pull loops where possible)
 */
(function(){
  var PULL_MS = 10000;
  var PUSH_DEBOUNCE = 350;
  var pullTimer = null;
  var pushTimer = null;
  var lastPullAt = 0;
  var lastPushAt = 0;
  var lastContentSig = '';
  var deviceId = '';

  try{
    deviceId = localStorage.getItem('daftar-device-id-v1') || '';
    if(!deviceId){
      deviceId = 'd'+Date.now().toString(36)+Math.random().toString(36).slice(2,8);
      localStorage.setItem('daftar-device-id-v1', deviceId);
    }
  }catch(e){ deviceId = 'd'+Date.now(); }

  function now(){ return Date.now(); }

  function isTyping(){
    try{
      var ae=document.activeElement;
      if(!ae) return false;
      var tag=ae.tagName;
      if(tag==='INPUT'||tag==='TEXTAREA'||tag==='SELECT') return true;
      if(ae.isContentEditable) return true;
    }catch(e){}
    return false;
  }

  function clone(o){
    try{ return JSON.parse(JSON.stringify(o)); }catch(e){ return o; }
  }

  function mergeStatusMap(a, b){
    a=a||{}; b=b||{};
    var out=Object.assign({}, a, b);
    Object.keys(a).forEach(function(id){
      var la=a[id]||{}, rb=out[id]||{};
      var ta=Number(la.t||la.ts||0)||0;
      var tb=Number(rb.t||rb.ts||0)||0;
      if(la.s && !rb.s){ out[id]=Object.assign({}, rb, la); return; }
      if(la.s && rb.s && la.s!==rb.s){
        if(ta>tb) out[id]=Object.assign({}, rb, la);
        else if(tb>ta) out[id]=rb;
        else {
          var prefer = (la.s==='done'||la.s==='yes') ? la : rb;
          out[id]=Object.assign({}, rb, prefer);
        }
      }else if(ta>tb){
        out[id]=Object.assign({}, rb, la);
      }
    });
    return out;
  }

  function mergeDays(a, b){
    var out={}, keys={};
    Object.keys(a||{}).forEach(function(k){ keys[k]=1; });
    Object.keys(b||{}).forEach(function(k){ keys[k]=1; });
    Object.keys(keys).forEach(function(k){
      var da=(a&&a[k])||{}, db=(b&&b[k])||{};
      var tasks=mergeStatusMap(da.tasks, db.tasks);
      var behaviors=mergeStatusMap(da.behaviors, db.behaviors);
      var seen={}, notes=[];
      ((da.notes)||[]).concat((db.notes)||[]).forEach(function(n){
        if(!n) return;
        var id=n.id || JSON.stringify(n);
        if(seen[id]) return; seen[id]=1; notes.push(n);
      });
      var weight = db.weight!=null ? db.weight : da.weight;
      if(da.weight!=null && db.weight!=null && da.weight!==db.weight){
        var twa=Number(da._wRev||da._rev||0), twb=Number(db._wRev||db._rev||0);
        if(twa>twb) weight=da.weight;
      }
      var bonus=Math.max(Number(da.bonus||0)||0, Number(db.bonus||0)||0);
      var rev=Math.max(Number(da._rev||0)||0, Number(db._rev||0)||0);
      out[k]={tasks:tasks, notes:notes};
      if(Object.keys(behaviors).length) out[k].behaviors=behaviors;
      if(weight!=null) out[k].weight=weight;
      if(bonus) out[k].bonus=bonus;
      if(rev) out[k]._rev=rev;
    });
    return out;
  }

  function mergeById(arrA, arrB){
    var map={};
    (arrA||[]).forEach(function(x){ if(x&&x.id!=null) map[x.id]=x; });
    (arrB||[]).forEach(function(x){
      if(!x||x.id==null) return;
      var prev=map[x.id];
      if(!prev){ map[x.id]=x; return; }
      var ta=Number(prev.updatedAt||prev.t||prev.ts||0)||0;
      var tb=Number(x.updatedAt||x.t||x.ts||0)||0;
      map[x.id] = tb>=ta ? Object.assign({}, prev, x) : Object.assign({}, x, prev);
    });
    return Object.keys(map).map(function(k){ return map[k]; });
  }

  function mergePending(a, b){
    var map={};
    function key(p){
      if(!p) return '';
      if(p.id) return 'id:'+p.id;
      var payload=p.payload||{};
      return [p.type||'', payload.k||payload.date||'', payload.id||payload.taskId||'', p.status||''].join('|');
    }
    function rank(p){
      if(!p) return 0;
      if(p.status==='approved'||p.status==='rejected') return 3;
      if(p.status==='pending') return 1;
      return 0;
    }
    (a||[]).concat(b||[]).forEach(function(p){
      if(!p) return;
      var k=p.id ? ('id:'+p.id) : key(p);
      var logical=(p.type||'')+'|'+(p.payload&& (p.payload.k||p.payload.date)||'')+'|'+(p.payload&&(p.payload.id||p.payload.taskId)||'');
      var prev=map[k]||map['L:'+logical];
      if(!prev){
        map[k]=p;
        if(logical) map['L:'+logical]=p;
        return;
      }
      var rp=rank(p), rprev=rank(prev);
      var tp=Number(p.ts||p.t||0)||0, tprev=Number(prev.ts||prev.t||0)||0;
      var winner = (rp>rprev) ? p : (rprev>rp ? prev : (tp>=tprev ? p : prev));
      map[k]=winner;
      if(logical) map['L:'+logical]=winner;
    });
    var out=[], seen={};
    Object.keys(map).forEach(function(k){
      if(k.indexOf('L:')===0) return;
      var p=map[k];
      var id=p.id||key(p);
      if(seen[id]) return; seen[id]=1;
      out.push(p);
    });
    return out;
  }

  function contentSig(Sref){
    try{
      return JSON.stringify({
        t:(Sref.tasks||[]).map(function(x){return x.id+':'+(x.title||'');}),
        d:Object.keys(Sref.days||{}).sort().map(function(k){
          var day=(Sref.days||{})[k]||{};
          return k+':'+JSON.stringify(day.tasks||{})+':'+JSON.stringify(day.behaviors||{})+':w'+(day.weight!=null?day.weight:'')+':b'+(day.bonus||0);
        }),
        rw:(Sref.rewards||[]).map(function(x){return x.id+':'+(x.t||'')+':'+(x.c||0);}),
        h:(Sref.healthItems||[]).map(function(x){return x.id+':'+(x.cooldownDays||0)+':'+(x.lastDate||'');}),
        g:Sref.goal,
        cl:(Sref.claims||[]).map(function(c){return c.id+':'+(c.c||0);}),
        p:(Sref.pendingChanges||[]).map(function(p){return (p.id||'')+':'+(p.status||'')+':'+(p.ts||0);})
      });
    }catch(e){ return String(now()); }
  }

  function stampLocalDays(){
    try{
      if(!window.S||!S.days) return;
      var t=now();
      Object.keys(S.days).forEach(function(k){
        var d=S.days[k];
        if(!d) return;
        Object.keys(d.tasks||{}).forEach(function(id){
          var x=d.tasks[id];
          if(x && x.s && !x.t) x.t=t;
        });
        Object.keys(d.behaviors||{}).forEach(function(id){
          var x=d.behaviors[id];
          if(x && x.s && !x.t) x.t=t;
        });
        d._rev=Math.max(Number(d._rev||0)||0, t);
      });
    }catch(e){}
  }

  function mergeDocuments(remote, local){
    remote=remote||{}; local=local||{};
    var out={};
    out.name = local.name || remote.name || '\u0633\u0627\u0631\u06cc\u0646\u0627';
    out.goal = local.goal!=null ? local.goal : (remote.goal!=null?remote.goal:15);
    out.tasks = mergeById(remote.tasks, local.tasks);
    var lrev=Number(local._settingsRev||0)||0, rrev=Number(remote._settingsRev||0)||0;
    if(lrev>rrev && Array.isArray(local.tasks)) out.tasks=clone(local.tasks);
    out.rewards = (lrev>rrev && Array.isArray(local.rewards)) ? clone(local.rewards) : mergeById(remote.rewards, local.rewards);
    out.healthItems = (lrev>rrev && Array.isArray(local.healthItems)) ? clone(local.healthItems) : mergeById(remote.healthItems, local.healthItems);
    out.posBehaviors = (lrev>rrev && Array.isArray(local.posBehaviors)) ? clone(local.posBehaviors) : (local.posBehaviors||remote.posBehaviors||[]);
    out.negBehaviors = (lrev>rrev && Array.isArray(local.negBehaviors)) ? clone(local.negBehaviors) : (local.negBehaviors||remote.negBehaviors||[]);
    out.days = mergeDays(remote.days, local.days);
    out.claims = mergeById(remote.claims, local.claims);
    out.pendingChanges = mergePending(remote.pendingChanges, local.pendingChanges);
    out.parentTasks = local.parentTasks || remote.parentTasks || [];
    out.parentPin = local.parentPin || remote.parentPin || '1234';
    out.streak = Math.max(Number(local.streak||0)||0, Number(remote.streak||0)||0);
    out.lastActive = local.lastActive || remote.lastActive || '';
    if(local.play || remote.play) out.play = Object.assign({}, remote.play||{}, local.play||{});
    if(local._daysResetAt || remote._daysResetAt) out._daysResetAt = Object.assign({}, remote._daysResetAt||{}, local._daysResetAt||{});
    out._claimsResetAt = Math.max(Number(local._claimsResetAt||0)||0, Number(remote._claimsResetAt||0)||0);
    out._settingsRev = Math.max(lrev, rrev);
    out._updatedAt = now();
    out._device = deviceId;
    return out;
  }

  function applyMerged(doc, doRender){
    if(!doc||!window.S) return false;
    var before = contentSig(S);
    S.name=doc.name;
    S.tasks=doc.tasks||S.tasks;
    S.days=doc.days||S.days;
    S.rewards=doc.rewards||S.rewards;
    S.claims=doc.claims||S.claims;
    S.goal=doc.goal!=null?doc.goal:S.goal;
    S.parentTasks=doc.parentTasks||S.parentTasks;
    S.parentPin=doc.parentPin||S.parentPin;
    S.posBehaviors=doc.posBehaviors||S.posBehaviors;
    S.negBehaviors=doc.negBehaviors||S.negBehaviors;
    S.streak=doc.streak!=null?doc.streak:S.streak;
    S.lastActive=doc.lastActive||S.lastActive;
    S.pendingChanges=doc.pendingChanges||S.pendingChanges;
    S.healthItems=doc.healthItems||S.healthItems;
    if(doc.play) S.play=doc.play;
    if(doc._daysResetAt) S._daysResetAt=doc._daysResetAt;
    if(doc._claimsResetAt) S._claimsResetAt=doc._claimsResetAt;
    S._settingsRev=doc._settingsRev||S._settingsRev;
    try{ if(typeof lsSave==='function') lsSave(); }catch(e){}
    try{
      localStorage.setItem('daftar-sarina-v9', JSON.stringify(S));
      localStorage.setItem('daftar-sarina-backup-v9', JSON.stringify(S));
    }catch(e){}
    var after=contentSig(S);
    var changed = after!==before && after!==lastContentSig;
    lastContentSig=after;
    if(doRender && changed && !isTyping()){
      try{
        window.__sarinaForceRender=true;
        if(typeof render==='function') render();
      }catch(e){}
    }
    return changed;
  }

  function getCloudUrl(){
    try{
      if(typeof window.CLOUD_API==='string'){
        var b=(window.CLOUD_API||'').replace(/\/+$/,'');
        if(b) return b+'/family/sarina';
      }
      var s=localStorage.getItem('daftar-cloud-api');
      if(s&&s.indexOf('https://')===0) return s.replace(/\/+$/,'')+'/family/sarina';
    }catch(e){}
    return 'https://sarina-daftar-v9.mehdiakbari326.workers.dev/family/sarina';
  }

  function httpGet(url){
    return fetch(url+(url.indexOf('?')>=0?'&':'?')+'t='+now(), {
      method:'GET', headers:{'Accept':'application/json'}, cache:'no-store'
    }).then(function(r){ if(!r.ok) throw new Error('GET '+r.status); return r.json(); });
  }
  function httpPut(url, body){
    return fetch(url, {
      method:'PUT',
      headers:{'Content-Type':'application/json','Accept':'application/json'},
      body:JSON.stringify(body)
    }).then(function(r){ if(!r.ok) throw new Error('PUT '+r.status); return r.json(); });
  }

  function setOnline(on){
    try{
      if(typeof syncStatus!=='undefined') syncStatus=on?'online':'offline';
      if(typeof updateSyncDot==='function') updateSyncDot();
      document.querySelectorAll('.sync-dot,#syncDot').forEach(function(d){
        d.classList.toggle('on',!!on);
        d.classList.toggle('off',!on);
        try{ d.style.background=on?'#3ddc97':'#ff6b6b'; }catch(e){}
      });
    }catch(e){}
  }

  var writing=false;

  function corePull(opts){
    if(window.__SARINA_V5_SYNC_OWNER) return Promise.resolve(false);
    opts=opts||{};
    if(isTyping() && !opts.force) return Promise.resolve(false);
    var t=now();
    if(!opts.force && t-lastPullAt<2000) return Promise.resolve(false);
    lastPullAt=t;
    var url=getCloudUrl();
    return httpGet(url).then(function(remote){
      setOnline(true);
      if(!remote || (!remote.tasks && !remote.days)) return false;
      var local=window.S?{
        name:S.name, tasks:S.tasks, days:S.days, rewards:S.rewards, claims:S.claims,
        goal:S.goal, parentTasks:S.parentTasks, parentPin:S.parentPin,
        posBehaviors:S.posBehaviors, negBehaviors:S.negBehaviors,
        streak:S.streak, lastActive:S.lastActive, pendingChanges:S.pendingChanges,
        healthItems:S.healthItems, play:S.play, _daysResetAt:S._daysResetAt,
        _claimsResetAt:S._claimsResetAt, _settingsRev:S._settingsRev
      }:{};
      var merged=mergeDocuments(remote, local);
      var changed=applyMerged(merged, opts.render!==false);
      return changed;
    }).catch(function(){
      setOnline(false);
      return false;
    });
  }

  function corePush(){
    if(window.__SARINA_V5_SYNC_OWNER) return Promise.resolve(false);
    if(writing) return Promise.resolve(false);
    if(!window.S) return Promise.resolve(false);
    var t=now();
    if(t-lastPushAt<250) return Promise.resolve(false);
    lastPushAt=t;
    stampLocalDays();
    var url=getCloudUrl();
    writing=true;
    return httpGet(url).then(function(remote){
      setOnline(true);
      var local={
        name:S.name, tasks:S.tasks, days:S.days, rewards:S.rewards, claims:S.claims,
        goal:S.goal, parentTasks:S.parentTasks, parentPin:S.parentPin,
        posBehaviors:S.posBehaviors, negBehaviors:S.negBehaviors,
        streak:S.streak, lastActive:S.lastActive, pendingChanges:S.pendingChanges,
        healthItems:S.healthItems, play:S.play, _daysResetAt:S._daysResetAt,
        _claimsResetAt:S._claimsResetAt, _settingsRev:S._settingsRev||now()
      };
      var payload=mergeDocuments(remote||{}, local);
      return httpPut(url, payload).then(function(saved){
        writing=false;
        var finalDoc = (saved && typeof saved==='object') ? mergeDocuments(saved, local) : payload;
        applyMerged(finalDoc, false);
        setOnline(true);
        return true;
      });
    }).catch(function(){
      writing=false;
      setOnline(false);
      return false;
    });
  }

  function schedulePush(){
    if(window.__SARINA_V5_SYNC_OWNER) return;
    try{ if(typeof lsSave==='function') lsSave(); }catch(e){}
    if(pushTimer) clearTimeout(pushTimer);
    pushTimer=setTimeout(function(){ corePush(); }, PUSH_DEBOUNCE);
  }

  function startLoop(){
    if(pullTimer) clearInterval(pullTimer);
    pullTimer=setInterval(function(){
      if(document.visibilityState!=='visible') return;
      if(isTyping()) return;
      corePull({render:true});
    }, PULL_MS);
  }

  function patchLegacy(){
    if(window.__SARINA_V5_SYNC_OWNER) return false;
    var a=window.__sarinaSync;
    if(!a) return false;
    if(a.__core81) return true;
    a.pull = function(){ return corePull({force:true, render:true}); };
    a.pullSilent = function(){ return corePull({render:true}); };
    a.push = function(){ return corePush(); };
    a.sync = function(){
      return corePush().then(function(){ return corePull({force:true, render:true}); });
    };
    try{
      if(typeof saveProfile==='function' && !saveProfile.__core81){
        var _sp=saveProfile;
        saveProfile=function(){
          try{ _sp.apply(this, arguments); }catch(e){}
          schedulePush();
        };
        saveProfile.__core81=true;
      }
    }catch(e){}
    a.__core81=true;
    return true;
  }

  var MUT={mark:1,'mark-beh':1,claim:1,'del-note':1,approve:1,reject:1,
    'approve-pending':1,'reject-pending':1,'approve-all':1,'reject-all':1,
    'log-health':1,'del-task-perm':1,'del-reward':1,'del-health':1,
    'del-pos-beh':1,'del-neg-beh':1,'adj-score':1,'done-parent':1,'chip-health':1};
  document.addEventListener('click', function(e){
    var t=e.target&&e.target.closest&&e.target.closest('[data-act]');
    if(!t) return;
    var act=t.getAttribute('data-act');
    if(act&&MUT[act]){
      try{
        if(act.indexOf('del-')===0 || act==='chip-health'){
          if(window.S) S._settingsRev=now();
        }
        stampLocalDays();
      }catch(e){}
      schedulePush();
    }
  }, true);
  document.addEventListener('submit', function(){
    try{ if(window.S) S._settingsRev=now(); stampLocalDays(); }catch(e){}
    schedulePush();
  }, true);

  function boot(){
    patchLegacy();
    startLoop();
    setTimeout(function(){ corePull({force:true, render:true}); }, 600);
    document.addEventListener('visibilitychange', function(){
      if(document.visibilityState==='visible'){
        setTimeout(function(){ if(!isTyping()) corePull({render:true}); }, 250);
        startLoop();
      }
    });
  }

  var tries=0;
  (function wait(){
    tries++;
    if(window.__sarinaSync || tries>5){
      boot();
      var n=0;
      (function re(){ n++; patchLegacy(); if(n<40) setTimeout(re,150); })();
      console.log('sync-core-v81 active');
      return;
    }
    setTimeout(wait, 100);
  })();

  window.__sarinaCoreSync = {
    mergeDays: mergeDays,
    mergeDocuments: mergeDocuments,
    mergePending: mergePending,
    contentSig: contentSig,
    pull: corePull,
    push: corePush
  };
})();
