/* style-3d-v54b: STRONG volumetric 3D — parent + child, real class names */
(function(){
  try{
    var old=document.getElementById('style-3d-v54');
    if(old&&old.parentNode) old.parentNode.removeChild(old);
    var st=document.createElement('style');
    st.id='style-3d-v54';
    st.textContent=[
      'html,body{background:radial-gradient(120% 80% at 50% -10%,#efe6ff 0%,var(--bg,#FBF7FF) 55%,#f5f0ff 100%)!important}',
      '.hero,.sh-hero,.fun-hero{border-radius:28px!important;box-shadow:0 20px 40px rgba(107,63,191,.35),0 8px 16px rgba(244,114,182,.2),inset 0 2px 0 rgba(255,255,255,.45),inset 0 -6px 12px rgba(0,0,0,.12)!important;border:none!important;position:relative!important;overflow:hidden!important}',
      '.hero::after,.sh-hero::after{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(125deg,rgba(255,255,255,.35) 0%,transparent 40%,rgba(0,0,0,.08) 100%)}',
      '.card,section.card,.sh-card,.level-card,.star-bank,.prizes-card{border-radius:24px!important;background:linear-gradient(165deg,#ffffff 0%,#fbf8ff 55%,#f3ecff 100%)!important;border:1px solid rgba(255,255,255,.9)!important;box-shadow:0 14px 28px rgba(45,27,78,.14),0 4px 8px rgba(45,27,78,.08),inset 0 2px 0 rgba(255,255,255,.95),inset 0 -4px 10px rgba(155,109,255,.06)!important;position:relative!important}',
      '.fun-tabs button,.tabs button{border-radius:18px!important;background:linear-gradient(180deg,#ffffff 0%,#f4edff 100%)!important;border:1px solid rgba(255,255,255,.95)!important;box-shadow:0 8px 16px rgba(107,63,191,.14),0 2px 0 rgba(255,255,255,.9) inset,0 -3px 0 rgba(107,63,191,.08) inset!important;transition:transform .12s ease,box-shadow .12s ease!important}',
      '.fun-tabs button[aria-selected="true"],.tabs button[aria-selected="true"]{background:linear-gradient(180deg,#fff 0%,#efe6ff 40%,#e9d5ff 100%)!important;box-shadow:0 10px 20px rgba(107,63,191,.28),0 0 0 2px rgba(155,109,255,.25),inset 0 2px 0 rgba(255,255,255,.95)!important;transform:translateY(-2px)!important}',
      '.fun-tabs button:active,.tabs button:active{transform:translateY(2px) scale(.97)!important;box-shadow:0 2px 6px rgba(107,63,191,.2) inset!important}',
      '.tab-icon{filter:drop-shadow(0 2px 2px rgba(0,0,0,.15))!important;font-size:20px!important}',
      '#wxSlot .wx-card,#wxTehran,.wx-card{border-radius:24px!important;background:linear-gradient(145deg,#e0f2fe 0%,#c7d2fe 45%,#ddd6fe 100%)!important;border:1px solid rgba(255,255,255,.85)!important;box-shadow:0 16px 32px rgba(59,130,246,.2),0 4px 10px rgba(45,27,78,.1),inset 0 2px 0 rgba(255,255,255,.7),inset 0 -5px 12px rgba(59,130,246,.08)!important}',
      '.health-row,.health-grid,.sh-health-grid{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:12px!important}',
      '.health-chip,.health-item,.sh-hchip{border-radius:22px!important;padding:14px 10px!important;text-align:center!important;background:linear-gradient(165deg,#ffffff 0%,#f7f2ff 100%)!important;border:1px solid rgba(255,255,255,.95)!important;box-shadow:0 12px 22px rgba(45,27,78,.12),0 3px 0 rgba(255,255,255,.95) inset,0 -4px 8px rgba(155,109,255,.07) inset!important;transition:transform .15s ease,box-shadow .15s ease!important}',
      '.health-chip:active,.health-item:active,.sh-hchip:active{transform:translateY(3px) scale(.98)!important;box-shadow:0 3px 8px rgba(45,27,78,.12) inset!important}',
      '.health-chip.ready,.health-item.ready,.sh-hchip.ready{background:linear-gradient(165deg,#ecfdf5 0%,#a7f3d0 55%,#6ee7b7 100%)!important;box-shadow:0 14px 26px rgba(16,185,129,.28),0 0 0 2px rgba(16,185,129,.25),inset 0 2px 0 rgba(255,255,255,.7)!important}',
      '.health-chip .e,.health-item .e,.sh-hchip .e{font-size:34px!important;line-height:1!important;display:block!important;filter:drop-shadow(0 4px 6px rgba(0,0,0,.18))!important;margin-bottom:6px!important}',
      '.btn,button.btn{border-radius:18px!important;background-image:linear-gradient(180deg,#c4b5fd 0%,var(--accent,#9B6DFF) 40%,#6d28d9 100%)!important;color:#fff!important;border:1px solid rgba(255,255,255,.35)!important;box-shadow:0 10px 20px rgba(109,40,217,.4),inset 0 2px 0 rgba(255,255,255,.4),inset 0 -4px 0 rgba(0,0,0,.15)!important;text-shadow:0 1px 2px rgba(0,0,0,.2)!important}',
      '.btn:active,button.btn:active{transform:translateY(3px)!important;box-shadow:0 3px 8px rgba(109,40,217,.35) inset!important}',
      '.ghost,button.ghost{border-radius:16px!important;background:linear-gradient(180deg,#fff,#f3ecff)!important;box-shadow:0 6px 14px rgba(45,27,78,.1),inset 0 1px 0 #fff!important;border:1px solid rgba(155,109,255,.25)!important}',
      '.sh-task,.task-item{border-radius:20px!important;background:linear-gradient(165deg,#fff 0%,#faf7ff 100%)!important;box-shadow:0 10px 20px rgba(45,27,78,.1),inset 0 1px 0 #fff!important;border:1px solid rgba(255,255,255,.9)!important;margin-bottom:12px!important}',
      '.sh-task.done{background:linear-gradient(165deg,#ecfdf5,#bbf7d0)!important;box-shadow:0 10px 20px rgba(16,185,129,.2)!important}',
      '.sh-task.missed{background:linear-gradient(165deg,#fff1f2,#fecdd3)!important}',
      '.sh-task .ok,.acts button.ok{background:linear-gradient(180deg,#4ade80,#16a34a)!important;color:#fff!important;box-shadow:0 6px 14px rgba(22,163,74,.35),inset 0 1px 0 rgba(255,255,255,.35)!important;border-radius:14px!important;border:none!important}',
      '.sh-task .no,.acts button.no{background:linear-gradient(180deg,#fff,#f5f0ff)!important;box-shadow:0 4px 10px rgba(45,27,78,.1)!important;border-radius:14px!important}',
      '.prize-box,.prize-tabs > div{border-radius:22px!important;box-shadow:0 12px 24px rgba(45,27,78,.14),inset 0 2px 0 rgba(255,255,255,.8)!important;border:1px solid rgba(255,255,255,.9)!important}',
      '.prize-box.day{background:linear-gradient(165deg,#fffbeb,#fde68a)!important}',
      '.prize-box.week{background:linear-gradient(165deg,#f5f3ff,#c4b5fd)!important}',
      '.prize-box.month{background:linear-gradient(165deg,#fdf2f8,#f9a8d4)!important}',
      '.pb-icon{font-size:32px!important;filter:drop-shadow(0 4px 6px rgba(0,0,0,.2))!important}',
      '.cal-card,.fun-cal{box-shadow:0 16px 32px rgba(155,109,255,.18),inset 0 2px 0 rgba(255,255,255,.7)!important;border-radius:24px!important}',
      '.cal-nav{border-radius:50%!important;width:48px!important;height:48px!important;background:linear-gradient(180deg,#fff,#efe6ff)!important;box-shadow:0 8px 16px rgba(107,63,191,.2),inset 0 1px 0 #fff!important}',
      '.mood-chip,.sb-cell,.sb-item{border-radius:20px!important;box-shadow:0 10px 18px rgba(45,27,78,.12),inset 0 1px 0 #fff!important;background:linear-gradient(165deg,#fff,#f5f0ff)!important}',
      '.nav{box-shadow:0 -12px 32px rgba(45,27,78,.14)!important;background:linear-gradient(180deg,rgba(255,255,255,.98),#f8f4ff)!important;border-top:1px solid rgba(255,255,255,.9)!important}',
      '.nav button.active{background:linear-gradient(180deg,#fff,#efe6ff)!important;box-shadow:0 6px 14px rgba(107,63,191,.2)!important;border-radius:16px!important}',
      'input,select,textarea{border-radius:16px!important;background:linear-gradient(180deg,#fff,#faf8ff)!important;box-shadow:inset 0 3px 8px rgba(45,27,78,.08),0 1px 0 #fff!important;border:1.5px solid rgba(155,109,255,.22)!important}',
      '.level-card{background:linear-gradient(145deg,#f3ecff 0%,#ffeaf4 50%,#fff6d6 100%)!important;box-shadow:0 16px 32px rgba(244,114,182,.2),inset 0 2px 0 rgba(255,255,255,.7)!important}',
      '.modal{box-shadow:0 24px 48px rgba(45,27,78,.3)!important;border-radius:28px!important}',
      '.toast{box-shadow:0 14px 32px rgba(45,27,78,.4)!important}',
      '.chip{border-radius:999px!important;box-shadow:0 4px 10px rgba(155,109,255,.2),inset 0 1px 0 #fff!important;background:linear-gradient(180deg,#fff,#f3ecff)!important}',
      '.sync-dot{box-shadow:0 0 0 3px rgba(255,255,255,.6),0 2px 6px rgba(0,0,0,.25)!important}',
      '.sync-dot.on{box-shadow:0 0 12px rgba(61,220,151,.8),0 0 0 3px rgba(255,255,255,.5)!important}'
    ].join('');
    document.head.appendChild(st);
  }catch(e){ console.warn('style-3d', e); }

  function markReady(){
    try{
      document.querySelectorAll('.health-chip,.health-item,.sh-hchip').forEach(function(el){
        if(/آماده/.test(el.textContent||'')) el.classList.add('ready');
      });
    }catch(e){}
  }
  if(typeof render==='function' && !render.__style3d54){
    var _r=render;
    render=function(){
      var out=_r.apply(this,arguments);
      setTimeout(markReady,40);
      setTimeout(markReady,200);
      return out;
    };
    render.__style3d54=true;
  }
  setTimeout(markReady,600);
  setTimeout(markReady,1500);
  console.log('style-3d-v54b STRONG active');
})();
