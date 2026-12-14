/* patch-ui-v105 — P0 partial UI for task mark + scores
 * - After mark, sync row classes from S (authoritative)
 * - Refresh visible score chips without full app.innerHTML
 * - Hint register-stable to skip delayed full render when patch ok
 * Does NOT change sync/cloud/ledger logic.
 */
(function(){
  if (window.__patchUi105) return;
  window.__patchUi105 = true;

  function fa(n){
    try{
      if (typeof window.fa === 'function') return window.fa(n);
      if (typeof faDigits === 'function') return faDigits(String(n));
    }catch(e){}
    try{
      return String(n).replace(/\d/g, function(d){
        return '۰۱۲۳۴۵۶۷۸۹'[+d];
      });
    }catch(e2){ return String(n); }
  }

  function todayK(){
    try{
      if (typeof curKey !== 'undefined' && curKey) return curKey;
      if (typeof todayKey === 'function') return todayKey();
    }catch(e){}
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0');
  }

  function taskStatusFromS(id){
    try{
      var k = todayK();
      var day = (S.days || {})[k] || {};
      var t = (day.tasks || {})[id];
      if (t && t.s) return t.s;
    }catch(e){}
    return null;
  }

  function findRows(id){
    var rows = [];
    var seen = {};
    try{
      document.querySelectorAll('[data-act="mark"][data-id="' + id + '"]').forEach(function(btn){
        var row = btn.closest('.sh-task, .task, .task-row, .beh-item, .bh-row, .behavior-row, [class*="task"]');
        if (!row) row = btn.parentElement && btn.parentElement.parentElement;
        if (row) {
          var key = row;
          if (!seen[key]) { seen[key] = 1; rows.push(row); }
        }
      });
    }catch(e){}
    return rows;
  }

  function patchTaskRow(id, status){
    if (!id) return false;
    var buttons = [];
    try{
      buttons = Array.prototype.slice.call(
        document.querySelectorAll('[data-act="mark"][data-id="' + id + '"]')
      );
    }catch(e){ return false; }
    if (!buttons.length) return false;

    var st = (status === undefined) ? taskStatusFromS(id) : status;
    buttons.forEach(function(btn){
      try{
        var s = btn.getAttribute('data-s');
        var on = (st && s === st);
        btn.classList.toggle('on', !!on);
        btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      }catch(e){}
    });

    var rows = findRows(id);
    rows.forEach(function(row){
      try{
        row.classList.toggle('done', st === 'done');
        row.classList.toggle('missed', st === 'missed');
        row.classList.toggle('s-done', st === 'done');
        row.classList.toggle('s-missed', st === 'missed');
        if (st === 'done' || st === 'missed') row.classList.remove('pend');
      }catch(e){}
    });
    return true;
  }

  function num(fnNames){
    for (var i = 0; i < fnNames.length; i++){
      try{
        var fn = window[fnNames[i]];
        if (typeof fn === 'function') {
          var v = fn();
          if (typeof v === 'number' && !isNaN(v)) return v;
        }
      }catch(e){}
    }
    return 0;
  }

  function patchScores(){
    var dayPts = num(['safeDayScore', 'dayScore']);
    var weekPts = num(['safeWeekScore', 'weekScore']);
    var avail = num(['safeAvailable', 'availablePoints']);
    var goal = 15;
    try{ goal = (S && S.goal) || 15; }catch(e){}

    function setAll(sel, text){
      try{
        document.querySelectorAll(sel).forEach(function(el){
          if (el && el.textContent !== text) el.textContent = text;
        });
      }catch(e){}
    }

    setAll('[data-score="day"]', fa(dayPts));
    setAll('[data-score="week"]', fa(weekPts));
    setAll('[data-score="available"]', fa(avail));
    setAll('[data-score="goal"]', fa(goal));

    // prize boxes used in child home
    setAll('.prize-box.day .pb-val', fa(dayPts) + ' امتیاز');
    setAll('.prize-box.week .pb-val', fa(weekPts) + ' امتیاز');

    // progress bar fill if present
    try{
      var pct = goal > 0 ? Math.max(0, Math.min(100, Math.round((weekPts / goal) * 100))) : 0;
      document.querySelectorAll('.sh-bar > i, .sh-bar i').forEach(function(el){
        el.style.width = pct + '%';
      });
    }catch(e){}

    return { day: dayPts, week: weekPts, avail: avail, goal: goal };
  }

  function afterMark(id){
    var st = taskStatusFromS(id);
    var ok = patchTaskRow(id, st);
    try{ patchScores(); }catch(e){}
    if (ok) {
      try{ window.__sarinaSkipNextRender = true; }catch(e){}
      try{ window.__patchUi105At = Date.now(); }catch(e){}
    }
    return ok;
  }

  window.patchTaskRow = patchTaskRow;
  window.patchScores = patchScores;
  window.patchUI = function(change){
    change = change || {};
    if (change.type === 'full') {
      try{
        if (typeof scheduleRender === 'function') scheduleRender('patch-full', true);
        else if (typeof render === 'function') render();
      }catch(e){}
      return;
    }
    if (change.type === 'task' || change.id) {
      afterMark(change.id);
      return;
    }
    if (change.type === 'score') {
      patchScores();
    }
  };

  // After mark click: app2 mutDay runs in bubble; we patch shortly after
  document.addEventListener('click', function(e){
    var t = e.target && e.target.closest && e.target.closest('[data-act="mark"]');
    if (!t) return;
    var id = t.getAttribute('data-id');
    if (!id) return;
    setTimeout(function(){ afterMark(id); }, 10);
    setTimeout(function(){ afterMark(id); }, 80);
  }, true);

  // Light CSS so on-state is visible even without full restyle
  try{
    if (!document.getElementById('patch-ui-v105-css')) {
      var st = document.createElement('style');
      st.id = 'patch-ui-v105-css';
      st.textContent = [
        '.sh-task.done, .task.done, .task-row.done{opacity:1}',
        '.sh-task .ok.on, button.ok.on{filter:none}',
        '.sh-task.done .ok.on, .task.done .ok.on{box-shadow:0 0 0 2px rgba(46,158,106,.35)}',
        '.sh-task.missed .no.on, .task.missed .no.on{box-shadow:0 0 0 2px rgba(232,106,74,.35)}'
      ].join('');
      document.head.appendChild(st);
    }
  }catch(e){}

  console.log('patch-ui-v105 P0 active');
})();
