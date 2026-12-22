/* theme-manager-v554.3: sole owner of theme open/pick + panel state machine */
(function(){
  if (window.__themeManager554v3) return;
  window.__themeManager554v3 = true;
  window.__themeManager554 = true;
  window.__themeManager553 = true;

  var ALLOWED = {
    princess:1, galaxy:1, rainbow:1, garden:1, ocean:1, strawberry:1, winter:1, sunset:1
  };
  var LEGACY_MAP = {
    unicorn:'princess', candy:'strawberry', mint:'garden', lavender:'galaxy',
    forest:'garden', sky:'ocean', peach:'sunset', berry:'strawberry'
  };

  // Panel state machine: closed | opening | open | closing
  var panelState = 'closed';
  var stateAt = 0;

  function setPanelState(next){
    panelState = next;
    stateAt = Date.now();
    try{ window.__themePanelState = next; }catch(e){}
  }

  function getPanelState(){ return panelState; }

  function normalizeThemeId(id){
    id = String(id || '').trim();
    if (ALLOWED[id]) return id;
    if (LEGACY_MAP[id]) return LEGACY_MAP[id];
    if (id) return 'princess';
    return 'princess';
  }

  function stripMascotUi(){
    try{
      var sels = ['[data-special="mascot"]','#shMascotOpen','#shMascotBtn','#shMascotPanel','.sh-mascot','.sh-pick-mascot','[data-act="mascot"]','[data-v="mascot"]','.mascot-wrap','.mascot-chip','#mascotTab'];
      document.querySelectorAll(sels.join(',')).forEach(function(el){
        try{ if (el && el.parentNode) el.parentNode.removeChild(el); }
        catch(e){ try{ el.style.display='none'; el.setAttribute('hidden',''); }catch(err){} }
      });
      document.querySelectorAll('#mainTabs button, .fun-tabs button, .tabs button').forEach(function(b){
        var lab = (b.textContent || '') + ' ' + (b.getAttribute('aria-label')||'');
        if (lab.indexOf('\u0645\u0627\u0633\u06a9\u0648\u062a') >= 0 || b.getAttribute('data-v') === 'mascot' || b.getAttribute('data-act')==='mascot') {
          try{ if (b.parentNode) b.parentNode.removeChild(b); }catch(e){}
        }
      });
      try{ document.body.classList.remove('mascot-open','has-mascot'); }catch(e){}
    }catch(e){}
  }

  function releaseHubLock(){
    try{
      window.__themeHubOpenLock = false;
      window.__themeHubOpenLockAt = 0;
    }catch(e){}
    if (panelState === 'opening' || panelState === 'closing') {
      setPanelState(isHubPanelVisible() ? 'open' : 'closed');
    }
  }

  function isHubPanelVisible(){
    try{
      var panel = document.getElementById('shThemePanel');
      if (panel) {
        var d = (panel.style && panel.style.display) || '';
        if (d === 'none') return false;
        if (panel.hidden === true) return false;
        if (d === 'block' || d === 'flex') return true;
        if (panel.offsetParent) return true;
        if (panel.getClientRects && panel.getClientRects().length) return true;
      }
      var host = document.getElementById('themeHubHost546');
      if (host) {
        var hd = (host.style && host.style.display) || '';
        if (hd === 'none') return false;
        if (hd === 'block' || hd === 'flex') return true;
        if (host.offsetParent) return true;
      }
      if (document.body && document.body.classList.contains('theme-hub-open')) {
        if (panel && panel.style.display !== 'none') return true;
        if (host && host.style.display !== 'none') return true;
      }
    }catch(e){}
    return false;
  }

  function notifyClose(){
    try{
      if (window.__themePanelBus563api && typeof window.__themePanelBus563api.emit === 'function') {
        window.__themePanelBus563api.emit('close');
      }
    }catch(e){}
    try{
      if (window.__themeDevice564api && typeof window.__themeDevice564api.reapplyDeviceOverlay === 'function') {
        window.__themeDevice564api.reapplyDeviceOverlay('hub-close');
      }
    }catch(e){}
  }

  function closeHubOnce(){
    if (panelState === 'closing' || panelState === 'closed') {
      if (!isHubPanelVisible()) {
        setPanelState('closed');
        releaseHubLock();
        return;
      }
    }
    setPanelState('closing');
    try{
      var api = window.__themeHub546api;
      if (api && typeof api.close === 'function') api.close();
      else {
        var panel = document.getElementById('shThemePanel');
        if (panel) panel.style.display = 'none';
        var host = document.getElementById('themeHubHost546');
        if (host) host.style.display = 'none';
        if (document.body) document.body.classList.remove('theme-hub-open');
      }
    }catch(e){}
    releaseHubLock();
    setPanelState('closed');
    notifyClose();
  }

  function openHubOnce(){
    try{
      var now = Date.now();

      // State machine guards
      if (panelState === 'opening') return;
      if (panelState === 'open' && isHubPanelVisible()) return;
      if (panelState === 'closing' && (now - stateAt) < 300) return;

      if (window.__themeHubOpenLock) {
        var lockAt = Number(window.__themeHubOpenLockAt) || 0;
        var age = now - lockAt;
        // Hard debounce: ignore rapid double taps
        if (age < 400) return;
        // If panel is visibly open, do not re-enter
        if (isHubPanelVisible()) {
          setPanelState('open');
          return;
        }
        // Stuck lock with closed panel — recover
        releaseHubLock();
      }

      setPanelState('opening');
      window.__themeHubOpenLock = true;
      window.__themeHubOpenLockAt = now;

      // Safety: never leave permanent lock
      setTimeout(function(){
        try{
          if (!isHubPanelVisible()) {
            releaseHubLock();
            setPanelState('closed');
          } else {
            setPanelState('open');
          }
        }catch(e){ releaseHubLock(); setPanelState('closed'); }
      }, 900);

      try{ window.__themeHubOpenCount = (window.__themeHubOpenCount || 0) + 1; }catch(e){}

      var api = window.__themeHub546api;
      if (api && typeof api.open === 'function') {
        try{ api.open({ force: false }); }
        catch(err){ releaseHubLock(); setPanelState('closed'); return; }
        try{
          var panel = document.getElementById('shThemePanel');
          if (panel) {
            panel.style.display = 'block';
            panel.style.visibility = 'visible';
            panel.style.opacity = '1';
            panel.style.pointerEvents = 'auto';
            panel.style.maxHeight = 'min(78vh, 720px)';
            panel.style.overflowY = 'auto';
            panel.style.webkitOverflowScrolling = 'touch';
            try{ panel.hidden = false; }catch(e2){}
          }
          if (document.body) document.body.classList.add('theme-hub-open');
        }catch(e){}
        setTimeout(function(){
          try{
            if (!isHubPanelVisible()) {
              releaseHubLock();
              setPanelState('closed');
            } else {
              setPanelState('open');
              releaseHubLock(); // non-sticky: allow re-open later
            }
          }catch(e){ releaseHubLock(); setPanelState('closed'); }
        }, 200);
        return;
      }
      try{
        var panel2 = document.getElementById('shThemePanel');
        if (panel2) {
          panel2.style.display = 'block';
          panel2.style.pointerEvents = 'auto';
          if (document.body) document.body.classList.add('theme-hub-open');
        }
      }catch(e){}
      setPanelState(isHubPanelVisible() ? 'open' : 'closed');
      releaseHubLock();
    }catch(e){
      releaseHubLock();
      setPanelState('closed');
    }
  }

  // Sole owner of theme open + pick listeners
  document.addEventListener('click', function(e){
    var t = e.target && e.target.closest && e.target.closest('[data-act], [data-special], button, a, #shThemeOpen, #shMascotOpen, #shMascotBtn');
    if (!t) return;

    if (t.id === 'shMascotOpen' || t.id === 'shMascotBtn' ||
        t.getAttribute('data-special') === 'mascot' || t.getAttribute('data-act') === 'mascot' ||
        (t.classList && (t.classList.contains('sh-mascot') || t.classList.contains('sh-pick-mascot')))) {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      stripMascotUi();
      return;
    }

    if (t.id === 'shThemeOpen' || t.getAttribute('data-special') === 'theme' || t.getAttribute('data-act') === 'theme-open') {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      openHubOnce();
      return;
    }

    var act = t.getAttribute('data-act');
    if (act === 'theme-pick' || act === 'theme') {
      var tid = normalizeThemeId(t.getAttribute('data-theme') || t.getAttribute('data-id') || t.getAttribute('data-t') || t.getAttribute('data-v') || '');
      if (tid) {
        try{
          if (window.__themeHub546api && typeof window.__themeHub546api.apply === 'function') {
            window.__themeHub546api.apply(tid, { save: true });
          } else {
            if (typeof S !== 'undefined' && S) S.theme = tid;
            document.documentElement.setAttribute('data-theme', tid);
            localStorage.setItem('sarina-theme', tid);
          }
        }catch(err){}
        // Keep hub open after pick; only release sticky open lock
        try{ releaseHubLock(); }catch(err){}
        setPanelState('open');
      }
    }

    if (act === 'theme-close') {
      try{ closeHubOnce(); }catch(err){ releaseHubLock(); }
    }
  }, true);

  try{
    if (typeof MutationObserver !== 'undefined') {
      var obs = new MutationObserver(function(){
        var p = document.getElementById('shThemePanel');
        if (p && p.style.display !== 'none' && p.querySelector('.sh-theme-btn') && !p.closest('#themeHub546') && !p.querySelector('#themeHub546')) {
          p.style.display = 'none';
          p.innerHTML = '';
        }
        // Sync state with DOM
        try{
          if (panelState === 'open' && !isHubPanelVisible()) setPanelState('closed');
          if (panelState === 'closed' && isHubPanelVisible()) setPanelState('open');
        }catch(e){}
      });
      var host = document.getElementById('app') || document.body;
      if (host) obs.observe(host, { childList: true, subtree: true, attributes: true, attributeFilter: ['style','class'] });
    }
  }catch(e){}

  try{
    var cur = (typeof S !== 'undefined' && S && S.theme) || localStorage.getItem('sarina-theme') || '';
    var n = normalizeThemeId(cur || 'princess');
    if (cur && n !== cur) {
      try{ if (typeof S !== 'undefined' && S) S.theme = n; }catch(e){}
      try{ localStorage.setItem('sarina-theme', n); }catch(e){}
      try{ document.documentElement.setAttribute('data-theme', n); }catch(e){}
    }
  }catch(e){}

  try{
    if (typeof render === 'function' && !render.__tm554) {
      var _r = render;
      render = function(){
        var out = _r.apply(this, arguments);
        setTimeout(stripMascotUi, 30);
        setTimeout(stripMascotUi, 150);
        return out;
      };
      render.__tm554 = true;
    }
  }catch(e){}

  setTimeout(stripMascotUi, 200);
  setTimeout(stripMascotUi, 800);
  setTimeout(stripMascotUi, 2500);
  setTimeout(stripMascotUi, 6000);

  // Stuck-lock recovery via chained timeouts (vm/test safe)
  function scheduleLockWatch(n){
    if (n > 12) return;
    setTimeout(function(){
      try{
        if (window.__themeHubOpenLock && !isHubPanelVisible()) {
          var age = Date.now() - (Number(window.__themeHubOpenLockAt) || 0);
          if (age > 1500) {
            releaseHubLock();
            setPanelState('closed');
          }
        }
      }catch(e){}
      scheduleLockWatch(n + 1);
    }, 2000);
  }
  scheduleLockWatch(0);
  setPanelState('closed');

  window.__themeManager554api = {
    normalizeThemeId: normalizeThemeId,
    stripMascotUi: stripMascotUi,
    openHubOnce: openHubOnce,
    closeHubOnce: closeHubOnce,
    releaseHubLock: releaseHubLock,
    isHubPanelVisible: isHubPanelVisible,
    getPanelState: getPanelState,
    allowed: ALLOWED
  };
  window.__themeManager553api = window.__themeManager554api;
  console.log('theme-manager-v554.3 active (state machine + sole open/pick owner)');
})();
