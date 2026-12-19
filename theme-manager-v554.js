/* theme-manager-v554: sole owner of theme open + open count + mascot strip */
(function(){
  if (window.__themeManager554) return;
  window.__themeManager554 = true;
  window.__themeManager553 = true;

  var ALLOWED = {
    princess:1, galaxy:1, rainbow:1, garden:1, ocean:1, strawberry:1, winter:1, sunset:1
  };
  var LEGACY_MAP = {
    unicorn:'princess', candy:'strawberry', mint:'garden', lavender:'galaxy',
    forest:'garden', sky:'ocean', peach:'sunset', berry:'strawberry'
  };

  function normalizeThemeId(id){
    id = String(id || '').trim();
    if (ALLOWED[id]) return id;
    if (LEGACY_MAP[id]) return LEGACY_MAP[id];
    if (id) return 'princess';
    return 'princess';
  }

  function stripMascotUi(){
    try{
      document.querySelectorAll('[data-special="mascot"], #shMascotOpen, #shMascotBtn, .sh-mascot, [data-act="mascot"]').forEach(function(el){
        try{ if (el && el.parentNode) el.parentNode.removeChild(el); }
        catch(e){ try{ el.style.display='none'; }catch(err){} }
      });
      var panel = document.getElementById('shMascotPanel');
      if (panel) { panel.style.display='none'; panel.innerHTML=''; }
      document.querySelectorAll('#mainTabs button, .fun-tabs button').forEach(function(b){
        var lab = b.textContent || '';
        if (lab.indexOf('\u0645\u0627\u0633\u06a9\u0648\u062a') >= 0 || b.getAttribute('data-v') === 'mascot') {
          try{ if (b.parentNode) b.parentNode.removeChild(b); }catch(e){}
        }
      });
    }catch(e){}
  }

  function openHubOnce(){
    try{
      if (window.__themeHubOpenLock) return;
      window.__themeHubOpenLock = true;
      setTimeout(function(){ window.__themeHubOpenLock = false; }, 400);
      try{ window.__themeHubOpenCount = (window.__themeHubOpenCount || 0) + 1; }catch(e){}
      if (window.__themeHub546api && typeof window.__themeHub546api.open === 'function') {
        window.__themeHub546api.open();
        return;
      }
    }catch(e){}
  }

  document.addEventListener('click', function(e){
    var t = e.target && e.target.closest && e.target.closest('[data-act], [data-special], button, a, #shThemeOpen, #shMascotOpen, #shMascotBtn');
    if (!t) return;

    if (t.id === 'shMascotOpen' || t.id === 'shMascotBtn' ||
        t.getAttribute('data-special') === 'mascot' || t.getAttribute('data-act') === 'mascot' ||
        (t.classList && (t.classList.contains('sh-mascot') || t.classList.contains('sh-pick-mascot')))) {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      stripMascotUi();
      return;
    }

    if (t.getAttribute('data-special') === 'theme' || t.id === 'shThemeOpen') {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      openHubOnce();
      return;
    }

    if ((t.getAttribute('data-act') === 'theme' || t.classList && t.classList.contains('sh-theme-btn')) &&
        !t.closest('#themeHub546')) {
      var tid = t.getAttribute('data-t') || t.getAttribute('data-theme');
      if (tid) {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        tid = normalizeThemeId(tid);
        try{
          if (window.__themeHub546api && typeof window.__themeHub546api.apply === 'function') {
            window.__themeHub546api.apply(tid, { save: true });
          } else {
            if (typeof S !== 'undefined' && S) S.theme = tid;
            document.documentElement.setAttribute('data-theme', tid);
            localStorage.setItem('sarina-theme', tid);
          }
        }catch(err){}
        try{
          var modal = document.getElementById('shNavModal');
          if (modal) modal.style.display = 'none';
          var oldPanel = document.getElementById('shThemePanel');
          if (oldPanel) oldPanel.style.display = 'none';
        }catch(err){}
      }
    }
  }, true);

  try{
    if (typeof MutationObserver !== 'undefined') {
      var obs = new MutationObserver(function(){
        var p = document.getElementById('shThemePanel');
        if (p && p.style.display !== 'none' && p.querySelector('.sh-theme-btn') && !p.closest('#themeHub546')) {
          p.style.display = 'none';
          p.innerHTML = '';
        }
      });
      var host = document.getElementById('app') || document.body;
      if (host) obs.observe(host, { childList: true, subtree: true, attributes: true, attributeFilter: ['style','class'] });
    }
  }catch(e){}

  try{
    var cur = (typeof S !== 'undefined' && S && S.theme) || localStorage.getItem('sarina-theme') || '';
    var n = normalizeThemeId(cur || 'princess');
    if (cur && n !== cur) {
      try{ if (typeof S !== 'undefined' && S) S.theme = n; }catch(e){}
      try{ localStorage.setItem('sarina-theme', n); }catch(e){}
      try{ document.documentElement.setAttribute('data-theme', n); }catch(e){}
    }
  }catch(e){}

  try{
    if (typeof render === 'function' && !render.__tm554) {
      var _r = render;
      render = function(){
        var out = _r.apply(this, arguments);
        setTimeout(stripMascotUi, 30);
        setTimeout(stripMascotUi, 150);
        return out;
      };
      render.__tm554 = true;
    }
  }catch(e){}

  setTimeout(stripMascotUi, 200);
  setTimeout(stripMascotUi, 800);

  window.__themeManager554api = {
    normalizeThemeId: normalizeThemeId,
    stripMascotUi: stripMascotUi,
    openHubOnce: openHubOnce,
    allowed: ALLOWED
  };
  window.__themeManager553api = window.__themeManager554api;
  console.log('theme-manager-v554 active (sole open count owner)');
})();
