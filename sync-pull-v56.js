/* sync-pull-v56b: pull parent marks at full speed; UI via smartRefresh (no force full render) */
(function(){
  function pin(y){}
  function yNow(){
    try{ return window.scrollY||window.pageYOffset||window.__sarinaLastScrollY||0; }catch(e){ return 0; }
  }
  function patch(){
    try{
      var a=window.__sarinaSync;
      if(!a || a.__pull56b) return !!a;
      if(typeof a.pullSilent!=='function') return false;
      var origS=a.pullSilent.bind(a);
      a.pullSilent=function(){
        if(window.__SARINA_V5_SYNC_OWNER) return Promise.resolve(false);
        try{
          var url=null;
          try{
            url=(localStorage.getItem('daftar-cloud-api')||'https://sarina-daftar-v9.mehdiakbari326.workers.dev').replace(/\/$/,'')+'/family/sarina';
          }catch(e){}
          if(!url) return origS();
          var y=yNow();
          return fetch(url,{cache:'no-store',headers:{'Accept':'application/json'}}).then(function(r){
            if(!r.ok) return false;
            return r.json();
          }).then(function(remote){
            if(!remote || !remote.days) return false;
            S.days = S.days || {};
            var changed=false;
            Object.keys(remote.days||{}).forEach(function(k){
              var rd=remote.days[k]||{};
              var ld=S.days[k]||{tasks:{},notes:[],behaviors:{}};
              var before=JSON.stringify(ld.tasks||{});
              var mergedTasks=Object.assign({}, ld.tasks||{}, rd.tasks||{});
              Object.keys(rd.tasks||{}).forEach(function(tid){
                if(rd.tasks[tid] && rd.tasks[tid].s){
                  mergedTasks[tid]=Object.assign({}, mergedTasks[tid]||{}, rd.tasks[tid]);
                }
              });
              var after=JSON.stringify(mergedTasks);
              if(before!==after) changed=true;
              var bBeh=JSON.stringify(ld.behaviors||{});
              var mBeh=Object.assign({}, ld.behaviors||{}, rd.behaviors||{});
              if(bBeh!==JSON.stringify(mBeh)) changed=true;
              if(rd.weight!=null && rd.weight!==ld.weight) changed=true;
              S.days[k]=Object.assign({}, ld, {
                tasks: mergedTasks,
                behaviors: mBeh,
                weight: rd.weight!=null?rd.weight:ld.weight
              });
            });
            try{ if(typeof lsSave==='function') lsSave(); }catch(e){}
            if(changed){
              var locked=false;
              try{ locked=!!(window.__sarinaMarkLockUntil && Date.now()<window.__sarinaMarkLockUntil); }catch(e){}
              if(!locked){
                try{
                  if(typeof window.smartRefresh==='function'){
                    window.smartRefresh('pull56');
                  } else if(typeof scheduleRender==='function'){
                    scheduleRender('pull56');
                  } else if(typeof render==='function'){
                    render();
                  }
                }catch(e){}
              }
            }
            pin(y);
            return true;
          }).catch(function(){ return origS(); });
        }catch(e){ return origS(); }
      };
      a.__pull56b=true;
      return true;
    }catch(e){ return false; }
  }
  var n=0;(function w(){n++;patch();if(n<50)setTimeout(w,120);})();
  console.log('sync-pull-v56b smart path');
})();
