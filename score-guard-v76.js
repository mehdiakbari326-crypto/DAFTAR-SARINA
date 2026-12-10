/* score-guard-v76: score adjust inside settingsView + NO jump while editing */
(function(){
  var LEDGER_KEY='daftar-score-ledger-v1';
  var SNAP_KEY='daftar-days-snap-v1';
  var editLockUntil=0;
  var pendingRender=false;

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
    if(m) return m[3]+'-'+m[2].padStart(2,'0')+'-'+m[1].padStart(2,'0');
    try{
      var d=new Date(raw);
      if(!isNaN(d.getTime()))
        return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
    }catch(e){}
    return raw;
  }

  function getBonus(k){
    try{ return Number((((window.S&&S.days)||{})[normKey(k)]||{}).bonus)||0; }catch(e){ return 0; }
  }

  function dayScore(k){
    k=normKey(k);
    try{
      var base=0;
      if(typeof score==='function' && typeof dayStats==='function'){
        var st=dayStats.__raw ? dayStats.__raw(k) : dayStats(k);
        if(score.__raw) base=score.__raw(st)||0;
        else {
          var b=(st && st._bonus)||0;
          base=(score(st)||0)-b;
        }
      }
      return base+getBonus(k);
    }catch(e){ return getBonus(k); }
  }

  function isEditingScore(){
    try{
      var ae=document.activeElement;
      if(!ae) return Date.now()<editLockUntil;
      if(ae.id==='adjDate' || ae.id==='adjPts') return true;
      if(ae.closest && ae.closest('#scoreAdjustCard')) return true;
      if(ae.tagName==='INPUT' || ae.tagName==='TEXTAREA' || ae.tagName==='SELECT'){
        if(typeof view!=='undefined' && view==='settings') return true;
      }
    }catch(e){}
    return Date.now()<editLockUntil;
  }

  function lockEdit(ms){
    editLockUntil=Date.now()+(ms||8000);
  }

  function snapshotDays(){
    try{
      if(!window.S||!S.days) return;
      localStorage.setItem(SNAP_KEY, JSON.stringify({ts:Date.now(), days:S.days}));
      var L={};
      try{ L=JSON.parse(localStorage.getItem(LEDGER_KEY)||'{}')||{}; }catch(e){}
      Object.keys(S.days).forEach(function(k){
        var sc=dayScore(k);
        if(sc>(L[k]||0)) L[k]=sc;
      });
      localStorage.setItem(LEDGER_KEY, JSON.stringify(L));
    }catch(e){}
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
          src.bonus=0;
        }
      });
    }catch(e){}
  }

  function patchScorePipeline(){
    if(typeof dayStats!=='function') return false;
    if(dayStats.__guard76) return true;
    var _ds=dayStats;
    dayStats=function(k){
      var st=_ds.apply(this, arguments)||{};
      try{ st._bonus=getBonus(k); }catch(e){}
      return st;
    };
    dayStats.__raw=_ds;
    dayStats.__guard76=true;

    if(typeof score==='function' && !score.__guard76){
      var _sc=score;
      score=function(st){
        return (_sc.apply(this, arguments)||0)+((st && Number(st._bonus))||0);
      };
      score.__raw=_sc;
      score.__guard76=true;
    }

    function weekWithBonus(){
      var t=0;
      try{ for(var i=0;i<7;i++) t+=dayScore(addDays(todayKey(),-i)); }catch(e){}
      return t;
    }
    function totalWithBonus(){
      var t=0;
      try{ Object.keys((S&&S.days)||{}).forEach(function(k){ t+=dayScore(k); }); }catch(e){}
      return t;
    }
    function availWithBonus(){
      var spent=0;
      try{ (S.claims||[]).forEach(function(c){ spent+=(c.c||0); }); }catch(e){}
      return Math.max(0, totalWithBonus()-spent);
    }
    try{
      weekScore=weekWithBonus; weekScore.__guard76=true;
      window.safeWeekScore=weekWithBonus;
      availablePoints=availWithBonus; availablePoints.__guard76=true;
      window.safeAvailable=availWithBonus;
      window.safeTotalScore=totalWithBonus;
      dayTotal=function(k){ return dayScore(k||todayKey()); };
    }catch(e){}
    return true;
  }

  function adjustBlockHtml(){
    var today=(typeof todayKey==='function')?todayKey():'';
    var w=0,a=0;
    try{ w=typeof weekScore==='function'?weekScore():0; }catch(e){}
    try{ a=typeof availablePoints==='function'?availablePoints():0; }catch(e){}
    var h='';
    h+='<section class="card score-adjust-card" id="scoreAdjustCard">';
    h+='<div class="card-h"><h2>\u270f\ufe0f \u0627\u0635\u0644\u0627\u062d \u062f\u0633\u062a\u06cc \u0627\u0645\u062a\u06cc\u0627\u0632 (\u0648\u0627\u0644\u062f\u06cc\u0646)</h2></div>';
    h+='<p class="muted" style="font-size:12px;line-height:1.6;margin:0 0 8px">\u0627\u0645\u062a\u06cc\u0627\u0632 \u0631\u0648\u06cc \u0647\u0645\u0627\u0646 \u0631\u0648\u0632 \u062b\u0628\u062a \u0645\u06cc\u200c\u0634\u0648\u062f \u0648 \u062f\u0631 \u0647\u0641\u062a\u0647\u060c \u0645\u0627\u0647 \u0648 \u0633\u062a\u0627\u0631\u0647\u200c\u0647\u0627\u06cc \u0642\u0627\u0628\u0644 \u062e\u0631\u062c \u062d\u0633\u0627\u0628 \u0645\u06cc\u200c\u06af\u0631\u062f\u062f.</p>';
    h+='<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center">';
    h+='<label style="font-weight:700">\u0631\u0648\u0632 <input type="date" id="adjDate" value="'+today+'" style="border:1.5px solid var(--line);border-radius:12px;padding:8px;min-height:40px"></label>';
    h+='<label style="font-weight:700">\u0627\u0645\u062a\u06cc\u0627\u0632 <input type="number" id="adjPts" value="5" step="1" style="width:90px;border:1.5px solid var(--line);border-radius:12px;padding:8px;min-height:40px"></label>';
    h+='</div>';
    h+='<div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap">';
    h+='<button type="button" class="btn" data-act="adj-score" data-dir="1" style="background:linear-gradient(135deg,#8B5CF6,#6366F1)">\uff0b \u0627\u0641\u0632\u0648\u062f\u0646</button>';
    h+='<button type="button" class="btn" data-act="adj-score" data-dir="-1" style="background:linear-gradient(135deg,#F97316,#EF4444)">\u2212 \u06a9\u0645 \u06a9\u0631\u062f\u0646</button>';
    h+='</div>';
    h+='<div id="adjLive" style="margin-top:8px;font-size:12px;font-weight:800;color:var(--accent-deep)">\u0627\u0645\u062a\u06cc\u0627\u0632 \u0627\u06cc\u0646 \u0647\u0641\u062a\u0647: '+fa(w)+' \u00b7 \u0642\u0627\u0628\u0644 \u062e\u0631\u062c: '+fa(a)+'</div>';
    var log=(S.bonusLog||[]).slice(0,6);
    if(log.length){
      h+='<div style="font-size:11px;color:var(--muted);margin-top:8px;max-height:80px;overflow:auto">';
      log.forEach(function(x){
        h+='<div>'+(x.dir>0?'\uff0b':'\u2212')+' '+fa(Math.abs(x.pts))+' \u00b7 '+x.k+' \u00b7 '+(x.at?new Date(x.at).toLocaleString('fa-IR'):'')+'</div>';
      });
      h+='</div>';
    }
    h+='</section>';
    return h;
  }

  function isParentDev(){
    try{ if(typeof window.isParent==='boolean' && window.isParent) return true; }catch(e){}
    try{
      if(typeof deviceRole!=='undefined' && deviceRole==='parent') return true;
      var r=localStorage.getItem('daftar-device-role-v2')||localStorage.getItem('daftar-device-role')||'';
      return r==='parent';
    }catch(e){ return false; }
  }

  function patchSettingsView(){
    if(typeof settingsView!=='function') return false;
    if(settingsView.__guard76) return true;
    var _sv=settingsView;
    settingsView=function(){
      var html=_sv.apply(this, arguments)||'';
      try{
        if(isParentDev() && html.indexOf('scoreAdjustCard')<0){
          var block=adjustBlockHtml();
          if(html.indexOf('</section>')>=0){
            html=html.replace('</section>', '</section>'+block);
          }else{
            html=block+html;
          }
        }
      }catch(e){}
      return html;
    };
    settingsView.__guard76=true;
    return true;
  }

  function updateLiveOnly(){
    try{
      var live=document.getElementById('adjLive');
      if(!live) return;
      var w=typeof weekScore==='function'?weekScore():0;
      var a=typeof availablePoints==='function'?availablePoints():0;
      live.textContent='\u0627\u0645\u062a\u06cc\u0627\u0632 \u0627\u06cc\u0646 \u0647\u0641\u062a\u0647: '+fa(w)+' \u00b7 \u0642\u0627\u0628\u0644 \u062e\u0631\u062c: '+fa(a);
    }catch(e){}
  }

  function applyAdjust(dir){
    try{
      lockEdit(5000);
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
      updateLiveOnly();
      if(typeof showToast==='function'){
        var w=typeof weekScore==='function'?weekScore():0;
        var a=typeof availablePoints==='function'?availablePoints():0;
        showToast((delta>0?'+':'')+fa(delta)+' \u00b7 \u0647\u0641\u062a\u0647: '+fa(w)+' \u00b7 \u0642\u0627\u0628\u0644 \u062e\u0631\u062c: '+fa(a));
      }
    }catch(e){ console.log('adjust error', e); }
  }

  document.addEventListener('click', function(e){
    var t=e.target && e.target.closest && e.target.closest('[data-act="adj-score"]');
    if(!t) return;
    e.preventDefault();
    e.stopPropagation();
    applyAdjust(Number(t.getAttribute('data-dir')||1));
  }, true);

  document.addEventListener('focusin', function(e){
    try{
      var t=e.target;
      if(!t) return;
      if(t.id==='adjDate'||t.id==='adjPts'||(t.closest&&t.closest('#scoreAdjustCard'))){
        lockEdit(20000);
      }
      if((t.tagName==='INPUT'||t.tagName==='TEXTAREA') && typeof view!=='undefined' && view==='settings'){
        lockEdit(15000);
      }
    }catch(e){}
  }, true);

  document.addEventListener('focusout', function(){
    try{ lockEdit(1500); }catch(e){}
  }, true);

  function patchRender(){
    if(typeof render!=='function') return false;
    if(render.__guard76) return true;
    var _r=render;
    render=function(){
      if(isEditingScore()){
        pendingRender=true;
        return;
      }
      try{ patchScorePipeline(); migrateBonusKeys(); }catch(e){}
      var out=_r.apply(this, arguments);
      try{ snapshotDays(); }catch(e){}
      return out;
    };
    render.__guard76=true;
    return true;
  }

  function patchPull(){
    try{
      var a=window.__sarinaSync;
      if(!a||a.__guard76) return !!a;
      function after(){
        try{
          migrateBonusKeys();
          patchScorePipeline();
          snapshotDays();
          if(!isEditingScore()) updateLiveOnly();
        }catch(e){}
      }
      if(typeof a.pullSilent==='function'){
        var _ps=a.pullSilent.bind(a);
        a.pullSilent=function(){
          if(isEditingScore()) return Promise.resolve();
          var ret=_ps();
          try{ Promise.resolve(ret).then(after).catch(after); }catch(e){ setTimeout(after,300); }
          return ret;
        };
      }
      if(typeof a.pull==='function'){
        var _p=a.pull.bind(a);
        a.pull=function(showMsg){
          if(isEditingScore() && !showMsg) return Promise.resolve();
          var ret=_p(showMsg);
          try{ Promise.resolve(ret).then(after).catch(after); }catch(e){ setTimeout(after,300); }
          return ret;
        };
      }
      a.__guard76=true;
      return true;
    }catch(e){ return false; }
  }

  setInterval(function(){
    try{
      if(pendingRender && !isEditingScore()){
        pendingRender=false;
        if(typeof render==='function') render();
      }
      snapshotDays();
    }catch(e){}
  }, 2000);

  var n=0;
  (function wait(){
    n++;
    patchScorePipeline();
    migrateBonusKeys();
    patchSettingsView();
    patchRender();
    patchPull();
    if(n<60) setTimeout(wait, 120);
  })();

  console.log('score-guard-v76 active');
})();
