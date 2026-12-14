/* mascot-unify-v100.2
 * - mascot visible on ALL themes (fixed hero anchor)
 * - picker always shows 6 unified friends (not old kawaii list)
 * - theme id must never become mascot id
 * - performance-safe paint
 */
(function(){
  window.__mascotUnify100=true;

  var KEY='sarina-mascot-v1';
  var MASCOTS=[
    {id:'uni',  name:'\u06CC\u0648\u0646\u06CC\u06A9\u0648\u0631\u0646', emoji:'\uD83E\uDD84', motion:'soft'},
    {id:'cat',  name:'\u06AF\u0631\u0628\u0647', emoji:'\uD83D\uDC31', motion:'quick'},
    {id:'fox',  name:'\u0631\u0648\u0628\u0627\u0647', emoji:'\uD83E\uDD8A', motion:'spritely'},
    {id:'peng', name:'\u067E\u0646\u06AF\u0648\u0626\u0646', emoji:'\uD83D\uDC27', motion:'slow'},
    {id:'drag', name:'\u0627\u0698\u062F\u0647\u0627\u06CC \u0645\u0647\u0631\u0628\u0627\u0646', emoji:'\uD83D\uDC09', motion:'heavy'},
    {id:'bun',  name:'\u062E\u0631\u06AF\u0648\u0634 \u0628\u0627\u0644\u200C\u062F\u0627\u0631', emoji:'\uD83D\uDC30', motion:'bouncy'}
  ];
  var LEGACY={pink:'bun',cream:'bun',lavender:'bun',peach:'cat',aqua:'cat',coral:'fox',grape:'peng',mint:'drag',lemon:'drag',lilac:'uni',rose:'uni','heart-pink':'bun','heart-red':'bun','flower-pink':'bun','flower-yell':'uni','flower-purp':'uni','leaf-green':'drag','leaf-mint':'drag',unicorn:'uni',bunny:'bun',dragon:'drag',penguin:'peng'};

  var _paintQueued=false;
  var _lastPaintId='';
  var _lastPaintAt=0;
  var _cssReady=false;

  function role(){
    try{ return (typeof deviceRole!=='undefined'&&deviceRole)||localStorage.getItem('daftar-device-role-v2')||''; }
    catch(e){ return ''; }
  }
  function isChild(){ return role()==='child'; }

  function getIdSafe(){
    try{
      var r=localStorage.getItem(KEY)||'uni';
      if(/^(unicorn|princess|ocean|candy|rainbow|sky|sunset|lavender|mint|forest|peach|berry)$/i.test(r)) return 'uni';
      if(LEGACY[r]) return LEGACY[r];
      for(var i=0;i<MASCOTS.length;i++) if(MASCOTS[i].id===r) return r;
      for(var j=0;j<MASCOTS.length;j++) if(MASCOTS[j].emoji===r) return MASCOTS[j].id;
      return 'uni';
    }catch(e){ return 'uni'; }
  }
  function norm(id){
    id=String(id||'').trim();
    if(!id) return 'uni';
    for(var i=0;i<MASCOTS.length;i++) if(MASCOTS[i].id===id) return id;
    if(/^(unicorn|princess|ocean|candy|rainbow|sky|sunset|lavender|mint|forest|peach|berry)$/i.test(id)) return getIdSafe();
    if(LEGACY[id]) return LEGACY[id];
    if(/\uD83E\uDD84|unicorn/i.test(id)) return 'uni';
    if(/\uD83D\uDC31|\bcat\b/i.test(id)) return 'cat';
    if(/\uD83E\uDD8A|fox/i.test(id)) return 'fox';
    if(/\uD83D\uDC27|peng/i.test(id)) return 'peng';
    if(/\uD83D\uDC09|drag/i.test(id)) return 'drag';
    if(/\uD83D\uDC30|bun|bunny/i.test(id)) return 'bun';
    if(id.length<=2){
      for(var j=0;j<MASCOTS.length;j++) if(MASCOTS[j].emoji===id) return MASCOTS[j].id;
    }
    return 'uni';
  }
  function getId(){
    try{
      var r=localStorage.getItem(KEY)||'uni';
      var id=norm(r);
      if(id!==r) try{ localStorage.setItem(KEY,id); }catch(e){}
      return id;
    }catch(e){ return 'uni'; }
  }
  function setId(id){
    id=norm(id);
    try{ localStorage.setItem(KEY,id); }catch(e){}
    try{ if(typeof S!=='undefined'){ S.play=S.play||{}; S.play.mascot=id; } }catch(e){}
    _lastPaintId='';
    return id;
  }
  function of(id){
    id=norm(id);
    for(var i=0;i<MASCOTS.length;i++) if(MASCOTS[i].id===id) return MASCOTS[i];
    return MASCOTS[0];
  }

  function ensureCss(){
    if(_cssReady && document.getElementById('mu100-css')) return;
    var old=document.getElementById('mu100-css');
    if(old) old.remove();
    var s=document.createElement('style');
    s.id='mu100-css';
    s.textContent=[
      '@keyframes mu-bob-soft{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}',
      '@keyframes mu-bob-quick{0%,100%{transform:translateY(0)}40%{transform:translateY(-7px) rotate(-3deg)}}',
      '@keyframes mu-bob-spritely{0%,100%{transform:translateY(0) scale(1)}40%{transform:translateY(-8px) scale(1.03)}}',
      '@keyframes mu-bob-slow{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}',
      '@keyframes mu-bob-heavy{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}',
      '@keyframes mu-bob-bouncy{0%,100%{transform:translateY(0)}40%{transform:translateY(-10px)}70%{transform:translateY(-3px)}}',
      '@keyframes mu-glow{0%,100%{filter:drop-shadow(0 6px 0 rgba(0,0,0,.08))}48%{filter:drop-shadow(0 0 10px rgba(255,255,255,.85)) brightness(1.1)}}',
      '@keyframes mu-pop{0%{transform:scale(1)}40%{transform:scale(1.14)}100%{transform:scale(1)}}',
      '#muHeroMascot, body.mu-child .fun-hero #shMascotBtn, body.mu-child .hero #shMascotBtn, body.mu-child .fun-hero .sh-mascot, body.mu-child .hero .sh-mascot{position:absolute!important;top:10px!important;left:10px!important;right:auto!important;bottom:auto!important;z-index:40!important;opacity:1!important;visibility:visible!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;pointer-events:auto!important;min-width:88px!important;min-height:88px!important;margin:0!important;transform:none!important}',
      '.mu-stage{position:relative;display:inline-flex;align-items:center;justify-content:center;min-width:88px;min-height:88px;z-index:41;contain:layout style}',
      '.mu-face{font-size:58px;line-height:1;user-select:none;will-change:transform;animation:mu-bob-soft 2.8s ease-in-out infinite, mu-glow 4s ease-in-out infinite}',
      '.mu-stage[data-motion="quick"] .mu-face{animation-name:mu-bob-quick,mu-glow;animation-duration:1.8s,3.4s}',
      '.mu-stage[data-motion="spritely"] .mu-face{animation-name:mu-bob-spritely,mu-glow;animation-duration:2.1s,3.6s}',
      '.mu-stage[data-motion="slow"] .mu-face{animation-name:mu-bob-slow,mu-glow;animation-duration:3.6s,5s}',
      '.mu-stage[data-motion="heavy"] .mu-face{animation-name:mu-bob-heavy,mu-glow;animation-duration:3.2s,4.5s}',
      '.mu-stage[data-motion="bouncy"] .mu-face{animation-name:mu-bob-bouncy,mu-glow;animation-duration:2s,3.8s}',
      '.mu-stage.mu-pop .mu-face{animation:mu-pop .55s ease}',
      '.mu-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:8px 0}',
      '.mu-pick{border:2px solid #E9D5FF;background:#fff;border-radius:18px;padding:12px 6px;font-weight:800;font-size:12px;min-height:88px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px}',
      '.mu-pick.on{border-color:#A78BFA;background:#F3E8FF;box-shadow:0 0 0 3px rgba(167,139,250,.25)}',
      '.mu-pick .mu-ico{font-size:28px}',
      '.mu-title{font-weight:800;font-size:14px;margin:8px 0 6px}',
      'body.mu-child .fun-hero .kw-blob, body.mu-child .hero .kw-blob, body.mu-child .kw-acc{display:none!important}',
      'body.mu-child .fun-hero, body.mu-child .hero{overflow:visible!important}'
    ].join('\n');
    document.head.appendChild(s);
    _cssReady=true;
  }

  function pickerHtml(){
    var cur=getId();
    var h='<div class="mu-title">\uD83D\uDC3E \u062F\u0648\u0633\u062A \u0645\u0646</div><div class="mu-grid sh-mascot-grid-v59 sh-mascot-grid">';
    for(var i=0;i<MASCOTS.length;i++){
      var m=MASCOTS[i];
      h+='<button type="button" class="mu-pick sh-pick-mascot'+(cur===m.id?' on':'')+'" data-mascot="'+m.id+'" data-act="mu-mascot">'+
        '<span class="mu-ico">'+m.emoji+'</span>'+m.name+'</button>';
    }
    return h+'</div>';
  }

  function ownKawaiiApi(){
    window.__sarinaKawaii={
      __mu:1,
      catalog:MASCOTS,
      getId:getId,
      setId:function(id){ setId(id); schedulePaint(true); fillPanels(true); },
      normalize:norm,
      pickerHtml:pickerHtml,
      paintAll:function(){ schedulePaint(false); },
      html:function(){ return '<span class="mu-face">'+of(getId()).emoji+'</span>'; }
    };
  }

  function ensureHeroAnchor(){
    var hero=document.querySelector('.fun-hero, .hero');
    if(!hero) return null;
    try{
      var st=window.getComputedStyle(hero);
      if(st.position==='static') hero.style.position='relative';
    }catch(e){}
    var anchor=document.getElementById('muHeroMascot');
    if(!anchor){
      var btn=document.getElementById('shMascotBtn');
      if(btn){
        btn.classList.add('sh-mascot');
        return btn;
      }
      anchor=document.createElement('div');
      anchor.id='muHeroMascot';
      anchor.className='mascot sh-mascot';
      hero.appendChild(anchor);
    } else if(!hero.contains(anchor)){
      hero.appendChild(anchor);
    }
    return anchor;
  }

  function paintHost(host, m){
    if(!host) return;
    var bad=host.querySelectorAll('.kw-blob,.kw-acc,.wm-emoji-face,.wm-mascot-stage');
    for(var i=0;i<bad.length;i++) bad[i].remove();
    var stage=host.querySelector(':scope > .mu-stage');
    if(!stage){
      stage=document.createElement('div');
      stage.className='mu-stage';
      while(host.firstChild) host.removeChild(host.firstChild);
      host.appendChild(stage);
    }
    stage.dataset.motion=m.motion;
    stage.dataset.mascot=m.id;
    var face=stage.querySelector('.mu-face');
    if(!face){
      face=document.createElement('div');
      face.className='mu-face';
      stage.appendChild(face);
    }
    if(face.textContent!==m.emoji) face.textContent=m.emoji;
    face.title=m.name;
  }

  function paint(force){
    if(!isChild()) return;
    if(document.visibilityState==='hidden') return;
    ensureCss();
    try{ document.body.classList.add('mu-child'); }catch(e){}
    ownKawaiiApi();
    var id=getId();
    var m=of(id);
    var now=Date.now();
    if(!force && id===_lastPaintId && (now-_lastPaintAt)<300){
      var face=document.querySelector('#muHeroMascot .mu-face, #shMascotBtn .mu-face, .mu-stage .mu-face');
      if(face && face.textContent===m.emoji) return;
    }
    var anchor=ensureHeroAnchor();
    var hosts=[];
    if(anchor) hosts.push(anchor);
    document.querySelectorAll('.fun-hero .mascot, .hero .mascot, .fun-hero .sh-mascot, .hero .sh-mascot').forEach(function(h){
      if(hosts.indexOf(h)<0) hosts.push(h);
    });
    for(var i=0;i<hosts.length;i++) paintHost(hosts[i], m);
    _lastPaintId=id;
    _lastPaintAt=now;
  }

  function schedulePaint(force){
    if(_paintQueued){ if(force) _paintQueued='force'; return; }
    _paintQueued=force?'force':true;
    requestAnimationFrame(function(){
      var f=_paintQueued==='force';
      _paintQueued=false;
      paint(f);
    });
  }

  function isUnifiedGrid(root){
    return !!(root && root.querySelector && root.querySelector('[data-act="mu-mascot"]'));
  }

  function fillPanels(force){
    if(!isChild()) return;
    ownKawaiiApi();
    var html=pickerHtml();
    var id=getId();
    var mp=document.getElementById('shMascotPanel');
    if(mp){
      if(force || !isUnifiedGrid(mp) || mp.dataset.muSig!==id){
        mp.innerHTML=html;
        mp.dataset.mu100='1';
        mp.dataset.muSig=id;
      }
    }
    document.querySelectorAll('.sh-mascot-grid-v59, .sh-mascot-grid, #shNavModal .sh-mascot-grid').forEach(function(g){
      if(isUnifiedGrid(g)) return;
      try{ g.outerHTML=html; }catch(e){}
    });
    var body=document.getElementById('shNavBody');
    if(body && !isUnifiedGrid(body)){
      var title=document.getElementById('shNavTitle');
      if(title && /\u0645\u0627\u0633\u06A9\u0648\u062A|\u062F\u0648\u0633\u062A/i.test(title.textContent||'')){
        if(!body.querySelector('[data-act="mu-mascot"]')){
          var hold=document.getElementById('shMascotPanel');
          if(!hold){
            hold=document.createElement('div');
            hold.id='shMascotPanel';
            body.innerHTML='';
            body.appendChild(hold);
          }
          hold.innerHTML=html;
          hold.dataset.muSig=id;
        }
      }
    }
  }

  function pop(){
    document.querySelectorAll('.mu-stage').forEach(function(st){
      st.classList.remove('mu-pop');
      void st.offsetWidth;
      st.classList.add('mu-pop');
      setTimeout(function(){ try{ st.classList.remove('mu-pop'); }catch(e){} }, 600);
    });
  }

  function boot(force){
    if(!isChild()) return;
    ensureCss();
    schedulePaint(!!force);
    fillPanels(!!force);
  }

  if(!window.__mu100ClickBound){
    document.addEventListener('click', function(e){
      if(!isChild()) return;
      var t=e.target && e.target.closest && e.target.closest('[data-act], [data-special], button');
      if(t && (t.getAttribute('data-act')==='theme' || t.getAttribute('data-act')==='wm-theme' || (t.classList && t.classList.contains('sh-theme-btn')))){
        setTimeout(function(){ schedulePaint(true); }, 80);
        setTimeout(function(){ schedulePaint(true); }, 250);
      }
      if(t && (t.getAttribute('data-special')==='mascot' || t.id==='shMascotOpen' || t.id==='shMascotBtn')){
        setTimeout(function(){ fillPanels(true); schedulePaint(true); }, 30);
        setTimeout(function(){ fillPanels(true); }, 150);
        setTimeout(function(){ fillPanels(true); }, 350);
      }
      var pick=e.target && e.target.closest && e.target.closest('[data-act="mu-mascot"], .sh-pick-mascot[data-mascot]');
      if(!pick) return;
      var mid=pick.getAttribute('data-mascot')||pick.getAttribute('data-m');
      if(!mid) return;
      if(/^(unicorn|princess|ocean|candy|rainbow|sky|sunset|lavender|mint|forest|peach|berry)$/i.test(mid)) return;
      e.preventDefault();
      e.stopPropagation();
      setId(mid);
      schedulePaint(true);
      fillPanels(true);
      pop();
      try{ if(typeof showToast==='function') showToast('\u062F\u0648\u0633\u062A \u0645\u0646: '+of(mid).name); }catch(err){}
    }, true);
    window.__mu100ClickBound=true;
  }

  function hook(){
    if(typeof render!=='function') return false;
    if(render.__mu100Perf2) return true;
    var _r=render;
    render=function(){
      var out=_r.apply(this,arguments);
      clearTimeout(window.__mu100BootTimer);
      window.__mu100BootTimer=setTimeout(function(){ boot(false); }, 100);
      return out;
    };
    render.__mu100Perf2=true;
    render.__mu100=true;
    return true;
  }

  if(!window.__mu100Obs && typeof MutationObserver==='function'){
    try{
      window.__mu100Obs=new MutationObserver(function(){
        if(!isChild()) return;
        var mp=document.getElementById('shMascotPanel');
        if(mp && !isUnifiedGrid(mp)) fillPanels(true);
        if(!document.querySelector('#muHeroMascot .mu-face, #shMascotBtn .mu-face')) schedulePaint(true);
      });
      window.__mu100Obs.observe(document.documentElement,{childList:true,subtree:true});
    }catch(e){}
  }

  var n=0;(function w(){ n++; if(hook()) return; if(n<40) setTimeout(w,120); })();
  setTimeout(function(){ boot(true); }, 300);
  setTimeout(function(){ boot(true); }, 1000);

  if(!window.__mu100Watch){
    window.__mu100Watch=setInterval(function(){
      if(!isChild() || document.visibilityState==='hidden') return;
      ownKawaiiApi();
      var face=document.querySelector('#muHeroMascot .mu-face, #shMascotBtn .mu-face, .fun-hero .mu-face, .hero .mu-face');
      if(!face || face.textContent!==of(getId()).emoji) schedulePaint(true);
      var mp=document.getElementById('shMascotPanel');
      if(mp && mp.offsetParent!==null && !isUnifiedGrid(mp)) fillPanels(true);
    }, 3000);
  }

  try{ window.__wmCelebrate=function(){ pop(); }; }catch(e){}
  window.__muPaint=function(f){ schedulePaint(!!f); };
  console.log('mascot-unify-v100.2 all-themes + unified picker');
})();
