/* stable-ui-v85 — Phase 1: stop jump storm (parent + Sarina tablet)
 *
 * Root cause: 4+ independent pull loops each call render() every 2–8s,
 * full DOM rebuild → scroll jump in all modes.
 *
 * This file MUST load LAST. It:
 *  1) Single pull cadence (12s, only when visible, not while typing)
 *  2) render() only when content signature changes OR user action
 *  3) Scroll restore after any allowed render
 *  4) Neutralizes competing force-render from older overlays
 */
(function(){
  if(window.__stableUi85) return;
  window.__stableUi85=true;

  var lastSig='';
  var lastRenderAt=0;
  var userUntil=0;
  var pullBusy=false;

  function markUser(){ userUntil=Date.now()+2500; }
  try{
    document.addEventListener('click', markUser, true);
    document.addEventListener('touchstart', markUser, true);
    document.addEventListener('keydown', markUser, true);
    document.addEventListener('focusin', markUser, true);
  }catch(e){}

  function isTyping(){
    try{
      var ae=document.activeElement;
      if(!ae) return false;
      var t=ae.tagName;
      if(t==='INPUT'||t==='TEXTAREA'||t==='SELECT') return true;
      if(ae.isContentEditable) return true;
    }catch(e){}
    return false;
  }

  function contentSig(){
    try{
      if(typeof S==='undefined'||!S) return '';
      var days=S.days||{};
      var keys=Object.keys(days).sort().slice(-10);
      var dayBits=keys.map(function(k){
        var d=days[k]||{};
        return k+':'+JSON.stringify(d.tasks||{})+':'+JSON.stringify(d.behaviors||{})+':b'+(d.bonus||0);
      }).join('|');
      return [
        (S.tasks||[]).length,
        (S.pendingChanges||[]).length,
        (S.claims||[]).length,
        S.goal,
        dayBits,
        JSON.stringify(S.bonusByDay||{}),
        (S.theme||'')
      ].join('::');
    }catch(e){ return String(Date.now()); }
  }

  function getScrollY(){
    try{ return window.scrollY||document.documentElement.scrollTop||0; }catch(e){ return 0; }
  }
  function setScrollY(y){
    try{
      requestAnimationFrame(function(){
        try{ window.scrollTo(0, y); }catch(e){}
      });
    }catch(e){}
  }

  function patchRender(){
    if(typeof render!=='function') return false;
    if(render.__stable85) return true;
    var _r=render;
    render=function(){
      var now=Date.now();
      var forced=false;
      try{
        forced=!!window.__sarinaForceRender;
        window.__sarinaForceRender=false;
      }catch(e){}

      if(isTyping() && !forced) return;

      var sig=contentSig();
      var userDriven=now<userUntil;
      var changed=sig!==lastSig;

      if(!userDriven && !forced){
        if(!changed) return;
        if(lastRenderAt && (now-lastRenderAt)<4000) return;
      }
      if(userDriven && !changed && lastRenderAt && (now-lastRenderAt)<300) return;

      var y=getScrollY();
      var out=_r.apply(this, arguments);
      lastSig=sig;
      lastRenderAt=now;
      if(y>8) setScrollY(y);
      return out;
    };
    render.__stable85=true;
    try{ render.__gate76=true; }catch(e){}
    return true;
  }

  function doPull(){
    if(pullBusy) return;
    if(document.visibilityState==='hidden') return;
    if(isTyping()) return;
    if(Date.now()<userUntil) return;
    pullBusy=true;
    var p=Promise.resolve(false);
    try{
      if(window.__sarinaSync && window.__sarinaSync.pull)
        p=window.__sarinaSync.pull();
      else if(window.__sarinaCoreSync && window.__sarinaCoreSync.pull)
        p=window.__sarinaCoreSync.pull({render:false});
    }catch(e){}
    Promise.resolve(p).then(function(){
      pullBusy=false;
      try{
        var sig=contentSig();
        if(sig!==lastSig && typeof render==='function') render();
      }catch(e){}
    }).catch(function(){ pullBusy=false; });
  }

  function disarmSpam(){
    try{ window.__sarinaForceRender=false; }catch(e){}
  }

  setInterval(function(){
    disarmSpam();
    patchRender();
    doPull();
  }, 12000);

  var n=0;
  (function boot(){
    n++;
    patchRender();
    if(n===3) doPull();
    if(n<25) setTimeout(boot, 150);
  })();

  document.addEventListener('click', function(e){
    var t=e.target && e.target.closest && e.target.closest('[data-act]');
    if(!t) return;
    var a=t.getAttribute('data-act');
    if(!a) return;
    markUser();
    setTimeout(function(){
      try{
        lastSig='';
        if(typeof render==='function') render();
      }catch(err){}
    }, 400);
  }, true);

  console.log('stable-ui-v85: single pull + content-gated render (phase 1)');
})();
