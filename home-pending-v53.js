/* home-pending-v53: don't show stale pending; rely on child-stats globals for scores */
(function(){
  function isChild(){
    try{
      if(typeof deviceRole!=='undefined' && deviceRole==='child') return true;
      return (localStorage.getItem('daftar-device-role-v2')||'')==='child';
    }catch(e){ return false; }
  }
  // After DOM render, strip false "در انتظار تأیید" when task already has status
  function cleanupLabels(){
    if(!isChild()) return;
    try{
      var today=(typeof todayKey==='function')?todayKey():'';
      document.querySelectorAll('.sh-task').forEach(function(row){
        var btn=row.querySelector('[data-act="mark"][data-id]');
        if(!btn) return;
        var id=btn.getAttribute('data-id');
        var st=null;
        try{ st=((((S.days||{})[today]||{}).tasks)||{})[id]; st=st&&st.s; }catch(e){}
        if(st==='done'||st==='missed'){
          var muted=row.querySelector('.t .muted');
          if(muted && /انتظار/.test(muted.textContent||'')) muted.remove();
          row.classList.remove('pend');
          if(st==='done') row.classList.add('done');
          if(st==='missed') row.classList.add('missed');
        }
      });
    }catch(e){}
  }
  if(typeof render==='function' && !render.__pend53){
    var _r=render;
    render=function(){
      var out=_r.apply(this,arguments);
      setTimeout(cleanupLabels, 30);
      setTimeout(cleanupLabels, 150);
      return out;
    };
    render.__pend53=true;
  }
  setTimeout(cleanupLabels, 800);
  console.log('home-pending-v53 active');
})();
