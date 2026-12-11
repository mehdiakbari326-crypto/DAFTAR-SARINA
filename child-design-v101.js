/* child-design-v101: visible adventure redesign for Sarina child home.
   Presentation only. Never changes tasks, points, rewards, tokens, or sync state. */
(function(){
  if(window.__sarinaChildDesign101) return;
  window.__sarinaChildDesign101=true;
  function child(){
    try{
      if(typeof deviceRole!=='undefined' && deviceRole==='child') return true;
      if(typeof isParent!=='undefined' && isParent) return false;
      return localStorage.getItem('daftar-device-role-v2')==='child';
    }catch(e){return false;}
  }
  function progress(){
    var done=0,max=0;
    try{
      var k=typeof todayKey==='function'?todayKey():'';
      done=typeof taskDone==='function'?Number(taskDone(k)||0):0;
      max=typeof taskMax==='function'?Number(taskMax()||0):0;
    }catch(e){}
    done=Math.max(0,done); max=Math.max(0,max);
    return {done:done,max:max,pct:max?Math.max(0,Math.min(100,Math.round(done/max*100))):0};
  }
  function styles(){
    if(document.getElementById('child-design-v101-css')) return;
    var css=[
      'body.sh-child{background:radial-gradient(ellipse at 8% 4%,#FCE7F3 0,transparent 32%),radial-gradient(ellipse at 94% 18%,#DBF4FF 0,transparent 30%),#F8F6FF!important}',
      'body.sh-child #app,body.sh-child .shell{background:transparent!important}',
      'body.sh-child .sh-home{gap:17px!important;padding-bottom:18px!important}',
      'body.sh-child .sh-hero{position:relative!important;isolation:isolate;overflow:hidden!important;border:0!important;border-radius:30px!important;padding:23px 19px 19px!important;background:linear-gradient(132deg,#7655D9 0%,#A56BE8 48%,#EF8DBB 100%)!important;box-shadow:0 14px 30px rgba(111,75,184,.24)!important}',
      'body.sh-child .sh-hero:before{content:"✦  ·  ✧      ·  ✦";position:absolute;z-index:-1;right:12px;top:8px;color:rgba(255,255,255,.28);font-size:27px;letter-spacing:8px}',
      'body.sh-child .sh-hero:after{content:"";position:absolute;z-index:-1;width:145px;height:145px;border-radius:50%;right:-50px;bottom:-78px;background:rgba(255,255,255,.13)}',
      'body.sh-child .sh-hello{font-size:23px!important;text-shadow:0 2px 8px rgba(54,27,93,.18)}',
      'body.sh-child .sh-sub{font-size:14px!important;opacity:1!important}',
      'body.sh-child .sh-mascot{font-size:58px!important;filter:drop-shadow(0 7px 5px rgba(50,20,80,.16));animation:sarina101float 3s ease-in-out infinite}',
      '@keyframes sarina101float{0%,100%{transform:translateY(0) rotate(-3deg)}50%{transform:translateY(-5px) rotate(3deg)}}',
      'body.sh-child .sh-stars{background:rgba(255,255,255,.2)!important;border:1px solid rgba(255,255,255,.3)!important;border-radius:21px!important;padding:14px 15px!important}',
      'body.sh-child .sh-stars .lab{font-size:13px!important}',
      'body.sh-child .sh-stars .num{font-size:29px!important}',
      'body.sh-child .sh-bar{height:14px!important;background:rgba(255,255,255,.34)!important}',
      'body.sh-child .sh-bar i{background:linear-gradient(90deg,#FFE68A,#FFF4C7)!important}',
      'body.sh-child .sh-card{border:1.5px solid #E8DFF7!important;border-radius:25px!important;padding:17px!important;background:rgba(255,255,255,.94)!important;box-shadow:0 8px 22px rgba(75,53,120,.075)!important}',
      'body.sh-child .sh-card h2{font-size:18px!important;color:#6845A5!important;margin-bottom:14px!important}',
      'body.sh-child .sh-task{border:1.5px solid #E6DDF4!important;border-radius:20px!important;padding:14px!important;background:linear-gradient(120deg,#FFFCFF,#F8F4FF)!important;box-shadow:0 3px 9px rgba(95,70,140,.045)!important}',
      'body.sh-child .sh-task.done{background:linear-gradient(120deg,#F0FFF7,#E3F8ED)!important;border-color:#8DD7B1!important}',
      'body.sh-child .sh-task.missed{background:linear-gradient(120deg,#FFF9F2,#FFF0E3)!important;border-color:#F1C49C!important}',
      'body.sh-child .sh-task .t{font-size:16px!important;font-weight:800!important;color:#403052!important}',
      'body.sh-child .sh-task .acts button{min-height:50px!important;border-radius:16px!important;font-size:14px!important;box-shadow:0 2px 0 rgba(45,30,70,.06)!important}',
      'body.sh-child .sh-task .acts .ok{background:#DDF7E8!important;color:#176B45!important;border:1px solid #9ADCB7!important}',
      'body.sh-child .sh-task .acts .no{background:#FFF0E4!important;color:#955329!important;border:1px solid #F0C6A2!important}',
      'body.sh-child .sh-rew{border:1.5px solid #F4D5E8!important;border-radius:25px!important;padding:17px!important;background:linear-gradient(135deg,#FFF5D9,#FFEAF5 58%,#F5EEFF)!important;box-shadow:0 8px 20px rgba(176,100,151,.09)!important}',
      'body.sh-child .sh-rew .btn{min-height:49px!important;border:0!important;background:linear-gradient(100deg,#9A69DF,#E879AD)!important;color:white!important;font-weight:900!important;box-shadow:0 5px 12px rgba(160,98,184,.2)!important}',
      'body.sh-child #mainTabs,body.sh-child .fun-tabs{position:sticky!important;bottom:calc(7px + env(safe-area-inset-bottom))!important;z-index:30!important;grid-template-columns:repeat(6,minmax(0,1fr))!important;padding:6px!important;gap:4px!important;border:1px solid #E6DDF2!important;border-radius:22px!important;background:rgba(255,255,255,.94)!important;box-shadow:0 8px 26px rgba(61,43,91,.14)!important;backdrop-filter:blur(14px)!important}',
      'body.sh-child #mainTabs button,body.sh-child .fun-tabs button{min-height:62px!important;border-radius:16px!important;color:#756887!important}',
      'body.sh-child #mainTabs button[aria-selected="true"],body.sh-child .fun-tabs button[aria-selected="true"]{background:linear-gradient(145deg,#F0E8FF,#FCEAF4)!important;color:#7046B0!important;box-shadow:inset 0 0 0 1.5px #C9B1EE!important}',
      'body.sh-child .sh-adventure101{position:relative;overflow:hidden;display:flex;align-items:center;gap:13px;padding:14px 15px;border-radius:23px;border:1.5px solid #D8E9F7;background:linear-gradient(115deg,#EAF7FF,#F1EDFF 58%,#FFF0F7);box-shadow:0 6px 17px rgba(81,103,157,.08)}',
      'body.sh-child .sh-adventure101 .a101-icon{width:48px;height:48px;flex:0 0 48px;display:grid;place-items:center;border-radius:17px;background:#fff;font-size:27px;box-shadow:0 3px 9px rgba(80,70,120,.08)}',
      'body.sh-child .sh-adventure101 .a101-title{margin:0;color:#59417E;font-size:14px;font-weight:900}',
      'body.sh-child .sh-adventure101 .a101-copy{margin:2px 0 0;color:#655B76;font-size:12px;line-height:1.65}',
      'body.sh-child .sh-adventure101 .a101-track{height:8px;margin-top:7px;border-radius:20px;background:#DFD8EC;overflow:hidden}',
      'body.sh-child .sh-adventure101 .a101-track i{display:block;height:100%;border-radius:20px;background:linear-gradient(90deg,#8D75DE,#E98CB8)}',
      'body.sh-child .sh-health-grid{gap:10px!important}',
      'body.sh-child .sh-hchip{border-radius:19px!important;background:linear-gradient(145deg,#FFFFFF,#F5F1FC)!important;border:1px solid #E7E0F1!important;box-shadow:0 4px 12px rgba(75,53,120,.05)!important}',
      '@media(max-width:390px){body.sh-child .sh-hello{font-size:20px!important}body.sh-child .sh-mascot{font-size:49px!important}body.sh-child .sh-card{padding:13px!important}body.sh-child #mainTabs button,body.sh-child .fun-tabs button{min-height:56px!important}}',
      '@media(prefers-reduced-motion:reduce){body.sh-child .sh-mascot{animation:none!important}}'
    ].join('');
    var st=document.createElement('style');st.id='child-design-v101-css';st.textContent=css;document.head.appendChild(st);
  }
  function adventure(){
    var p=progress(), title='ماجراجویی ستاره‌ای تو';
    var copy=p.max===0?'وقتی کارهای امروزت آماده شوند، سفر ستاره‌ای شروع می‌شود.':
      p.done>=p.max?'همه مأموریت‌ها را انجام دادی؛ امروز قهرمان تلاش خودت بودی!':
      p.done>0?'آفرین! هر کاری که انجام می‌دهی یک قدم تو را جلو می‌برد.':
      'اولین مأموریتت را انتخاب کن و سفر را شروع کن!';
    return '<aside class="sh-adventure101"><span class="a101-icon">🗺️</span><div style="flex:1;min-width:0"><p class="a101-title">'+title+'</p><p class="a101-copy">'+copy+'</p><div class="a101-track"><i style="width:'+p.pct+'%"></i></div></div><strong style="font-size:13px;color:#7053A5;white-space:nowrap" dir="ltr">'+p.done+'/'+p.max+'</strong></aside>';
  }
  function patch(){
    if(typeof todayView!=='function'||todayView.__childDesign101)return;
    var prev=todayView;
    todayView=function(){
      var html=prev.apply(this,arguments);
      if(!child()||typeof html!=='string'||html.indexOf('sh-home')<0)return html;
      if(html.indexOf('sh-adventure101')>=0)return html;
      var marker=/<section class="sh-hero">[\s\S]*?<\/section>/;
      return marker.test(html)?html.replace(marker,m=>m+adventure()):html;
    };
    todayView.__childDesign101=true;
  }
  function boot(){
    if(!child())return;
    document.body.classList.add('sh-child');
    styles();patch();
  }
  boot();setTimeout(boot,300);setTimeout(boot,1000);setTimeout(boot,2200);
  if(typeof MutationObserver!=='undefined'){
    var obs=new MutationObserver(function(){if(child()){document.body.classList.add('sh-child');styles();}});
    try{obs.observe(document.documentElement,{attributes:true,attributeFilter:['class'],subtree:true});}catch(e){}
  }
  console.log('Sarina child design v101 active');
})();