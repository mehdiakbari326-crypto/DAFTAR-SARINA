/* theme-effects-v558: ensure decor/anim apply visual effects + persist */
(function(){
  if (window.__themeEffects558) return;
  window.__themeEffects558 = true;

  var DECOR_BG = {
    none: '',
    stars: 'radial-gradient(circle at 20% 30%, rgba(255,215,0,.35) 0 2px, transparent 3px), radial-gradient(circle at 70% 60%, rgba(255,255,255,.4) 0 1.5px, transparent 2px)',
    hearts: 'radial-gradient(circle at 25% 25%, rgba(255,105,180,.3) 0 3px, transparent 4px), radial-gradient(circle at 75% 55%, rgba(255,20,147,.25) 0 2.5px, transparent 3px)',
    clouds: 'radial-gradient(circle at 30% 40%, rgba(200,220,255,.35) 0 12px, transparent 13px)',
    flowers: 'radial-gradient(circle at 20% 50%, rgba(255,182,193,.35) 0 4px, transparent 5px)',
    rainbow: 'linear-gradient(135deg, rgba(244,114,182,.12), rgba(167,139,250,.12), rgba(56,189,248,.12), rgba(74,222,128,.12))'
  };

  function applyEffects(decor, anim){
    try{
      decor = decor || localStorage.getItem('sarina-theme-decor') || 'none';
      anim = anim || localStorage.getItem('sarina-theme-anim') || 'low';
      if (document.body) {
        document.body.setAttribute('data-decor', decor);
        document.body.setAttribute('data-anim', anim);
      }
      var layer = document.getElementById('themeDecorLayer');
      if (!layer) {
        layer = document.createElement('div');
        layer.id = 'themeDecorLayer';
        layer.style.cssText = 'pointer-events:none;position:fixed;inset:0;z-index:1;opacity:.45';
        document.body.appendChild(layer);
      }
      var pat = DECOR_BG[decor] || '';
      layer.style.backgroundImage = pat || 'none';
      layer.style.display = (!pat || decor === 'none') ? 'none' : 'block';
      if (typeof S !== 'undefined' && S) {
        S.themePrefs = S.themePrefs || {};
        S.themePrefs.decor = decor;
        S.themePrefs.anim = anim;
        S._fieldMeta = S._fieldMeta || {};
        S._fieldMeta.themePrefs = { at: Date.now(), eventId: 'tp-'+Date.now().toString(36) };
      }
      localStorage.setItem('sarina-theme-decor', decor);
      localStorage.setItem('sarina-theme-anim', anim);
      try{
        var c547 = window.__themeCustom547api;
        if (c547 && typeof c547.applyVisual === 'function') c547.applyVisual(S && S.themePrefs);
      }catch(e){}
    }catch(e){}
  }

  document.addEventListener('click', function(e){
    var t = e.target && e.target.closest && e.target.closest('[data-act]');
    if (!t) return;
    var act = t.getAttribute('data-act');
    if (act === 'theme-decor') {
      applyEffects(t.getAttribute('data-d') || 'none', null);
    }
    if (act === 'theme-anim') {
      applyEffects(null, t.getAttribute('data-a') || 'low');
    }
    if (act === 'theme-save') {
      applyEffects(null, null);
    }
  }, true);

  setTimeout(function(){ applyEffects(null, null); }, 300);
  setTimeout(function(){ applyEffects(null, null); }, 1200);

  function patchHub(){
    var api = window.__themeHub546api;
    if (!api) return false;
    if (api.applyEffects) return true;
    api.applyEffects = function(){ applyEffects(null, null); };
    return true;
  }
  var n=0; (function tick(){ if(patchHub()||++n>30) return; setTimeout(tick,150); })();

  window.__themeEffects558api = { applyEffects: applyEffects };
  console.log('theme-effects-v558 active');
})();
