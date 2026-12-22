/* theme-device-v564.3: pure device-local appearance store
 * NEVER writes S.themePrefs / S.theme / S._fieldMeta / saveProfile.
 * familyTheme stays in S; deviceAppearance overlays visually only.
 * Timers driven only by open/close — max one hub-wait retry.
 */
(function(){
  if (window.__themeDevice564v3) return;
  window.__themeDevice564v3 = true;
  window.__themeDevice564 = true;

  var KEY = 'sarina-device-appearance';
  var STATUS_KEY = 'sarina-device-appearance-status';
  var deferredTimer = null;
  var lastApplyAt = 0;
  var hubWaitUsed = false;

  function defaultAppearance(){
    return {
      themeId: '',
      accent: '',
      bg: '',
      radius: 16,
      decor: 'none',
      anim: 'low',
      cardOpacity: 100,
      cardShadow: 'mid',
      fx: 'low',
      v: 1
    };
  }

  function read(){
    var d = defaultAppearance();
    try{
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var o = JSON.parse(raw);
        if (o && typeof o === 'object') {
          Object.keys(d).forEach(function(k){
            if (o[k] != null) d[k] = o[k];
          });
        }
      }
    }catch(e){
      setStatus('load_fail', String(e && e.message || e));
    }
    return d;
  }

  function write(d){
    // Device-only key — never touches S
    try{
      localStorage.setItem(KEY, JSON.stringify(d || defaultAppearance()));
      setStatus('save_ok', '');
      return true;
    }catch(e){
      setStatus('save_fail', String(e && e.message || e));
      return false;
    }
  }

  function setStatus(code, detail){
    try{
      window.__deviceAppearanceStatus = { code: code, detail: detail || '', at: Date.now() };
      localStorage.setItem(STATUS_KEY, JSON.stringify(window.__deviceAppearanceStatus));
    }catch(e){}
  }

  function readStatus(){
    try{
      if (window.__deviceAppearanceStatus) return window.__deviceAppearanceStatus;
      var raw = localStorage.getItem(STATUS_KEY);
      if (raw) return JSON.parse(raw);
    }catch(e){}
    return { code: 'unknown', detail: '', at: 0 };
  }

  function isHubOpen(){
    try{
      if (window.__themeManager554api && typeof window.__themeManager554api.getPanelState === 'function') {
        var st = window.__themeManager554api.getPanelState();
        if (st === 'open' || st === 'opening' || st === 'closing') return true;
      }
      if (window.__themeManager554api && typeof window.__themeManager554api.isHubPanelVisible === 'function') {
        if (window.__themeManager554api.isHubPanelVisible()) return true;
      }
      if (document.body && document.body.classList.contains('theme-hub-open')) return true;
    }catch(e){}
    return false;
  }

  function familyThemeId(){
    try{
      if (typeof S !== 'undefined' && S && S.theme) return String(S.theme);
    }catch(e){}
    try{
      return localStorage.getItem('sarina-theme') || '';
    }catch(e){}
    return '';
  }

  // Apply order: 1) family theme id (read-only)  2) device overlay prefs (no family write)
  function applyVisualOnly(d){
    d = d || read();
    lastApplyAt = Date.now();
    try{
      var fam = familyThemeId();
      var useId = fam || d.themeId || '';
      if (useId) {
        document.documentElement.setAttribute('data-theme', useId);
        if (document.body) document.body.setAttribute('data-theme', useId);
      }
    }catch(e){}
    try{
      var api = window.__themeCustom547api;
      if (api && api.applyVisual) {
        api.applyVisual({
          accent: d.accent || '',
          bg: d.bg || '',
          radius: Number(d.radius) || 16,
          decor: d.decor || 'none',
          anim: d.anim || 'low'
        });
      }
    }catch(e){}
    try{
      if (window.__themeUnify561api && window.__themeUnify561api.writeCardPrefs) {
        window.__themeUnify561api.writeCardPrefs({
          opacity: Number(d.cardOpacity) || 100,
          shadow: d.cardShadow || 'mid'
        });
        if (window.__themeUnify561api.ensureUnifyCss) window.__themeUnify561api.ensureUnifyCss();
      }
    }catch(e){}
    try{
      if (window.__themePersonal562api && window.__themePersonal562api.writeFx) {
        window.__themePersonal562api.writeFx(d.fx || 'low');
        if (window.__themePersonal562api.applyFx) window.__themePersonal562api.applyFx(d.fx || 'low');
      } else {
        if (document.body) document.body.setAttribute('data-fx', d.fx || 'low');
      }
    }catch(e){}
    // Explicit: never write S.theme / S._fieldMeta / saveProfile from device layer
  }

  function captureFromDom(){
    var d = defaultAppearance();
    try{
      d.themeId = document.documentElement.getAttribute('data-theme') || '';
    }catch(e){}
    try{
      var api = window.__themeCustom547api;
      if (api && api.readPrefs) {
        var p = api.readPrefs();
        d.accent = p.accent || '';
        d.bg = p.bg || '';
        d.radius = Number(p.radius) || 16;
        d.decor = p.decor || 'none';
        d.anim = p.anim || 'low';
      }
    }catch(e){}
    try{
      if (window.__themeUnify561api && window.__themeUnify561api.readCardPrefs) {
        var c = window.__themeUnify561api.readCardPrefs();
        d.cardOpacity = c.opacity || 100;
        d.cardShadow = c.shadow || 'mid';
      }
    }catch(e){}
    try{
      if (window.__themePersonal562api && window.__themePersonal562api.readFx) {
        d.fx = window.__themePersonal562api.readFx();
      } else {
        d.fx = (document.body && document.body.getAttribute('data-fx')) || 'low';
      }
    }catch(e){}
    return d;
  }

  function hasDeviceMarks(d){
    d = d || {};
    return !!(
      d.accent || d.bg ||
      (d.decor && d.decor !== 'none') ||
      (d.fx && d.fx !== 'low') ||
      (d.anim && d.anim !== 'low') ||
      (Number(d.radius) && Number(d.radius) !== 16) ||
      (d.cardShadow && d.cardShadow !== 'mid') ||
      (d.cardOpacity && Number(d.cardOpacity) !== 100)
    );
  }

  function clearDeferred(){
    if (deferredTimer != null) {
      try{ clearTimeout(deferredTimer); }catch(e){}
      deferredTimer = null;
    }
  }

  // Bounded scheduler: at most one hub-wait retry, never unbounded
  function scheduleReapply(reason, delayMs){
    clearDeferred();
    var ms = typeof delayMs === 'number' ? delayMs : 320;
    deferredTimer = setTimeout(function(){
      deferredTimer = null;
      try{
        if (isHubOpen()) {
          if (!hubWaitUsed) {
            hubWaitUsed = true;
            scheduleReapply(reason || 'hub-wait', 600);
          } else {
            setStatus('reapply_skipped_hub_open', reason || '');
          }
          return;
        }
        hubWaitUsed = false;
        var d = read();
        if (hasDeviceMarks(d)) applyVisualOnly(d);
        setStatus('reapply_ok', reason || '');
      }catch(e){
        setStatus('reapply_fail', String(e && e.message || e));
      }
    }, ms);
  }

  function reapplyDeviceOverlay(reason){
    try{
      if (isHubOpen()) {
        hubWaitUsed = false;
        scheduleReapply(reason || 'deferred', 500);
        return;
      }
      if (Date.now() - lastApplyAt < 120) {
        scheduleReapply(reason || 'debounce', 200);
        return;
      }
      var d = read();
      if (hasDeviceMarks(d)) applyVisualOnly(d);
    }catch(e){}
  }

  // Boot recovery — event-driven after that (open/close only)
  scheduleReapply('boot', 400);

  // Listen to bus close only (manager emits); no parallel click close path
  try{
    if (window.__themePanelBus563api && window.__themePanelBus563api.onHub) {
      window.__themePanelBus563api.onHub(function(payload){
        if (payload && payload.kind === 'close') {
          hubWaitUsed = false;
          scheduleReapply('bus-close', 280);
        }
      });
    }
  }catch(e){}

  window.__themeDevice564api = {
    KEY: KEY,
    read: read,
    write: write,
    applyVisualOnly: applyVisualOnly,
    captureFromDom: captureFromDom,
    defaultAppearance: defaultAppearance,
    readStatus: readStatus,
    setStatus: setStatus,
    hasDeviceMarks: hasDeviceMarks,
    reapplyDeviceOverlay: reapplyDeviceOverlay,
    scheduleReapply: scheduleReapply,
    clearDeferred: clearDeferred,
    isHubOpen: isHubOpen
  };
  console.log('theme-device-v564.3 active (bounded scheduler; no family metadata)');
})();
