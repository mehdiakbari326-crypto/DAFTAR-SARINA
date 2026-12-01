/* no-jump-v52: root fix for periodic page jump
 * - preserve scroll across every render
 * - overflow-anchor none
 * - block layout thrash from repeated DOM moves
 */
(function(){
  try{
    var st=document.createElement('style');
    st.id='no-jump-v52-css';
    st.textContent=[
      'html,body{scroll-behavior:auto!important;overflow-anchor:none!important}',
      '#app{overflow-anchor:none}',
      '.shell,main{overflow-anchor:none}'
    ].join('');
    document.head.appendChild(st);
  }catch(e){}

  var lockedY = 0;
  var lockUntil = 0;

  function yNow(){
    try{ return window.scrollY || window.pageYOffset || document.documentElement.scrollTop || 0; }
    catch(e){ return 0; }
  }
  function restore(y){
    try{
      window.scrollTo(0, y);
      requestAnimationFrame(function(){ try{ window.scrollTo(0, y); }catch(e){} });
    }catch(e){}
  }

  function patchRender(){
    if(typeof render !== 'function') return false;
    if(render.__noJump52) return true;
    var _r = render;
    render = function(){
      var y = yNow();
      lockedY = y;
      lockUntil = Date.now() + 400;
      var out = _r.apply(this, arguments);
      restore(y);
      setTimeout(function(){ restore(y); }, 20);
      setTimeout(function(){ restore(y); }, 80);
      setTimeout(function(){ restore(y); }, 200);
      return out;
    };
    render.__noJump52 = true;
    return true;
  }

  try{
    window.addEventListener('scroll', function(){
      if(Date.now() < lockUntil){
        var y = lockedY;
        if(Math.abs(yNow() - y) > 2) restore(y);
      }
    }, {passive:true});
  }catch(e){}

  var tries=0;
  (function wait(){
    tries++;
    if(patchRender()) return;
    if(tries < 40) setTimeout(wait, 100);
  })();

  console.log('no-jump-v52 active');
})();
