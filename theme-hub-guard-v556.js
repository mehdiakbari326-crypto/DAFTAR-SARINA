/* theme-hub-guard-v556: prevent render rebuild of theme panel; count opens */
(function(){
  if (window.__themeHubGuard556) return;
  window.__themeHubGuard556 = true;

  function patch(){
    var api = window.__themeHub546api;
    if (!api || typeof api.open !== 'function') return false;
    if (api.open.__guard556) return true;

    var orig = api.open;
    api.open = function(opts){
      opts = opts || {};
      try{ window.__themeHubOpenCount = (window.__themeHubOpenCount || 0) + 1; }catch(e){}
      var panel = document.getElementById('shThemePanel');
      var host = document.getElementById('themeHubHost546');
      var built = (panel && panel.dataset && panel.dataset.themeHub546 && panel.querySelector('#themeHub546'))
        || (host && host.querySelector && host.querySelector('#themeHub546'));
      if (built && !opts.force) {
        try{
          if (panel) panel.style.display = 'block';
          if (host) host.style.display = 'block';
          document.body.classList.add('theme-hub-open');
        }catch(e){}
        try{
          if (typeof api.apply === 'function') api.apply(api.getThemeId ? api.getThemeId() : 'princess', { save: false });
        }catch(e){}
        return;
      }
      return orig.call(api, opts);
    };
    api.open.__guard556 = true;

    try{
      if (typeof render === 'function' && !render.__hubGuard556) {
        var _r = render;
        render = function(){
          var out = _r.apply(this, arguments);
          return out;
        };
        render.__hubGuard556 = true;
      }
    }catch(e){}
    return true;
  }

  var n = 0;
  (function tick(){
    if (patch() || ++n > 40) return;
    setTimeout(tick, 120);
  })();
  console.log('theme-hub-guard-v556 active');
})();
