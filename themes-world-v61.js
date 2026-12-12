/* themes-world-v61: world themes + unlock-by-progress + mascot accessories
 * Does NOT touch sync/tabs/scroll logic.
 */
(function(){
  var LS_UNLOCK='sarina-theme-unlocks-v1';

  var WORLDS=[
    {id:'unicorn',  icon:'\ud83e\udd84', name:'\u06cc\u0648\u0646\u06cc\u06a9\u0648\u0631\u0646', free:true,  blurb:'\u062f\u0646\u06cc\u0627\u06cc \u0633\u062a\u0627\u0631\u0647 \u0648 \u0631\u0648\u06cc\u0627'},
    {id:'princess', icon:'\ud83d\udc51', name:'\u0642\u0644\u0639\u0647 \u067e\u0631\u0646\u0633\u0633', free:true,  blurb:'\u062a\u0627\u062c \u0648 \u0637\u0648\u0645\u0627\u0631\u0647\u0627\u06cc \u0635\u0648\u0631\u062a\u06cc'},
    {id:'ocean',    icon:'\ud83c\udf0a', name:'\u0622\u06a9\u0648\u0627\u0631\u06cc\u0648\u0645', free:true,  blurb:'\u062d\u0628\u0627\u0628 \u0648 \u0622\u0628 \u0622\u0631\u0627\u0645'},
    {id:'forest',   icon:'\ud83c\udf32', name:'\u062c\u0646\u06af\u0644 \u0646\u0648\u0631\u0627\u0646\u06cc', free:true,  blurb:'\u0628\u0631\u06af \u0648 \u06a9\u0631\u0645 \u0634\u0628\u200c\u062a\u0627\u0628'},
    {id:'candy',    icon:'\ud83c\udf6c', name:'\u0634\u06cc\u0631\u06cc\u0646\u06cc\u200c\u0641\u0631\u0648\u0634\u06cc', free:true,  blurb:'\u062f\u0648\u0646\u0627\u062a \u0648 \u0622\u0628\u0646\u0628\u0627\u062a'},
    {id:'rainbow',  icon:'\ud83c\udf08', name:'\u0631\u0646\u06af\u06cc\u0646\u200c\u06a9\u0645\u0627\u0646', free:false, need:'streak3', blurb:'\u06f3 \u0631\u0648\u0632 \u067e\u0634\u062a\u200c\u0633\u0631\u0647\u0645 \u0633\u062a\u0627\u0631\u0647 \u0628\u06af\u06cc\u0631'},
    {id:'sunset',   icon:'\ud83c\udf05', name:'\u063a\u0631\u0648\u0628 \u0637\u0644\u0627\u06cc\u06cc', free:false, need:'weekGoal', blurb:'\u0631\u0633\u06cc\u062f\u0646 \u0628\u0647 \u0647\u062f\u0641 \u0647\u0641\u062a\u0647'}
  ];

  function weekScore(){
    try{
      if(typeof safeWeekScore==='function') return safeWeekScore()||0;
      if(typeof weekScore==='function') return weekScore()||0;
    }catch(e){}
    return 0;
  }
  function goal(){
    try{ return (S && S.goal) || 15; }catch(e){ return 15; }
  }
  function todayKeySafe(){
    try{ if(typeof todayKey==='function') return todayKey(); }catch(e){}
    var d=new Date();
    return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  }
  function dayHasStar(k){
    try{
      var day=(S.days||{})[k]; if(!day) return false;
      var tasks=day.tasks||{};
      for(var id in tasks){ if(tasks[id] && tasks[id].s==='done') return true; }
      var beh=day.behaviors||{};
      for(var b in beh){ if(beh[b] && (beh[b].s==='done'||beh[b]===true||beh[b]==='pos')) return true; }
    }catch(e){}
    return false;
  }
  function addDaysKey(k, n){
    try{ if(typeof addDays==='function') return addDays(k, n); }catch(e){}
    var p=k.split('-').map(Number);
    var d=new Date(p[0], p[1]-1, p[2]);
    d.setDate(d.getDate()+n);
    return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  }
  function streakCount(){
    var k=todayKeySafe();
    var n=0;
    for(var i=0;i<14;i++){
      var key=addDaysKey(k, -i);
      if(dayHasStar(key)) n++;
      else break;
    }
    return n;
  }

  function loadUnlocks(){
    var o={};
    try{ o=JSON.parse(localStorage.getItem(LS_UNLOCK)||'{}')||{}; }catch(e){ o={}; }
    return o;
  }
  function saveUnlocks(o){
    try{ localStorage.setItem(LS_UNLOCK, JSON.stringify(o)); }catch(e){}
  }
  function isUnlocked(id){
    var w=WORLDS.find(function(x){return x.id===id});
    if(!w) return true;
    if(w.free) return true;
    var u=loadUnlocks();
    if(u[id]) return true;
    if(w.need==='streak3' && streakCount()>=3){ u[id]=1; saveUnlocks(u); return true; }
    if(w.need==='weekGoal' && weekScore()>=goal()){ u[id]=1; saveUnlocks(u); return true; }
    return false;
  }
  function refreshUnlocks(){
    var u=loadUnlocks();
    var changed=false;
    WORLDS.forEach(function(w){
      if(w.free || u[w.id]) return;
      if(w.need==='streak3' && streakCount()>=3){ u[w.id]=1; changed=true; }
      if(w.need==='weekGoal' && weekScore()>=goal()){ u[w.id]=1; changed=true; }
    });
    if(changed) saveUnlocks(u);
    return u;
  }

  var css=[
    'html.world-on .card, html.world-on .sh-card{position:relative;overflow:hidden}',
    'html.world-on .fun-hero, html.world-on .hero{position:relative;overflow:hidden}',
    '[data-theme="unicorn"] .fun-hero::after, [data-theme="unicorn"] .hero::after{content:"\u2726  \u00b7  \u2726  \u00b7  \u2726";position:absolute;left:0;right:0;bottom:8px;text-align:center;opacity:.35;font-size:12px;letter-spacing:6px;pointer-events:none}',
    '[data-theme="unicorn"] .card, [data-theme="unicorn"] .sh-card{border:2px dashed #D8B4FE!important;background:linear-gradient(145deg,#fff,#FDF4FF)!important;border-radius:24px!important}',
    '[data-theme="unicorn"] .card::before, [data-theme="unicorn"] .sh-card::before{content:"\u2727";position:absolute;top:8px;left:12px;opacity:.25;font-size:14px}',
    '[data-theme="princess"] .fun-hero, [data-theme="princess"] .hero{border-radius:0 0 42px 42px!important;box-shadow:0 12px 0 rgba(251,207,232,.55)!important}',
    '[data-theme="princess"] .card, [data-theme="princess"] .sh-card{border-radius:28px 12px 28px 12px!important;border:2px solid #F9A8D4!important;box-shadow:0 8px 0 #FBCFE8!important;background:linear-gradient(180deg,#fff,#FFF1F5)!important}',
    '[data-theme="princess"] .card-h h2::before, [data-theme="princess"] .sh-card h2::before{content:"\ud83d\udc51 ";font-size:.9em}',
    '[data-theme="ocean"] body{background:linear-gradient(180deg,#E0F2FE,#BAE6FD 55%,#7DD3FC)!important}',
    '[data-theme="ocean"] .card, [data-theme="ocean"] .sh-card{border-radius:22px!important;border:2px solid #7DD3FC!important;background:rgba(255,255,255,.82)!important;backdrop-filter:blur(5px)}',
    '[data-theme="ocean"] .fun-hero::before, [data-theme="ocean"] .hero::before{content:"";position:absolute;inset:0;background:radial-gradient(circle at 20% 80%,rgba(255,255,255,.35) 0 8px,transparent 9px),radial-gradient(circle at 70% 60%,rgba(255,255,255,.25) 0 5px,transparent 6px);pointer-events:none;opacity:.7}',
    '[data-theme="forest"] body{background:linear-gradient(180deg,#ECFDF5,#D1FAE5 40%,#A7F3D0)!important}',
    '[data-theme="forest"] .card, [data-theme="forest"] .sh-card{border-radius:14px!important;border:2px solid #6EE7B7!important;box-shadow:inset 0 0 0 4px rgba(167,243,208,.3)!important}',
    '[data-theme="forest"] .card-h h2::before, [data-theme="forest"] .sh-card h2::before{content:"\ud83c\udf3f "}',
    '[data-theme="candy"] .card, [data-theme="candy"] .sh-card{border-radius:40px 18px 40px 18px!important;border:3px solid #F9A8D4!important;background:linear-gradient(160deg,#fff,#FFF1F2 50%,#FEF3C7)!important}',
    '[data-theme="candy"] .btn, [data-theme="candy"] .ok{border-radius:999px!important}',
    '[data-theme="candy"] .fun-hero, [data-theme="candy"] .hero{background:linear-gradient(145deg,#FF6BCB,#FF9AD5 40%,#FFD36E)!important}',
    '[data-theme="rainbow"] .card, [data-theme="rainbow"] .sh-card{border:3px solid transparent!important;background:linear-gradient(#fff,#fff) padding-box,linear-gradient(135deg,#F472B6,#FBBF24,#34D399,#60A5FA,#A78BFA) border-box!important;border-radius:22px!important}',
    '[data-theme="rainbow"] .fun-hero, [data-theme="rainbow"] .hero{background:linear-gradient(135deg,#F472B6,#FBBF24 30%,#34D399 55%,#60A5FA 75%,#A78BFA)!important}',
    '[data-theme="sunset"] .card, [data-theme="sunset"] .sh-card{border-radius:16px 32px 16px 32px!important;border:2px solid #FDBA74!important;box-shadow:0 12px 28px rgba(251,146,60,.22)!important}',
    '[data-theme="sunset"] .fun-hero, [data-theme="sunset"] .hero{background:linear-gradient(145deg,#F97316,#FB7185 50%,#FDE68A)!important}',
    '.sh-theme-btn.is-locked{opacity:.55;position:relative;filter:grayscale(.25)}',
    '.sh-theme-btn.is-locked::after{content:"\ud83d\udd12";position:absolute;top:6px;left:8px;font-size:12px}',
    '.sh-theme-btn .th-lock{display:block;font-size:9px;font-weight:700;color:#9B7AB8;margin-top:2px;line-height:1.3}',
    '.sh-theme-btn.on{outline:2px solid #A78BFA}',
    '.kw-wrap{position:relative;display:inline-flex}',
    '.kw-acc{position:absolute;pointer-events:none;z-index:2;font-size:18px;line-height:1;filter:drop-shadow(0 2px 2px rgba(0,0,0,.15));animation:kw-acc-bob 2.6s ease-in-out infinite}',
    '.kw-acc.crown{top:-6px;right:2px;font-size:20px}',
    '.kw-acc.star{top:-4px;left:0;font-size:16px}',
    '.kw-acc.bubble{bottom:2px;left:-4px;font-size:14px;opacity:.9}',
    '.kw-acc.leaf{top:0;left:-2px;font-size:16px}',
    '.kw-acc.candy{top:-4px;right:0;font-size:16px}',
    '.kw-acc.sun{top:-6px;right:0;font-size:18px}',
    '.kw-acc.rainbow{top:-8px;left:50%;transform:translateX(-50%);font-size:16px;animation:none}',
    '@keyframes kw-acc-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}'
  ].join('');

  try{
    var old=document.getElementById('themes-world-v61');
    if(old&&old.parentNode) old.parentNode.removeChild(old);
    var st=document.createElement('style');
    st.id='themes-world-v61';
    st.textContent=css;
    document.head.appendChild(st);
    document.documentElement.classList.add('world-on');
  }catch(e){}

  function currentTheme(){
    try{
      return document.documentElement.getAttribute('data-theme')
        || (S && S.theme)
        || localStorage.getItem('sarina-theme')
        || 'unicorn';
    }catch(e){ return 'unicorn'; }
  }

  function accessoryFor(theme){
    var map={unicorn:'star', princess:'crown', ocean:'bubble', forest:'leaf', candy:'candy', rainbow:'rainbow', sunset:'sun', lavender:'star', berry:'star', peach:'candy', mint:'leaf', sky:'bubble'};
    return map[theme]||null;
  }
  function accEmoji(kind){
    return {crown:'\ud83d\udc51',star:'\u2728',bubble:'\ud83e\udee7',leaf:'\ud83c\udf3f',candy:'\ud83c\udf6c',sun:'\u2600\ufe0f',rainbow:'\ud83c\udf08'}[kind]||'';
  }

  function paintAccessories(){
    var theme=currentTheme();
    var kind=accessoryFor(theme);
    try{
      document.querySelectorAll('.kw-wrap').forEach(function(w){
        var old=w.querySelector('.kw-acc');
        if(old) old.remove();
        if(!kind) return;
        var a=document.createElement('span');
        a.className='kw-acc '+kind;
        a.textContent=accEmoji(kind);
        w.appendChild(a);
      });
    }catch(e){}
  }

  function buildThemeGridHtml(){
    refreshUnlocks();
    var cur=currentTheme();
    var h='<div class="sh-theme-grid-v59">';
    WORLDS.forEach(function(w){
      var ok=isUnlocked(w.id);
      var on=cur===w.id?' on':'';
      var locked=ok?'':' is-locked';
      h+='<button type="button" class="sh-theme-btn'+on+locked+'" data-act="theme" data-t="'+w.id+'" data-locked="'+(ok?'0':'1')+'" title="'+w.blurb+'">';
      h+='<span class="th-emoji">'+w.icon+'</span>';
      h+='<span class="th-name">'+w.name+'</span>';
      if(!ok){
        var tip=w.need==='streak3' ? ('\u0627\u0633\u062a\u0631\u06cc\u06a9: '+streakCount()+'/\u06f3') : ('\u0647\u0641\u062a\u0647: '+weekScore()+'/'+goal());
        h+='<span class="th-lock">\ud83d\udd12 '+tip+'</span>';
      } else if(!w.free){
        h+='<span class="th-lock" style="color:#2E9E6A">\u2713 \u0628\u0627\u0632 \u0634\u062f</span>';
      } else {
        h+='<span class="th-lock" style="color:#9B7AB8">'+w.blurb+'</span>';
      }
      h+='</button>';
    });
    h+='</div>';
    h+='<p class="muted" style="margin:10px 2px 0;font-size:11px;line-height:1.5">\ud83c\udfaf \u0627\u0633\u062a\u0631\u06cc\u06a9 \u0627\u0644\u0627\u0646: <b>'+streakCount()+'</b> \u0631\u0648\u0632 \u00b7 \u0627\u0645\u062a\u06cc\u0627\u0632 \u0647\u0641\u062a\u0647: <b>'+weekScore()+'</b> / '+goal()+'</p>';
    return h;
  }
  window.__sarinaWorldThemes={worlds:WORLDS,isUnlocked:isUnlocked,gridHtml:buildThemeGridHtml,refresh:refreshUnlocks};

  try{
    document.addEventListener('click', function(e){
      if(window.__sarinaThemeEngineV515) return;
      var t=e.target && e.target.closest && e.target.closest('[data-act="theme"],.sh-theme-btn');
      if(!t) return;
      var id=t.getAttribute('data-t')||(t.dataset&&t.dataset.t);
      if(!id) return;
      refreshUnlocks();
      if(!isUnlocked(id)){
        e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
        var w=WORLDS.find(function(x){return x.id===id});
        var msg=w&&w.need==='streak3'
          ? ('\u0647\u0646\u0648\u0632 \u0642\u0641\u0644 \u0627\u0633\u062a \ud83d\udd12 \u00b7 '+streakCount()+' \u0627\u0632 \u06f3 \u0631\u0648\u0632 \u067e\u0634\u062a\u200c\u0633\u0631\u0647\u0645')
          : ('\u0647\u0646\u0648\u0632 \u0642\u0641\u0644 \u0627\u0633\u062a \ud83d\udd12 \u00b7 \u0627\u0645\u062a\u06cc\u0627\u0632 \u0647\u0641\u062a\u0647 '+weekScore()+' \u0627\u0632 '+goal());
        try{ if(typeof showToast==='function') showToast(msg); }catch(err){}
        return false;
      }
      try{
        if(typeof S!=='undefined') S.theme=id;
        localStorage.setItem('sarina-theme', id);
        document.documentElement.setAttribute('data-theme', id);
        if(document.body) document.body.setAttribute('data-theme', id);
      }catch(err){}
      setTimeout(paintAccessories, 80);
    }, true);
  }catch(e){}

  setInterval(function(){
    if(window.__sarinaThemeEngineV515) return;
    try{
      var panel=document.getElementById('shThemePanel');
      if(panel && panel.offsetParent!==null){
        if(panel.dataset.world61!=='1'){
          panel.innerHTML=buildThemeGridHtml();
          panel.dataset.world61='1';
        }
      } else if(panel){
        panel.dataset.world61='';
      }
      var body=document.getElementById('shNavBody');
      if(body && body.querySelector){
        var p=body.querySelector('#shThemePanel');
        if(p && p.dataset.world61!=='1'){
          p.innerHTML=buildThemeGridHtml();
          p.dataset.world61='1';
        }
      }
    }catch(e){}
  }, 400);

  function hookRender(){
    if(typeof render!=='function') return false;
    if(render.__world61) return true;
    var _r=render;
    render=function(){
      var out=_r.apply(this,arguments);
      try{ refreshUnlocks(); }catch(e){}
      setTimeout(paintAccessories, 40);
      setTimeout(paintAccessories, 180);
      return out;
    };
    render.__world61=true;
    return true;
  }
  var n=0;(function w(){n++;hookRender();if(n<50)setTimeout(w,100);})();
  setTimeout(function(){ refreshUnlocks(); paintAccessories(); }, 600);
  setTimeout(paintAccessories, 1600);

  console.log('themes-world-v61 active');
})();
