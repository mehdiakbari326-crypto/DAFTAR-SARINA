/* enhance-period-v534 — star bank gross/net labels + 30-day period claims
   v534.2: observe only score/reward roots; event-driven refresh; no 2s interval;
           clearer month label (period net of claims, floored at 0 = spendable-in-window) */
(function(){
  if (window.__enhancePeriod534) return;
  window.__enhancePeriod534 = true;

  var patching = false;
  var obs = null;
  var observedRoots = [];

  function faSafe(n){
    try { return typeof fa==='function' ? fa(n) : String(n); } catch(e){ return String(n); }
  }

  function setText(el, text){
    if (!el) return false;
    if (el.textContent === text) return false;
    el.textContent = text;
    return true;
  }

  function patchDom(){
    if (patching) return;
    patching = true;
    try {
      setText(document.querySelector('.sb-cell.gold .lbl'), 'ستاره‌های کسب‌شده');
      var goldNum = document.querySelector('.sb-cell.gold .num');
      if (goldNum && typeof lifetimeScore === 'function') {
        setText(goldNum, faSafe(lifetimeScore()));
      }

      setText(document.querySelector('.sb-cell.pink .lbl'), 'قابل خرج');
      var pinkNum = document.querySelector('.sb-cell.pink .num');
      if (pinkNum && typeof safeAvailable === 'function') {
        setText(pinkNum, faSafe(safeAvailable()));
      }

      setText(document.querySelector('.sb-hint'),
        'کسب‌شده = مجموع تاریخچه · قابل خرج = کسب‌شده منهای همه جوایز گرفته‌شده');

      var monthLbl = document.querySelector('.prize-box.month .pb-lab, .prize-box.month .lbl');
      if (monthLbl) setText(monthLbl, 'خالص ۳۰ روز (پس از جوایز همان بازه)');
      var monthBox = document.querySelector('.prize-box.month .pb-val');
      if (monthBox && typeof monthScore === 'function') {
        setText(monthBox, faSafe(monthScore()) + ' امتیاز');
      } else if (monthBox) {
        try {
          var today = todayKey();
          var monthKeys = [];
          for (var m = 0; m < 30; m++) monthKeys.push(addDays(today, -m));
          var monthPts = 0;
          monthKeys.forEach(function(k){ monthPts += score(dayStats(k)); });
          var monthSpent = 0;
          (S.claims || []).forEach(function(c){
            var ck = c && (c.k || c.day || c.date);
            if (ck && monthKeys.indexOf(ck) >= 0) monthSpent += Number(c.c) || 0;
          });
          setText(monthBox, faSafe(Math.max(0, monthPts - monthSpent)) + ' امتیاز');
        } catch(e){}
      }
    } catch(e){}
    finally {
      setTimeout(function(){ patching = false; }, 0);
    }
  }

  var t = null;
  function schedule(){
    if (patching) return;
    if (t) clearTimeout(t);
    t = setTimeout(function(){
      patchDom();
      rearmObserver();
    }, 60);
  }

  function scoreRoots(){
    var roots = [];
    try {
      document.querySelectorAll('.star-bank, .prize-box.month, section.star-bank').forEach(function(el){
        if (el && roots.indexOf(el) < 0) roots.push(el);
      });
    } catch(e){}
    return roots;
  }

  function rearmObserver(){
    if (typeof MutationObserver === 'undefined') return;
    if (!obs) {
      obs = new MutationObserver(function(mutations){
        if (patching) return;
        for (var i = 0; i < mutations.length; i++) {
          if (mutations[i].type === 'childList' &&
              (mutations[i].addedNodes.length || mutations[i].removedNodes.length)) {
            schedule();
            return;
          }
        }
      });
    }
    var roots = scoreRoots();
    if (!roots.length) {
      var app = document.getElementById('app');
      if (app && observedRoots.indexOf(app) < 0) {
        try { obs.observe(app, { childList: true, subtree: true }); observedRoots = [app]; } catch(e){}
      }
      return;
    }
    var same = roots.length === observedRoots.length &&
      roots.every(function(r, i){ return r === observedRoots[i]; });
    if (same) return;
    try { obs.disconnect(); } catch(e){}
    observedRoots = [];
    roots.forEach(function(r){
      try {
        obs.observe(r, { childList: true, subtree: true });
        observedRoots.push(r);
      } catch(e){}
    });
  }

  function bindDataEvents(){
    try {
      document.addEventListener('sarina:score-changed', schedule, false);
      document.addEventListener('sarina:soft-refresh', schedule, false);
      document.addEventListener('sarina:render', schedule, false);
    } catch(e){}
    try {
      var api = window.__stableCore94api;
      if (api && typeof api.softRefresh === 'function' && !api.softRefresh.__ep534) {
        var orig = api.softRefresh;
        api.softRefresh = function(){
          var r = orig.apply(this, arguments);
          schedule();
          return r;
        };
        api.softRefresh.__ep534 = true;
      }
    } catch(e){}
  }

  function arm(){
    if (!document.body) { setTimeout(arm, 40); return; }
    bindDataEvents();
    rearmObserver();
    schedule();
  }
  arm();

  setInterval(function(){
    if (patching) return;
    try {
      var gold = document.querySelector('.sb-cell.gold .num');
      if (!gold) { rearmObserver(); return; }
      if (typeof lifetimeScore === 'function') {
        var want = faSafe(lifetimeScore());
        if (gold.textContent !== want) schedule();
      }
    } catch(e){}
  }, 15000);

  console.log('enhance-period-v534 active (scoped+event)');
})();
