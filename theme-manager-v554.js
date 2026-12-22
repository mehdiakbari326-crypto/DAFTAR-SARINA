/* theme-manager-v554.12: 5.14.72
 * Visibility: explicit display:none on panel ALWAYS wins over body class
 * Color/theme validation delegated; themeId still strict here
 */
(function(){
  if (window.__themeManager554v12) return;
  window.__themeManager554v12 = true;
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

  /**
   * Real visibility rules (priority order):
   * 1. If any known panel node has inline display:none → NOT visible
   * 2. If computed style of panel is display:none / visibility:hidden / opacity:0 → NOT visible
   * 3. If any ancestor is display:none → NOT visible
   * 4. body.theme-hub-open → visible
   * 5. panel computed display not none → visible
   */
  function isHubPanelVisible(){
    try{
      var candidates = [
        document.getElementById('themeHub546'),
        document.getElementById('shThemePanel'),
        document.getElementById('themeHubHost546')
      ].filter(Boolean);

      // Rule 1+2: any explicit/computed hide on a panel node wins
      var anyExplicitlyShown = false;
      for (var i = 0; i < candidates.length; i++) {
        var el = candidates[i];
        if (el.style && el.style.display === 'none') {
          // this node is hidden; check others
          continue;
        }
        var st = null;
        try{ st = window.getComputedStyle ? window.getComputedStyle(el) : null; }catch(e){}
        if (st) {
          if (st.display === 'none' || st.visibility === 'hidden' || Number(st.opacity) === 0) continue;
        }
        // parent chain
        var hiddenByParent = false;
        var p = el.parentElement || el.parentNode;
        var depth = 0;
        while (p && p !== document.documentElement && depth < 12) {
          if (p === document.body) break;
          var pst = null;
          try{ pst = window.getComputedStyle ? window.getComputedStyle(p) : null; }catch(e){}
          if (pst && (pst.display === 'none' || pst.visibility === 'hidden')) {
            hiddenByParent = true;
            break;
          }
          if (p.style && p.style.display === 'none') {
            hiddenByParent = true;
            break;
          }
          p = p.parentElement || p.parentNode;
          depth++;
        }
        if (hiddenByParent) continue;
        anyExplicitlyShown = true;
        break;
      }

      var bodyOpen = !!(document.body && document.body.classList.contains('theme-hub-open'));

      // If every candidate is hidden (or none exist) but body says open:
      // body class alone is NOT enough when panels are explicitly display:none
      if (candidates.length > 0) {
        var allHidden = true;
        for (var j = 0; j < candidates.length; j++) {
          var c = candidates[j];
          if (!(c.style && c.style.display === 'none')) {
            var cst = null;
            try{ cst = window.getComputedStyle ? window.getComputedStyle(c) : null; }catch(e){}
            if (!cst || (cst.display !== 'none' && cst.visibility !== 'hidden')) {
              allHidden = false;
              break;
            }
          }
        }
        if (allHidden) return false;
      }

      if (anyExplicitlyShown) return true;
      if (bodyOpen) return true;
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
      // ensure panels are not left display:none from a prior close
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
  console.log('theme-manager-v554.12 active (5.14.72 visibility fix)');
})();
