/* mascot-unify-v100: ONE mascot system for child mode
 * Fixes clash between theme hero mascot and mascot picker (kawaii vs emoji).
 * Does not touch sync/score.
 */
(function(){
  if(window.__mascotUnify100) return;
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
    if(/\uD83D\uDC31|cat/i.test(id)) return 'cat';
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
    return id;
  }
  function of(id){
    id=norm(id);
    for(var i=0;i<MASCOTS.length;i++) if(MASCOTS[i].id===id) return MASCOTS[i];
    return MASCOTS[0];
  }

  function css(){
    if(document.getElementById('mu100-css')) return;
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
      '.mu-stage{position:relative;display:inline-flex;align-items:center;justify-content:center;min-width:92px;min-height:92px;z-index:6}',
      '.mu-face{font-size:58px;line-height:1;user-select:none;animation:mu-bob-soft 2.8s ease-in-out infinite, mu-glow 4s ease-in-out infinite}',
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
  }

  function pickerHtml(){
    var cur=getId();
    var h='<div class="mu-title">\uD83D\uDC3E \u062F\u0648\u0633\u062A \u0645\u0646</div><div class="mu-grid sh-mascot-grid-v59 sh-mascot-grid">';
    MASCOTS.forEach(function(m){
      h+='<button type="button" class="mu-pick sh-pick-mascot'+(cur===m.id?' on':'')+'" data-mascot="'+m.id+'" data-act="mu-mascot">'+
        '<span class="mu-ico">'+m.emoji+'</span>'+m.name+'</button>';
    });
    return h+'</div>';
  }

  function paint(){
    if(!isChild()) return;
    css();
    try{ document.body.classList.add('mu-child'); }catch(e){}
    var m=of(getId());
    var hosts=document.querySelectorAll('.fun-hero .mascot, .hero .mascot, #shMascotBtn, .sh-mascot');
    if(!hosts.length){
      var hero=document.querySelector('.fun-hero, .hero');
      if(hero){
        var box=document.createElement('div');
        box.className='mascot sh-mascot';
        box.style.cssText='position:absolute;top:12px;left:12px;z-index:6';
        try{ hero.style.position=hero.style.position||'relative'; }catch(e){}
        hero.appendChild(box);
        hosts=[box];
      }
    }
    hosts.forEach(function(host){
      try{
        host.querySelectorAll('.kw-blob,.kw-acc,.wm-emoji-face,.wm-mascot-stage').forEach(function(n){ n.remove(); });
        var stage=host.querySelector(':scope > .mu-stage');
        if(!stage){
          stage=document.createElement('div');
          stage.className='mu-stage';
          host.innerHTML='';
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
        face.textContent=m.emoji;
        face.title=m.name;
      }catch(e){}
    });
  }

  function fillPanels(){
    if(!isChild()) return;
    var html=pickerHtml();
    var mp=document.getElementById('shMascotPanel');
    if(mp){ mp.innerHTML=html; mp.dataset.mu100='1'; }
    document.querySelectorAll('.sh-mascot-grid-v59, .sh-mascot-grid').forEach(function(g){
      if(!g.querySelector('[data-act="mu-mascot"]')) g.outerHTML=html;
    });
    try{
      window.__sarinaKawaii={
        catalog:MASCOTS,
        getId:getId,
        setId:function(id){ setId(id); paint(); fillPanels(); },
        normalize:norm,
        pickerHtml:pickerHtml,
        paintAll:paint,
        html:function(){ return '<span class="mu-face">'+of(getId()).emoji+'</span>'; }
      };
    }catch(e){}
  }

  function pop(){
    document.querySelectorAll('.mu-stage').forEach(function(st){
      st.classList.remove('mu-pop');
      void st.offsetWidth;
      st.classList.add('mu-pop');
      setTimeout(function(){ try{ st.classList.remove('mu-pop'); }catch(e){} }, 600);
    });
  }

  document.addEventListener('click', function(e){
    if(!isChild()) return;
    var t=e.target && e.target.closest && e.target.closest('[data-act="mu-mascot"], .sh-pick-mascot[data-mascot], [data-mascot]');
    if(!t) return;
    var act=t.getAttribute('data-act');
    var mid=t.getAttribute('data-mascot')||t.getAttribute('data-m');
    if(!mid) return;
    if(act!=='mu-mascot' && !t.classList.contains('sh-pick-mascot') && !t.closest('#shMascotPanel,.mu-grid,.sh-mascot-grid')) return;
    e.preventDefault();
    e.stopPropagation();
    setId(mid);
    paint();
    fillPanels();
    pop();
    try{ if(typeof showToast==='function') showToast('\u062F\u0648\u0633\u062A \u0645\u0646: '+of(mid).name); }catch(err){}
  }, true);

  function boot(){
    if(!isChild()) return;
    css();
    paint();
    fillPanels();
  }

  function hook(){
    if(typeof render!=='function') return false;
    if(render.__mu100) return true;
    var _r=render;
    render=function(){
      var out=_r.apply(this,arguments);
      setTimeout(boot, 60);
      setTimeout(boot, 200);
      return out;
    };
    render.__mu100=true;
    return true;
  }

  var n=0;(function w(){ n++; hook(); if(n<50) setTimeout(w,100); })();
  setTimeout(boot, 300);
  setTimeout(boot, 900);
  setInterval(function(){
    if(!isChild() || document.visibilityState==='hidden') return;
    paint();
    var mp=document.getElementById('shMascotPanel');
    if(mp && mp.offsetParent!==null && !mp.querySelector('[data-act="mu-mascot"]')) fillPanels();
  }, 1500);

  try{ window.__wmCelebrate=function(){ pop(); }; }catch(e){}
  console.log('mascot-unify-v100 active');
})();
