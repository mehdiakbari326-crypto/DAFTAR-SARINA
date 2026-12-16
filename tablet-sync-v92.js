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
    /* v5.14.19: always use stable-core unified applyRemote (single merge logic) */
    if(!remote || typeof remote!=='object') return false;
    try{
      if(window.__stableCore94api && typeof window.__stableCore94api.applyRemote==='function'){
        return !!window.__stableCore94api.applyRemote(remote);
      }
    }catch(e){}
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
    if(remote.bonusMeta&&typeof remote.bonusMeta==='object'){
      S.bonusMeta = window.SarinaV5Merge ? window.SarinaV5Merge.mergeMap(remote.bonusMeta,S.bonusMeta||{}) : Object.assign({},S.bonusMeta||{},remote.bonusMeta);
    }
    Object.keys(S.bonusMeta||{}).forEach(function(k){
      var m=S.bonusMeta[k]; if(!m) return;
      var v=Number(m.v)||0;
      S.bonusByDay=S.bonusByDay||{};
      S.bonusByDay[k]=v;
      S.days=S.days||{};
      S.days[k]=S.days[k]||{tasks:{},notes:[],behaviors:{}};
      S.days[k].bonus=v;
    });
    if(remote.tomanPerStar!=null) S.tomanPerStar=remote.tomanPerStar;
    if(remote.theme) S.theme=remote.theme;
    if(remote.mascot) S.mascot=remote.mascot;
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
      if(!res.ok) throw new Error('GET '+res.status);
      return res.json();
    }).then(function(remote){
      remote=remote||{};
      var body=Object.assign({}, remote, {
        pendingChanges: window.SarinaV5Merge
          ? window.SarinaV5Merge.mergePending(remote.pendingChanges||[], payload.pendingChanges||[])
          : (payload.pendingChanges||[]),
        _updatedAt: Date.now(),
        _from: 'child-pending'
      });
      return fetch(url,{
        method:'PUT',
        headers:{'Content-Type':'application/json','Accept':'application/json'},
        body:JSON.stringify(body)
      }).then(function(r){ return r.ok; });
    }).catch(function(){ return false; });
  }

  function neuterChildPush(){
    if(!isChild()) return;
    try{
      window.__sarinaSync = window.__sarinaSync || {};
      window.__sarinaSync.push = function(){ return pushPendingOnly(); };
      if(window.__sarinaCoreSync) window.__sarinaCoreSync.push = function(){ return pushPendingOnly(); };
      window.__sarinaHardPush = function(){ return pushPendingOnly(); };
    }catch(e){}
  }

  window.__tabletApplyCloud = applyCloud;
  window.__tabletNeuterChildPush = neuterChildPush;
  setInterval(neuterChildPush, 5000);
  neuterChildPush();
  console.log('tablet-sync-v92: applyCloud delegates to stable-core');
})();
