/* register-stable-v70: kill sticky toast + no flicker after mark (lock pull-render) */
(function(){
  var lastY = 0;
  var lastUserAt = 0;
  var toastTimer = null;
  var toastHardTimer = null;
  var toastShownAt = 0;
  var markLockUntil = 0;
  var restoreTimer = null;

  try{ window.__sarinaMarkLockUntil = 0; }catch(e){}

  function css(){
    if(document.getElementById('reg-stable-v70-css')) return;
    var st=document.createElement('style');
    st.id='reg-stable-v70-css';
    st.textContent=[
      '#regToastV70{',
      '  position:fixed;left:50%;bottom:96px;transform:translateX(-50%);',
      '  z-index:2147483000;max-width:88vw;padding:10px 18px;border-radius:999px;',
      '  background:#2D1B4E;color:#fff;font-weight:800;font-size:13px;',
      '  box-shadow:0 10px 28px rgba(45,27,78,.28);pointer-events:none;',
      '  opacity:0;transition:opacity .15s ease;',
      '  text-align:center;line-height:1.4;',
      '}',
      '#regToastV70.on{opacity:1}',
      '#regToastV70.off{opacity:0}',
      '.toast,.Toast,.app-toast,[data-toast]{display:none!important;opacity:0!important;visibility:hidden!important;pointer-events:none!important}',
      'button.ok,button.no,.beh-item button,[data-act="mark"],[data-act="mark-beh"]{transform:none!important}'
    ].join('');
    document.head.appendChild(st);
  }

  function ensureToast(){
    var el=document.getElementById('regToastV70');
    if(el) return el;
    el=document.createElement('div');
    el.id='regToastV70';
    el.className='off';
    document.body.appendChild(el);
    return el;
  }

  function hideToast(){
    try{
      var el=document.getElementById('regToastV70');
      if(el){ el.className='off'; el.textContent=''; }
      if(typeof toastMsg!=='undefined') toastMsg='';
      document.querySelectorAll('.toast,.Toast,.app-toast').forEach(function(n){ try{n.remove();}catch(e){} });
    }catch(e){}
  }

  function floatingToast(msg){
    css();
    var el=ensureToast();
    var text=String(msg||'\u062b\u0628\u062a \u0634\u062f');
    var now=Date.now();
    if(el.className==='on' && el.textContent===text && (now-toastShownAt)<900){
      return;
    }
    el.textContent=text;
    el.className='on';
    toastShownAt=now;
    if(toastTimer) clearTimeout(toastTimer);
    if(toastHardTimer) clearTimeout(toastHardTimer);
    toastTimer=setTimeout(hideToast, 1400);
    toastHardTimer=setTimeout(hideToast, 1600);
  }

  function armMarkLock(){
    markLockUntil=Date.now()+4500;
    try{ window.__sarinaMarkLockUntil = markLockUntil; }catch(e){}
  }

  function isMarkLocked(){
    return Date.now() < markLockUntil;
  }

  function markUser(){
    lastUserAt=Date.now();
    try{ lastY=window.scrollY||document.documentElement.scrollTop||0; }catch(e){}
  }

  function restoreScroll(){
    try{
      var y=lastY||0;
      if(Math.abs((window.scrollY||0)-y)>1) window.scrollTo(0,y);
    }catch(e){}
  }

  function scheduleRestore(){
    restoreScroll();
    if(restoreTimer) clearTimeout(restoreTimer);
    requestAnimationFrame(function(){
      restoreScroll();
      requestAnimationFrame(restoreScroll);
    });
    restoreTimer=setTimeout(restoreScroll, 50);
    setTimeout(restoreScroll, 150);
    setTimeout(restoreScroll, 320);
  }

  function patchToast(){
    if(typeof showToast!=='function') return false;
    if(showToast.__reg70) return true;
    var prev=showToast;
    showToast=function(msg){
      try{ if(typeof toastMsg!=='undefined') toastMsg=''; }catch(e){}
      floatingToast(msg);
      return;
    };
    showToast.__reg70=true;
    showToast.__prev=prev;
    return true;
  }

  function patchRender(){
    if(typeof render!=='function') return false;
    if(render.__reg70) return true;
    var _r=render;
    render=function(){
      try{ if(typeof toastMsg!=='undefined') toastMsg=''; }catch(e){}
      var recent=(Date.now()-lastUserAt)<3500;
      if(recent){
        try{ lastY=window.scrollY||document.documentElement.scrollTop||lastY||0; }catch(e){}
      }
      var out=_r.apply(this, arguments);
      if(recent) scheduleRestore();
      setTimeout(function(){
        try{
          document.querySelectorAll('.toast').forEach(function(n){ n.remove(); });
        }catch(e){}
        try{ if(typeof toastMsg!=='undefined' && toastMsg){ toastMsg=''; hideToast(); } }catch(e){}
      }, 0);
      return out;
    };
    render.__reg70=true;
    return true;
  }

  function patchPullRender(){
    try{
      var a=window.__sarinaSync;
      if(!a) return false;
      if(a.__reg70pull) return true;
      if(typeof a.pullSilent==='function'){
        var _ps=a.pullSilent.bind(a);
        a.pullSilent=function(){
          if(isMarkLocked()){
            try{ window.__sarinaSkipNextRender=true; }catch(e){}
          }
          return _ps();
        };
      }
      if(typeof a.pull==='function'){
        var _p=a.pull.bind(a);
        a.pull=function(showMsg){
          if(isMarkLocked() && !showMsg){
            try{ window.__sarinaSkipNextRender=true; }catch(e){}
          }
          return _p(showMsg);
        };
      }
      a.__reg70pull=true;
      return true;
    }catch(e){ return false; }
  }

  function patchRenderSkip(){
    if(typeof render!=='function') return false;
    if(render.__reg70skip) return true;
    var _r=render;
    render=function(){
      try{
        if(window.__sarinaSkipNextRender){
          window.__sarinaSkipNextRender=false;
          if(isMarkLocked()) return;
        }
      }catch(e){}
      return _r.apply(this, arguments);
    };
    render.__reg70skip=true;
    return true;
  }

  function paintButtonState(btn){
    try{
      if(!btn) return;
      var s=btn.getAttribute('data-s');
      var card=btn.closest('.beh-item,.sh-task,.card,[class*="task"]')||btn.parentElement;
      if(!card) return;
      card.querySelectorAll('button.ok,button.no,[data-act="mark"],[data-act="mark-beh"]').forEach(function(b){
        b.setAttribute('aria-pressed','false');
      });
      btn.setAttribute('aria-pressed','true');
      card.classList.remove('s-done','s-missed','done','missed');
      if(s==='done') card.classList.add('s-done','done');
      if(s==='missed') card.classList.add('s-missed','missed');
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
        scheduleRestore();
        hideToast();
      }
      if(a==='day'){
        scheduleRestore();
      }
    }, true);
    document.addEventListener('touchstart', function(){ markUser(); }, {passive:true, capture:true});
  }catch(e){}

  setInterval(function(){
    try{
      document.querySelectorAll('.toast,.Toast').forEach(function(n){ n.remove(); });
      var el=document.getElementById('regToastV70');
      if(el && el.className==='on' && (Date.now()-toastShownAt)>1800){
        hideToast();
      }
      if(typeof toastMsg!=='undefined' && toastMsg){
        if(!el || el.className!=='on') toastMsg='';
      }
    }catch(e){}
  }, 700);

  css();
  var tries=0;
  (function wait(){
    tries++;
    patchToast();
    patchRender();
    patchRenderSkip();
    patchPullRender();
    if(tries<80) setTimeout(wait, 120);
  })();

  setInterval(function(){
    try{
      if(typeof showToast==='function' && !showToast.__reg70){
        showToast=function(msg){
          try{ if(typeof toastMsg!=='undefined') toastMsg=''; }catch(e){}
          floatingToast(msg);
        };
        showToast.__reg70=true;
      }
    }catch(e){}
    patchPullRender();
  }, 3000);

  console.log('register-stable-v70 active');
})();
