/* no-jump-v108 — hard anti-jump for full DOM rebuilds
 * - freeze document height + restore scrollY around every real render
 * - after mark/claim: skip delayed full renders when partial patch worked
 * - stop money/settings inject from shifting scroll
 * Does not change sync/cloud logic.
 */
(function(){
  if (window.__noJump108) return;
  window.__noJump108 = true;

  var lastY = 0;
  var lastTouchY = 0;
  var freezeUntil = 0;
  var rendering = false;

  function yNow(){
    try{ return window.scrollY || document.documentElement.scrollTop || 0; }catch(e){ return 0; }
  }
  function setY(y){
    try{ window.scrollTo(0, y); }catch(e){}
    try{ document.documentElement.scrollTop = y; document.body.scrollTop = y; }catch(e){}
  }
  function remember(){
    lastY = yNow();
    lastTouchY = lastY;
  }

  function freezeHeight(){
    try{
      var h = Math.max(
        document.documentElement.scrollHeight,
        document.body.scrollHeight,
        window.innerHeight || 0
      );
      document.documentElement.style.minHeight = h + 'px';
      document.body.style.minHeight = h + 'px';
    }catch(e){}
  }
  function unfreezeHeight(){
    try{
      document.documentElement.style.minHeight = '';
      document.body.style.minHeight = '';
    }catch(e){}
  }

  function restore(y){
    setY(y);
    requestAnimationFrame(function(){
      setY(y);
      requestAnimationFrame(function(){
        setY(y);
        unfreezeHeight();
      });
    });
  }

  function css(){
    if (document.getElementById('no-jump-v108-css')) return;
    var st = document.createElement('style');
    st.id = 'no-jump-v108-css';
    st.textContent = [
      'html,body,#app,.shell,main{overflow-anchor:none!important;scroll-behavior:auto!important}',
      'body.nj-freeze main, body.nj-freeze .shell{overflow-anchor:none!important}',
      'button.ok,button.no,[data-act="mark"],[data-act="mark-beh"]{transform:none!important}'
    ].join('');
    document.head.appendChild(st);
  }

  function patchRender(){
    if (typeof render !== 'function') return false;
    if (render.__noJump108) return true;
    var core = render;
    function wrapped(){
      if (rendering) return;
      try{
        if (window.__sarinaSkipNextRender && Date.now() < freezeUntil) {
          window.__sarinaSkipNextRender = false;
          restore(lastY || lastTouchY);
          return;
        }
      }catch(e){}

      var y = yNow();
      if (y > 0) lastY = y;
      else if (lastTouchY > 0) y = lastTouchY;
      else y = lastY;

      rendering = true;
      freezeHeight();
      try{ document.body.classList.add('nj-freeze'); }catch(e){}
      var out;
      try{
        out = core.apply(this, arguments);
      } finally {
        rendering = false;
        restore(y);
        setTimeout(function(){ restore(y); }, 30);
        setTimeout(function(){
          restore(y);
          try{ document.body.classList.remove('nj-freeze'); }catch(e){}
        }, 120);
      }
      return out;
    }
    wrapped.__noJump108 = true;
    try{
      if (core.__sched104) wrapped.__sched104 = true;
      if (core.now) wrapped.now = core.now;
    }catch(e){}
    render = wrapped;
    return true;
  }

  function armFromMark(){
    remember();
    freezeUntil = Date.now() + 2500;
    try{ window.__sarinaSkipNextRender = true; }catch(e){}
    try{ window.__sarinaMarkLockUntil = Math.max(window.__sarinaMarkLockUntil || 0, freezeUntil); }catch(e){}
  }

  document.addEventListener('click', function(e){
    var t = e.target && e.target.closest && e.target.closest('[data-act]');
    if (!t) return;
    var a = t.getAttribute('data-act');
    if (a === 'mark' || a === 'mark-beh' || a === 'claim' || a === 'log-health' ||
        a === 'approve' || a === 'reject' || a === 'approve-all' || a === 'reject-all') {
      armFromMark();
    }
  }, true);

  document.addEventListener('touchstart', function(){ remember(); }, {passive:true, capture:true});
  document.addEventListener('scroll', function(){
    if (!rendering && Date.now() > freezeUntil) remember();
  }, {passive:true});

  function guardMoneyPaint(){
    try{
      var el = document.getElementById('moneyBank107');
      if (!el) return;
      var y = yNow();
      setTimeout(function(){ setY(y); }, 0);
    }catch(e){}
  }

  try{
    var app = document.getElementById('app');
    if (app && !app.__njObs) {
      var obs = new MutationObserver(function(){
        if (Date.now() < freezeUntil || rendering) {
          var y = lastY || lastTouchY;
          setY(y);
          requestAnimationFrame(function(){ setY(y); });
        }
        guardMoneyPaint();
      });
      obs.observe(app, {childList:true, subtree:true});
      app.__njObs = obs;
    }
  }catch(e){}

  css();
  var n = 0;
  (function boot(){
    n++;
    patchRender();
    if (n < 60) setTimeout(boot, 80);
  })();

  console.log('no-jump-v108 active');
})();
