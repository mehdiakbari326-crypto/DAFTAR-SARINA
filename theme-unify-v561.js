/* theme-unify-v561: live Color Studio + card UI prefs + global surface skin
 * Extends theme-custom without replacing it. No open ownership. Metadata only on user change.
 */
(function(){
  if (window.__themeUnify561) return;
  window.__themeUnify561 = true;

  var CARD_OPACITY = [100, 92, 85];
  var CARD_SHADOW = [
    { id: 'soft', label: '\u0646\u0631\u0645', css: '0 6px 16px rgba(0,0,0,.06)' },
    { id: 'mid', label: '\u0645\u062a\u0648\u0633\u0637', css: '0 10px 24px rgba(0,0,0,.10)' },
    { id: 'strong', label: '\u0642\u0648\u06cc', css: '0 14px 32px rgba(0,0,0,.16)' }
  ];

  function readCardPrefs(){
    var o = { opacity: 100, shadow: 'mid' };
    try{
      if (typeof S !== 'undefined' && S && S.themePrefs) {
        if (S.themePrefs.cardOpacity != null) o.opacity = Number(S.themePrefs.cardOpacity) || 100;
        if (S.themePrefs.cardShadow) o.shadow = String(S.themePrefs.cardShadow);
      }
    }catch(e){}
    try{
      var lo = localStorage.getItem('sarina-theme-card-opacity');
      var ls = localStorage.getItem('sarina-theme-card-shadow');
      if (lo != null) o.opacity = Number(lo) || o.opacity;
      if (ls) o.shadow = ls;
    }catch(e){}
    if (CARD_OPACITY.indexOf(o.opacity) < 0) o.opacity = 100;
    if (!CARD_SHADOW.some(function(s){ return s.id === o.shadow; })) o.shadow = 'mid';
    return o;
  }

  function writeCardPrefs(o, persist){
    try{
      localStorage.setItem('sarina-theme-card-opacity', String(o.opacity));
      localStorage.setItem('sarina-theme-card-shadow', o.shadow);
    }catch(e){}
    try{
      if (typeof S !== 'undefined' && S) {
        S.themePrefs = S.themePrefs || {};
        S.themePrefs.cardOpacity = o.opacity;
        S.themePrefs.cardShadow = o.shadow;
        if (persist) {
          S.updatedAt = Date.now();
          S._fieldMeta = S._fieldMeta || {};
          S._fieldMeta.themePrefs = { at: Date.now(), eventId: 'tp-card-'+Date.now().toString(36) };
        }
      }
    }catch(e){}
    if (persist) {
      try{
        var api = window.__themeCustom547api;
        if (api && typeof api.writePrefs === 'function' && typeof api.readPrefs === 'function') {
          var p = api.readPrefs();
          // merge card fields into S before save path
          api.writePrefs(p, { save: true });
        } else if (typeof saveProfile === 'function') {
          saveProfile();
        } else if (typeof lsSave === 'function') {
          lsSave();
        }
      }catch(e){}
    }
  }

  function shadowCss(id){
    var s = CARD_SHADOW.find(function(x){ return x.id === id; });
    return (s && s.css) || CARD_SHADOW[1].css;
  }

  function ensureUnifyCss(){
    var st = document.getElementById('theme-unify-v561-css');
    if (!st) {
      st = document.createElement('style');
      st.id = 'theme-unify-v561-css';
      document.head.appendChild(st);
    }
    var cp = readCardPrefs();
    var alpha = Math.max(0.5, Math.min(1, (cp.opacity || 100) / 100));
    var sh = shadowCss(cp.shadow);
    // Broad surface selectors: today tasks, health cards, rewards, settings panels
    var surfaces = [
      '.card', '.sh-card', '.panel', '.sheet', '.sb-cell', '.task-card',
      '.health-card', '.hx-card', '.reward-card', '.rw-card', '.claim-card',
      '.settings-card', '.stat-card', '.fun-card', '.sh-panel', '.day-card',
      '.todo-item', '.task-row', '.beh-card', '.score-card'
    ].join(',');
    var css = '';
    css += surfaces + '{box-shadow:'+sh+'!important;}';
    if (alpha < 0.999) {
      css += surfaces + '{background-color:rgba(255,255,255,'+alpha+')!important;}';
    }
    // Accent-driven interactive states across app
    css += '.ok.on,.btn.on,[data-act="done"].on,.nav button.active{background:var(--accent-soft,var(--accent))!important;color:var(--accent-deep,var(--ink))!important;}';
    css += '.badge-star,.star-pill,.score-chip{background:var(--accent-soft)!important;color:var(--accent-deep)!important;border-color:var(--line)!important;}';
    css += '.progress-bar > span,.bar-fill{background:var(--accent)!important;}';
    css += '.health-card .val,.hx-val,.stat-val{color:var(--accent-deep,var(--ink))!important;}';
    // Live preview inside hub
    css += '#themePreview546.th-preview-live{transition:background .2s ease,box-shadow .2s ease}';
    css += '#themePreview546 .mini-card{transition:background .2s ease,border-radius .2s ease}';
    css += '#themeHub546 [data-card561] .th-chip.on{background:var(--accent-soft);border-color:var(--accent)}';
    st.textContent = css;
  }

  function refreshLivePreview(){
    try{
      var prev = document.getElementById('themePreview546');
      if (!prev) return;
      var api = window.__themeCustom547api;
      var prefs = (api && api.readPrefs) ? api.readPrefs() : {};
      var cp = readCardPrefs();
      var id = (window.__themeHub546api && window.__themeHub546api.getThemeId)
        ? window.__themeHub546api.getThemeId()
        : (document.documentElement.getAttribute('data-theme') || 'princess');
      var studio = window.__themeStudio560api;
      var meta = (studio && studio.byId && studio.byId[id]) || { name: id, emoji: '\ud83c\udfa8', sub: '' };
      var accent = prefs.accent || getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#E85A9B';
      var radius = Number(prefs.radius) || 16;
      if (!prev.classList.contains('th-preview-live')) prev.classList.add('th-preview-live');
      prev.style.borderRadius = Math.max(16, radius) + 'px';
      prev.innerHTML =
        '<div>'+meta.emoji+' \u062a\u0645: '+(meta.name||id)+'</div>'+
        '<div class="mini-card" style="border-radius:'+radius+'px;border:1px solid rgba(255,255,255,.35);background:rgba(255,255,255,.22)">'+'
        '\u06a9\u0627\u0631\u062a \u00b7 \u0634\u0641\u0627\u0641\u06cc\u062a '+cp.opacity+'% \u00b7 \u0633\u0627\u06cc\u0647 '+(cp.shadow)+'
        '</div>'+
        '<div style="font-size:11px;opacity:.9;margin-top:4px">accent: <span style="display:inline-block;width:12px;height:12px;border-radius:50%;background:'+accent+';vertical-align:middle"></span></div>';
    }catch(e){}
  }

  function renderCardSection(force){
    var hub = document.getElementById('themeHub546');
    if (!hub) return;
    var sec = hub.querySelector('[data-card561]');
    var cp = readCardPrefs();
    var key = cp.opacity + '|' + cp.shadow;
    if (!force && sec && sec.dataset.key === key) return;
    try{
      if (!sec) {
        sec = document.createElement('div');
        sec.className = 'th-sec';
        sec.setAttribute('data-card561', '1');
        // insert before preview/save section if possible
        var secs = hub.querySelectorAll('.th-sec');
        var target = null;
        for (var i = 0; i < secs.length; i++) {
          var t = (secs[i].querySelector('h3') || {}).textContent || '';
          if (t.indexOf('\u067e\u06cc\u0634') >= 0 || t.indexOf('\u0630\u062e\u06cc\u0631\u0647') >= 0) { target = secs[i]; break; }
        }
        if (target) hub.insertBefore(sec, target);
        else hub.appendChild(sec);
      }
      var h = '<h3><span class="badge">4</span> \u062a\u0646\u0638\u06cc\u0645\u0627\u062a \u06a9\u0627\u0631\u062a \u0648 UI</h3>';
      h += '<div style="font-size:12px;margin-bottom:6px">\u0634\u0641\u0627\u0641\u06cc\u062a \u06a9\u0627\u0631\u062a</div><div class="th-row">';
      CARD_OPACITY.forEach(function(v){
        h += '<button type="button" class="th-chip'+(cp.opacity===v?' on':'')+'" data-act="c561-opacity" data-v="'+v+'">'+v+'%</button>';
      });
      h += '</div>';
      h += '<div style="font-size:12px;margin:10px 0 6px">\u0634\u062f\u062a \u0633\u0627\u06cc\u0647</div><div class="th-row">';
      CARD_SHADOW.forEach(function(s){
        h += '<button type="button" class="th-chip'+(cp.shadow===s.id?' on':'')+'" data-act="c561-shadow" data-v="'+s.id+'">'+s.label+'</button>';
      });
      h += '</div>';
      sec.innerHTML = h;
      sec.dataset.key = key;
    }catch(e){}
  }

  // Patch custom setPref to refresh live preview + card section
  try{
    var api = window.__themeCustom547api;
    if (api && typeof api.setPref === 'function' && !api.setPref.__unify561) {
      var _set = api.setPref;
      api.setPref = function(key, val){
        var out = _set.apply(this, arguments);
        setTimeout(function(){ ensureUnifyCss(); refreshLivePreview(); renderCardSection(true); }, 20);
        return out;
      };
      api.setPref.__unify561 = true;
    }
  }catch(e){}

  document.addEventListener('click', function(e){
    var t = e.target && e.target.closest && e.target.closest('[data-act]');
    if (!t) return;
    var act = t.getAttribute('data-act');
    if (act === 'c561-opacity') {
      e.preventDefault(); e.stopPropagation();
      var o = readCardPrefs();
      o.opacity = Number(t.getAttribute('data-v')) || 100;
      writeCardPrefs(o, false);
      ensureUnifyCss();
      renderCardSection(true);
      refreshLivePreview();
      // debounce persist via custom path
      clearTimeout(window.__unify561SaveT);
      window.__unify561SaveT = setTimeout(function(){ writeCardPrefs(readCardPrefs(), true); }, 280);
      return;
    }
    if (act === 'c561-shadow') {
      e.preventDefault(); e.stopPropagation();
      var o2 = readCardPrefs();
      o2.shadow = t.getAttribute('data-v') || 'mid';
      writeCardPrefs(o2, false);
      ensureUnifyCss();
      renderCardSection(true);
      refreshLivePreview();
      clearTimeout(window.__unify561SaveT);
      window.__unify561SaveT = setTimeout(function(){ writeCardPrefs(readCardPrefs(), true); }, 280);
      return;
    }
    if (act === 'theme-pick' || act === 'theme' || act === 'c547-accent' || act === 'c547-bg' || act === 'c547-radius' || act === 'theme-decor' || act === 'theme-anim') {
      setTimeout(function(){ ensureUnifyCss(); refreshLivePreview(); renderCardSection(false); }, 30);
    }
    if (act === 'theme-save') {
      clearTimeout(window.__unify561SaveT);
      writeCardPrefs(readCardPrefs(), true);
      ensureUnifyCss();
    }
  }, true);

  document.addEventListener('visibilitychange', function(){
    if (document.visibilityState === 'hidden' && window.__unify561SaveT) {
      clearTimeout(window.__unify561SaveT);
      window.__unify561SaveT = null;
      writeCardPrefs(readCardPrefs(), true);
    }
  });

  // After hub opens, inject card section once
  var lastOpen = 0;
  setInterval(function(){
    try{
      var c = window.__themeHubOpenCount || 0;
      if (c !== lastOpen) {
        lastOpen = c;
        setTimeout(function(){
          ensureUnifyCss();
          renderCardSection(true);
          refreshLivePreview();
        }, 80);
      }
      var hub = document.getElementById('themeHub546');
      if (hub && hub.offsetParent !== null && !hub.querySelector('[data-card561]')) {
        renderCardSection(true);
      }
    }catch(e){}
  }, 500);

  ensureUnifyCss();
  setTimeout(ensureUnifyCss, 400);
  setTimeout(ensureUnifyCss, 1400);

  window.__themeUnify561api = {
    readCardPrefs: readCardPrefs,
    writeCardPrefs: writeCardPrefs,
    ensureUnifyCss: ensureUnifyCss,
    refreshLivePreview: refreshLivePreview,
    renderCardSection: renderCardSection
  };
  console.log('theme-unify-v561 active (live studio + card UI + global surfaces)');
})();
