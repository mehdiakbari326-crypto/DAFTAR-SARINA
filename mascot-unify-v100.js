/* mascot-unify-v100.1 — unified mascot + render performance
 * - paint only when DOM/id actually needs update
 * - debounced single rAF path (no dual setTimeout storms)
 * - rare light watchdog instead of aggressive 1.5s full paint
 * - does not touch sync/score
 */
(function(){
  if(window.__mascotUnify100){
    // allow hot-upgrade of timer handlers if older v100 already ran
  }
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
  var LEGACY={pink:'bun',cream:'bun',lavender:'bun',peach:'cat',aqua:'cat',coral:'fox',sky:'peng',grape:'peng',mint:'drag',lemon:'drag',lilac:'uni',rose:'uni','heart-pink':'bun','heart-red':'bun','flower-pink':'bun','flower-yell':'uni','flower-purp':'uni','leaf-green':'drag','leaf-mint':'drag',unicorn:'uni',bunny:'bun',dragon:'drag',penguin:'peng'};

  var _paintQueued=false;
  var _lastPaintId='';
  var _lastPaintAt=0;
  var _cssReady=false;
  var _clickBound=!!window.__mu100ClickBound;

  function role(){
    try{ return (typeof deviceRole!=='undefined'&&deviceRole)||localStorage.getItem('daftar-device-role-v2')||''; }
    catch(e){ return ''; }
  }
  function isChild(){ return role()==='child'; }

  function norm(id){
    id=String(id||'').trim();
    if(!id) return 'uni';
    for(var i=0;i<MASCOTS.length;i++) if(MASCOTS[i].id===id) return id;
    if(LEGACY[id]) return LEGACY[id];
    if(/\uD83E\uDD84|unicorn/i.test(id)) return 'uni';
    if(/\uD83D\uDC31|\bcat\b/i.test(id)) return 'cat';
    if(/\uD83E\uDD8A|fox/i.test(id)) return 'fox';
    if(/\uD83D\uDC27|peng/i.test(id)) return 'peng';
    if(/\uD83D\uDC09|drag/i.test(id)) return 'drag';
    if(/\uD83D\uDC30|bun|bunny/i.test(id)) return 'bun';
    return 'uni';
  }
  function getId(){
    try{
      var r=localStorage.getItem(KEY)||'uni';
      var id=norm(r);
      if(id!==r) localStorage.setItem(KEY,id);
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
    if(_cssReady || document.getElementById('mu100-css')){ _cssReady=true; return; }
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
      '.mu-stage{position:relative;display:inline-flex;align-items:center;justify-content:center;min-width:92px;min-height:92px;z-index:6;contain:layout style}',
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
      'body.mu-child .fun-hero .kw-blob, body.mu-child .hero .kw-blob, body.mu-child .kw-acc{display:none!important}'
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

  function hostNeedsUpdate(host, id, emoji){
    if(!host) return true;
    var stage=host.querySelector(':scope > .mu-stage') || host.querySelector('.mu-stage');
    if(!stage) return true;
    if(stage.dataset.mascot!==id) return true;
    var face=stage.querySelector('.mu-face');
    if(!face || face.textContent!==emoji) return true;
    if(host.querySelector('.kw-blob, .wm-mascot-stage, .wm-emoji-face')) return true;
    return false;
  }

  function paintHost(host, m){
    var bad=host.querySelectorAll('.kw-blob,.kw-acc,.wm-emoji-face,.wm-mascot-stage');
    if(bad.length) for(var i=0;i<bad.length;i++) bad[i].remove();
    var stage=host.querySelector(':scope > .mu-stage');
    if(!stage){
      stage=document.createElement('div');
      stage.className='mu-stage';
      while(host.firstChild) host.removeChild(host.firstChild);
      host.appendChild(stage);
    }
    if(stage.dataset.motion!==m.motion) stage.dataset.motion=m.motion;
    if(stage.dataset.mascot!==m.id) stage.dataset.mascot=m.id;
    var face=stage.querySelector('.mu-face');
    if(!face){
      face=document.createElement('div');
      face.className='mu-face';
      stage.appendChild(face);
    }
    if(face.textContent!==m.emoji) face.textContent=m.emoji;
    if(face.title!==m.name) face.title=m.name;
  }

  function paint(force){
    if(!isChild()) return;
    if(document.visibilityState==='hidden') return;
    ensureCss();
    try{ if(!document.body.classList.contains('mu-child')) document.body.classList.add('mu-child'); }catch(e){}
    var id=getId();
    var m=of(id);
    var now=Date.now();
    if(!force && id===_lastPaintId && (now-_lastPaintAt)<400){
      var face=document.querySelector('.mu-stage .mu-face');
      if(face && face.textContent===m.emoji) return;
    }
    var hosts=document.querySelectorAll('.fun-hero .mascot, .hero .mascot, #shMascotBtn, .sh-mascot');
    if(!hosts.length){
      var hero=document.querySelector('.fun-hero, .hero');
      if(hero && !hero.querySelector('.mu-stage')){
        var box=document.createElement('div');
        box.className='mascot sh-mascot';
        box.style.cssText='position:absolute;top:12px;left:12px;z-index:6';
        try{ if(!hero.style.position) hero.style.position='relative'; }catch(e){}
        hero.appendChild(box);
        hosts=[box];
      }
    }
    var any=false;
    for(var i=0;i<hosts.length;i++){
      var host=hosts[i];
      if(force || hostNeedsUpdate(host, m.id, m.emoji)){
        paintHost(host, m);
        any=true;
      }
    }
    if(any || force){
      _lastPaintId=id;
      _lastPaintAt=now;
    }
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

  function fillPanels(force){
    if(!isChild()) return;
    var id=getId();
    var sig=id+'|'+(document.getElementById('shMascotPanel')?'1':'0');
    var mp=document.getElementById('shMascotPanel');
    var need=!!force;
    if(mp && mp.dataset.muSig!==sig) need=true;
    if(mp && !mp.querySelector('[data-act="mu-mascot"]')) need=true;
    if(!need){
      var modal=document.getElementById('shNavModal');
      if(modal && modal.style.display!=='none'){
        var g=modal.querySelector('.sh-mascot-grid-v59, .sh-mascot-grid, .mu-grid');
        if(g && !g.querySelector('[data-act="mu-mascot"]')) need=true;
      }
    }
    if(!need) return;
    var html=pickerHtml();
    if(mp){
      mp.innerHTML=html;
      mp.dataset.mu100='1';
      mp.dataset.muSig=sig;
    }
    var modal=document.getElementById('shNavModal');
    if(modal && modal.style.display!=='none'){
      modal.querySelectorAll('.sh-mascot-grid-v59, .sh-mascot-grid').forEach(function(g){
        if(!g.querySelector('[data-act="mu-mascot"]')) g.outerHTML=html;
      });
    }
    try{
      window.__sarinaKawaii={
        catalog:MASCOTS,
        getId:getId,
        setId:function(id){ setId(id); schedulePaint(true); fillPanels(true); },
        normalize:norm,
        pickerHtml:pickerHtml,
        paintAll:function(){ schedulePaint(false); },
        html:function(){ return '<span class="mu-face">'+of(getId()).emoji+'</span>'; }
      };
    }catch(e){}
  }

  function pop(){
    var list=document.querySelectorAll('.mu-stage');
    for(var i=0;i<list.length;i++){
      var st=list[i];
      st.classList.remove('mu-pop');
      void st.offsetWidth;
      st.classList.add('mu-pop');
      (function(el){ setTimeout(function(){ try{ el.classList.remove('mu-pop'); }catch(e){} }, 600); })(st);
    }
  }

  function boot(force){
    if(!isChild()) return;
    ensureCss();
    schedulePaint(!!force);
    var mp=document.getElementById('shMascotPanel');
    var modal=document.getElementById('shNavModal');
    if(force || (mp && mp.offsetParent!==null) || (modal && modal.style.display!=='none')){
      fillPanels(!!force);
    }
  }

  if(!_clickBound){
    document.addEventListener('click', function(e){
      if(!isChild()) return;
      var t=e.target && e.target.closest && e.target.closest('[data-act="mu-mascot"], .sh-pick-mascot[data-mascot]');
      if(!t) return;
      var mid=t.getAttribute('data-mascot')||t.getAttribute('data-m');
      if(!mid) return;
      if(t.getAttribute('data-act')!=='mu-mascot' && !t.classList.contains('sh-pick-mascot')) return;
      e.preventDefault();
      e.stopPropagation();
      setId(mid);
      schedulePaint(true);
      fillPanels(true);
      pop();
      try{ if(typeof showToast==='function') showToast('\u062F\u0648\u0633\u062A \u0645\u0646: '+of(mid).name); }catch(err){}
    }, true);
    window.__mu100ClickBound=true;
    _clickBound=true;
  }

  function hook(){
    if(typeof render!=='function') return false;
    if(render.__mu100Perf) return true;
    var _r=render;
    render=function(){
      var out=_r.apply(this,arguments);
      clearTimeout(window.__mu100BootTimer);
      window.__mu100BootTimer=setTimeout(function(){ boot(false); }, 120);
      return out;
    };
    render.__mu100Perf=true;
    render.__mu100=true;
    return true;
  }

  var n=0;(function w(){ n++; if(hook()) return; if(n<40) setTimeout(w,120); })();
  setTimeout(function(){ boot(true); }, 350);

  if(!window.__mu100Watch){
    window.__mu100Watch=setInterval(function(){
      if(!isChild() || document.visibilityState==='hidden') return;
      var id=getId();
      var face=document.querySelector('.fun-hero .mu-face, .hero .mu-face, .mu-stage .mu-face');
      if(!face || face.textContent!==of(id).emoji){
        schedulePaint(true);
      }
      var mp=document.getElementById('shMascotPanel');
      if(mp && mp.offsetParent!==null && !mp.querySelector('[data-act="mu-mascot"]')){
        fillPanels(true);
      }
    }, 4000);
  }

  try{ window.__wmCelebrate=function(){ pop(); }; }catch(e){}
  window.__muPaint=function(force){ schedulePaint(!!force); };
  console.log('mascot-unify-v100.1 perf active');
})();
