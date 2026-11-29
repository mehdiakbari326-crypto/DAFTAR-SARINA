/* weather-tehran-v36: Tehran weather via Open-Meteo + kid animations on home */
(function(){
  var CACHE_KEY = 'sarina-weather-teh-v1';
  var CACHE_MS = 20 * 60 * 1000;
  var API = 'https://api.open-meteo.com/v1/forecast?latitude=35.6892&longitude=51.3890&current=temperature_2m,weather_code,wind_speed_10m,relative_humidity_2m,is_day&timezone=Asia%2FTehran';

  try{
    var st=document.createElement('style');
    st.id='weather-tehran-v36-css';
    st.textContent=[
      '.wx-card{position:relative;overflow:hidden;border-radius:24px;padding:14px 14px 12px;margin:0 0 12px;color:#1e293b;background:linear-gradient(145deg,#E0F2FE,#FEF3C7 55%,#FCE7F3);border:2px solid rgba(255,255,255,.7);box-shadow:0 10px 28px rgba(56,189,248,.18)}',
      '.wx-card.night{background:linear-gradient(145deg,#1e293b,#312e81 50%,#4c1d95);color:#f8fafc}',
      '.wx-card.rain{background:linear-gradient(145deg,#94A3B8,#64748B 40%,#38BDF8)}',
      '.wx-card.snow{background:linear-gradient(145deg,#F8FAFC,#E2E8F0 50%,#BAE6FD);color:#0f172a}',
      '.wx-card.storm{background:linear-gradient(145deg,#334155,#1e293b 40%,#6366F1);color:#fff}',
      '.wx-row{display:flex;align-items:center;justify-content:space-between;gap:10px;position:relative;z-index:2}',
      '.wx-left{display:flex;align-items:center;gap:10px}',
      '.wx-icon{font-size:42px;line-height:1;filter:drop-shadow(0 4px 8px rgba(0,0,0,.12))}',
      '.wx-title{font-weight:900;font-size:15px}',
      '.wx-sub{font-size:12px;font-weight:700;opacity:.9}',
      '.wx-temp{font-size:28px;font-weight:900;letter-spacing:-.5px}',
      '.wx-meta{font-size:11px;font-weight:700;opacity:.85;margin-top:2px;text-align:left}',
      '.wx-stage{pointer-events:none;position:absolute;inset:0;overflow:hidden;z-index:1}',
      '.wx-sun{position:absolute;top:8px;left:18px;width:54px;height:54px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#FFF7AE,#FDBA74 45%,#F59E0B);box-shadow:0 0 24px rgba(251,191,36,.75);animation:wxSpin 12s linear infinite}',
      '.wx-sun::after{content:"";position:absolute;inset:-10px;border-radius:50%;background:radial-gradient(circle,rgba(253,224,71,.45),transparent 70%);animation:wxPulse 2.4s ease-in-out infinite}',
      '@keyframes wxSpin{to{transform:rotate(360deg)}}',
      '@keyframes wxPulse{0%,100%{transform:scale(1);opacity:.7}50%{transform:scale(1.15);opacity:1}}',
      '.wx-cloud{position:absolute;background:#fff;border-radius:40px;opacity:.85;animation:wxCloud 9s ease-in-out infinite}',
      '.wx-cloud:before,.wx-cloud:after{content:"";position:absolute;background:#fff;border-radius:50%}',
      '.wx-cloud.c1{width:70px;height:28px;top:18px;right:20px}',
      '.wx-cloud.c1:before{width:34px;height:34px;top:-16px;left:12px}',
      '.wx-cloud.c1:after{width:26px;height:26px;top:-10px;left:36px}',
      '.wx-cloud.c2{width:56px;height:22px;top:40px;right:90px;opacity:.65;animation-duration:12s;animation-delay:-3s}',
      '.wx-cloud.c2:before{width:28px;height:28px;top:-12px;left:10px}',
      '.wx-cloud.c2:after{width:22px;height:22px;top:-8px;left:30px}',
      '@keyframes wxCloud{0%,100%{transform:translateX(0)}50%{transform:translateX(-18px)}}',
      '.wx-drop{position:absolute;width:3px;height:12px;background:linear-gradient(#fff,rgba(147,197,253,.2));border-radius:2px;animation:wxRain 0.9s linear infinite;opacity:.85}',
      '@keyframes wxRain{0%{transform:translateY(-10px);opacity:0}20%{opacity:1}100%{transform:translateY(110px);opacity:.2}}',
      '.wx-flake{position:absolute;color:#fff;font-size:12px;animation:wxSnow 4s linear infinite;text-shadow:0 1px 2px rgba(0,0,0,.15)}',
      '@keyframes wxSnow{0%{transform:translateY(-10px) rotate(0);opacity:0}15%{opacity:1}100%{transform:translateY(120px) rotate(180deg);opacity:.3}}',
      '.wx-wind{position:absolute;height:3px;border-radius:3px;background:rgba(255,255,255,.75);animation:wxWind 1.4s ease-in-out infinite}',
      '@keyframes wxWind{0%{transform:translateX(-30px);opacity:0}40%{opacity:1}100%{transform:translateX(80px);opacity:0}}',
      '.wx-moon{position:absolute;top:10px;left:22px;width:42px;height:42px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#F8FAFC,#E2E8F0 60%,#94A3B8);box-shadow:0 0 18px rgba(248,250,252,.5)}',
      '.wx-foot{position:relative;z-index:2;margin-top:6px;font-size:10px;font-weight:700;opacity:.75}'
    ].join('');
    document.head.appendChild(st);
  }catch(e){}

  function faNum(n){
    try{ if(typeof fa==='function') return fa(n); }catch(e){}
    var s=String(n), map='۰۱۲۳۴۵۶۷۸۹';
    return s.replace(/\d/g,function(d){return map[+d]});
  }

  function decode(code, isDay){
    code = +code || 0;
    if(code===0) return {key: isDay?'sun':'clear_night', label: isDay?'آفتابی درخشان':'آسمان صاف', emoji: isDay?'☀️':'🌙'};
    if(code===1||code===2) return {key: isDay?'partly':'partly_night', label:'نیمه‌ابری', emoji: isDay?'⛅':'☁️'};
    if(code===3) return {key:'cloud', label:'ابری', emoji:'☁️'};
    if(code===45||code===48) return {key:'fog', label:'مه‌آلود', emoji:'🌫️'};
    if(code>=51&&code<=57) return {key:'rain', label:'نم‌نم باران', emoji:'🌦️'};
    if(code>=61&&code<=67) return {key:'rain', label:'بارانی', emoji:'🌧️'};
    if(code>=71&&code<=77) return {key:'snow', label:'برفی', emoji:'❄️'};
    if(code>=80&&code<=82) return {key:'rain', label:'رگبار', emoji:'🌦️'};
    if(code>=85&&code<=86) return {key:'snow', label:'رگبار برف', emoji:'🌨️'};
    if(code>=95) return {key:'storm', label:'رعد و برق', emoji:'⛈️'};
    return {key:'cloud', label:'متغیر', emoji:'🌤️'};
  }

  function stageHTML(info, wind){
    var k=info.key;
    var h='<div class="wx-stage" aria-hidden="true">';
    if(k==='sun'){
      h+='<div class="wx-sun"></div>';
    }else if(k==='clear_night'||k==='partly_night'){
      h+='<div class="wx-moon"></div>';
      h+='<div class="wx-cloud c2"></div>';
    }else if(k==='partly'){
      h+='<div class="wx-sun" style="transform:scale(.75);top:6px;left:10px"></div>';
      h+='<div class="wx-cloud c1"></div>';
    }else if(k==='cloud'||k==='fog'){
      h+='<div class="wx-cloud c1"></div><div class="wx-cloud c2"></div>';
    }else if(k==='rain'||k==='storm'){
      h+='<div class="wx-cloud c1"></div>';
      for(var i=0;i<14;i++){
        var left=6+i*7+(i%3)*3;
        var delay=(i%7)*0.12;
        var dur=0.7+(i%5)*0.08;
        h+='<span class="wx-drop" style="left:'+left+'%;animation-delay:'+delay+'s;animation-duration:'+dur+'s"></span>';
      }
    }else if(k==='snow'){
      h+='<div class="wx-cloud c1"></div>';
      for(var j=0;j<12;j++){
        var lx=8+j*7.5;
        var dly=(j%6)*0.35;
        var du=3.2+(j%4)*0.4;
        h+='<span class="wx-flake" style="left:'+lx+'%;animation-delay:'+dly+'s;animation-duration:'+du+'s">❄</span>';
      }
    }
    if(wind>=20){
      for(var w=0;w<4;w++){
        h+='<span class="wx-wind" style="top:'+(28+w*14)+'%;left:10%;width:'+(40+w*12)+'px;animation-delay:'+(w*0.2)+'s"></span>';
      }
    }
    h+='</div>';
    return h;
  }

  function cardClass(info, isDay){
    var c='wx-card';
    if(!isDay && (info.key==='sun'||info.key==='partly'||info.key==='clear_night'||info.key==='partly_night')) c+=' night';
    if(info.key==='rain') c+=' rain';
    if(info.key==='snow') c+=' snow';
    if(info.key==='storm') c+=' storm';
    return c;
  }

  function renderCard(data){
    if(!data) return '<section class="wx-card"><div class="wx-title">هوای تهران</div><div class="wx-sub">در حال دریافت…</div></section>';
    var code=data.weather_code;
    var isDay=!!data.is_day;
    var info=decode(code, isDay);
    var temp=Math.round(data.temperature_2m);
    var wind=Math.round(data.wind_speed_10m||0);
    var hum=Math.round(data.relative_humidity_2m||0);
    var h='<section class="'+cardClass(info,isDay)+'" id="wxTehran">';
    h+=stageHTML(info, wind);
    h+='<div class="wx-row">';
    h+='<div class="wx-left"><div class="wx-icon">'+info.emoji+'</div><div>';
    h+='<div class="wx-title">تهران · '+info.label+'</div>';
    h+='<div class="wx-sub">امروز برای سارینا</div>';
    h+='</div></div>';
    h+='<div style="text-align:left">';
    h+='<div class="wx-temp">'+faNum(temp)+'°</div>';
    h+='<div class="wx-meta">💨 '+faNum(wind)+' · 💧 '+faNum(hum)+'٪</div>';
    h+='</div></div>';
    h+='<div class="wx-foot">منبع: Open-Meteo · به‌روز برای تهران</div>';
    h+='</section>';
    return h;
  }

  var lastData=null;
  function readCache(){
    try{
      var raw=localStorage.getItem(CACHE_KEY);
      if(!raw) return null;
      var o=JSON.parse(raw);
      if(!o || !o.t || !o.d) return null;
      if(Date.now()-o.t > CACHE_MS) return null;
      return o.d;
    }catch(e){ return null; }
  }
  function writeCache(d){
    try{ localStorage.setItem(CACHE_KEY, JSON.stringify({t:Date.now(), d:d})); }catch(e){}
  }

  function fetchWeather(){
    return fetch(API, {cache:'no-store'}).then(function(r){
      if(!r.ok) throw new Error('wx '+r.status);
      return r.json();
    }).then(function(j){
      lastData = j && j.current ? j.current : null;
      if(lastData) writeCache(lastData);
      return lastData;
    });
  }

  function inject(){
    try{
      var host=document.querySelector('.shell main') || document.querySelector('main') || document.querySelector('.shell');
      if(!host) return;
      var existing=document.getElementById('wxTehran');
      var html=renderCard(lastData || readCache());
      if(existing){
        var tmp=document.createElement('div');
        tmp.innerHTML=html;
        var neu=tmp.firstChild;
        if(existing.parentNode) existing.parentNode.replaceChild(neu, existing);
        return;
      }
      try{ if(typeof view!=='undefined' && view && view!=='today') return; }catch(e){}
      host.insertAdjacentHTML('afterbegin', html);
    }catch(e){}
  }

  function boot(){
    lastData = readCache();
    inject();
    fetchWeather().then(function(){ inject(); }).catch(function(){ inject(); });
  }

  try{
    if(typeof render==='function'){
      var _r=render;
      render=function(){
        var out=_r.apply(this, arguments);
        setTimeout(function(){
          try{
            if(typeof view==='undefined' || view==='today') inject();
          }catch(e){ inject(); }
        }, 40);
        return out;
      };
    }
  }catch(e){}

  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', function(){ setTimeout(boot, 500); });
  else setTimeout(boot, 500);
  setTimeout(boot, 1500);

  console.log('weather-tehran-v36 active');
})();
