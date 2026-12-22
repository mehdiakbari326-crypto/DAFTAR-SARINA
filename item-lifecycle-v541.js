/* item-lifecycle-v541 (5.14.83): soft delete + parentOk on mutations */
(function(){
  if(window.__itemLifecycle541) return;
  window.__itemLifecycle541 = true;

  function parentOk(){
    try{
      if (window.__parentGate && typeof window.__parentGate.assertParent === 'function') {
        return window.__parentGate.assertParent() === 'parent';
      }
      if (window.__rolePicker45api && typeof window.__rolePicker45api.assertParent === 'function') {
        return window.__rolePicker45api.assertParent() === 'parent';
      }
    }catch(e){}
    return false;
  }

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
    var id = item && item.id != null ? String(item.id) : '';
    if(!key && !id) return;
    var tombs = ensureTombs(col);
    var stamp = Date.now();
    var entry = {
      _deleted: true,
      at: stamp,
      updatedAt: stamp,
      eventId: 'del-title-'+col+'-'+stamp.toString(36),
      title: key,
      id: id
    };
    if(key) tombs[key] = entry;
    if(id) tombs[id] = entry;
  }

  function isTitleDeleted(col, item){
    try{
      var tombs = ((S&&S._v5Tombstones)||{})[col]||{};
      var key = titleKey(item);
      var id = item && item.id != null ? String(item.id) : '';
      var t = (key && tombs[key]) || (id && tombs[id]);
      if(!t) return false;
      if(t._deleted === false) return false;
      return !!(t._deleted || t.at || t.updatedAt);
    }catch(e){ return false; }
  }

  function softDeleteTask(id){
    if(!parentOk()) return false;
    try{
      if(typeof S==='undefined') return false;
      var list = Array.isArray(S.tasks) ? S.tasks : [];
      var item = list.find(function(x){ return x && String(x.id)===String(id); });
      if(item) markTitleDeleted('tasks', item);
      S.tasks = list.filter(function(x){ return !(x && String(x.id)===String(id)); });
      if(typeof saveProfile==='function') saveProfile();
      return true;
    }catch(e){ return false; }
  }

  function softDeleteHealth(id){
    if(!parentOk()) return false;
    try{
      if(typeof S==='undefined') return false;
      var list = Array.isArray(S.healthItems) ? S.healthItems : [];
      var item = list.find(function(x){ return x && String(x.id)===String(id); });
      if(item) markTitleDeleted('healthItems', item);
      S.healthItems = list.filter(function(x){ return !(x && String(x.id)===String(id)); });
      if(typeof saveProfile==='function') saveProfile();
      return true;
    }catch(e){ return false; }
  }

  function archiveTask(id){
    if(!parentOk()) return false;
    try{
      if(typeof S==='undefined') return false;
      var list = Array.isArray(S.tasks) ? S.tasks : [];
      list.forEach(function(x){
        if(x && String(x.id)===String(id)){ x.active=false; x.archived=true; }
      });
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
          if(!parentOk()) return;
          try{
            var item = ((S&&S.tasks)||[]).find(function(x){ return x && String(x.id)===String(id); });
            if(item) markTitleDeleted('tasks', item);
          }catch(err){}
        }
        if(a==='del-health'){
          if(!parentOk()) return;
          try{
            var h = ((S&&S.healthItems)||[]).find(function(x){ return x && String(x.id)===String(id); });
            if(h) markTitleDeleted('healthItems', h);
          }catch(err){}
        }
      }, true);
    }catch(e){}
  }

  var n=0;
  (function boot(){
    wrapGetters();
    wrapDeletes();
    if(++n<40) setTimeout(boot, 150);
  })();

  window.__itemLifecycle541api = {
    softDeleteTask: softDeleteTask,
    softDeleteHealth: softDeleteHealth,
    archiveTask: archiveTask,
    markTitleDeleted: markTitleDeleted,
    isTitleDeleted: isTitleDeleted,
    parentOk: parentOk
  };
  console.log('item-lifecycle-v541 active (5.14.83 parentOk)');
})();
