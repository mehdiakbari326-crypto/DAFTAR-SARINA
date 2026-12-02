/* sync-nojump-v57: full sync speed; pin scroll on every render/sync (even when idle) */
(function(){
  var restoring = false;
  var lastY = 0;
  var guardUntil = 0;
  var guardY = 0;

  function yNow(){
    try{ return window.scrollY || window.pageYOffset || document.documentElement.scrollTop || 0; }
    catch(e){ return 0; }
  }
  function remember(){
    if(restoring) return;
    try{
      lastY = yNow();
      window.__sarinaLastScrollY = lastY;
    }catch(e){}
  }
  function pin(y){
    if(y==null || y!==y) y = lastY;
    if(y==null) y = 0;
    restoring = true;
    guardY = y;
    guardUntil = Date.now() + 500;
    try{
      window.scrollTo(0, y);
      if(document.documentElement) document.documentElement.scrollTop = y;
      if(document.body) document.body.scrollTop = y;
    }catch(e){}
    requestAnimationFrame(function(){
      try{
        window.scrollTo(0, y);
        if(document.documentElement) document.documentElement.scrollTop = y;
      }catch(e){}
      setTimeout(function(){
        try{
          if(Math.abs(yNow() - y) > 2) window.scrollTo(0, y);
        }catch(e){}
        restoring = false;
      }, 50);
    });
  }

  try{
    var st=document.createElement('style');
    st.id='sync-nojump-v57-css';
    st.textContent='html,body,#app,.shell{overflow-anchor:none!important;scroll-behavior:auto!important}';
    document.head.appendChild(st);
  }catch(e){}

  try{
    window.addEventListener('scroll', function(){
      if(restoring) return;
      if(Date.now() < guardUntil){
        var y = yNow();
        if(Math.abs(y - guardY) > 40){
          pin(guardY);
          return;
        }
      }
      remember();
    }, {passive:true, capture:true});
    window.addEventListener('touchmove', function(){ if(!restoring) remember(); }, {passive:true});
  }catch(e){}

  function patchRender(){
    if(typeof render !== 'function') return false;
    if(render.__noJump57) return true;
    var _r = render;
    render = function(){
      var y = yNow();
      if(y < 1){
        try{ y = window.__sarinaLastScrollY || lastY || 0; }catch(e){}
      }
      lastY = y;
      var out = _r.apply(this, arguments);
      pin(y);
      setTimeout(function(){ pin(y); }, 60);
      setTimeout(function(){ pin(y); }, 180);
      return out;
    };
    render.__noJump57 = true;
    return true;
  }

  function wrapApi(){
    try{
      var a = window.__sarinaSync;
      if(!a || a.__noJump57) return !!a;
      function wrap(name){
        if(typeof a[name] !== 'function') return;
        var orig = a[name].bind(a);
        a[name] = function(){
          var y = yNow();
          if(y < 1) y = lastY || 0;
          remember();
          var ret = orig.apply(a, arguments);
          return Promise.resolve(ret).then(function(v){
            pin(y);
            setTimeout(function(){ pin(y); }, 50);
            setTimeout(function(){ pin(y); }, 150);
            setTimeout(function(){ pin(y); }, 300);
            return v;
          }).catch(function(err){
            pin(y);
            throw err;
          });
        };
      }
      wrap('pullSilent');
      wrap('pull');
      wrap('push');
      a.__noJump57 = true;
      return true;
    }catch(e){ return false; }
  }

  try{
    var app = document.getElementById('app');
    if(app){
      var mo = new MutationObserver(function(){
        if(Date.now() < guardUntil || restoring){
          pin(guardY || lastY);
        } else {
          var y = lastY || window.__sarinaLastScrollY || 0;
          if(y > 0 && Math.abs(yNow() - y) > 60){
            pin(y);
          }
        }
      });
      mo.observe(app, {childList:true, subtree:false});
    }
  }catch(e){}

  var n=0;
  (function wait(){
    n++;
    patchRender();
    wrapApi();
    if(n < 80) setTimeout(wait, 100);
  })();
  setInterval(wrapApi, 2500);
  setInterval(function(){ remember(); }, 1000);

  console.log('sync-nojump-v57 active');
})();
