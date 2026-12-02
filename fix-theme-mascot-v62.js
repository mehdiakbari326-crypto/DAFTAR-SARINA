/* fix-theme-mascot-v62: stop theme-select shake + guarantee default mascot visible */
(function(){
  try{
    document.addEventListener('click', function(e){
      var t=e.target && e.target.closest && e.target.closest('[data-act="theme"],.sh-theme-btn');
      if(!t) return;
      var id=t.getAttribute('data-t')||(t.dataset&&t.dataset.t);
      if(!id) return;
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      try{
        if(window.__sarinaWorldThemes && typeof window.__sarinaWorldThemes.isUnlocked==='function'){
          if(!window.__sarinaWorldThemes.isUnlocked(id)){
            try{ if(typeof showToast==='function') showToast('این تم هنوز قفل است \ud83d\udd12'); }catch(err){}
            return;
          }
        }
      }catch(err){}
      try{
        if(typeof S!=='undefined') S.theme=id;
        localStorage.setItem('sarina-theme', id);
        document.documentElement.setAttribute('data-theme', id);
        if(document.body) document.body.setAttribute('data-theme', id);
        if(typeof applyTheme==='function') applyTheme();
      }catch(err){}
      try{
        document.querySelectorAll('.sh-theme-btn,[data-act="theme"]').forEach(function(b){
          var tt=b.getAttribute('data-t');
          if(tt) b.classList.toggle('on', tt===id);
        });
      }catch(err){}
      try{
        var modal=document.getElementById('shNavModal');
        if(modal) modal.style.display='none';
        var tp=document.getElementById('shThemePanel');
        if(tp) tp.style.display='none';
      }catch(err){}
      try{ if(typeof showToast==='function') showToast('تم عوض شد'); }catch(err){}
      try{ if(typeof schedulePush==='function') schedulePush(); }catch(err){}
    }, true);
  }catch(e){}

  function ensureMascot(){
    try{
      if(window.__sarinaKawaii){
        var id=window.__sarinaKawaii.getId();
        if(!id){ window.__sarinaKawaii.setId('pink'); id='pink'; }
        var html=window.__sarinaKawaii.html(id);
        document.querySelectorAll('#shMascotBtn, .sh-mascot, .fun-hero .mascot, .hero .mascot, .mascot').forEach(function(el){
          if(!el.querySelector('.kw-svg')) el.innerHTML=html;
        });
        document.querySelectorAll('[data-special="mascot"] .tab-icon').forEach(function(el){
          if(!el.querySelector('.kw-svg')) el.innerHTML=html;
        });
      }
    }catch(e){}
  }
  if(typeof render==='function' && !render.__fix62){
    var _r=render;
    render=function(){
      var out=_r.apply(this,arguments);
      setTimeout(ensureMascot, 40);
      return out;
    };
    render.__fix62=true;
  }
  setTimeout(ensureMascot, 300);
  setTimeout(ensureMascot, 900);
  setTimeout(ensureMascot, 2000);
  console.log('fix-theme-mascot-v62 active');
})();
