/* child-pull-fix-v91: tablet/second device always receives cloud updates */
(function(){
  if(window.__childPullFix91) return;
  window.__childPullFix91=true;

  function isChild(){
    try{
      if(typeof deviceRole!=='undefined' && deviceRole==='child') return true;
      return (localStorage.getItem('daftar-device-role-v2')||'')==='child';
    }catch(e){ return false; }
  }

  function cloudUrl(){
    try{
      var s=localStorage.getItem('daftar-cloud-api');
      if(s&&s.indexOf('https://')===0) return s.replace(/\/+$/,'')+'/family/sarina';
    }catch(e){}
    return 'https://sarina-kv.mehdiakbari326.workers.dev/family/sarina';
  }

  function refreshUI(){
    try{
      window.__forceNavRender=true;
      window.__sarinaForceRender=true;
      if(typeof render==='function') render();
    }catch(e){}
    try{
      var main=document.querySelector('#app main');
      if(!main) return;
      var v=(typeof view!=='undefined'?view:'today');
      var html=null;
      if(v==='today' && typeof todayView==='function') html=todayView();
      else if(v==='health' && typeof healthView==='function') html=healthView();
      else if(v==='report' && typeof reportView==='function') html=reportView();
      else if(v==='rewards' && typeof rewardsView==='function') html=rewardsView();
      else if(v==='settings' && typeof settingsView==='function') html=settingsView();
      else if(typeof parentView==='function') html=parentView();
      if(html!=null) main.innerHTML=html;
    }catch(e){}
  }

  function applyRemote(remote){
    if(!remote||typeof remote!=='object') return false;
    if(!remote.tasks&&!remote.days) return false;
    if(remote.days) S.days=remote.days;
    if(Array.isArray(remote.tasks)) S.tasks=remote.tasks;
    if(Array.isArray(remote.rewards)) S.rewards=remote.rewards;
    if(Array.isArray(remote.claims)) S.claims=remote.claims;
    if(remote.goal!=null) S.goal=remote.goal;
    if(Array.isArray(remote.posBehaviors)) S.posBehaviors=remote.posBehaviors;
    if(Array.isArray(remote.negBehaviors)) S.negBehaviors=remote.negBehaviors;
    if(Array.isArray(remote.healthItems)) S.healthItems=remote.healthItems;
    if(Array.isArray(remote.pendingChanges)) S.pendingChanges=remote.pendingChanges;
    if(remote.play) S.play=remote.play;
    if(remote.bonusByDay) S.bonusByDay=remote.bonusByDay;
    if(remote.bonusMeta) S.bonusMeta=remote.bonusMeta;
    if(Array.isArray(remote.bonusLog)) S.bonusLog=remote.bonusLog;
    try{ localStorage.setItem('daftar-sarina-v9', JSON.stringify(S)); }catch(e){}
    try{ if(typeof lsSave==='function') lsSave(); }catch(e){}
    return true;
  }

  var busy=false;
  function directPull(){
    if(busy||typeof S==='undefined') return Promise.resolve(false);
    if(document.visibilityState==='hidden') return Promise.resolve(false);
    busy=true;
    var url=cloudUrl();
    return fetch(url+(url.indexOf('?')>=0?'&':'?')+'t='+Date.now(),{
      method:'GET', headers:{'Accept':'application/json'}, cache:'no-store'
    }).then(function(res){
      if(!res.ok) throw new Error('GET '+res.status);
      return res.json();
    }).then(function(remote){
      busy=false;
      if(!applyRemote(remote)) return false;
      refreshUI();
      try{
        document.querySelectorAll('.sync-dot,#syncDot').forEach(function(d){
          d.classList.add('on'); d.classList.remove('off');
          try{ d.style.background='#3ddc97'; }catch(e){}
        });
      }catch(e){}
      return true;
    }).catch(function(){ busy=false; return false; });
  }

  function wrapHardPull(){
    try{
      if(!window.__sarinaHardPull || window.__sarinaHardPull.__v91) return;
      var _hp=window.__sarinaHardPull;
      window.__sarinaHardPull=function(show){
        if(isChild()) return directPull();
        return _hp.apply(this, arguments).then(function(r){
          if(r) refreshUI();
          return r;
        });
      };
      window.__sarinaHardPull.__v91=true;
    }catch(e){}
  }

  setInterval(function(){
    wrapHardPull();
    if(document.visibilityState==='hidden') return;
    directPull();
  }, 6000);

  try{
    document.addEventListener('visibilitychange', function(){
      if(document.visibilityState==='visible') setTimeout(directPull, 200);
    });
    window.addEventListener('online', function(){ setTimeout(directPull, 300); });
  }catch(e){}

  var n=0;
  (function boot(){
    n++;
    wrapHardPull();
    if(n<=8) directPull();
    if(n<25) setTimeout(boot, 400);
  })();

  console.log('child-pull-fix-v91 active');
})();
