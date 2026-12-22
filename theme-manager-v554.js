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
      var sels = ['[data-special="mascot"]','#shMascotOpen','#shMascotBtn','#shMascotPanel','.sh-mascot','.sh-pick-mascot','[data-act="mascot"]','[data-v="mascot"]','.mascot-wrap','.mascot-chip','#mascotTab'];
      document.querySelectorAll(sels.join(',')).forEach(function(el){
        try{ if (el && el.parentNode) el.parentNode.removeChild(el); }
        catch(e){ try{ el.style.display='none'; el.setAttribute('hidden',''); }catch(err){} }
      });
      document.querySelectorAll('#mainTabs button, .fun-tabs button, .tabs button').forEach(function(b){
        var lab = (b.textContent || '') + ' ' + (b.getAttribute('aria-label')||'');
        if (lab.indexOf('ماسکوت') >= 0 || b.getAttribute('data-v') === 'mascot' || b.getAttribute('data-act')==='mascot') {
          try{ if (b.parentNode) b.parentNode.removeChild(b); }catch(e){}
        }
      });
      try{ document.body.classList.remove('mascot-open','has-mascot'); }catch(e){}
    }catch(e){}
  }

  function releaseHubLock(){
    try{
      window.__themeHubOpenLock = false;
      window.__themeHubOpenLockAt = 0;
    }catch(e){}
  }

  function openHubOnce(){
    try{
      var now = Date.now();
      // Recover only stuck locks: panel closed AND debounce window expired (>600ms)
      try{
        if (window.__themeHubOpenLock) {
          var lockAt = Number(window.__themeHubOpenLockAt) || 0;
          var age = now - lockAt;
          var open = !!(document.body && document.body.classList && document.body.classList.contains('theme-hub-open'));
          var panel = document.getElementById('shThemePanel');
          var panelOpen = !!(panel && panel.style && panel.style.display !== 'none');
          if (!open && !panelOpen && age > 600) releaseHubLock();
        }
      }catch(e){ /* keep lock for debounce */ }

      if (window.__themeHubOpenLock) return;

      // Short debounce for double-tap only; closeHub always releases
      window.__themeHubOpenLock = true;
      window.__themeHubOpenLockAt = now;
      setTimeout(function(){
        try{
          if (!document.body.classList.contains('theme-hub-open'))
            releaseHubLock();
        }catch(e){ releaseHubLock(); }
      }, 350);

      try{ window.__themeHubOpenCount = (window.__themeHubOpenCount || 0) + 1; }catch(e){}
      if (window.__themeHub546api && typeof window.__themeHub546api.open === 'function') {
        try{
          window.__themeHub546api.open();
        }catch(err){
          releaseHubLock();
          return;
        }
        return;
      }
      releaseHubLock();
    }catch(e){
      releaseHubLock();
    }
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

    if (t.id === 'shThemeOpen' || t.getAttribute('data-special') === 'theme' || t.getAttribute('data-act') === 'theme-open') {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      openHubOnce();
      return;
    }

    var act = t.getAttribute('data-act');
    if (act === 'theme-pick' || act === 'theme') {
      var tid = normalizeThemeId(t.getAttribute('data-theme') || t.getAttribute('data-id') || t.getAttribute('data-v') || '');
      if (tid) {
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
  setTimeout(stripMascotUi, 2500);
  setTimeout(stripMascotUi, 6000);

  window.__themeManager554api = {
    normalizeThemeId: normalizeThemeId,
    stripMascotUi: stripMascotUi,
    openHubOnce: openHubOnce,
    releaseHubLock: releaseHubLock,
    allowed: ALLOWED
  };
  window.__themeManager553api = window.__themeManager554api;
  console.log('theme-manager-v554 active (hub lock lifecycle)');
})();
