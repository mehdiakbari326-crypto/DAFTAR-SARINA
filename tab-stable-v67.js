/* tab-stable-v67: no jump when switching header tabs / opening mascot-theme modal */
(function(){
  var locked=false, y=0;

  function freeze(){
    try{
      y=window.scrollY||document.documentElement.scrollTop||0;
      locked=true;
      document.body.style.overflow='hidden';
      document.documentElement.style.overflow='hidden';
    }catch(e){}
  }
  function unfreeze(){
    try{
      document.body.style.overflow='';
      document.documentElement.style.overflow='';
      locked=false;
      if(typeof y==='number'){
        var yy=y;
        requestAnimationFrame(function(){
          try{ window.scrollTo(0, yy); }catch(e){}
        });
      }
    }catch(e){}
  }

  try{
    document.addEventListener('click', function(e){
      var t=e.target;
      if(!t||!t.closest) return;
      if(t.closest('[data-special="mascot"],[data-special="theme"],#shMascotOpen,#shThemeOpen')){
        freeze();
      }
      if(t.closest('[data-close="1"],.sh-nav-backdrop,.sh-nav-x')){
        setTimeout(unfreeze, 30);
      }
      if(t.closest('#mainTabs [data-act="view"], .fun-tabs [data-act="view"]')){
        var keep=window.scrollY||0;
        setTimeout(function(){
          try{ if(Math.abs((window.scrollY||0)-keep)>2) window.scrollTo(0, keep); }catch(e){}
        }, 0);
        setTimeout(function(){
          try{ if(Math.abs((window.scrollY||0)-keep)>2) window.scrollTo(0, keep); }catch(e){}
        }, 50);
      }
    }, true);
  }catch(e){}

  setInterval(function(){
    try{
      var m=document.getElementById('shNavModal');
      if(locked && m && (m.style.display==='none' || !m.offsetParent)){
        unfreeze();
      }
    }catch(e){}
  }, 400);

  try{
    var st=document.createElement('style');
    st.id='tab-stable-v67-css';
    st.textContent=[
      '#mainTabs, body.sh-child .fun-tabs{min-height:56px!important;align-items:stretch!important}',
      '#mainTabs button, body.sh-child .fun-tabs button{',
      '  min-height:52px!important;display:flex!important;flex-direction:column!important;',
      '  align-items:center!important;justify-content:center!important;',
      '}',
      '#mainTabs .tab-icon, body.sh-child .fun-tabs .tab-icon{',
      '  width:24px!important;height:24px!important;min-height:24px!important;',
      '  display:flex!important;align-items:center!important;justify-content:center!important;',
      '  overflow:hidden!important;line-height:1!important;',
      '}',
      '#mainTabs .tab-icon .kw-blob, body.sh-child .fun-tabs .tab-icon .kw-blob{',
      '  width:22px!important;height:22px!important;',
      '}',
      '#mainTabs button, body.sh-child .fun-tabs button{transform:none!important}',
      '#mainTabs button[aria-selected="true"], body.sh-child .fun-tabs button[aria-selected="true"]{transform:none!important}'
    ].join('');
    document.head.appendChild(st);
  }catch(e){}

  console.log('tab-stable-v67 active');
})();
