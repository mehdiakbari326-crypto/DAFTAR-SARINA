/* theme-custom-v547.7: sole visual engine; single boot; no multi-stage tick
 * Re-apply only on real pref change or coordinator call — not timed rewrite races.
 */
(function(){
  if (window.__themeCustom547v7) return;
  window.__themeCustom547v7 = true;
  window.__themeCustom547 = true;

  var ACCENT_CHIPS = ['#FF6BCB','#A78BFA','#F472B6','#34D399','#0EA5E9','#FB7185','#38BDF8','#FB923C','#FBBF24','#14B8A6'];
  var BG_CHIPS = ['#FFF5FB','#0F0A1F','#FFF7FB','#F0FDF6','#F0F9FF','#FFF1F2','#F8FAFC','#FFF7ED','#FFFFFF','#FEF3C7'];
  var DECOR_BG = {
    none: '',
    stars: 'radial-gradient(circle at 20% 30%, rgba(255,215,0,.35) 0 2px, transparent 3px), radial-gradient(circle at 70% 20%, rgba(255,255,255,.45) 0 1.5px, transparent 2px)',
    hearts: 'radial-gradient(circle at 25% 25%, rgba(255,105,180,.25) 0 3px, transparent 4px)',
    clouds: 'radial-gradient(ellipse at 30% 20%, rgba(255,255,255,.4) 0 18px, transparent 19px)',
    flowers: 'radial-gradient(circle at 20% 70%, rgba(244,114,182,.3) 0 3px, transparent 4px)',
    rainbow: 'linear-gradient(120deg, rgba(244,114,182,.12), rgba(167,139,250,.12), rgba(56,189,248,.12), rgba(74,222,128,.12))'
  };

  var rendering = false;
  var lastRenderKey = '';
  var saveTimer = null;
  var booted = false;
  var lastAppliedKey = '';

  function readPrefs(){
    var p = { accent:'', bg:'', radius:16, decor:'none', anim:'low' };
    try{
      if (typeof S !== 'undefined' && S && S.themePrefs && typeof S.themePrefs === 'object') {
        p.accent = S.themePrefs.accent || '';
        p.bg = S.themePrefs.bg || '';
        p.radius = Number(S.themePrefs.radius) || 16;
        p.decor = S.themePrefs.decor || 'none';
        p.anim = S.themePrefs.anim || 'low';
        return p;
      }
    }catch(e){}
    try{
      p.accent = localStorage.getItem('sarina-theme-accent') || '';
      p.bg = localStorage.getItem('sarina-theme-bg') || '';
      p.radius = Number(localStorage.getItem('sarina-theme-radius')) || 16;
      p.decor = localStorage.getItem('sarina-theme-decor') || 'none';
      p.anim = localStorage.getItem('sarina-theme-anim') || 'low';
    }catch(e){}
    return p;
  }

  function prefsKey(p){
    return [p.accent||'',p.bg||'',p.radius||16,p.decor||'none',p.anim||'low'].join('|');
  }

  function hasMeaningfulPrefs(p){
    p = p || {};
    return !!(
      p.accent || p.bg ||
      (p.decor && p.decor !== 'none') ||
      (p.anim && p.anim !== 'low') ||
      (Number(p.radius) && Number(p.radius) !== 16)
    );
  }

  function writePrefs(p, opts){
    opts = opts || {};
    try{
      if (typeof S !== 'undefined' && S) {
        var prev = (S.themePrefs && typeof S.themePrefs === 'object') ? S.themePrefs : {};
        var next = {};
        var DENY = { cardOpacity:1, cardShadow:1, fx:1 };
        try{
          Object.keys(prev).forEach(function(k){ if (!DENY[k]) next[k] = prev[k]; });
        }catch(e0){}
        next.accent = p.accent || '';
        next.bg = p.bg || '';
        next.radius = Number(p.radius) || 16;
        next.decor = p.decor || 'none';
        next.anim = p.anim || 'low';
        delete next.cardOpacity; delete next.cardShadow; delete next.fx;
        S.themePrefs = next;
        S.updatedAt = Date.now();
        S._fieldMeta = S._fieldMeta || {};
        S._fieldMeta.themePrefs = { at: Date.now(), eventId: 'tp-'+Date.now().toString(36) };
        if (S.theme) {
          S._fieldMeta.theme = { at: Date.now(), eventId: 'theme-'+(S.theme)+'-'+Date.now().toString(36) };
        }
      }
    }catch(e){}
    try{
      if (p.accent) localStorage.setItem('sarina-theme-accent', p.accent);
      else localStorage.removeItem('sarina-theme-accent');
      if (p.bg) localStorage.setItem('sarina-theme-bg', p.bg);
      else localStorage.removeItem('sarina-theme-bg');
      localStorage.setItem('sarina-theme-radius', String(p.radius||16));
      localStorage.setItem('sarina-theme-decor', p.decor||'none');
      localStorage.setItem('sarina-theme-anim', p.anim||'low');
    }catch(e){}
    if (opts.save) {
      var saveErr = null;
      try{
        if (typeof saveProfile === 'function') saveProfile();
        else if (typeof lsSave === 'function') lsSave();
        else saveErr = new Error('no saveProfile/lsSave');
      }catch(e){ saveErr = e; }
      try{
        if (saveErr) {
          console.warn('themePrefs save failed', saveErr && (saveErr.message || saveErr));
          window.__themePrefsLastSave = { ok: false, at: Date.now(), error: String(saveErr && (saveErr.message || saveErr)) };
        } else {
          window.__themePrefsLastSave = { ok: true, at: Date.now() };
        }
      }catch(e){}
    }
  }

  function schedulePersist(){
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(function(){
      saveTimer = null;
      writePrefs(readPrefs(), { save: true });
    }, 280);
  }

  function ensureCssRoot(){
    var st = document.getElementById('theme-custom-v547-css');
    if (!st) {
      st = document.createElement('style');
      st.id = 'theme-custom-v547-css';
      document.head.appendChild(st);
    }
    return st;
  }

  function applyVisual(p, opts){
    opts = opts || {};
    p = p || readPrefs();
    var key = prefsKey(p);
    // Skip no-op rewrite unless forced (user changed a pref)
    if (!opts.force && key === lastAppliedKey) return;
    // Empty defaults: do not wipe existing family theme CSS unless force
    if (!opts.force && !hasMeaningfulPrefs(p) && lastAppliedKey) return;

    try{
      var css = '';
      if (p.accent) {
        css += 'html,html[data-theme],body,body[data-theme]{--accent:'+p.accent+'!important;--accent-soft:'+p.accent+'33!important;}';
      }
      if (p.bg) {
        css += 'html,html[data-theme],body,body[data-theme]{--bg:'+p.bg+'!important;background:'+p.bg+'!important;}';
      }
      css += 'html{--radius:'+(p.radius||16)+'px!important;}';
      css += '.card,.panel,.sheet,.sb-cell,.task-card,.sh-card,button{border-radius:var(--radius,16px)!important;}';
      css += 'body[data-anim="low"] .bounce,body[data-anim="low"] .pulse{animation-duration:2.4s!important;}';
      css += 'body[data-anim="mid"] .bounce,body[data-anim="mid"] .pulse{animation-duration:1.4s!important;}';
      css += 'body[data-anim="high"] .bounce,body[data-anim="high"] .pulse{animation-duration:.8s!important;}';
      ensureCssRoot().textContent = css;
      if (document.body) {
        document.body.setAttribute('data-anim', p.anim || 'low');
        document.body.setAttribute('data-decor', p.decor || 'none');
      }
      var layer = document.getElementById('themeDecorLayer');
      if (!layer) {
        layer = document.createElement('div');
        layer.id = 'themeDecorLayer';
        layer.style.cssText = 'pointer-events:none;position:fixed;inset:0;z-index:0;opacity:.35';
        var app = document.getElementById('app');
        if (app && app.parentNode) app.parentNode.insertBefore(layer, app);
        else if (document.body) document.body.insertBefore(layer, document.body.firstChild);
      }
      var pat = DECOR_BG[p.decor] || '';
      layer.style.backgroundImage = pat || 'none';
      layer.style.display = (!pat || p.decor === 'none') ? 'none' : 'block';
      lastAppliedKey = key;
    }catch(e){}
  }

  function renderCustomSection(force){
    var hub = document.getElementById('themeHub546');
    if (!hub) return;
    var p = readPrefs();
    var key = prefsKey(p);
    var sec = hub.querySelector('[data-custom547]');
    if (!force && sec && lastRenderKey === key) return;

    rendering = true;
    try{
      if (!sec) {
        sec = document.createElement('div');
        sec.className = 'th-sec';
        sec.setAttribute('data-custom547', '1');
        var first = hub.querySelector('.th-sec');
        if (first && first.nextSibling) hub.insertBefore(sec, first.nextSibling);
        else hub.appendChild(sec);
      }
      var h = '<h3>\u06f2. \u0633\u0627\u062e\u062a \u062a\u0645 \u0634\u062e\u0635\u06cc</h3>';
      h += '<div style="font-size:12px;margin-bottom:8px">\u0631\u0646\u06af \u0627\u0635\u0644\u06cc</div><div class="th-row">';
      ACCENT_CHIPS.forEach(function(c){
        h += '<button type="button" class="th-chip'+(p.accent===c?' on':'')+'" data-act="c547-accent" data-c="'+c+'" style="background:'+c+';width:28px;height:28px;padding:0"></button>';
      });
      h += '<button type="button" class="th-chip" data-act="c547-accent-clear">\u067e\u0627\u06a9</button></div>';
      h += '<div style="font-size:12px;margin:10px 0 8px">\u067e\u0633\u200c\u0632\u0645\u06cc\u0646\u0647</div><div class="th-row">';
      BG_CHIPS.forEach(function(c){
        h += '<button type="button" class="th-chip'+(p.bg===c?' on':'')+'" data-act="c547-bg" data-c="'+c+'" style="background:'+c+';width:28px;height:28px;padding:0;border:1px solid #ddd"></button>';
      });
      h += '<button type="button" class="th-chip" data-act="c547-bg-clear">\u067e\u0627\u06a9</button></div>';
      h += '<div style="font-size:12px;margin:10px 0 8px">\u06af\u0648\u0634\u0647</div><div class="th-row">';
      [12,16,20,24].forEach(function(r){
        h += '<button type="button" class="th-chip'+(Number(p.radius)===r?' on':'')+'" data-act="c547-radius" data-r="'+r+'">'+r+'</button>';
      });
      h += '</div>';
      sec.innerHTML = h;
      lastRenderKey = key;
    }catch(e){}
    rendering = false;
  }

  function setPref(key, val){
    var p = readPrefs();
    p[key] = val;
    writePrefs(p, { save: false });
    applyVisual(p, { force: true });
    renderCustomSection(true);
    schedulePersist();
  }

  document.addEventListener('click', function(e){
    var t = e.target && e.target.closest && e.target.closest('[data-act]');
    if (!t) return;
    var act = t.getAttribute('data-act');
    if (act === 'c547-accent') { e.preventDefault(); e.stopPropagation(); setPref('accent', t.getAttribute('data-c') || ''); return; }
    if (act === 'c547-accent-clear') { e.preventDefault(); e.stopPropagation(); setPref('accent', ''); return; }
    if (act === 'c547-bg') { e.preventDefault(); e.stopPropagation(); setPref('bg', t.getAttribute('data-c') || ''); return; }
    if (act === 'c547-bg-clear') { e.preventDefault(); e.stopPropagation(); setPref('bg', ''); return; }
    if (act === 'c547-radius') { e.preventDefault(); e.stopPropagation(); setPref('radius', Number(t.getAttribute('data-r')) || 16); return; }
    if (act === 'theme-decor') {
      e.preventDefault(); e.stopPropagation();
      setPref('decor', t.getAttribute('data-d') || 'none');
      return;
    }
    if (act === 'theme-anim') {
      e.preventDefault(); e.stopPropagation();
      setPref('anim', t.getAttribute('data-a') || 'low');
      return;
    }
    if (act === 'theme-save') {
      if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; }
      writePrefs(readPrefs(), { save: true });
      applyVisual(readPrefs(), { force: true });
    }
  }, true);

  function bootOnce(){
    if (booted) return;
    booted = true;
    try{
      var p = readPrefs();
      if (hasMeaningfulPrefs(p)) applyVisual(p, { force: true });
    }catch(e){}
  }

  // Single boot — no 6x tick race against coordinator
  bootOnce();
  setTimeout(function(){ if (!booted) bootOnce(); }, 400);

  document.addEventListener('visibilitychange', function(){
    if (document.visibilityState === 'hidden' && saveTimer) {
      clearTimeout(saveTimer); saveTimer = null;
      writePrefs(readPrefs(), { save: true });
    }
  });

  window.__themeCustom547api = {
    applyVisual: function(p){ applyVisual(p || readPrefs(), { force: !!p }); },
    setPref: setPref,
    apply: function(){ applyVisual(readPrefs(), { force: true }); },
    readPrefs: readPrefs,
    writePrefs: writePrefs,
    hasMeaningfulPrefs: hasMeaningfulPrefs,
    render: function(){ renderCustomSection(true); },
    _test: { prefsKey: prefsKey, schedulePersist: schedulePersist, booted: function(){ return booted; } }
  };
  console.log('theme-custom-v547.7 active (single boot; no multi-stage rewrite)');
})();
