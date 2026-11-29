/* ui-stable-v40: kill scroll jump on mark — toast/mutDay without full render */
(function(){
  var LOCK = false;
  var savedY = 0;

  try{
    var st=document.createElement('style');
    st.id='ui-stable-v40-css';
    st.textContent=[
      'html,body{scroll-behavior:auto!important;overflow-anchor:none}',
      '.toast-live{position:fixed!important;bottom:86px!important;left:50%!important;transform:translateX(-50%)!important;z-index:9999!important;pointer-events:none;background:var(--ink,#2D1B4E);color:#fff;padding:10px 18px;border-radius:99px;font-weight:700;font-size:13px;max-width:90%;box-shadow:0 8px 24px rgba(0,0,0,.18)}',
      '#wxTehran,.wx-card{min-height:92px}',
      'body.scroll-lock{position:fixed;width:100%;left:0;right:0}',
      '[data-act="mark"][aria-pressed="true"],[data-act="mark-beh"][aria-pressed="true"]{box-shadow:0 0 0 2px var(--accent,#9B6DFF)}'
    ].join('');
    document.head.appendChild(st);
  }catch(e){}

  function yNow(){
    try{ return window.scrollY || window.pageYOffset || document.documentElement.scrollTop || 0; }catch(e){ return 0; }
  }
  function lockScroll(){
    savedY = yNow();
    LOCK = true;
    try{
      document.body.classList.add('scroll-lock');
      document.body.style.top = (-savedY) + 'px';
    }catch(e){}
  }
  function unlockScroll(){
    try{
      document.body.classList.remove('scroll-lock');
      document.body.style.top = '';
      window.scrollTo(0, savedY);
      requestAnimationFrame(function(){ window.scrollTo(0, savedY); });
      setTimeout(function(){ window.scrollTo(0, savedY); LOCK=false; }, 50);
    }catch(e){ LOCK=false; }
  }

  var toastTimer2 = null;
  function liveToast(msg){
    try{
      var el = document.getElementById('toastLive');
      if(!el){
        el = document.createElement('div');
        el.id = 'toastLive';
        el.className = 'toast-live';
        document.body.appendChild(el);
      }
      el.textContent = msg;
      el.style.display = 'block';
      clearTimeout(toastTimer2);
      toastTimer2 = setTimeout(function(){
        try{ el.style.display = 'none'; }catch(e){}
      }, 2200);
    }catch(e){}
  }

  function softMark(btn){
    try{
      if(!btn) return;
      var act = btn.getAttribute('data-act');
      var s = btn.getAttribute('data-s');
      var id = btn.getAttribute('data-id');
      var title = btn.getAttribute('data-title');
      var kind = btn.getAttribute('data-kind');
      var row = btn.closest('.task, .set-row, .card, li, section, div') || btn.parentElement;
      if(!row) return;
      row.querySelectorAll('[data-act="'+act+'"]').forEach(function(b){
        var same = true;
        if(id && b.getAttribute('data-id') && b.getAttribute('data-id')!==id) same=false;
        if(title && b.getAttribute('data-title') && b.getAttribute('data-title')!==title) same=false;
        if(kind && b.getAttribute('data-kind') && b.getAttribute('data-kind')!==kind) same=false;
        if(!same) return;
        var on = (b.getAttribute('data-s')===s);
        b.setAttribute('aria-pressed', on?'true':'false');
        if(on){
          b.classList.add('on');
          b.style.outline = s==='done' ? '2px solid #2E9E6A' : (s==='missed'?'2px solid #E86A4A':'2px solid var(--accent)');
        } else {
          b.classList.remove('on');
          b.style.outline = '';
        }
      });
    }catch(e){}
  }

  function patchToast(){
    try{
      window.showToast = function(msg){
        try{ if(typeof toastMsg!=='undefined') toastMsg = ''; }catch(e){}
        liveToast(msg);
      };
    }catch(e){}
  }
  patchToast();

  function patchMutDay(){
    try{
      if(typeof mutDay !== 'function') return;
      if(mutDay.__stable) return;
      var _mut = mutDay;
      mutDay = function(k, fn){
        try{
          var d = JSON.parse(JSON.stringify(typeof getDay==='function'?getDay(k):((S.days||{})[k]||{})));
          d.tasks = d.tasks || {};
          d.notes = d.notes || [];
          d.behaviors = d.behaviors || {};
          fn(d);
          if(typeof S!=='undefined'){
            S.days = S.days || {};
            S.days[k] = d;
          }
          try{ if(typeof updateStreak==='function') updateStreak(); }catch(e){}
          try{ if(typeof lsSave==='function') lsSave(); }catch(e){}
          try{ if(typeof saveProfile==='function'){
            var r = typeof render==='function' ? render : null;
            var blocked = true;
            if(r){
              render = function(){ if(blocked && LOCK) return; return r.apply(this, arguments); };
            }
            try{ saveProfile(); }finally{
              blocked = false;
              if(r) render = r;
            }
          }}catch(e){}
          try{ if(window.__sarinaSync && window.__sarinaSync.push) window.__sarinaSync.push(); }catch(e){}
        }catch(err){
          try{ return _mut(k, fn); }catch(e2){}
        }
      };
      mutDay.__stable = true;
    }catch(e){}
  }

  function patchRender(){
    try{
      if(typeof render!=='function' || render.__stable40) return;
      var _r = render;
      render = function(){
        if(LOCK){
          return;
        }
        var y = yNow();
        var out = _r.apply(this, arguments);
        try{
          window.scrollTo(0, y);
          requestAnimationFrame(function(){ window.scrollTo(0, y); });
        }catch(e){}
        return out;
      };
      render.__stable40 = true;
    }catch(e){}
  }

  document.addEventListener('click', function(e){
    var t = e.target && e.target.closest && e.target.closest('[data-act]');
    if(!t) return;
    var a = t.getAttribute('data-act');
    if(a!=='mark' && a!=='mark-beh') return;

    lockScroll();
    softMark(t);
    patchToast();
    patchMutDay();
    patchRender();

    setTimeout(unlockScroll, 180);
    setTimeout(function(){ try{ window.scrollTo(0, savedY); }catch(e){} }, 300);
  }, true);

  setTimeout(function(){ patchToast(); patchMutDay(); patchRender(); }, 0);
  setTimeout(function(){ patchToast(); patchMutDay(); patchRender(); }, 400);
  setTimeout(function(){ patchToast(); patchMutDay(); patchRender(); }, 1200);

  try{
    var _append = Element.prototype.insertAdjacentHTML;
    Element.prototype.insertAdjacentHTML = function(pos, html){
      if(LOCK && pos === 'afterbegin' && html && html.indexOf('wxTehran')>=0){
        return;
      }
      return _append.call(this, pos, html);
    };
  }catch(e){}

  console.log('ui-stable-v40 active');
})();
