/* theme-custom-v547.4: scoped observer, debounced save, device-local, save report */
(function(){
  if (window.__themeCustom547v4) return;
  window.__themeCustom547v4 = true;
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
  var lastHubSeen = false;
  var lastRenderKey = '';
  var saveTimer = null;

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

  function writePrefs(p, opts){
    opts = opts || {};
    try{
      if (typeof S !== 'undefined' && S) {
        S.themePrefs = {
          accent: p.accent || '',
          bg: p.bg || '',
          radius: Number(p.radius) || 16,
          decor: p.decor || 'none',
          anim: p.anim || 'low'
        };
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

  function applyVisual(p){
    p = p || readPrefs();
    try{
      var css = '';
      if (p.accent) css += 'html,html[data-theme],body,body[data-theme]{--accent:'+p.accent+'!important;--accent-soft:'+p.accent+'33!important;}';
      if (p.bg) css += 'html,html[data-theme],body,body[data-theme]{--bg:'+p.bg+'!important;background:'+p.bg+'!important;}';
      css += 'html{--radius:'+(p.radius||16)+'px!important;}';
      css += '.card,.panel,.sheet,.sb-cell,.task-card,.sh-card,button{border-radius:var(--radius,16px)!important;}';
      css += 'body[data-anim="low"] .bounce,body[data-anim="low"] .pulse{animation-duration:2.4s!important;}';
      css += 'body[data-anim="mid"] .bounce,body[data-anim="mid"] .pulse{animation-duration:1.4s!important;}';
      css += 'body[data-anim="high"] .bounce,body[data-anim="high"] .pulse{animation-duration:.8s!important;}';
      ensureCssRoot().textContent = css;
      document.body.setAttribute('data-anim', p.anim || 'low');
      var layer = document.getElementById('themeDecorLayer');
      if (!layer) {
        layer = document.createElement('div');
        layer.id = 'themeDecorLayer';
        layer.style.cssText = 'pointer-events:none;position:fixed;inset:0;z-index:1;opacity:.5';
        document.body.appendChild(layer);
      }
      var pat = DECOR_BG[p.decor] || '';
      layer.style.backgroundImage = pat || 'none';
      layer.style.display = (!pat || p.decor === 'none') ? 'none' : 'block';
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
      h += '<div style="font-size:12px;margin-bottom:6px">\u0631\u0646\u06af \u0627\u0635\u0644\u06cc</div><div class="th-row">';
      ACCENT_CHIPS.forEach(function(c){
        var on = p.accent === c;
        h += '<button type="button" data-act="c547-accent" data-c="'+c+'" style="width:28px;height:28px;border-radius:99px;border:2px solid #fff;box-shadow:0 0 0 '+(on?'2px var(--accent,#9B6DFF)':'1px #ddd')+';background:'+c+'"></button>';
      });
      h += '<button type="button" class="th-chip" data-act="c547-accent-clear">\u067e\u06cc\u0634\u200c\u0641\u0631\u0636</button></div>';
      h += '<div style="font-size:12px;margin:10px 0 6px">\u067e\u0633\u200c\u0632\u0645\u06cc\u0646\u0647</div><div class="th-row">';
      BG_CHIPS.forEach(function(c){
        var on = p.bg === c;
        h += '<button type="button" data-act="c547-bg" data-c="'+c+'" style="width:28px;height:28px;border-radius:99px;border:2px solid #fff;box-shadow:0 0 0 '+(on?'2px var(--accent,#9B6DFF)':'1px #ddd')+';background:'+c+'"></button>';
      });
      h += '<button type="button" class="th-chip" data-act="c547-bg-clear">\u067e\u06cc\u0634\u200c\u0641\u0631\u0636</button></div>';
      h += '<div style="font-size:12px;margin:10px 0 6px">\u06af\u0631\u062f\u06cc \u06af\u0648\u0634\u0647\u200c\u0647\u0627</div><div class="th-row">';
      [12,16,22].forEach(function(r){
        h += '<button type="button" class="th-chip'+(p.radius===r?' on':'')+'" data-act="c547-radius" data-r="'+r+'">'+r+'px</button>';
      });
      h += '</div>';
      sec.innerHTML = h;
      lastRenderKey = key;
    }finally{
      setTimeout(function(){ rendering = false; }, 0);
    }
  }

  function setPref(key, val){
    var p = readPrefs();
    p[key] = val;
    writePrefs(p, { save: false });
    applyVisual(p);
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
    if (act === 'theme-decor') { setPref('decor', t.getAttribute('data-d') || 'none'); return; }
    if (act === 'theme-anim') { setPref('anim', t.getAttribute('data-a') || 'low'); return; }
    if (act === 'theme-save') {
      if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; }
      writePrefs(readPrefs(), { save: true });
      applyVisual(readPrefs());
    }
  }, true);

  var obs;
  function onDomMut(){
    if (rendering) return;
    var hub = document.getElementById('themeHub546');
    var open = !!hub;
    if (open && !lastHubSeen) {
      lastHubSeen = true;
      lastRenderKey = '';
      renderCustomSection(true);
      applyVisual(readPrefs());
    } else if (!open && lastHubSeen) {
      lastHubSeen = false;
    }
  }

  function watchHub(){
    try{
      if (obs) return;
      if (typeof MutationObserver === 'undefined') return;
      var host = document.getElementById('app') || document.body;
      if (!host) return;
      obs = new MutationObserver(function(muts){
        if (rendering) return;
        var relevant = false;
        for (var i=0;i<muts.length;i++){
          var m = muts[i];
          var nodes = [];
          if (m.addedNodes) for (var a=0;a<m.addedNodes.length;a++) nodes.push(m.addedNodes[a]);
          if (m.removedNodes) for (var r=0;r<m.removedNodes.length;r++) nodes.push(m.removedNodes[r]);
          for (var j=0;j<nodes.length;j++){
            var n = nodes[j];
            if (!n || n.nodeType !== 1) continue;
            if (n.id === 'themeHub546' || n.id === 'themeHubHost546' || n.id === 'shThemePanel') { relevant = true; break; }
            if (n.querySelector && (n.querySelector('#themeHub546') || n.querySelector('#themeHubHost546') || n.querySelector('#shThemePanel'))) { relevant = true; break; }
          }
          if (relevant) break;
        }
        if (relevant) onDomMut();
      });
      obs.observe(host, { childList: true, subtree: true });
    }catch(e){}
  }

  function boot(){
    applyVisual(readPrefs());
    onDomMut();
    watchHub();
  }

  document.addEventListener('sarina:soft-refresh', function(){
    try{ applyVisual(readPrefs()); }catch(e){}
  }, false);

  try{
    document.addEventListener('visibilitychange', function(){
      if (document.visibilityState === 'hidden' && saveTimer) {
        clearTimeout(saveTimer); saveTimer = null;
        writePrefs(readPrefs(), { save: true });
      }
    });
  }catch(e){}

  var n = 0;
  (function tick(){ boot(); if (++n < 6) setTimeout(tick, 300); })();

  window.__themeCustom547api = {
    apply: function(){ applyVisual(readPrefs()); },
    readPrefs: readPrefs,
    writePrefs: writePrefs,
    render: function(){ renderCustomSection(true); },
    _test: { prefsKey: prefsKey, schedulePersist: schedulePersist }
  };
  console.log('theme-custom-v547.4 active (no observer loop, debounced save)');
})();
