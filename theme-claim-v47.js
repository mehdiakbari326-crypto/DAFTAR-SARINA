/* theme-claim-v47: claim balloons + confetti (mascot/legacy theme UI disabled 5.14.52) */
(function(){
  var MASCOTS=['\ud83e\udd84','\ud83d\udc31','\ud83d\udc30','\ud83d\udc3b','\ud83e\udd8a','\ud83d\udc3c','\ud83d\udc2f','\ud83e\udd8b','\ud83d\udc36','\ud83d\udc38','\ud83d\udc19','\ud83e\udda9','\ud83d\udc1e','\ud83d\udc22','\ud83d\udc33','\ud83d\udc25','\ud83d\udc28','\ud83e\udd81','\ud83d\udc37','\ud83d\udc35','\ud83c\udf38','\u2b50','\ud83c\udf08','\ud83d\udc96'];
  var LS_MASCOT='sarina-mascot-v1';

  function isChild(){
    try{
      if(typeof deviceRole!=='undefined' && deviceRole==='child') return true;
      if(typeof isParent!=='undefined' && isParent) return false;
      return (localStorage.getItem('daftar-device-role-v2')||'')==='child';
    }catch(e){ return false; }
  }

  function getMascot(){
    try{
      var m=localStorage.getItem(LS_MASCOT);
      if(m && MASCOTS.indexOf(m)>=0) return m;
    }catch(e){}
    return '\ud83e\udd84';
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
          })(i);
        }
      }catch(e){}
    }, delay);
  }

  function runCanvasConfetti(root, bursts){
    var canvas=document.createElement('canvas');
    canvas.width=Math.min(window.innerWidth, 480);
    canvas.height=Math.min(window.innerHeight, 900);
    root.appendChild(canvas);
    var ctx=canvas.getContext('2d',{alpha:true});
    if(!ctx) return function(){};
    var W=canvas.width, H=canvas.height;
    var colors=['#F472B6','#A78BFA','#FBBF24','#34D399','#60A5FA','#FB7185'];
    var parts=[];
    function spawn(x,y,n){
      for(var i=0;i<n;i++){
        var ang=Math.random()*Math.PI*2;
        var sp=2.5+Math.random()*5.5;
        parts.push({x:x,y:y,vx:Math.cos(ang)*sp,vy:Math.sin(ang)*sp-2.5,g:0.14,w:4+Math.random()*5,h:6+Math.random()*8,rot:0,vr:(Math.random()-0.5)*0.25,life:1,decay:0.015,color:colors[(Math.random()*colors.length)|0]});
      }
    }
    (bursts||[]).forEach(function(b){ spawn(b.x,b.y,b.n||12); });
    spawn(window.innerWidth/2, window.innerHeight*0.42, 24);
    var raf=0, running=true;
    function frame(){
      if(!running) return;
      ctx.clearRect(0,0,W,H);
      for(var i=parts.length-1;i>=0;i--){
        var p=parts[i];
        p.vy+=p.g; p.x+=p.vx; p.y+=p.vy; p.rot+=p.vr; p.life-=p.decay;
        if(p.life<=0||p.y>H+20){ parts.splice(i,1); continue; }
        ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.rot); ctx.globalAlpha=Math.max(0,p.life); ctx.fillStyle=p.color; ctx.fillRect(-p.w/2,-p.h/2,p.w,p.h); ctx.restore();
      }
      if(parts.length) raf=requestAnimationFrame(frame); else running=false;
    }
    raf=requestAnimationFrame(frame);
    return function(){ running=false; if(raf) cancelAnimationFrame(raf); };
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
      b.textContent=['\ud83c\udf88','\ud83d\udc9c','\ud83c\udf81','\u2b50','\ud83c\udf88','\ud83c\udf08'][i];
      b.style.left=(10+i*14)+'%';
      b.style.animationDelay=(i*0.08)+'s';
      root.appendChild(b);
      balloons.push(b);
    }
    var title=document.createElement('div');
    title.className='title';
    title.innerHTML='\ud83c\udf81 \u062c\u0627\u06cc\u0632\u0647 \u06af\u0631\u0641\u062a\u06cc!<br><span style="font-size:26px">'+String(name||'').replace(/</g,'&lt;')+'</span>';
    root.appendChild(title);
    document.body.appendChild(root);
    var stopConf=null;
    setTimeout(function(){
      var bursts=[];
      balloons.forEach(function(b){
        b.classList.add('pop');
        var r=b.getBoundingClientRect();
        bursts.push({x:r.left+r.width/2,y:r.top+r.height/2,n:12});
      });
      playPopSound(0);
      stopConf=runCanvasConfetti(root, bursts);
    }, 2200);
    setTimeout(function(){
      try{ if(stopConf) stopConf(); }catch(e){}
      if(root.parentNode) root.parentNode.removeChild(root);
    }, 5200);
  }

  function enrichPanels(){
    // 5.14.52: do not inject legacy 12-theme grid or mascot grid
    try{
      var mp=document.getElementById('shMascotPanel');
      if(mp){ mp.style.display='none'; mp.innerHTML=''; }
    }catch(e){}
  }

  window.addEventListener('click', function(e){
    var t=e.target;
    if(!t) return;

    if(t.id==='shThemeOpen' || (t.closest && t.closest('#shThemeOpen'))){
      // Theme open owned by theme-manager — claim must not open old panel
      return;
    }
    if(t.id==='shMascotOpen' || t.id==='shMascotBtn' || (t.closest && (t.closest('#shMascotOpen')||t.closest('#shMascotBtn')))){
      // Mascot UI disabled 5.14.52 — do not open panel
      e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
      try{ var p=document.getElementById('shMascotPanel'); if(p){ p.style.display='none'; p.innerHTML=''; } }catch(err){}
      return;
    }

    var claim=t.closest ? t.closest('[data-act="claim"]') : null;
    if(claim && typeof S!=='undefined'){
      e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
      var id=claim.getAttribute('data-id')||(claim.dataset&&claim.dataset.id);
      var rew=(S.rewards||[]).find(function(r){return r.id===id});
      if(!rew){ try{showToast('\u062c\u0627\u06cc\u0632\u0647 \u067e\u06cc\u062f\u0627 \u0646\u0634\u062f');}catch(err){} return; }
      var avail=typeof availablePoints==='function'?availablePoints():0;
      if(avail<rew.c){ try{showToast('\u0633\u062a\u0627\u0631\u0647 \u06a9\u0627\u0641\u06cc \u0646\u06cc\u0633\u062a');}catch(err){} return; }
      S.claims=S.claims||[];
      S.claims.push({id:typeof uid==='function'?uid():String(Date.now()),rewardId:rew.id,t:rew.t,c:rew.c,k:typeof todayKey==='function'?todayKey():''});
      try{ if(typeof saveProfile==='function') saveProfile(); }catch(err){}
      try{ if(typeof lsSave==='function') lsSave(); }catch(err){}
      rewardParty(rew.t);
      try{ showToast('\u067e\u0627\u062f\u0627\u0634 \u062f\u0631\u06cc\u0627\u0641\u062a \u0634\u062f! \ud83c\udf81'); }catch(err){}
      setTimeout(function(){ try{ if(typeof render==='function') render(); }catch(err){} }, 5200);
      return;
    }
  }, true);

  setTimeout(enrichPanels, 500);
  setTimeout(enrichPanels, 1500);

  function unlockAudio(){ try{ getAudioCtx(); }catch(e){} document.removeEventListener('touchstart', unlockAudio, true); document.removeEventListener('click', unlockAudio, true); }
  document.addEventListener('touchstart', unlockAudio, true);
  document.addEventListener('click', unlockAudio, true);

  console.log('theme-claim-v47 active (claim only; mascot/legacy theme off)');
})();
