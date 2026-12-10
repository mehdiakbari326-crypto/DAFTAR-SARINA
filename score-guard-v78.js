/* score-guard-v78.1 — absolute adjust, no double-count, sticky local */
(function(){
  if(window.__scoreGuard78) return;
  window.__scoreGuard78=true;

  var lastAdjustAt=0;
  var editLockUntil=0;
  var adjusting=false;
  var pipelineDone=false;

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

  function store(){
    if(!window.S) return {};
    if(!S.bonusByDay || typeof S.bonusByDay!=='object') S.bonusByDay={};
    return S.bonusByDay;
  }

  function getBonus(k){
    k=normKey(k);
    try{
      var sticky=window.__bonusSticky&&window.__bonusSticky[k];
      if(sticky && sticky.until>Date.now()) return Number(sticky.val)||0;
      var a=Number(store()[k]||0)||0;
      var b=Number((((S.days||{})[k]||{}).bonus)||0)||0;
      return Math.max(a,b);
    }catch(e){ return 0; }
  }

  function setBonusAbsolute(k, val){
    k=normKey(k);
    val=Math.round(Number(val)||0);
    if(val>5000) val=5000;
    if(val<-5000) val=-5000;
    store()[k]=val;
    S.days=S.days||{};
    S.days[k]=S.days[k]||{tasks:{},notes:[],behaviors:{}};
    if(val) S.days[k].bonus=val;
    else {
      try{ delete S.days[k].bonus; }catch(e){ S.days[k].bonus=0; }
    }
  }

  function restoreBonusesOntoDays(){
    try{
      if(!window.S) return;
      var st=store();
      var sticky=window.__bonusSticky||{};
      Object.keys(sticky).forEach(function(k){
        if(sticky[k] && sticky[k].until>Date.now()){
          st[k]=sticky[k].val;
          S.days[k]=S.days[k]||{tasks:{},notes:[],behaviors:{}};
          S.days[k].bonus=sticky[k].val;
        }
      });
      Object.keys(S.days||{}).forEach(function(k){
        var nk=normKey(k);
        if(sticky[nk] && sticky[nk].until>Date.now()) return;
        var b=Number(((S.days[k]||{}).bonus)||0)||0;
        if(b) st[nk]=Math.max(Number(st[nk]||0)||0, b);
      });
      Object.keys(st).forEach(function(k){
        var b=Number(st[k]||0)||0;
        if(!b) return;
        S.days[k]=S.days[k]||{tasks:{},notes:[],behaviors:{}};
        var cur=Number(S.days[k].bonus||0)||0;
        if(b>cur) S.days[k].bonus=b;
      });
    }catch(e){}
  }

  function baseDayScore(k){
    k=normKey(k);
    try{
      if(typeof dayStats!=='function') return 0;
      var rawDs=dayStats.__raw||dayStats;
      var st=rawDs.call(null,k)||{};
      var clean={};
      Object.keys(st).forEach(function(key){
        if(key==='_bonus'||key==='bonus') return;
        clean[key]=st[key];
      });
      var rawSc=(typeof score==='function' && score.__raw)?score.__raw:null;
      if(rawSc) return Number(rawSc.call(null, clean))||0;
      if(typeof score==='function'){
        return Number(score.call(null, clean))||0;
      }
    }catch(e){}
    return 0;
  }

  function dayScore(k){
    return baseDayScore(k)+getBonus(k);
  }

  function weekWithBonus(){
    var t=0;
    try{
      var tk=typeof todayKey==='function'?todayKey():new Date().toISOString().slice(0,10);
      for(var i=0;i<7;i++){
        var dk=typeof addDays==='function'?addDays(tk,-i):tk;
        t+=dayScore(dk);
      }
    }catch(e){}
    return t;
  }

  function totalWithBonus(){
    var t=0, seen={};
    try{
      Object.keys((S&&S.days)||{}).forEach(function(k){
        var nk=normKey(k); if(seen[nk]) return; seen[nk]=1; t+=dayScore(nk);
      });
      Object.keys(store()).forEach(function(k){
        if(seen[k]) return; seen[k]=1; t+=dayScore(k);
      });
    }catch(e){}
    return t;
  }

  function availWithBonus(){
    var spent=0;
    try{ (S.claims||[]).forEach(function(c){ spent+=(Number(c.c)||0); }); }catch(e){}
    return Math.max(0, totalWithBonus()-spent);
  }

  function patchScorePipeline(){
    if(pipelineDone) return true;
    if(typeof dayStats!=='function') return false;
    var _ds=dayStats.__raw||dayStats;
    dayStats=function(k){
      var st=_ds.apply(this,arguments)||{};
      try{ st._bonus=getBonus(k); }catch(e){}
      return st;
    };
    dayStats.__raw=_ds;

    if(typeof score==='function'){
      var _sc=score.__raw||score;
      score=function(st){
        return (_sc.apply(this,arguments)||0)+((st&&Number(st._bonus))||0);
      };
      score.__raw=_sc;
    }
    try{
      weekScore=weekWithBonus;
      availablePoints=availWithBonus;
      window.safeWeekScore=weekWithBonus;
      window.safeAvailable=availWithBonus;
      window.safeTotalScore=totalWithBonus;
      dayTotal=function(k){ return dayScore(k||(typeof todayKey==='function'?todayKey():'')); };
    }catch(e){}
    pipelineDone=true;
    return true;
  }

  function forcePushOnce(){
    try{ if(typeof lsSave==='function') lsSave(); }catch(e){}
    try{ localStorage.setItem('daftar-sarina-v9', JSON.stringify(S)); }catch(e){}
    try{
      if(window.__sarinaCoreSync && window.__sarinaCoreSync.push)
        return window.__sarinaCoreSync.push();
    }catch(e){}
    try{
      if(window.__sarinaSync && window.__sarinaSync.push)
        return window.__sarinaSync.push();
    }catch(e){}
  }

  function isEditingScore(){
    try{
      var ae=document.activeElement;
      if(!ae) return Date.now()<editLockUntil;
      if(ae.id==='adjDate'||ae.id==='adjPts') return true;
      if(ae.closest&&ae.closest('#scoreAdjustCard')) return true;
    }catch(e){}
    return Date.now()<editLockUntil;
  }

  function refreshLive(){
    try{
      var w=weekWithBonus(), a=availWithBonus();
      var live=document.getElementById('adjLive');
      if(live) live.textContent='\u0627\u0645\u062a\u06cc\u0627\u0632 \u0627\u06cc\u0646 \u0647\u0641\u062a\u0647: '+fa(w)+' \u00b7 \u0642\u0627\u0628\u0644 \u062e\u0631\u062c: '+fa(a);
    }catch(e){}
  }

  function adjustBlockHtml(){
    var today='';
    try{ today=typeof todayKey==='function'?todayKey():new Date().toISOString().slice(0,10); }catch(e){}
    var w=0,a=0;
    try{ w=weekWithBonus(); a=availWithBonus(); }catch(e){}
    var h='';
    h+='<section id="scoreAdjustCard" class="card" style="margin-top:12px;border:2px solid var(--accent-soft)">';
    h+='<div style="font-weight:900;font-size:16px;margin-bottom:6px">\u270f\ufe0f \u0627\u0635\u0644\u0627\u062d \u062f\u0633\u062a\u06cc \u0627\u0645\u062a\u06cc\u0627\u0632 (\u0648\u0627\u0644\u062f\u06cc\u0646)</div>';
    h+='<div class="muted" style="font-size:12px;margin-bottom:8px">\u0647\u0631 \u0641\u0634\u0627\u0631 \u062f\u06a9\u0645\u0647 \u0641\u0642\u0637 \u06cc\u06a9\u200c\u0628\u0627\u0631 (\u062d\u062f\u0627\u06a9\u062b\u0631 \u06f1\u06f0\u06f0).</div>';
    h+='<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">';
    h+='<label style="font-weight:700">\u0631\u0648\u0632 <input type="date" id="adjDate" value="'+today+'" style="border:1.5px solid var(--line);border-radius:12px;padding:8px;min-height:40px"></label>';
    h+='<label style="font-weight:700">\u0627\u0645\u062a\u06cc\u0627\u0632 <input type="number" id="adjPts" value="10" step="1" min="1" max="100" style="width:90px;border:1.5px solid var(--line);border-radius:12px;padding:8px;min-height:40px"></label>';
    h+='</div>';
    h+='<div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap">';
    h+='<button type="button" class="btn" data-act="adj-score" data-dir="1" style="background:linear-gradient(135deg,#8B5CF6,#6366F1)">\uff0b \u0627\u0641\u0632\u0648\u062f\u0646</button>';
    h+='<button type="button" class="btn" data-act="adj-score" data-dir="-1" style="background:linear-gradient(135deg,#F97316,#EF4444)">\u2212 \u06a9\u0645 \u06a9\u0631\u062f\u0646</button>';
    h+='</div>';
    h+='<div id="adjLive" style="margin-top:8px;font-size:13px;font-weight:800;color:var(--accent-deep)">\u0627\u0645\u062a\u06cc\u0627\u0632 \u0627\u06cc\u0646 \u0647\u0641\u062a\u0647: '+fa(w)+' \u00b7 \u0642\u0627\u0628\u0644 \u062e\u0631\u062c: '+fa(a)+'</div>';
    var log=(S.bonusLog||[]).slice(0,6);
    if(log.length){
      h+='<div style="font-size:11px;color:var(--muted);margin-top:8px;max-height:80px;overflow:auto">';
      log.forEach(function(x){
        var line=(x.dir>0?'\uff0b':'\u2212')+' '+fa(Math.abs(x.pts))+' \u00b7 '+x.k;
        if(x.before!=null) line+=' ('+fa(x.before)+'\u2192'+fa(x.after)+')';
        h+='<div>'+line+'</div>';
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
      var r=localStorage.getItem('daftar-device-role-v2')||'';
      return r==='parent';
    }catch(e){ return false; }
  }

  function patchSettingsView(){
    if(typeof settingsView!=='function') return false;
    if(settingsView.__guard78) return true;
    var _sv=settingsView.__raw||settingsView;
    settingsView=function(){
      var html=_sv.apply(this,arguments)||'';
      try{
        if(isParentDev() && html.indexOf('scoreAdjustCard')<0){
          var block=adjustBlockHtml();
          if(html.indexOf('</section>')>=0) html=html.replace('</section>','</section>'+block);
          else html=block+html;
        }
      }catch(e){}
      return html;
    };
    settingsView.__raw=_sv;
    settingsView.__guard78=true;
    return true;
  }

  function applyAdjust(dir){
    if(adjusting) return;
    var now=Date.now();
    if(now-lastAdjustAt<2500){
      if(typeof showToast==='function') showToast('\u0644\u0637\u0641\u0627\u064b \u06f2 \u062b\u0627\u0646\u06cc\u0647 \u0635\u0628\u0631 \u06a9\u0646\u06cc\u062f');
      return;
    }
    adjusting=true;
    lastAdjustAt=now;
    editLockUntil=now+8000;
    try{
      patchScorePipeline();
      var dateEl=document.getElementById('adjDate');
      var ptsEl=document.getElementById('adjPts');
      var k=normKey((dateEl&&dateEl.value)||(typeof todayKey==='function'?todayKey():''));
      var rawPts=ptsEl&&ptsEl.value;
      var pts=Math.round(Number(String(rawPts||'').replace(/[^\d.\-]/g,''))||0);
      if(pts>100) pts=100;
      if(pts<1) pts=0;
      if(!k||!pts){
        if(typeof showToast==='function') showToast('\u0631\u0648\u0632 \u0648 \u0627\u0645\u062a\u06cc\u0627\u0632 \u0631\u0627 \u0645\u0634\u062e\u0635 \u06a9\u0646\u06cc\u062f');
        adjusting=false;
        return;
      }
      var delta=dir*Math.abs(pts);
      var before=getBonus(k);
      var after=before+delta;
      setBonusAbsolute(k, after);
      window.__bonusSticky=window.__bonusSticky||{};
      window.__bonusSticky[k]={val:after, until:Date.now()+15000};

      S.bonusLog=S.bonusLog||[];
      S.bonusLog.unshift({k:k, pts:Math.abs(pts), dir:dir, at:Date.now(), before:before, after:after});
      if(S.bonusLog.length>40) S.bonusLog=S.bonusLog.slice(0,40);

      forcePushOnce();
      refreshLive();
      if(typeof showToast==='function'){
        showToast('\u0631\u0648\u0632 '+k+': '+fa(before)+' \u2192 '+fa(after)+' (\u0394'+(delta>0?'+':'')+fa(delta)+')');
      }
      setTimeout(function(){
        restoreBonusesOntoDays();
        refreshLive();
        if(!isEditingScore()){
          try{ window.__sarinaForceRender=true; if(typeof render==='function') render(); }catch(e){}
        }
        adjusting=false;
      }, 400);
    }catch(e){
      adjusting=false;
      console.log('adjust error', e);
    }
  }

  document.addEventListener('click', function(e){
    var t=e.target && e.target.closest && e.target.closest('[data-act="adj-score"]');
    if(!t) return;
    e.preventDefault();
    e.stopPropagation();
    if(e.stopImmediatePropagation) e.stopImmediatePropagation();
    applyAdjust(Number(t.getAttribute('data-dir')||1));
  }, true);

  document.addEventListener('focusin', function(e){
    try{
      var t=e.target;
      if(t&&(t.id==='adjDate'||t.id==='adjPts'||(t.closest&&t.closest('#scoreAdjustCard'))))
        editLockUntil=Date.now()+20000;
    }catch(e){}
  }, true);

  function patchCoreMerge(){
    try{
      var core=window.__sarinaCoreSync;
      if(!core||core.__bonus78) return !!core;
      if(typeof core.mergeDocuments==='function'){
        var _md=core.mergeDocuments;
        core.mergeDocuments=function(remote, local){
          var out=_md.apply(this, arguments);
          try{
            var rb=(remote&&remote.bonusByDay)||{};
            var lb=(local&&local.bonusByDay)||store();
            var merged={};
            Object.keys(rb).forEach(function(k){ merged[k]=Number(rb[k]||0)||0; });
            Object.keys(lb).forEach(function(k){
              merged[k]=Math.max(Number(merged[k]||0)||0, Number(lb[k]||0)||0);
            });
            var sticky=window.__bonusSticky||{};
            Object.keys(sticky).forEach(function(k){
              if(sticky[k] && sticky[k].until>Date.now()) merged[k]=sticky[k].val;
            });
            out.bonusByDay=merged;
            out.days=out.days||{};
            Object.keys(merged).forEach(function(k){
              if(!merged[k]) return;
              out.days[k]=out.days[k]||{tasks:{},notes:[],behaviors:{}};
              out.days[k].bonus=Math.max(Number(out.days[k].bonus||0)||0, merged[k]);
            });
          }catch(e){}
          return out;
        };
      }
      core.__bonus78=true;
      return true;
    }catch(e){ return false; }
  }

  function wrapRender(){
    if(typeof render!=='function'||render.__guard78) return;
    var _r=render;
    render=function(){
      if(isEditingScore()) return;
      restoreBonusesOntoDays();
      return _r.apply(this, arguments);
    };
    render.__guard78=true;
  }

  setInterval(function(){
    try{
      if(!window.S) return;
      restoreBonusesOntoDays();
      if(!pipelineDone) patchScorePipeline();
      patchCoreMerge();
    }catch(e){}
  }, 4000);

  function boot(){
    patchScorePipeline();
    patchSettingsView();
    patchCoreMerge();
    wrapRender();
    restoreBonusesOntoDays();
  }

  var n=0;
  (function wait(){
    n++;
    boot();
    if(n<40) setTimeout(wait, 150);
  })();

  window.__scoreGuard78api={
    getBonus:getBonus,
    setBonus:setBonusAbsolute,
    dayScore:dayScore,
    baseDayScore:baseDayScore,
    week:weekWithBonus,
    total:totalWithBonus,
    avail:availWithBonus
  };
  console.log('score-guard-v78.1: absolute adjust + sticky + no double-count');
})();
