/* theme-device-v564: pure device-local appearance store
 * NEVER writes S.themePrefs / S.theme / saveProfile.
 * familyTheme stays in S; deviceAppearance overlays visually only.
 */
(function(){
  if (window.__themeDevice564) return;
  window.__themeDevice564 = true;

  var KEY = 'sarina-device-appearance';
  var STATUS_KEY = 'sarina-device-appearance-status';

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

  function applyVisualOnly(d){
    d = d || read();
    try{
      if (d.themeId) {
        document.documentElement.setAttribute('data-theme', d.themeId);
        document.body.setAttribute('data-theme', d.themeId);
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
        document.body.setAttribute('data-fx', d.fx || 'low');
      }
    }catch(e){}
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
        d.fx = document.body.getAttribute('data-fx') || 'low';
      }
    }catch(e){}
    return d;
  }

  function hasDeviceMarks(d){
    d = d || {};
    return !!(
      d.accent || d.bg || d.themeId ||
      (d.decor && d.decor !== 'none') ||
      (d.fx && d.fx !== 'low') ||
      (d.anim && d.anim !== 'low') ||
      (Number(d.radius) && Number(d.radius) !== 16) ||
      (d.cardShadow && d.cardShadow !== 'mid') ||
      (d.cardOpacity && Number(d.cardOpacity) !== 100)
    );
  }

  function reapplyDeviceOverlay(reason){
    try{
      if (window.__themeHubOpenLock || (document.body && document.body.classList.contains('theme-hub-open'))) {
        setTimeout(function(){ reapplyDeviceOverlay('deferred'); }, 500);
        return;
      }
      var d = read();
      if (hasDeviceMarks(d)) applyVisualOnly(d);
    }catch(e){}
  }

  [300, 800, 1600, 3000].forEach(function(ms){
    setTimeout(function(){ reapplyDeviceOverlay('boot-'+ms); }, ms);
  });

  document.addEventListener('click', function(e){
    var t = e.target && e.target.closest && e.target.closest('[data-act="theme-close"], #themeHubClose, .th-close');
    if (!t) return;
    setTimeout(function(){ reapplyDeviceOverlay('hub-close'); }, 250);
  }, true);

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
    reapplyDeviceOverlay: reapplyDeviceOverlay
  };
  console.log('theme-device-v564.1 active (device overlay recovery + hub yield)');
})();
