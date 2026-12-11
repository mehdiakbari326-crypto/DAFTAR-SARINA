/* child-design-v100: unified child visual system + gentle daily encouragement
   UI-only enhancement. Does not write scores, tasks, rewards, tokens, or sync data. */
(function(){
  if(window.__sarinaChildDesign100) return;
  window.__sarinaChildDesign100=true;

  function isChild(){
    try{
      if(typeof deviceRole!=='undefined' && deviceRole==='child') return true;
      if(typeof isParent!=='undefined' && isParent) return false;
      return (localStorage.getItem('daftar-device-role-v2')||'')==='child';
    }catch(e){ return false; }
  }

  function injectStyles(){
    if(document.getElementById('child-design-v100-css')) return;
    var css=[
      'body.sh-child{font-size:16px!important;line-height:1.72!important}',
      'body.sh-child .shell,body.sh-child #app{max-width:600px}',
      'body.sh-child .sh-home{display:grid!important;gap:13px!important}',
      'body.sh-child .sh-hero{border-radius:26px!important;padding:19px 17px 16px!important;box-shadow:0 10px 26px rgba(75,55,120,.13)!important}',
      'body.sh-child .sh-hello{font-size:22px!important;line-height:1.5!important;font-weight:800!important}',
      'body.sh-child .sh-sub{font-size:14px!important;line-height:1.65!important}',
      'body.sh-child .sh-mascot{font-size:50px!important;min-width:56px;text-align:center}',
      'body.sh-child .sh-stars{margin-top:14px!important;border-radius:18px!important;padding:12px 14px!important;background:rgba(255,255,255,.22)!important}',
      'body.sh-child .sh-stars .lab{font-size:13px!important}',
      'body.sh-child .sh-stars .num{font-size:27px!important;line-height:1.45!important}',
      'body.sh-child .sh-card,body.sh-child .sh-rew,body.sh-child .card.sh-card{border:1px solid var(--line,#E9E2F5)!important;border-radius:22px!important;background:var(--surface,#fff)!important;box-shadow:0 5px 16px rgba(58,42,90,.055)!important;padding:15px!important}',
      'body.sh-child .sh-card h2{font-size:17px!important;line-height:1.55!important;color:var(--accent-deep,#6B3FBF)!important;margin:0 0 12px!important}',
      'body.sh-child .sh-task{border:1.5px solid #E7DDF5!important;border-radius:17px!important;padding:13px!important;gap:10px!important;margin-bottom:10px!important;background:#FCFAFF!important}',
      'body.sh-child .sh-task.done{background:#F0FBF5!important;border-color:#A9DFC2!important}',
      'body.sh-child .sh-task.missed{background:#FFF8F1!important;border-color:#F4D0AD!important}',
      'body.sh-child .sh-task.pend{background:#F7F3FF!important;border-color:#D8C9F5!important}',
      'body.sh-child .sh-task .t{font-size:16px!important;line-height:1.65!important;color:var(--ink,#2D1B4E)!important}',
      'body.sh-child .sh-task .acts{gap:9px!important}',
      'body.sh-child .sh-task .acts button{min-height:49px!important;border-radius:14px!important;font-size:14px!important;font-weight:800!important}',
      'body.sh-child .sh-task .acts .ok{background:#E2F6EA!important;color:#176B43!important;border:1px solid #A9DFC2!important}',
      'body.sh-child .sh-task .acts .no{background:#FFF0E5!important;color:#925126!important;border:1px solid #F4D0AD!important}',
      'body.sh-child .sh-health-grid{gap:9px!important}',
      'body.sh-child .sh-hchip{min-height:104px!important;border-radius:17px!important;padding:11px 7px!important;background:#FAF9FC!important;border:1px solid #E8E3EE!important}',
      'body.sh-child .sh-hchip .tt{font-size:12px!important;line-height:1.5!important}',
      'body.sh-child .sh-hchip .dd{font-size:11px!important;line-height:1.45!important}',
      'body.sh-child .sh-rew{background:linear-gradient(135deg,#FFF9EC,#FFF4F8)!important;border-color:#F3DFE9!important}',
      'body.sh-child .sh-rew .soon{font-size:15px!important;line-height:1.7!important;color:#80506A!important}',
      'body.sh-child .sh-mini{gap:9px!important}',
      'body.sh-child .sh-mini button{min-height:82px!important;border:1px solid var(--line,#E9E2F5)!important;border-radius:17px!important;background:#FFFEFF!important;font-size:12px!important;line-height:1.5!important}',
      'body.sh-child .sh-mini button .ic{font-size:25px!important}',
      'body.sh-child #mainTabs,body.sh-child .fun-tabs{display:grid!important;grid-template-columns:repeat(6,minmax(0,1fr))!important;gap:5px!important;padding:5px!important;border-radius:18px!important;background:var(--surface,#fff)!important;border:1px solid var(--line,#E9E2F5)!important;box-shadow:0 4px 14px rgba(58,42,90,.05)!important}',
      'body.sh-child #mainTabs button,body.sh-child .fun-tabs button{min-width:0!important;min-height:59px!important;padding:6px 2px!important;border-radius:13px!important;font-size:11px!important;line-height:1.35!important;font-weight:800!important;white-space:normal!important;color:var(--muted,#756985)!important}',
      'body.sh-child #mainTabs .tab-icon,body.sh-child .fun-tabs .tab-icon{width:100%!important;height:24px!important;min-height:24px!important;font-size:20px!important;line-height:1!important}',
      'body.sh-child #mainTabs .tab-lab,body.sh-child .fun-tabs .tab-lab{display:block!important;font-size:10.5px!important;overflow-wrap:anywhere}',
      'body.sh-child #mainTabs button[aria-selected="true"],body.sh-child .fun-tabs button[aria-selected="true"]{background:var(--accent-soft,#F3ECFF)!important;color:var(--accent-deep,#6B3FBF)!important;box-shadow:inset 0 0 0 1px var(--accent,#A78BFA)!important}',
      'body.sh-child .sh-daily-encouragement{display:flex;align-items:center;gap:12px;padding:13px 15px;border-radius:19px;border:1px solid #D9EDE4;background:linear-gradient(115deg,#F0FAF5,#F5F1FF);color:#315B4A;box-shadow:0 4px 13px rgba(55,90,75,.045)}',
      'body.sh-child .sh-daily-encouragement .sde-icon{width:42px;height:42px;flex:0 0 42px;display:grid;place-items:center;border-radius:14px;background:#fff;font-size:23px}',
      'body.sh-child .sh-daily-encouragement .sde-title{font-size:13px;font-weight:800;color:#416D5B;margin:0 0 2px}',
      'body.sh-child .sh-daily-encouragement .sde-text{font-size:13px;line-height:1.65;margin:0;color:#4F625A}',
      'body.sh-child .sh-nav-sheet{border-radius:25px 25px 0 0!important;padding:16px 15px calc(24px + env(safe-area-inset-bottom))!important}',
      'body.sh-child .sh-nav-sheet-h{font-size:17px!important}',
      'body.sh-child .sh-theme-grid-v59 .sh-theme-btn,body.sh-child .sh-mascot-grid-v59 button{min-height:104px!important;border-radius:18px!important;border:1px solid #E8E0F1!important;box-shadow:0 3px 10px rgba(58,42,90,.05)!important}',
      'body.sh-child button:focus-visible,body.sh-child [role="button"]:focus-visible{outline:3px solid var(--accent,#A78BFA)!important;outline-offset:3px!important}',
      '@media(max-width:380px){body.sh-child #mainTabs button,body.sh-child .fun-tabs button{font-size:10px!important;min-height:56px!important}body.sh-child #mainTabs .tab-lab,body.sh-child .fun-tabs .tab-lab{font-size:9.5px!important}body.sh-child .sh-card{padding:12px!important}}',
      '@media(prefers-reduced-motion:reduce){body.sh-child *,body.sh-child *::before,body.sh-child *::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}'
    ].join('');
    var st=document.createElement('style');
    st.id='child-design-v100-css';
    st.textContent=css;
    document.head.appendChild(st);
  }

  function encouragement(){
    var done=0,max=0;
    try{
      var k=typeof todayKey==='function'?todayKey():'';
      done=typeof taskDone==='function'?Number(taskDone(k)||0):0;
      max=typeof taskMax==='function'?Number(taskMax()||0):0;
    }catch(e){}
    var title='هر قدم کوچیک، یک پیشرفت بزرگه!';
    var message='با آرامش شروع کن؛ لازم نیست همه‌چیز را یک‌باره انجام بدهی.';
    var icon='🌱';
    if(max>0 && done>=max){
      title='امروز با پشتکار درخشیدی!';
      message='همه کارهای امروزت را به پایان رساندی. به تلاش خودت افتخار کن!';
      icon='🌟';
    }else if(done>0){
      title='آفرین به تلاش امروزت!';
      message='یک قدم جلو رفتی؛ استراحت کوتاه کن و اگر دوست داشتی ادامه بده.';
      icon='🦋';
    }
    return '<aside class="sh-daily-encouragement" aria-live="polite"><span class="sde-icon" aria-hidden="true">'+icon+'</span><div><p class="sde-title">'+title+'</p><p class="sde-text">'+message+'</p></div></aside>';
  }

  function patchChildHome(){
    if(typeof todayView!=='function' || todayView.__childDesign100) return;
    var previous=todayView;
    todayView=function(){
      var html=previous.apply(this,arguments);
      if(!isChild() || typeof html!=='string' || html.indexOf('sh-home')<0) return html;
      if(html.indexOf('sh-daily-encouragement')>=0) return html;
      var hero=/<section class="sh-hero">[\s\S]*?<\/section>/;
      if(hero.test(html)) return html.replace(hero,function(match){return match+encouragement();});
      return html;
    };
    todayView.__childDesign100=true;
  }

  function boot(){
    injectStyles();
    patchChildHome();
    if(isChild()) try{document.body.classList.add('sh-child');}catch(e){}
  }
  boot();
  setTimeout(boot,250);
  setTimeout(boot,900);
  setTimeout(boot,1800);
  console.log('child-design-v100 active');
})();