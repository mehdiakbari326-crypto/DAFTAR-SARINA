/* mascot-unify-v100.3-compact emergency restore */
(function(){
  window.__mascotUnify100=true;
  var KEY='sarina-mascot-v1';
  var MASCOTS=[
    {id:'uni',name:'\u06cc\u0648\u0646\u06cc\u06a9\u0648\u0631\u0646',emoji:'\ud83e\udd84',motion:'soft'},
    {id:'cat',name:'\u06af\u0631\u0628\u0647',emoji:'\ud83d\udc31',motion:'quick'},
    {id:'fox',name:'\u0631\u0648\u0628\u0627\u0647',emoji:'\ud83e\udd8a',motion:'spritely'},
    {id:'peng',name:'\u067e\u0646\u06af\u0648\u0626\u0646',emoji:'\ud83d\udc27',motion:'slow'},
    {id:'drag',name:'\u0627\u0698\u062f\u0647\u0627\u06cc \u0645\u0647\u0631\u0628\u0627\u0646',emoji:'\ud83d\udc09',motion:'heavy'},
    {id:'bun',name:'\u062e\u0631\u06af\u0648\u0634',emoji:'\ud83d\udc30',motion:'bouncy'}
  ];
  var LEGACY={pink:'bun',cream:'bun',lavender:'bun',peach:'cat',aqua:'cat',coral:'fox',grape:'peng',mint:'drag',lemon:'drag',lilac:'uni',rose:'uni',unicorn:'uni',bunny:'bun',dragon:'drag',penguin:'peng'};
  var _q=false,_last='',_lastAt=0;
  function role(){try{return (typeof deviceRole!=='undefined'&&deviceRole)||localStorage.getItem('daftar-device-role-v2')||'';}catch(e){return '';}}
  function isChild(){return role()==='child';}
  function norm(id){
    id=String(id||'').trim(); if(!id) return 'uni';
    for(var i=0;i<MASCOTS.length;i++) if(MASCOTS[i].id===id) return id;
    if(/^(unicorn|princess|ocean|candy|rainbow|sky|sunset|lavender|mint|forest|peach|berry)$/i.test(id)) return 'uni';
    if(LEGACY[id]) return LEGACY[id];
    for(var j=0;j<MASCOTS.length;j++) if(MASCOTS[j].emoji===id) return MASCOTS[j].id;
    return 'uni';
  }
  function getId(){try{var r=localStorage.getItem(KEY)||'uni';var id=norm(r);if(id!==r)try{localStorage.setItem(KEY,id);}catch(e){}return id;}catch(e){return 'uni';}}
  function setId(id){id=norm(id);try{localStorage.setItem(KEY,id);}catch(e){}_last='';return id;}
  function of(id){id=norm(id);for(var i=0;i<MASCOTS.length;i++) if(MASCOTS[i].id===id) return MASCOTS[i];return MASCOTS[0];}
  function ensureCss(){
    if(document.getElementById('mu100-css')) return;
    var s=document.createElement('style');s.id='mu100-css';
    s.textContent='#muHeroMascot,body.mu-child .fun-hero #shMascotBtn,body.mu-child .hero #shMascotBtn,body.mu-child .fun-hero .sh-mascot,body.mu-child .hero .sh-mascot{position:absolute!important;top:10px!important;left:10px!important;z-index:40!important;opacity:1!important;visibility:visible!important;display:inline-flex!important;min-width:88px!important;min-height:88px!important}.mu-stage{display:inline-flex;align-items:center;justify-content:center;min-width:88px;min-height:88px;z-index:41}.mu-face{font-size:58px;line-height:1}.mu-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:8px 0}.mu-pick{border:2px solid #E9D5FF;background:#fff;border-radius:18px;padding:12px 6px;font-weight:800;font-size:12px;min-height:88px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px}.mu-pick.on{border-color:#A78BFA;background:#F3E8FF}body.mu-child .fun-hero,body.mu-child .hero{overflow:visible!important}body.mu-child .kw-blob,body.mu-child .kw-acc{display:none!important}';
    document.head.appendChild(s);
  }
  function pickerHtml(){
    var cur=getId(),h='<div class="mu-title" style="font-weight:800;margin:8px 0">\ud83d\udc3e \u062f\u0648\u0633\u062a \u0645\u0646</div><div class="mu-grid sh-mascot-grid">';
    for(var i=0;i<MASCOTS.length;i++){var m=MASCOTS[i];h+='<button type="button" class="mu-pick sh-pick-mascot'+(cur===m.id?' on':'')+'" data-mascot="'+m.id+'" data-act="mu-mascot"><span style="font-size:28px">'+m.emoji+'</span>'+m.name+'</button>';}
    return h+'</div>';
  }
  function ownApi(){
    window.__sarinaKawaii={__mu:1,catalog:MASCOTS,getId:getId,setId:function(id){setId(id);schedulePaint(true);fillPanels();},normalize:norm,pickerHtml:pickerHtml,paintAll:function(){schedulePaint(false);},html:function(){return '<span class="mu-face">'+of(getId()).emoji+'</span>';}};
  }
  function ensureAnchor(){
    var hero=document.querySelector('.fun-hero, .hero'); if(!hero) return null;
    try{if(getComputedStyle(hero).position==='static') hero.style.position='relative';}catch(e){}
    var a=document.getElementById('muHeroMascot');
    if(!a){var btn=document.getElementById('shMascotBtn'); if(btn){btn.classList.add('sh-mascot');return btn;}
      a=document.createElement('div');a.id='muHeroMascot';a.className='mascot sh-mascot';hero.appendChild(a);}
    else if(!hero.contains(a)) hero.appendChild(a);
    return a;
  }
  function paintHost(host,m){
    if(!host) return;
    try{host.querySelectorAll('.kw-blob,.kw-acc').forEach(function(n){n.remove();});}catch(e){}
    var stage=host.querySelector('.mu-stage');
    if(!stage){
      stage=document.createElement('div');stage.className='mu-stage';
      try{while(host.firstChild) host.removeChild(host.firstChild);}catch(e){}
      host.appendChild(stage);
    }
    stage.dataset.mascot=m.id;stage.dataset.motion=m.motion;
    var face=stage.querySelector('.mu-face');
    if(!face){face=document.createElement('div');face.className='mu-face';stage.appendChild(face);}
    if(face.textContent!==m.emoji) face.textContent=m.emoji;
    face.title=m.name;
  }
  function paint(force){
    if(!isChild()||document.visibilityState==='hidden') return;
    ensureCss(); try{document.body.classList.add('mu-child');}catch(e){} ownApi();
    var id=getId(),m=of(id),now=Date.now();
    if(!force && id===_last && (now-_lastAt)<300){
      var f=document.querySelector('#muHeroMascot .mu-face, #shMascotBtn .mu-face, .mu-stage .mu-face');
      if(f && f.textContent===m.emoji) return;
    }
    var hosts=[],a=ensureAnchor(); if(a) hosts.push(a);
    document.querySelectorAll('.fun-hero .mascot,.hero .mascot,.fun-hero .sh-mascot,.hero .sh-mascot').forEach(function(h){if(hosts.indexOf(h)<0) hosts.push(h);});
    for(var i=0;i<hosts.length;i++) paintHost(hosts[i],m);
    _last=id;_lastAt=now;
  }
  function schedulePaint(force){
    if(_q){if(force)_q='force';return;}
    _q=force?'force':true;
    requestAnimationFrame(function(){var f=_q==='force';_q=false;paint(f);});
  }
  function isUnified(root){return !!(root&&root.querySelector&&root.querySelector('[data-act="mu-mascot"]'));}
  function fillPanels(){
    if(!isChild()) return; ownApi(); var html=pickerHtml(),id=getId();
    var mp=document.getElementById('shMascotPanel');
    if(mp && (!isUnified(mp)||mp.dataset.muSig!==id)){mp.innerHTML=html;mp.dataset.muSig=id;}
  }
  function boot(force){if(!isChild())return;ensureCss();schedulePaint(!!force);fillPanels();}
  document.addEventListener('click',function(e){
    if(!isChild()) return;
    var t=e.target&&e.target.closest&&e.target.closest('[data-act],button');
    if(t&&(t.getAttribute('data-act')==='theme'||(t.classList&&t.classList.contains('sh-theme-btn')))){setTimeout(function(){schedulePaint(true);},80);}
    if(t&&(t.id==='shMascotOpen'||t.id==='shMascotBtn'||t.getAttribute('data-special')==='mascot')){setTimeout(function(){fillPanels();schedulePaint(true);},30);}
    var pick=e.target&&e.target.closest&&e.target.closest('[data-act="mu-mascot"],.sh-pick-mascot[data-mascot]');
    if(!pick) return;
    var mid=pick.getAttribute('data-mascot'); if(!mid) return;
    if(/^(unicorn|princess|ocean|candy|rainbow|sky|sunset|lavender|mint|forest|peach|berry)$/i.test(mid)) return;
    e.preventDefault();e.stopPropagation();setId(mid);schedulePaint(true);fillPanels();
    try{if(typeof showToast==='function') showToast('\u062f\u0648\u0633\u062a \u0645\u0646: '+of(mid).name);}catch(err){}
  },true);
  if(typeof render==='function' && !render.__mu100){
    var _r=render; render=function(){var o=_r.apply(this,arguments);clearTimeout(window.__mu100BootTimer);window.__mu100BootTimer=setTimeout(function(){boot(false);},100);return o;}; render.__mu100=true;
  }
  var _obsT=0;
  if(typeof MutationObserver==='function'){
    try{
      new MutationObserver(function(){
        if(!isChild()) return; clearTimeout(_obsT);
        _obsT=setTimeout(function(){
          var mp=document.getElementById('shMascotPanel');
          if(mp&&!isUnified(mp)) fillPanels();
          if(!document.querySelector('#muHeroMascot .mu-face, #shMascotBtn .mu-face')) schedulePaint(true);
        },90);
      }).observe(document.documentElement,{childList:true,subtree:true});
    }catch(e){}
  }
  setTimeout(function(){boot(true);},300);
  setTimeout(function(){boot(true);},1000);
  setInterval(function(){
    if(!isChild()||document.visibilityState==='hidden') return; ownApi();
    var face=document.querySelector('#muHeroMascot .mu-face, #shMascotBtn .mu-face');
    if(!face||face.textContent!==of(getId()).emoji) schedulePaint(true);
  },3000);
  window.__muPaint=function(f){
    var force=!!f; schedulePaint(force);
    if(force){try{var mp=document.getElementById('shMascotPanel');if(mp&&mp.offsetParent!==null&&!isUnified(mp)) fillPanels();}catch(e){}}
  };
  console.log('mascot-unify-v100.3-compact');
})();
