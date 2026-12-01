/* no-jump-v52b: preserve scroll on render only (no scroll fighter) */
(function(){
  try{
    var st=document.createElement('style');
    st.id='no-jump-v52-css';
    st.textContent='html,body{scroll-behavior:auto!important;overflow-anchor:none!important}#app,.shell,main{overflow-anchor:none}';
    document.head.appendChild(st);
  }catch(e){}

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
      var out = _r.apply(this, arguments);
      restore(y);
      return out;
    };
    render.__noJump52 = true;
    return true;
  }

  var tries=0;
  (function wait(){
    tries++;
    if(patchRender()) return;
    if(tries < 40) setTimeout(wait, 100);
  })();

  console.log('no-jump-v52b active (no fighter)');
})();
