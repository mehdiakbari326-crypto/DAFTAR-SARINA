/* theme-device-v564.8: 5.14.75
 * - isHubOpen: Theme Manager API is sole authority when present; body class only as legacy fallback
 * - sanitizeColor: numeric channel range 0-255 and alpha 0-1
 * - boot reapply when marks exist (restart preserve)
 */
(function(){
  if (window.__themeDevice564v8) return;
  window.__themeDevice564v8 = true;
  window.__themeDevice564 = true;

  var KEY = 'sarina-device-appearance';
  var STATUS_KEY = 'sarina-device-appearance-status';
  var deferredTimer = null;
  var lastApplyAt = 0;
  var hubWaitUsed = false;

  var ALLOWED_DECOR = { none:1, stars:1, hearts:1, clouds:1, flowers:1, rainbow:1 };
  var ALLOWED_ANIM = { low:1, mid:1, high:1 };
  var ALLOWED_FX = { low:1, mid:1, high:1, off:1 };
  var ALLOWED_SHADOW = { none:1, low:1, mid:1, high:1 };
  var ALLOWED_THEME = {
    princess:1, galaxy:1, rainbow:1, garden:1, ocean:1, strawberry:1, winter:1, sunset:1
  };

  function clamp(n, min, max, fallback){
    n = Number(n);
    if (!isFinite(n)) return fallback;
    if (n < min) return min;
    if (n > max) return max;
    return n;
  }

  function inRange(n, min, max){
    n = Number(n);
    return isFinite(n) && n >= min && n <= max;
  }

  /** Accept only #rgb/#rrggbb/#rrggbbaa or rgb()/rgba() with valid numeric ranges */
  function sanitizeColor(c){
    c = String(c || '').trim();
    if (!c) return '';
    if (/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(c)) {
      return c.toLowerCase();
    }
    var m = c.match(/^rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})(?:\s*,\s*(0|1|0?\.\d+))?\s*\)$/i);
    if (m) {
      var r = Number(m[1]), g = Number(m[2]), b = Number(m[3]);
      if (!inRange(r, 0, 255) || !inRange(g, 0, 255) || !inRange(b, 0, 255)) return '';
      if (m[4] != null) {
        var a = Number(m[4]);
        if (!inRange(a, 0, 1)) return '';
        return 'rgba(' + r + ',' + g + ',' + b + ',' + a + ')';
      }
      return 'rgb(' + r + ',' + g + ',' + b + ')';
    }
    return '';
  }

  function sanitizeThemeId(id){
    id = String(id || '').trim().toLowerCase().replace(/[^a-z0-9\-_]/g, '');
    if (ALLOWED_THEME[id]) return id;
    return '';
  }

  function sanitize(d){
    d = d || {};
    var out = defaultAppearance();
    out.themeId = sanitizeThemeId(d.themeId);
    out.accent = sanitizeColor(d.accent);
    out.bg = sanitizeColor(d.bg);
    out.radius = clamp(d.radius, 8, 32, 16);
    out.decor = ALLOWED_DECOR[d.decor] ? d.decor : 'none';
    out.anim = ALLOWED_ANIM[d.anim] ? d.anim : 'low';
    out.cardOpacity = clamp(d.cardOpacity, 0, 100, 100);
    out.cardShadow = ALLOWED_SHADOW[d.cardShadow] ? d.cardShadow : 'mid';
    out.fx = ALLOWED_FX[d.fx] ? d.fx : 'low';
    out.v = 1;
    return out;
  }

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
        if (o && typeof o === 'object') d = sanitize(o);
      }
    }catch(e){
      setStatus('load_fail', String(e && e.message || e));
    }
    return d;
  }

  function write(d){
    try{
      var clean = sanitize(d || defaultAppearance());
      localStorage.setItem(KEY, JSON.stringify(clean));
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

  /**
   * When Theme Manager API exists it is the sole authority.
   * Body class is only a legacy fallback when the API is absent.
   */
  function isHubOpen(){
    try{
      var api = window.__themeManager554api;
      if (api) {
        if (typeof api.getPanelState === 'function') {
          var st = api.getPanelState();
          if (st === 'open' || st === 'opening' || st === 'closing') return true;
          if (st === 'closed') return false;
        }
        if (typeof api.isHubPanelVisible === 'function') {
          return !!api.isHubPanelVisible();
        }
        return false;
      }
      // Legacy fallback only — no manager API
      if (document.body && document.body.classList.contains('theme-hub-open')) return true;
    }catch(e){}
    return false;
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
      (d.cardOpacity != null && Number(d.cardOpacity) !== 100)
    );
  }

  function applyOverlayPrefs(d){
    d = sanitize(d || read());
    if (!hasDeviceMarks(d)) {
      setStatus('overlay_skip_defaults', '');
      return false;
    }
    lastApplyAt = Date.now();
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
    setStatus('overlay_ok', '');
    return true;
  }

  function applyVisualOnly(d){
    return applyOverlayPrefs(d);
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
    return sanitize(d);
  }

  function clearDeferred(){
    if (deferredTimer != null) {
      try{ clearTimeout(deferredTimer); }catch(e){}
      deferredTimer = null;
    }
  }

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
        if (window.__themeManager554api && typeof window.__themeManager554api.applyFinalAppearance === 'function') {
          window.__themeManager554api.applyFinalAppearance(reason || 'device-reapply');
        } else {
          var d = read();
          if (hasDeviceMarks(d)) applyOverlayPrefs(d);
        }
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
      if (window.__themeManager554api && typeof window.__themeManager554api.applyFinalAppearance === 'function') {
        window.__themeManager554api.applyFinalAppearance(reason || 'device-reapply');
        return;
      }
      var d = read();
      if (hasDeviceMarks(d)) applyOverlayPrefs(d);
    }catch(e){}
  }

  try{
    if (window.__themePanelBus563api && window.__themePanelBus563api.onHub) {
      window.__themePanelBus563api.onHub(function(payload){
        if (payload && payload.kind === 'close') {
          hubWaitUsed = false;
          scheduleReapply('bus-close', 300);
        }
      });
    }
  }catch(e){}

  setTimeout(function(){
    try{
      var d = read();
      if (hasDeviceMarks(d)) applyOverlayPrefs(d);
    }catch(e){}
  }, 500);

  window.__themeDevice564api = {
    KEY: KEY,
    read: read,
    write: write,
    sanitize: sanitize,
    sanitizeColor: sanitizeColor,
    sanitizeThemeId: sanitizeThemeId,
    applyVisualOnly: applyVisualOnly,
    applyOverlayPrefs: applyOverlayPrefs,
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
  console.log('theme-device-v564.8 active (manager-authority hub + numeric rgb)');
})();
