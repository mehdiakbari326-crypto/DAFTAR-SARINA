/* wx-health-v49: full weather height + health section under weather (parent+child) */
(function(){
  try{
    var old=document.getElementById('wx-health-v49-css');
    if(old&&old.parentNode) old.parentNode.removeChild(old);
    var st=document.createElement('style');
    st.id='wx-health-v49-css';
    st.textContent=[
      '#wxSlot{min-height:130px!important;height:auto!important;max-height:none!important;overflow:visible!important;margin:0 0 12px!important}',
      '#wxSlot .wx-card,#wxTehran{min-height:122px!important;height:auto!important;max-height:none!important;overflow:visible!important;padding:14px!important}',
      '#wxSlot .wx-meta,#wxSlot .wx-foot{display:block!important;opacity:1!important;visibility:visible!important}',
      '#wxSlot .wx-row{align-items:center}'
    ].join('');
    document.head.appendChild(st);
  }catch(e){}

  function placeHealthUnderWx(){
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
      if(slot.nextSibling) host.insertBefore(health, slot.nextSibling);
      else host.appendChild(health);
    }catch(e){}
  }

  function run(){
    try{
      var slot=document.getElementById('wxSlot');
      if(slot){
        slot.style.minHeight='130px';
        slot.style.height='auto';
        slot.style.overflow='visible';
        var card=slot.querySelector('.wx-card,#wxTehran');
        if(card){ card.style.height='auto'; card.style.overflow='visible'; card.style.minHeight='122px'; }
      }
      placeHealthUnderWx();
    }catch(e){}
  }

  if(typeof render==='function' && !render.__wxHealth49){
    var _r=render;
    render=function(){
      var out=_r.apply(this,arguments);
      setTimeout(run, 20);
      setTimeout(run, 120);
      setTimeout(run, 400);
      return out;
    };
    render.__wxHealth49=true;
  }

  setInterval(run, 2000);
  setTimeout(run, 300);
  setTimeout(run, 1000);
  setTimeout(run, 2000);
  console.log('wx-health-v49 active');
})();
