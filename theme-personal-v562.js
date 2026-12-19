/* theme-personal-v562.2: device-local named slots + fx + atomic reset
 * slots and fx never go into S / mergeFamily.
 */
(function(){
  if (window.__themePersonal562v2) return;
  window.__themePersonal562v2 = true;
  window.__themePersonal562 = true;

  var MAX_SLOTS = 4;
  var DEFAULT_THEME = 'princess';
  var FX_LEVELS = [
    { id: 'off', label: '\u062e\u0627\u0645\u0648\u0634', decorOp: 0 },
    { id: 'low', label: '\u06a9\u0645', decorOp: 0.22 },
    { id: 'high', label: '\u0632\u06cc\u0627\u062f', decorOp: 0.48 }
  ];

  function readSlots(){
    var list = [];
    try{
      var raw = localStorage.getItem('sarina-device-personal-slots');
      if (raw) list = JSON.parse(raw) || [];
    }catch(e){}
    // migrate old key once
    if (!list.length) {
      try{
        var old = localStorage.getItem('sarina-theme-personal-slots');
        if (old) {
          list = JSON.parse(old) || [];
          localStorage.setItem('sarina-device-personal-slots', JSON.stringify(list));
        }
      }catch(e){}
    }
    // strip shared copies
    try{
      if (typeof S !== 'undefined' && S && S.themePersonalSlots) delete S.themePersonalSlots;
    }catch(e){}
    if (!Array.isArray(list)) list = [];
    return list.filter(function(x){ return x && x.id && x.name; }).slice(0, MAX_SLOTS);
  }

  function writeSlots(list){
    list = (list || []).slice(0, MAX_SLOTS);
    try{ localStorage.setItem('sarina-device-personal-slots', JSON.stringify(list)); }catch(e){}
    try{
      if (typeof S !== 'undefined' && S && S.themePersonalSlots) delete S.themePersonalSlots;
    }catch(e){}
  }

  function readFx(){
    var id = 'low';
    try{
      var ls = localStorage.getItem('sarina-device-fx');
      if (ls) id = ls;
      else {
        var old = localStorage.getItem('sarina-theme-fx');
        if (old) { id = old; localStorage.setItem('sarina-device-fx', id); }
      }
    }catch(e){}
    try{
      if (typeof S !== 'undefined' && S && S.themePrefs && 'fx' in S.themePrefs) delete S.themePrefs.fx;
    }catch(e){}
    if (!FX_LEVELS.some(function(x){ return x.id === id; })) id = 'low';
    return id;
  }

  function writeFx(id){
    if (!FX_LEVELS.some(function(x){ return x.id === id; })) id = 'low';
    try{ localStorage.setItem('sarina-device-fx', id); }catch(e){}
    try{
      if (typeof S !== 'undefined' && S && S.themePrefs && 'fx' in S.themePrefs) delete S.themePrefs.fx;
    }catch(e){}
  }

  function applyFx(id){
    id = id || readFx();
    var lvl = FX_LEVELS.find(function(x){ return x.id === id; }) || FX_LEVELS[1];
    try{
      document.body.setAttribute('data-fx', lvl.id);
      var layer = document.getElementById('themeDecorLayer');
      if (layer) {
        if (lvl.decorOp <= 0.001) {
          layer.style.display = 'none';
          layer.style.opacity = '0';
        } else {
          var decor = (document.body.getAttribute('data-decor') || 'none');
          layer.style.opacity = String(lvl.decorOp);
          if (decor !== 'none') layer.style.display = 'block';
        }
      }
      var st = document.getElementById('theme-personal-v562-css');
      if (!st) {
        st = document.createElement('style');
        st.id = 'theme-personal-v562-css';
        document.head.appendChild(st);
      }
      var css = '';
      if (lvl.id === 'off') {
        css += '.bounce,.pulse,.floaty,.shimmer,.spin-soft{animation:none!important;}';
        css += '#themeDecorLayer{display:none!important;}';
      } else if (lvl.id === 'high') {
        css += 'body[data-anim] .bounce,body[data-anim] .pulse,.floaty{animation-duration:.7s!important;}';
      }
      st.textContent = css;
    }catch(e){}
  }

  function snapshotCurrent(){
    var prefs = { accent:'', bg:'', radius:16, decor:'none', anim:'low' };
    try{
      var api = window.__themeCustom547api;
      if (api && api.readPrefs) prefs = api.readPrefs();
    }catch(e){}
    var card = { opacity:100, shadow:'mid' };
    try{
      if (window.__themeUnify561api && window.__themeUnify561api.readCardPrefs)
        card = window.__themeUnify561api.readCardPrefs();
    }catch(e){}
    var themeId = DEFAULT_THEME;
    try{
      if (window.__themeHub546api && window.__themeHub546api.getThemeId)
        themeId = window.__themeHub546api.getThemeId();
      else themeId = document.documentElement.getAttribute('data-theme') || DEFAULT_THEME;
    }catch(e){}
    return {
      id: 'ps-'+Date.now().toString(36),
      name: '',
      at: Date.now(),
      themeId: themeId,
      prefs: {
        accent: prefs.accent || '',
        bg: prefs.bg || '',
        radius: Number(prefs.radius) || 16,
        decor: prefs.decor || 'none',
        anim: prefs.anim || 'low'
      },
      card: { opacity: card.opacity || 100, shadow: card.shadow || 'mid' },
      fx: readFx()
    };
  }

  function applySnapshot(slot){
    if (!slot || !slot.prefs) return;
    // Apply all memory changes first, single shared save at end
    try{
      var api = window.__themeCustom547api;
      if (api && api.writePrefs && api.applyVisual) {
        var p = {
          accent: slot.prefs.accent || '',
          bg: slot.prefs.bg || '',
          radius: Number(slot.prefs.radius) || 16,
          decor: slot.prefs.decor || 'none',
          anim: slot.prefs.anim || 'low'
        };
        api.writePrefs(p, { save: false });
        api.applyVisual(p);
        if (typeof api.render === 'function') api.render();
      }
    }catch(e){}
    try{
      if (slot.themeId && window.__themeHub546api && typeof window.__themeHub546api.apply === 'function') {
        window.__themeHub546api.apply(slot.themeId, { save: false });
      } else if (slot.themeId && window.__themeHub546api && typeof window.__themeHub546api.setTheme === 'function') {
        window.__themeHub546api.setTheme(slot.themeId);
      } else if (slot.themeId) {
        document.documentElement.setAttribute('data-theme', slot.themeId);
        document.body.setAttribute('data-theme', slot.themeId);
        try{ if (typeof S !== 'undefined' && S) S.theme = slot.themeId; }catch(e0){}
        try{ localStorage.setItem('sarina-theme', slot.themeId); }catch(e0){}
      }
    }catch(e){}
    try{
      if (slot.card && window.__themeUnify561api && window.__themeUnify561api.writeCardPrefs) {
        window.__themeUnify561api.writeCardPrefs({
          opacity: Number(slot.card.opacity) || 100,
          shadow: slot.card.shadow || 'mid'
        });
        if (window.__themeUnify561api.ensureUnifyCss) window.__themeUnify561api.ensureUnifyCss();
      }
    }catch(e){}
    if (slot.fx) {
      writeFx(slot.fx);
      applyFx(slot.fx);
    }
    // single persist for shared theme fields only
    try{
      var api2 = window.__themeCustom547api;
      if (api2 && api2.writePrefs && api2.readPrefs) api2.writePrefs(api2.readPrefs(), { save: true });
      else if (typeof saveProfile === 'function') saveProfile();
      else if (typeof lsSave === 'function') lsSave();
    }catch(e){}
    try{
      if (window.__themeStudio560api && window.__themeStudio560api.refreshPreview)
        window.__themeStudio560api.refreshPreview();
      if (window.__themeUnify561api && window.__themeUnify561api.refreshLivePreview)
        window.__themeUnify561api.refreshLivePreview();
    }catch(e){}
  }

  function resetDefaults(){
    // Atomic: all in-memory, then one shared save
    try{
      var api = window.__themeCustom547api;
      if (api && api.writePrefs && api.applyVisual) {
        var p = { accent:'', bg:'', radius:16, decor:'none', anim:'low' };
        api.writePrefs(p, { save: false });
        api.applyVisual(p);
        if (typeof api.render === 'function') api.render();
      }
    }catch(e){}
    // Reset themeId to default
    try{
      if (window.__themeHub546api && typeof window.__themeHub546api.apply === 'function') {
        window.__themeHub546api.apply(DEFAULT_THEME, { save: false });
      } else {
        document.documentElement.setAttribute('data-theme', DEFAULT_THEME);
        document.body.setAttribute('data-theme', DEFAULT_THEME);
        try{ if (typeof S !== 'undefined' && S) S.theme = DEFAULT_THEME; }catch(e0){}
        try{ localStorage.setItem('sarina-theme', DEFAULT_THEME); }catch(e0){}
      }
    }catch(e){}
    try{
      if (window.__themeUnify561api && window.__themeUnify561api.writeCardPrefs) {
        window.__themeUnify561api.writeCardPrefs({ opacity:100, shadow:'mid' });
        if (window.__themeUnify561api.ensureUnifyCss) window.__themeUnify561api.ensureUnifyCss();
      }
    }catch(e){}
    writeFx('low');
    applyFx('low');
    // one shared save
    try{
      var api2 = window.__themeCustom547api;
      if (api2 && api2.writePrefs && api2.readPrefs) api2.writePrefs(api2.readPrefs(), { save: true });
      else if (typeof saveProfile === 'function') saveProfile();
      else if (typeof lsSave === 'function') lsSave();
    }catch(e){}
    try{
      if (window.__themeUnify561api && window.__themeUnify561api.refreshLivePreview)
        window.__themeUnify561api.refreshLivePreview();
      if (window.__themeStudio560api && window.__themeStudio560api.refreshPreview)
        window.__themeStudio560api.refreshPreview();
    }catch(e){}
    renderSection(true);
  }

  function renderSection(force){
    var hub = document.getElementById('themeHub546');
    if (!hub) return;
    var sec = hub.querySelector('[data-personal562]');
    var slots = readSlots();
    var fx = readFx();
    var key = fx + '|' + slots.map(function(s){ return s.id; }).join(',');
    if (!force && sec && sec.dataset.key === key) return;
    try{
      if (!sec) {
        sec = document.createElement('div');
        sec.className = 'th-sec';
        sec.setAttribute('data-personal562', '1');
        var secs = hub.querySelectorAll('.th-sec');
        var target = null;
        for (var i = 0; i < secs.length; i++) {
          var t = (secs[i].querySelector('h3') || {}).textContent || '';
          if (t.indexOf('\u067e\u06cc\u0634') >= 0 || t.indexOf('\u0630\u062e\u06cc\u0631\u0647') >= 0) { target = secs[i]; break; }
        }
        if (target) hub.insertBefore(sec, target);
        else hub.appendChild(sec);
      }
      var h = '<h3><span class="badge">P</span> \u062a\u0645 \u0634\u062e\u0635\u06cc \u0627\u06cc\u0646 \u062f\u0633\u062a\u06af\u0627\u0647</h3>';
      h += '<div style="font-size:12px;margin-bottom:6px">\u0634\u062f\u062a \u062c\u0644\u0648\u0647 (\u0641\u0642\u0637 \u0645\u062d\u0644\u06cc)</div><div class="th-row">';
      FX_LEVELS.forEach(function(lv){
        h += '<button type="button" class="th-chip'+(fx===lv.id?' on':'')+'" data-act="p562-fx" data-v="'+lv.id+'">'+lv.label+'</button>';
      });
      h += '</div>';
      h += '<div style="font-size:12px;margin:12px 0 6px">\u0630\u062e\u06cc\u0631\u0647 \u062a\u0645 \u0634\u062e\u0635\u06cc</div>';
      h += '<div class="th-row" style="gap:6px;flex-wrap:wrap">';
      h += '<input id="p562Name" type="text" maxlength="24" placeholder="\u0646\u0627\u0645 \u062a\u0645" style="flex:1;min-width:120px;padding:8px 10px;border-radius:12px;border:1px solid var(--line,#ddd);font-size:13px"/>';
      h += '<button type="button" class="th-chip" data-act="p562-save" style="background:var(--accent,#9B6DFF);color:#fff">\u0630\u062e\u06cc\u0631\u0647</button>';
      h += '</div>';
      if (slots.length) {
        h += '<div style="font-size:12px;margin:12px 0 6px">\u0630\u062e\u06cc\u0631\u0647\u200c\u0634\u062f\u0647\u200c\u0647\u0627</div><div class="th-row" style="flex-wrap:wrap;gap:6px">';
        slots.forEach(function(s){
          var accent = (s.prefs && s.prefs.accent) || 'var(--accent,#E85A9B)';
          h += '<button type="button" class="th-chip" data-act="p562-load" data-id="'+s.id+'" style="border:2px solid '+accent+'">'+esc(s.name)+'</button>';
          h += '<button type="button" class="th-chip" data-act="p562-del" data-id="'+s.id+'" style="opacity:.7">\u00d7</button>';
        });
        h += '</div>';
      }
      h += '<div class="th-row" style="margin-top:12px">';
      h += '<button type="button" class="th-chip" data-act="p562-reset" style="border:1px solid #fca5a5;color:#b91c1c">\u0628\u0627\u0632\u06af\u0634\u062a \u0628\u0647 \u067e\u06cc\u0634\u200c\u0641\u0631\u0636 (\u067e\u0631\u0646\u0633\u0633\u06cc)</button>';
      h += '</div>';
      sec.innerHTML = h;
      sec.dataset.key = key;
    }catch(e){}
  }

  function esc(s){
    return String(s||'').replace(/[&<>"']/g, function(c){
      return ({'&':'&','<':'<','>':'>','"':'"',"'":'&#39;'})[c];
    });
  }

  document.addEventListener('click', function(e){
    var t = e.target && e.target.closest && e.target.closest('[data-act]');
    if (!t) return;
    var act = t.getAttribute('data-act');
    if (act === 'p562-fx') {
      e.preventDefault(); e.stopPropagation();
      var v = t.getAttribute('data-v') || 'low';
      writeFx(v);
      applyFx(v);
      renderSection(true);
      return;
    }
    if (act === 'p562-save') {
      e.preventDefault(); e.stopPropagation();
      var input = document.getElementById('p562Name');
      var name = (input && input.value || '').trim();
      if (!name) { try{ if (input) input.focus(); }catch(e0){} return; }
      var slot = snapshotCurrent();
      slot.name = name.slice(0, 24);
      var list = readSlots().filter(function(x){ return x.name !== slot.name; });
      list.unshift(slot);
      writeSlots(list.slice(0, MAX_SLOTS));
      if (input) input.value = '';
      renderSection(true);
      return;
    }
    if (act === 'p562-load') {
      e.preventDefault(); e.stopPropagation();
      var id = t.getAttribute('data-id');
      var found = readSlots().find(function(x){ return x.id === id; });
      if (found) applySnapshot(found);
      renderSection(true);
      return;
    }
    if (act === 'p562-del') {
      e.preventDefault(); e.stopPropagation();
      var id2 = t.getAttribute('data-id');
      writeSlots(readSlots().filter(function(x){ return x.id !== id2; }));
      renderSection(true);
      return;
    }
    if (act === 'p562-reset') {
      e.preventDefault(); e.stopPropagation();
      resetDefaults();
      return;
    }
  }, true);

  try{
    if (window.__themePanelBus563api && window.__themePanelBus563api.onHub) {
      window.__themePanelBus563api.onHub(function(){ renderSection(true); applyFx(readFx()); });
    }
    document.addEventListener('sarina-theme-hub', function(){ renderSection(true); applyFx(readFx()); });
  }catch(e){}

  applyFx(readFx());
  setTimeout(function(){ applyFx(readFx()); }, 500);

  window.__themePersonal562api = {
    readSlots: readSlots,
    writeSlots: writeSlots,
    readFx: readFx,
    writeFx: writeFx,
    applyFx: applyFx,
    snapshotCurrent: snapshotCurrent,
    applySnapshot: applySnapshot,
    resetDefaults: resetDefaults,
    renderSection: renderSection,
    DEFAULT_THEME: DEFAULT_THEME
  };
  console.log('theme-personal-v562.2 active (device-local + atomic reset)');
})();
