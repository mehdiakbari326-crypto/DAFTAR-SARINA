/* child-stable-v48: no scroll jump; weather full height; block health log on child */
(function(){
  function isChild(){
    try{
      if(typeof deviceRole!=='undefined' && deviceRole==='child') return true;
      return (localStorage.getItem('daftar-device-role-v2')||'')==='child';
    }catch(e){ return false; }
  }

  var y=0, locking=false;
  function yNow(){ try{ return window.scrollY||window.pageYOffset||document.documentElement.scrollTop||0; }catch(e){ return 0; } }
  function holdScroll(){
    y=yNow();
    locking=true;
    try{ document.documentElement.style.scrollBehavior='auto'; }catch(e){}
  }
  function releaseScroll(){
    try{
      window.scrollTo(0,y);
      requestAnimationFrame(function(){ window.scrollTo(0,y); });
      setTimeout(function(){ window.scrollTo(0,y); locking=false; }, 80);
      setTimeout(function(){ window.scrollTo(0,y); }, 200);
    }catch(e){ locking=false; }
  }

  document.addEventListener('focusin', function(e){
    if(!isChild()) return;
    var t=e.target;
    if(t && (t.matches('button,[data-act],.sh-task button'))){
      try{ e.preventDefault(); }catch(err){}
      holdScroll();
      releaseScroll();
    }
  }, true);

  document.addEventListener('click', function(e){
    if(!isChild()) return;
    var t=e.target.closest('[data-act],button');
    if(!t) return;

    if(t.getAttribute('data-act')==='log-health'){
      e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
      try{ showToast('ثبت مصرف فقط با والدین است'); }catch(err){}
      return;
    }

    if(t.getAttribute('data-act')==='mark' || t.getAttribute('data-act')==='mark-beh' || t.classList.contains('yes') || t.classList.contains('no')){
      holdScroll();
      setTimeout(releaseScroll, 30);
      setTimeout(releaseScroll, 120);
      setTimeout(releaseScroll, 300);
    }
  }, true);

  if(typeof render==='function' && !render.__stable48){
    var _r=render;
    render=function(){
      var keep=isChild()?yNow():0;
      var out=_r.apply(this, arguments);
      if(isChild()){
        try{
          window.scrollTo(0, keep);
          requestAnimationFrame(function(){ window.scrollTo(0, keep); });
          setTimeout(function(){ window.scrollTo(0, keep); }, 50);
          setTimeout(function(){ window.scrollTo(0, keep); }, 180);
        }catch(e){}
      }
      return out;
    };
    render.__stable48=true;
  }

  try{
    var st=document.createElement('style');
    st.id='child-stable-v48-css';
    st.textContent=[
      '#wxSlot{min-height:128px!important;height:auto!important;overflow:visible!important;margin:0 0 12px!important}',
      '#wxSlot .wx-card{min-height:120px!important;height:auto!important;overflow:visible!important;box-sizing:border-box}',
      'body.sh-child .sh-hchip{pointer-events:none!important;cursor:default}',
      'body.sh-child button,body.sh-child [data-act]{touch-action:manipulation}',
      '.toast,.toast-live{position:fixed!important;bottom:90px!important;left:50%!important;transform:translateX(-50%)!important;z-index:9999}'
    ].join('');
    document.head.appendChild(st);
  }catch(e){}

  console.log('child-stable-v48 active');
})();
