/* worlds-mascot-v99.2 — unified mascot (theme + picker one system)
 * - single source of truth for child mascot
 * - maps legacy kawaii ids; owns shMascotPanel + hero
 * - strips kw-blob conflicts; overrides __sarinaKawaii API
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
  function normalizeMascotId(raw){
    var id=String(raw||'').trim();
    if(!id) return 'uni';
    for(var i=0;i<MASCOTS.length;i++) if(MASCOTS[i].id===id) return id;
    var map={pink:'bun',cream:'bun',lavender:'bun',peach:'cat',aqua:'cat',coral:'fox',sky:'peng',grape:'peng',mint:'drag',lemon:'drag',lilac:'uni',rose:'uni','heart-pink':'bun','heart-red':'bun','flower-pink':'bun','flower-yell':'uni','flower-purp':'uni','leaf-green':'drag','leaf-mint':'drag',unicorn:'uni',cat:'cat',fox:'fox',penguin:'peng',peng:'peng',dragon:'drag',drag:'drag',bunny:'bun',bun:'bun'};
    if(map[id]) return map[id];
    if(/\\uD83E\\uDD84|unicorn/i.test(id)) return 'uni';
    if(/\\uD83D\\uDC31|\\bcat\\b/i.test(id)) return 'cat';
    if(/\\uD83E\\uDD8A|fox/i.test(id)) return 'fox';
    if(/\\uD83D\\uDC27|peng/i.test(id)) return 'peng';
    if(/\\uD83D\\uDC09|drag/i.test(id)) return 'drag';
    if(/\\uD83D\\uDC30|bun|bunny/i.test(id)) return 'bun';
    return 'uni';
  }
  function mascotId(){
    try{
      var raw=localStorage.getItem(MASCOT_KEY)||'uni';
      var id=normalizeMascotId(raw);
      if(id!==raw){ try{ localStorage.setItem(MASCOT_KEY, id); }catch(e){} }
      return id;
    }catch(e){ return 'uni'; }
  }
  function mascotOf(id){
    id=normalizeMascotId(id);
    for(var i=0;i<MASCOTS.length;i++) if(MASCOTS[i].id===id) return MASCOTS[i];
    return MASCOTS[0];
  }
  function setMascotId(id){
    id=normalizeMascotId(id);
    try{ localStorage.setItem(MASCOT_KEY, id); }catch(e){}
    try{ if(typeof S!=='undefined'){ S.play=S.play||{}; S.play.mascot=id; } }catch(e){}
    return id;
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
      '@keyframes wm-glow{0%,100%{filter:drop-shadow(0 6px 0 rgba(0,0,0,.08)) brightness(1)}48%{filter:drop-shadow(0 0 10px rgba(255,255,255,.9)) brightness(1.12)}}',
      '@keyframes wm-cele-small{0%{transform:scale(1)}40%{transform:scale(1.12)}100%{transform:scale(1)}}',
      '@keyframes wm-cele-big{0%{transform:scale(1) rotate(0)}20%{transform:scale(1.2) rotate(-10deg)}45%{transform:scale(1.28) rotate(10deg)}100%{transform:scale(1) rotate(0)}}',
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
      'html[data-theme="unicorn"] body, body[data-theme="unicorn"]{background:linear-gradient(180deg,#F5E8FF 0%,#FBF7FF 40%,#FFF 100%)}',
      'html[data-theme="unicorn"] .fun-hero, html[data-theme="unicorn"] .hero{background:linear-gradient(145deg,#A78BFA,#C084FC 45%,#F0ABFC)!important;border-radius:28px!important}',
      'html[data-theme="princess"] body, body[data-theme="princess"]{background:linear-gradient(180deg,#FFE4F0 0%,#FFF5F8 45%,#FFF 100%)}',
      'html[data-theme="princess"] .fun-hero, html[data-theme="princess"] .hero{background:linear-gradient(145deg,#FB7185,#F9A8D4 50%,#FBCFE8)!important}',
      'html[data-theme="ocean"] body, body[data-theme="ocean"]{background:linear-gradient(180deg,#CFFAFE 0%,#E0F2FE 40%,#F0F9FF 100%)}',
      'html[data-theme="ocean"] .fun-hero, html[data-theme="ocean"] .hero{background:linear-gradient(145deg,#06B6D4,#38BDF8 50%,#7DD3FC)!important}',
      'html[data-theme="candy"] body, body[data-theme="candy"]{background:linear-gradient(180deg,#FCE7F3 0%,#FFF1F2 40%,#FFF7ED 100%)}',
      'html[data-theme="candy"] .fun-hero, html[data-theme="candy"] .hero{background:linear-gradient(145deg,#F472B6,#FB7185 40%,#FDBA74)!important}',
      'html[data-theme="rainbow"] body, body[data-theme="rainbow"]{background:linear-gradient(135deg,#FCE7F3,#EDE9FE,#E0F2FE,#DCFCE7)}',
      'html[data-theme="rainbow"] .fun-hero, html[data-theme="rainbow"] .hero{background:linear-gradient(135deg,#F472B6,#A78BFA 35%,#38BDF8 70%,#4ADE80)!important}',
      'html[data-theme="sky"] body, body[data-theme="sky"]{background:linear-gradient(180deg,#1E3A5F 0%,#312E81 55%,#1E1B4B 100%);color:#E0E7FF}',
      'html[data-theme="sky"] .fun-hero, html[data-theme="sky"] .hero{background:linear-gradient(145deg,#312E81,#4F46E5 40%,#6366F1)!important}',
      'html[data-theme="sky"] .card, html[data-theme="sky"] .sh-card{background:linear-gradient(180deg,#1e293b,#0f172a)!important;border:1px solid #6366F1!important;color:#E2E8F0!important}',
      '.wm-pick-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:8px 0 12px}',
      '.wm-pick{border:2px solid var(--line,#EDE4FF);background:var(--surface,#fff);border-radius:18px;padding:12px 8px;text-align:center;font-weight:800;font-size:12px;min-height:84px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;box-shadow:0 4px 0 rgba(0,0,0,.06)}',
      '.wm-pick .wm-ico{font-size:28px;line-height:1}',
      '.wm-pick.on{border-color:var(--accent,#9B6DFF);background:var(--accent-soft,#F3ECFF);box-shadow:0 0 0 3px rgba(155,109,255,.2)}',
      '.wm-pick small{font-weight:600;opacity:.75;font-size:10px}',
      '.wm-section-title{font-weight:800;font-size:14px;margin:10px 0 6px}',
      /* hide legacy kawaii on child hero when unified stage present */
      '.wm-mascot-stage .kw-blob,.wm-mascot-stage .kw-acc{display:none!important}',
      'body.wm-world .fun-hero .kw-wrap:not(:has(.wm-emoji-face)), body.wm-world .hero .kw-wrap:not(:has(.wm-emoji-face)){opacity:0;pointer-events:none;position:absolute;width:0;height:0;overflow:hidden}'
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
        box.style.cssText='position:absolute;top:12px;left:12px;z-index:5';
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
        try{
          host.querySelectorAll('.kw-blob,.kw-acc').forEach(function(n){ n.remove(); });
          stage.querySelectorAll('.kw-blob,.kw-acc').forEach(function(n){ n.remove(); });
        }catch(e){}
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
      var sparks=tier==='big'?['\u2728','\u2B50','\uD83D\uDC9C','\uD83C\uDF1F','\uD83C\uDF80','\uD83D\uDC96','\uD83E\uDD84']:['\u2728','\u2B50','\uD83D\uDC9C'];
      var count=tier==='big'?7:3;
      for(var i=0;i<count;i++){
        var sp=document.createElement('span');
        sp.className='wm-spark';
        sp.textContent=sparks[i%sparks.length];
        sp.style.left=(12+Math.random()*76)+'%';
        sp.style.bottom=(6+Math.random()*12)+'px';
        stage.appendChild(sp);
        setTimeout(function(el){ try{ el.remove(); }catch(e){} }, 1100, sp);
      }
      if(tier==='big'){
        var ring=document.createElement('span');
        ring.className='wm-ring';
        stage.appendChild(ring);
        setTimeout(function(){ try{ ring.remove(); }catch(e){} }, 750);
      }
      setTimeout(function(){ try{ stage.classList.remove('wm-cele-small','wm-cele-big'); }catch(e){} }, tier==='big'?900:600);
    });
  }

  function pickerHtml(){
    var tid=themeId();
    var h='<div class="wm-section-title">\uD83C\uDF0D \u062F\u0646\u06CC\u0627\u06CC \u0645\u0646</div><div class="wm-pick-grid">';
    WORLDS.forEach(function(w){
      h+='<button type="button" class="wm-pick'+(tid===w.id?' on':'')+'" data-act="wm-theme" data-t="'+w.id+'">'+
        '<span class="wm-ico">'+w.icon+'</span>'+w.name+'<small>'+w.blurb+'</small></button>';
    });
    h+='</div>'+unifiedPickerHtml();
    return h;
  }

  function unifiedPickerHtml(){
    var mid=mascotId();
    var h='<div class="wm-section-title">\uD83D\uDC3E \u062F\u0648\u0633\u062A \u0645\u0646</div>';
    h+='<div class="wm-pick-grid sh-mascot-grid-v59 sh-mascot-grid">';
    MASCOTS.forEach(function(m){
      h+='<button type="button" class="wm-pick sh-pick-mascot'+(mid===m.id?' on':'')+'" data-act="wm-mascot" data-m="'+m.id+'