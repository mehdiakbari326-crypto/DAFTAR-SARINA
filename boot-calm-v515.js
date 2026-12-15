/* boot-calm-v515 — first-minute layout calm without touching sync */
(function(){
  if (window.__bootCalm515) return;
  window.__bootCalm515 = true;

  try{
    var st=document.createElement('style');
    st.id='boot-calm-515-css';
    st.textContent='#qalak514{display:block!important;}';
    document.head.appendChild(st);
  }catch(e){}

  var n=0;
  (function wire(){
    n++;
    try{
      if (window.__sarinaQalak && typeof window.__sarinaQalak.paint==='function' && !window.__sarinaQalak.paint.__calm){
        var _p=window.__sarinaQalak.paint;
        window.__sarinaQalak.paint=function(){
          try{ _p.apply(this,arguments); }catch(e){}
          try{
            var el=document.getElementById('qalak514');
            if(el){ el.style.display=''; }
          }catch(e){}
        };
        window.__sarinaQalak.paint.__calm=true;
      }
    }catch(e){}
    if(n<30) setTimeout(wire,200);
  })();

  console.log('boot-calm-v515 active');
})();
