/* render-gate-v52b: skip bg render while scrolling; 15s min interval */
(function(){
  var lastUserAt = 0;
  var lastBgRenderAt = 0;
  var BG_MIN_MS = 15000;

  function markUser(){ lastUserAt = Date.now(); }
  try{
    document.addEventListener('click', markUser, true);
    document.addEventListener('touchstart', markUser, true);
    document.addEventListener('submit', markUser, true);
    document.addEventListener('keydown', function(e){
      if(e.key==='Enter') markUser();
    }, true);
  }catch(e){}

  function yNow(){
    try{ return window.scrollY || window.pageYOffset || 0; }catch(e){ return 0; }
  }

  function patch(){
    if(typeof render !== 'function') return false;
    if(render.__gate52) return true;
    var _r = render;
    render = function(){
      var now = Date.now();
      var userDriven = (now - lastUserAt) < 2000;
      var scrolling = false;
      try{ scrolling = (now - (window.__sarinaScrollAt||0)) < 900; }catch(e){}
      if(!userDriven){
        if(scrolling) return;
        if(lastBgRenderAt && (now - lastBgRenderAt) < BG_MIN_MS){
          return;
        }
        lastBgRenderAt = now;
      }
      var y = yNow();
      var out = _r.apply(this, arguments);
      try{
        requestAnimationFrame(function(){ try{ window.scrollTo(0, y); }catch(e){} });
      }catch(e){}
      return out;
    };
    render.__gate52 = true;
    return true;
  }

  var tries=0;
  (function wait(){
    tries++;
    if(patch()) return;
    if(tries < 50) setTimeout(wait, 100);
  })();

  console.log('render-gate-v52b active');
})();
