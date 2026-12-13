/* worlds-mascot-v99.1 — improved living mascot animations
 * - soft glow/pulse idle + per-mascot bob speed
 * - celebrate small (task success) vs big (reward claim)
 * - celebrate on real success signals, not raw mark request spam
 * Child cosmetics only; no sync/score changes.
 */
(function(){
  if(window.__worldsMascot99) return;
  window.__worldsMascot99=true;

  var THEME_KEY='sarina-theme';
  var MASCOT_KEY='sarina-mascot-v1';

  var WORLDS=[
    {id:'unicorn', icon:'\uD83E\uDD84', name:'\u0642\u0644\u0639\u0647 \u062A\u06A9\u200C\u0634\u0627\u062E', blurb:'\u0633\u062A\u0627\u0631\u0647 \u0648 \u0627\u0628\u0631 \u0628\u0646\u0641\u0634'},
    {id:'princess', icon:'\uD83D\uDC51', name:'\u0628\u0627\u063A \u06AF\u06CC\u0644\u0627\u0633', blurb:'\u06AF\u0644\u0628\u0631\u06AF \u0648 \u062A\u0627\u062C \u0635\u0648\u0631\u062A\u06CC'},
    {id:'ocean', icon:'\uD83E\uDDDC\u200D\u2640\uFE0F', name:'\u0627\u0642\u06CC\u0627\u0646\u0648\u0633 \u067E\u0631\u06CC', blurb:'\u062D\u0628\u0627\u0628 \u0648 \u0645\u0648\u062C'},
    {id:'candy', icon:'\uD83C\uDF6C', name:'\u062C\u0646\u06AF\u0644 \u0634\u06CC\u0631\u06CC\u0646\u06CC', blurb:'\u0622\u0628\u0646\u0628\u0627\u062A \u0648 \u062F\u0648\u0646\u0627\u062A'},
    {id:'rainbow', icon:'\uD83C\uDF08', name:'\u0634\u0647\u0631 \u0631\u0646\u06AF\u06CC\u0646\u200C\u06A9\u0645\u0627\u0646', blurb:'\u0631\u0646\u06AF\u200C\u0647\u0627\u06CC \u0634\u0627\u062F'},
    {id:'sky', icon:'\uD83C\uDF19', name:'\u0634\u0628 \u0633\u062A\u0627\u0631\u0647\u200C\u0627\u06CC', blurb:'\u0645\u0627\u0647 \u0648 \u0633\u062A\u0627\u0631\u0647'}
  ];

  var MASCOTS=[
    {id:'uni',  name:'\u06CC\u0648\u0646\u06CC\u06A9\u0648\u0631\u0646', emoji:'\uD83E\uDD84', motion:'soft'},
    {id:'cat',  name:'\u06AF\u0631\u0628\u0647', emoji:'\uD83D\uDC31', motion:'quick'},
    {id:'fox',  name:'\u0631\u0648\u0628\u0627\u0647', emoji:'\uD83E\uDD8A', motion:'spritely'},
    {id:'peng', name:'\u067E\u0646\u06AF\u0648\u0626\u0646', emoji:'\uD83D\uDC27', motion:'slow'},
    {id:'drag', name:'\u0627\u0698\u062F\u0647\u0627\u06CC \u0645\u0647\u0631\u0628\u0627\u0646', emoji:'\uD83D\uDC09', motion:'heavy'},
    {id:'bun',  name:'\u062E\u0631\u06AF\u0648\u0634 \u0628\u0627\u0644\u200C\u062F\u0627\u0631', emoji:'\uD83D\uDC30', motion:'bouncy'}
  ];

  function role(){
    try{
      if(typeof deviceRole!=='undefined' && deviceRole) return deviceRole;
      return localStorage.getItem('daftar-device-role-v2')||'';
    }catch(e){ return ''; }
  }
  function isChild(){ return role()==='child'; }
  function themeId(){
    try{
      if(typeof S!=='undefined' && S.theme) return S.theme;
      return localStorage.getItem(THEME_KEY)||'unicorn';
    }catch(e){ return 'unicorn'; }
  }
  function mascotId(){
    try{ return localStorage.getItem(MASCOT_KEY)||'uni'; }catch(e){ return 'uni'; }
  }
  function mascotOf(id){
    for(var i=0;i<MASCOTS.length;i++) if(MASCOTS[i].id===id) return MASCOTS[i];
    return MASCOTS[0];
  }

  function injectCss(){
    var el=document.getElementById('wm99-css');
    if(el) el.remove();
    var css=[
      '@keyframes wm-bob-soft{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}',
      '@keyframes wm-bob-quick{0%,100%{transform:translateY(0) rotate(0)}30%{transform:translateY(-7px) rotate(-3deg)}70%{transform:translateY(-3px) rotate(3deg)}}',
      '@keyframes wm-bob-spritely{0%,100%{transform:translateY(0) scale(1)}40%{transform:translateY(-8px) scale(1.03)}60%{transform:translateY(-4px) scale(1.01)}}',
      '@keyframes wm-bob-slow{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}',
      '@keyframes wm-bob-heavy{0%,100%{transform:translateY(0) scale(1)}50%{transform:translateY(-4px) scale(1.02)}}',
      '@keyframes wm-bob-bouncy{0%,100%{transform:translateY(0)}40%{transform:translateY(-10px)}60%{transform:translateY(-2px)}80%{transform:translateY(-6px)}}',
      '@keyframes wm-glow{0%,100%{filter:drop-shadow(0 6px 0 rgba(0,0,0,.08)) brightness(1)}45%{filter:drop-shadow(0 6px 0 rgba(0,0,0,.08)) brightness(1)}48%{filter:drop-shadow(0 0 10px rgba(255,255,255,.9)) brightness(1.12)}52%{filter:drop-shadow(0 6px 0 rgba(0,0,0,.08)) brightness(1)}}',
      '@keyframes wm-cele-small{0%{transform:scale(1)}40%{transform:scale(1.12)}70%{transform:scale(1.06)}100%{transform:scale(1)}}',
      '@keyframes wm-cele-big{0%{transform:scale(1) rotate(0)}20%{transform:scale(1.2) rotate(-10deg)}45%{transform:scale(1.28) rotate(10deg)}70%{transform:scale(1.1) rotate(-4deg)}100%{transform:scale(1) rotate(0)}}',
      '@keyframes wm-spark{0%{opacity:0;transform:translateY(0) scale(.4)}25%{opacity:1}100%{opacity:0;transform:translateY(-34px) scale(1.1)}}',
      '@keyframes wm-ring{0%{transform:scale(.6);opacity:.5}100%{transform:scale(1.8);opacity:0}}',
      '.wm-mascot-stage{position:relative;display:inline-flex;align-items:center;justify-content:center;min-width:92px;min-height:92px}',
      '.wm-emoji-face{font-size:58px;line-height:1;user-select:none;will-change:transform,filter;animation-name:wm-bob-soft,wm-glow;animation-duration:2.8s,4s;animation-timing-function:ease-in-out,ease-in-out;animation-iteration-count:infinite,infinite}',
      '.wm-mascot-stage[data-motion="soft"] .wm-emoji-face{animation-name:wm-bob-soft,wm-glow;animation-duration:2.8s,4.2s}',
      '.wm-mascot-stage[data-motion="quick"] .wm-emoji-face{animation-name:wm-bob-quick,wm-glow;animation-duration:1.8s,3.4s}',
      '.wm-mascot-stage[data-motion="spritely"] .wm-emoji-face{animation-name:wm-bob-spritely,wm-glow;animation-duration:2.1s,3.6s}',
      '.wm-mascot-stage[data-motion="slow"] .wm-emoji-face{animation-name:wm-bob-slow,wm-glow;animation-duration:3.6s,5s}',
      '.wm-mascot-stage[data-motion="heavy"] .wm-emoji-face{animation-name:wm-bob-heavy,wm-glow;animation-duration:3.2s,4.5s}',
      '.wm-mascot-stage[data-motion="bouncy"] .wm-emoji-face{animation-name:wm-bob-bouncy,wm-glow;animation-duration:2s,3.8s}',
      '.wm-mascot-stage.wm-cele-small .wm-emoji-face{animation:wm-cele-small .55s ease}',
      '.wm-mascot-stage.wm-cele-big .wm-emoji-face{animation:wm-cele-big .85s ease}',
      '.wm-spark{position:absolute;font-size:14px;pointer-events:none;animation:wm-spark .95s ease forwards;z-index:4}',
      '.wm-ring{position:absolute;width:70px;height:70px;border-radius:50%;border:3px solid rgba(255,255,255,.75);pointer-events:none;animation:wm-ring .7s ease-out forwards;z-index:3}',
      'body.wm-world .fun-hero, body.wm-world .hero{position:relative;overflow:hidden}',
      'body.wm-world .fun-hero::before, body.wm-world .hero::before{content:"";position:absolute;inset:0;pointer-events:none;opacity:.35;background-image:radial-gradient(circle at 20% 30%,#fff8 0 2px,transparent 3px),radial-gradient(circle at 80% 20%,#fff6 0 2px,transparent 3px),radial-gradient(circle at 60% 70%,#fff5 0 1.5px,transparent 2.5px)}',
      'body.wm-world .btn, body.wm-world button.btn{border-radius:18px;box-shadow:0 4px 0 rgba(0,0,0,.08)}',
      'html[data-theme="unicorn"] body, body[data-theme="unicorn"]{background:linear-gradient(180deg,#F5E8FF 0%,#FBF7FF 40%,#FFF 100%)}',
      'html[data-theme="unicorn"] .fun-hero, html[data-theme="unicorn"] .hero, body[data-theme="unicorn"] .fun-hero, body[data-theme="unicorn"] .hero{background:linear-gradient(145deg,#A78BFA,#C084FC 45%,#F0ABFC)!important;border-radius:28px!important;box-shadow:0 12px 28px rgba(167,139,250,.35)!important}',
      'html[data-theme="unicorn"] .card, body[data-theme="unicorn"] .card, html[data-theme="unicorn"] .sh-card{border:2px dashed #D8B4FE!important;background:linear-gradient(145deg,#fff,#FDF4FF)!important;border-radius:24px!important}',
      'html[data-theme="princess"] body, body[data-theme="princess"]{background:linear-gradient(180deg,#FFE4F0 0%,#FFF5F8 45%,#FFF 100%)}',
      'html[data-theme="princess"] .fun-hero, html[data-theme="princess"] .hero, body[data-theme="princess"] .hero{background:linear-gradient(145deg,#FB7185,#F9A8D4 50%,#FBCFE8)!important;border-radius:0 0 42px 42px!important;box-shadow:0 12px 0 rgba(251,207,232,.55)!important}',
      'html[data-theme="princess"] .card, body[data-theme="princess"] .card{border-radius:28px 12px 28px 12px!important;border:2px solid #F9A8D4!important;box-shadow:0 8px 0 #FBCFE8!important;background:linear-gradient(180deg,#fff,#FFF1F5)!important}',
      'html[data-theme="ocean"] body, body[data-theme="ocean"]{background:linear-gradient(180deg,#CFFAFE 0%,#E0F2FE 40%,#F0F9FF 100%)}',
      'html[data-theme="ocean"] .fun-hero, html[data-theme="ocean"] .hero, body[data-theme="ocean"] .hero{background:linear-gradient(145deg,#06B6D4,#38BDF8 50%,#7DD3FC)!important;border-radius:32px 32px 16px 16px!important}',
      'html[data-theme="ocean"] .card, body[data-theme="ocean"] .card{border:2px solid #7DD3FC!important;border-radius:22px!important;background:linear-gradient(180deg,#fff,#ECFEFF)!important;box-shadow:0 8px 20px rgba(6,182,212,.15)!important}',
      'html[data-theme="candy"] body, body[data-theme="candy"]{background:linear-gradient(180deg,#FCE7F3 0%,#FFF1F2 40%,#FFF7ED 100%)}',
      'html[data-theme="candy"] .fun-hero, html[data-theme="candy"] .hero, body[data-theme="candy"] .hero{background:linear-gradient(145deg,#F472B6,#FB7185 40%,#FDBA74)!important;border-radius:40% 40% 24px 24px!important}',
      'html[data-theme="candy"] .card, body[data-theme="candy"] .card{border:3px dotted #F9A8D4!important;border-radius:26px!important;background:linear-gradient(145deg,#fff,#FFF1F2)!important}',
      'html[data-theme="rainbow"] body, body[data-theme="rainbow"]{background:linear-gradient(135deg,#FCE7F3,#EDE9FE,#E0F2FE,#DCFCE7)}',
      'html[data-theme="rainbow"] .fun-hero, html[data-theme="rainbow"] .hero, body[data-theme="rainbow"] .hero{background:linear-gradient(135deg,#F472B6,#A78BFA 35%,#38BDF8 70%,#4ADE80)!important;border-radius:24px!important}',
      'html[data-theme="rainbow"] .card, body[data-theme="rainbow"] .card{border:2px solid #C4B5FD!important;background:linear-gradient(180deg,#fff,#FAF5FF)!important;border-radius:22px!important}',
      'html[data-theme="sky"] body, body[data-theme="sky"]{background:linear-gradient(180deg,#1E3A5F 0%,#312E81 55%,#1E1B4B 100%);color:#E0E7FF}',
      'html[data-theme="sky"] .fun-hero, html[data-theme="sky"] .hero, body[data-theme="sky"] .hero{background:linear-gradient(145deg,#312E81,#4F46E5 40%,#6366F1)!important;border-radius:24px!important;box-shadow:0 0 24px rgba(129,140,248,.45)!important}',
      'html[data-theme="sky"] .card, body[data-theme="sky"] .card, html[data-theme="sky"] .sh-card{background:linear-gradient(180deg,#1e293b,#0f172a)!important;border:1px solid #6366F1!important;color:#E2E8F0!important}',
      'html[data-theme="sky"] .muted{color:#A5B4FC!important}',
      'html[data-theme="sky"] .nav{background:#0f172a!important;border-top-color:#312E81!important}',
      '.wm-pick-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:8px 0 12px}',
      '.wm-pick{border:2px solid var(--line,#EDE4FF);background:var(--surface,#fff);border-radius:18px;padding:12px 8px;text-align:center;font-weight:800;font-size:12px;min-height:84px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;box-shadow:0 4px 0 rgba(0,0,0,.06)}',
      '.wm-pick .wm-ico{font-size:28px;line-height:1}',
      '.wm-pick.on{border-color:var(--accent,#9B6DFF);background:var(--accent-soft,#F3ECFF);box-shadow:0 0 0 3px rgba(155,109,255,.2)}',
      '.wm-pick small{font-weight:600;opacity:.75;font-size:10px}',
      '.wm-section-title{font-weight:800;font-size:14px;margin:10px 0 6px}'
    ].join('\n');
    var s=document.createElement('style');
    s.id='wm99-css';
    s.textContent=css;
    document.head.appendChild(s);
  }

  function applyTheme(id){
    if(!id) id=themeId();
    try{
      if(typeof S!=='undefined') S.theme=id;
      localStorage.setItem(THEME_KEY, id);
      document.documentElement.setAttribute('data-theme', id);
      if(document.body){
        document.body.setAttribute('data-theme', id);
        document.body.classList.add('wm-world');
      }
    }catch(e){}
  }

  function ensureStage(host){
    if(!host) return null;
    var stage=host.querySelector(':scope > .wm-mascot-stage');
    if(stage) return stage;
    stage=document.createElement('div');
    stage.className='wm-mascot-stage';
    while(host.firstChild) stage.appendChild(host.firstChild);
    host.appendChild(stage);
    return stage;
  }

  function paintMascot(){
    if(!isChild()) return;
    var m=mascotOf(mascotId());
    var hosts=document.querySelectorAll('.fun-hero .mascot, .hero .mascot, #shMascotBtn, .sh-mascot, .kw-wrap');
    if(!hosts.length){
      var hero=document.querySelector('.fun-hero, .hero');
      if(hero && !hero.querySelector('.wm-mascot-stage')){
        var box=document.createElement('div');
        box.className='mascot sh-mascot';
        box.style.cssText='position:absolute;top:12px;left:12px;z-index:3';
        try{ hero.style.position=hero.style.position||'relative'; }catch(e){}
        hero.appendChild(box);
        hosts=[box];
      }
    }
    hosts.forEach(function(host){
      try{
        var stage=ensureStage(host);
        if(!stage) return;
        stage.dataset.motion=m.motion||'soft';
        stage.dataset.mascot=m.id;
        var face=stage.querySelector('.wm-emoji-face');
        if(!face){
          stage.innerHTML='';
          face=document.createElement('div');
          face.className='wm-emoji-face';
          stage.appendChild(face);
        }
        face.textContent=m.emoji;
        face.setAttribute('title', m.name);
      }catch(e){}
    });
  }

  var lastCeleAt=0;
  function celebrate(tier){
    if(!isChild()) return;
    tier=tier==='big'?'big':'small';
    var now=Date.now();
    if(now-lastCeleAt<450) return;
    lastCeleAt=now;
    document.querySelectorAll('.wm-mascot-stage').forEach(function(stage){
      stage.classList.remove('wm-cele-small','wm-cele-big');
      void stage.offsetWidth;
      stage.classList.add(tier==='big'?'wm-cele-big':'wm-cele-small');
      var sparks=tier==='big'
        ? ['\u2728','\u2B50','\uD83D\uDC9C','\uD83C\uDF1F','\uD83C\uDF80','\uD83D\uDC96','\uD83E\uDD84']
        : ['\u2728','\u2B50','\uD83D\uDC9C'];
      var count=tier==='big'?7:3;
      for(var i=0;i<count;i++){
        var sp=document.createElement('span');
        sp.className='wm-spark';
        sp.textContent=sparks[i%sparks.length];
        sp.style.left=(12+Math.random()*76)+'%';
        sp.style.bottom=(6+Math.random()*12)+'px';
        sp.style.animationDelay=(Math.random()*0.15)+'s';
        stage.appendChild(sp);
        setTimeout(function(el){ try{ el.remove(); }catch(e){} }, 1100, sp);
      }
      if(tier==='big'){
        var ring=document.createElement('span');
        ring.className='wm-ring';
        stage.appendChild(ring);
        setTimeout(function(){ try{ ring.remove(); }catch(e){} }, 750);
      }
      setTimeout(function(){
        try{ stage.classList.remove('wm-cele-small','wm-cele-big'); }catch(e){}
      }, tier==='big'?900:600);
    });
  }

  function pickerHtml(){
    var tid=themeId();
    var mid=mascotId();
    var h='<div class="wm-section-title">\uD83C\uDF0D \u062F\u0646\u06CC\u0627\u06CC \u0645\u0646</div><div class="wm-pick-grid">';
    WORLDS.forEach(function(w){
      h+='<button type="button" class="wm-pick'+(tid===w.id?' on':'')+'" data-act="wm-theme" data-t="'+w.id+'">'+
        '<span class="wm-ico">'+w.icon+'</span>'+w.name+'<small>'+w.blurb+'</small></button>';
    });
    h+='</div><div class="wm-section-title">\uD83D\uDC3E \u062F\u0648\u0633\u062A \u0645\u0646</div><div class="wm-pick-grid">';
    MASCOTS.forEach(function(m){
      h+='<button type="button" class="wm-pick'+(mid===m.id?' on':'')+'" data-act="wm-mascot" data-m="'+m.id+'">'+
        '<span class="wm-ico">'+m.emoji+'</span>'+m.name+'</button>';
    });
    h+='</div>';
    return h;
  }

  function mountPicker(){
    if(!isChild()) return;
    var panel=document.getElementById('shThemePanel') || document.querySelector('#shNavBody #shThemePanel');
    if(panel){
      panel.innerHTML=pickerHtml();
      panel.dataset.wm99='1';
      return;
    }
    var hero=document.querySelector('.fun-hero, .hero');
    if(hero && !document.getElementById('wm99Picker')){
      var wrap=document.createElement('section');
      wrap.id='wm99Picker';
      wrap.className='card sh-card';
      wrap.style.marginTop='10px';
      wrap.innerHTML=pickerHtml();
      if(hero.parentNode) hero.parentNode.insertBefore(wrap, hero.nextSibling);
    } else {
      var existing=document.getElementById('wm99Picker');
      if(existing) existing.innerHTML=pickerHtml();
    }
  }

  function onPickerClick(e){
    var t=e.target && e.target.closest && e.target.closest('[data-act="wm-theme"],[data-act="wm-mascot"]');
    if(!t) return;
    e.preventDefault();
    e.stopPropagation();
    var act=t.getAttribute('data-act');
    if(act==='wm-theme'){
      var id=t.getAttribute('data-t');
      applyTheme(id);
      mountPicker();
      paintMascot();
      celebrate('small');
    }
    if(act==='wm-mascot'){
      var mid=t.getAttribute('data-m');
      try{ localStorage.setItem(MASCOT_KEY, mid); }catch(err){}
      try{ if(typeof S!=='undefined'){ S.play=S.play||{}; S.play.mascot=mid; } }catch(err){}
      paintMascot();
      mountPicker();
      celebrate('small');
    }
  }

  function onActionClick(e){
    if(!isChild()) return;
    var t=e.target && e.target.closest && e.target.closest('[data-act]');
    if(!t) return;
    var a=t.getAttribute('data-act')||'';
    if(a==='claim' || a==='claim-reward' || a==='buy-reward'){
      setTimeout(function(){ celebrate('big'); }, 220);
      return;
    }
    if(a==='approve-pending' || a==='approve'){
      setTimeout(function(){ celebrate('small'); }, 220);
      return;
    }
    if(a==='mark' || a==='mark-beh'){
      var pending=t.closest && t.closest('.pending');
      var label=(t.textContent||'')+(t.getAttribute('aria-label')||'');
      if(/\u062F\u0631\u062E\u0648\u0627\u0633\u062A|\u0645\u0646\u062A\u0638\u0631|\u062A\u0623\u06CC\u06CC\u062F|\u062A\u0627\u06CC\u06CC\u062F/i.test(label)) return;
      if(pending) return;
      setTimeout(function(){ celebrate('small'); }, 250);
    }
  }

  function wrapToast(){
    if(typeof showToast!=='function') return;
    if(showToast.__wm99) return;
    var _t=showToast;
    showToast=function(msg){
      var r=_t.apply(this,arguments);
      try{
        if(!isChild()) return r;
        var m=String(msg||'');
        if(/\u062C\u0627\u06CC\u0632\u0647|\u067E\u0627\u062F\u0627\u0634|\u06AF\u0631\u0641\u062A\u06CC|\u0622\u0641\u0631\u06CC\u0646|\u0633\u062A\u0627\u0631\u0647|\u0627\u0646\u062C\u0627\u0645 \u0634\u062F|\u062B\u0628\u062A \u0646\u0647\u0627\u06CC\u06CC|\u062A\u0623\u06CC\u06CC\u062F \u0634\u062F|\u062A\u0627\u06CC\u06CC\u062F \u0634\u062F/i.test(m)){
          celebrate(/\u062C\u0627\u06CC\u0632\u0647|\u067E\u0627\u062F\u0627\u0634/.test(m)?'big':'small');
        }
      }catch(e){}
      return r;
    };
    showToast.__wm99=true;
  }

  document.addEventListener('click', function(e){
    onPickerClick(e);
    onActionClick(e);
  }, true);

  function bootPaint(){
    injectCss();
    applyTheme(themeId());
    paintMascot();
    mountPicker();
    wrapToast();
  }

  function hook(){
    if(typeof render!=='function') return false;
    if(render.__wm99) return true;
    var _r=render;
    render=function(){
      var out=_r.apply(this,arguments);
      setTimeout(function(){
        if(isChild()){ paintMascot(); mountPicker(); applyTheme(themeId()); wrapToast(); }
      }, 80);
      return out;
    };
    render.__wm99=true;
    return true;
  }

  injectCss();
  var n=0;(function w(){ n++; hook(); wrapToast(); if(n<40) setTimeout(w,100); })();
  setTimeout(bootPaint, 400);
  setTimeout(bootPaint, 1200);
  setInterval(function(){
    if(!isChild() || document.visibilityState==='hidden') return;
    paintMascot();
  }, 10000);

  window.__wmCelebrate=celebrate;
  window.__wmApplyTheme=applyTheme;
  console.log('worlds-mascot-v99.1: improved animations');
})();
