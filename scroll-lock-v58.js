/* scroll-lock-v58 — PRINCIPLED no-jump
 *
 * Root cause of shake: many layers call scrollTo() while the finger is moving.
 * Rule: while the user is scrolling, JS must NEVER call scrollTo.
 * Only after a programmatic render, and only if idle, restore once.
 */
(function(){
  var userUntil = 0;
  var lastY = 0;
  var pendingY = null;
  var restoring = false;

  function now(){ return Date.now(); }
  function yNow(){
    try{ return window.scrollY || window.pageYOffset || document.documentElement.scrollTop || 0; }
    catch(e){ return 0; }
  }
  function markUser(){
    userUntil = now() + 220;
    pendingY = null;
    try{ window.__sarinaScrollAt = userUntil; }catch(e){}
  }
  function isUser(){ return now() < userUntil; }

  function remember(){
    if(restoring) return;
    lastY = yNow();
    try{ window.__sarinaLastScrollY = lastY; }catch(e){}
  }

  function restoreOnce(y){
    if(isUser()) return;
    if(y==null || y!==y) y = lastY;
    restoring = true;
    try{ window.scrollTo(0, y); }catch(e){}
    requestAnimationFrame(function(){
      try{
        if(!isUser() && Math.abs(yNow() - y) > 8) window.scrollTo(0, y);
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
    window.addEventListener('touchstart', markUser, {passive:true, capture:true});
    window.addEventListener('touchmove', markUser, {passive:true, capture:true});
    window.addEventListener('wheel', markUser, {passive:true, capture:true});
    window.addEventListener('pointerdown', function(e){
      if(e.pointerType==='touch' || e.pointerType==='pen') markUser();
    }, {passive:true, capture:true});
    window.addEventListener('scroll', function(){
      if(restoring) return;
      if(isUser()){
        markUser();
        remember();
        return;
      }
      remember();
    }, {passive:true, capture:true});
  }catch(e){}

  try{
    window.__sarinaPinScroll = function(y){
      if(isUser()) return;
      restoreOnce(y!=null?y:lastY);
    };
  }catch(e){}

  function patchRender(){
    if(typeof render !== 'function') return false;
    if(render.__scrollLock58) return true;
    var _r = render;
    render = function(){
      var y = yNow();
      if(y < 1){
        try{ y = window.__sarinaLastScrollY || lastY || 0; }catch(e){}
      }
      lastY = y;
      var forced=false;
      try{ forced=!!window.__sarinaForceRender; }catch(e){}

      if(isUser() && !forced){
        return;
      }

      var out = _r.apply(this, arguments);

      if(isUser()){
        return out;
      }
      restoreOnce(y);
      return out;
    };
    render.__scrollLock58 = true;
    return true;
  }

  function wrapApi(){
    try{
      var a = window.__sarinaSync;
      if(!a || a.__scrollLock58) return !!a;
      ['pullSilent','pull','push'].forEach(function(name){
        if(typeof a[name] !== 'function') return;
        var orig = a[name].bind(a);
        a[name] = function(){
          var y = yNow();
          if(y < 1) y = lastY || 0;
          var ret = orig.apply(a, arguments);
          return Promise.resolve(ret).then(function(v){
            if(!isUser()) restoreOnce(y);
            return v;
          }).catch(function(err){
            if(!isUser()) restoreOnce(y);
            throw err;
          });
        };
      });
      a.__scrollLock58 = true;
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
  setInterval(function(){ if(!isUser()) remember(); }, 2000);

  console.log('scroll-lock-v58 active (no fight during scroll)');
})();
