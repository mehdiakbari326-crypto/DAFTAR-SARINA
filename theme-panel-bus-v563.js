/* theme-panel-bus-v563.2: single emit path via onHub only (no dual document events)
 * Only wraps manager openHubOnce; hub.open is called by manager so not double-wrapped.
 */
(function(){
  if (window.__themePanelBus563v2) return;
  window.__themePanelBus563v2 = true;
  window.__themePanelBus563 = true;

  var listeners = [];
  var lastOpen = 0;
  var emitLock = false;

  function emit(kind, detail){
    // debounce: one emit per open cycle
    if (emitLock) return;
    emitLock = true;
    setTimeout(function(){ emitLock = false; }, 350);

    var payload = detail || {};
    payload.kind = kind || 'open';
    payload.at = Date.now();
    payload.openCount = window.__themeHubOpenCount || 0;
    lastOpen = payload.openCount;
    for (var i = 0; i < listeners.length; i++) {
      try { listeners[i](payload); } catch (e) {}
    }
    // NOTE: intentionally NO document.dispatchEvent — consumers must use onHub only
  }

  function onHub(fn){
    if (typeof fn !== 'function') return function(){};
    listeners.push(fn);
    return function off(){
      var i = listeners.indexOf(fn);
      if (i >= 0) listeners.splice(i, 1);
    };
  }

  // Sole open path: manager.openHubOnce (which calls hub.open internally)
  try {
    var api = window.__themeManager554api;
    if (api && typeof api.openHubOnce === 'function' && !api.openHubOnce.__bus563v2) {
      var _open = api.openHubOnce;
      api.openHubOnce = function(){
        var before = window.__themeHubOpenCount || 0;
        var out = _open.apply(this, arguments);
        setTimeout(function(){
          var after = window.__themeHubOpenCount || 0;
          if (after !== before || after !== lastOpen) {
            emit('open');
          }
        }, 40);
        return out;
      };
      api.openHubOnce.__bus563v2 = true;
    }
  } catch (e) {}

  // Fallback watch only if manager not present
  document.addEventListener('click', function(e){
    var t = e.target && e.target.closest && e.target.closest('[data-special="theme"], #shThemeOpen');
    if (!t) return;
    setTimeout(function(){
      try {
        var c = window.__themeHubOpenCount || 0;
        if (c !== lastOpen) emit('open');
      } catch (err) {}
    }, 80);
  }, true);

  window.__themePanelBus563api = {
    onHub: onHub,
    emit: emit,
    _test: { listeners: function(){ return listeners.length; }, lastOpen: function(){ return lastOpen; } }
  };
  console.log('theme-panel-bus-v563.2 active (single onHub emit, debounced)');
})();
