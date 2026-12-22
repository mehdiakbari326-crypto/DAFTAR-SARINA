/* theme-manager-v554.6: sole owner + final appearance coordinator
 * Order: 1) family theme id  2) device overlay prefs (only if meaningful)
 */
(function(){
  if (window.__themeManager554v6) return;
  window.__themeManager554v6 = true;
  window.__themeManager554 = true;
  window.__themeManager553 = true;

  var ALLOWED = {
    princess:1, galaxy:1, rainbow:1, garden:1, ocean:1, strawberry:1, winter:1, sunset:1
  };
  var LEGACY_MAP = {
    unicorn:'princess', candy:'strawberry', mint:'garden', lavender:'galaxy',
    forest:'garden', sky:'ocean', peach:'sunset', berry:'strawberry'
  };

  var panelState = 'closed';
  var stateAt = 0;
  var lastFinalApplyAt = 0;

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
  }

  function isHubPanelVisible(){
    try{
      var bodyOpen = !!(document.body && document.body.classList.contains('theme-hub-open'));
      var panel = document.getElementById('shThemePanel');
      var host = document.getElementById('themeHubHost546');

      function elVisible(el){
        if (!el) return false;
        if (el.hidden === true) return false;
        var d = (el.style && el.style.display) || '';
        if (d === 'none') return false;
        if (d === 'block' || d === 'flex') return true;
        try{
          if (typeof getComputedStyle === 'function') {
            var cs = getComputedStyle(el);
            if (cs && (cs.display === 'none' || cs.visibility === 'hidden')) return false;
            if (cs && (cs.display === 'block' || cs.display === 'flex')) return true;
          }
        }catch(e){}
        try{
          if (el.offsetParent) return true;
          if (el.getClientRects && el.getClientRects().length) return true;
        }catch(e){}
        return false;
      }

      var panelVis = elVisible(panel);
      var hostVis = elVisible(host);
      var hasHub = false;
      try{
        if (panel && panel.querySelector && panel.querySelector('#themeHub546')) hasHub = true;
        if (host && host.querySelector && host.querySelector('#themeHub546')) hasHub = true;
      }catch(e){}

      // Prefer state machine agreement with body class
      if (panelState === 'closed' && !bodyOpen) return false;
      if (bodyOpen && (panelVis || hostVis)) return true;
      if (!bodyOpen) return false;
      if (bodyOpen && hasHub) return true;
    }catch(e){}
    return false;
  }

  function applyFinalAppearance(reason, forceThemeId){
    try{
      var now = Date.now();
      var forced = forceThemeId != null && forceThemeId !== '';
      var isPick = !!(reason && String(reason).indexOf('pick') === 0);
      if (!forced && !isPick && (now - lastFinalApplyAt < 80)) return;
      lastFinalApplyAt = now;

      var tid = normalizeThemeId(
        forced ? forceThemeId :
        ((typeof S !== 'undefined' && S && S.theme) ||
          localStorage.getItem('sarina-theme') ||
          'princess')
      );

      var hub = window.__themeHub546api;
      if (hub && typeof hub.applyVisual === 'function') {
        hub.applyVisual(tid);
      } else {
        try{
          document.documentElement.setAttribute('data-theme', tid);
          if (document.body) document.body.setAttribute('data-theme', tid);
        }catch(e){}
      }

      // Device overlay ONLY when meaningful marks (never default wipe)
      var dev = window.__themeDevice564api;
      if (dev) {
        var d = dev.read ? dev.read() : null;
        var marks = d && dev.hasDeviceMarks && dev.hasDeviceMarks(d);
        if (marks) {
          if (typeof dev.applyOverlayPrefs === 'function') dev.applyOverlayPrefs(d);
          else if (typeof dev.applyVisualOnly === 'function') dev.applyVisualOnly(d);
        }
      }

      try{ window.__themeLastFinalApply = { reason: reason || '', at: now, theme: tid }; }catch(e){}
    }catch(e){}
  }

  function notifyClose(){
    try{
      if (window.__themePanelBus563api && typeof window.__themePanelBus563api.emit === 'function') {
        window.__themePanelBus563api.emit('close');
      }
    }catch(e){}
    setTimeout(function(){ applyFinalAppearance('hub-close'); }, 280);
  }

  function closeHubOnce(){
    if (panelState === 'closing') return;
    if (panelState === 'closed' && !isHubPanelVisible()) {
      releaseHubLock();
      return;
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

      if (panelState === 'opening') return;
      if (panelState === 'open' && isHubPanelVisible()) return;
      if (panelState === 'closing' && (now - stateAt) < 300) return;

      if (window.__themeHubOpenLock) {
        var lockAt = Number(window.__themeHubOpenLockAt) || 0;
        var age = now - lockAt;
        if (age < 400) return;
        if (isHubPanelVisible()) {
          setPanelState('open');
          return;
        }
        releaseHubLock();
      }

      setPanelState('opening');
      window.__themeHubOpenLock = true;
      window.__themeHubOpenLockAt = now;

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
              releaseHubLock();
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

  function writeThemeMetadata(tid){
    try{
      if (typeof S !== 'undefined' && S) {
        S.theme = tid;
        S.updatedAt = Date.now();
        S._fieldMeta = S._fieldMeta || {};
        S._fieldMeta.theme = { at: Date.now(), eventId: 'theme-'+tid };
      }
    }catch(e){}
    try{ localStorage.setItem('sarina-theme', tid); }catch(e){}
  }

  function pickTheme(tid, opts){
    opts = opts || {};
    tid = normalizeThemeId(tid);
    writeThemeMetadata(tid);
    applyFinalAppearance(opts.save ? 'pick-save' : 'pick', tid);
    try{
      var hub = window.__themeHub546api;
      if (hub && hub.highlightSelected) hub.highlightSelected(tid);
    }catch(e){}
    if (opts.save) {
      try{ if (typeof saveProfile === 'function') saveProfile(); }catch(e){}
      try{ if (typeof lsSave === 'function') lsSave(); }catch(e){}
    }
    setPanelState('open');
    releaseHubLock();
    return tid;
  }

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
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      var tid = normalizeThemeId(
        t.getAttribute('data-theme') || t.getAttribute('data-id') ||
        t.getAttribute('data-t') || t.getAttribute('data-v') || ''
      );
      if (tid) pickTheme(tid, { save: act === 'theme' });
      return;
    }

    if (act === 'theme-save') {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      var cur = normalizeThemeId(
        (window.__themeHub546api && window.__themeHub546api.getThemeId)
          ? window.__themeHub546api.getThemeId()
          : (typeof S !== 'undefined' && S && S.theme) || ''
      );
      pickTheme(cur, { save: true });
      try{ if (typeof showToast === 'function') showToast('\u062a\u0645 \u0630\u062e\u06cc\u0631\u0647 \u0634\u062f \u2728'); }catch(err){}
      return;
    }

    if (act === 'theme-close') {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      closeHubOnce();
      return;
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
        try{
          if (panelState === 'open' && !isHubPanelVisible()) setPanelState('closed');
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
    }
  }catch(e){}

  try{
    if (typeof render === 'function' && !render.__tm554) {
      var _r = render;
      render = function(){
        var out = _r.apply(this, arguments);
        setTimeout(stripMascotUi, 40);
        return out;
      };
      render.__tm554 = true;
    }
  }catch(e){}

  setTimeout(stripMascotUi, 300);
  setTimeout(stripMascotUi, 1500);

  function scheduleLockWatch(n){
    if (n > 8) return;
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
    }, 2500);
  }
  scheduleLockWatch(0);
  setPanelState('closed');

  setTimeout(function(){ applyFinalAppearance('boot'); }, 500);

  window.__themeManager554api = {
    normalizeThemeId: normalizeThemeId,
    stripMascotUi: stripMascotUi,
    openHubOnce: openHubOnce,
    closeHubOnce: closeHubOnce,
    releaseHubLock: releaseHubLock,
    isHubPanelVisible: isHubPanelVisible,
    getPanelState: getPanelState,
    pickTheme: pickTheme,
    applyFinalAppearance: applyFinalAppearance,
    allowed: ALLOWED
  };
  window.__themeManager553api = window.__themeManager554api;
  console.log('theme-manager-v554.6 active (gated overlay + visibility)');
})();
