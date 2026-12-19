/* theme-hub-patch-v550: decor/anim without full openHub rebuild */
(function(){
  if (window.__themeHubPatch550) return;
  window.__themeHubPatch550 = true;

  function refreshSelectionUi(){
    try{
      var root = document.getElementById('themeHub546') || document.getElementById('shThemePanel') || document.getElementById('themeHubHost546');
      if (!root) return;
      var decor = localStorage.getItem('sarina-theme-decor') || 'none';
      var anim = localStorage.getItem('sarina-theme-anim') || 'low';
      root.querySelectorAll('[data-act="theme-decor"]').forEach(function(b){
        b.classList.toggle('on', b.getAttribute('data-d') === decor);
      });
      root.querySelectorAll('[data-act="theme-anim"]').forEach(function(b){
        b.classList.toggle('on', b.getAttribute('data-a') === anim);
      });
      var tid = (typeof S !== 'undefined' && S && S.theme) || localStorage.getItem('sarina-theme') || '';
      root.querySelectorAll('[data-act="theme-pick"]').forEach(function(b){
        b.classList.toggle('on', b.getAttribute('data-t') === tid);
      });
    }catch(e){}
  }

  document.addEventListener('click', function(e){
    var t = e.target && e.target.closest && e.target.closest('[data-act]');
    if (!t) return;
    var act = t.getAttribute('data-act');
    if (act !== 'theme-decor' && act !== 'theme-anim') return;

    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();

    try{
      if (act === 'theme-decor') {
        var d = t.getAttribute('data-d') || 'none';
        try{ localStorage.setItem('sarina-theme-decor', d); }catch(err){}
        if (window.__themeCustom547api && window.__themeCustom547api.writePrefs) {
          var p = window.__themeCustom547api.readPrefs();
          p.decor = d;
          window.__themeCustom547api.writePrefs(p, { save: false });
          window.__themeCustom547api.apply();
          if (window.__themeCustom547api._test && window.__themeCustom547api._test.schedulePersist)
            window.__themeCustom547api._test.schedulePersist();
        }
      }
      if (act === 'theme-anim') {
        var a = t.getAttribute('data-a') || 'low';
        try{ localStorage.setItem('sarina-theme-anim', a); }catch(err){}
        if (window.__themeCustom547api && window.__themeCustom547api.writePrefs) {
          var p2 = window.__themeCustom547api.readPrefs();
          p2.anim = a;
          window.__themeCustom547api.writePrefs(p2, { save: false });
          window.__themeCustom547api.apply();
          if (window.__themeCustom547api._test && window.__themeCustom547api._test.schedulePersist)
            window.__themeCustom547api._test.schedulePersist();
        }
        try{ document.body.setAttribute('data-anim', a); }catch(err){}
      }
    }catch(err){}
    refreshSelectionUi();
  }, true);

  window.__themeHubPatch550api = { refresh: refreshSelectionUi };
  console.log('theme-hub-patch-v550 active');
})();
