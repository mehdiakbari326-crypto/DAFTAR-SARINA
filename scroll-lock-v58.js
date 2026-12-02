/* scroll-lock-v58b — no shake on scroll; tabs/buttons always render on tap
 *
 * ONLY change from broken v58:
 * - touchstart/tap must NOT block render (that broke top tabs)
 * - only touchmove/wheel (real scroll) blocks background re-render + scrollTo
 */
(function(){
  var scrollUntil = 0;
  var lastClickAt = 0;
  var lastY = 0;
  var restoring = false;

  function now(){ return Date.now(); }
  function yNow(){
    try{ return window.scrollY || window.pageYOffset || document.documentElement.scrollTop || 0; }
    catch(e){ return 0; }
  }
  function markScroll(){
    scrollUntil = now() + 200;
    try{ window.__sarinaScrollAt = scrollUntil; }catch(e){}
  }
  function isScrolling(){ return now() < scrollUntil; }
  function isTap(){ return (now() - lastClickAt) < 600; }

  function remember(){
    if(restoring) return;
    lastY = yNow();
    try{ window.__sarinaLastScrollY = lastY; }catch(e){}
  }

  function restoreOnce(y){
    if(isScrolling()) return;
    if(y==null || y!==y) y = lastY;
    restoring = true;
    try{ window.scrollTo(0, y); }catch(e){}
    requestAnimationFrame(function(){
      try{
        if(!isScrolling() && Math.abs(yNow() - y) > 8) window.scrollTo(0, y);
      }catch(e){}
      restoring = false;
    });
  }

  try{
    var st=document.createElement('style');
    st.id='scroll-lock-v58-css';
    st.textContent='html,body,#app,.shell{overflow-anchor:none!important;scroll-behavior:auto!important}';
    document.head.appendChild(st);
  }catch(e){}

  try{
    window.addEventListener('touchmove', markScroll, {passive:true, capture:true});
    window.addEventListener('wheel', markScroll, {passive:true, capture:true});
    window.addEventListener('scroll', function(){
      if(restoring) return;
      remember();
    }, {passive:true, capture:true});
    document.addEventListener('click', function(){ lastClickAt = now(); }, true);
    document.addEventListener('touchend', function(){ lastClickAt = now(); }, true);
  }catch(e){}

  try{
    window.__sarinaPinScroll = function(y){
      if(isScrolling()) return;
      restoreOnce(y!=null?y:lastY);
    };
  }catch(e){}

  function patchRender(){
    if(typeof render !== 'function') return false;
    if(render.__scrollLock58b) return true;
    var _r = render;
    render = function(){
      var y = yNow();
      if(y < 1){
        try{ y = window.__sarinaLastScrollY || lastY || 0; }catch(e){}
      }
      lastY = y;
      var forced=false;
      try{ forced=!!window.__sarinaForceRender; }catch(e){}

      if(isScrolling() && !isTap() && !forced){
        return;
      }

      var out = _r.apply(this, arguments);

      if(isScrolling()) return out;
      restoreOnce(y);
      return out;
    };
    render.__scrollLock58b = true;
    return true;
  }

  function wrapApi(){
    try{
      var a = window.__sarinaSync;
      if(!a || a.__scrollLock58b) return !!a;
      ['pullSilent','pull','push'].forEach(function(name){
        if(typeof a[name] !== 'function') return;
        var orig = a[name].bind(a);
        a[name] = function(){
          var y = yNow();
          if(y < 1) y = lastY || 0;
          var ret = orig.apply(a, arguments);
          return Promise.resolve(ret).then(function(v){
            if(!isScrolling()) restoreOnce(y);
            return v;
          }).catch(function(err){
            if(!isScrolling()) restoreOnce(y);
            throw err;
          });
        };
      });
      a.__scrollLock58b = true;
      return true;
    }catch(e){ return false; }
  }

  var n=0;
  (function wait(){
    n++;
    patchRender();
    wrapApi();
    if(n < 80) setTimeout(wait, 80);
  })();
  setInterval(wrapApi, 3000);
  setInterval(function(){ if(!isScrolling()) remember(); }, 2000);

  console.log('scroll-lock-v58b active (tabs ok, no scroll fight)');
})();
