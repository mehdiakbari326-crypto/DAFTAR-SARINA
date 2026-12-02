/* task-sync-v56b: sync full speed; render only when task data changes; pin scroll */
(function(){
  var lastDaysSig = '';

  function yNow(){
    try{ return window.scrollY||window.pageYOffset||window.__sarinaLastScrollY||0; }catch(e){ return 0; }
  }
  function pin(y){
    try{
      window.scrollTo(0,y);
      requestAnimationFrame(function(){ try{ window.scrollTo(0,y); }catch(e){} });
      setTimeout(function(){ try{ window.scrollTo(0,y); }catch(e){} }, 40);
      setTimeout(function(){ try{ window.scrollTo(0,y); }catch(e){} }, 120);
    }catch(e){}
  }
  function daysSig(){
    try{
      var d=S.days||{};
      return Object.keys(d).sort().map(function(k){
        return k+':'+JSON.stringify((d[k]&&d[k].tasks)||{})+':'+JSON.stringify((d[k]&&d[k].behaviors)||{});
      }).join('|');
    }catch(e){ return ''; }
  }
  function forceRender(){
    try{
      var y=yNow();
      window.__sarinaForceRender = true;
      if(typeof render==='function') render();
      pin(y);
    }catch(e){}
    setTimeout(function(){ try{ window.__sarinaForceRender = false; }catch(e){} }, 400);
  }
  function renderIfChanged(){
    try{
      var sig=daysSig();
      if(sig && sig!==lastDaysSig){
        lastDaysSig = sig;
        forceRender();
        return true;
      }
      if(!lastDaysSig) lastDaysSig = sig;
    }catch(e){}
    return false;
  }

  function forcePush(){
    try{
      var a=window.__sarinaSync;
      if(a && typeof a.push==='function') return Promise.resolve(a.push());
    }catch(e){}
    return Promise.resolve(false);
  }

  try{
    document.addEventListener('click', function(e){
      var t=e.target && e.target.closest && e.target.closest('[data-act]');
      if(!t) return;
      var a=t.getAttribute('data-act');
      if(a!=='mark' && a!=='mark-beh' && a!=='approve' && a!=='reject' && a!=='approve-pending' && a!=='reject-pending' && a!=='approve-all') return;
      setTimeout(function(){
        try{
          var role=(typeof deviceRole!=='undefined')?deviceRole:(localStorage.getItem('daftar-device-role-v2')||'');
          if(role==='parent' || (typeof isParent!=='undefined' && isParent)){
            forcePush().then(function(){ forceRender(); });
          }else{
            forcePush();
          }
        }catch(err){}
      }, 80);
      setTimeout(function(){ forceRender(); }, 200);
    }, true);
  }catch(e){}

  function patchSync(){
    try{
      var a=window.__sarinaSync;
      if(!a || a.__taskSync56b) return !!a;
      var pullS = a.pullSilent || a.pull;
      if(typeof pullS!=='function') return false;
      var orig = pullS.bind(a);
      a.pullSilent = function(){
        var y=yNow();
        return orig().then(function(ok){
          try{ renderIfChanged(); pin(y); }catch(e){}
          return ok;
        });
      };
      a.__taskSync56b = true;
      return true;
    }catch(e){ return false; }
  }

  setInterval(function(){
    try{ renderIfChanged(); }catch(e){}
  }, 2000);

  setInterval(function(){
    try{
      if(document.visibilityState!=='visible') return;
      var a=window.__sarinaSync;
      if(a && typeof a.pullSilent==='function') a.pullSilent();
    }catch(e){}
  }, 4000);

  function prunePendingLabels(){
    try{
      var today=(typeof todayKey==='function')?todayKey():'';
      var list=S.pendingChanges||[];
      var live={};
      list.forEach(function(p){
        if(!p || p.status==='approved' || p.status==='rejected') return;
        if(p.status && p.status!=='pending') return;
        var pay=p.payload||{};
        if(pay.k && pay.k!==today) return;
        if(p.type==='mark' && pay.id) live[pay.id]=1;
      });
      document.querySelectorAll('.sh-task').forEach(function(row){
        var btn=row.querySelector('[data-act="mark"][data-id]');
        if(!btn) return;
        var id=btn.getAttribute('data-id');
        var st=null;
        try{ st=((((S.days||{})[today]||{}).tasks)||{})[id]; st=st&&st.s; }catch(e){}
        row.classList.remove('done','missed','pend');
        var ok=row.querySelector('.ok'); var no=row.querySelector('.no');
        if(ok) ok.classList.toggle('on', st==='done');
        if(no) no.classList.toggle('on', st==='missed');
        if(st==='done') row.classList.add('done');
        if(st==='missed') row.classList.add('missed');
        var muted=row.querySelector('.t .muted');
        if(st==='done'||st==='missed'){
          if(muted) muted.remove();
        }else if(live[id]){
          row.classList.add('pend');
        }else if(muted && /انتظار/.test(muted.textContent||'')){
          muted.remove();
        }
      });
    }catch(e){}
  }
  setInterval(prunePendingLabels, 1500);

  function refreshWx(){
    try{
      var API='https://api.open-meteo.com/v1/forecast?latitude=35.6892&longitude=51.3890&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=Asia%2FTehran';
      fetch(API,{cache:'no-store'}).then(function(r){return r.json()}).then(function(j){
        var cur=j&&j.current; if(!cur) return;
        try{ localStorage.setItem('sarina-wx-cache', JSON.stringify({t:Date.now(),d:cur})); }catch(e){}
        var temp=Math.round(cur.temperature_2m);
        var hum=Math.round(cur.relative_humidity_2m||0);
        var wind=Math.round(cur.wind_speed_10m||0);
        var code=cur.weather_code;
        var emoji='☁️', label='ابری';
        if(code===0){ emoji='☀️'; label='آفتابی'; }
        else if(code<=3){ emoji='⛅'; label='نیمه ابری'; }
        else if(code>=51 && code<70){ emoji='🌧️'; label='بارانی'; }
        else if(code>=71){ emoji='❄️'; label='برفی'; }
        else if(code>=95){ emoji='⛈️'; label='رعد و برق'; }
        var el=document.getElementById('wxTehran');
        if(el){
          var fa=function(n){return String(n).replace(/\d/g,function(d){return '۰۱۲۳۴۵۶۷۸۹'[d]})};
          var tempEl=el.querySelector('.wx-temp');
          var titleEl=el.querySelector('.wx-title');
          var iconEl=el.querySelector('.wx-icon');
          var metaEl=el.querySelector('.wx-meta');
          if(tempEl) tempEl.textContent=fa(temp)+'°';
          if(titleEl) titleEl.textContent='تهران · '+label;
          if(iconEl) iconEl.textContent=emoji;
          if(metaEl) metaEl.textContent='💨 '+fa(wind)+' · 💧 '+fa(hum)+'٪';
        }
      }).catch(function(){});
    }catch(e){}
  }
  setInterval(refreshWx, 20*60*1000);
  document.addEventListener('visibilitychange', function(){
    if(document.visibilityState==='visible') refreshWx();
  });
  setTimeout(refreshWx, 2500);
  setTimeout(function(){ try{ lastDaysSig = daysSig(); }catch(e){} }, 500);

  var tries=0;
  (function wait(){ tries++; patchSync(); if(tries<40) setTimeout(wait,150); })();
  console.log('task-sync-v56b active');
})();
