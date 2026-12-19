/* theme-claim-v47: claim celebration only (no mascot/theme UI) */
(function(){
  function injectCelebCss(){
    if(document.getElementById('claim-celeb-v47-css')) return;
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
      '#v47-celeb .title{position:absolute;left:50%;top:40%;transform:translate(-50%,-50%);background:linear-gradient(135deg,#A78BFA,#F472B6);color:#fff;font-weight:800;font-size:22px;padding:16px 22px;border-radius:22px;box-shadow:0 12px 40px rgba(155,109,255,.45);text-align:center;max-width:86%;animation:v47-title 5s ease forwards;font-family:Vazirmatn,Tahoma,sans-serif}'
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
  function playPopSound(){
    try{
      var ctx=getAudioCtx(); if(!ctx) return;
      var t0=ctx.currentTime;
      var osc=ctx.createOscillator(); var g=ctx.createGain();
      osc.type='sine';
      osc.frequency.setValueAtTime(220, t0);
      osc.frequency.exponentialRampToValueAtTime(60, t0+0.12);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.3, t0+0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t0+0.14);
      osc.connect(g); g.connect(ctx.destination);
      osc.start(t0); osc.stop(t0+0.16);
    }catch(e){}
  }

  function rewardParty(name){
    injectCelebCss();
    try{ getAudioCtx(); }catch(e){}
    var old=document.getElementById('v47-celeb');
    if(old&&old.parentNode) old.parentNode.removeChild(old);
    var root=document.createElement('div');
    root.id='v47-celeb';
    for(var i=0;i<6;i++){
      var b=document.createElement('div');
      b.className='bal';
      b.textContent=['\ud83c\udf88','\ud83d\udc9c','\ud83c\udf81','\u2b50','\ud83c\udf88','\ud83c\udf08'][i];
      b.style.left=(10+i*14)+'%';
      b.style.animationDelay=(i*0.08)+'s';
      root.appendChild(b);
    }
    var title=document.createElement('div');
    title.className='title';
    title.innerHTML='\ud83c\udf81 \u062c\u0627\u06cc\u0632\u0647 \u06af\u0631\u0641\u062a\u06cc!<br><span style="font-size:26px">'+String(name||'').replace(/</g,'&lt;')+'</span>';
    root.appendChild(title);
    document.body.appendChild(root);
    setTimeout(function(){
      root.querySelectorAll('.bal').forEach(function(b){ b.classList.add('pop'); });
      playPopSound();
    }, 2200);
    setTimeout(function(){ if(root.parentNode) root.parentNode.removeChild(root); }, 5200);
  }

  window.addEventListener('click', function(e){
    var t=e.target;
    if(!t) return;
    if(t.id==='shMascotOpen' || t.id==='shMascotBtn' || (t.closest && (t.closest('#shMascotOpen')||t.closest('#shMascotBtn')))){
      // Mascot UI disabled 5.14.52 — do not open panel
      e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
      return;
    }
    var claim=t.closest ? t.closest('[data-act="claim"]') : null;
    if(claim && typeof S!=='undefined'){
      e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
      var id=claim.getAttribute('data-id')||(claim.dataset&&claim.dataset.id);
      var rew=(S.rewards||[]).find(function(r){return r.id===id});
      if(!rew) return;
      var avail=typeof availablePoints==='function'?availablePoints():0;
      if(avail<rew.c) return;
      S.claims=S.claims||[];
      S.claims.push({id:typeof uid==='function'?uid():String(Date.now()),rewardId:rew.id,t:rew.t,c:rew.c,k:typeof todayKey==='function'?todayKey():''});
      try{ if(typeof saveProfile==='function') saveProfile(); }catch(err){}
      try{ if(typeof lsSave==='function') lsSave(); }catch(err){}
      rewardParty(rew.t);
      setTimeout(function(){ try{ if(typeof render==='function') render(); }catch(err){} }, 5200);
    }
  }, true);

  console.log('theme-claim-v47 active (claim only)');
})();
