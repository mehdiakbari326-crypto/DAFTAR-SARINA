/* render-gate-v52c: bg min interval; no scroll fighting */
(function(){
  var lastUserAt = 0;
  var lastBgRenderAt = 0;
  var BG_MIN_MS = 15000;
  function markUser(){ lastUserAt = Date.now(); }
  try{
    document.addEventListener('click', markUser, true);
    document.addEventListener('touchstart', markUser, true);
    document.addEventListener('submit', markUser, true);
  }catch(e){}
  function patch(){
    if(typeof render !== 'function') return false;
    if(render.__gate52c) return true;
    var _r = render;
    render = function(){
      var now = Date.now();
      var userDriven = (now - lastUserAt) < 2000;
      var scrolling = false;
      try{ scrolling = (now - (window.__sarinaScrollAt||0)) < 200; }catch(e){}
      if(!userDriven){
        if(scrolling) return;
        if(lastBgRenderAt && (now - lastBgRenderAt) < BG_MIN_MS) return;
        lastBgRenderAt = now;
      }
      return _r.apply(this, arguments);
    };
    render.__gate52c = true;
    return true;
  }
  var tries=0;
  (function wait(){ tries++; if(patch()) return; if(tries<50) setTimeout(wait,100); })();
  console.log('render-gate-v52c active');
})();
