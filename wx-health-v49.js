/* wx-health-v49c: full weather height; place health once after render — NO interval (prevents jump) */
(function(){
  try{
    var old=document.getElementById('wx-health-v49-css');
    if(old&&old.parentNode) old.parentNode.removeChild(old);
    var st=document.createElement('style');
    st.id='wx-health-v49-css';
    st.textContent=[
      '#wxSlot{min-height:130px!important;height:auto!important;max-height:none!important;overflow:visible!important;margin:0 0 12px!important}',
      '#wxSlot .wx-card,#wxTehran{min-height:122px!important;height:auto!important;max-height:none!important;overflow:visible!important;padding:14px!important}',
      '#wxSlot .wx-meta,#wxSlot .wx-foot{display:block!important;opacity:1!important;visibility:visible!important}'
    ].join('');
    document.head.appendChild(st);
  }catch(e){}

  var placing = false;
  function placeHealthUnderWx(){
    if(placing) return;
    try{
      var slot=document.getElementById('wxSlot');
      if(!slot||!slot.parentNode) return;
      var host=slot.parentNode;
      var health=null;
      host.querySelectorAll('section').forEach(function(sec){
        var h2=sec.querySelector('h2');
        if(h2 && /سلامتی/.test(h2.textContent||'')) health=sec;
      });
      if(!health) return;
      if(slot.nextElementSibling===health) return;
      placing = true;
      var y = window.scrollY || 0;
      if(slot.nextSibling) host.insertBefore(health, slot.nextSibling);
      else host.appendChild(health);
      try{ window.scrollTo(0, y); }catch(e){}
      placing = false;
    }catch(e){ placing = false; }
  }

  function runOnce(){
    try{
      var slot=document.getElementById('wxSlot');
      if(slot){
        slot.style.minHeight='130px';
        slot.style.height='auto';
        slot.style.overflow='visible';
      }
      placeHealthUnderWx();
    }catch(e){}
  }

  if(typeof render==='function' && !render.__wxHealth49c){
    var _r=render;
    render=function(){
      var y = window.scrollY || window.pageYOffset || 0;
      var out=_r.apply(this,arguments);
      requestAnimationFrame(function(){
        runOnce();
        try{ window.scrollTo(0, y); }catch(e){}
      });
      setTimeout(function(){ try{ window.scrollTo(0, y); }catch(e){} }, 30);
      return out;
    };
    render.__wxHealth49c=true;
  }

  setTimeout(runOnce, 600);
  setTimeout(runOnce, 1500);
  console.log('wx-health-v49c no-interval active');
})();
