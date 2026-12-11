/* task-integrity-v98: unique task identities + one serialized sync push */
(function(){
  if(window.__taskIntegrity98Installed) return;
  window.__taskIntegrity98Installed=true;
  var pushTimer=null, pushing=false, dirty=false, retryTimer=null;

  function newId(){
    try{ if(typeof uid==='function') return String(uid()); }catch(e){}
    return 'task-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8);
  }
  function normalizeList(list){
    if(!Array.isArray(list)) return false;
    var seen=Object.create(null), changed=false;
    list.forEach(function(task){
      if(!task || typeof task!=='object') return;
      var id=task.id==null?'':String(task.id).trim();
      if(!id || seen[id]){
        var next=newId();
        while(!next || seen[next]) next=newId();
        task.id=next; id=next; changed=true;
      }else if(task.id!==id){
        task.id=id; changed=true;
      }
      seen[id]=true;
    });
    return changed;
  }
  function normalizeCurrent(){
    try{
      if(!window.S || !Array.isArray(S.tasks)) return false;
      var changed=normalizeList(S.tasks);
      if(changed){
        try{ if(typeof lsSave==='function') lsSave(); }catch(e){}
        try{ window.__taskIdRepairPending=true; }catch(e){}
      }
      return changed;
    }catch(e){ return false; }
  }

  normalizeCurrent();

  if(typeof window.render==='function' && !window.render.__taskIntegrity98){
    var originalRender=window.render;
    var wrappedRender=function(){
      normalizeCurrent();
      return originalRender.apply(this,arguments);
    };
    wrappedRender.__taskIntegrity98=true;
    wrappedRender.__raw=originalRender;
    window.render=wrappedRender;
  }

  function patchMerge(){
    try{
      var core=window.__sarinaCoreSync;
      if(!core || typeof core.mergeDocuments!=='function' || core.mergeDocuments.__taskIntegrity98) return;
      var original=core.mergeDocuments;
      var wrapped=function(remote,local){
        var out=original.apply(this,arguments)||{};
        if(out && Array.isArray(out.tasks) && normalizeList(out.tasks)) {
          try{ window.__taskIdRepairPending=true; }catch(e){}
        }
        return out;
      };
      wrapped.__taskIntegrity98=true;
      wrapped.__raw=original;
      core.mergeDocuments=wrapped;
    }catch(e){}
  }

  function getPush(){
    if(typeof window.__sarinaHardPush==='function') return window.__sarinaHardPush;
    if(window.__sarinaCoreSync && typeof window.__sarinaCoreSync.push==='function') return window.__sarinaCoreSync.push.bind(window.__sarinaCoreSync);
    if(window.__sarinaSync && typeof window.__sarinaSync.push==='function') return window.__sarinaSync.push.bind(window.__sarinaSync);
    return null;
  }
  function flushPush(){
    pushTimer=null;
    if(pushing){ dirty=true; return; }
    var fn=getPush();
    if(!fn) return;
    pushing=true; dirty=false;
    var result;
    try{ result=fn(); }catch(e){ result=Promise.reject(e); }
    Promise.resolve(result).then(function(){
      pushing=false;
      if(dirty){ dirty=false; requestPush(); }
    }).catch(function(){
      pushing=false;
      dirty=true;
      if(retryTimer!==null) clearTimeout(retryTimer);
      retryTimer=setTimeout(function(){ retryTimer=null; if(dirty){dirty=false;requestPush();} },1500);
    });
  }
  function requestPush(){
    dirty=true;
    if(pushTimer!==null) clearTimeout(pushTimer);
    pushTimer=setTimeout(flushPush,180);
  }

  // app2.js and behavior-tasks.js have already applied the one local mutation
  // by the time this final capture listener runs. Queue one serialized push.
  document.addEventListener('click',function(e){
    try{
      var t=e.target && e.target.closest && e.target.closest('[data-act]');
      if(!t) return;
      var action=t.getAttribute('data-act');
      if(action==='mark' || action==='mark-beh' || action==='approve-pending' || action==='reject-pending' || action==='approve-all'){
        requestPush();
      }
    }catch(err){}
  },true);

  patchMerge();
  var tries=0;
  (function retry(){ patchMerge(); normalizeCurrent(); if(++tries<40) setTimeout(retry,250); })();
  window.__taskIntegrity98={
    normalizeTasks:normalizeCurrent,
    normalizeList:normalizeList,
    requestPush:requestPush
  };
  console.log('task-integrity-v98 active');
})();