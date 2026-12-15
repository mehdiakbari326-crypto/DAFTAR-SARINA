/* smart-refresh-v516 — STEP2 partial UI after cloud (no app.innerHTML)
 * STEP3: structSig for list identity (tasks/behaviors/health/rewards)
 * Patches: task/behavior button state, week/day score text, qalak numbers
 */
(function(){
  if (window.__smartRefresh516) return;
  window.__smartRefresh516 = true;

  function todayK(){
    try{
      if (typeof curKey !== 'undefined' && curKey) return curKey;
      if (typeof todayKey === 'function') return todayKey();
    }catch(e){}
    try{ return new Date().toISOString().slice(0,10); }catch(e){ return ''; }
  }

  function fa(n){
    try{ if (typeof window.fa === 'function') return window.fa(n); }catch(e){}
    return String(Math.round(Number(n)||0)).replace(/\d/g, function(d){ return '۰۱۲۳۴۵۶۷۸۹'[+d]; });
  }

  function taskStatus(id, k){
    try{
      var t = (((S.days||{})[k]||{}).tasks||{})[id];
      return (t && t.s) || null;
    }catch(e){ return null; }
  }

  function behStatus(kind, title, k){
    try{
      var key = (kind==='neg'?'neg:':'pos:') + title;
      var b = (((S.days||{})[k]||{}).behaviors||{})[key];
      if (!b) return null;
      return b.s || (b.done ? 'done' : null) || b;
    }catch(e){ return null; }
  }

  function patchMarkButtons(){
    var k = todayK();
    if (!k) return;
    try{
      document.querySelectorAll('[data-act="mark"][data-id]').forEach(function(btn){
        var id = btn.getAttribute('data-id');
        var want = btn.getAttribute('data-s');
        var st = taskStatus(id, k);
        var on = !!(st && want && st === want);
        try{ btn.classList.toggle('on', on); }catch(e){}
        var row = btn.closest('.sh-task, .task, .set-row, .card, div');
        if (row && row.classList) {
          if (st === 'done') { row.classList.add('done'); row.classList.remove('missed'); }
          else if (st === 'missed') { row.classList.add('missed'); row.classList.remove('done'); }
          else { row.classList.remove('done'); row.classList.remove('missed'); }
        }
      });
    }catch(e){}

    try{
      document.querySelectorAll('[data-act="mark-beh"]').forEach(function(btn){
        var kind = btn.getAttribute('data-kind') || 'pos';
        var title = btn.getAttribute('data-title') || '';
        var want = btn.getAttribute('data-s');
        var st = behStatus(kind, title, k);
        var on = !!(st && want && String(st) === String(want));
        try{ btn.classList.toggle('on', on); }catch(e){}
        var row = btn.closest('.sh-task, .task, .set-row, div');
        if (row && row.classList) {
          if (st === 'done') { row.classList.add('done'); row.classList.remove('missed'); }
          else if (st === 'missed') { row.classList.add('missed'); row.classList.remove('done'); }
          else { row.classList.remove('done'); row.classList.remove('missed'); }
        }
      });
    }catch(e){}
  }

  function scoreNums(){
    var week = 0, day = 0, avail = 0;
    try{
      if (typeof safeWeekScore === 'function') week = Number(safeWeekScore())||0;
      else if (typeof weekScore === 'function') week = Number(weekScore())||0;
    }catch(e){}
    try{
      if (typeof dayTotal === 'function') day = Number(dayTotal())||0;
      else if (typeof dayScore === 'function') day = Number(dayScore())||0;
    }catch(e){}
    try{
      if (typeof safeAvailable === 'function') avail = Number(safeAvailable())||0;
      else if (typeof availablePoints === 'function') avail = Number(availablePoints())||0;
    }catch(e){}
    return { week: week, day: day, avail: avail };
  }

  function patchScoreTexts(){
    var sc = scoreNums();
    try{
      document.querySelectorAll('p, .sh-card, section').forEach(function(el){
        var t = el.textContent || '';
        if (t.indexOf('امتیاز این هفته') >= 0 && el.tagName === 'P') {
          var spans = el.querySelectorAll('span[dir="ltr"]');
          if (spans.length >= 1) {
            var w = fa(sc.week);
            if (spans[0].textContent !== w) spans[0].textContent = w;
          }
        }
      });
    }catch(e){}
    try{
      document.querySelectorAll('.cal-points').forEach(function(el){
        var t = el.textContent || '';
        if (t.indexOf('امتیاز روز') >= 0) {
          var b = el.querySelector('b');
          if (b) {
            var v = (sc.day >= 0 ? '+' : '') + fa(sc.day);
            if (b.textContent !== v) b.textContent = v;
          }
        }
      });
    }catch(e){}
    try{
      var live = document.getElementById('adjLive');
      if (live) {
        var txt = 'امتیاز این هفته: ' + fa(sc.week) + ' · قابل خرج: ' + fa(sc.avail);
        if (live.textContent !== txt) live.textContent = txt;
      }
    }catch(e){}
  }

  function patchQalak(){
    try{
      if (window.__sarinaQalak && typeof window.__sarinaQalak.paint === 'function')
        window.__sarinaQalak.paint();
    }catch(e){}
  }

  function patchSyncDot(){
    try{
      document.querySelectorAll('.sync-dot,#syncDot').forEach(function(d){
        d.classList.add('on'); d.classList.remove('off');
        try{ d.style.background = '#3ddc97'; }catch(err){}
      });
    }catch(e){}
  }

  /** Structural signature: list identity, not day marks/scores */
  function structSig(d){
    d = d || (typeof S !== 'undefined' ? S : null);
    if (!d) return '';
    try{
      var tasks = (d.tasks || []).map(function(t){
        return String(t && t.id != null ? t.id : '') + ':' + String(t && t.title != null ? t.title : '');
      }).join(',');
      var pos = (d.posBehaviors || []).map(function(x){ return String(x); }).join('|');
      var neg = (d.negBehaviors || []).map(function(x){ return String(x); }).join('|');
      var health = (d.healthItems || []).map(function(h){
        return String(h && (h.id || h.title || h.t || h) || '');
      }).join(',');
      var rewards = (d.rewards || []).map(function(r){
        return String(r && (r.id || r.t || r.title || '') || '') + ':' + String(r && r.c != null ? r.c : '');
      }).join(',');
      var parentT = (d.parentTasks || []).map(function(t){
        return String(t && (t.id || t.title || t) || '');
      }).join(',');
      return [tasks, pos, neg, health, rewards, parentT].join('||');
    }catch(e){
      return String(Date.now());
    }
  }

  function smartRefresh(reason){
    try{
      if (!document.getElementById('app')) return false;
      if (!document.querySelector('#app .shell, #app main, .shell')) return false;
      patchMarkButtons();
      patchScoreTexts();
      patchQalak();
      patchSyncDot();
      return true;
    }catch(e){
      return false;
    }
  }

  window.smartRefresh = smartRefresh;
  window.structSigOf = structSig;
  window.__smartRefresh516api = {
    tasks: patchMarkButtons,
    scores: patchScoreTexts,
    qalak: patchQalak,
    all: smartRefresh,
    structSig: structSig
  };

  console.log('smart-refresh-v516 active (STEP2+3 partial + structSig)');
})();
