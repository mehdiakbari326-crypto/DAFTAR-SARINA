/* render-gate-v52d: throttle bg render only — no scroll */
(function(){
  var lastUserAt = 0;
  var lastBgRenderAt = 0;
  var BG_MIN_MS = 12000;
  function markUser(){ lastUserAt = Date.now(); }
  try{
    document.addEventListener('click', markUser, true);
    document.addEventListener('touchend', markUser, true);
  }catch(e){}
  function patch(){
    if(typeof render !== 'function') return false;
    if(render.__gate52d) return true;
    var _r = render;
    render = function(){
      var now = Date.now();
      var userDriven = (now - lastUserAt) < 2500;
      var forced=false;
      try{ forced=!!window.__sarinaForceRender; }catch(e){}
      if(!userDriven && !forced){
        if(lastBgRenderAt && (now - lastBgRenderAt) < BG_MIN_MS) return;
        lastBgRenderAt = now;
      }
      return _r.apply(this, arguments);
    };
    render.__gate52d = true;
    return true;
  }
  var tries=0;
  (function wait(){ tries++; if(patch()) return; if(tries<50) setTimeout(wait,100); })();
  console.log('render-gate-v52d active');
})();
