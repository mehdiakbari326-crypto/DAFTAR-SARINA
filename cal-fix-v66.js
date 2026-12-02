/* cal-fix-v66: compact calendar card — no empty white void (child + parent) */
(function(){
  function css(){
    if(document.getElementById('cal-fix-v66-css')) return;
    var st=document.createElement('style');
    st.id='cal-fix-v66-css';
    st.textContent=[
      '.cal-card,.fun-cal{',
      '  display:flex!important;align-items:center!important;justify-content:space-between!important;',
      '  gap:8px!important;padding:14px 10px!important;min-height:0!important;',
      '  background:linear-gradient(165deg,#FFFFFF 0%,#F8F5FF 100%)!important;',
      '  border:2px solid #EDE4FF!important;border-radius:22px!important;',
      '  box-shadow:0 10px 24px rgba(155,109,255,.12)!important;',
      '  contain:none!important;',
      '}',
      '.cal-nav{',
      '  flex:0 0 auto!important;width:40px!important;height:40px!important;',
      '  border-radius:50%!important;display:flex!important;align-items:center!important;justify-content:center!important;',
      '  background:linear-gradient(180deg,#fff,#F3ECFF)!important;',
      '  box-shadow:0 4px 12px rgba(107,63,191,.15)!important;',
      '  font-size:18px!important;font-weight:800!important;color:#6B3FBF!important;',
      '  border:1px solid #E9D5FF!important;',
      '}',
      '.cal-nav:disabled{opacity:.35!important}',
      '.cal-mid{',
      '  flex:1 1 auto!important;min-width:0!important;',
      '  display:flex!important;flex-direction:column!important;align-items:center!important;',
      '  text-align:center!important;gap:4px!important;padding:0 4px!important;',
      '}',
      '.cal-emoji{',
      '  font-size:28px!important;line-height:1.1!important;display:block!important;',
      '  margin:0 0 2px!important;filter:none!important;opacity:1!important;',
      '  width:auto!important;height:auto!important;',
      '}',
      '.cal-date{',
      '  font-size:14px!important;font-weight:800!important;color:#2D1B4E!important;',
      '  margin:0!important;line-height:1.35!important;',
      '}',
      '.cal-badge{',
      '  display:inline-block!important;font-size:11px!important;font-weight:800!important;',
      '  padding:3px 10px!important;border-radius:999px!important;',
      '  background:linear-gradient(90deg,#F3E8FF,#FCE7F3)!important;color:#6B3FBF!important;',
      '  margin:2px 0!important;',
      '}',
      '.cal-points{',
      '  font-size:12px!important;color:#5B4B7A!important;margin:0!important;line-height:1.4!important;',
      '}',
      '.cal-points b{color:#6B3FBF!important;font-weight:800!important}',
      '.cal-pct{opacity:.75}',
      '.cal-bar{',
      '  width:100%!important;max-width:180px!important;height:8px!important;',
      '  background:#EDE4FF!important;border-radius:99px!important;overflow:hidden!important;',
      '  margin:4px auto 0!important;',
      '}',
      '.cal-bar i{',
      '  display:block!important;height:100%!important;',
      '  background:linear-gradient(90deg,#A78BFA,#F472B6)!important;',
      '  border-radius:99px!important;',
      '}',
      '.cal-card, .fun-cal, .cal-mid{contain:none!important;content-visibility:visible!important}'
    ].join('');
    document.head.appendChild(st);
  }

  function compactDom(){
    try{
      document.querySelectorAll('.cal-card,.fun-cal').forEach(function(card){
        card.style.minHeight='auto';
        card.style.height='auto';
        var mid=card.querySelector('.cal-mid');
        if(mid){
          mid.style.flex='1';
          mid.style.textAlign='center';
          mid.style.alignItems='center';
        }
        var em=card.querySelector('.cal-emoji');
        if(em){
          em.style.fontSize='28px';
          em.style.display='block';
          em.style.opacity='1';
          if(!(em.textContent||'').trim()) em.textContent='\ud83c\udf1f';
        }
      });
    }catch(e){}
  }

  function boot(){
    css();
    compactDom();
  }

  if(typeof render==='function' && !render.__cal66){
    var _r=render;
    render=function(){
      var out=_r.apply(this,arguments);
      setTimeout(boot, 20);
      setTimeout(boot, 120);
      return out;
    };
    render.__cal66=true;
  }

  setTimeout(boot, 100);
  setTimeout(boot, 600);
  setTimeout(boot, 1500);
  console.log('cal-fix-v66 active');
})();
