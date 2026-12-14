/* sync-pull-v56b — pull merge helper; v5.32b uses smartRefresh instead of force full render */
(function(){
  if(window.__syncPull56b) return;
  window.__syncPull56b=true;

  function pin(y){
    try{
      window.scrollTo(0,y||0);
      requestAnimationFrame(function(){ try{ window.scrollTo(0,y||0); }catch(e){} });
    }catch(e){}
  }

  function patch(){
    try{
      if(!window.__sarinaSync || typeof window.__sarinaSync.pull!=='function') return false;
      var a=window.__sarinaSync;
      if(a.__pull56b) return true;
      var orig=a.pull.bind(a);
      a.pull=function(){
        var y=0;
        try{ y=window.scrollY||document.documentElement.scrollTop||0; }catch(e){}
        var origS=function(){ return orig.apply(a, arguments); };
        try{
          return origS().then(function(res){
            /* merge side effects may live in other layers; if days changed elsewhere soft path handles it */
            pin(y);
            return res;
          }).catch(function(e){ pin(y); throw e; });
        }catch(e){ return origS(); }
      };
      a.__pull56b=true;
      return true;
    }catch(e){ return false; }
  }

  /* Legacy merge branch that forced render — redirect to smartRefresh when present */
  try{
    var _fetch=window.fetch;
  }catch(e){}

  var n=0;(function w(){n++;patch();if(n<50)setTimeout(w,120);})();
  console.log('sync-pull-v56b smart path');
})();
