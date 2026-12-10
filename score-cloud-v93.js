/* score-cloud-v93 — PHASE A quiet: flush bonus on parent actions only */
(function(){
  if(window.__scoreCloud93) return;
  window.__scoreCloud93=true;

  function role(){
    try{
      if(typeof deviceRole!=='undefined' && deviceRole) return deviceRole;
      return localStorage.getItem('daftar-device-role-v2')||'';
    }catch(e){ return ''; }
  }
  function isParent(){ return role()!=='child'; }

  function flushStickyToS(){
    if(typeof S==='undefined') return false;
    var changed=false;
    try{
      S.bonusByDay=S.bonusByDay||{};
      S.bonusMeta=S.bonusMeta||{};
      var sticky=window.__bonusSticky||{};
      Object.keys(sticky).forEach(function(k){
        var st=sticky[k];
        if(!st) return;
        var v=Number(st.val)||0;
        if(S.bonusByDay[k]!==v){ S.bonusByDay[k]=v; changed=true; }
        S.bonusMeta[k]={v:v, at: st.at||Date.now()};
        S.days=S.days||{};
        S.days[k]=S.days[k]||{tasks:{},notes:[],behaviors:{}};
        if(S.days[k].bonus!==v){ S.days[k].bonus=v; changed=true; }
      });
      Object.keys(S.bonusMeta).forEach(function(k){
        var m=S.bonusMeta[k]; if(!m) return;
        var v=Number(m.v)||0;
        if(S.bonusByDay[k]!==v){ S.bonusByDay[k]=v; changed=true; }
      });
    }catch(e){}
    return changed;
  }

  function pushScores(){
    if(!isParent()) return Promise.resolve(false);
    flushStickyToS();
    try{ if(typeof lsSave==='function') lsSave(); }catch(e){}
    try{ localStorage.setItem('daftar-sarina-v9', JSON.stringify(S)); }catch(e){}
    try{
      if(window.__sarinaHardPush) return window.__sarinaHardPush();
      if(window.__sarinaSync && window.__sarinaSync.push) return window.__sarinaSync.push();
    }catch(e){}
    return Promise.resolve(false);
  }

  setInterval(function(){
    if(document.visibilityState==='hidden') return;
    if(isParent() && flushStickyToS()) pushScores();
  }, 15000);

  document.addEventListener('click', function(e){
    var t=e.target && e.target.closest && e.target.closest('[data-act]');
    if(!t) return;
    var a=t.getAttribute('data-act');
    if(a==='adj-score' || a==='approve-pending' || a==='mark' || a==='mark-beh' || a==='claim'){
      setTimeout(function(){
        flushStickyToS();
        if(isParent()) pushScores();
      }, 250);
    }
  }, true);

  var n=0;
  (function boot(){
    n++;
    if(isParent() && (n===8 || n===16)) pushScores();
    if(n<20) setTimeout(boot, 500);
  })();

  window.__flushBonusScores = function(){ flushStickyToS(); return pushScores(); };
  console.log('score-cloud-v93: PHASE A quiet');
})();
