/* nav-inplace-v88: tab/day/range without full-page rebuild
 * Keep shell + header + tabs fixed; only swap <main> content.
 */
(function(){
  if(window.__navInplace88) return;
  window.__navInplace88=true;

  var navBusy=false;

  function getMain(){
    try{
      return document.querySelector('#app main') ||
             document.querySelector('.shell main') ||
             document.querySelector('main');
    }catch(e){ return null; }
  }

  function getTabs(){
    try{
      return document.getElementById('mainTabs') ||
             document.querySelector('.fun-tabs');
    }catch(e){ return null; }
  }

  function bodyHtml(){
    try{
      var v=(typeof view!=='undefined'?view:'today');
      if(v==='today' && typeof todayView==='function') return todayView();
      if(v==='health' && typeof healthView==='function') return healthView();
      if(v==='report' && typeof reportView==='function') return reportView();
      if(v==='rewards' && typeof rewardsView==='function') return rewardsView();
      if(v==='settings' && typeof settingsView==='function') return settingsView();
      if(typeof parentView==='function') return parentView();
    }catch(e){}
    return null;
  }

  function selectTabs(v){
    try{
      var tabs=getTabs();
      if(tabs){
        tabs.querySelectorAll('[data-act="view"]').forEach(function(btn){
          var bv=btn.getAttribute('data-v');
          var special=btn.getAttribute('data-special');
          var on=(!special && (bv===v || (bv==='today' && (!v||v==='today'))));
          btn.setAttribute('aria-selected', on?'true':'false');
          if(on) btn.classList.add('active','on');
          else btn.classList.remove('active','on');
        });
      }
      document.querySelectorAll('.nav [data-act="view"]').forEach(function(btn){
        var bv=btn.getAttribute('data-v');
        var on=(bv===v || (bv==='today' && (!v||v==='today')));
        btn.classList.toggle('active', on);
        btn.setAttribute('aria-selected', on?'true':'false');
      });
    }catch(e){}
  }

  function swapMainOnly(){
    var main=getMain();
    var html=bodyHtml();
    if(!main || html==null) return false;
    var h=main.offsetHeight||0;
    if(h>80) main.style.minHeight=h+'px';
    main.innerHTML=html;
    try{
      var v=(typeof view!=='undefined'?view:'today');
      selectTabs(v);
    }catch(e){}
    requestAnimationFrame(function(){
      requestAnimationFrame(function(){
        try{ main.style.minHeight=''; }catch(e){}
      });
    });
    try{ if(typeof updateSyncDot==='function') updateSyncDot(); }catch(e){}
    return true;
  }

  function doNav(kind, apply){
    if(navBusy) return true;
    navBusy=true;
    try{ apply(); }catch(e){}
    var ok=false;
    try{ ok=swapMainOnly(); }catch(e){ ok=false; }
    if(!ok){
      try{
        if(typeof render==='function'){
          window.__forceNavRender=true;
          render();
        }
      }catch(e){}
    }
    setTimeout(function(){ navBusy=false; }, 80);
    return true;
  }

  document.addEventListener('click', function(e){
    var t=e.target && e.target.closest && e.target.closest('[data-act]');
    if(!t) return;
    var a=t.getAttribute('data-act');
    if(!a) return;
    var d=t.dataset||{};

    if(a==='view'){
      if(t.getAttribute('data-special')==='mascot' || t.getAttribute('data-special')==='theme') return;
      var v=t.getAttribute('data-v')||d.v;
      if(!v) return;
      e.preventDefault();
      e.stopPropagation();
      doNav('view', function(){ try{ view=v; }catch(err){} });
      return;
    }
    if(a==='day'){
      e.preventDefault();
      e.stopPropagation();
      var n=+(t.getAttribute('data-n')||d.n||0);
      doNav('day', function(){
        try{
          if(typeof addDays==='function' && typeof curKey!=='undefined')
            curKey=addDays(curKey, n);
        }catch(err){}
      });
      return;
    }
    if(a==='range'){
      e.preventDefault();
      e.stopPropagation();
      var rn=+(t.getAttribute('data-n')||d.n||7);
      doNav('range', function(){ try{ reportRange=rn; }catch(err){} });
      return;
    }
  }, true);

  function patchRender(){
    if(typeof render!=='function') return false;
    if(render.__nav88) return true;
    var _r=render;
    render=function(){
      try{
        if(window.__forceNavRender && getMain()){
          window.__forceNavRender=false;
          if(swapMainOnly()) return;
        }
      }catch(e){}
      return _r.apply(this, arguments);
    };
    render.__nav88=true;
    return true;
  }

  try{
    var st=document.createElement('style');
    st.id='nav-inplace-v88-css';
    st.textContent=[
      '#mainTabs, body.sh-child .fun-tabs, .nav{ contain:layout style!important; transform:none!important; }',
      '#mainTabs button, body.sh-child .fun-tabs button, .nav button{ transform:none!important; transition:background .12s ease,color .12s ease!important; }',
      '#app main{ contain:layout style!important; }'
    ].join('');
    document.head.appendChild(st);
  }catch(e){}

  var n=0;
  (function boot(){
    n++;
    patchRender();
    if(n<40) setTimeout(boot, 100);
  })();

  console.log('nav-inplace-v88: tabs swap main only (no full rebuild)');
})();
