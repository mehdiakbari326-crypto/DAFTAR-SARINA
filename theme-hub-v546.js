/* theme-hub-v546.2: 8 presets; scrollable panel; close always releases lock */
(function(){
  if (window.__themeHub546v2) return;
  window.__themeHub546v2 = true;
  window.__themeHub546 = true;
  window.__themeOwner546 = true;

  var PRESETS = [
    { id: 'princess',  name: '\u067e\u0631\u0646\u0633\u0633\u06cc',     sub: '\u0635\u0648\u0631\u062a\u06cc\u060c \u06cc\u0627\u0633\u06cc\u060c \u0637\u0644\u0627\u06cc\u06cc',     emoji: '\ud83d\udc51', bg: '#FFF5FB', ink: '#5B1A4A', accent: '#FF6BCB', soft: '#FFE3F4', line: '#FFD6EC', hero: 'linear-gradient(145deg,#FF6BCB,#FF9AD5 45%,#FFD36E)' },
    { id: 'galaxy',    name: '\u06a9\u0647\u06a9\u0634\u0627\u0646\u06cc',    sub: '\u0628\u0646\u0641\u0634\u060c \u0633\u0631\u0645\u0647\u200c\u0627\u06cc\u060c \u0633\u062a\u0627\u0631\u0647\u200c\u0627\u06cc', emoji: '\ud83c\udf0c', bg: '#0F0A1F', ink: '#F3E8FF', accent: '#A78BFA', soft: '#2E1065', line: '#4C1D95', hero: 'linear-gradient(145deg,#1E1B4B,#4C1D95 50%,#7C3AED)' },
    { id: 'rainbow',   name: '\u0631\u0646\u06af\u06cc\u0646\u200c\u06a9\u0645\u0627\u0646\u06cc', sub: '\u0631\u0646\u06af\u200c\u0647\u0627\u06cc \u0634\u0627\u062f \u0648 \u0645\u0644\u0627\u06cc\u0645',    emoji: '\ud83c\udf08', bg: '#FFF7FB', ink: '#4A1942', accent: '#F472B6', soft: '#FCE7F3', line: '#FBCFE8', hero: 'linear-gradient(135deg,#F472B6,#A78BFA 35%,#38BDF8 70%,#4ADE80)' },
    { id: 'garden',    name: '\u0628\u0627\u063a \u06af\u0644',     sub: '\u0633\u0628\u0632 \u0646\u0639\u0646\u0627\u06cc\u06cc\u060c \u0635\u0648\u0631\u062a\u06cc\u060c \u06a9\u0631\u0645', emoji: '\ud83c\udf38', bg: '#F0FDF6', ink: '#14532D', accent: '#34D399', soft: '#D1FAE5', line: '#A7F3D0', hero: 'linear-gradient(145deg,#6EE7B7,#F9A8D4 55%,#FDE68A)' },
    { id: 'ocean',     name: '\u0627\u0642\u06cc\u0627\u0646\u0648\u0633\u06cc',   sub: '\u0622\u0628\u06cc\u060c \u0641\u06cc\u0631\u0648\u0632\u0647\u200c\u0627\u06cc\u060c \u0633\u0641\u06cc\u062f',   emoji: '\ud83c\udf0a', bg: '#F0F9FF', ink: '#0C4A6E', accent: '#0EA5E9', soft: '#E0F2FE', line: '#BAE6FD', hero: 'linear-gradient(145deg,#0284C7,#22D3EE 50%,#E0F2FE)' },
    { id: 'strawberry',name: '\u062a\u0648\u062a\u200c\u0641\u0631\u0646\u06af\u06cc',  sub: '\u0635\u0648\u0631\u062a\u06cc\u060c \u0642\u0631\u0645\u0632\u060c \u0634\u06cc\u0631\u06cc',     emoji: '\ud83c\udf53', bg: '#FFF1F2', ink: '#881337', accent: '#FB7185', soft: '#FFE4E6', line: '#FECDD3', hero: 'linear-gradient(145deg,#FB7185,#FDA4AF 45%,#FFF1F2)' },
    { id: 'winter',    name: '\u0632\u0645\u0633\u062a\u0627\u0646\u06cc',    sub: '\u0622\u0628\u06cc \u06cc\u062e\u06cc\u060c \u0646\u0642\u0631\u0647\u200c\u0627\u06cc',       emoji: '\u2744\ufe0f', bg: '#F8FAFC', ink: '#1E293B', accent: '#38BDF8', soft: '#E0F2FE', line: '#E2E8F0', hero: 'linear-gradient(145deg,#E0F2FE,#F8FAFC 40%,#DBEAFE)' },
    { id: 'sunset',    name: '\u063a\u0631\u0648\u0628 \u0631\u0624\u06cc\u0627\u06cc\u06cc', sub: '\u0647\u0644\u0648\u06cc\u06cc\u060c \u0646\u0627\u0631\u0646\u062c\u06cc\u060c \u06cc\u0627\u0633\u06cc',   emoji: '\ud83c\udf05', bg: '#FFF7ED', ink: '#7C2D12', accent: '#FB923C', soft: '#FFEDD5', line: '#FED7AA', hero: 'linear-gradient(145deg,#FB923C,#F472B6 50%,#C4B5FD)' }
  ];
  var ALLOW = {};
  PRESETS.forEach(function(t){ ALLOW[t.id] = true; });

  var DECORS = [
    { id: 'none', label: '\u0628\u062f\u0648\u0646 \u062a\u0632\u0626\u06cc\u0646' },
    { id: 'stars', label: '\u0633\u062a\u0627\u0631\u0647 \u2b50' },
    { id: 'hearts', label: '\u0642\u0644\u0628 \ud83d\udc97' },
    { id: 'clouds', label: '\u0627\u0628\u0631 \u2601\ufe0f' },
    { id: 'flowers', label: '\u06af\u0644 \ud83c\udf37' },
    { id: 'rainbow', label: '\u0631\u0646\u06af\u06cc\u0646\u200c\u06a9\u0645\u0627\u0646 \ud83c\udf08' }
  ];

  var state = { open: false, decor: 'none', anim: 'low' };

  function releaseOpenLock(){
    try{
      window.__themeHubOpenLock = false;
      window.__themeHubOpenLockAt = 0;
    }catch(e){}
    try{
      if (window.__themeManager554api && typeof window.__themeManager554api.releaseHubLock === 'function') {
        window.__themeManager554api.releaseHubLock();
      }
    }catch(e){}
  }

  function getThemeId(){
    try{
      var id = (typeof S !== 'undefined' && S && S.theme) || localStorage.getItem('sarina-theme') || 'princess';
      if (!ALLOW[id]) {
        var map = { unicorn: 'princess', forest: 'garden', candy: 'strawberry', mint: 'garden', sky: 'ocean', peach: 'sunset', berry: 'strawberry', lavender: 'galaxy' };
        id = map[id] || 'princess';
      }
      return id;
    }catch(e){ return 'princess'; }
  }

  function ensureCss(){
    var st = document.getElementById('theme-hub-v546-css');
    if (!st) {
      st = document.createElement('style');
      st.id = 'theme-hub-v546-css';
      document.head.appendChild(st);
    }
    var themeRules = PRESETS.map(function(t){
      return '[data-theme="'+t.id+'"]{--bg:'+t.bg+';--ink:'+t.ink+';--accent:'+t.accent+';--accent-soft:'+t.soft+';--line:'+t.line+';--hero:'+t.hero+'}'+
        '[data-theme="'+t.id+'"] .hero,[data-theme="'+t.id+'"] .fun-hero{background:'+t.hero+'!important}';
    }).join('');
    st.textContent = [
      themeRules,
      /* Scrollable theme panel — critical for mobile */
      '#shThemePanel, #themeHubHost546{',
      '  display:block;',
      '  max-height:min(78vh, 720px);',
      '  overflow-y:auto!important;',
      '  overflow-x:hidden!important;',
      '  -webkit-overflow-scrolling:touch;',
      '  overscroll-behavior:contain;',
      '  touch-action:pan-y;',
      '  pointer-events:auto!important;',
      '  position:relative;',
      '  z-index:40;',
      '}',
      'body.theme-hub-open{',
      '  /* keep page from jumping; panel itself scrolls */',
      '  overscroll-behavior:none;',
      '}',
      'body.theme-hub-open #shThemePanel,',
      'body.theme-hub-open #themeHubHost546{',
      '  max-height:min(78vh, 720px);',
      '  overflow-y:auto!important;',
      '}',
      '#themeHub546{',
      '  direction:rtl;',
      '  padding:12px 12px 40px;',
      '  max-width:520px;',
      '  margin:0 auto;',
      '  pointer-events:auto!important;',
      '  touch-action:manipulation;',
      '}',
      '#themeHub546 h2{margin:0 0 8px;font-size:18px}',
      '#themeHub546 .th-sec{margin:16px 0;padding:12px;border-radius:18px;background:var(--surface,#fff);border:1px solid var(--line,#EDE4FF)}',
      '#themeHub546 .th-sec h3{margin:0 0 10px;font-size:14px}',
      '#themeHub546 .th-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}',
      '#themeHub546 .th-card{',
      '  border:2px solid var(--line,#EDE4FF);',
      '  border-radius:16px;',
      '  padding:10px;',
      '  text-align:center;',
      '  background:#fff;',
      '  cursor:pointer;',
      '  pointer-events:auto!important;',
      '  touch-action:manipulation;',
      '  -webkit-tap-highlight-color:rgba(155,109,255,.2);',
      '  user-select:none;',
      '}',
      '#themeHub546 .th-card.on{border-color:var(--accent,#9B6DFF);outline:2px solid var(--accent,#9B6DFF);background:var(--accent-soft,#F3ECFF)}',
      '#themeHub546 .th-swatch{height:56px;border-radius:12px;margin-bottom:8px;pointer-events:none}',
      '#themeHub546 .th-name{font-weight:800;font-size:13px;pointer-events:none}',
      '#themeHub546 .th-sub{font-size:11px;opacity:.75;margin-top:2px;pointer-events:none}',
      '#themeHub546 .th-row{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}',
      '#themeHub546 .th-chip{',
      '  border-radius:999px;padding:6px 12px;border:1px solid var(--line);',
      '  background:#fff;font-size:12px;font-weight:700;',
      '  cursor:pointer;pointer-events:auto!important;touch-action:manipulation;',
      '}',
      '#themeHub546 .th-chip.on{background:var(--accent-soft);border-color:var(--accent)}',
      '#themeHub546 .th-actions{display:flex;gap:8px;margin-top:12px}',
      '#themeHub546 .th-actions button{flex:1;border-radius:14px;padding:12px;font-weight:800;border:none;background:var(--accent,#9B6DFF);color:#fff;cursor:pointer;pointer-events:auto!important}',
      '#themeHub546 .th-actions button.sec{background:#fff;color:var(--ink);border:1px solid var(--line)}',
      '#themeHub546 .th-preview{border-radius:16px;padding:14px;background:var(--hero,linear-gradient(145deg,#FF6BCB,#FFD36E));color:#fff;font-weight:800}',
      '#shMascotOpen,#shMascotPanel,#shMascotBtn{display:none!important}',
      '.sh-mini #shMascotOpen{display:none!important}',
      'body.theme-hub-open .foot [data-special="mascot"]{display:none!important}',
      /* Kill any full-screen invisible overlay that blocks taps inside hub */
      'body.theme-hub-open .modal-backdrop,',
      'body.theme-hub-open .overlay-block{pointer-events:none!important}'
    ].join('');
  }

  function applyThemeLocal(id, opts){
    opts = opts || {};
    if (!ALLOW[id]) id = 'princess';
    try{
      if (typeof S !== 'undefined' && S) {
        S.theme = id;
        S.updatedAt = Date.now();
        S._fieldMeta = S._fieldMeta || {};
        S._fieldMeta.theme = { at: Date.now(), eventId: 'theme-'+id };
      }
    }catch(e){}
    try{
      document.documentElement.setAttribute('data-theme', id);
      if (document.body) document.body.setAttribute('data-theme', id);
      localStorage.setItem('sarina-theme', id);
      localStorage.setItem('sarina-theme-decor', state.decor || 'none');
      localStorage.setItem('sarina-theme-anim', state.anim || 'low');
    }catch(e){}
    try{ if (typeof applyTheme === 'function') applyTheme(); }catch(e){}
    if (opts.save) {
      try{ if (typeof saveProfile === 'function') saveProfile(); }catch(e){}
      try{ if (typeof lsSave === 'function') lsSave(); }catch(e){}
    }
    highlightSelected(id);
  }

  function highlightSelected(id){
    try{
      document.querySelectorAll('#themeHub546 .th-card').forEach(function(c){
        c.classList.toggle('on', c.getAttribute('data-t') === id);
      });
    }catch(e){}
  }

  function refreshChips(){
    try{
      document.querySelectorAll('#themeHub546 [data-act="theme-decor"]').forEach(function(b){
        b.classList.toggle('on', b.getAttribute('data-d') === state.decor);
      });
      document.querySelectorAll('#themeHub546 [data-act="theme-anim"]').forEach(function(b){
        b.classList.toggle('on', b.getAttribute('data-a') === state.anim);
      });
    }catch(e){}
  }

  function buildHubHtml(){
    var id = getThemeId();
    var h = '<div id="themeHub546">';
    h += '<h2>\ud83c\udfa8 \u062a\u0645 \u0633\u0627\u0631\u06cc\u0646\u0627</h2>';
    h += '<p class="muted" style="font-size:12px;margin:0 0 12px">\u0638\u0627\u0647\u0631 \u0628\u0631\u0646\u0627\u0645\u0647 \u0631\u0627 \u0627\u0646\u062a\u062e\u0627\u0628 \u06a9\u0646.</p>';
    h += '<div class="th-sec"><h3>\u06f1. \u062a\u0645\u200c\u0647\u0627\u06cc \u0622\u0645\u0627\u062f\u0647</h3><div class="th-grid">';
    PRESETS.forEach(function(t){
      h += '<button type="button" class="th-card'+(t.id===id?' on':'')+'" data-act="theme-pick" data-t="'+t.id+'">';
      h += '<div class="th-swatch" style="background:'+t.hero+'"></div>';
      h += '<div class="th-name">'+t.emoji+' '+t.name+'</div>';
      h += '<div class="th-sub">'+t.sub+'</div></button>';
    });
    h += '</div></div>';
    h += '<div class="th-sec"><h3>\u06f2. \u062c\u0644\u0648\u0647\u200c\u0647\u0627\u06cc \u0638\u0627\u0647\u0631\u06cc</h3><div class="th-row">';
    DECORS.forEach(function(d){
      h += '<button type="button" class="th-chip'+(state.decor===d.id?' on':'')+'" data-act="theme-decor" data-d="'+d.id+'">'+d.label+'</button>';
    });
    h += '</div><div class="th-row" style="margin-top:10px">';
    ['low','mid','high'].forEach(function(a){
      var lab = a==='low'?'\u0627\u0646\u06cc\u0645\u06cc\u0634\u0646 \u06a9\u0645':(a==='mid'?'\u0645\u062a\u0648\u0633\u0637':'\u0632\u06cc\u0627\u062f');
      h += '<button type="button" class="th-chip'+(state.anim===a?' on':'')+'" data-act="theme-anim" data-a="'+a+'">'+lab+'</button>';
    });
    h += '</div></div>';
    h += '<div class="th-sec"><h3>\u06f3. \u067e\u06cc\u0634\u200c\u0646\u0645\u0627\u06cc\u0634 \u0648 \u0630\u062e\u06cc\u0631\u0647</h3>';
    h += '<div class="th-preview" id="themePreview546">\u062a\u0645 \u0641\u0639\u0644\u06cc: '+(PRESETS.find(function(t){return t.id===id;})||PRESETS[0]).name+'</div>';
    h += '<div class="th-actions">';
    h += '<button type="button" data-act="theme-save">\u0630\u062e\u06cc\u0631\u0647 \u062a\u0645 \u2728</button>';
    h += '<button type="button" class="sec" data-act="theme-close">\u0628\u0633\u062a\u0646</button>';
    h += '</div></div></div>';
    return h;
  }

  function openHub(opts){
    opts = opts || {};
    ensureCss();
    state.open = true;
    try{ document.body.classList.add('theme-hub-open'); }catch(e){}
    hideMascotUi();
    var panel = document.getElementById('shThemePanel');
    if (panel) {
      panel.style.display = 'block';
      panel.style.visibility = 'visible';
      panel.style.opacity = '1';
      panel.style.pointerEvents = 'auto';
      panel.style.maxHeight = 'min(78vh, 720px)';
      panel.style.overflowY = 'auto';
      if (opts.force || !panel.dataset.themeHub546 || !panel.querySelector('#themeHub546')) {
        panel.innerHTML = buildHubHtml();
        panel.dataset.themeHub546 = '1';
        try{ window.__themeHubBuildCount = (window.__themeHubBuildCount || 0) + 1; }catch(e){}
      } else {
        highlightSelected(getThemeId());
        refreshChips();
      }
      var mp = document.getElementById('shMascotPanel');
      if (mp) { mp.style.display = 'none'; mp.innerHTML = ''; }
      return;
    }
    var main = document.querySelector('main') || document.getElementById('app');
    if (!main) return;
    var box = document.getElementById('themeHubHost546');
    if (!box) {
      box = document.createElement('div');
      box.id = 'themeHubHost546';
      main.insertBefore(box, main.firstChild);
    }
    box.style.display = 'block';
    box.style.pointerEvents = 'auto';
    box.style.maxHeight = 'min(78vh, 720px)';
    box.style.overflowY = 'auto';
    if (opts.force || !box.querySelector('#themeHub546')) {
      box.innerHTML = buildHubHtml();
      try{ window.__themeHubBuildCount = (window.__themeHubBuildCount || 0) + 1; }catch(e){}
    } else {
      highlightSelected(getThemeId());
      refreshChips();
    }
  }

  function closeHub(){
    state.open = false;
    try{
      document.body.classList.remove('theme-hub-open');
    }catch(e){}
    releaseOpenLock();
    var panel = document.getElementById('shThemePanel');
    if (panel) { panel.style.display = 'none'; }
    var host = document.getElementById('themeHubHost546');
    if (host) host.style.display = 'none';
  }

  function hideMascotUi(){
    try{
      ['shMascotOpen','shMascotPanel','shMascotBtn'].forEach(function(id){
        var el = document.getElementById(id);
        if (el) {
          if (id === 'shMascotPanel') { el.style.display = 'none'; el.innerHTML = ''; }
          else el.style.display = 'none';
        }
      });
      document.querySelectorAll('[data-special="mascot"], .mascot-panel, .mascot-grid').forEach(function(el){
        el.style.display = 'none';
      });
    }catch(e){}
  }

  document.addEventListener('click', function(e){
    var t = e.target && e.target.closest && e.target.closest('button, [data-act], a, .sh-mascot');
    if (!t) return;
    var act = t.getAttribute('data-act');
    if (act === 'theme-pick') {
      e.preventDefault(); e.stopPropagation();
      var id = t.getAttribute('data-t');
      applyThemeLocal(id, { save: false });
      try{
        var prev = document.getElementById('themePreview546');
        var p = PRESETS.find(function(x){ return x.id === id; });
        if (prev && p) prev.textContent = '\u062a\u0645 \u0641\u0639\u0644\u06cc: ' + p.name;
      }catch(err){}
      return;
    }
    if (act === 'theme-decor') {
      e.preventDefault(); e.stopPropagation();
      state.decor = t.getAttribute('data-d') || 'none';
      try{ localStorage.setItem('sarina-theme-decor', state.decor); }catch(err){}
      refreshChips(); return;
    }
    if (act === 'theme-anim') {
      e.preventDefault(); e.stopPropagation();
      state.anim = t.getAttribute('data-a') || 'low';
      try{ localStorage.setItem('sarina-theme-anim', state.anim); }catch(err){}
      refreshChips(); return;
    }
    if (act === 'theme-save') {
      e.preventDefault(); e.stopPropagation();
      applyThemeLocal(getThemeId(), { save: true });
      try{ if (typeof showToast === 'function') showToast('\u062a\u0645 \u0630\u062e\u06cc\u0631\u0647 \u0634\u062f \u2728'); }catch(err){}
      return;
    }
    if (act === 'theme-close') {
      e.preventDefault(); e.stopPropagation(); closeHub(); return;
    }
    if (act === 'theme') {
      e.preventDefault(); e.stopPropagation();
      var tid = t.getAttribute('data-t');
      if (tid && ALLOW[tid]) applyThemeLocal(tid, { save: true });
      return;
    }
  }, true);

  function boot(){
    ensureCss();
    try{
      state.decor = localStorage.getItem('sarina-theme-decor') || 'none';
      state.anim = localStorage.getItem('sarina-theme-anim') || 'low';
    }catch(e){}
    applyThemeLocal(getThemeId(), { save: false });
    hideMascotUi();
  }

  try{
    if (typeof render === 'function' && !render.__themeHub546) {
      var _r = render;
      render = function(){
        var o = _r.apply(this, arguments);
        setTimeout(function(){
          hideMascotUi();
          applyThemeLocal(getThemeId(), { save: false });
        }, 80);
        return o;
      };
      render.__themeHub546 = true;
    }
  }catch(e){}

  var n = 0;
  (function tick(){ boot(); if (++n < 8) setTimeout(tick, 400); })();

  window.__themeHub546api = { open: openHub, close: closeHub, apply: applyThemeLocal, presets: PRESETS, getThemeId: getThemeId, releaseOpenLock: releaseOpenLock };
  console.log('theme-hub-v546.2 active (scrollable panel + lock release)');
})();
