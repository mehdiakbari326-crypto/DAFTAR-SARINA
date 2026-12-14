/* mascot-theme-stable-v62: single source of truth — fewer timers for Android */
(function(){
  var applying=false;

  function themeId(){
    try{
      var t=(typeof S!=='undefined' && S.theme) || localStorage.getItem('sarina-theme') ||
            document.documentElement.getAttribute('data-theme') || 'unicorn';
      return t;
    }catch(e){ return 'unicorn'; }
  }
  function applyThemeNow(){
    var t=themeId();
    try{
      document.documentElement.setAttribute('data-theme', t);
      if(document.body) document.body.setAttribute('data-theme', t);
      try{ localStorage.setItem('sarina-theme', t); }catch(e){}
      try{ if(typeof S!=='undefined') S.theme=t; }catch(e){}
    }catch(e){}
    return t;
  }
  function applyMascotNow(){
    if(window.__mascotUnify100){
      try{ if(window.__muPaint) window.__muPaint(false); }catch(e){}
      return;
    }
    try{
      if(!window.__sarinaKawaii) return;
      var id=window.__sarinaKawaii.getId();
      var html=window.__sarinaKawaii.html(id);
      document.querySelectorAll('#shMascotBtn, .sh-mascot, .fun-hero .mascot, .hero .mascot').forEach(function(el){
        if(el.closest && el.closest('.sh-pick-mascot')) return;
        var cur=el.getAttribute('data-stable-m');
        if(cur===id && el.querySelector && el.querySelector('.kw-blob')) return;
        el.innerHTML=html;
        el.setAttribute('data-stable-m', id);
      });
      document.querySelectorAll('[data-special="mascot"] .tab-icon').forEach(function(el){
        el.innerHTML=html;
      });
    }catch(e){}
  }
  function applyAll(){
    if(applying) return;
    applying=true;
    try{
      applyThemeNow();
      applyMascotNow();
      try{
        if(window.__sarinaWorldThemes && typeof window.__sarinaWorldThemes.refresh==='function')
          window.__sarinaWorldThemes.refresh();
      }catch(e){}
      try{
        var theme=themeId();
        var map={unicorn:'\u2728',princess:'\ud83d\udc51',ocean:'\ud83e\udee7',forest:'\ud83c\udf3f',candy:'\ud83c\udf6c',rainbow:'\ud83c\udf08',sunset:'\u2600\ufe0f',lavender:'\u2728',berry:'\u2728',peach:'\ud83c\udf6c',mint:'\ud83c\udf3f',sky:'\ud83e\udee7'};
        var acc=map[theme];
        document.querySelectorAll('.kw-wrap').forEach(function(w){
          var old=w.querySelector('.kw-acc');
          if(old) old.remove();
          if(!acc) return;
          var a=document.createElement('span');
          a.className='kw-acc';
          a.textContent=acc;
          a.style.cssText='position:absolute;top:-6px;right:0;font-size:16px;pointer-events:none;z-index:2';
          w.appendChild(a);
        });
      }catch(e){}
    }finally{
      applying=false;
    }
  }

  function hook(){
    if(typeof render!=='function') return false;
    if(render.__stable62) return true;
    var _r=render;
    render=function(){
      var out=_r.apply(this,arguments);
      setTimeout(applyAll, 100);
      setTimeout(applyAll, 350);
      return out;
    };
    render.__stable62=true;
    return true;
  }
  var n=0;(function w(){n++; if(hook()) return; if(n<60) setTimeout(w,100); })();

  try{
    document.addEventListener('click', function(e){
      var th=e.target && e.target.closest && e.target.closest('[data-act="theme"],.sh-theme-btn');
      if(th){
        var id=th.getAttribute('data-t');
        if(id && th.getAttribute('data-locked')!=='1'){
          try{
            if(typeof S!=='undefined') S.theme=id;
            localStorage.setItem('sarina-theme', id);
            document.documentElement.setAttribute('data-theme', id);
            if(document.body) document.body.setAttribute('data-theme', id);
          }catch(err){}
          setTimeout(applyAll, 120);
        }
      }
      var ms=e.target && e.target.closest && e.target.closest('.sh-pick-mascot,[data-mascot]');
      if(ms){ setTimeout(applyAll, 120); }
    }, true);
  }catch(e){}

  setInterval(function(){
    try{
      if(window.__mascotUnify100){
        // only theme sync; mascot owned by unify
        var t=document.documentElement.getAttribute('data-theme');
        var want=themeId();
        if(t!==want) applyThemeNow();
        return;
      }
      var need=false;
      var el=document.querySelector('.fun-hero .mascot, .hero .mascot, #shMascotBtn, .sh-mascot');
      if(el && !el.querySelector('.kw-blob')) need=true;
      var t=document.documentElement.getAttribute('data-theme');
      var want=themeId();
      if(t!==want) need=true;
      if(need) applyAll();
    }catch(e){}
  }, 5000);

  setTimeout(applyAll, 600);
  setTimeout(applyAll, 1500);
  console.log('mascot-theme-stable-v62 active');
})();
