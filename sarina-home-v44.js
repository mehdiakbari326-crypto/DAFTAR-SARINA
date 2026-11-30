/* sarina-home-v44: simplified Sarina-first home — rewards + few tasks + theme/mascot */
(function(){
  var MASCOTS=['🦄','🐱','🐰','🐻','🦊','🐼','🐯','🦋'];
  var LS_MASCOT='sarina-mascot-v1';

  function isChild(){
    try{
      if(typeof deviceRole!=='undefined' && deviceRole==='child') return true;
      if(typeof isParent!=='undefined' && isParent) return false;
      return (localStorage.getItem('daftar-device-role-v2')||'')==='child';
    }catch(e){ return false; }
  }

  function getMascot(){
    try{
      var m=localStorage.getItem(LS_MASCOT);
      if(m && MASCOTS.indexOf(m)>=0) return m;
    }catch(e){}
    return '🦄';
  }
  function setMascot(m){
    try{ localStorage.setItem(LS_MASCOT,m); }catch(e){}
  }

  function injectCss(){
    if(document.getElementById('sarina-home-v44-css')) return;
    var st=document.createElement('style');
    st.id='sarina-home-v44-css';
    st.textContent=[
      '.sh-home{display:grid;gap:14px}',
      '.sh-hero{background:linear-gradient(145deg,#A78BFA 0%,#C084FC 40%,#F472B6 100%);border-radius:28px;padding:18px 16px;color:#fff;box-shadow:0 12px 28px rgba(155,109,255,.28);position:relative;overflow:hidden}',
      '.sh-hero .row{display:flex;align-items:center;justify-content:space-between;gap:10px}',
      '.sh-hello{font-size:20px;font-weight:800;margin:0}',
      '.sh-sub{margin:4px 0 0;font-size:13px;opacity:.95;font-weight:600}',
      '.sh-mascot{font-size:48px;line-height:1;filter:drop-shadow(0 4px 8px rgba(0,0,0,.15));cursor:pointer;user-select:none}',
      '.sh-stars{margin-top:14px;background:rgba(255,255,255,.22);border-radius:18px;padding:12px 14px}',
      '.sh-stars .lab{font-size:12px;font-weight:700;opacity:.95}',
      '.sh-stars .num{font-size:26px;font-weight:800;letter-spacing:.5px}',
      '.sh-bar{height:12px;border-radius:99px;background:rgba(255,255,255,.35);overflow:hidden;margin-top:8px}',
      '.sh-bar i{display:block;height:100%;background:linear-gradient(90deg,#FDE68A,#F9A8D4);border-radius:99px;transition:width .35s ease}',
      '.sh-card{background:#fff;border:2px solid #EDE4FF;border-radius:22px;padding:14px;box-shadow:0 6px 18px rgba(155,109,255,.1)}',
      '.sh-card h2{margin:0 0 10px;font-size:16px;font-weight:800;color:#5B21B6;display:flex;align-items:center;gap:8px}',
      '.sh-task{display:grid;gap:8px;padding:12px;border-radius:18px;background:#FAF5FF;border:2px solid #E9D5FF;margin-bottom:10px}',
      '.sh-task.done{background:#ECFDF5;border-color:#6EE7B7}',
      '.sh-task.missed{background:#FFF7ED;border-color:#FDBA74}',
      '.sh-task .t{font-weight:800;font-size:15px;color:#4C1D95}',
      '.sh-task .acts{display:grid;grid-template-columns:1fr 1fr;gap:8px}',
      '.sh-task .acts button{min-height:48px;border-radius:14px;font-weight:800;font-size:14px;border:2px solid transparent}',
      '.sh-task .acts .ok{background:#D1FAE5;color:#047857;border-color:#6EE7B7}',
      '.sh-task .acts .no{background:#FFEDD5;color:#C2410C;border-color:#FDBA74}',
      '.sh-task .acts button.on{box-shadow:0 0 0 3px rgba(167,139,250,.35);transform:scale(1.02)}',
      '.sh-rew{background:linear-gradient(145deg,#FFF7ED,#FCE7F3);border:2px solid #F9A8D4;border-radius:22px;padding:14px}',
      '.sh-rew .soon{font-size:15px;font-weight:800;color:#9D174D;margin:0 0 8px}',
      '.sh-mini{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}',
      '.sh-mini button{display:flex;flex-direction:column;align-items:center;gap:4px;padding:12px 6px;border-radius:16px;border:2px solid #E9D5FF;background:#fff;font-weight:800;font-size:12px;color:#5B21B6}',
      '.sh-mini button .ic{font-size:22px;line-height:1}',
      '.sh-mascot-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}',
      '.sh-mascot-grid button{font-size:28px;padding:12px 4px;border-radius:16px;border:2px solid #E9D5FF;background:#fff}',
      '.sh-mascot-grid button.on{border-color:#A78BFA;background:#F3E8FF;box-shadow:0 4px 12px rgba(167,139,250,.25)}',
      '.sh-hide-weight .weight-card{display:none!important}',
      'body.sh-child .fun-tabs button[data-v="settings"],body.sh-child .fun-tabs button[data-v="parent"],body.sh-child .fun-tabs button[data-v="report"],body.sh-child .fun-tabs button[data-v="health"]{display:none!important}',
      'body.sh-child .tabs button[data-v="settings"],body.sh-child .tabs button[data-v="parent"],body.sh-child .tabs button[data-v="report"],body.sh-child .tabs button[data-v="health"]{display:none!important}'
    ].join('');
    document.head.appendChild(st);
  }

  function dayPoints(k){
    try{
      if(typeof dayStats==='function' && typeof score==='function'){
        return score(dayStats(k));
      }
    }catch(e){}
    try{
      var day=(S.days&&S.days[k])||{};
      var tasks=day.tasks||{};
      var n=0;
      Object.keys(tasks).forEach(function(id){ if(tasks[id]&&tasks[id].s==='done') n++; });
      return n;
    }catch(e){ return 0; }
  }

  function maxDayPoints(){
    try{
      var tasks=S.tasks||[];
      var n=tasks.length||4;
      return Math.max(n, 4);
    }catch(e){ return 8; }
  }

  function nextReward(){
    try{
      var avail=typeof availablePoints==='function'?availablePoints():(typeof safeAvailable==='function'?safeAvailable():0);
      var list=(S.rewards||[]).slice().sort(function(a,b){return (a.c||0)-(b.c||0)});
      for(var i=0;i<list.length;i++){
        if((list[i].c||0)>avail) return {r:list[i], need:(list[i].c||0)-avail, avail:avail};
      }
      if(list.length) return {r:list[0], need:0, avail:avail};
    }catch(e){}
    return null;
  }

  function taskStatus(id,k){
    try{
      var day=(S.days&&S.days[k])||{};
      var t=(day.tasks||{})[id];
      return t&&t.s||null;
    }catch(e){ return null; }
  }

  function pendingLabel(id){
    try{
      var list=S.pendingChanges||[];
      for(var i=0;i<list.length;i++){
        var p=list[i];
        if(p&&p.type==='mark'&&p.payload&&p.payload.id===id){
          var s=p.payload.s;
          return s==='done'?'در انتظار تأیید ✓':'در انتظار تأیید';
        }
      }
    }catch(e){}
    return '';
  }

  function buildHome(){
    injectCss();
    try{ document.body.classList.add('sh-child','sh-hide-weight'); }catch(e){}

    var k=(typeof todayKey==='function')?todayKey():'';
    var name=(S&&S.name)||'سارینا';
    var mascot=getMascot();
    var pts=dayPoints(k);
    var maxP=Math.max(maxDayPoints(), pts||1);
    var pct=Math.min(100, Math.round((pts/maxP)*100));
    var nr=nextReward();

    var h='<div class="sh-home">';

    h+='<section class="sh-hero">';
    h+='<div class="row"><div>';
    h+='<p class="sh-hello">سلام '+esc(name)+' 💜</p>';
    h+='<p class="sh-sub">امروز ستاره‌هات رو جمع کن!</p>';
    h+='</div><div class="sh-mascot" id="shMascotBtn" title="عوض کردن">'+mascot+'</div></div>';
    h+='<div class="sh-stars"><div class="lab">ستاره‌های امروز</div>';
    h+='<div class="num">⭐ '+pts+' / '+maxP+'</div>';
    h+='<div class="sh-bar"><i style="width:'+pct+'%"></i></div></div>';
    h+='</section>';

    h+='<section class="sh-card"><h2>🌟 کارهای امروز</h2>';
    var tasks=(S.tasks||[]).slice(0,5);
    if(!tasks.length){
      h+='<p class="muted">هنوز کاری تعریف نشده.</p>';
    }else{
      tasks.forEach(function(t){
        var st=taskStatus(t.id,k);
        var pend=pendingLabel(t.id);
        var cls='sh-task'+(st==='done'?' done':st==='missed'?' missed':'');
        h+='<div class="'+cls+'">';
        h+='<div class="t">'+esc(t.title||'')+(pend?' <span class="muted" style="font-size:11px">('+pend+')</span>':'')+'</div>';
        h+='<div class="acts">';
        h+='<button type="button" class="ok'+(st==='done'?' on':'')+'" data-act="mark" data-id="'+esc(t.id)+'" data-s="done">✓ انجام شد</button>';
        h+='<button type="button" class="no'+(st==='missed'?' on':'')+'" data-act="mark" data-id="'+esc(t.id)+'" data-s="missed">هنوز نه</button>';
        h+='</div></div>';
      });
    }
    h+='</section>';

    h+='<section class="sh-rew">';
    if(nr&&nr.need>0){
      h+='<p class="soon">🎁 تا جایزه «'+esc(nr.r.t)+'»: '+nr.need+' ستاره</p>';
    }else if(nr){
      h+='<p class="soon">🎉 می‌تونی جایزه بگیری!</p>';
    }else{
      h+='<p class="soon">🎁 جوایزت اینجامه</p>';
    }
    h+='<button type="button" class="btn" data-act="view" data-v="rewards" style="width:100%;border-radius:14px">باز کردن جوایز</button>';
    h+='</section>';

    h+='<section class="sh-card"><div class="sh-mini">';
    h+='<button type="button" id="shThemeOpen"><span class="ic">🎨</span>تم من</button>';
    h+='<button type="button" data-act="view" data-v="rewards"><span class="ic">🏆</span>جوایز</button>';
    h+='<button type="button" id="shMascotOpen"><span class="ic">'+mascot+'</span>ماسکوت</button>';
    h+='</div>';

    h+='<div id="shThemePanel" style="display:none;margin-top:12px">';
    h+='<p class="muted" style="margin:0 0 8px;font-weight:700">تم دلخواهت را انتخاب کن</p>';
    h+='<div class="sh-mascot-grid" style="grid-template-columns:repeat(3,1fr)">';
    var themes=[
      ['unicorn','🦄'],['princess','👑'],['candy','🍬'],
      ['ocean','🌊'],['mint','🌿'],['rainbow','🌈']
    ];
    var cur=(S&&S.theme)||'unicorn';
    themes.forEach(function(th){
      h+='<button type="button" class="'+(cur===th[0]?'on':'')+'" data-act="theme" data-t="'+th[0]+'">'+th[1]+'</button>';
    });
    h+='</div></div>';

    h+='<div id="shMascotPanel" style="display:none;margin-top:12px">';
    h+='<p class="muted" style="margin:0 0 8px;font-weight:700">ماسکوت امروز</p>';
    h+='<div class="sh-mascot-grid">';
    MASCOTS.forEach(function(m){
      h+='<button type="button" class="sh-pick-mascot '+(m===mascot?'on':'')+'" data-mascot="'+m+'">'+m+'</button>';
    });
    h+='</div></div>';

    h+='</section></div>';
    return h;
  }

  function patchToday(){
    if(typeof todayView!=='function') return;
    if(todayView.__sarinaHome44) return;
    var _tv=todayView;
    todayView=function(){
      if(!isChild()){
        try{ document.body.classList.remove('sh-child','sh-hide-weight'); }catch(e){}
        return _tv();
      }
      return buildHome();
    };
    todayView.__sarinaHome44=true;
  }

  function patchHeaderTabs(){
    if(typeof header!=='function') return;
    if(header.__sarinaHome44) return;
    var _h=header;
    header=function(){
      if(!isChild()) return _h();
      injectCss();
      try{ document.body.classList.add('sh-child'); }catch(e){}
      var html=_h();
      try{
        html=html.replace(/دفتر جادویی سارینا|دفتر روزانه سارینا/g,'باشگاه ستاره‌های من');
      }catch(e){}
      return html;
    };
    header.__sarinaHome44=true;
  }

  document.addEventListener('click',function(e){
    if(!isChild()) return;
    var t=e.target;
    if(!t) return;

    if(t.id==='shThemeOpen' || (t.closest&&t.closest('#shThemeOpen'))){
      var p=document.getElementById('shThemePanel');
      var m=document.getElementById('shMascotPanel');
      if(m) m.style.display='none';
      if(p) p.style.display=p.style.display==='none'?'block':'none';
      return;
    }
    if(t.id==='shMascotOpen' || t.id==='shMascotBtn' || (t.closest&&(t.closest('#shMascotOpen')||t.closest('#shMascotBtn')))){
      var p2=document.getElementById('shMascotPanel');
      var p1=document.getElementById('shThemePanel');
      if(p1) p1.style.display='none';
      if(p2) p2.style.display=p2.style.display==='none'?'block':'none';
      return;
    }
    var btn=t.closest?t.closest('.sh-pick-mascot'):null;
    if(btn){
      var msc=btn.getAttribute('data-mascot');
      if(msc){
        setMascot(msc);
        try{ showToast('ماسکوت عوض شد '+msc); }catch(e){}
        try{ if(typeof render==='function') render(); }catch(e){}
      }
    }
  },true);

  function patchWeight(){
    try{
      if(typeof weightPanel==='function' && !weightPanel.__sh){
        var _w=weightPanel;
        weightPanel=function(){
          if(isChild()) return '';
          return _w();
        };
        weightPanel.__sh=true;
      }
    }catch(e){}
  }

  function boot(){
    injectCss();
    patchToday();
    patchHeaderTabs();
    patchWeight();
    if(isChild()){
      try{ document.body.classList.add('sh-child','sh-hide-weight'); }catch(e){}
    }
  }

  boot();
  setTimeout(boot, 300);
  setTimeout(boot, 1200);

  console.log('sarina-home-v44 active');
})();
