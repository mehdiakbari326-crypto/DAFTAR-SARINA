/* theme-manager-v554.14: 5.14.74
 * Visibility:
 *  - full ancestor chain including body
 *  - primary panel (themeHub546 / shThemePanel content) must be visible
 *  - host-only visible is NOT enough
 *  - getClientRects / hidden / inert checks
 */
(function(){
  if (window.__themeManager554v14) return;
  window.__themeManager554v14 = true;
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

  function nodeIsHidden(node){
    if (!node) return true;
    try{
      if (node.hidden === true) return true;
      if (node.inert === true) return true;
      if (node.getAttribute && (node.getAttribute('hidden') != null || node.getAttribute('inert') != null)) return true;
      if (node.style && node.style.display === 'none') return true;
      if (node.style && node.style.visibility === 'hidden') return true;
      var st = window.getComputedStyle ? window.getComputedStyle(node) : null;
      if (st) {
        if (st.display === 'none' || st.visibility === 'hidden') return true;
        if (Number(st.opacity) === 0) return true;
      }
      // real geometry: no client rects means not painted
      if (typeof node.getClientRects === 'function') {
        var rects = node.getClientRects();
        if (!rects || rects.length === 0) {
          // only treat as hidden if also not position:fixed with size via style
          if (st && st.position !== 'fixed') return true;
          if (!st) return true;
        }
      }
    }catch(e){}
    return false;
  }

  /** Walk full chain including body (not documentElement) */
  function ancestorIsHidden(node){
    var p = node && (node.parentElement || node.parentNode);
    var depth = 0;
    while (p && p !== document.documentElement && depth < 16) {
      if (nodeIsHidden(p)) return true;
      // include body — do NOT break early
      if (p === document.body) {
        // body checked above; stop before documentElement
        break;
      }
      p = p.parentElement || p.parentNode;
      depth++;
    }
    return false;
  }

  function isElementReallyVisible(el){
    if (!el) return false;
    if (nodeIsHidden(el)) return false;
    if (ancestorIsHidden(el)) return false;
    return true;
  }

  /**
   * Primary panel must be visible. Host-only does not count.
   * Priority: themeHub546 (content) > shThemePanel (legacy content)
   * themeHubHost546 alone is insufficient.
   */
  function isHubPanelVisible(){
    try{
      var primary = document.getElementById('themeHub546')
        || document.getElementById('shThemePanel');
      if (primary && isElementReallyVisible(primary)) return true;

      // Fallback: host only if it actually contains visible primary children
      var host = document.getElementById('themeHubHost546');
      if (host && isElementReallyVisible(host)) {
        var child = host.querySelector && (
          host.querySelector('#themeHub546') || host.querySelector('#shThemePanel')
        );
        if (child && isElementReallyVisible(child)) return true;
      }
      return false;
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

      if ((panelState === 'open' || panelState === 'opening') && !visible && hasBody) {
        panelState = 'closed';
        releaseHubLock();
      }

      if (panelState === 'open' || panelState === 'opening') return;

      if (visible) {
        panelState = 'open';
        return;
      }

      if (window.__themeHubOpenLock) {
        var lockAt = Number(window.__themeHubOpenLockAt) || 0;
        var age = now - lockAt;
        if (visible && age < 400) return;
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
      try{
        var p = document.getElementById('shThemePanel');
        if (p && p.style.display === 'none') p.style.display = '';
        var h = document.getElementById('themeHubHost546');
        if (h && h.style.display === 'none') h.style.display = '';
        var hub = document.getElementById('themeHub546');
        if (hub && hub.style.display === 'none') hub.style.display = '';
      }catch(e){}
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
  console.log('theme-manager-v554.14 active (5.14.74 full visibility)');
})();
