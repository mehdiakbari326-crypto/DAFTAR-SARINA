/* render-gate-v52: stop background full re-renders that jump the page
 * User actions always render immediately.
 * Background (sync) renders at most once per 8s and only if still needed.
 */
(function(){
  var lastUserAt = 0;
  var lastBgRenderAt = 0;
  var BG_MIN_MS = 8000;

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
      if(!userDriven){
        if(lastBgRenderAt && (now - lastBgRenderAt) < BG_MIN_MS){
          // Skip redundant background re-render → prevents jump every few seconds
          return;
        }
        lastBgRenderAt = now;
      }
      var y = yNow();
      var out = _r.apply(this, arguments);
      try{
        window.scrollTo(0, y);
        requestAnimationFrame(function(){ try{ window.scrollTo(0, y); }catch(e){} });
        setTimeout(function(){ try{ window.scrollTo(0, y); }catch(e){} }, 50);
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

  console.log('render-gate-v52 active');
})();
