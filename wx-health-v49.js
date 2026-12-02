/* wx-health-v49c: full weather height; place health once after render — no scroll */
(function(){
  try{
    var old=document.getElementById('wx-health-v49-css');
    if(old&&old.parentNode) old.parentNode.removeChild(old);
    var st=document.createElement('style');
    st.id='wx-health-v49-css';
    st.textContent='#wxTehran,.wx-card{min-height:88px!important;height:auto!important;overflow:visible!important}#wxTehran .wx-icon{font-size:36px!important}';
    document.head.appendChild(st);
  }catch(e){}

  function placeHealth(){
    try{
      var wx=document.getElementById('wxTehran');
      var health=document.getElementById('healthHome')||document.querySelector('.health-home,.sh-health');
      if(!wx||!health) return;
      if(health.previousElementSibling===wx) return;
      if(wx.parentNode){
        if(wx.nextSibling) wx.parentNode.insertBefore(health, wx.nextSibling);
        else wx.parentNode.appendChild(health);
      }
    }catch(e){}
  }

  if(typeof render==='function' && !render.__wxHealth49){
    var _r=render;
    render=function(){
      var out=_r.apply(this,arguments);
      setTimeout(placeHealth, 30);
      return out;
    };
    render.__wxHealth49=true;
  }
  setTimeout(placeHealth, 800);
  console.log('wx-health-v49c active');
})();
