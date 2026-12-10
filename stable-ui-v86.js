/* stable-ui-v86 — Phase 2: no jump on tabs / task / behavior clicks */
(function(){
  if(window.__stableUi86) return;
  window.__stableUi86=true;

  var pinY=0;
  var pinUntil=0;
  var rendering=false;

  function sy(){
    try{ return window.scrollY||document.documentElement.scrollTop||0; }catch(e){ return 0; }
  }
  function goY(y){
    try{
      window.scrollTo(0, y);
      document.documentElement.scrollTop=y;
      document.body.scrollTop=y;
    }catch(e){}
  }
  function restorePin(){
    var y=pinY;
    goY(y);
    requestAnimationFrame(function(){
      goY(y);
      requestAnimationFrame(function(){ goY(y); });
    });
  }

  function patchRender(){
    if(typeof render!=='function') return false;
    if(render.__stable86) return true;
    var _r=render;
    render=function(){
      if(rendering) return;
      rendering=true;
      var y=sy();
      if(Date.now()<pinUntil) y=pinY;
      else pinY=y;

      var app=document.getElementById('app');
      var h=0;
      try{ if(app) h=app.offsetHeight||0; if(app&&h>120) app.style.minHeight=h+'px'; }catch(e){}

      var out;
      try{ out=_r.apply(this, arguments); }catch(e){ rendering=false; throw e; }

      restorePin();
      setTimeout(function(){
        restorePin();
        try{ if(app) app.style.minHeight=''; }catch(e){}
        rendering=false;
      }, 40);
      setTimeout(restorePin, 120);

      return out;
    };
    render.__stable86=true;
    render.__stable85=true;
    try{ render.__gate76=true; }catch(e){}
    return true;
  }

  document.addEventListener('click', function(e){
    var t=e.target && e.target.closest && e.target.closest('[data-act]');
    if(!t) return;
    var a=t.getAttribute('data-act');
    if(!a) return;
    pinY=sy();
    pinUntil=Date.now()+800;

    if(a==='view'||a==='day'||a==='range'){
      pinUntil=Date.now()+1200;
      setTimeout(restorePin, 0);
      setTimeout(restorePin, 50);
      setTimeout(restorePin, 150);
      setTimeout(restorePin, 300);
    }

    if(a==='mark'||a==='mark-beh'||a==='claim'||a==='approve-pending'||a==='reject-pending'){
      pinUntil=Date.now()+1000;
      setTimeout(restorePin, 30);
      setTimeout(restorePin, 100);
      setTimeout(restorePin, 250);
    }
  }, true);

  try{
    var st=document.createElement('style');
    st.id='stable-ui-v86-css';
    st.textContent=[
      'html,body,#app{overflow-anchor:none!important}',
      '#mainTabs,body.sh-child .fun-tabs{',
      '  min-height:56px!important;',
      '  position:relative!important;',
      '  contain:layout style!important;',
      '}',
      '#mainTabs button,body.sh-child .fun-tabs button{',
      '  min-height:52px!important;',
      '  transform:none!important;',
      '  transition:background .15s ease,color .15s ease!important;',
      '}'
    ].join('');
    document.head.appendChild(st);
  }catch(e){}

  var n=0;
  (function boot(){
    n++;
    patchRender();
    if(n<40) setTimeout(boot, 100);
  })();

  console.log('stable-ui-v86: pin scroll on tabs/marks, no double render');
})();
