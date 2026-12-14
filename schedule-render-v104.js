/* schedule-render-v104
 * Single coalesce point for render() — does NOT touch sync/cloud.
 * - Multiple render() calls within ~48ms become one paint
 * - window.scheduleRender(reason?, force?)
 * - window.scheduleRender.now() for rare sync path
 * Load LAST so this wraps the full post-render chain.
 */
(function(){
  if (window.__scheduleRender104) return;
  window.__scheduleRender104 = true;

  var DEBOUNCE_MS = 48;
  var pending = false;
  var pendingForce = false;
  var timer = 0;
  var raf = 0;
  var core = null;
  var stats = { scheduled: 0, ran: 0, coalesced: 0 };

  function invokeCore(){
    if (typeof core !== 'function') return;
    var force = pendingForce;
    pendingForce = false;
    stats.ran++;
    try{
      if (force) {
        try { window.__sarinaForceRender = true; } catch(e){}
      }
      return core.apply(null, arguments);
    } finally {
      try { window.__sarinaForceRender = false; } catch(e){}
    }
  }

  function flush(){
    pending = false;
    timer = 0;
    raf = 0;
    invokeCore();
  }

  function schedule(force){
    if (force) pendingForce = true;
    stats.scheduled++;
    if (pending) {
      stats.coalesced++;
      return;
    }
    pending = true;
    if (timer) clearTimeout(timer);
    timer = setTimeout(function(){
      timer = 0;
      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(function(){
        raf = 0;
        flush();
      });
    }, DEBOUNCE_MS);
  }

  function scheduledRender(){
    schedule(false);
  }
  scheduledRender.__sched104 = true;
  scheduledRender.now = function(){
    if (timer) { clearTimeout(timer); timer = 0; }
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    pending = false;
    pendingForce = true;
    flush();
  };

  function patch(){
    if (typeof render !== 'function') return false;
    if (render.__sched104) return true;
    core = render;
    render = scheduledRender;
    window.scheduleRender = function(reason, force){
      if (typeof reason === 'boolean' && force === undefined) force = reason;
      schedule(!!force);
    };
    window.scheduleRender.now = scheduledRender.now;
    window.scheduleRender.stats = stats;
    return true;
  }

  var n = 0;
  (function boot(){
    n++;
    if (patch()) {
      try { console.log('schedule-render-v104 active'); } catch(e){}
      return;
    }
    if (n < 80) setTimeout(boot, 50);
  })();
})();
