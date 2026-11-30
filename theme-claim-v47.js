/* theme-claim-v47: fix theme/mascot; more variety; claim balloon+confetti party */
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
    var el=document.getElementById('shMascotBtn');
    if(el) el.textContent=m;
    document.querySelectorAll('.sh-pick-mascot').forEach(function(b){
      b.classList.toggle('on', b.getAttribute('data-mascot')===m);
    });
  }

  function injectCelebCss(){
    if(document.getElementById('claim-celeb-v47-css')) return;
    var st=document.createElement('style');
    st.id='claim-celeb-v47-css';
    st.textContent=[
      '@keyframes v47-float{0%{transform:translateY(100vh) scale(.6);opacity:0}15%{opacity:1}100%{transform:translateY(-20vh) scale(1);opacity:1}}',
      '@keyframes v47-pop{0%{transform:scale(1);opacity:1}100%{transform:scale(1.8);opacity:0}}',
      '@keyframes v47-conf{0%{transform:translate(0,0) rotate(0);opacity:1}100%{transform:translate(var(--dx),var(--dy)) rotate(360deg);opacity:0}}',
      '@keyframes v47-title{0%{transform:scale(.4);opacity:0}20%{transform:scale(1.15);opacity:1}70%{transform:scale(1);opacity:1}100%{transform:scale(.9);opacity:0}}',
      '#v47-celeb{position:fixed;inset:0;z-index:99999;pointer-events:none;overflow:hidden}',
      '#v47-celeb .bal{position:absolute;bottom:0;font-size:42px;animation:v47-float 2.2s ease-out forwards}',
      '#v47-celeb .bal.pop{animation:v47-pop .35s ease-out forwards}',
      '#v47-celeb .cf{position:absolute;width:10px;height:14px;border-radius:2px;animation:v47-conf 1.2s ease-out forwards}',
      '#v47-celeb .title{position:absolute;left:50%;top:42%;transform:translate(-50%,-50%);background:linear-gradient(135deg,#A78BFA,#F472B6);color:#fff;font-weight:800;font-size:22px;padding:16px 22px;border-radius:22px;box-shadow:0 12px 40px rgba(155,109,255,.45);text-align:center;max-width:86%;animation:v47-title 3s ease forwards;font-family:Vazirmatn,Tahoma,sans-serif}'
    ].join('');
    document.head.appendChild(st);
  }

  function rewardParty(name){
    injectCelebCss();
    var old=document.getElementById('v47-celeb');
    if(old&&old.parentNode) old.parentNode.removeChild(old);
    var root=document.createElement('div');
    root.id='v47-celeb';
    var colors=['#F472B6','#A78BFA','#FBBF24','#34D399','#60A5FA','#FB7185','#C084FC'];
    var balloons=[];
    for(var i=0;i<10;i++){
      var b=document.createElement('div');
      b.className='bal';
      b.textContent=['🎈','🎈','💜','🎁','⭐'][i%5];
      b.style.left=(8+Math.random()*84)+'%';
      b.style.animationDelay=(Math.random()*0.5)+'s';
      root.appendChild(b);
      balloons.push(b);
    }
    var title=document.createElement('div');
    title.className='title';
    title.innerHTML='🎁 جایزه گرفتی!<br><span style="font-size:26px">'+String(name||'جایزه').replace(/</g,'&lt;')+'</span>';
    root.appendChild(title);
    document.body.appendChild(root);

    setTimeout(function(){
      balloons.forEach(function(b){
        b.classList.add('pop');
        var rect=b.getBoundingClientRect();
        for(var k=0;k<8;k++){
          var c=document.createElement('div');
          c.className='cf';
          c.style.background=colors[k%colors.length];
          c.style.left=(rect.left+rect.width/2)+'px';
          c.style.top=(rect.top+rect.height/2)+'px';
          var ang=Math.random()*Math.PI*2;
          var dist=40+Math.random()*90;
          c.style.setProperty('--dx', Math.cos(ang)*dist+'px');
          c.style.setProperty('--dy', Math.sin(ang)*dist+'px');
          root.appendChild(c);
        }
      });
    }, 1600);

    setTimeout(function(){
      if(root.parentNode) root.parentNode.removeChild(root);
    }, 3400);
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
      S.claims.push({id:rew.id,t:rew.t,c:rew.c,k:typeof todayKey==='function'?todayKey():''});
      try{ if(typeof saveProfile==='function') saveProfile(); }catch(err){}
      try{ if(typeof lsSave==='function') lsSave(); }catch(err){}
      rewardParty(rew.t);
      try{ showToast('پاداش دریافت شد! 🎁'); }catch(err){}
      setTimeout(function(){ try{ if(typeof render==='function') render(); }catch(err){} }, 3200);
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
  console.log('theme-claim-v47 active');
})();
