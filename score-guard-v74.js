/* score-guard-v74: protect day scores from sync loss + parent manual adjust */
(function(){
  var LEDGER_KEY='daftar-score-ledger-v1';
  var SNAP_KEY='daftar-days-snap-v1';

  function forcePush(){
    try{ if(typeof lsSave==='function') lsSave(); }catch(e){}
    try{
      if(window.__sarinaSync){
        if(typeof window.__sarinaSync.push==='function') window.__sarinaSync.push();
        else if(typeof window.__sarinaSync.forcePush==='function') window.__sarinaSync.forcePush();
      }
    }catch(e){}
    try{ if(typeof saveProfile==='function') saveProfile(); }catch(e){}
  }

  function fa(n){
    try{
      if(typeof window.fa==='function') return window.fa(n);
      return String(n).replace(/\d/g,function(d){return '\u06f0\u06f1\u06f2\u06f3\u06f4\u06f5\u06f6\u06f7\u06f8\u06f9'[+d];});
    }catch(e){ return String(n); }
  }

  function dayScore(k){
    try{
      if(typeof score==='function' && typeof dayStats==='function'){
        var base=score(dayStats(k))||0;
        var bonus=0;
        try{ bonus=Number((((S.days||{})[k]||{}).bonus)||0)||0; }catch(e){}
        return base+bonus;
      }
    }catch(e){}
    return 0;
  }

  function loadLedger(){
    try{ return JSON.parse(localStorage.getItem(LEDGER_KEY)||'{}')||{}; }catch(e){ return {}; }
  }
  function saveLedger(L){
    try{ localStorage.setItem(LEDGER_KEY, JSON.stringify(L)); }catch(e){}
  }

  function snapshotDays(){
    try{
      if(!window.S||!S.days) return;
      localStorage.setItem(SNAP_KEY, JSON.stringify({ts:Date.now(), days:S.days}));
      var L=loadLedger();
      Object.keys(S.days).forEach(function(k){
        var sc=dayScore(k);
        if(sc>(L[k]||0)) L[k]=sc;
      });
      saveLedger(L);
    }catch(e){}
  }

  function restoreFromSnapIfEmpty(){
    try{
      if(!window.S) return;
      S.days=S.days||{};
      var keys=Object.keys(S.days);
      var hasData=keys.some(function(k){
        var d=S.days[k]||{};
        return (d.tasks && Object.keys(d.tasks).length) || (d.behaviors && Object.keys(d.behaviors).length) || d.bonus;
      });
      if(hasData) return;
      var raw=localStorage.getItem(SNAP_KEY);
      if(!raw) return;
      var snap=JSON.parse(raw);
      if(snap && snap.days && typeof snap.days==='object'){
        S.days=snap.days;
        try{ if(typeof lsSave==='function') lsSave(); }catch(e){}
        console.log('score-guard: restored days from local snapshot');
      }
    }catch(e){}
  }

  function mergeDayPreferRicher(local, remote){
    local=local||{tasks:{},notes:[],behaviors:{}};
    remote=remote||{tasks:{},notes:[],behaviors:{}};
    var tasks=Object.assign({}, local.tasks||{}, remote.tasks||{});
    Object.keys(local.tasks||{}).forEach(function(id){
      var lt=local.tasks[id]||{};
      var rt=tasks[id]||{};
      if(lt.s && !rt.s) tasks[id]=Object.assign({}, rt, lt);
      else if(lt.s && rt.s && lt.s!==rt.s){
        tasks[id]=Object.assign({}, rt, {s:lt.s, t:lt.t||rt.t});
      }
    });
    var behaviors=Object.assign({}, local.behaviors||{}, remote.behaviors||{});
    Object.keys(local.behaviors||{}).forEach(function(id){
      var lb=local.behaviors[id]||{};
      var rb=behaviors[id]||{};
      if(lb.s && !rb.s) behaviors[id]=Object.assign({}, rb, lb);
    });
    var bonus=Math.max(Number(local.bonus||0)||0, Number(remote.bonus||0)||0);
    var weight=remote.weight!=null?remote.weight:local.weight;
    var notes=(local.notes||[]).concat(remote.notes||[]);
    var nm={};
    notes.forEach(function(n){ if(n&&n.id) nm[n.id]=n; else if(n) nm[JSON.stringify(n)]=n; });
    return {
      tasks:tasks,
      behaviors:behaviors,
      notes:Object.keys(nm).map(function(k){return nm[k];}),
      bonus:bonus||undefined,
      weight:weight
    };
  }

  function protectAfterPull(){
    try{
      if(!window.S) return;
      S.days=S.days||{};
      var snap=null;
      try{ snap=JSON.parse(localStorage.getItem(SNAP_KEY)||'null'); }catch(e){}
      if(snap && snap.days){
        Object.keys(snap.days).forEach(function(k){
          S.days[k]=mergeDayPreferRicher(snap.days[k], S.days[k]);
        });
      }
      var L=loadLedger();
      Object.keys(L).forEach(function(k){
        var cur=dayScore(k);
        var peak=L[k]||0;
        if(peak>cur){
          S.days[k]=S.days[k]||{tasks:{},notes:[],behaviors:{}};
          var need=peak-cur;
          if(need>0 && need<=30){
            S.days[k].bonus=(Number(S.days[k].bonus||0)||0)+need;
          }
        }
      });
      snapshotDays();
    }catch(e){}
  }

  function patchScore(){
    if(typeof score!=='function') return false;
    if(score.__guard74) return true;
    var _score=score;
    score=function(st){
      var base=_score.apply(this, arguments);
      return base;
    };
    score.__guard74=true;
    if(typeof dayStats==='function' && !dayStats.__guard74){
      var _ds=dayStats;
      dayStats=function(k){
        var st=_ds.apply(this, arguments)||{};
        try{
          var b=Number((((S.days||{})[k]||{}).bonus)||0)||0;
          st._bonus=b;
        }catch(e){}
        return st;
      };
      dayStats.__guard74=true;
    }
    if(typeof window.safeWeekScore==='function' && !window.safeWeekScore.__guard74){
      var _w=window.safeWeekScore;
      window.safeWeekScore=function(){
        var t=0;
        try{
          for(var i=0;i<7;i++){
            var k=typeof addDays==='function'?addDays(todayKey(),-i):null;
            if(k) t+=dayScore(k);
            else return _w();
          }
          return t;
        }catch(e){ return _w(); }
      };
      window.safeWeekScore.__guard74=true;
    }
    if(typeof window.safeTotalScore==='function' && !window.safeTotalScore.__guard74){
      var _t=window.safeTotalScore;
      window.safeTotalScore=function(){
        try{
          var t=0;
          Object.keys((S&&S.days)||{}).forEach(function(k){ t+=dayScore(k); });
          return t;
        }catch(e){ return _t(); }
      };
      window.safeTotalScore.__guard74=true;
    }
    if(typeof window.safeAvailable==='function' && !window.safeAvailable.__guard74){
      var _a=window.safeAvailable;
      window.safeAvailable=function(){
        try{
          var total=0;
          Object.keys((S&&S.days)||{}).forEach(function(k){ total+=dayScore(k); });
          var spent=0;
          (S.claims||[]).forEach(function(c){ spent+=(c.c||0); });
          return Math.max(0, total-spent);
        }catch(e){ return _a(); }
      };
      window.safeAvailable.__guard74=true;
    }
    try{
      if(typeof availablePoints==='function' && !availablePoints.__guard74){
        var _ap=availablePoints;
        availablePoints=function(){
          try{
            var total=0;
            Object.keys((S&&S.days)||{}).forEach(function(k){ total+=dayScore(k); });
            var spent=0;
            (S.claims||[]).forEach(function(c){ spent+=(c.c||0); });
            return Math.max(0, total-spent);
          }catch(e){ return _ap(); }
        };
        availablePoints.__guard74=true;
      }
    }catch(e){}
    try{
      if(typeof weekScore==='function' && !weekScore.__guard74){
        var _ws=weekScore;
        weekScore=function(){
          try{
            var t=0;
            for(var i=0;i<7;i++) t+=dayScore(addDays(todayKey(),-i));
            return t;
          }catch(e){ return _ws.apply(this,arguments); }
        };
        weekScore.__guard74=true;
      }
    }catch(e){}
    return true;
  }

  function css(){
    if(document.getElementById('score-guard-css')) return;
    var st=document.createElement('style');
    st.id='score-guard-css';
    st.textContent=[
      '.score-adjust-card{background:linear-gradient(145deg,#F3ECFF,#E0F2FE);border:2px solid #DDD6FE;border-radius:22px;padding:14px;margin:10px 0}',
      '.score-adjust-card h3{margin:0 0 8px;font-size:15px;font-weight:900;color:#4C1D95}',
      '.score-adjust-card .row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:8px}',
      '.score-adjust-card input,.score-adjust-card select{border:1.5px solid #C4B5FD;border-radius:12px;padding:8px 10px;font-weight:700;min-height:40px;background:#fff}',
      '.score-adjust-card input[type=number]{width:90px}',
      '.score-adjust-card .btn-adj{background:linear-gradient(135deg,#8B5CF6,#6366F1);color:#fff;border:0;border-radius:12px;padding:10px 14px;font-weight:800;min-height:40px}',
      '.score-adjust-card .btn-adj.neg{background:linear-gradient(135deg,#F97316,#EF4444)}',
      '.score-adjust-card .hint{font-size:11px;color:#6B7280;font-weight:600;margin-top:6px;line-height:1.5}',
      '.score-adjust-card .log{font-size:11px;color:#5B21B6;margin-top:8px;max-height:90px;overflow:auto}'
    ].join('');
    document.head.appendChild(st);
  }

  function isParentDev(){
    try{
      if(typeof window.isParent==='boolean' && window.isParent) return true;
    }catch(e){}
    try{
      if(typeof deviceRole!=='undefined' && deviceRole==='parent') return true;
      var r=localStorage.getItem('daftar-device-role-v2')||localStorage.getItem('daftar-device-role')||'';
      return r==='parent';
    }catch(e){ return false; }
  }

  function adjustHtml(){
    var today=(typeof todayKey==='function')?todayKey():'';
    var h='';
    h+='<section class="score-adjust-card" id="scoreAdjustCard">';
    h+='<h3>\u270f\ufe0f \u0627\u0635\u0644\u0627\u062d \u062f\u0633\u062a\u06cc \u0627\u0645\u062a\u06cc\u0627\u0632 (\u0648\u0627\u0644\u062f\u06cc\u0646)</h3>';
    h+='<p class="hint">\u0627\u06af\u0631 \u0627\u0645\u062a\u06cc\u0627\u0632 \u0631\u0648\u0632 \u06cc\u0627 \u0647\u0641\u062a\u0647 \u06a9\u0645 \u0634\u062f\u060c \u0627\u06cc\u0646\u062c\u0627 \u0645\u06cc\u200c\u062a\u0648\u0627\u0646\u06cc\u062f \u0627\u0645\u062a\u06cc\u0627\u0632 \u0627\u0636\u0627\u0641\u0647 \u06cc\u0627 \u06a9\u0645 \u06a9\u0646\u06cc\u062f. \u0631\u0648\u06cc \u0647\u0645\u0627\u0646 \u0631\u0648\u0632 \u062b\u0628\u062a \u0645\u06cc\u200c\u0634\u0648\u062f \u0648 \u0628\u0627 \u0627\u0628\u0631 \u0647\u0645\u06af\u0627\u0645 \u0645\u06cc\u200c\u06af\u0631\u062f\u062f.</p>';
    h+='<div class="row">';
    h+='<label>\u0631\u0648\u0632 <input type="date" id="adjDate" value="'+today+'"></label>';
    h+='<label>\u0627\u0645\u062a\u06cc\u0627\u0632 <input type="number" id="adjPts" value="5" step="1"></label>';
    h+='</div>';
    h+='<div class="row">';
    h+='<button type="button" class="btn-adj" data-act="adj-score" data-dir="1">\uff0b \u0627\u0641\u0632\u0648\u062f\u0646</button>';
    h+='<button type="button" class="btn-adj neg" data-act="adj-score" data-dir="-1">\u2212 \u06a9\u0645 \u06a9\u0631\u062f\u0646</button>';
    h+='</div>';
    var log=(S.bonusLog||[]).slice(0,6);
    if(log.length){
      h+='<div class="log">';
      log.forEach(function(x){
        h+='<div>'+(x.dir>0?'\uff0b':'\u2212')+' '+fa(Math.abs(x.pts))+' \u00b7 \u0631\u0648\u0632 '+x.k+' \u00b7 '+(x.at?new Date(x.at).toLocaleString('fa-IR'):'')+'</div>';
      });
      h+='</div>';
    }
    h+='</section>';
    return h;
  }

  function injectAdjustUI(){
    css();
    if(!isParentDev()){
      var ex=document.getElementById('scoreAdjustCard');
      if(ex) try{ ex.remove(); }catch(e){}
      return;
    }
    if(document.getElementById('scoreAdjustCard')) return;
    var html=adjustHtml();
    var settingsCard=null;
    document.querySelectorAll('section.card, .card').forEach(function(c){
      if(settingsCard) return;
      var tx=(c.textContent||'');
      if(tx.indexOf('\u062a\u0646\u0638\u06cc\u0645\u0627\u062a')>=0 || tx.indexOf('\u0645\u062f\u06cc\u0631\u06cc\u062a')>=0 || tx.indexOf('\u0647\u062f\u0641')>=0) settingsCard=c;
    });
    var anchor=document.querySelector('main')||document.getElementById('app');
    var wrap=document.createElement('div');
    wrap.innerHTML=html;
    var node=wrap.firstChild;
    if(settingsCard && settingsCard.parentNode){
      settingsCard.parentNode.insertBefore(node, settingsCard.nextSibling);
    }else if(anchor){
      if(anchor.firstChild) anchor.insertBefore(node, anchor.firstChild.nextSibling);
      else anchor.appendChild(node);
    }
  }

  function applyAdjust(dir){
    try{
      var dateEl=document.getElementById('adjDate');
      var ptsEl=document.getElementById('adjPts');
      var k=(dateEl && dateEl.value)|| (typeof todayKey==='function'?todayKey():'');
      var pts=Math.round(Number(ptsEl && ptsEl.value)||0);
      if(!k || !pts){
        if(typeof showToast==='function') showToast('\u0631\u0648\u0632 \u0648 \u0627\u0645\u062a\u06cc\u0627\u0632 \u0631\u0627 \u0645\u0634\u062e\u0635 \u06a9\u0646\u06cc\u062f');
        return;
      }
      var delta=dir*Math.abs(pts);
      S.days=S.days||{};
      S.days[k]=S.days[k]||{tasks:{},notes:[],behaviors:{}};
      S.days[k].bonus=(Number(S.days[k].bonus||0)||0)+delta;
      S.bonusLog=S.bonusLog||[];
      S.bonusLog.unshift({k:k, pts:Math.abs(pts), dir:dir, at:Date.now()});
      if(S.bonusLog.length>30) S.bonusLog=S.bonusLog.slice(0,30);
      snapshotDays();
      forcePush();
      if(typeof showToast==='function') showToast((delta>0?'\u0627\u0641\u0632\u0648\u062f\u0647 \u0634\u062f: +':'\u06a9\u0645 \u0634\u062f: ')+fa(delta)+' \u0627\u0645\u062a\u06cc\u0627\u0632');
      if(typeof render==='function') render();
    }catch(e){
      console.log('adjust error', e);
    }
  }

  document.addEventListener('click', function(e){
    var t=e.target && e.target.closest && e.target.closest('[data-act="adj-score"]');
    if(!t) return;
    e.preventDefault();
    e.stopPropagation();
    var dir=Number(t.getAttribute('data-dir')||1);
    applyAdjust(dir);
  }, true);

  function patchRender(){
    if(typeof render!=='function') return false;
    if(render.__guard74) return true;
    var _r=render;
    render=function(){
      try{ restoreFromSnapIfEmpty(); }catch(e){}
      var out=_r.apply(this, arguments);
      try{ snapshotDays(); }catch(e){}
      setTimeout(injectAdjustUI, 40);
      setTimeout(injectAdjustUI, 200);
      return out;
    };
    render.__guard74=true;
    return true;
  }

  function patchPull(){
    try{
      var a=window.__sarinaSync;
      if(!a||a.__guard74) return !!a;
      if(typeof a.pullSilent==='function'){
        var _ps=a.pullSilent.bind(a);
        a.pullSilent=function(){
          var ret=_ps();
          try{ Promise.resolve(ret).then(function(){ protectAfterPull(); }).catch(function(){}); }
          catch(e){ setTimeout(protectAfterPull, 300); }
          return ret;
        };
      }
      if(typeof a.pull==='function'){
        var _p=a.pull.bind(a);
        a.pull=function(showMsg){
          var ret=_p(showMsg);
          try{ Promise.resolve(ret).then(function(){ protectAfterPull(); }).catch(function(){}); }
          catch(e){ setTimeout(protectAfterPull, 300); }
          return ret;
        };
      }
      a.__guard74=true;
      return true;
    }catch(e){ return false; }
  }

  function patchMutDay(){
    if(typeof mutDay!=='function'||mutDay.__guard74) return !!mutDay;
    var _m=mutDay;
    mutDay=function(){
      var r=_m.apply(this, arguments);
      try{ snapshotDays(); }catch(e){}
      return r;
    };
    mutDay.__guard74=true;
    return true;
  }

  var n=0;
  (function wait(){
    n++;
    restoreFromSnapIfEmpty();
    patchScore();
    patchRender();
    patchPull();
    patchMutDay();
    injectAdjustUI();
    if(n<50) setTimeout(wait, 150);
  })();

  setInterval(function(){ try{ snapshotDays(); }catch(e){} }, 15000);

  console.log('score-guard-v74 active');
})();
