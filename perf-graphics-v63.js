/* perf-graphics-v63: Android-friendly graphics budget
 * - kill backdrop-filter / heavy filters
 * - pause infinite animations when tab hidden
 * - prefer lighter shadows
 */
(function(){
  var css=[
    '*{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}',
    '.card,.sh-card,.btn,.ok,.no,.fun-hero,.hero{will-change:auto!important}',
    'html.perf-paused *{animation-play-state:paused!important}',
    '.sh-task,.sh-pick-mascot,.sh-theme-btn{box-shadow:0 4px 12px rgba(0,0,0,.08)!important}',
    'html.perf-lite .kw-blob,html.perf-lite .kw-wrap{animation:none!important}',
    'html.perf-lite .mascot,html.perf-lite .sh-mascot,html.perf-lite #shMascotBtn{animation:none!important}',
    'html.perf-lite .kw-acc{animation:none!important}'
  ].join('');

  try{
    var st=document.createElement('style');
    st.id='perf-graphics-v63';
    st.textContent=css;
    document.head.appendChild(st);
  }catch(e){}

  function markLite(){
    var lite=false;
    try{
      var dm=navigator.deviceMemory;
      var hc=navigator.hardwareConcurrency||8;
      if((dm && dm<=4) || hc<=4) lite=true;
      var ua=navigator.userAgent||'';
      if(/Android/i.test(ua)) lite=true;
    }catch(e){ lite=true; }
    try{
      if(lite) document.documentElement.classList.add('perf-lite');
      else document.documentElement.classList.remove('perf-lite');
    }catch(e){}
    return lite;
  }
  markLite();

  function onVis(){
    try{
      if(document.visibilityState==='hidden') document.documentElement.classList.add('perf-paused');
      else document.documentElement.classList.remove('perf-paused');
    }catch(e){}
  }
  try{ document.addEventListener('visibilitychange', onVis); onVis(); }catch(e){}

  window.__sarinaPerf={
    lite: function(){ return document.documentElement.classList.contains('perf-lite'); },
    paused: function(){ return document.documentElement.classList.contains('perf-paused'); }
  };
  console.log('perf-graphics-v63 active lite='+(document.documentElement.classList.contains('perf-lite')));
})();
