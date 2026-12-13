/* child-ux-v35: Sarina themes + one mark request/day + version badge */
(function(){
  var THEME_LIST = [
    {id:'unicorn',name:'دنیای یونیکورن',icon:'🦄',desc:'ستاره‌ها و رویاها',bg:'#FBF7FF',hero:'linear-gradient(135deg,#A78BFA,#C084FC 48%,#F472B6)'},
    {id:'ocean',name:'اقیانوس جادویی',icon:'🌊',desc:'موج‌های آرام و حباب‌ها',bg:'#F0F9FF',hero:'linear-gradient(135deg,#0EA5E9,#38BDF8 52%,#A5F3FC)'},
    {id:'forest',name:'جنگل نورانی',icon:'🌿',desc:'برگ‌های سبز و طبیعت',bg:'#F3FBF5',hero:'linear-gradient(135deg,#059669,#34D399 52%,#A7F3D0)'},
    {id:'lavender',name:'کهکشان بنفش',icon:'💜',desc:'ستاره‌های بنفش و خیال‌انگیز',bg:'#F8F5FF',hero:'linear-gradient(135deg,#6D28D9,#A78BFA 55%,#DDD6FE)'},
    {id:'sunset',name:'غروب طلایی',icon:'🌅',desc:'رنگ‌های گرم و درخشان',bg:'#FFF8F2',hero:'linear-gradient(135deg,#F97316,#FB7185 52%,#FDE68A)'},
    {id:'rainbow',name:'سرزمین رنگین‌کمان',icon:'🌈',desc:'رنگ‌های شاد و رنگارنگ',bg:'#FFF9FF',hero:'linear-gradient(135deg,#F472B6,#FBBF24 32%,#34D399 58%,#60A5FA 78%,#A78BFA)'}
  ];

  function isChild(){
    try{
      if(typeof isParent!=='undefined' && isParent) return false;
      if(typeof deviceRole!=='undefined' && deviceRole==='child') return true;
      var r=localStorage.getItem('daftar-device-role-v2')||'';
      return r==='child';
    }catch(e){ return false; }
  }

  function isParentDev(){
    try{
      if(typeof deviceRole!=='undefined' && deviceRole==='parent') return true;
      if(typeof isParent!=='undefined' && isParent) return true;
      return false;
    }catch(e){ return false; }
  }

  try{
    var st=document.createElement('style');
    st.id='child-ux-v35-css';
    st.textContent=[
      '.child-theme-card{margin-top:10px}',
      '.child-theme-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}',
      '.child-theme-grid button{display:flex;flex-direction:column;align-items:center;gap:2px;padding:10px 4px;border-radius:14px;border:2px solid var(--line);background:#fff;font-weight:800;font-size:11px}',
      '.child-theme-grid button.on{border-color:var(--accent);background:var(--accent-soft);box-shadow:0 4px 12px rgba(155,109,255,.18)}',
      '.child-theme-grid .ti{font-size:22px;line-height:1}',
      '.task-wait{font-size:11px;font-weight:800;color:#B45309;background:#FFF7ED;border-radius:99px;padding:4px 10px;display:inline-block;margin-top:4px}',
      '.ver-top{display:inline-flex;align-items:center;gap:6px;background:rgba(255,255,255,.28);color:#fff;border-radius:99px;padding:3px 10px;font-size:11px;font-weight:800;margin-top:6px}',
      '#verBadgeTop{position:fixed;top:calc(8px + env(safe-area-inset-top));left:10px;z-index:80;background:rgba(45,27,78,.72);color:#fff;border-radius:99px;padding:4px 10px;font-size:11px;font-weight:800;backdrop-filter:blur(6px)}'
    ].join('');
    document.head.appendChild(st);
  }catch(e){}

  function themePickerHTML(){
    var cur='unicorn'; try{cur=localStorage.getItem('sarina-theme')||((typeof S!=='undefined' && S.theme)||'unicorn')}catch(e){}
    var h='<section class="card child-theme-card"><div class="card-h"><h2>🎨 تم من</h2></div>';
    h+='<p class="muted" style="font-size:12px;margin:0 0 8px">هر وقت خواستی رنگ اپ را عوض کن</p>';
    h+='<div class="child-theme-grid">';
    THEME_LIST.forEach(function(t){
      h+='<button type="button" data-act="theme" data-t="'+t.id+'" aria-pressed="'+(cur===t.id?'true':'false')+'" class="'+(cur===t.id?'on':'')+'" style="--v515-bg:'+t.bg+';--v515-hero:'+t.hero+'">';
      h+='<span class="v515-theme-art"><i class="ti">'+t.icon+'</i><b>✦</b></span>';
      h+='<span class="th-name">'+t.name+'</span><span class="v515-theme-desc">'+t.desc+'</span>';
      h+='<span class="v515-selected">'+(cur===t.id?'✓ انتخاب شده':'برای انتخاب لمس کن')+'</span></button>';
    });
    h+='</div></section>';
    return h;
  }

  try{
    if(typeof settingsView==='function'){
      var _sv=settingsView;
      settingsView=function(){
        var html=_sv.apply(this,arguments);
        try{
          if(isChild() || (typeof isParent!=='undefined' && !isParent)){
            if(html.indexOf('child-theme-card')<0){
              html = themePickerHTML() + html;
            }
          }
        }catch(e){}
        return html;
      };
    }
  }catch(e){}

  try{
    if(typeof todayView==='function'){
      var _tv=todayView;
      todayView=function(){
        var html=_tv.apply(this,arguments);
        try{
          if(isChild() || (typeof isParent!=='undefined' && !isParent)){
            if(html.indexOf('child-theme-card')<0){
              html = html + themePickerHTML();
            }
          }
        }catch(e){}
        return html;
      };
    }
  }catch(e){}

  function hasPendingMark(k, id){
    try{
      var list=(S&&S.pendingChanges)||[];
      return list.some(function(p){
        return p && p.type==='mark' && p.payload && p.payload.k===k && p.payload.id===id && p.status!=='rejected';
      });
    }catch(e){ return false; }
  }

  function hasPendingBeh(k, kind, title){
    try{
      var list=(S&&S.pendingChanges)||[];
      return list.some(function(p){
        return p && p.type==='mark-beh' && p.payload &&
          p.payload.k===k && p.payload.kind===kind && p.payload.title===title && p.status!=='rejected';
      });
    }catch(e){ return false; }
  }

  function taskAlreadySet(k, id){
    try{
      var day=(typeof getDay==='function')?getDay(k):(S.days&&S.days[k])||{};
      var t=(day.tasks||{})[id];
      return !!(t && t.s);
    }catch(e){ return false; }
  }

  function behAlreadySet(k, kind, title){
    try{
      var day=(typeof getDay==='function')?getDay(k):(S.days&&S.days[k])||{};
      var key=(kind==='neg'?'neg:':'pos:')+title;
      var b=(day.behaviors||{})[key];
      return !!b;
    }catch(e){ return false; }
  }

  document.addEventListener('click', function(e){
    var t=e.target && e.target.closest && e.target.closest('[data-act]');
    if(!t) return;
    var a=t.getAttribute('data-act');

    if(a==='theme'){
      if(window.__sarinaThemeEngineV515 && window.__sarinaThemeEngineV515.childMode()) return;
      try{
        var tid=t.getAttribute('data-t')||t.dataset.t;
        if(tid && typeof S!=='undefined'){
          S.theme=tid;
          try{ localStorage.setItem('sarina-theme',tid); }catch(err){}
          try{ if(typeof applyTheme==='function') applyTheme(); }catch(err){}
          try{ if(typeof saveProfile==='function') saveProfile(); }catch(err){}
          try{ if(window.__sarinaSync&&window.__sarinaSync.push) window.__sarinaSync.push(); }catch(err){}
          try{ showToast('تم عوض شد 🎨'); }catch(err){}
          try{ render(); }catch(err){}
        }
      }catch(err){}
      return;
    }

    if(a==='mark'){
      if(isParentDev()) return;
      if(typeof isParent!=='undefined' && isParent) return;

      var id=t.getAttribute('data-id')||t.dataset.id;
      var k=(typeof curKey!=='undefined'?curKey:(typeof todayKey==='function'?todayKey():''));
      if(!id||!k) return;

      if(taskAlreadySet(k, id)){
        e.preventDefault();
        e.stopImmediatePropagation();
        try{ showToast('این تسک امروز ثبت شده ✓'); }catch(err){}
        return;
      }
      if(hasPendingMark(k, id)){
        e.preventDefault();
        e.stopImmediatePropagation();
        try{ showToast('درخواست قبلی در انتظار تأیید مامان/بابا است 🔔'); }catch(err){}
        return;
      }
      return;
    }

    if(a==='mark-beh'){
      if(isParentDev()) return;
      if(typeof isParent!=='undefined' && isParent) return;

      var kind=t.getAttribute('data-kind')||t.dataset.kind;
      var title=t.getAttribute('data-title')||t.dataset.title;
      var k2=(typeof curKey!=='undefined'?curKey:(typeof todayKey==='function'?todayKey():''));
      if(!title||!k2) return;

      if(behAlreadySet(k2, kind, title)){
        e.preventDefault();
        e.stopImmediatePropagation();
        try{ showToast('این رفتار امروز ثبت شده ✓'); }catch(err){}
        return;
      }
      if(hasPendingBeh(k2, kind, title)){
        e.preventDefault();
        e.stopImmediatePropagation();
        try{ showToast('درخواست قبلی در انتظار تأیید است 🔔'); }catch(err){}
        return;
      }
    }
  }, true);

  function markPendingUI(){
    try{
      if(!isChild() && !(typeof isParent!=='undefined' && !isParent)) return;
      var k=(typeof curKey!=='undefined'?curKey:'');
      var list=(S&&S.pendingChanges)||[];
      list.forEach(function(p){
        if(!p||p.type!=='mark'||!p.payload||p.payload.k!==k) return;
        var id=p.payload.id;
        var btn=document.querySelector('[data-act="mark"][data-id="'+id+'"]');
        if(!btn) return;
        var row=btn.closest('.task, .set-row, .card, div');
        if(row && !row.querySelector('.task-wait')){
          var span=document.createElement('span');
          span.className='task-wait';
          span.textContent='⏳ منتظر تأیید';
          row.appendChild(span);
        }
      });
    }catch(e){}
  }

  function showVersion(){
    try{
      var v=window.APP_VERSION||'?';
      var el=document.getElementById('verBadgeTop');
      if(!el){
        el=document.createElement('div');
        el.id='verBadgeTop';
        document.body.appendChild(el);
      }
      el.textContent='v'+v;
      var h1=document.querySelector('.hero h1, .fun-hero h1');
      if(h1 && !document.getElementById('verBadge')){
        var b=document.createElement('span');
        b.id='verBadge';
        b.textContent='v'+v;
        b.style.cssText='margin-right:8px;font-size:11px;opacity:.95;background:rgba(255,255,255,.28);padding:2px 8px;border-radius:99px;font-weight:800';
        h1.appendChild(b);
      }
    }catch(e){}
  }

  try{
    if(typeof render==='function'){
      var _r=render;
      render=function(){
        var out=_r.apply(this,arguments);
        setTimeout(function(){ showVersion(); markPendingUI(); }, 30);
        return out;
      };
    }
  }catch(e){}

  setTimeout(function(){ showVersion(); markPendingUI(); }, 400);
  setTimeout(function(){ showVersion(); }, 1200);

  console.log('child-ux-v35 active');
})();
