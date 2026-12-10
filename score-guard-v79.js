/* v79.1: after every pull/push, re-apply bonusMeta so subtract cannot rebound */
(function(){
  if(window.__scoreGuard79) return;
  window.__scoreGuard79=true;

  function normKey(raw){
    if(!raw) return (typeof todayKey==='function'?todayKey():'');
    raw=String(raw).trim();
    if(/^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw;
    var m=raw.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})$/);
    if(m) return m[3]+'-'+m[2].padStart(2,'0')+'-'+m[1].padStart(2,'0');
    return raw;
  }

  function forceBonus(k, val){
    k=normKey(k);
    val=Math.round(Number(val)||0);
    if(!window.S) return;
    S.bonusByDay=S.bonusByDay||{};
    S.bonusByDay[k]=val;
    S.bonusMeta=S.bonusMeta||{};
    S.bonusMeta[k]={v:val, at:Date.now()};
    S.days=S.days||{};
    S.days[k]=S.days[k]||{tasks:{},notes:[],behaviors:{}};
    S.days[k].bonus=val;
    window.__bonusSticky=window.__bonusSticky||{};
    window.__bonusSticky[k]={val:val, until:Date.now()+120000};
  }

  function enforceMeta(){
    try{
      if(!window.S) return;
      var sticky=window.__bonusSticky||{};
      S.bonusMeta=S.bonusMeta||{};
      S.bonusByDay=S.bonusByDay||{};
      Object.keys(sticky).forEach(function(k){
        if(sticky[k] && sticky[k].until>Date.now()){
          S.bonusMeta[k]={v:sticky[k].val, at:Date.now()};
        }
      });
      Object.keys(S.bonusMeta).forEach(function(k){
        var m=S.bonusMeta[k];
        if(!m) return;
        var v=Number(m.v)||0;
        S.bonusByDay[k]=v;
        S.days=S.days||{};
        S.days[k]=S.days[k]||{tasks:{},notes:[],behaviors:{}};
        S.days[k].bonus=v;
      });
    }catch(e){}
  }

  function refreshPrizeUI(){
    try{
      enforceMeta();
      var live=document.getElementById('adjLive');
      if(live && typeof weekScore==='function'){
        var w=weekScore();
        var a=typeof availablePoints==='function'?availablePoints():0;
        live.textContent='\u0627\u0645\u062a\u06cc\u0627\u0632 \u0627\u06cc\u0646 \u0647\u0641\u062a\u0647: '+w+' \u00b7 \u0642\u0627\u0628\u0644 \u062e\u0631\u062c: '+a;
      }
      var ae=document.activeElement;
      var editing=ae && (ae.id==='adjDate'||ae.id==='adjPts'||(ae.closest&&ae.closest('#scoreAdjustCard')));
      if(!editing && typeof render==='function' && !window.__prizeRefreshLock){
        window.__prizeRefreshLock=true;
        try{ render(); }catch(e){}
        setTimeout(function(){ window.__prizeRefreshLock=false; }, 800);
      }
    }catch(e){}
  }

  document.addEventListener('click', function(e){
    var t=e.target && e.target.closest && e.target.closest('[data-act="adj-score"]');
    if(!t) return;
    setTimeout(function(){
      try{
        if(!window.S) return;
        var log=(S.bonusLog||[])[0];
        if(log && log.k && log.after!=null){
          forceBonus(log.k, log.after);
        }
        enforceMeta();
        try{ if(typeof lsSave==='function') lsSave(); }catch(err){}
        try{ localStorage.setItem('daftar-sarina-v9', JSON.stringify(S)); }catch(err){}
        try{
          if(window.__sarinaCoreSync&&window.__sarinaCoreSync.push) window.__sarinaCoreSync.push();
          else if(window.__sarinaSync&&window.__sarinaSync.push) window.__sarinaSync.push();
        }catch(err){}
        setTimeout(refreshPrizeUI, 300);
        setTimeout(refreshPrizeUI, 1200);
      }catch(err){}
    }, 450);
  }, false);

  function wrapApi(){
    try{
      function wrap(obj, name){
        if(!obj || !obj[name] || obj[name].__v79) return;
        var orig=obj[name];
        obj[name]=function(){
          var ret=orig.apply(this, arguments);
          if(ret && typeof ret.then==='function'){
            return ret.then(function(v){
              enforceMeta();
              setTimeout(enforceMeta, 200);
              setTimeout(enforceMeta, 1000);
              return v;
            });
          }
          enforceMeta();
          return ret;
        };
        obj[name].__v79=true;
      }
      if(window.__sarinaSync){
        wrap(window.__sarinaSync, 'pull');
        wrap(window.__sarinaSync, 'push');
        wrap(window.__sarinaSync, 'sync');
      }
      if(window.__sarinaCoreSync){
        wrap(window.__sarinaCoreSync, 'pull');
        wrap(window.__sarinaCoreSync, 'push');
      }
    }catch(e){}
  }

  function patchCore(){
    try{
      var core=window.__sarinaCoreSync;
      if(!core||core.__bonus79||typeof core.mergeDocuments!=='function') return !!core;
      var _md=core.mergeDocuments;
      core.mergeDocuments=function(remote, local){
        var out=_md.apply(this, arguments);
        try{
          var rm=(remote&&remote.bonusMeta)||{};
          var lm=(local&&local.bonusMeta)||(window.S&&S.bonusMeta)||{};
          var rb=(remote&&remote.bonusByDay)||{};
          var lb=(local&&local.bonusByDay)||{};
          var merged={}, metaOut={}, keys={};
          [rm,lm,rb,lb].forEach(function(o){ Object.keys(o||{}).forEach(function(k){ keys[k]=1; }); });
          Object.keys(keys).forEach(function(k){
            var rAt=(rm[k]&&rm[k].at)||0, lAt=(lm[k]&&lm[k].at)||0;
            if(lAt>=rAt && (lm[k]||lb[k]!=null)){
              var lv=lm[k]?Number(lm[k].v):(Number(lb[k]||0)||0);
              merged[k]=lv; metaOut[k]={v:lv, at:lAt||Date.now()};
            }else{
              var rv=rm[k]?Number(rm[k].v):(Number(rb[k]||0)||0);
              merged[k]=rv; metaOut[k]={v:rv, at:rAt||0};
            }
          });
          var sticky=window.__bonusSticky||{};
          Object.keys(sticky).forEach(function(k){
            if(sticky[k]&&sticky[k].until>Date.now()){
              merged[k]=sticky[k].val;
              metaOut[k]={v:sticky[k].val, at:Date.now()};
            }
          });
          out.bonusByDay=merged;
          out.bonusMeta=metaOut;
          out.days=out.days||{};
          Object.keys(merged).forEach(function(k){
            out.days[k]=out.days[k]||{tasks:{},notes:[],behaviors:{}};
            out.days[k].bonus=Number(merged[k])||0;
          });
        }catch(e){}
        return out;
      };
      core.__bonus79=true;
      return true;
    }catch(e){ return false; }
  }

  setInterval(function(){ wrapApi(); patchCore(); enforceMeta(); }, 2500);
  var n=0;
  (function wait(){ n++; wrapApi(); patchCore(); if(n<50) setTimeout(wait,150); })();
  console.log('score-guard-v79.1: anti-rebound enforce after pull');
})();
