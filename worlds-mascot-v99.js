/* worlds-mascot-v99
 * Item 3: full theme WORLDS (not just colors)
 * Item 4: living mascot (idle / blink / celebrate) + easy picks
 * Child-only cosmetics. Does not touch sync/score.
 */
(function(){
  if(window.__worldsMascot99) return;
  window.__worldsMascot99=true;

  var THEME_KEY='sarina-theme';
  var MASCOT_KEY='sarina-mascot-v1';

  var WORLDS=[
    {id:'unicorn', icon:'\uD83E\uDD84', name:'\u0642\u0644\u0639\u0647 \u062A\u06A9\u200C\u0634\u0627\u062E', blurb:'\u0633\u062A\u0627\u0631\u0647 \u0648 \u0627\u0628\u0631 \u0628\u0646\u0641\u0634'},
    {id:'princess', icon:'\uD83D\uDC51', name:'\u0628\u0627\u063A \u06AF\u06CC\u0644\u0627\u0633', blurb:'\u06AF\u0644\u0628\u0631\u06AF \u0648 \u062A\u0627\u062C \u0635\u0648\u0631\u062A\u06CC'},
    {id:'ocean', icon:'\uD83E\uDDDC\u200D\u2640\uFE0F', name:'\u0627\u0642\u06CC\u0627\u0646\u0648\u0633 \u067E\u0631\u06CC', blurb:'\u062D\u0628\u0627\u0628 \u0648 \u0645\u0648\u062C \u0641\u06CC\u0631\u0648\u0632\u0647\u200C\u0627\u06CC'},
    {id:'candy', icon:'\uD83C\uDF6C', name:'\u062C\u0646\u06AF\u0644 \u0634\u06CC\u0631\u06CC\u0646\u06CC', blurb:'\u0622\u0628\u0646\u0628\u0627\u062A \u0648 \u062F\u0648\u0646\u0627\u062A'},
    {id:'rainbow', icon:'\uD83C\uDF08', name:'\u0634\u0647\u0631 \u0631\u0646\u06AF\u06CC\u0646\u200C\u06A9\u0645\u0627\u0646', blurb:'\u0631\u0646\u06AF\u200C\u0647\u0627\u06CC \u0634\u0627\u062F'},
    {id:'sky', icon:'\uD83C\uDF19', name:'\u0634\u0628 \u0633\u062A\u0627\u0631\u0647\u200C\u0627\u06CC', blurb:'\u0645\u0627\u0647 \u0648 \u0633\u062A\u0627\u0631\u0647'}
  ];

  var MASCOTS=[
    {id:'uni', name:'\u06CC\u0648\u0646\u06CC\u06A9\u0648\u0631\u0646', emoji:'\uD83E\uDD84'},
    {id:'cat', name:'\u06AF\u0631\u0628\u0647', emoji:'\uD83D\uDC31'},
    {id:'fox', name:'\u0631\u0648\u0628\u0627\u0647', emoji:'\uD83E\uDD8A'},
    {id:'peng', name:'\u067E\u0646\u06AF\u0648\u0626\u0646', emoji:'\uD83D\uDC27'},
    {id:'drag', name:'\u0627\u0698\u062F\u0647\u0627\u06CC \u0645\u0647\u0631\u0628\u0627\u0646', emoji:'\uD83D\uDC09'},
    {id:'bun', name:'\u062E\u0631\u06AF\u0648\u0634 \u0628\u0627\u0644\u200C\u062F\u0627\u0631', emoji:'\uD83D\uDC30'}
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
      return localStorage.getItem('sarina-theme')||'unicorn';
    }catch(e){ return 'unicorn'; }
  }
  function mascotId(){
    try{ return localStorage.getItem('sarina-mascot-v1')||'uni'; }catch(e){ return 'uni'; }
  }
  function mascotOf(id){
    for(var i=0;i<MASCOTS.length;i++) if(MASCOTS[i].id===id) return MASCOTS[i];
    return MASCOTS[0];
  }

  function injectCss(){
    if(document.getElementById('wm99-css')) return;
    var css=[
      '@keyframes wm-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}',
      '@keyframes wm-celebrate{0%{transform:scale(1) rotate(0)}25%{transform:scale(1.12) rotate(-8deg)}50%{transform:scale(1.18) rotate(8deg)}75%{transform:scale(1.1) rotate(-4deg)}100%{transform:scale(1) rotate(0)}}',
      '@keyframes wm-spark{0%{opacity:0;transform:translateY(0) scale(.4)}30%{opacity:1}100%{opacity:0;transform:translateY(-28px) scale(1)}}',
      '.wm-mascot-stage{position:relative;display:inline-flex;align-items:center;justify-content:center;min-width:88px;min-height:88px}',
      '.wm-mascot-stage.wm-live .wm-emoji-face{animation:wm-bob 2.8s ease-in-out infinite}',
      '.wm-mascot-stage.wm-celebrate .wm-emoji-face{animation:wm-celebrate .7s ease}',
      '.wm-emoji-face{font-size:56px;line-height:1;filter:drop-shadow(0 6px 0 rgba(0,0,0,.08));user-select:none}',
      '.wm-spark{position:absolute;font-size:14px;pointer-events:none;animation:wm-spark .9s ease forwards}',
      'body.wm-world .fun-hero, body.wm-world .hero{position:relative;overflow:hidden}',
      'body.wm-world .fun-hero::before, body.wm-world .hero::before{content:\'\';position:absolute;inset:0;pointer-events:none;opacity:.35;background-image:radial-gradient(circle at 20% 30%,#fff8 0 2px,transparent 3px),radial-gradient(circle at 80% 20%,#fff6 0 2px,transparent 3px),radial-gradient(circle at 60% 70%,#fff5 0 1.5px,transparent 2.5px)}',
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
      localStorage.setItem('sarina-theme', id);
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
    stage.className='wm-mascot-stage wm-live';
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
        hero.style.position=hero.style.position||'relative';
        hero.appendChild(box);
        hosts=[box];
      }
    }
    hosts.forEach(function(host){
      try{
        var stage=ensureStage(host);
        if(!stage) return;
        stage.classList.add('wm-live');
        var face=stage.querySelector('.wm-emoji-face');
        if(!face){
          stage.innerHTML='';
          face=document.createElement('div');
          face.className='wm-emoji-face';
          stage.appendChild(face);
        }
        face.textContent=m.emoji;
        face.setAttribute('title', m.name);
        stage.dataset.mascot=m.id;
      }catch(e){}
    });
  }

  function celebrate(){
    if(!isChild()) return;
    document.querySelectorAll('.wm-mascot-stage').forEach(function(stage){
      stage.classList.remove('wm-celebrate');
      void stage.offsetWidth;
      stage.classList.add('wm-celebrate');
      for(var i=0;i<5;i++){
        var sp=document.createElement('span');
        sp.className='wm-spark';
        sp.textContent=['\u2728','\u2B50','\uD83D\uDC9C','\uD83C\uDF1F','\uD83C\uDF80'][i%5];
        sp.style.left=(20+Math.random()*60)+'%';
        sp.style.bottom='10px';
        sp.style.animationDelay=(Math.random()*0.2)+'s';
        stage.appendChild(sp);
        setTimeout(function(el){ try{ el.remove(); }catch(e){} }, 1000, sp);
      }
      setTimeout(function(){ try{ stage.classList.remove('wm-celebrate'); stage.classList.add('wm-live'); }catch(e){} }, 800);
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

  function onClick(e){
    var t=e.target && e.target.closest && e.target.closest('[data-act="wm-theme"],[data-act="wm-mascot"]');
    if(!t) return;
    e.preventDefault();
    e.stopPropagation();
    var act=t.getAttribute('data-act');
    if(act==='wm-theme'){
      var id=t.getAttribute('data-t');
      applyTheme(id);
      try{
        var w=null; for(var i=0;i<WORLDS.length;i++) if(WORLDS[i].id===id) w=WORLDS[i];
        if(typeof showToast==='function') showToast('\u062F\u0646\u06CC\u0627\u06CC \u062C\u062F\u06CC\u062F \u0622\u0645\u0627\u062F\u0647\u200C\u0633\u062A '+(w&&w.icon?w.icon:''));
      }catch(err){}
      mountPicker();
      paintMascot();
      celebrate();
    }
    if(act==='wm-mascot'){
      var mid=t.getAttribute('data-m');
      try{ localStorage.setItem('sarina-mascot-v1', mid); }catch(err){}
      try{ if(typeof S!=='undefined'){ S.play=S.play||{}; S.play.mascot=mid; } }catch(err){}
      paintMascot();
      mountPicker();
      celebrate();
      try{ if(typeof showToast==='function') showToast('\u062F\u0648\u0633\u062A \u062C\u062F\u06CC\u062F: '+mascotOf(mid).name); }catch(err){}
    }
  }

  document.addEventListener('click', function(e){
    onClick(e);
    if(!isChild()) return;
    var btn=e.target && e.target.closest && e.target.closest('[data-act="mark"],[data-act="mark-beh"],[data-act="claim"],.task-done,.beh-done');
    if(btn) setTimeout(celebrate, 200);
  }, true);

  function bootPaint(){
    injectCss();
    applyTheme(themeId());
    paintMascot();
    mountPicker();
  }

  function hook(){
    if(typeof render!=='function') return false;
    if(render.__wm99) return true;
    var _r=render;
    render=function(){
      var out=_r.apply(this,arguments);
      setTimeout(function(){ if(isChild()){ paintMascot(); mountPicker(); applyTheme(themeId()); } }, 80);
      return out;
    };
    render.__wm99=true;
    return true;
  }

  injectCss();
  var n=0;(function w(){ n++; hook(); if(n<40) setTimeout(w,100); })();
  setTimeout(bootPaint, 400);
  setTimeout(bootPaint, 1200);
  setInterval(function(){
    if(!isChild()) return;
    if(document.visibilityState==='hidden') return;
    paintMascot();
  }, 8000);

  window.__wmCelebrate=celebrate;
  window.__wmApplyTheme=applyTheme;
  console.log('worlds-mascot-v99: worlds + living mascot');
})();
