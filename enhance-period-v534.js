/* enhance-period-v534 — apply review fixes to star bank + 30-day period claims without full enhance rewrite */
(function(){
  if (window.__enhancePeriod534) return;
  window.__enhancePeriod534 = true;

  function faSafe(n){
    try { return typeof fa==='function' ? fa(n) : String(n); } catch(e){ return String(n); }
  }

  function patchDom(){
    try {
      var goldLbl = document.querySelector('.sb-cell.gold .lbl');
      if (goldLbl) goldLbl.textContent = 'ستاره‌های کسب‌شده';
      var goldNum = document.querySelector('.sb-cell.gold .num');
      if (goldNum && typeof lifetimeScore === 'function') {
        goldNum.textContent = faSafe(lifetimeScore());
      }
      var pinkNum = document.querySelector('.sb-cell.pink .num');
      if (pinkNum && typeof safeAvailable === 'function') {
        pinkNum.textContent = faSafe(safeAvailable());
      }
      var hint = document.querySelector('.sb-hint');
      if (hint) hint.textContent = 'قابل خرج = کسب‌شده منهای جوایز گرفته‌شده';

      var monthBox = document.querySelector('.prize-box.month .pb-val');
      if (monthBox && typeof monthScore === 'function') {
        monthBox.textContent = faSafe(monthScore()) + ' امتیاز';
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
          monthBox.textContent = faSafe(Math.max(0, monthPts - monthSpent)) + ' امتیاز';
        } catch(e){}
      }
    } catch(e){}
  }

  var t = null;
  function schedule(){
    if (t) clearTimeout(t);
    t = setTimeout(patchDom, 50);
  }

  if (typeof MutationObserver !== 'undefined') {
    var obs = new MutationObserver(schedule);
    function arm(){
      if (document.body) {
        obs.observe(document.body, { childList: true, subtree: true });
        schedule();
      } else setTimeout(arm, 50);
    }
    arm();
  }
  setInterval(patchDom, 2000);
  console.log('enhance-period-v534 active');
})();
