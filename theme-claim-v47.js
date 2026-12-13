/* theme-claim-v47: theme/mascot + claim balloons + canvas confetti + pop sound */
(function(){
  var MASCOTS=['🦄','🐱','🐰','🐻','🦊','🐼','🐯','🦋','🐶','🐸','🐙','🦩','🐞','🐢','🐳','🐥','🐨','🦁','🐷','🐵','🌸','⭐','🌈','💖'];
  var THEMES=[
    ['unicorn','🦄','یونیکورن'],['princess','👑','پرنسس'],['candy','🍬','آبنبات'],
    ['ocean','🌊','اقیانوس'],['mint','🌿','نعنا'],['rainbow','🌈','رنگین‌کمان'],
    ['sunset','🌅','غروب'],['lavender','💜','اسطوخودوس'],['forest','🌲','جنگل'],
    ['sky','☁️','آسمان'],['peach','🍑','هلویی'],['berry','🍓','توت']
  ];
  var LS_MASCOT='sarina-mascot-v1';

  function isChild(){
    try{
      if(typeof deviceRole!=='undefined' && deviceRole==='child') return true;
      if(typeof isParent!=='undefined' && isParent) return false;
      return (localStorage.getItem('daftar-device-role-v2')||'')==='child';
    }catch(e){ return false; }
  }

  function applyThemeSafe(name){
    try{
      if(typeof S!=='undefined') S.theme=name;
      document.documentElement.setAttribute('data-theme', name);
      if(document.body) document.body.setAttribute('data-theme', name);
      if(typeof applyTheme==='function') applyTheme();
      try{ if(typeof saveProfile==='function') saveProfile(); }catch(e){}
      try{ if(typeof lsSave==='function') lsSave(); }catch(e){}
    }catch(e){}
  }

  function getMascot(){
    try{
      var m=localStorage.getItem(LS_MASCOT);
      if(m && MASCOTS.indexOf(m)>=0) return m;
    }catch(e){}
    return '🦄';
  }
  function setMascot(m){
    try{ localStorage.setItem(LS_MASCOT, m); }catch(e){}
    try{
      var el=document.getElementById('shMascotBtn');
      if(el) el.textContent=m;
      var openBtn=document.getElementById('shMascotOpen');
      if(openBtn){ var ic=openBtn.querySelector('.ic'); if(ic) ic.textContent=m; }
      document.querySelectorAll('.mascot, .fun-hero .mascot, .hero .mascot').forEach(function(n){ n.textContent=m; });
      document.querySelectorAll('.sh-pick-mascot').forEach(function(b){
        b.classList.toggle('on', b.getAttribute('data-mascot')===m);
      });
    }catch(e){}
  }

  function injectCelebCss(){
    if(document.getElementById('claim-celeb-v47-css')){
      var old=document.getElementById('claim-celeb-v47-css');
      if(old&&old.parentNode) old.parentNode.removeChild(old);
    }
    var st=document.createElement('style');
    st.id='claim-celeb-v47-css';
    st.textContent=[
      '@keyframes v47-float{0%{transform:translate3d(0,0,0) scale(.7);opacity:0}10%{opacity:1}100%{transform:translate3d(0,-48vh,0) scale(1);opacity:1}}',
      '@keyframes v47-pop{0%{transform:scale(1);opacity:1}100%{transform:scale(1.6);opacity:0}}',
      '@keyframes v47-title{0%{transform:translate(-50%,-50%) scale(.45);opacity:0}12%{transform:translate(-50%,-50%) scale(1.1);opacity:1}85%{transform:translate(-50%,-50%) scale(1);opacity:1}100%{transform:translate(-50%,-50%) scale(.95);opacity:0}}',
      '#v47-celeb{position:fixed;inset:0;z-index:99999;pointer-events:none;overflow:hidden;contain:strict}',
      '#v47-celeb canvas{position:absolute;inset:0;width:100%;height:100%;display:block}',
      '#v47-celeb .bal{position:absolute;bottom:4%;font-size:44px;will-change:transform,opacity;animation:v47-float 2.2s cubic-bezier(.22,.75,.3,1) forwards}',
      '#v47-celeb .bal.pop{animation:v47-pop .28s ease-out forwards}',
      '#v47-celeb .title{position:absolute;left:50%;top:40%;transform:translate(-50%,-50%);background:linear-gradient(135deg,#A78BFA,#F472B6);color:#fff;font-weight:800;font-size:22px;padding:16px 22px;border-radius:22px;box-shadow:0 12px 40px rgba(155,109,255,.45);text-align:center;max-width:86%;animation:v47-title 5s ease forwards;font-family:Vazirmatn,Tahoma,sans-serif;will-change:transform,opacity}'
    ].join('');
    document.head.appendChild(st);
  }

  var _audioCtx=null;
  function getAudioCtx(){
    try{
      if(!_audioCtx) _audioCtx=new (window.AudioContext||window.webkitAudioContext)();
      if(_audioCtx.state==='suspended') _audioCtx.resume();
      return _audioCtx;
    }catch(e){ return null; }
  }
  function playPopSound(delay){
    delay=delay||0;
    setTimeout(function(){
      try{
        var ctx=getAudioCtx();
        if(!ctx) return;
        var t0=ctx.currentTime;
        for(var i=0;i<4;i++){
          (function(i){
            var t=t0+i*0.06;
            var osc=ctx.createOscillator();
            var g=ctx.createGain();
            var f=ctx.createBiquadFilter();
            osc.type='sine';
            osc.frequency.setValueAtTime(180+Math.random()*90, t);
            osc.frequency.exponentialRampToValueAtTime(40, t+0.12);
            f.type='lowpass';
            f.frequency.setValueAtTime(1200, t);
            g.gain.setValueAtTime(0.0001, t);
            g.gain.exponentialRampToValueAtTime(0.35, t+0.01);
            g.gain.exponentialRampToValueAtTime(0.0001, t+0.14);
            osc.connect(f); f.connect(g); g.connect(ctx.destination);
            osc.start(t);
            osc.stop(t+0.16);
            var n=ctx.createBufferSource();
            var buf=ctx.createBuffer(1, Math.floor(ctx.sampleRate*0.08), ctx.sampleRate);
            var data=buf.getChannelData(0);
            for(var j=0;j<data.length;j++) data[j]=(Math.random()*2-1)*Math.pow(1-j/data.length,2);
            var ng=ctx.createGain();
            ng.gain.setValueAtTime(0.12, t);
            ng.gain.exponentialRampToValueAtTime(0.0001, t+0.08);
            n.buffer=buf;
            n.connect(ng); ng.connect(ctx.destination);
            n.start(t);
          })(i);
        }
      }catch(e){}
    }, delay);
  }

  function runCanvasConfetti(root, bursts){
    var canvas=document.createElement('canvas');
    canvas.width=Math.min(window.innerWidth, 480) * (window.devicePixelRatio>1.5?1.5:1);
    canvas.height=Math.min(window.innerHeight, 900) * (window.devicePixelRatio>1.5?1.5:1);
    root.appendChild(canvas);
    var ctx=canvas.getContext('2d',{alpha:true});
    if(!ctx) return function(){};
    var W=canvas.width, H=canvas.height;
    var sx=W/window.innerWidth, sy=H/window.innerHeight;
    var colors=['#F472B6','#A78BFA','#FBBF24','#34D399','#60A5FA','#FB7185','#C084FC','#FDE68A'];
    var parts=[];
    var maxParts=90;

    function spawn(x,y,n){
      n=Math.min(n, maxParts-parts.length);
      for(var i=0;i<n;i++){
        var ang=Math.random()*Math.PI*2;
        var sp=2.5+Math.random()*5.5;
        parts.push({
          x:x*sx, y:y*sy,
          vx:Math.cos(ang)*sp,
          vy:Math.sin(ang)*sp-2.5,
          g:0.12+Math.random()*0.08,
          w:4+Math.random()*5,
          h:6+Math.random()*8,
          rot:Math.random()*Math.PI,
          vr:(Math.random()-0.5)*0.25,
          life:1,
          decay:0.012+Math.random()*0.01,
          color:colors[(Math.random()*colors.length)|0]
        });
      }
    }

    (bursts||[]).forEach(function(b){ spawn(b.x, b.y, b.n||14); });
    spawn(window.innerWidth/2, window.innerHeight*0.42, 28);

    var raf=0, running=true;
    function frame(){
      if(!running) return;
      ctx.clearRect(0,0,W,H);
      for(var i=parts.length-1;i>=0;i--){
        var p=parts[i];
        p.vy+=p.g;
        p.x+=p.vx;
        p.y+=p.vy;
        p.rot+=p.vr;
        p.life-=p.decay;
        if(p.life<=0 || p.y>H+20){ parts.splice(i,1); continue; }
        ctx.save();
        ctx.translate(p.x,p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha=Math.max(0,p.life);
        ctx.fillStyle=p.color;
        ctx.fillRect(-p.w/2,-p.h/2,p.w,p.h);
        ctx.restore();
      }
      if(parts.length){ raf=requestAnimationFrame(frame); }
      else running=false;
    }
    raf=requestAnimationFrame(frame);
    return function stop(){
      running=false;
      if(raf) cancelAnimationFrame(raf);
    };
  }

  function rewardParty(name){
    injectCelebCss();
    try{ getAudioCtx(); }catch(e){}
    var old=document.getElementById('v47-celeb');
    if(old&&old.parentNode) old.parentNode.removeChild(old);
    var root=document.createElement('div');
    root.id='v47-celeb';
    var balloons=[];
    for(var i=0;i<6;i++){
      var b=document.createElement('div');
      b.className='bal';
      b.textContent=['🎈','💜','🎁','⭐','🎈','🌈'][i];
      b.style.left=(10+i*14+Math.random()*4)+'%';
      b.style.animationDelay=(i*0.08)+'s';
      root.appendChild(b);
      balloons.push(b);
    }
    var title=document.createElement('div');
    title.className='title';
    title.innerHTML='🎁 جایزه گرفتی!<br><span style="font-size:26px">'+String(name||'جایزه').replace(/</g,'&lt;')+'</span>';
    root.appendChild(title);
    document.body.appendChild(root);

    var stopConf=null;
    setTimeout(function(){
      var bursts=[];
      balloons.forEach(function(b){
        b.classList.add('pop');
        var r=b.getBoundingClientRect();
        bursts.push({x:r.left+r.width/2, y:r.top+r.height/2, n:12});
      });
      playPopSound(0);
      stopConf=runCanvasConfetti(root, bursts);
    }, 2200);

    setTimeout(function(){
      try{ if(stopConf) stopConf(); }catch(e){}
      if(root.parentNode) root.parentNode.removeChild(root);
    }, 5200);
  }

  function togglePanel(id, hideId){
    var p=document.getElementById(id);
    var o=hideId?document.getElementById(hideId):null;
    if(o) o.style.display='none';
    if(!p) return;
    p.style.display=p.style.display==='none'||!p.style.display?'block':'none';
  }

  function enrichPanels(){
    var tp=document.getElementById('shThemePanel');
    if(tp && !tp.getAttribute('data-v47')){
      var cur=(typeof S!=='undefined' && S.theme)||'unicorn';
      var html='<p class="muted" style="margin:0 0 8px;font-weight:700">تم دلخواهت را انتخاب کن</p>';
      html+='<div class="sh-mascot-grid" style="grid-template-columns:repeat(4,1fr)">';
      THEMES.forEach(function(th){
        html+='<button type="button" class="sh-theme-btn '+(cur===th[0]?'on':'')+'" data-act="theme" data-t="'+th[0]+'" title="'+th[2]+'">'+th[1]+'<span style="display:block;font-size:9px;font-weight:700;margin-top:2px">'+th[2]+'</span></button>';
      });
      html+='</div>';
      tp.innerHTML=html;
      tp.setAttribute('data-v47','1');
    }
    var mp=document.getElementById('shMascotPanel');
    if(mp && !mp.getAttribute('data-v47')){
      var m=getMascot();
      var h='<p class="muted" style="margin:0 0 8px;font-weight:700">ماسکوت امروز</p><div class="sh-mascot-grid">';
      MASCOTS.forEach(function(x){
        h+='<button type="button" class="sh-pick-mascot '+(x===m?'on':'')+'" data-mascot="'+x+'">'+x+'</button>';
      });
      h+='</div>';
      mp.innerHTML=h;
      mp.setAttribute('data-v47','1');
    }
  }

  var obs=new MutationObserver(function(){ try{ enrichPanels(); }catch(e){} });
  try{ obs.observe(document.documentElement,{childList:true,subtree:true}); }catch(e){}

  window.addEventListener('click', function(e){
    var t=e.target;
    if(!t) return;
    if(window.__sarinaThemeEngineV515 && window.__sarinaThemeEngineV515.childMode() && t.closest && t.closest('[data-act="theme"],.sh-theme-btn')) return;

    if(t.id==='shThemeOpen' || (t.closest && t.closest('#shThemeOpen'))){
      e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
      enrichPanels();
      togglePanel('shThemePanel','shMascotPanel');
      return;
    }
    if(t.id==='shMascotOpen' || t.id==='shMascotBtn' || (t.closest && (t.closest('#shMascotOpen')||t.closest('#shMascotBtn')))){
      e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
      enrichPanels();
      togglePanel('shMascotPanel','shThemePanel');
      return;
    }

    var th=t.closest ? t.closest('[data-act="theme"],.sh-theme-btn') : null;
    if(th && (th.getAttribute('data-t')||th.dataset.t)){
      e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
      var name=th.getAttribute('data-t')||th.dataset.t;
      applyThemeSafe(name);
      try{ showToast('تم عوض شد '+name); }catch(err){}
      document.querySelectorAll('.sh-theme-btn,[data-act="theme"]').forEach(function(b){
        var tt=b.getAttribute('data-t');
        if(tt) b.classList.toggle('on', tt===name);
      });
      var p=document.getElementById('shThemePanel');
      if(p) p.style.display='none';
      try{ if(typeof render==='function') setTimeout(function(){ render(); }, 80); }catch(err){}
      return;
    }

    var mb=t.closest ? t.closest('.sh-pick-mascot') : null;
    if(mb && mb.getAttribute('data-mascot')){
      e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
      var msc=mb.getAttribute('data-mascot');
      setMascot(msc);
      try{ showToast('ماسکوت: '+msc); }catch(err){}
      var p2=document.getElementById('shMascotPanel');
      if(p2) p2.style.display='none';
      try{ if(typeof render==='function') setTimeout(function(){ render(); setMascot(msc); }, 60); }catch(err){}
      return;
    }

    var claim=t.closest ? t.closest('[data-act="claim"]') : null;
    if(claim && typeof S!=='undefined'){
      e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
      var id=claim.getAttribute('data-id')||(claim.dataset&&claim.dataset.id);
      var rew=(S.rewards||[]).find(function(r){return r.id===id});
      if(!rew){ try{showToast('جایزه پیدا نشد');}catch(err){} return; }
      var avail=typeof availablePoints==='function'?availablePoints():0;
      if(avail<rew.c){ try{showToast('ستاره کافی نیست');}catch(err){} return; }
      S.claims=S.claims||[];
      S.claims.push({id:uid(),rewardId:rew.id,t:rew.t,c:rew.c,k:typeof todayKey==='function'?todayKey():''});
      try{ if(typeof saveProfile==='function') saveProfile(); }catch(err){}
      try{ if(typeof lsSave==='function') lsSave(); }catch(err){}
      rewardParty(rew.t);
      try{ showToast('پاداش دریافت شد! 🎁'); }catch(err){}
      setTimeout(function(){ try{ if(typeof render==='function') render(); }catch(err){} }, 5200);
      return;
    }
  }, true);

  try{
    var st=document.createElement('style');
    st.textContent='.sh-theme-btn{font-size:22px;padding:10px 4px;border-radius:14px;border:2px solid #E9D5FF;background:#fff}.sh-theme-btn.on{border-color:#A78BFA;background:#F3E8FF}';
    document.head.appendChild(st);
  }catch(e){}

  setTimeout(enrichPanels, 500);
  setTimeout(enrichPanels, 1500);

  function syncHeaderMascot(){
    try{
      if(!isChild()) return;
      var m=getMascot();
      document.querySelectorAll('.mascot, .fun-hero .mascot, .hero .mascot').forEach(function(n){ n.textContent=m; });
      var el=document.getElementById('shMascotBtn');
      if(el) el.textContent=m;
      var openBtn=document.getElementById('shMascotOpen');
      if(openBtn){ var ic=openBtn.querySelector('.ic'); if(ic) ic.textContent=m; }
    }catch(e){}
  }
  if(typeof render==='function' && !render.__mascotSync){
    var _r=render;
    render=function(){
      var out=_r.apply(this,arguments);
      setTimeout(syncHeaderMascot, 30);
      setTimeout(syncHeaderMascot, 200);
      return out;
    };
    render.__mascotSync=true;
  }
  setTimeout(syncHeaderMascot, 400);

  function unlockAudio(){ try{ getAudioCtx(); }catch(e){} document.removeEventListener('touchstart', unlockAudio, true); document.removeEventListener('click', unlockAudio, true); }
  document.addEventListener('touchstart', unlockAudio, true);
  document.addEventListener('click', unlockAudio, true);

  console.log('theme-claim-v47 active (pop sound)');
})();
