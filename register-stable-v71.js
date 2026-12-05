/* register-stable-v71: NO full-page render on mark — kills shake at source */
(function(){
  var lastY = 0;
  var lastUserAt = 0;
  var toastTimer = null;
  var toastHardTimer = null;
  var toastShownAt = 0;
  var markLockUntil = 0;
  var hardBlockUntil = 0;
  var pendingSoftRender = null;

  try{ window.__sarinaMarkLockUntil = 0; }catch(e){}

  function css(){
    if(document.getElementById('reg-stable-v71-css')) return;
    var st=document.createElement('style');
    st.id='reg-stable-v71-css';
    st.textContent=[
      '#regToastV71{',
      '  position:fixed;left:50%;bottom:96px;transform:translateX(-50%);',
      '  z-index:2147483000;max-width:88vw;padding:10px 18px;border-radius:999px;',
      '  background:#2D1B4E;color:#fff;font-weight:800;font-size:13px;',
      '  box-shadow:0 10px 28px rgba(45,27,78,.28);pointer-events:none;',
      '  opacity:0;transition:opacity .15s ease;text-align:center;line-height:1.4;',
      '}',
      '#regToastV71.on{opacity:1}',
      '#regToastV71.off{opacity:0}',
      '.toast,.Toast,.app-toast{display:none!important;opacity:0!important;visibility:hidden!important}',
      'body.reg-marking main, body.reg-marking .shell{overflow-anchor:none!important}',
      'body.reg-marking .beh-item, body.reg-marking .sh-task, body.reg-marking [data-act="mark"]{transition:none!important}',
      'button.ok,button.no,.beh-item button,[data-act="mark"],[data-act="mark-beh"]{transform:none!important}'
    ].join('');
    document.head.appendChild(st);
  }

  function ensureToast(){
    var el=document.getElementById('regToastV71');
    if(el) return el;
    el=document.createElement('div');
    el.id='regToastV71';
    el.className='off';
    document.body.appendChild(el);
    return el;
  }

  function hideToast(){
    try{
      var el=document.getElementById('regToastV71');
      if(el){ el.className='off'; el.textContent=''; }
      if(typeof toastMsg!=='undefined') toastMsg='';
      document.querySelectorAll('.toast,.Toast').forEach(function(n){ try{n.remove();}catch(e){} });
    }catch(e){}
  }

  function floatingToast(msg){
    css();
    var el=ensureToast();
    var text=String(msg||'\u062b\u0628\u062a \u0634\u062f');
    var now=Date.now();
    if(el.className==='on' && el.textContent===text && (now-toastShownAt)<800) return;
    el.textContent=text;
    el.className='on';
    toastShownAt=now;
    if(toastTimer) clearTimeout(toastTimer);
    if(toastHardTimer) clearTimeout(toastHardTimer);
    toastTimer=setTimeout(hideToast, 1200);
    toastHardTimer=setTimeout(hideToast, 1400);
  }

  function armMarkLock(){
    var now=Date.now();
    markLockUntil=now+5000;
    hardBlockUntil=now+700;
    try{ window.__sarinaMarkLockUntil = markLockUntil; }catch(e){}
    try{ document.body.classList.add('reg-marking'); }catch(e){}
    setTimeout(function(){
      try{ document.body.classList.remove('reg-marking'); }catch(e){}
    }, 800);
    if(pendingSoftRender) clearTimeout(pendingSoftRender);
    pendingSoftRender=setTimeout(function(){
      try{
        lastY=window.scrollY||document.documentElement.scrollTop||lastY||0;
        if(typeof render==='function'){
          hardBlockUntil=0;
          render();
          requestAnimationFrame(function(){
            try{ window.scrollTo(0, lastY); }catch(e){}
          });
        }
      }catch(e){}
    }, 900);
  }

  function isMarkLocked(){ return Date.now() < markLockUntil; }
  function isHardBlocked(){ return Date.now() < hardBlockUntil; }

  function markUser(){
    lastUserAt=Date.now();
    try{ lastY=window.scrollY||document.documentElement.scrollTop||0; }catch(e){}
  }

  function restoreScroll(){
    try{
      var y=lastY||0;
      if(Math.abs((window.scrollY||0)-y)>0){
        window.scrollTo(0, y);
      }
    }catch(e){}
  }

  function patchToast(){
    if(typeof showToast!=='function') return false;
    if(showToast.__reg71) return true;
    showToast=function(msg){
      try{ if(typeof toastMsg!=='undefined') toastMsg=''; }catch(e){}
      floatingToast(msg);
    };
    showToast.__reg71=true;
    return true;
  }

  function patchRender(){
    if(typeof render!=='function') return false;
    if(render.__reg71) return true;
    var _r=render;
    render=function(){
      try{ if(typeof toastMsg!=='undefined') toastMsg=''; }catch(e){}
      if(isHardBlocked()){
        return;
      }
      try{
        if(window.__sarinaSkipNextRender){
          window.__sarinaSkipNextRender=false;
          if(isMarkLocked()) return;
        }
      }catch(e){}

      var recent=(Date.now()-lastUserAt)<4000;
      if(recent){
        try{ lastY=window.scrollY||document.documentElement.scrollTop||lastY||0; }catch(e){}
      }
      var out=_r.apply(this, arguments);
      if(recent){
        restoreScroll();
        requestAnimationFrame(restoreScroll);
      }
      setTimeout(function(){
        try{ document.querySelectorAll('.toast').forEach(function(n){ n.remove(); }); }catch(e){}
      }, 0);
      return out;
    };
    render.__reg71=true;
    return true;
  }

  function patchMutDay(){
    if(typeof mutDay!=='function') return false;
    if(mutDay.__reg71) return true;
    var _m=mutDay;
    mutDay=function(k, fn){
      if(isHardBlocked() || isMarkLocked()){
        var _r=typeof render==='function'?render:null;
        if(_r){
          render=function(){};
          render.__reg71=true;
        }
        try{
          return _m.apply(this, arguments);
        }finally{
          if(_r){ render=_r; }
        }
      }
      return _m.apply(this, arguments);
    };
    mutDay.__reg71=true;
    return true;
  }

  function patchCelebrate(){
    try{
      if(typeof celebrate==='function' && !celebrate.__reg71){
        var _c=celebrate;
        celebrate=function(){
          if(isHardBlocked() || isMarkLocked()) return;
          return _c.apply(this, arguments);
        };
        celebrate.__reg71=true;
      }
    }catch(e){}
  }

  function patchPull(){
    try{
      var a=window.__sarinaSync;
      if(!a || a.__reg71pull) return !!a;
      if(typeof a.pullSilent==='function'){
        var _ps=a.pullSilent.bind(a);
        a.pullSilent=function(){
          if(isMarkLocked()) try{ window.__sarinaSkipNextRender=true; }catch(e){}
          return _ps();
        };
      }
      a.__reg71pull=true;
      return true;
    }catch(e){ return false; }
  }

  function paintButtonState(btn){
    try{
      if(!btn) return;
      var s=btn.getAttribute('data-s');
      var card=btn.closest('.beh-item,.sh-task,.card,[class*="task"]')||btn.parentElement;
      if(!card) return;
      var was=btn.getAttribute('aria-pressed')==='true';
      card.querySelectorAll('button.ok,button.no,[data-act="mark"],[data-act="mark-beh"]').forEach(function(b){
        b.setAttribute('aria-pressed','false');
        b.classList.remove('on');
      });
      if(!was){
        btn.setAttribute('aria-pressed','true');
        btn.classList.add('on');
        card.classList.remove('s-done','s-missed','done','missed');
        if(s==='done') card.classList.add('s-done','done');
        if(s==='missed') card.classList.add('s-missed','missed');
      }else{
        card.classList.remove('s-done','s-missed','done','missed');
      }
    }catch(e){}
  }

  try{
    document.addEventListener('click', function(e){
      var t=e.target && e.target.closest && e.target.closest('[data-act]');
      if(!t) return;
      var a=t.getAttribute('data-act');
      if(!a) return;
      markUser();
      if(a==='mark'||a==='mark-beh'||a==='claim'||a==='approve'||a==='reject'||
         a==='approve-all'||a==='reject-all'||a==='log-health'){
        armMarkLock();
        paintButtonState(t);
        hideToast();
        restoreScroll();
      }
    }, true);
    document.addEventListener('touchstart', function(){ markUser(); }, {passive:true, capture:true});
  }catch(e){}

  setInterval(function(){
    try{
      document.querySelectorAll('.toast,.Toast').forEach(function(n){ n.remove(); });
      var el=document.getElementById('regToastV71');
      if(el && el.className==='on' && (Date.now()-toastShownAt)>1600) hideToast();
      if(typeof toastMsg!=='undefined' && toastMsg){
        if(!el || el.className!=='on') toastMsg='';
      }
    }catch(e){}
  }, 600);

  css();
  var tries=0;
  (function wait(){
    tries++;
    patchToast();
    patchRender();
    patchMutDay();
    patchCelebrate();
    patchPull();
    if(tries<100) setTimeout(wait, 100);
  })();

  setInterval(function(){
    try{
      if(typeof showToast==='function' && !showToast.__reg71){
        showToast=function(msg){
          try{ if(typeof toastMsg!=='undefined') toastMsg=''; }catch(e){}
          floatingToast(msg);
        };
        showToast.__reg71=true;
      }
      if(typeof mutDay==='function' && !mutDay.__reg71) patchMutDay();
      if(typeof render==='function' && !render.__reg71) patchRender();
    }catch(e){}
    patchPull();
  }, 2500);

  console.log('register-stable-v71 active');
})();
