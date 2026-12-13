/* sarina-theme-engine-v515: one owner for child theme state and picker */
(function(){
  'use strict';
  var KEY='sarina-theme';
  var THEMES=[
    {id:'unicorn',icon:'🦄',name:'دنیای یونیکورن',desc:'ستاره‌ها و رویاها',bg:'#FBF7FF',accent:'#9B6DFF',hero:'linear-gradient(135deg,#A78BFA,#C084FC 48%,#F472B6)'},
    {id:'ocean',icon:'🌊',name:'اقیانوس جادویی',desc:'موج‌های آرام و حباب‌ها',bg:'#F0F9FF',accent:'#2497D0',hero:'linear-gradient(135deg,#0EA5E9,#38BDF8 52%,#A5F3FC)'},
    {id:'forest',icon:'🌿',name:'جنگل نورانی',desc:'برگ‌های سبز و طبیعت',bg:'#F3FBF5',accent:'#239B62',hero:'linear-gradient(135deg,#059669,#34D399 52%,#A7F3D0)'},
    {id:'lavender',icon:'💜',name:'کهکشان بنفش',desc:'ستاره‌های بنفش و خیال‌انگیز',bg:'#F8F5FF',accent:'#8054D8',hero:'linear-gradient(135deg,#6D28D9,#A78BFA 55%,#DDD6FE)'},
    {id:'sunset',icon:'🌅',name:'غروب طلایی',desc:'رنگ‌های گرم و درخشان',bg:'#FFF8F2',accent:'#E87932',hero:'linear-gradient(135deg,#F97316,#FB7185 52%,#FDE68A)'},
    {id:'rainbow',icon:'🌈',name:'سرزمین رنگین‌کمان',desc:'رنگ‌های شاد و رنگارنگ',bg:'#FFF9FF',accent:'#A855F7',hero:'linear-gradient(135deg,#F472B6,#FBBF24 32%,#34D399 58%,#60A5FA 78%,#A78BFA)'}
  ];
  var ids=THEMES.map(function(x){return x.id;});
  function valid(id){return ids.indexOf(id)>=0?id:'unicorn';}
  function childMode(){
    try{
      if(typeof isParent!=='undefined' && isParent) return false;
      if(typeof deviceRole!=='undefined' && deviceRole==='child') return true;
      return localStorage.getItem('daftar-device-role-v2')==='child';
    }catch(e){return false;}
  }
  function read(){
    try{return valid(localStorage.getItem(KEY)||'unicorn');}catch(e){return 'unicorn';}
  }
  function apply(id, persist){
    id=valid(id);
    try{
      var theme=THEMES.filter(function(t){return t.id===id;})[0]||THEMES[0];
      var root=document.documentElement;
      var body=document.body;
      root.setAttribute('data-theme',id);
      if(body) body.setAttribute('data-theme',id);
      /* Apply the palette directly to the document root. This makes the real app
         surfaces react even if an older theme stylesheet or render hook is stale. */
      if(root.style && root.style.setProperty){
        root.style.setProperty('--bg',theme.bg);
        root.style.setProperty('--surface','#FFFFFF');
        root.style.setProperty('--ink',id==='ocean'?'#123B56':id==='forest'?'#17452D':id==='sunset'?'#57311F':id==='lavender'?'#3B2A5C':id==='rainbow'?'#43235F':'#2D1B4E');
        root.style.setProperty('--muted',id==='ocean'?'#56839E':id==='forest'?'#5A8A6E':id==='sunset'?'#A8795A':'#81758E');
        root.style.setProperty('--line',id==='ocean'?'#B9E5F8':id==='forest'?'#C8EBD4':id==='sunset'?'#F8D5B8':id==='lavender'?'#DED2FA':id==='rainbow'?'#E8D5F8':'#EDE4FF');
        root.style.setProperty('--accent',theme.accent);
        root.style.setProperty('--accent-soft',id==='ocean'?'#DDF4FF':id==='forest'?'#DDF7E6':id==='sunset'?'#FFF0DF':id==='lavender'?'#EEE7FF':id==='rainbow'?'#F9E7FF':'#F3ECFF');
        root.style.setProperty('--accent-deep',theme.accent);
        root.style.setProperty('--hero',theme.hero);
      }
      if(body && body.style) body.style.background='var(--bg)';
      var app=document.getElementById('app');
      if(app && app.style) app.style.background='transparent';
      if(typeof S!=='undefined' && S) S.theme=id;
      if(persist!==false) localStorage.setItem(KEY,id);
    }catch(e){}
    return id;
  }
  function themeCard(t, current){
    return '<button type="button" class="sh-theme-btn v515-theme-card'+(t.id===current?' on':'')+'" data-act="theme" data-t="'+t.id+'" aria-pressed="'+(t.id===current?'true':'false')+'">'+
      '<span class="v515-theme-art" style="--v515-bg:'+t.bg+';--v515-accent:'+t.accent+';--v515-hero:'+t.hero+'"><i>'+t.icon+'</i><b>✦</b></span>'+
      '<span class="th-name">'+t.name+'</span><span class="v515-theme-desc">'+t.desc+'</span>'+
      (t.id===current?'<span class="v515-selected">✓ انتخاب شده</span>':'<span class="v515-select-hint">برای انتخاب لمس کن</span>')+'</button>';
  }
  function paintPicker(panel){
    if(!panel || !childMode()) return;
    var current=read();
    panel.innerHTML='<div class="v515-theme-intro"><span>🎨</span><div><strong>دنیای مورد علاقه‌ات را انتخاب کن</strong><small>هر وقت خواستی می‌توانی تم را عوض کنی.</small></div></div><div class="sh-theme-grid-v59 v515-theme-grid">'+THEMES.map(function(t){return themeCard(t,current);}).join('')+'</div>';
    panel.setAttribute('data-theme-engine-v515','1');
  }
  function paintMascot(){
    try{
      if(!window.__sarinaKawaii) return;
      var id=localStorage.getItem('sarina-mascot-v1');
      if(!id){window.__sarinaKawaii.setId('coral');}
    }catch(e){}
  }
  function injectCss(){
    if(document.getElementById('sarina-theme-engine-v515-css')) return;
    var st=document.createElement('style');st.id='sarina-theme-engine-v515-css';
    st.textContent=[
      '.v515-theme-intro{display:flex;align-items:center;gap:10px;padding:12px;margin:0 0 12px;border-radius:18px;background:linear-gradient(135deg,#F7F1FF,#FFF2F8);color:#513477}',
      '.v515-theme-intro>span{font-size:28px}.v515-theme-intro strong,.v515-theme-intro small{display:block}.v515-theme-intro strong{font-size:13px}.v515-theme-intro small{font-size:11px;opacity:.75;margin-top:2px}',
      '.v515-theme-grid{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:12px!important}',
      '.v515-theme-card{position:relative;display:flex!important;min-width:0;flex-direction:column;align-items:stretch!important;gap:5px!important;padding:9px!important;border:2px solid #EEE7F7!important;border-radius:20px!important;background:#fff!important;text-align:center;box-shadow:0 5px 14px rgba(60,35,90,.07)!important;transition:border-color .15s,transform .15s}',
      '.v515-theme-card.on{border-color:var(--accent,#9B6DFF)!important;background:#FFFCFF!important;box-shadow:0 0 0 3px rgba(155,109,255,.12),0 7px 18px rgba(60,35,90,.09)!important}',
      '.v515-theme-art{height:76px;border-radius:14px;display:flex;align-items:center;justify-content:center;position:relative;overflow:hidden;background:var(--v515-bg)}',
      '.v515-theme-art:before{content:"";position:absolute;inset:0;background:var(--v515-hero);opacity:.9;clip-path:ellipse(82% 62% at 50% 100%)}',
      '.v515-theme-art i{position:relative;z-index:1;font-style:normal;font-size:34px;filter:drop-shadow(0 2px 2px rgba(0,0,0,.12))}',
      '.v515-theme-art b{position:absolute;z-index:1;top:5px;left:9px;color:#fff;font-size:17px;text-shadow:0 1px 4px #7655A0}',
      '.v515-theme-card .th-name{font-size:12px!important;font-weight:800;color:#3D3150!important;line-height:1.6}',
      '.v515-theme-desc{font-size:10px;color:#81758E;line-height:1.5;min-height:20px}',
      '.v515-selected,.v515-select-hint{font-size:10px;font-weight:800;min-height:19px;color:#8054D8}',
      '.v515-selected{color:#21845B}',
      '.child-theme-card .child-theme-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:12px!important}',
      '.child-theme-card .child-theme-grid button{display:flex!important;min-width:0;min-height:142px;flex-direction:column;align-items:stretch!important;gap:5px!important;padding:9px!important;border:2px solid #EEE7F7!important;border-radius:20px!important;background:#fff!important;text-align:center;box-shadow:0 5px 14px rgba(60,35,90,.07)!important}',
      '.child-theme-card .child-theme-grid button.on{border-color:#9B6DFF!important;background:#FFFCFF!important;box-shadow:0 0 0 3px rgba(155,109,255,.12),0 7px 18px rgba(60,35,90,.09)!important}',
      '.child-theme-card .v515-theme-art{height:72px;min-height:72px;border-radius:14px;display:flex;align-items:center;justify-content:center;position:relative;overflow:hidden;background:var(--v515-bg)}',
      '.child-theme-card .v515-theme-art:before{content:"";position:absolute;inset:0;background:var(--v515-hero);opacity:.9;clip-path:ellipse(82% 62% at 50% 100%)}',
      '.child-theme-card .v515-theme-art .ti{position:relative;z-index:1;font-style:normal;font-size:34px;line-height:1;filter:drop-shadow(0 2px 2px rgba(0,0,0,.12))}',
      '.child-theme-card .v515-theme-art b{position:absolute;z-index:1;top:5px;left:9px;color:#fff;font-size:17px;text-shadow:0 1px 4px #7655A0}',
      '.child-theme-card .th-name{font-size:12px!important;font-weight:800;color:#3D3150!important;line-height:1.6}',
      '.child-theme-card .v515-theme-desc{font-size:10px;color:#81758E;line-height:1.5;min-height:20px}',
      '.child-theme-card .v515-selected{font-size:10px;font-weight:800;min-height:19px;color:#8054D8}',
      '.child-theme-card button.on .v515-selected{color:#21845B}',
      '@media(max-width:360px){.child-theme-card .child-theme-grid{gap:8px!important}.child-theme-card .child-theme-grid button{padding:7px!important}}',
      '@media(prefers-reduced-motion:reduce){.v515-theme-card{transition:none!important}}'
    ].join('');
    document.head.appendChild(st);
  }
  function refresh(){
    var p=document.getElementById('shThemePanel');
    if(p && p.getAttribute('data-theme-engine-v515')!=='1') paintPicker(p);
    else if(p && p.style.display!=='none' && p.dataset.themeEngineV515!=='1') paintPicker(p);
  }
  var activated=false;
  function activateChildMode(){
    if(activated) return childMode();
    if(!childMode()) return false;
    activated=true;
    injectCss();
    apply(read(),true);
    paintMascot();
    if(document.body && typeof MutationObserver!=='undefined'){
      new MutationObserver(function(){
        var p=document.getElementById('shThemePanel');
        if(p && p.getAttribute('data-theme-engine-v515')!=='1') paintPicker(p);
      }).observe(document.body,{childList:true,subtree:true});
    }
    return true;
  }
  function start(){
    window.__sarinaThemeEngineV515={
      themes:THEMES.map(function(t){return t.id;}),
      current:read,
      select:function(id){if(!childMode()||ids.indexOf(id)<0)return false;activateChildMode();apply(id,true);return read()===id;},
      validate:valid,
      childMode:childMode,
      refresh:function(){activateChildMode();refresh();}
    };
    activateChildMode();
    /* The role picker runs after app boot. Keep checking until the user chooses a role;
       do not permanently abandon theme initialization on the first no-role render. */
    var rolePoll=null, pollCount=0;
    function stopPoll(){if(rolePoll){clearInterval(rolePoll);rolePoll=null;}}
    if(!activated && !localStorage.getItem('daftar-device-role-v2') &&
       !(typeof deviceRole!=='undefined' && deviceRole==='parent') &&
       !(typeof isParent!=='undefined' && isParent)){
      rolePoll=setInterval(function(){
        pollCount++;
        if(activateChildMode() || pollCount>=240) stopPoll();
        if(!activated && (localStorage.getItem('daftar-device-role-v2')==='parent')) stopPoll();
      },500);
    }
    document.addEventListener('click',function(e){
      var picker=e.target && e.target.closest && e.target.closest('[data-act="pick-role"]');
      if(picker){
        setTimeout(function(){if(activateChildMode())stopPoll();},120);
      }
      var target=e.target && e.target.closest && e.target.closest('[data-act="theme"],.sh-theme-btn[data-t]');
      if(!target) return;
      if(!childMode()) return;
      if(!activateChildMode()) return;
      var id=target.getAttribute('data-t');
      if(ids.indexOf(id)<0) return;
      e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
      apply(id,true);
      document.querySelectorAll('.sh-theme-btn[data-t]').forEach(function(b){
        var on=b.getAttribute('data-t')===id;
        b.classList.toggle('on',on);b.setAttribute('aria-pressed',on?'true':'false');
      });
      var p=document.getElementById('shThemePanel');if(p) paintPicker(p);
      try{if(typeof render==='function')render();}catch(err){}
      try{if(typeof showToast==='function')showToast('تم جدید انتخاب شد ✨');}catch(err){}
      var modal=document.getElementById('shNavModal');
      if(modal) setTimeout(function(){modal.style.display='none';try{document.body.style.overflow='';document.documentElement.style.overflow='';}catch(err){}},180);
    },true);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();