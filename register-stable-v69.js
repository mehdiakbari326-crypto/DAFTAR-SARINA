/* register-stable-v69: stop shake on mark + never-sticky toast */
(function(){
  var lastY = 0;
  var lastUserAt = 0;
  var toastTimer = null;
  var restoreTimer = null;

  function css(){
    if(document.getElementById('reg-stable-v69-css')) return;
    var st=document.createElement('style');
    st.id='reg-stable-v69-css';
    st.textContent=[
      '#regToastV69{',
      '  position:fixed;left:50%;bottom:92px;transform:translateX(-50%);',
      '  z-index:200000;max-width:88vw;padding:10px 18px;border-radius:999px;',
      '  background:#2D1B4E;color:#fff;font-weight:800;font-size:13px;',
      '  box-shadow:0 10px 28px rgba(45,27,78,.28);pointer-events:none;',
      '  opacity:0;transition:opacity .18s ease, transform .18s ease;',
      '  text-align:center;line-height:1.4;',
      '}',
      '#regToastV69.on{opacity:1;transform:translateX(-50%) translateY(0)}',
      '#regToastV69.off{opacity:0;transform:translateX(-50%) translateY(8px)}',
      '.toast{display:none!important;visibility:hidden!important;opacity:0!important}',
      'button.ok,button.no,.beh-item button, [data-act="mark"], [data-act="mark-beh"]{',
      '  transform:none!important;',
      '}'
    ].join('');
    document.head.appendChild(st);
  }

  function ensureToastEl(){
    var el=document.getElementById('regToastV69');
    if(el) return el;
    el=document.createElement('div');
    el.id='regToastV69';
    el.className='off';
    document.body.appendChild(el);
    return el;
  }

  function floatingToast(msg){
    css();
    var el=ensureToastEl();
    el.textContent=String(msg||'\u062b\u0628\u062a \u0634\u062f');
    el.className='on';
    if(toastTimer) clearTimeout(toastTimer);
    toastTimer=setTimeout(function(){
      el.className='off';
      try{ if(typeof toastMsg!=='undefined') toastMsg=''; }catch(e){}
      try{
        document.querySelectorAll('.toast').forEach(function(n){ n.remove(); });
      }catch(e){}
    }, 1800);
  }

  function markUser(){
    lastUserAt=Date.now();
    try{ lastY=window.scrollY||document.documentElement.scrollTop||0; }catch(e){}
  }

  function restoreScroll(){
    try{
      var y=lastY||0;
      if(Math.abs((window.scrollY||0)-y)>1){
        window.scrollTo(0, y);
      }
    }catch(e){}
  }

  function scheduleRestore(){
    restoreScroll();
    if(restoreTimer) clearTimeout(restoreTimer);
    requestAnimationFrame(function(){
      restoreScroll();
      requestAnimationFrame(restoreScroll);
    });
    restoreTimer=setTimeout(restoreScroll, 40);
    setTimeout(restoreScroll, 120);
    setTimeout(restoreScroll, 280);
  }

  function patchToast(){
    if(typeof showToast!=='function') return false;
    if(showToast.__reg69) return true;
    showToast=function(msg){
      try{ if(typeof toastMsg!=='undefined') toastMsg=''; }catch(e){}
      floatingToast(msg);
      return;
    };
    showToast.__reg69=true;
    return true;
  }

  function patchRender(){
    if(typeof render!=='function') return false;
    if(render.__reg69) return true;
    var _r=render;
    render=function(){
      var recent= (Date.now()-lastUserAt) < 3000;
      if(recent){
        try{ lastY=window.scrollY||document.documentElement.scrollTop||lastY||0; }catch(e){}
      }
      try{ if(typeof toastMsg!=='undefined') toastMsg=''; }catch(e){}
      var out=_r.apply(this, arguments);
      if(recent) scheduleRestore();
      setTimeout(function(){
        try{
          document.querySelectorAll('.toast').forEach(function(n){ n.remove(); });
        }catch(e){}
      }, 0);
      return out;
    };
    render.__reg69=true;
    return true;
  }

  function paintButtonState(btn){
    try{
      if(!btn) return;
      var act=btn.getAttribute('data-act');
      var s=btn.getAttribute('data-s');
      var card=btn.closest('.beh-item, .sh-task, .card, [class*="task"]')||btn.parentElement;
      if(!card) return;
      card.querySelectorAll('button.ok,button.no,[data-act="mark"],[data-act="mark-beh"]').forEach(function(b){
        b.setAttribute('aria-pressed','false');
        b.classList.remove('on');
      });
      btn.setAttribute('aria-pressed','true');
      btn.classList.add('on');
      if(act==='mark-beh' || act==='mark'){
        card.classList.remove('s-done','s-missed','done','missed');
        if(s==='done') card.classList.add('s-done','done');
        if(s==='missed') card.classList.add('s-missed','missed');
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
      if(a==='mark' || a==='mark-beh' || a==='claim' || a==='approve' || a==='reject' ||
         a==='approve-all' || a==='reject-all' || a==='log-health' || a==='day'){
        paintButtonState(t);
        scheduleRestore();
      }
    }, true);
    document.addEventListener('touchstart', function(){ markUser(); }, {passive:true, capture:true});
  }catch(e){}

  setInterval(function(){
    try{
      document.querySelectorAll('.toast').forEach(function(n){ n.remove(); });
      if(typeof toastMsg!=='undefined' && toastMsg){
        var el=document.getElementById('regToastV69');
        if(!el || el.className!=='on'){
          toastMsg='';
        }
      }
    }catch(e){}
  }, 2000);

  css();
  var tries=0;
  (function wait(){
    tries++;
    var a=patchToast();
    var b=patchRender();
    if(a&&b) return;
    if(tries<60) setTimeout(wait, 100);
  })();

  console.log('register-stable-v69 active');
})();
