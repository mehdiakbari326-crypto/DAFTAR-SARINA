/* score-cloud-v93: keep bonus/scores identical on parent + tablet */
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
        S.days=S.days||{};
        S.days[k]=S.days[k]||{tasks:{},notes:[],behaviors:{}};
        if(S.days[k].bonus!==v){ S.days[k].bonus=v; changed=true; }
      });
      Object.keys(S.days||{}).forEach(function(k){
        var b=(S.days[k]||{}).bonus;
        if(b==null||b==='') return;
        var v=Number(b)||0;
        if(S.bonusByDay[k]!==v){ S.bonusByDay[k]=v; changed=true; }
        if(!S.bonusMeta[k] || Number(S.bonusMeta[k].v)!==v){
          S.bonusMeta[k]={v:v, at:Date.now()};
          changed=true;
        }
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

  function recomputeAndPaint(){
    try{
      window.__forceNavRender=true;
      window.__sarinaForceRender=true;
      if(typeof render==='function') render();
    }catch(e){}
  }

  setInterval(function(){
    if(document.visibilityState==='hidden') return;
    if(isParent()){
      var ch=flushStickyToS();
      if(ch) pushScores();
    }
  }, 8000);

  function wrapPulls(){
    try{
      if(window.__tabletPull && !window.__tabletPull.__sc93){
        var _pull=window.__tabletPull;
        window.__tabletPull=function(){
          return Promise.resolve(_pull.apply(this,arguments)).then(function(r){
            recomputeAndPaint();
            return r;
          });
        };
        window.__tabletPull.__sc93=true;
      }
    }catch(e){}
    try{
      if(window.__sarinaHardPull && !window.__sarinaHardPull.__sc93){
        var hp=window.__sarinaHardPull;
        window.__sarinaHardPull=function(){
          return Promise.resolve(hp.apply(this,arguments)).then(function(r){
            recomputeAndPaint();
            return r;
          });
        };
        window.__sarinaHardPull.__sc93=true;
      }
    }catch(e){}
  }

  var n=0;
  (function boot(){
    n++;
    wrapPulls();
    flushStickyToS();
    if(isParent() && (n===6 || n===12 || n===18)) pushScores();
    if(n===4 || n===10) recomputeAndPaint();
    if(n<24) setTimeout(boot, 400);
  })();

  document.addEventListener('click', function(e){
    var t=e.target && e.target.closest && e.target.closest('[data-act]');
    if(!t) return;
    var a=t.getAttribute('data-act');
    if(a==='adj-score' || a==='approve-pending' || a==='mark' || a==='mark-beh' || a==='claim'){
      setTimeout(function(){
        flushStickyToS();
        if(isParent()) pushScores();
        recomputeAndPaint();
      }, 300);
    }
  }, true);

  console.log('score-cloud-v93: bonus/score cloud bridge');
})();
