/* task-integrity-v99: unique task identities + one serialized sync push */
(function(){
  if(window.__taskIntegrity99Installed) return;
  window.__taskIntegrity99Installed=true;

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
      var seen=Object.create(null), changed=false, migrations=[];
      (S.tasks||[]).forEach(function(task){
        if(!task || typeof task!=='object') return;
        var oldId=task.id==null?'':String(task.id).trim();
        if(!oldId || seen[oldId]){
          var next=newId();
          while(!next || seen[next]) next=newId();
          task.id=next;
          if(oldId) migrations.push({from:oldId,to:next});
          changed=true;
          seen[next]=1;
        }else{
          if(task.id!==oldId){task.id=oldId;changed=true;}
          seen[oldId]=1;
        }
      });
      // Previously duplicated IDs pointed at the same day record. Copy that
      // legacy state to each repaired task once, then future edits are isolated.
      if(migrations.length){
        Object.keys(S.days||{}).forEach(function(k){
          var day=S.days[k]; if(!day || !day.tasks) return;
          migrations.forEach(function(m){
            if(Object.prototype.hasOwnProperty.call(day.tasks,m.from) &&
               !Object.prototype.hasOwnProperty.call(day.tasks,m.to)){
              try{ day.tasks[m.to]=JSON.parse(JSON.stringify(day.tasks[m.from])); }
              catch(e){ day.tasks[m.to]=Object.assign({},day.tasks[m.from]); }
            }
          });
        });
      }
      if(changed){
        try{ if(typeof saveProfile==='function') saveProfile(); else if(typeof lsSave==='function') lsSave(); }catch(e){}
        try{ window.__taskIdRepairPending=true; }catch(e){}
      }
      return changed;
    }catch(e){ return false; }
  }

  var repairedAtBoot=normalizeCurrent();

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

  if(repairedAtBoot && typeof window.render==='function'){
    try{ window.__sarinaForceRender=true; window.render(); }catch(e){}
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



  patchMerge();
  var tries=0;
  (function retry(){ patchMerge(); normalizeCurrent(); if(++tries<40) setTimeout(retry,250); })();
  window.__taskIntegrity98={
    normalizeTasks:normalizeCurrent,
    normalizeList:normalizeList
  };
  console.log('task-integrity-v98 active');
})();