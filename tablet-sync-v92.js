/* tablet-sync-v92 — PHASE A: apply helpers only; pull owned by stable-core-v94 */
(function(){
  if(window.__tabletSync92) return;
  window.__tabletSync92=true;

  var CLOUD='https://sarina-daftar-v9.mehdiakbari326.workers.dev/family/sarina';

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

  function mergeArray(local,remote,collection){
    if(window.SarinaV5Merge) return window.SarinaV5Merge.mergeArray(remote||[],local||[],S._v5Tombstones||{},collection);
    var all=(remote||[]).concat(local||[]), seen=Object.create(null), out=[];
    all.forEach(function(x){var k=x&&x.id!=null?String(x.id):JSON.stringify(x);if(!seen[k]){seen[k]=1;out.push(x);}});
    return out;
  }
  function applyCloud(remote){
    if(!remote || typeof remote!=='object') return false;
    if(!remote.tasks && !remote.days) return false;
    if(typeof S==='undefined') return false;

    S._v5Tombstones = window.SarinaV5Merge ? window.SarinaV5Merge.mergeTombstones(remote._v5Tombstones||{},S._v5Tombstones||{}) : Object.assign({},remote._v5Tombstones||{},S._v5Tombstones||{});
    if(remote.days) S.days = window.SarinaV5Merge ? window.SarinaV5Merge.mergeDays(remote.days,S.days||{}) : Object.assign({},remote.days,S.days||{});
    if(Array.isArray(remote.tasks)) S.tasks = mergeArray(S.tasks,remote.tasks,'tasks');
    if(Array.isArray(remote.rewards)) S.rewards = mergeArray(S.rewards,remote.rewards,'rewards');
    if(Array.isArray(remote.claims)) S.claims = mergeArray(S.claims,remote.claims,'claims');
    if(remote.goal!=null) S.goal = remote.goal;
    if(Array.isArray(remote.posBehaviors)) S.posBehaviors = mergeArray(S.posBehaviors,remote.posBehaviors,'posBehaviors');
    if(Array.isArray(remote.negBehaviors)) S.negBehaviors = mergeArray(S.negBehaviors,remote.negBehaviors,'negBehaviors');
    if(Array.isArray(remote.healthItems)) S.healthItems = window.SarinaV5Merge&&window.SarinaV5Merge.mergeHealthItems ? window.SarinaV5Merge.mergeHealthItems(remote.healthItems,S.healthItems,S._v5Tombstones) : mergeArray(S.healthItems,remote.healthItems,'healthItems');
    if(Array.isArray(remote.pendingChanges)) S.pendingChanges = (window.SarinaV5Merge ? window.SarinaV5Merge.mergePending(remote.pendingChanges,S.pendingChanges||[]) : mergeArray(S.pendingChanges,remote.pendingChanges));
    if(remote.play) S.play = Object.assign({},remote.play,S.play||{});
    if(Array.isArray(remote.parentTasks)) S.parentTasks = window.SarinaV5Merge ? window.SarinaV5Merge.mergeById(remote.parentTasks,S.parentTasks||[]) : mergeArray(S.parentTasks,remote.parentTasks);

    S.bonusByDay = (remote.bonusByDay && typeof remote.bonusByDay==='object') ? (window.SarinaV5Merge ? window.SarinaV5Merge.mergeMap(remote.bonusByDay,S.bonusByDay||{}) : Object.assign({},remote.bonusByDay,S.bonusByDay||{})) : (S.bonusByDay||{});
    S.bonusMeta = (remote.bonusMeta && typeof remote.bonusMeta==='object') ? (window.SarinaV5Merge ? window.SarinaV5Merge.mergeMap(remote.bonusMeta,S.bonusMeta||{}) : Object.assign({},remote.bonusMeta,S.bonusMeta||{})) : (S.bonusMeta||{});
    if(Array.isArray(remote.bonusLog)) S.bonusLog = mergeArray(S.bonusLog,remote.bonusLog);
    try{
      Object.keys(S.bonusByDay||{}).forEach(function(k){
        S.days=S.days||{};
        S.days[k]=S.days[k]||{tasks:{},notes:[],behaviors:{}};
        if(S.days[k].bonus==null) S.days[k].bonus=Number(S.bonusByDay[k])||0;
      });
    }catch(e){}

    if(remote.streak!=null) S.streak = remote.streak;
    if(remote.lastActive) S.lastActive = remote.lastActive;
    if(remote.name) S.name = remote.name;
    if(remote.parentPin) S.parentPin = remote.parentPin;
    // parentTasks already merged above via mergeById — do NOT blind-assign
    if(remote._daysResetAt) S._daysResetAt = remote._daysResetAt;
    if(remote._claimsResetAt!=null) S._claimsResetAt = remote._claimsResetAt;

    try{ localStorage.setItem('daftar-sarina-v9', JSON.stringify(S)); }catch(e){}
    try{ if(typeof lsSave==='function') lsSave(); }catch(e){}
    return true;
  }

  function pushPendingOnly(){
    if(!isChild()) return Promise.resolve(false);
    var url=cloudUrl();
    var payload={};
    try{
      payload.pendingChanges = (S && S.pendingChanges) || [];
      payload._updatedAt = Date.now();
      payload._from = 'child-pending';
    }catch(e){ return Promise.resolve(false); }
    return fetch(url+(url.indexOf('?')>=0?'&':'?')+'t='+Date.now(),{
      method:'GET', headers:{'Accept':'application/json'}, cache:'no-store'
    }).then(function(res){
      if(!res.ok) throw new Error('GET');
      return res.json();
    }).then(function(remote){
      remote = remote || {};
      var body = Object.assign({}, remote);
      body.pendingChanges = window.SarinaV5Merge
        ? window.SarinaV5Merge.mergePending(remote.pendingChanges||[], payload.pendingChanges||[])
        : (payload.pendingChanges||[]).concat(remote.pendingChanges||[]);
      body._updatedAt = Date.now();
      body._from = 'child-pending';
      return fetch(url,{
        method:'PUT',
        headers:{'Content-Type':'application/json','Accept':'application/json'},
        body:JSON.stringify(body)
      }).then(function(res){ return res.ok; });
    }).catch(function(){ return false; });
  }

  function neuterChildPush(){
    if(!isChild()) return;
    try{
      // Always re-bind — other modules may periodically reclaim hardPush
      window.__sarinaHardPush=function(){ return pushPendingOnly(); };
      window.__sarinaHardPush.__v92=true;
      window.__sarinaHardPush.__childPendingOnly=true;
      if(window.__sarinaSync){
        window.__sarinaSync.push=function(){ return pushPendingOnly(); };
      }
      if(window.__sarinaCoreSync){
        window.__sarinaCoreSync.push=function(){ return pushPendingOnly(); };
      }
      try{
        saveProfile=function(){
          try{ if(typeof lsSave==='function') lsSave(); }catch(e){}
        };
      }catch(e){}
    }catch(e){}
  }

  window.__tabletApplyCloud = applyCloud;
  window.__tabletNeuterChildPush = neuterChildPush;
  setInterval(neuterChildPush, 5000);
  neuterChildPush();
  console.log('tablet-sync-v92: PHASE A helpers only');
})();
