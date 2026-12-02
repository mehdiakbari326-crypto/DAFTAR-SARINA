/* sync-pull-v56: child receives parent task marks even with pending */
(function(){
  function patch(){
    try{
      var a=window.__sarinaSync;
      if(!a || a.__pull56) return !!a;
      if(typeof a.pull!=='function') return false;
      if(typeof a.pullSilent==='function'){
        var origS=a.pullSilent.bind(a);
        a.pullSilent=function(){
          try{
            var url=null;
            try{
              url=(localStorage.getItem('daftar-cloud-api')||'https://sarina-kv.mehdiakbari326.workers.dev').replace(/\/$/,'')+'/family/sarina';
            }catch(e){}
            if(!url) return origS();
            return fetch(url,{cache:'no-store',headers:{'Accept':'application/json'}}).then(function(r){
              if(!r.ok) return false;
              return r.json();
            }).then(function(remote){
              if(!remote || !remote.days) return false;
              S.days = S.days || {};
              Object.keys(remote.days||{}).forEach(function(k){
                var rd=remote.days[k]||{};
                var ld=S.days[k]||{tasks:{},notes:[],behaviors:{}};
                var mergedTasks=Object.assign({}, ld.tasks||{}, rd.tasks||{});
                Object.keys(rd.tasks||{}).forEach(function(tid){
                  if(rd.tasks[tid] && rd.tasks[tid].s){
                    mergedTasks[tid]=Object.assign({}, mergedTasks[tid]||{}, rd.tasks[tid]);
                  }
                });
                S.days[k]=Object.assign({}, ld, {
                  tasks: mergedTasks,
                  behaviors: Object.assign({}, ld.behaviors||{}, rd.behaviors||{}),
                  weight: rd.weight!=null?rd.weight:ld.weight
                });
              });
              try{ if(typeof lsSave==='function') lsSave(); }catch(e){}
              try{ window.__sarinaForceRender=true; if(typeof render==='function') render(); }catch(e){}
              setTimeout(function(){ try{ window.__sarinaForceRender=false; }catch(e){} }, 200);
              return true;
            }).catch(function(){ return origS(); });
          }catch(e){ return origS(); }
        };
      }
      a.__pull56=true;
      return true;
    }catch(e){ return false; }
  }
  var n=0;(function w(){n++;patch();if(n<50)setTimeout(w,120);})();
  console.log('sync-pull-v56 active');
})();
