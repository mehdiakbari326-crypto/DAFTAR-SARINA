/* score-adjust-v95 — PHASE B: manual score must persist to cloud */
(function(){
  if(window.__scoreAdjust95) return;
  window.__scoreAdjust95=true;

  function role(){
    try{
      if(typeof deviceRole!=='undefined' && deviceRole) return deviceRole;
      return localStorage.getItem('daftar-device-role-v2')||'';
    }catch(e){ return ''; }
  }
  function isParent(){ return role()!=='child'; }
  function today(){
    try{ if(typeof todayKey==='function') return todayKey(); }catch(e){}
    var d=new Date();
    return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  }

  function newEventId(){
    return 'b-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,10);
  }
  function setBonus(k, val){
    if(typeof S==='undefined') return;
    k=k||today();
    val=Number(val)||0;
    var at=Date.now();
    var eventId=newEventId();
    S.bonusByDay=S.bonusByDay||{};
    S.bonusMeta=S.bonusMeta||{};
    S.days=S.days||{};
    S.bonusByDay[k]=val;
    S.bonusMeta[k]={v:val, at:at, eventId:eventId};
    S.days[k]=S.days[k]||{tasks:{},notes:[],behaviors:{}};
    S.days[k].bonus=val;
    try{
      window.__bonusSticky=window.__bonusSticky||{};
      window.__bonusSticky[k]={val:val, until:at+120000, at:at, eventId:eventId};
    }catch(e){}
    try{ localStorage.setItem('daftar-sarina-v9', JSON.stringify(S)); }catch(e){}
    try{ if(typeof lsSave==='function') lsSave(); }catch(e){}
  }

  function pushNow(){
    try{
      if(window.__sarinaHardPush) return window.__sarinaHardPush();
      if(window.__sarinaSync && window.__sarinaSync.push) return window.__sarinaSync.push();
    }catch(e){}
    return Promise.resolve(false);
  }

  document.addEventListener('click', function(e){
    if(!isParent()) return;
    var t=e.target && e.target.closest && e.target.closest('[data-act="adj-score"]');
    if(!t) return;
    setTimeout(function(){
      try{
        var k=today();
        if(S && S.bonusByDay && S.bonusByDay[k]!=null) setBonus(k, S.bonusByDay[k]);
        Object.keys((S&&S.days)||{}).forEach(function(dk){
          var b=(S.days[dk]||{}).bonus;
          if(b!=null && b!=='') setBonus(dk, b);
        });
        pushNow();
      }catch(err){}
    }, 400);
  }, true);

  var n=0;
  (function wire(){
    n++;
    try{
      if(typeof window.applyAdjust==='function' && !window.applyAdjust.__v95){
        var _a=window.applyAdjust;
        window.applyAdjust=function(delta, key){
          var r=_a.apply(this, arguments);
          try{
            var k=key||today();
            if(S&&S.bonusByDay&&S.bonusByDay[k]!=null) setBonus(k, S.bonusByDay[k]);
            pushNow();
          }catch(e){}
          return r;
        };
        window.applyAdjust.__v95=true;
      }
      if(window.__scoreGuard78api && window.__scoreGuard78api.setBonus && !window.__scoreGuard78api.setBonus.__v95){
        var _s=window.__scoreGuard78api.setBonus;
        window.__scoreGuard78api.setBonus=function(k,v){
          var r=_s.apply(this, arguments);
          setBonus(k,v);
          pushNow();
          return r;
        };
        window.__scoreGuard78api.setBonus.__v95=true;
      }
    }catch(e){}
    if(n<30) setTimeout(wire, 300);
  })();

  window.__setBonusCloud = function(k,v){ setBonus(k,v); return pushNow(); };
  console.log('score-adjust-v95: PHASE B manual score\u2192cloud');
})();
