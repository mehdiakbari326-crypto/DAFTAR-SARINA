/* home-active-filter-v542: today task list shows only active non-tombstoned tasks */
(function(){
  if(window.__homeActive542) return;
  window.__homeActive542 = true;

  function liveTasks(){
    try{
      if(window.__itemLifecycle541api && typeof window.__itemLifecycle541api.activeTasks==='function'){
        return window.__itemLifecycle541api.activeTasks();
      }
      return (S.tasks||[]).filter(function(t){
        if(!t) return false;
        if(t.active===false || t.archived===true) return false;
        return true;
      });
    }catch(e){ return []; }
  }

  function patchLayoutTasks(){
    try{
      if(typeof todayView!=='function') return;
      if(todayView.__homeActive542layout) return;
      var prev = todayView;
      todayView = function(){
        if(typeof S==='undefined') return prev.apply(this, arguments);
        var bak = S.tasks;
        try{
          S.tasks = liveTasks();
          return prev.apply(this, arguments);
        }finally{
          S.tasks = bak;
        }
      };
      if(prev.__homeLayout48) todayView.__homeLayout48 = true;
      todayView.__homeActive542layout = true;
    }catch(e){}
  }

  var n=0;
  (function boot(){
    patchLayoutTasks();
    if(++n<40) setTimeout(boot, 200);
  })();
  setInterval(patchLayoutTasks, 4000);
  window.getTodayTasks = liveTasks;
  console.log('home-active-filter-v542 active');
})();
