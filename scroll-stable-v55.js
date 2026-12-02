/* scroll-stable-v55b: stop mid-scroll jump; honor force render for sync */
(function(){
  var lastScrollAt = 0;
  var lastTouchAt = 0;
  var lastUserAct = 0;
  var restoring = false;

  function yNow(){
    try{ return window.scrollY || window.pageYOffset || document.documentElement.scrollTop || 0; }
    catch(e){ return 0; }
  }
  function isScrolling(){
    var now = Date.now();
    return (now - lastScrollAt < 900) || (now - lastTouchAt < 900);
  }
  function isUserAction(){
    return (Date.now() - lastUserAct) < 2500;
  }

  try{
    var st=document.createElement('style');
    st.id='scroll-stable-v55-css';
    st.textContent='html,body,#app,.shell{overflow-anchor:none!important;scroll-behavior:auto!important}';
    document.head.appendChild(st);
  }catch(e){}

  try{
    window.addEventListener('scroll', function(){
      if(restoring) return;
      lastScrollAt = Date.now();
      try{ window.__sarinaScrollAt = lastScrollAt; window.__sarinaLastScrollY = yNow(); }catch(e){}
    }, {passive:true, capture:true});
    window.addEventListener('touchstart', function(){ lastTouchAt = Date.now(); }, {passive:true, capture:true});
    window.addEventListener('touchmove', function(){ lastTouchAt = Date.now(); lastScrollAt = Date.now(); }, {passive:true, capture:true});
    window.addEventListener('wheel', function(){ lastScrollAt = Date.now(); }, {passive:true, capture:true});
    document.addEventListener('click', function(){ lastUserAct = Date.now(); }, true);
    document.addEventListener('touchend', function(){
      if(Date.now() - lastTouchAt < 300) lastUserAct = Date.now();
    }, true);
    document.addEventListener('submit', function(){ lastUserAct = Date.now(); }, true);
  }catch(e){}

  function softRestore(y){
    restoring = true;
    try{ window.scrollTo(0, y); }catch(e){}
    requestAnimationFrame(function(){
      try{
        if(Math.abs(yNow() - y) > 4) window.scrollTo(0, y);
      }catch(e){}
      setTimeout(function(){ restoring = false; }, 60);
    });
  }

  function patch(){
    if(typeof render !== 'function') return false;
    if(render.__scrollStable55) return true;
    var _r = render;
    render = function(){
      var forced=false;
      try{ forced=!!window.__sarinaForceRender; }catch(e){}
      if(!forced && isScrolling() && !isUserAction()){
        return;
      }
      var y = yNow();
      if(y < 1){
        try{ y = window.__sarinaLastScrollY || y; }catch(e){}
      }
      var out = _r.apply(this, arguments);
      if(!forced && isScrolling() && !isUserAction()){
        return out;
      }
      softRestore(y);
      return out;
    };
    render.__scrollStable55 = true;
    return true;
  }

  function patchPull(){
    try{
      var a = window.__sarinaSync;
      if(!a || a.__pullScroll55) return;
      var pullS = a.pullSilent || a.pull;
      if(typeof pullS !== 'function') return;
      var orig = pullS.bind(a);
      a.pullSilent = function(){
        if(isScrolling()) return Promise.resolve(false);
        return orig.apply(a, arguments);
      };
      a.__pullScroll55 = true;
    }catch(e){}
  }

  var tries=0;
  (function wait(){
    tries++;
    patch();
    patchPull();
    if(tries < 60) setTimeout(wait, 100);
  })();

  setInterval(patchPull, 3000);
  console.log('scroll-stable-v55b active');
})();
