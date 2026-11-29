/* weather-tehran-v42: no layout jump — fixed slot + sync inject after render */
(function(){
  var CACHE_KEY = 'sarina-weather-teh-v1';
  var CACHE_MS = 20 * 60 * 1000;
  var API = 'https://api.open-meteo.com/v1/forecast?latitude=35.6892&longitude=51.3890&current=temperature_2m,weather_code,wind_speed_10m,relative_humidity_2m,is_day&timezone=Asia%2FTehran';
  var SLOT_H = 118;
  var lastData = null;
  var fetching = false;

  try{
    var st=document.createElement('style');
    st.id='weather-tehran-v42-css';
    st.textContent=[
      '#wxSlot{min-height:'+SLOT_H+'px;height:auto;margin:0 0 12px;display:block;box-sizing:border-box}',
      '#wxSlot:empty{min-height:'+SLOT_H+'px}',
      '.wx-card{position:relative;overflow:hidden;border-radius:24px;padding:14px 14px 12px;margin:0;color:#1e293b;',
      'background:linear-gradient(145deg,#E0F2FE,#FEF3C7 55%,#FCE7F3);border:2px solid rgba(255,255,255,.7);',
      'box-shadow:0 10px 28px rgba(56,189,248,.18);min-height:'+(SLOT_H-4)+'px;box-sizing:border-box}',
      '.wx-card.night{background:linear-gradient(145deg,#1e293b,#312e81 50%,#4c1d95);color:#f8fafc}',
      '.wx-card.rain{background:linear-gradient(145deg,#94A3B8,#64748B 40%,#38BDF8)}',
      '.wx-card.snow{background:linear-gradient(145deg,#F8FAFC,#E2E8F0 50%,#BAE6FD);color:#0f172a}',
      '.wx-card.storm{background:linear-gradient(145deg,#334155,#1e293b 40%,#6366F1);color:#fff}',
      '.wx-row{display:flex;align-items:center;justify-content:space-between;gap:10px;position:relative;z-index:2}',
      '.wx-left{display:flex;align-items:center;gap:10px}',
      '.wx-icon{font-size:40px;line-height:1;width:48px;text-align:center}',
      '.wx-title{font-weight:900;font-size:15px}',
      '.wx-sub{font-size:12px;font-weight:700;opacity:.9}',
      '.wx-temp{font-size:26px;font-weight:900}',
      '.wx-meta{font-size:11px;font-weight:700;opacity:.85;margin-top:2px;text-align:left}',
      '.wx-foot{font-size:10px;opacity:.7;margin-top:6px;font-weight:600}',
      '.wx-stage{display:none}'
    ].join('');
    document.head.appendChild(st);
  }catch(e){}

  function faNum(n){
    try{
      return String(n).replace(/\d/g,function(d){return '۰۱۲۳۴۵۶۷۸۹'[+d]});
    }catch(e){ return String(n); }
  }

  function codeInfo(code, isDay){
    var c = code == null ? -1 : +code;
    if(c === 0) return {emoji: isDay ? '☀️' : '🌙', label: isDay ? 'آفتابی' : 'شب صاف', cls: isDay ? '' : 'night'};
    if(c === 1 || c === 2) return {emoji: isDay ? '🌤️' : '☁️', label: 'کمی ابری', cls: ''};
    if(c === 3) return {emoji: '☁️', label: 'ابری', cls: ''};
    if(c === 45 || c === 48) return {emoji: '🌫️', label: 'مه', cls: ''};
    if(c >= 51 && c <= 67) return {emoji: '🌧️', label: 'بارانی', cls: 'rain'};
    if(c >= 71 && c <= 77) return {emoji: '❄️', label: 'برفی', cls: 'snow'};
    if(c >= 80 && c <= 82) return {emoji: '🌦️', label: 'رگبار', cls: 'rain'};
    if(c >= 95) return {emoji: '⛈️', label: 'رعد و برق', cls: 'storm'};
    return {emoji: '🌡️', label: 'تهران', cls: ''};
  }

  function cardHtml(data){
    var temp = data && data.temperature_2m != null ? Math.round(data.temperature_2m) : '—';
    var wind = data && data.wind_speed_10m != null ? Math.round(data.wind_speed_10m) : '—';
    var hum = data && data.relative_humidity_2m != null ? Math.round(data.relative_humidity_2m) : '—';
    var isDay = data && data.is_day === 1;
    var info = codeInfo(data && data.weather_code, isDay);
    var h = '<section id="wxTehran" class="wx-card '+(info.cls||'')+'" aria-label="هوای تهران">';
    h += '<div class="wx-row"><div class="wx-left">';
    h += '<div class="wx-icon">'+info.emoji+'</div>';
    h += '<div><div class="wx-title">تهران · '+info.label+'</div>';
    h += '<div class="wx-sub">امروز برای سارینا</div></div></div>';
    h += '<div style="text-align:left"><div class="wx-temp">'+faNum(temp)+'°</div>';
    h += '<div class="wx-meta">💨 '+faNum(wind)+' · 💧 '+faNum(hum)+'٪</div></div></div>';
    h += '<div class="wx-foot">منبع: Open-Meteo</div></section>';
    return h;
  }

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

  function hostMain(){
    return document.querySelector('.shell main') || document.querySelector('main');
  }

  function ensureSlot(host){
    var slot = document.getElementById('wxSlot');
    if(slot && host.contains(slot)) return slot;
    slot = document.createElement('div');
    slot.id = 'wxSlot';
    slot.style.minHeight = SLOT_H + 'px';
    if(host.firstChild) host.insertBefore(slot, host.firstChild);
    else host.appendChild(slot);
    return slot;
  }

  function fillSlot(slot, data){
    var html = cardHtml(data || lastData || readCache());
    var existing = slot.querySelector('#wxTehran');
    var sig = data ? (data.temperature_2m+'|'+data.weather_code+'|'+data.is_day) : 'empty';
    if(existing && slot.getAttribute('data-sig') === sig) return;
    slot.innerHTML = html;
    slot.setAttribute('data-sig', sig);
  }

  function injectSync(){
    try{
      try{ if(typeof view !== 'undefined' && view && view !== 'today') {
        var old = document.getElementById('wxSlot');
        if(old) old.style.display = 'none';
        return;
      }}catch(e){}
      var host = hostMain();
      if(!host) return;
      var y = window.scrollY || 0;
      var slot = ensureSlot(host);
      slot.style.display = 'block';
      fillSlot(slot, lastData || readCache());
      if(Math.abs((window.scrollY||0) - y) > 2) window.scrollTo(0, y);
    }catch(e){}
  }

  function fetchWeather(){
    if(fetching) return Promise.resolve(lastData);
    fetching = true;
    return fetch(API, {cache:'no-store'}).then(function(r){
      if(!r.ok) throw new Error('wx '+r.status);
      return r.json();
    }).then(function(j){
      lastData = j && j.current ? j.current : null;
      if(lastData) writeCache(lastData);
      fetching = false;
      injectSync();
      return lastData;
    }).catch(function(){ fetching = false; });
  }

  function patchRender(){
    try{
      if(typeof render !== 'function') return false;
      if(render.__wx42) return true;
      var _r = render;
      render = function(){
        var y = window.scrollY || window.pageYOffset || 0;
        var out = _r.apply(this, arguments);
        try{ injectSync(); }catch(e){}
        try{
          window.scrollTo(0, y);
          requestAnimationFrame(function(){ window.scrollTo(0, y); });
        }catch(e){}
        return out;
      };
      render.__wx42 = true;
      return true;
    }catch(e){ return false; }
  }

  function boot(){
    lastData = readCache();
    injectSync();
    fetchWeather();
  }

  var tries = 0;
  (function waitPatch(){
    tries++;
    if(patchRender()) return;
    if(tries < 30) setTimeout(waitPatch, 100);
  })();

  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function(){ setTimeout(boot, 300); });
  else setTimeout(boot, 300);
  setTimeout(boot, 1200);

  console.log('weather-tehran-v42 active (no-jump)');
})();
