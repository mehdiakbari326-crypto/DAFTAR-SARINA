/* item-lifecycle-v541: no silent presets; active/archive tasks; title tombstones for delete */
(function(){
  if(window.__itemLifecycle541) return;
  window.__itemLifecycle541 = true;

  function ensureTombs(col){
    try{
      if(typeof S==='undefined') return {};
      S._v5Tombstones = S._v5Tombstones || {};
      S._v5Tombstones[col] = S._v5Tombstones[col] || {};
      return S._v5Tombstones[col];
    }catch(e){ return {}; }
  }

  function titleKey(x){
    if(x==null) return '';
    if(typeof x==='string') return x.trim().toLowerCase();
    var t = x.title || x.t || x.name || x.label || '';
    return String(t).trim().toLowerCase();
  }

  function markTitleDeleted(col, item){
    var key = titleKey(item);
    if(!key) return;
    var dead = ensureTombs(col);
    var stamp = Date.now();
    dead[key] = {
      _deleted: true,
      at: stamp,
      updatedAt: stamp,
      eventId: 'del-title-'+col+'-'+stamp.toString(36),
      title: key,
      id: item && item.id != null ? String(item.id) : ''
    };
    if(item && item.id!=null){
      dead[String(item.id)] = dead[key];
    }
  }

  function isTitleDeleted(col, item){
    try{
      var dead = ((S && S._v5Tombstones) || {})[col] || {};
      var key = titleKey(item);
      var byTitle = key && dead[key];
      var byId = item && item.id!=null && dead[String(item.id)];
      var t = byTitle || byId;
      if(!t) return false;
      if(t._deleted === false) return false;
      return !!(t._deleted || t.at || t.updatedAt);
    }catch(e){ return false; }
  }

  function activeTasks(){
    try{
      var list = Array.isArray(S.tasks) ? S.tasks : [];
      return list.filter(function(t){
        if(!t) return false;
        if(t.active === false || t.archived === true) return false;
        if(isTitleDeleted('tasks', t)) return false;
        return true;
      });
    }catch(e){ return []; }
  }

  function activeHealth(){
    try{
      var list = Array.isArray(S.healthItems) ? S.healthItems : [];
      return list.filter(function(h){
        if(!h) return false;
        if(h.active === false || h.archived === true) return false;
        if(isTitleDeleted('healthItems', h)) return false;
        return true;
      });
    }catch(e){ return []; }
  }

  function archiveTask(id){
    try{
      var t = (S.tasks||[]).find(function(x){ return x && String(x.id)===String(id); });
      if(!t) return false;
      t.active = false;
      t.archived = true;
      t.updatedAt = Date.now();
      t.eventId = 'arch-task-'+t.updatedAt.toString(36);
      if(typeof saveProfile==='function') saveProfile();
      return true;
    }catch(e){ return false; }
  }

  function softDeleteTask(id){
    try{
      var list = Array.isArray(S.tasks) ? S.tasks : [];
      var item = list.find(function(x){ return x && String(x.id)===String(id); });
      if(item) markTitleDeleted('tasks', item);
      S.tasks = list.filter(function(x){ return !(x && String(x.id)===String(id)); });
      if(typeof saveProfile==='function') saveProfile();
      return true;
    }catch(e){ return false; }
  }

  function softDeleteHealth(id){
    try{
      var list = Array.isArray(S.healthItems) ? S.healthItems : [];
      var item = list.find(function(x){ return x && String(x.id)===String(id); });
      if(item) markTitleDeleted('healthItems', item);
      S.healthItems = list.filter(function(x){ return !(x && String(x.id)===String(id)); });
      if(typeof saveProfile==='function') saveProfile();
      return true;
    }catch(e){ return false; }
  }

  function filterMergedTasks(list){
    return (Array.isArray(list)?list:[]).filter(function(t){
      if(!t) return false;
      if(t.active === false || t.archived === true) return false;
      return !isTitleDeleted('tasks', t);
    });
  }
  function filterMergedHealth(list){
    return (Array.isArray(list)?list:[]).filter(function(h){
      if(!h) return false;
      if(h.active === false || h.archived === true) return false;
      return !isTitleDeleted('healthItems', h);
    });
  }

  function wrapGetters(){
    try{
      window.getActiveTasks = activeTasks;
      window.getActiveHealthItems = activeHealth;
      if(typeof window.getTasks==='function' && !window.getTasks.__lc541){
        var gt = window.getTasks;
        window.getTasks = function(){ return filterMergedTasks(gt.apply(this, arguments)); };
        window.getTasks.__lc541 = true;
      }
      if(typeof window.getHealthItems==='function' && !window.getHealthItems.__lc541){
        var gh = window.getHealthItems;
        window.getHealthItems = function(){ return filterMergedHealth(gh.apply(this, arguments)); };
        window.getHealthItems.__lc541 = true;
      }
    }catch(e){}
  }

  function wrapDeletes(){
    try{
      if(window.__lc541Click) return;
      window.__lc541Click = true;
      document.addEventListener('click', function(e){
        var t = e.target && e.target.closest && e.target.closest('[data-act]');
        if(!t) return;
        var a = t.getAttribute('data-act');
        var id = t.getAttribute('data-id') || (t.dataset && t.dataset.id);
        if(a==='del-task-perm'){
          try{
            var item = ((S&&S.tasks)||[]).find(function(x){ return x && String(x.id)===String(id); });
            if(item) markTitleDeleted('tasks', item);
          }catch(err){}
        }
        if(a==='del-health'){
          try{
            var h = ((S&&S.healthItems)||[]).find(function(x){ return x && String(x.id)===String(id); });
            if(h) markTitleDeleted('healthItems', h);
          }catch(err){}
        }
      }, true);
    }catch(e){}
  }

  function wrapApplyRemote(){
    try{
      var api = window.__stableCore94api;
      if(!api || typeof api.applyRemote!=='function' || api.applyRemote.__lc541) return;
      var orig = api.applyRemote;
      api.applyRemote = function(remote){
        var ok = orig.apply(this, arguments);
        try{
          if(typeof S!=='undefined'){
            if(Array.isArray(S.tasks)) S.tasks = filterMergedTasks(S.tasks);
            if(Array.isArray(S.healthItems)) S.healthItems = filterMergedHealth(S.healthItems);
          }
        }catch(e){}
        return ok;
      };
      api.applyRemote.__lc541 = true;
    }catch(e){}
  }

  function normalizeFlags(){
    try{
      if(typeof S==='undefined') return;
      (S.tasks||[]).forEach(function(t){
        if(!t) return;
        if(t.archived === true) t.active = false;
        else if(t.active == null) t.active = true;
      });
      (S.healthItems||[]).forEach(function(h){
        if(!h) return;
        if(h.archived === true) h.active = false;
        else if(h.active == null) h.active = true;
      });
    }catch(e){}
  }

  function install(){
    normalizeFlags();
    wrapGetters();
    wrapDeletes();
    wrapApplyRemote();
  }

  var n=0;
  (function boot(){ install(); if(++n<40) setTimeout(boot, 150); })();
  setInterval(install, 4000);

  window.__itemLifecycle541api = {
    activeTasks: activeTasks,
    activeHealth: activeHealth,
    archiveTask: archiveTask,
    softDeleteTask: softDeleteTask,
    softDeleteHealth: softDeleteHealth,
    markTitleDeleted: markTitleDeleted,
    isTitleDeleted: isTitleDeleted,
    filterMergedTasks: filterMergedTasks,
    filterMergedHealth: filterMergedHealth,
    titleKey: titleKey
  };
  console.log('item-lifecycle-v541 active');
})();
