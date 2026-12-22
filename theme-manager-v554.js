/* theme-manager-v554.11: 5.14.71
 * P1: real isHubPanelVisible (parent chain + offsetParent + opacity)
 * P1: openHubOnce never re-locks when panel is already open
 * P2: strict themeId validation; reject unknown ids
 */
(function(){
  if (window.__themeManager554v11) return;
  window.__themeManager554v11 = true;
  window.__themeManager554 = true;
  window.__themeManager553 = true;

  var ALLOWED = {
    princess:1, galaxy:1, rainbow:1, garden:1, ocean:1, strawberry:1, winter:1, sunset:1
  };
  var LEGACY_MAP = {
    unicorn:'princess', candy:'strawberry', mint:'garden', lavender:'galaxy',
    forest:'garden', sky:'ocean', peach:'sunset', berry:'strawberry'
  };

  var applyTimer = null;
  var panelState = 'closed';

  function normalizeThemeId(id){
    id = String(id || '').trim().toLowerCase();
    // strip invalid chars
    id = id.replace(/[^a-z0-9\-_]/g, '');
    if (ALLOWED[id]) return id;
    if (LEGACY_MAP[id]) return LEGACY_MAP[id];
    return 'princess';
  }

  function isValidThemeId(id){
    id = String(id || '').trim().toLowerCase();
    return !!ALLOWED[id];
  }

  function getPanelState(){ return panelState; }

  function stripMascotUi(){
    try{
      document.querySelectorAll('[data-special="mascot"], #shMascotOpen, #shMascotBtn, .sh-mascot, [data-act="mascot"]').forEach(function(el){
        try{ if (el && el.parentNode) el.parentNode.removeChild(el); }
        catch(e){ try{ el.style.display='none'; }catch(err){} }
      });
      var panel = document.getElementById('shMascotPanel');
      if (panel) { panel.style.display='none'; panel.innerHTML=''; }
      document.querySelectorAll('#mainTabs button, .fun-tabs button').forEach(function(b){
        var lab = b.textContent || '';
        if (lab.indexOf('\u0645\u0627\u0633\u06a9\u0648\u062a') >= 0 || b.getAttribute('data-v') === 'mascot') {
          try{ if (b.parentNode) b.parentNode.removeChild(b); }catch(e){}
        }
      });
    }catch(e){}
  }

  /** Real visibility: body class OR element visible with parent chain check */
  function isHubPanelVisible(){
    try{
      if (document.body && document.body.classList.contains('theme-hub-open')) {
        // body class is authoritative when present
        return true;
      }
      var el = document.getElementById('themeHub546')
        || document.getElementById('shThemePanel')
        || document.getElementById('themeHubHost546');
      if (!el) return false;

      // walk up: if any ancestor is display:none / visibility:hidden, not visible
      var node = el;
      var depth = 0;
      while (node && node !== document.documentElement && depth < 12) {
        var st = null;
        try{
          st = window.getComputedStyle ? window.getComputedStyle(node) : null;
        }catch(e){}
        if (st) {
          if (st.display === 'none' || st.visibility === 'hidden') return false;
          if (Number(st.opacity) === 0) return false;
        } else if (node.style) {
          if (node.style.display === 'none' || node.style.visibility === 'hidden') return false;
        }
        // offsetParent null means not rendered (except for fixed/body)
        if (node !== document.body && node.offsetParent === null) {
          var pos = st && st.position;
          if (pos !== 'fixed' && pos !== 'sticky') {
            // only treat as hidden if also style.display is none-ish
            if (node.style && node.style.display === 'none') return false;
          }
        }
        node = node.parentElement || node.parentNode;
        depth++;
      }

      // element itself must not be display:none
      var elSt = window.getComputedStyle ? window.getComputedStyle(el) : null;
      if (elSt) {
        if (elSt.display === 'none' || elSt.visibility === 'hidden') return false;
        if (Number(elSt.opacity) === 0) return false;
        return true;
      }
      if (el.style && el.style.display === 'none') return false;
      return !!(el.style && el.style.display && el.style.display !== 'none');
    }catch(e){ return false; }
  }

  function hasDeviceMarks(d){
    if (!d || typeof d !== 'object') return false;
    if (d.accent) return true;
    if (d.bg) return true;
    if (d.decor && d.decor !== 'none') return true;
    if (d.fx && d.fx !== 'low') return true;
    if (d.cardOpacity != null && Number(d.cardOpacity) !== 100) return true;
    if (d.cardShadow && d.cardShadow !== 'mid') return true;
    if (d.anim && d.anim !== 'low') return true;
    if (d.radius != null && Number(d.radius) !== 16) return true;
    return false;
  }

  function applyFinalAppearance(forceThemeId){
    try{
      var familyId = normalizeThemeId(
        (forceThemeId && ALLOWED[forceThemeId] ? forceThemeId : null)
        || (typeof forceThemeId === 'string' && forceThemeId && !/reapply|boot|device|close|pick|pageshow|visible/.test(forceThemeId) ? forceThemeId : null)
        || (typeof S !== 'undefined' && S && S.theme)
        || localStorage.getItem('sarina-theme')
        || 'princess'
      );
      try{
        if (typeof S !== 'undefined' && S) S.theme = familyId;
        document.documentElement.setAttribute('data-theme', familyId);
        if (document.body) document.body.setAttribute('data-theme', familyId);
        localStorage.setItem('sarina-theme', familyId);
      }catch(e){}
      try{
        var cApi = window.__themeCustom547api;
        if (cApi && typeof cApi.applyVisual === 'function') {
          var prefs = (cApi.readPrefs && cApi.readPrefs()) || null;
          if (prefs) cApi.applyVisual(prefs);
          else if (typeof cApi.apply === 'function') cApi.apply();
        }
      }catch(e){}
      try{
        var dApi = window.__themeDevice564api;
        if (dApi && typeof dApi.read === 'function') {
          var d = dApi.read();
          if (hasDeviceMarks(d) && typeof dApi.applyVisualOnly === 'function') {
            dApi.applyVisualOnly(d);
          }
        }
      }catch(e){}
      try{ window.__lastFinalAppearance = { themeId: familyId, at: Date.now() }; }catch(e){}
    }catch(e){}
  }

  function scheduleFinalAppearance(forceThemeId){
    if (forceThemeId && ALLOWED[String(forceThemeId)]) {
      if (applyTimer) { clearTimeout(applyTimer); applyTimer = null; }
      applyFinalAppearance(forceThemeId);
      return;
    }
    if (applyTimer) clearTimeout(applyTimer);
    applyTimer = setTimeout(function(){
      applyTimer = null;
      applyFinalAppearance(forceThemeId || null);
    }, 40);
  }

  function releaseHubLock(){
    try{
      window.__themeHubOpenLock = false;
      window.__themeHubOpenLockAt = 0;
    }catch(e){}
  }

  function openHubOnce(){
    try{
      var now = Date.now();
      var hasBody = !!(document && document.body);
      var visible = isHubPanelVisible();

      // Real DOM close path: hub.close() cleared body class but manager state still open
      if ((panelState === 'open' || panelState === 'opening') && !visible && hasBody) {
        panelState = 'closed';
        releaseHubLock();
      }

      // Idempotent: state says open (works even without DOM body)
      if (panelState === 'open' || panelState === 'opening') return;

      // DOM already open — do not re-lock
      if (visible) {
        panelState = 'open';
        return;
      }

      if (window.__themeHubOpenLock) {
        var lockAt = Number(window.__themeHubOpenLockAt) || 0;
        var age = now - lockAt;
        // Only debounce when panel is genuinely visible
        if (visible && age < 400) return;
        // Stuck lock recovery
        releaseHubLock();
      }

      window.__themeHubOpenLock = true;
      window.__themeHubOpenLockAt = now;
      panelState = 'opening';
      setTimeout(function(){ releaseHubLock(); }, 400);
      try{ window.__themeHubOpenCount = (window.__themeHubOpenCount || 0) + 1; }catch(e){}
      if (window.__themeHub546api && typeof window.__themeHub546api.open === 'function') {
        window.__themeHub546api.open();
      }
      try{ if (document.body) document.body.classList.add('theme-hub-open'); }catch(e){}
      panelState = 'open';
    }catch(e){
      panelState = 'closed';
      releaseHubLock();
    }
  }

  function closeHubOnce(){
    try{
      panelState = 'closing';
      if (window.__themeHub546api && typeof window.__themeHub546api.close === 'function') {
        window.__themeHub546api.close();
      }
      try{ if (document.body) document.body.classList.remove('theme-hub-open'); }catch(e){}
      var panel = document.getElementById('shThemePanel');
      if (panel) panel.style.display = 'none';
      var host = document.getElementById('themeHubHost546');
      if (host) host.style.display = 'none';
      var hub = document.getElementById('themeHub546');
      if (hub) {
        try{ hub.style.display = 'none'; }catch(e){}
      }
      releaseHubLock();
      panelState = 'closed';
      setTimeout(function(){ scheduleFinalAppearance('close'); }, 60);
    }catch(e){
      panelState = 'closed';
      releaseHubLock();
    }
  }

  function pickTheme(tid, opts){
    opts = opts || {};
    tid = normalizeThemeId(tid);
    if (!isValidThemeId(tid) && tid !== 'princess') tid = 'princess';
    try{
      if (typeof S !== 'undefined' && S) {
        S.theme = tid;
        S.updatedAt = Date.now();
        S._fieldMeta = S._fieldMeta || {};
        S._fieldMeta.theme = { at: Date.now(), eventId: 'theme-'+tid+'-'+Date.now().toString(36) };
      }
      localStorage.setItem('sarina-theme', tid);
    }catch(e){}
    applyFinalAppearance(tid);
    if (opts.save) {
      try{ if (typeof saveProfile === 'function') saveProfile(); }catch(e){}
      try{ if (typeof lsSave === 'function') lsSave(); }catch(e){}
    }
    try{
      var hub = document.getElementById('themeHub546');
      if (hub) {
        hub.querySelectorAll('[data-act="theme-pick"], .th-card').forEach(function(c){
          c.classList.toggle('on', (c.getAttribute('data-t') || '') === tid);
        });
      }
    }catch(e){}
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

    if (t.getAttribute('data-special') === 'theme' || t.id === 'shThemeOpen') {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      openHubOnce();
      return;
    }

    var act = t.getAttribute('data-act');
    if (act === 'theme-pick' || act === 'theme') {
      var tid = t.getAttribute('data-t') || t.getAttribute('data-theme');
      if (tid) {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        pickTheme(tid, { save: true });
        return;
      }
    }

    if (act === 'theme-save') {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      applyFinalAppearance(null);
      try{ if (typeof saveProfile === 'function') saveProfile(); }catch(err){}
      try{ if (typeof lsSave === 'function') lsSave(); }catch(err){}
      return;
    }
    if (act === 'theme-close') {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      closeHubOnce();
      return;
    }

    if ((act === 'theme' || (t.classList && t.classList.contains('sh-theme-btn'))) &&
        !t.closest('#themeHub546')) {
      var tid2 = t.getAttribute('data-t') || t.getAttribute('data-theme');
      if (tid2) {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        pickTheme(tid2, { save: true });
      }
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

  setTimeout(function(){
    stripMascotUi();
    scheduleFinalAppearance('boot');
  }, 220);
  setTimeout(stripMascotUi, 800);

  try{
    window.addEventListener('pageshow', function(){
      scheduleFinalAppearance('pageshow');
    });
    document.addEventListener('visibilitychange', function(){
      if (document.visibilityState === 'visible') scheduleFinalAppearance('visible');
    });
  }catch(e){}

  window.__themeManager554api = {
    normalizeThemeId: normalizeThemeId,
    isValidThemeId: isValidThemeId,
    stripMascotUi: stripMascotUi,
    openHubOnce: openHubOnce,
    closeHubOnce: closeHubOnce,
    releaseHubLock: releaseHubLock,
    isHubPanelVisible: isHubPanelVisible,
    getPanelState: getPanelState,
    applyFinalAppearance: applyFinalAppearance,
    scheduleFinalAppearance: scheduleFinalAppearance,
    pickTheme: pickTheme,
    hasDeviceMarks: hasDeviceMarks,
    allowed: ALLOWED
  };
  window.__themeManager553api = window.__themeManager554api;
  console.log('theme-manager-v554.11 active (5.14.71 visibility+validate)');
})();
