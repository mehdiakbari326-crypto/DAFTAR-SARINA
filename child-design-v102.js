/* child-design-v102: targeted styles for the actual app DOM. UI only. */
(function(){
 'use strict';
 if(window.__sarinaChildDesign102)return;
 window.__sarinaChildDesign102=true;
 function child(){
  try{
   if(typeof deviceRole!=='undefined'&&deviceRole==='child')return !isParent;
   return localStorage.getItem('daftar-device-role-v2')==='child'&&!(typeof isParent!=='undefined'&&isParent);
  }catch(e){return false;}
 }
 function progress(){
  var done=0,total=0;
  try{
   var st=typeof dayStats==='function'?dayStats(typeof curKey!=='undefined'?curKey:todayKey()):null;
   done=Math.max(0,Number(st&&st.done)||0);
   total=typeof S!=='undefined'&&Array.isArray(S.tasks)?S.tasks.length:0;
  }catch(e){}
  return {done:done,total:total,pct:total?Math.max(0,Math.min(100,Math.round(done/total*100))):0};
 }
 function styles(){
  if(document.getElementById('child-design-v102-css'))return;
  var css=[
   'body.sh-child{background:radial-gradient(ellipse at 8% 2%,#FCE8F3 0,transparent 34%),radial-gradient(ellipse at 96% 20%,#DFF4FF 0,transparent 32%),#F8F6FF!important;color:#45335F!important}',
   'body.sh-child #app,body.sh-child .shell{background:transparent!important}',
   'body.sh-child .shell{max-width:590px!important;gap:16px!important;padding:12px 14px 100px!important}',
   'body.sh-child .hero{border:0!important;border-radius:30px!important;padding:21px 18px 17px!important;background:linear-gradient(132deg,#7655D9,#A36DE7 48%,#EF91BC)!important;box-shadow:0 13px 30px rgba(111,75,184,.22)!important}',
   'body.sh-child .hero:after{content:"✦   ·       ✧       ·   ✦";display:block;text-align:left;letter-spacing:8px;font-size:13px;color:rgba(255,255,255,.75);margin-top:5px}',
   'body.sh-child .hero h1{font-size:21px!important;font-weight:900!important;line-height:1.5!important}',
   'body.sh-child .hero .sub{font-size:13px!important;color:rgba(255,255,255,.9)!important}',
   'body.sh-child .hero .mascot{font-size:54px!important;filter:drop-shadow(0 5px 4px rgba(50,25,90,.18))}',
   'body.sh-child .hero .greet{margin-top:12px!important;padding:9px 12px!important;border-radius:15px!important;background:rgba(255,255,255,.19)!important;font-weight:800!important}',
   'body.sh-child .hero .name{margin-top:8px!important;border:1px solid rgba(255,255,255,.35)!important;border-radius:13px!important;background:rgba(255,255,255,.16)!important;color:#fff!important;font-weight:800!important}',
   'body.sh-child #mainTabs{display:grid!important;grid-template-columns:repeat(6,minmax(0,1fr))!important;gap:4px!important;margin-top:15px!important;padding:5px!important;border:1px solid rgba(255,255,255,.35)!important;border-radius:18px!important;background:rgba(255,255,255,.16)!important}',
   'body.sh-child #mainTabs button{min-width:0!important;min-height:54px!important;padding:6px 2px!important;border-radius:13px!important;color:#fff!important;font-size:11px!important;font-weight:800!important;line-height:1.35!important;white-space:normal!important}',
   'body.sh-child #mainTabs button[aria-selected="true"]{background:#fff!important;color:#7046B0!important;box-shadow:0 3px 10px rgba(65,40,110,.15)!important}',
   'body.sh-child main{display:grid!important;gap:14px!important}',
   'body.sh-child main>.card,body.sh-child main>section.card{border:1px solid #E9E0F4!important;border-radius:23px!important;background:rgba(255,255,255,.97)!important;box-shadow:0 6px 18px rgba(70,52,105,.07)!important;padding:16px!important}',
   'body.sh-child .card h2{font-size:17px!important;font-weight:900!important;color:#7655B5!important}',
   'body.sh-child .level-card{border:1px solid #E5D9F7!important;border-radius:22px!important;background:linear-gradient(120deg,#F1EAFE,#FFF0F7)!important;padding:15px!important;box-shadow:0 6px 16px rgba(110,80,160,.08)!important}',
   'body.sh-child .level-icon{font-size:29px!important}',
   'body.sh-child .xp-bar,body.sh-child .week .bar{height:10px!important;border-radius:20px!important;background:#E5DDF0!important;overflow:hidden}',
   'body.sh-child .xp-bar i,body.sh-child .week .bar i{border-radius:20px!important;background:linear-gradient(90deg,#8B6CE0,#F08DBB)!important}',
   'body.sh-child .stats{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:8px!important}',
   'body.sh-child .stats>div{border:1px solid #E9E1F2!important;border-radius:17px!important;background:#fff!important;padding:10px!important;box-shadow:0 3px 10px rgba(70,52,105,.045)!important}',
   'body.sh-child .stats>div.s{grid-column:1/-1;background:linear-gradient(110deg,#F1EAFE,#FFF0F7)!important}',
   'body.sh-child .week{border:1px solid #E9E0F4!important;border-radius:19px!important;background:#fff!important;padding:13px!important}',
   'body.sh-child .task{display:grid!important;gap:11px!important;border:1.5px solid #E8DFF2!important;border-radius:18px!important;background:#FCFAFF!important;padding:13px!important;margin:0 0 10px!important;box-shadow:0 3px 10px rgba(70,52,105,.04)!important}',
   'body.sh-child .task.s-done{background:linear-gradient(120deg,#F0FFF7,#E5F8EE)!important;border-color:#9ADCB8!important}',
   'body.sh-child .task.s-missed{background:#FFF8F2!important;border-color:#F2D1B5!important}',
   'body.sh-child .task .task-t{font-size:15px!important;font-weight:800!important;color:#45335F!important}',
   'body.sh-child .task .seg{display:grid!important;grid-template-columns:1fr 1fr!important;gap:8px!important}',
   'body.sh-child .task .seg button{min-height:47px!important;border-radius:14px!important;font-weight:900!important}',
   'body.sh-child .task .seg .ok{background:#DDF7E8!important;color:#176B45!important;border:1px solid #9ADCB8!important}',
   'body.sh-child .task .seg .no{background:#FFF0E4!important;color:#955329!important;border:1px solid #F0C6A2!important}',
   'body.sh-child .btn{min-height:47px!important;border-radius:15px!important;font-weight:900!important;box-shadow:0 4px 10px rgba(110,80,160,.12)!important}',
   'body.sh-child .sh-adventure102{display:flex;align-items:center;gap:12px;border:1.5px solid #DDE6F7;border-radius:22px;padding:13px 14px;background:linear-gradient(115deg,#EAF7FF,#F1EDFF 58%,#FFF0F7);box-shadow:0 6px 16px rgba(81,103,157,.08)}',
   'body.sh-child .sh-adventure102 .a102-icon{width:47px;height:47px;flex:0 0 47px;display:grid;place-items:center;border-radius:16px;background:#fff;font-size:26px;box-shadow:0 3px 9px rgba(80,70,120,.08)}',
   'body.sh-child .sh-adventure102 .a102-title{margin:0;color:#59417E;font-size:14px;font-weight:900}',
   'body.sh-child .sh-adventure102 .a102-copy{margin:2px 0 0;color:#655B76;font-size:12px;line-height:1.65}',
   'body.sh-child .sh-adventure102 .a102-track{height:8px;margin-top:7px;border-radius:20px;background:#DFD8EC;overflow:hidden}',
   'body.sh-child .sh-adventure102 .a102-track i{display:block;height:100%;border-radius:20px;background:linear-gradient(90deg,#8D75DE,#E98CB8)}',
   'body.sh-child .foot .rule{color:#8A7B9E!important}',
   '@media(max-width:390px){body.sh-child .hero h1{font-size:19px!important}body.sh-child .hero .mascot{font-size:47px!important}body.sh-child #mainTabs button{font-size:10px!important;min-height:51px!important}body.sh-child main>.card{padding:13px!important}}',
   '@media(prefers-reduced-motion:reduce){body.sh-child *,body.sh-child *:before,body.sh-child *:after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}'
  ].join('');
  var st=document.createElement('style');st.id='child-design-v102-css';st.textContent=css;document.head.appendChild(st);
 }
 function adventure(){
  var p=progress(),copy=p.total===0?'وقتی مأموریت‌های امروز آماده شوند، سفر ستاره‌ای شروع می‌شود.':p.done>=p.total?'همه مأموریت‌ها را انجام دادی؛ امروز قهرمان تلاش خودت بودی!':p.done>0?'آفرین! هر مأموریت تو را یک قدم به ستاره بعدی نزدیک‌تر می‌کند.':'اولین مأموریتت را انتخاب کن و سفر را شروع کن!';
  return '<aside class="sh-adventure102"><span class="a102-icon" aria-hidden="true">🗺️</span><div style="flex:1;min-width:0"><p class="a102-title">ماجراجویی ستاره‌ای تو</p><p class="a102-copy">'+copy+'</p><div class="a102-track"><i style="width:'+p.pct+'%"></i></div></div><strong dir="ltr" style="font-size:13px;color:#7053A5;white-space:nowrap">'+p.done+'/'+p.total+'</strong></aside>';
 }
 function patchToday(){
  if(typeof todayView!=='function'||todayView.__childDesign102)return;
  var old=todayView;
  todayView=function(){
   var html=old.apply(this,arguments);
   if(!child()||typeof html!=='string'||html.indexOf('sh-adventure102')>=0)return html;
   var marker='<div class="datebar">';
   return html.indexOf(marker)>=0?html.replace(marker,adventure()+marker):html;
  };
  todayView.__childDesign102=true;
 }
 function patchRender(){
  if(typeof render!=='function'||render.__childDesign102)return;
  var old=render;
  render=function(){
   try{document.body.classList.toggle('sh-child',child());}catch(e){}
   return old.apply(this,arguments);
  };
  render.__childDesign102=true;
 }
 function boot(){
  styles();patchToday();patchRender();
  try{document.body.classList.toggle('sh-child',child());}catch(e){}
  if(child()&&typeof render==='function')try{render();}catch(e){console.warn('child-design-v102 render failed',e);}
 }
 boot();
 console.log('Sarina child design v102 active');
})();