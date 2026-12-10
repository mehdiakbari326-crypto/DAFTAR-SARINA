/* score-guard-v75: bonus really applies to all score displays + normalize date keys */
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
    try{ if(typeof schedulePush==='function') schedulePush(); }catch(e){}
    try{ if(typeof saveProfile==='function') saveProfile(); }catch(e){}
  }

  function fa(n){
    try{
      if(typeof window.fa==='function') return window.fa(n);
      return String(n).replace(/\d/g,function(d){return '\u06f0\u06f1\u06f2\u06f3\u06f4\u06f5\u06f6\u06f7\u06f8\u06f9'[+d];});
    }catch(e){ return String(n); }
  }

  function normKey(raw){
    if(!raw) return (typeof todayKey==='function'?todayKey():'');
    raw=String(raw).trim();
    if(/^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw;
    var m=raw.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})$/);
    if(m){
      var dd=m[1].padStart(2,'0'), mm=m[2].padStart(2,'0'), yy=m[3];
      return yy+'-'+mm+'-'+dd;
    }
    try{
      var d=new Date(raw);
      if(!isNaN(d.getTime())){
        return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
      }
    }catch(e){}
    return raw;
  }

  function getBonus(k){
    try{
      k=normKey(k);
      return Number((((window.S&&S.days)||{})[k]||{}).bonus)||0;
    }catch(e){ return 0; }
  }

  function dayScore(k){
    k=normKey(k);
    try{
      var base=0;
      if(typeof score==='function' && typeof dayStats==='function'){
        var st=dayStats.__raw ? dayStats.__raw(k) : dayStats(k);
        if(score.__raw) base=score.__raw(st)||0;
        else {
          var b=st && st._bonus || 0;
          var full=score(st)||0;
          base=full-b;
        }
      }
      return base+getBonus(k);
    }catch(e){ return getBonus(k); }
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
      var hasData=Object.keys(S.days).some(function(k){
        var d=S.days[k]||{};
        return (d.tasks && Object.keys(d.tasks).length) || (d.behaviors && Object.keys(d.behaviors).length) || d.bonus;
      });
      if(hasData) return;
      var raw=localStorage.getItem(SNAP_KEY);
      if(!raw) return;
      var snap=JSON.parse(raw);
      if(snap && snap.days){ S.days=snap.days; try{ lsSave(); }catch(e){} }
    }catch(e){}
  }

  function patchScorePipeline(){
    if(typeof dayStats!=='function') return false;
    if(dayStats.__guard75) return true;

    var _ds=dayStats;
    dayStats=function(k){
      var st=_ds.apply(this, arguments)||{};
      try{
        var key=normKey(k);
        st._bonus=getBonus(key);
      }catch(e){}
      return st;
    };
    dayStats.__raw=_ds;
    dayStats.__guard75=true;

    if(typeof score==='function' && !score.__guard75){
      var _sc=score;
      score=function(st){
        var base=_sc.apply(this, arguments)||0;
        var b=(st && Number(st._bonus))||0;
        return base+b;
      };
      score.__raw=_sc;
      score.__guard75=true;
    }

    try{
      if(typeof dayTotal==='function' && !dayTotal.__guard75){
        dayTotal=function(k){ return dayScore(k||todayKey()); };
        dayTotal.__guard75=true;
      }else if(typeof dayTotal!=='function'){
        window.dayTotal=function(k){ return dayScore(k||todayKey()); };
      }
    }catch(e){}

    try{
      function weekWithBonus(){
        var t=0;
        for(var i=0;i<7;i++) t+=dayScore(addDays(todayKey(),-i));
        return t;
      }
      weekScore=weekWithBonus;
      weekScore.__guard75=true;
      window.safeWeekScore=weekWithBonus;
      window.safeWeekScore.__guard75=true;
    }catch(e){}

    try{
      function totalWithBonus(){
        var t=0;
        Object.keys((S&&S.days)||{}).forEach(function(k){ t+=dayScore(k); });
        return t;
      }
      function availWithBonus(){
        var spent=0;
        (S.claims||[]).forEach(function(c){ spent+=(c.c||0); });
        return Math.max(0, totalWithBonus()-spent);
      }
      availablePoints=availWithBonus;
      availablePoints.__guard75=true;
      window.safeAvailable=availWithBonus;
      window.safeTotalScore=totalWithBonus;
    }catch(e){}

    return true;
  }

  function migrateBonusKeys(){
    try{
      if(!window.S||!S.days) return;
      Object.keys(S.days).forEach(function(k){
        var nk=normKey(k);
        if(nk!==k && S.days[k]){
          var src=S.days[k];
          var dst=S.days[nk]||{tasks:{},notes:[],behaviors:{}};
          dst.bonus=(Number(dst.bonus||0)||0)+(Number(src.bonus||0)||0);
          dst.tasks=Object.assign({}, src.tasks||{}, dst.tasks||{});
          dst.behaviors=Object.assign({}, src.behaviors||{}, dst.behaviors||{});
          S.days[nk]=dst;
          if(src.bonus) src.bonus=0;
        }
      });
    }catch(e){}
  }

  function css(){
    if(document.getElementById('score-guard-css')) return;
    var st=document.createElement('style');
    st.id='score-guard-css';
    st.textContent=[
      '.score-adjust-card{background:linear-gradient(145deg,#F3ECFF,#E0F2FE);border:2px solid #DDD6FE;border-radius:22px;padding:14px;margin:10px 0}',
      '.score-adjust-card h3{margin:0 0 8px;font-size:15px;font-weight:900;color:#4C1D95}',
      '.score-adjust-card .row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:8px}',
      '.score-adjust-card input{border:1.5px solid #C4B5FD;border-radius:12px;padding:8px 10px;font-weight:700;min-height:40px;background:#fff}',
      '.score-adjust-card input[type=number]{width:90px}',
      '.score-adjust-card .btn-adj{background:linear-gradient(135deg,#8B5CF6,#6366F1);color:#fff;border:0;border-radius:12px;padding:10px 14px;font-weight:800;min-height:40px}',
      '.score-adjust-card .btn-adj.neg{background:linear-gradient(135deg,#F97316,#EF4444)}',
      '.score-adjust-card .hint{font-size:11px;color:#6B7280;font-weight:600;margin-top:6px;line-height:1.5}',
      '.score-adjust-card .log{font-size:11px;color:#5B21B6;margin-top:8px;max-height:90px;overflow:auto}',
      '.score-adjust-card .live{margin-top:8px;font-size:12px;font-weight:800;color:#6D28D9;background:rgba(255,255,255,.7);border-radius:10px;padding:6px 10px}'
    ].join('');
    document.head.appendChild(st);
  }

  function isParentDev(){
    try{ if(typeof window.isParent==='boolean' && window.isParent) return true; }catch(e){}
    try{
      if(typeof deviceRole!=='undefined' && deviceRole==='parent') return true;
      var r=localStorage.getItem('daftar-device-role-v2')||localStorage.getItem('daftar-device-role')||'';
      return r==='parent';
    }catch(e){ return false; }
  }

  function adjustHtml(){
    var today=(typeof todayKey==='function')?todayKey():normKey(new Date().toISOString().slice(0,10));
    var h='';
    h+='<section class="score-adjust-card" id="scoreAdjustCard">';
    h+='<h3>\u270f\ufe0f \u0627\u0635\u0644\u0627\u062d \u062f\u0633\u062a\u06cc \u0627\u0645\u062a\u06cc\u0627\u0632 (\u0648\u0627\u0644\u062f\u06cc\u0646)</h3>';
    h+='<p class="hint">\u0627\u0645\u062a\u06cc\u0627\u0632 \u0631\u0648\u06cc \u0647\u0645\u0627\u0646 \u0631\u0648\u0632 \u062b\u0628\u062a \u0645\u06cc\u200c\u0634\u0648\u062f \u0648 \u062f\u0631 \u0647\u0641\u062a\u0647\u060c \u0645\u0627\u0647 \u0648 \u0633\u062a\u0627\u0631\u0647\u200c\u0647\u0627\u06cc \u0642\u0627\u0628\u0644 \u062e\u0631\u062c \u062d\u0633\u0627\u0628 \u0645\u06cc\u200c\u06af\u0631\u062f\u062f.</p>';
    h+='<div class="row">';
    h+='<label>\u0631\u0648\u0632 <input type="date" id="adjDate" value="'+today+'"></label>';
    h+='<label>\u0627\u0645\u062a\u06cc\u0627\u0632 <input type="number" id="adjPts" value="5" step="1"></label>';
    h+='</div>';
    h+='<div class="row">';
    h+='<button type="button" class="btn-adj" data-act="adj-score" data-dir="1">\uff0b \u0627\u0641\u0632\u0648\u062f\u0646</button>';
    h+='<button type="button" class="btn-adj neg" data-act="adj-score" data-dir="-1">\u2212 \u06a9\u0645 \u06a9\u0631\u062f\u0646</button>';
    h+='</div>';
    h+='<div class="live" id="adjLive">\u0627\u0645\u062a\u06cc\u0627\u0632 \u0627\u06cc\u0646 \u0647\u0641\u062a\u0647: '+fa(typeof weekScore==='function'?weekScore():0)+' \u00b7 \u0642\u0627\u0628\u0644 \u062e\u0631\u062c: '+fa(typeof availablePoints==='function'?availablePoints():0)+'</div>';
    var log=(S.bonusLog||[]).slice(0,8);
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
    var existing=document.getElementById('scoreAdjustCard');
    if(existing){
      var live=document.getElementById('adjLive');
      if(live){
        try{
          live.textContent='\u0627\u0645\u062a\u06cc\u0627\u0632 \u0627\u06cc\u0646 \u0647\u0641\u062a\u0647: '+fa(typeof weekScore==='function'?weekScore():0)+' \u00b7 \u0642\u0627\u0628\u0644 \u062e\u0631\u062c: '+fa(typeof availablePoints==='function'?availablePoints():0);
        }catch(e){}
      }
      return;
    }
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
    if(settingsCard && settingsCard.parentNode) settingsCard.parentNode.insertBefore(node, settingsCard.nextSibling);
    else if(anchor) anchor.appendChild(node);
  }

  function applyAdjust(dir){
    try{
      patchScorePipeline();
      migrateBonusKeys();
      var dateEl=document.getElementById('adjDate');
      var ptsEl=document.getElementById('adjPts');
      var k=normKey((dateEl && dateEl.value)|| (typeof todayKey==='function'?todayKey():''));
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
      if(S.bonusLog.length>40) S.bonusLog=S.bonusLog.slice(0,40);
      snapshotDays();
      forcePush();
      var w=typeof weekScore==='function'?weekScore():0;
      var a=typeof availablePoints==='function'?availablePoints():0;
      if(typeof showToast==='function'){
        showToast((delta>0?'+':'')+fa(delta)+' \u0627\u0645\u062a\u06cc\u0627\u0632 \u00b7 \u0647\u0641\u062a\u0647: '+fa(w)+' \u00b7 \u0642\u0627\u0628\u0644 \u062e\u0631\u062c: '+fa(a));
      }
      try{ if(typeof render==='function') render(); }catch(e){}
      setTimeout(injectAdjustUI, 50);
    }catch(e){
      console.log('adjust error', e);
    }
  }

  document.addEventListener('click', function(e){
    var t=e.target && e.target.closest && e.target.closest('[data-act="adj-score"]');
    if(!t) return;
    e.preventDefault();
    e.stopPropagation();
    applyAdjust(Number(t.getAttribute('data-dir')||1));
  }, true);

  function patchRender(){
    if(typeof render!=='function') return false;
    if(render.__guard75) return true;
    var _r=render;
    render=function(){
      try{ patchScorePipeline(); migrateBonusKeys(); restoreFromSnapIfEmpty(); }catch(e){}
      var out=_r.apply(this, arguments);
      try{ snapshotDays(); }catch(e){}
      setTimeout(injectAdjustUI, 40);
      setTimeout(injectAdjustUI, 220);
      return out;
    };
    render.__guard75=true;
    return true;
  }

  function patchPull(){
    try{
      var a=window.__sarinaSync;
      if(!a||a.__guard75) return !!a;
      function after(){ try{ migrateBonusKeys(); patchScorePipeline(); snapshotDays(); }catch(e){} }
      if(typeof a.pullSilent==='function'){
        var _ps=a.pullSilent.bind(a);
        a.pullSilent=function(){
          var ret=_ps();
          try{ Promise.resolve(ret).then(after).catch(after); }catch(e){ setTimeout(after,300); }
          return ret;
        };
      }
      if(typeof a.pull==='function'){
        var _p=a.pull.bind(a);
        a.pull=function(showMsg){
          var ret=_p(showMsg);
          try{ Promise.resolve(ret).then(after).catch(after); }catch(e){ setTimeout(after,300); }
          return ret;
        };
      }
      a.__guard75=true;
      return true;
    }catch(e){ return false; }
  }

  var n=0;
  (function wait(){
    n++;
    patchScorePipeline();
    migrateBonusKeys();
    restoreFromSnapIfEmpty();
    patchRender();
    patchPull();
    injectAdjustUI();
    if(n<60) setTimeout(wait, 120);
  })();

  setInterval(function(){ try{ snapshotDays(); }catch(e){} }, 15000);
  console.log('score-guard-v75 active');
})();
