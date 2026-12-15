/* theme-stable-v514 — 6 themes + no-jump theme switch on 5.14
 * THEME_OWNER_P1 sole click owner
 * - Theme change: only data-theme + saveProfile (NO full render)
 * - Keeps existing 3D/kawaii mascot scripts; does not replace them
 */
(function(){
  if (window.__themeStable514) return;
  window.__themeStable514 = true;
  window.__themeOwner514 = true; /* THEME_OWNER_P1 sole click owner */

  var SIX = [
    {id:'unicorn',  icon:'🦄', name:'یونیکورن'},
    {id:'princess', icon:'👑', name:'پرنسس'},
    {id:'ocean',    icon:'🌊', name:'اقیانوس'},
    {id:'forest',   icon:'🌲', name:'جنگل'},
    {id:'candy',    icon:'🍬', name:'شیرینی'},
    {id:'rainbow',  icon:'🌈', name:'رنگین‌کمان'}
  ];
  var ALLOW = {};
  SIX.forEach(function(t){ ALLOW[t.id] = true; });

  function ensureCss(){
    if (document.getElementById('theme-stable-v514-css')) return;
    var st = document.createElement('style');
    st.id = 'theme-stable-v514-css';
    st.textContent = [
      '[data-act="theme"]:not([data-t="unicorn"]):not([data-t="princess"]):not([data-t="ocean"]):not([data-t="forest"]):not([data-t="candy"]):not([data-t="rainbow"]){display:none!important}',
      '.sh-theme-grid-v59,[data-theme-grid]{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}',
      '.sh-theme-btn,button[data-act="theme"]{border-radius:16px;padding:10px 6px;background:var(--surface,#fff);border:2px solid var(--line,#EDE4FF);font-weight:800}',
      '.sh-theme-btn.on,button[data-act="theme"].on{outline:2px solid var(--accent,#9B6DFF);border-color:var(--accent,#9B6DFF);background:var(--accent-soft,#F3ECFF)}',
      '.th-emoji{font-size:22px;display:block}',
      '.th-name{font-size:11px;display:block;margin-top:4px}'
    ].join('');
    document.head.appendChild(st);
  }

  function applyThemeLocal(id, force){
    if (!ALLOW[id]) id = 'unicorn';
    var cur = '';
    try{ cur = document.documentElement.getAttribute('data-theme') || ''; }catch(e){}
    var same = (!force && cur === id);
    try{
      if (typeof S !== 'undefined' && S) {
        if (S.theme !== id) { S.theme = id; S.updatedAt = Date.now(); }
      }
    }catch(e){}
    if (!same) {
      try{
        document.documentElement.setAttribute('data-theme', id);
        if (document.body) document.body.setAttribute('data-theme', id);
        localStorage.setItem('sarina-theme', id);
      }catch(e){}
      try{ if (typeof applyTheme === 'function') applyTheme(); }catch(e){}
    }
    try{
      document.querySelectorAll('[data-act="theme"]').forEach(function(b){
        b.classList.toggle('on', b.getAttribute('data-t') === id);
      });
    }catch(e){}
  }

  function saveTheme(){
    try{
      if (typeof saveProfile === 'function') saveProfile();
      else if (typeof lsSave === 'function') lsSave();
    }catch(e){}
  }

  function rebuildThemeGrid(panel){
    if (!panel) return;
    var cur = 'unicorn';
    try{
      cur = (S && S.theme) || document.documentElement.getAttribute('data-theme') || 'unicorn';
    }catch(e){}
    if (!ALLOW[cur]) cur = 'unicorn';
    var h = '<div class="sh-theme-grid-v59" data-theme-grid="6">';
    SIX.forEach(function(w){
      h += '<button type="button" class="sh-theme-btn'+(cur===w.id?' on':'')+'" data-act="theme" data-t="'+w.id+'">';
      h += '<span class="th-emoji">'+w.icon+'</span><span class="th-name">'+w.name+'</span></button>';
    });
    h += '</div>';
    panel.innerHTML = h;
    panel.dataset.theme6 = '1';
  }

  document.addEventListener('click', function(e){
    var t = e.target && e.target.closest && e.target.closest('[data-act="theme"]');
    if (!t) return;
    var id = t.getAttribute('data-t') || (t.dataset && t.dataset.t);
    if (!id) return;
    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();
    if (!ALLOW[id]) {
      try{ if (typeof showToast === 'function') showToast('این تم در دسترس نیست'); }catch(err){}
      return;
    }
    applyThemeLocal(id);
    saveTheme();
    try{ if (typeof showToast === 'function') showToast('تم عوض شد ✨'); }catch(err){}
  }, true);

  function pruneLegacyThemeUI(){
    ensureCss();
    try{
      var panel = document.getElementById('shThemePanel');
      if (panel && panel.dataset.theme6 !== '1') rebuildThemeGrid(panel);
    }catch(e){}
    try{
      document.querySelectorAll('[data-act="theme"]').forEach(function(b){
        var id = b.getAttribute('data-t');
        if (id && !ALLOW[id]) b.style.display = 'none';
      });
    }catch(e){}
  }

  try{
    if (typeof render === 'function' && !render.__theme514) {
      var _r = render;
      render = function(){
        var o = _r.apply(this, arguments);
        setTimeout(function(){
          try{
            var id = (S && S.theme) || 'unicorn';
            if (ALLOW[id]) applyThemeLocal(id, false);
          }catch(e){}
          pruneLegacyThemeUI();
        }, 100);
        return o;
      };
      render.__theme514 = true;
    }
  }catch(e){}

  var n = 0;
  (function boot(){
    n++;
    ensureCss();
    try{
      var id = (typeof S !== 'undefined' && S && S.theme) || localStorage.getItem('sarina-theme') || 'unicorn';
      if (!ALLOW[id]) id = 'unicorn';
      applyThemeLocal(id);
    }catch(e){}
    pruneLegacyThemeUI();
    if (n < 4) setTimeout(boot, 700);
  })();

  setInterval(pruneLegacyThemeUI, 15000);

  console.log('theme-stable-v514 active (6 themes, no-jump, sole owner)');
})();
