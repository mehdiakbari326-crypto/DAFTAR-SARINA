/* score-truth-v83: single score truth across 3 devices after every sync */
(function(){
  if(window.__scoreTruth83) return;
  window.__scoreTruth83=true;

  function computeDay(k){
    try{
      if(typeof dayStats==='function'){
        var st=dayStats(k)||{};
        var base=0;
        if(typeof score==='function' && score.__raw) base=Number(score.__raw(st))||0;
        else if(typeof score==='function'){
          var clean={};
          Object.keys(st).forEach(function(key){ if(key!=='_bonus'&&key!=='bonus') clean[key]=st[key]; });
          if(score.__raw) base=Number(score.__raw(clean))||0;
          else base=(Number(st.done)||0)+(Number(st.pos)||0)-(Number(st.missed)||0)-(Number(st.neg)||0);
        } else {
          base=(Number(st.done)||0)+(Number(st.pos)||0)-(Number(st.missed)||0)-(Number(st.neg)||0);
        }
        var bonus=0;
        try{
          if(window.__scoreGuard78api&&window.__scoreGuard78api.getBonus)
            bonus=Number(window.__scoreGuard78api.getBonus(k))||0;
          else if(S.bonusMeta&&S.bonusMeta[k]) bonus=Number(S.bonusMeta[k].v)||0;
          else if(S.bonusByDay&&S.bonusByDay[k]!=null) bonus=Number(S.bonusByDay[k])||0;
          else bonus=Number((((S.days||{})[k]||{}).bonus)||0)||0;
        }catch(e){}
        return base+bonus;
      }
    }catch(e){}
    return 0;
  }

  function week(){
    var t=0;
    try{
      var tk=typeof todayKey==='function'?todayKey():new Date().toISOString().slice(0,10);
      for(var i=0;i<7;i++){
        var dk=typeof addDays==='function'?addDays(tk,-i):tk;
        t+=computeDay(dk);
      }
    }catch(e){}
    return t;
  }

  function total(){
    var t=0,seen={};
    try{
      Object.keys((S&&S.days)||{}).forEach(function(k){ if(seen[k])return; seen[k]=1; t+=computeDay(k); });
      Object.keys((S&&S.bonusByDay)||{}).forEach(function(k){ if(seen[k])return; seen[k]=1; t+=computeDay(k); });
    }catch(e){}
    return t;
  }

  function avail(){
    var spent=0;
    try{ (S.claims||[]).forEach(function(c){ spent+=Number(c.c)||0; }); }catch(e){}
    return Math.max(0, total()-spent);
  }

  function patchGlobals(){
    try{
      window.safeWeekScore=week;
      window.safeAvailable=avail;
      window.safeTotalScore=total;
      if(typeof weekScore==='function'){
        weekScore=function(){ try{ return week(); }catch(e){ return 0; } };
      }
      if(typeof availablePoints==='function'){
        availablePoints=function(){ try{ return avail(); }catch(e){ return 0; } };
      }
    }catch(e){}
  }

  function afterSync(){ patchGlobals(); }

  function wrap(obj, name){
    if(!obj||!obj[name]||obj[name].__truth83) return;
    var o=obj[name];
    obj[name]=function(){
      var r=o.apply(this,arguments);
      if(r&&typeof r.then==='function'){
        return r.then(function(v){ afterSync(); return v; });
      }
      afterSync();
      return r;
    };
    obj[name].__truth83=true;
  }

  function wire(){
    try{
      if(window.__sarinaSync){ wrap(window.__sarinaSync,'pull'); wrap(window.__sarinaSync,'push'); wrap(window.__sarinaSync,'sync'); }
      if(window.__sarinaCoreSync){ wrap(window.__sarinaCoreSync,'pull'); wrap(window.__sarinaCoreSync,'push'); }
    }catch(e){}
  }

  document.addEventListener('click', function(e){
    var t=e.target&&e.target.closest&&e.target.closest('[data-act]');
    if(!t) return;
    var a=t.getAttribute('data-act');
    if(a==='mark'||a==='mark-beh'||a==='adj-score'||a==='approve-pending'||a==='claim'){
      setTimeout(function(){
        try{
          if(typeof lsSave==='function') lsSave();
          if(window.__sarinaCoreSync&&window.__sarinaCoreSync.push) window.__sarinaCoreSync.push();
          else if(window.__sarinaSync&&window.__sarinaSync.push) window.__sarinaSync.push();
        }catch(err){}
        afterSync();
      }, 300);
    }
  }, true);

  setInterval(function(){ wire(); patchGlobals(); }, 3000);
  var n=0;(function boot(){ n++; wire(); patchGlobals(); if(n<30) setTimeout(boot,200); })();
  console.log('score-truth-v83 loaded');
})();
