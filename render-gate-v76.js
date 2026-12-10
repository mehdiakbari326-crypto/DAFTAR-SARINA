/* render-gate-v76: never rebuild DOM while user is typing/editing in settings */
(function(){
  var lastUserAt=0;
  var lastBgRenderAt=0;
  var BG_MIN_MS=15000;

  function markUser(){ lastUserAt=Date.now(); }
  try{
    document.addEventListener('click', markUser, true);
    document.addEventListener('touchstart', markUser, true);
    document.addEventListener('keydown', markUser, true);
    document.addEventListener('focusin', markUser, true);
  }catch(e){}

  function isTyping(){
    try{
      var ae=document.activeElement;
      if(!ae) return false;
      var tag=ae.tagName;
      if(tag==='INPUT'||tag==='TEXTAREA'||tag==='SELECT') return true;
      if(ae.isContentEditable) return true;
    }catch(e){}
    return false;
  }

  function patch(){
    if(typeof render!=='function') return false;
    if(render.__gate76) return true;
    var _r=render;
    render=function(){
      var now=Date.now();
      var forced=false;
      try{ forced=!!window.__sarinaForceRender; window.__sarinaForceRender=false; }catch(e){}
      if(isTyping() && !forced) return;
      var userDriven=(now-lastUserAt)<2000;
      if(!userDriven && !forced){
        if(lastBgRenderAt && (now-lastBgRenderAt)<BG_MIN_MS) return;
        lastBgRenderAt=now;
      }else{
        lastBgRenderAt=now;
      }
      var y=0;
      try{ y=window.scrollY||document.documentElement.scrollTop||0; }catch(e){}
      var out=_r.apply(this, arguments);
      try{
        if(y>0){
          var y2=y;
          requestAnimationFrame(function(){
            try{ window.scrollTo(0,y2); }catch(e){}
          });
        }
      }catch(e){}
      return out;
    };
    render.__gate76=true;
    return true;
  }

  var tries=0;
  (function wait(){ tries++; if(patch()) return; if(tries<60) setTimeout(wait,100); })();
  console.log('render-gate-v76 active');
})();
