/* theme-personal-v562: named personal themes + reset-to-default + global effect intensity
 * Does not own openHub. Uses theme-custom for visual prefs; extends themePrefs safely.
 */
(function(){
  if (window.__themePersonal562) return;
  window.__themePersonal562 = true;

  var MAX_SLOTS = 4;
  var FX_LEVELS = [
    { id: 'off', label: '\u062e\u0627\u0645\u0648\u0634', decorOp: 0, anim: 'low' },
    { id: 'low', label: '\u06a9\u0645', decorOp: 0.22, anim: 'low' },
    { id: 'high', label: '\u0632\u06cc\u0627\u062f', decorOp: 0.48, anim: 'high' }
  ];

  function readSlots(){
    var list = [];
    try{
      if (typeof S !== 'undefined' && S && Array.isArray(S.themePersonalSlots)) list = S.themePersonalSlots.slice();
    }catch(e){}
    if (!list.length) {
      try{
        var raw = localStorage.getItem('sarina-theme-personal-slots');
        if (raw) list = JSON.parse(raw) || [];
      }catch(e){}
    }
    if (!Array.isArray(list)) list = [];
    return list.filter(function(x){ return x && x.id && x.name; }).slice(0, MAX_SLOTS);
  }

  function writeSlots(list, persist){
    list = (list || []).slice(0, MAX_SLOTS);
    try{ localStorage.setItem('sarina-theme-personal-slots', JSON.stringify(list)); }catch(e){}
    try{
      if (typeof S !== 'undefined' && S) {
        S.themePersonalSlots = list;
        if (persist) {
          S.updatedAt = Date.now();
          S._fieldMeta = S._fieldMeta || {};
          S._fieldMeta.themePersonalSlots = { at: Date.now(), eventId: 'tps-'+Date.now().toString(36) };
        }
      }
    }catch(e){}
    if (persist) {
      try{
        if (typeof saveProfile === 'function') saveProfile();
        else if (typeof lsSave === 'function') lsSave();
      }catch(e){}
    }
  }

  function readFx(){
    var id = 'low';
    try{
      if (typeof S !== 'undefined' && S && S.themePrefs && S.themePrefs.fx) id = String(S.themePrefs.fx);
    }catch(e){}
    try{
      var ls = localStorage.getItem('sarina-theme-fx');
      if (ls) id = ls;
    }catch(e){}
    if (!FX_LEVELS.some(function(x){ return x.id === id; })) id = 'low';
    return id;
  }

  function writeFx(id, persist){
    if (!FX_LEVELS.some(function(x){ return x.id === id; })) id = 'low';
    try{ localStorage.setItem('sarina-theme-fx', id); }catch(e){}
    try{
      if (typeof S !== 'undefined' && S) {
        S.themePrefs = S.themePrefs || {};
        S.themePrefs.fx = id;
        if (persist) {
          S.updatedAt = Date.now();
          S._fieldMeta = S._fieldMeta || {};
          S._fieldMeta.themePrefs = { at: Date.now(), eventId: 'tp-fx-'+Date.now().toString(36) };
        }
      }
    }catch(e){}
    if (persist) {
      try{
        var api = window.__themeCustom547api;
        if (api && api.writePrefs && api.readPrefs) api.writePrefs(api.readPrefs(), { save: true });
        else if (typeof saveProfile === 'function') saveProfile();
        else if (typeof lsSave === 'function') lsSave();
      }catch(e){}
    }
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
          // only show if a decor pattern is active
          var decor = (document.body.getAttribute('data-decor') || 'none');
          layer.style.opacity = String(lvl.decorOp);
          if (decor !== 'none') layer.style.display = 'block';
        }
      }
      // global animation intensity override
      var st = document.getElementById('theme-personal-v562-css');
      if (!st) {
        st = document.createElement('style');
        st.id = 'theme-personal-v562-css';
        document.head.appendChild(st);
      }
      var css = '';
      if (lvl.id === 'off') {
        css += '.bounce,.pulse,.floaty,.shimmer{animation:none!important;transition:none!important;}';
        css += '#themeDecorLayer{display:none!important;}';
      } else if (lvl.id === 'high') {
        css += 'body[data-anim] .bounce,body[data-anim] .pulse{animation-duration:.7s!important;}';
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
    var themeId = 'princess';
    try{
      if (window.__themeHub546api && window.__themeHub546api.getThemeId)
        themeId = window.__themeHub546api.getThemeId();
      else themeId = document.documentElement.getAttribute('data-theme') || 'princess';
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
      if (slot.themeId && window.__themeHub546api && typeof window.__themeHub546api.setTheme === 'function') {
        window.__themeHub546api.setTheme(slot.themeId);
      } else if (slot.themeId) {
        document.documentElement.setAttribute('data-theme', slot.themeId);
        document.body.setAttribute('data-theme', slot.themeId);
        try{ if (typeof S !== 'undefined' && S) S.theme = slot.themeId; }catch(e0){}
      }
    }catch(e){}
    try{
      if (slot.card && window.__themeUnify561api && window.__themeUnify561api.writeCardPrefs) {
        window.__themeUnify561api.writeCardPrefs({
          opacity: Number(slot.card.opacity) || 100,
          shadow: slot.card.shadow || 'mid'
        }, false);
        if (window.__themeUnify561api.ensureUnifyCss) window.__themeUnify561api.ensureUnifyCss();
      }
    }catch(e){}
    if (slot.fx) {
      writeFx(slot.fx, false);
      applyFx(slot.fx);
    }
    // persist once after apply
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
    try{
      var api = window.__themeCustom547api;
      if (api && api.writePrefs && api.applyVisual) {
        var p = { accent:'', bg:'', radius:16, decor:'none', anim:'low' };
        api.writePrefs(p, { save: true });
        api.applyVisual(p);
        if (typeof api.render === 'function') api.render();
      }
    }catch(e){}
    try{
      if (window.__themeUnify561api && window.__themeUnify561api.writeCardPrefs) {
        window.__themeUnify561api.writeCardPrefs({ opacity:100, shadow:'mid' }, true);
        if (window.__themeUnify561api.ensureUnifyCss) window.__themeUnify561api.ensureUnifyCss();
      }
    }catch(e){}
    writeFx('low', true);
    applyFx('low');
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
      var h = '<h3><span class="badge">P</span> \u062a\u0645 \u0634\u062e\u0635\u06cc \u0648 \u0634\u062f\u062a \u062c\u0644\u0648\u0647</h3>';

      h += '<div style="font-size:12px;margin-bottom:6px">\u0634\u062f\u062a \u062c\u0644\u0648\u0647\u200c\u0647\u0627\u06cc \u0633\u0631\u0627\u0633\u0631\u06cc</div><div class="th-row">';
      FX_LEVELS.forEach(function(lv){
        h += '<button type="button" class="th-chip'+(fx===lv.id?' on':'')+'" data-act="p562-fx" data-v="'+lv.id+'">'+lv.label+'</button>';
      });
      h += '</div>';

      h += '<div style="font-size:12px;margin:12px 0 6px">\u0630\u062e\u06cc\u0631\u0647 \u062a\u0645 \u0634\u062e\u0635\u06cc \u0641\u0639\u0644\u06cc</div>';
      h += '<div class="th-row" style="gap:6px;flex-wrap:wrap">';
      h += '<input id="p562Name" type="text" maxlength="24" placeholder="\u0646\u0627\u0645 \u062a\u0645 (\u0645\u062b\u0644: \u0645\u0646)" style="flex:1;min-width:120px;padding:8px 10px;border-radius:12px;border:1px solid var(--line,#ddd);font-size:13px"/>';
      h += '<button type="button" class="th-chip" data-act="p562-save" style="background:var(--accent,#9B6DFF);color:#fff">\u0630\u062e\u06cc\u0631\u0647</button>';
      h += '</div>';

      if (slots.length) {
        h += '<div style="font-size:12px;margin:12px 0 6px">\u062a\u0645\u200c\u0647\u0627\u06cc \u0630\u062e\u06cc\u0631\u0647\u200c\u0634\u062f\u0647</div><div class="th-row" style="flex-wrap:wrap;gap:6px">';
        slots.forEach(function(s){
          var accent = (s.prefs && s.prefs.accent) || 'var(--accent,#E85A9B)';
          h += '<button type="button" class="th-chip" data-act="p562-load" data-id="'+s.id+'" style="border:2px solid '+accent+'">'+esc(s.name)+'</button>';
          h += '<button type="button" class="th-chip" data-act="p562-del" data-id="'+s.id+'" title="delete" style="opacity:.7">\u00d7</button>';
        });
        h += '</div>';
      } else {
        h += '<div class="muted" style="font-size:11px;margin-top:8px">\u0647\u0646\u0648\u0632 \u062a\u0645 \u0634\u062e\u0635\u06cc \u0630\u062e\u06cc\u0631\u0647 \u0646\u0634\u062f\u0647 (\u062d\u062f\u0627\u06a9\u062b\u0631 '+MAX_SLOTS+')</div>';
      }

      h += '<div class="th-row" style="margin-top:12px">';
      h += '<button type="button" class="th-chip" data-act="p562-reset" style="border:1px solid #fca5a5;color:#b91c1c">\u0628\u0627\u0632\u06af\u0634\u062a \u0628\u0647 \u067e\u06cc\u0634\u200c\u0641\u0631\u0636 \u062a\u0645</button>';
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
      writeFx(v, false);
      applyFx(v);
      renderSection(true);
      clearTimeout(window.__p562SaveT);
      window.__p562SaveT = setTimeout(function(){ writeFx(readFx(), true); }, 280);
      return;
    }

    if (act === 'p562-save') {
      e.preventDefault(); e.stopPropagation();
      var input = document.getElementById('p562Name');
      var name = (input && input.value || '').trim();
      if (!name) {
        try{ if (input) input.focus(); }catch(e0){}
        return;
      }
      var slot = snapshotCurrent();
      slot.name = name.slice(0, 24);
      var list = readSlots();
      // replace same name if exists
      list = list.filter(function(x){ return x.name !== slot.name; });
      list.unshift(slot);
      list = list.slice(0, MAX_SLOTS);
      writeSlots(list, true);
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
      var next = readSlots().filter(function(x){ return x.id !== id2; });
      writeSlots(next, true);
      renderSection(true);
      return;
    }

    if (act === 'p562-reset') {
      e.preventDefault(); e.stopPropagation();
      resetDefaults();
      return;
    }
  }, true);

  document.addEventListener('visibilitychange', function(){
    if (document.visibilityState === 'hidden' && window.__p562SaveT) {
      clearTimeout(window.__p562SaveT);
      window.__p562SaveT = null;
      writeFx(readFx(), true);
    }
  });

  var lastOpen = 0;
  setInterval(function(){
    try{
      var c = window.__themeHubOpenCount || 0;
      if (c !== lastOpen) {
        lastOpen = c;
        setTimeout(function(){ renderSection(true); applyFx(readFx()); }, 90);
      }
      var hub = document.getElementById('themeHub546');
      if (hub && hub.offsetParent !== null && !hub.querySelector('[data-personal562]')) {
        renderSection(true);
      }
    }catch(e){}
  }, 500);

  applyFx(readFx());
  setTimeout(function(){ applyFx(readFx()); }, 500);
  setTimeout(function(){ applyFx(readFx()); }, 1500);

  window.__themePersonal562api = {
    readSlots: readSlots,
    writeSlots: writeSlots,
    readFx: readFx,
    writeFx: writeFx,
    applyFx: applyFx,
    snapshotCurrent: snapshotCurrent,
    applySnapshot: applySnapshot,
    resetDefaults: resetDefaults,
    renderSection: renderSection
  };
  console.log('theme-personal-v562 active (named slots + reset + fx intensity)');
})();
