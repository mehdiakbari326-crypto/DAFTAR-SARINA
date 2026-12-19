/* theme-manager-v553: single theme source + strip mascot from nav (keep stored data) */
(function(){
  if (window.__themeManager553) return;
  window.__themeManager553 = true;

  var ALLOWED = {
    princess:1, galaxy:1, rainbow:1, garden:1, ocean:1, strawberry:1, winter:1, sunset:1
  };
  var LEGACY_MAP = {
    unicorn:'princess', princess:'princess', candy:'strawberry', ocean:'ocean', mint:'garden',
    rainbow:'rainbow', sunset:'sunset', lavender:'galaxy', forest:'garden', sky:'ocean',
    peach:'sunset', berry:'strawberry', galaxy:'galaxy', garden:'garden', strawberry:'strawberry',
    winter:'winter'
  };

  function normalizeThemeId(id){
    id = String(id || '').trim();
    if (ALLOWED[id]) return id;
    if (LEGACY_MAP[id]) return LEGACY_MAP[id];
    return 'princess';
  }

  function stripMascotUi(){
    try{
      document.querySelectorAll('[data-special="mascot"], #shMascotOpen, #shMascotBtn, .sh-mascot, [data-act="mascot"]').forEach(function(el){
        try{
          if (el && el.parentNode) el.parentNode.removeChild(el);
        }catch(e){
          try{ el.style.display='none'; el.setAttribute('aria-hidden','true'); }catch(err){}
        }
      });
      var panel = document.getElementById('shMascotPanel');
      if (panel) {
        panel.style.display = 'none';
        panel.innerHTML = '';
      }
      document.querySelectorAll('#mainTabs button, .fun-tabs button').forEach(function(b){
        var lab = (b.textContent || '');
        if (lab.indexOf('\u0645\u0627\u0633\u06a9\u0648\u062a') >= 0 || b.getAttribute('data-v') === 'mascot') {
          try{ if (b.parentNode) b.parentNode.removeChild(b); }catch(e){}
        }
      });
    }catch(e){}
  }

  function ensureThemeOnlyNav(){
    try{
      var tabs = document.getElementById('mainTabs') || document.querySelector('.fun-tabs');
      if (!tabs) return;
      if (tabs.querySelector('[data-special="theme"]') || tabs.querySelector('[data-v="health"]')) {
        tabs.style.gridTemplateColumns = 'repeat(5, 1fr)';
      }
    }catch(e){}
  }

  function openHubOnly(){
    try{
      if (window.__themeHub546api && typeof window.__themeHub546api.open === 'function') {
        window.__themeHub546api.open();
        return true;
      }
    }catch(e){}
    return false;
  }

  document.addEventListener('click', function(e){
    var t = e.target && e.target.closest && e.target.closest('[data-act], [data-special], button, a');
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

    if (t.getAttribute('data-special') === 'theme' || t.id === 'shThemeOpen' ||
        (t.getAttribute('data-act') === 'view' && t.getAttribute('data-v') === 'theme')) {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      openHubOnly();
      return;
    }

    if (t.getAttribute('data-act') === 'theme' || t.getAttribute('data-act') === 'theme-pick') {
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
            try{
              if (typeof S !== 'undefined' && S) S.theme = tid;
              document.documentElement.setAttribute('data-theme', tid);
              localStorage.setItem('sarina-theme', tid);
            }catch(err){}
          }
        }catch(err){}
        try{
          var modal = document.getElementById('shNavModal');
          if (modal) modal.style.display = 'none';
        }catch(err){}
        return;
      }
    }
  }, true);

  try{
    if (typeof render === 'function' && !render.__tm553) {
      var _r = render;
      render = function(){
        var out = _r.apply(this, arguments);
        setTimeout(function(){ stripMascotUi(); ensureThemeOnlyNav(); }, 40);
        setTimeout(function(){ stripMascotUi(); }, 200);
        return out;
      };
      render.__tm553 = true;
    }
  }catch(e){}

  try{
    var cur = (typeof S !== 'undefined' && S && S.theme) || localStorage.getItem('sarina-theme') || 'princess';
    var n = normalizeThemeId(cur);
    if (n !== cur) {
      try{ if (typeof S !== 'undefined' && S) S.theme = n; }catch(e){}
      try{ localStorage.setItem('sarina-theme', n); }catch(e){}
      try{ document.documentElement.setAttribute('data-theme', n); }catch(e){}
    }
  }catch(e){}

  var n = 0;
  (function tick(){
    stripMascotUi();
    ensureThemeOnlyNav();
    if (++n < 20) setTimeout(tick, 250);
  })();
  setInterval(function(){ stripMascotUi(); ensureThemeOnlyNav(); }, 4000);

  window.__themeManager553api = {
    normalizeThemeId: normalizeThemeId,
    stripMascotUi: stripMascotUi,
    openHubOnly: openHubOnly,
    allowed: ALLOWED
  };
  console.log('theme-manager-v553 active (no mascot tab, single theme source)');
})();
