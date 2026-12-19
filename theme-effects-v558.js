/* theme-effects-v558.2: thin bridge — visual engine is theme-custom only */
(function(){
  if (window.__themeEffects558v2) return;
  window.__themeEffects558v2 = true;
  window.__themeEffects558 = true;

  function visualOnly(){
    try{
      var api = window.__themeCustom547api;
      if (api && typeof api.applyVisual === 'function') {
        // restore appearance only — do NOT rewrite metadata
        var p = (api.readPrefs && api.readPrefs()) || null;
        api.applyVisual(p);
      }
    }catch(e){}
  }

  function userSet(key, val){
    try{
      var api = window.__themeCustom547api;
      if (api && typeof api.setPref === 'function') {
        api.setPref(key, val);
        return;
      }
      if (key === 'decor') localStorage.setItem('sarina-theme-decor', val || 'none');
      if (key === 'anim') localStorage.setItem('sarina-theme-anim', val || 'low');
      visualOnly();
    }catch(e){}
  }

  document.addEventListener('click', function(e){
    var t = e.target && e.target.closest && e.target.closest('[data-act]');
    if (!t) return;
    var act = t.getAttribute('data-act');
    if (act === 'theme-decor' || act === 'theme-anim') {
      if (window.__themeCustom547api && typeof window.__themeCustom547api.setPref === 'function') return;
      if (act === 'theme-decor') userSet('decor', t.getAttribute('data-d') || 'none');
      if (act === 'theme-anim') userSet('anim', t.getAttribute('data-a') || 'low');
    }
  }, true);

  setTimeout(visualOnly, 400);
  setTimeout(visualOnly, 1400);

  window.__themeEffects558api = {
    applyEffects: function(decor, anim){
      if (decor != null) userSet('decor', decor);
      if (anim != null) userSet('anim', anim);
      if (decor == null && anim == null) visualOnly();
    },
    visualOnly: visualOnly
  };
  console.log('theme-effects-v558.2 active (bridge only; custom is visual engine)');
})();
