/* theme-panel-bus-v563: single event bus for theme hub open/refresh
 * Replaces independent setInterval polling in studio/unify/personal.
 */
(function(){
  if (window.__themePanelBus563) return;
  window.__themePanelBus563 = true;

  var listeners = [];
  var lastOpen = 0;

  function emit(kind, detail){
    var payload = detail || {};
    payload.kind = kind || 'open';
    payload.at = Date.now();
    payload.openCount = window.__themeHubOpenCount || 0;
    for (var i = 0; i < listeners.length; i++) {
      try { listeners[i](payload); } catch (e) {}
    }
    try {
      document.dispatchEvent(new CustomEvent('sarina-theme-hub', { detail: payload }));
    } catch (e) {}
  }

  function onHub(fn){
    if (typeof fn !== 'function') return function(){};
    listeners.push(fn);
    return function off(){
      var i = listeners.indexOf(fn);
      if (i >= 0) listeners.splice(i, 1);
    };
  }

  // Wrap manager openHubOnce so open increments also notify subscribers
  try {
    var api = window.__themeManager554api;
    if (api && typeof api.openHubOnce === 'function' && !api.openHubOnce.__bus563) {
      var _open = api.openHubOnce;
      api.openHubOnce = function(){
        var before = window.__themeHubOpenCount || 0;
        var out = _open.apply(this, arguments);
        setTimeout(function(){
          var after = window.__themeHubOpenCount || 0;
          if (after !== before || after !== lastOpen) {
            lastOpen = after;
            emit('open');
          }
        }, 30);
        return out;
      };
      api.openHubOnce.__bus563 = true;
    }
  } catch (e) {}

  // Also wrap hub api.open if present
  try {
    var hub = window.__themeHub546api;
    if (hub && typeof hub.open === 'function' && !hub.open.__bus563) {
      var _hopen = hub.open;
      hub.open = function(){
        var out = _hopen.apply(this, arguments);
        setTimeout(function(){ emit('open'); }, 40);
        return out;
      };
      hub.open.__bus563 = true;
    }
  } catch (e) {}

  // One lightweight check only while document visible — not every module
  var tickTimer = null;
  function scheduleWatch(){
    if (tickTimer) return;
    tickTimer = setTimeout(function(){
      tickTimer = null;
      try {
        var c = window.__themeHubOpenCount || 0;
        if (c !== lastOpen) {
          lastOpen = c;
          emit('open');
        }
      } catch (e) {}
    }, 120);
  }
  document.addEventListener('click', function(e){
    var t = e.target && e.target.closest && e.target.closest('[data-special="theme"], #shThemeOpen');
    if (t) scheduleWatch();
  }, true);

  window.__themePanelBus563api = {
    onHub: onHub,
    emit: emit
  };
  console.log('theme-panel-bus-v563 active (single hub event bus)');
})();
