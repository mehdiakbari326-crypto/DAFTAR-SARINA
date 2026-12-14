/* mark-fix-v110 — exclusive, reliable task/behavior mark handler
 * Early gate in index intercepts before app2; this module owns writes to S.
 */
(function(){
  if (window.__markFix110) return;
  window.__markFix110 = true;

  function todayK(){
    try{
      if (typeof curKey !== 'undefined' && curKey) return curKey;
      if (typeof todayKey === 'function') return todayKey();
    }catch(e){}
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0');
  }

  function parentMode(){
    try{
      if (typeof isParent !== 'undefined') return !!isParent;
      if (typeof deviceRole !== 'undefined') return deviceRole !== 'child';
      var r = localStorage.getItem('daftar-device-role-v2');
      return r !== 'child';
    }catch(e){ return true; }
  }

  function ensureDay(k){
    S.days = S.days || {};
    if (!S.days[k]) S.days[k] = { tasks: {}, notes: [], behaviors: {} };
    if (!S.days[k].tasks) S.days[k].tasks = {};
    if (!S.days[k].behaviors) S.days[k].behaviors = {};
    return S.days[k];
  }

  function taskTitle(id){
    try{
      var tsk = (S.tasks || []).find(function(x){ return x && x.id === id; });
      if (tsk && tsk.title) return tsk.title;
    }catch(e){}
    return '';
  }

  function persist(){
    try{ if (typeof lsSave === 'function') lsSave(); }catch(e){}
    try{ if (typeof saveProfile === 'function') saveProfile(); }catch(e){}
  }

  function paintMark(btn, id, st){
    try{
      document.querySelectorAll('[data-act="mark"][data-id="'+id+'"]').forEach(function(b){
        var on = st && b.getAttribute('data-s') === st;
        b.classList.toggle('on', !!on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      var row = btn.closest('.sh-task, .task, .task-row, .beh-item, [class*="task"]');
      if (row) {
        row.classList.toggle('done', st === 'done');
        row.classList.toggle('missed', st === 'missed');
        row.classList.toggle('s-done', st === 'done');
        row.classList.toggle('s-missed', st === 'missed');
      }
    }catch(e){}
    try{ if (typeof window.patchScores === 'function') window.patchScores(); }catch(e){}
    try{ window.dispatchEvent(new CustomEvent('sarina-smart-refresh', { detail: { reason: 'mark' } })); }catch(e){}
  }

  function paintBeh(btn, kind, title, st){
    try{
      var card = btn.closest('.beh-item, .bh-row, .behavior-row') || btn.parentElement;
      if (card) {
        card.querySelectorAll('[data-act="mark-beh"]').forEach(function(b){
          var on = st && b.getAttribute('data-s') === st;
          b.classList.toggle('on', !!on);
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        card.classList.toggle('done', st === 'done');
        card.classList.toggle('missed', st === 'missed');
        card.classList.toggle('s-done', st === 'done');
        card.classList.toggle('s-missed', st === 'missed');
      }
    }catch(e){}
    try{ if (typeof window.patchScores === 'function') window.patchScores(); }catch(e){}
  }

  function toast(msg){
    try{
      if (typeof showToast === 'function') showToast(msg);
      else if (typeof floatingToast === 'function') floatingToast(msg);
    }catch(e){}
  }

  function handleMark(btn){
    var id = btn.getAttribute('data-id');
    var s = btn.getAttribute('data-s');
    if (!id || !s) return false;
    var k = todayK();
    var title = taskTitle(id);
    if (!title) {
      try{
        var row = btn.closest('.sh-task, .task, .task-row');
        var el = row && row.querySelector('.t, .title, .task-title');
        if (el) title = (el.textContent || '').trim();
      }catch(e){}
    }

    if (!parentMode()) {
      try{
        if (typeof addPending === 'function') {
          var day0 = ensureDay(k);
          var prev = day0.tasks[id] && day0.tasks[id].s;
          var nextS = (prev === s) ? null : s;
          addPending('mark', { k: k, id: id, s: nextS, title: title },
            (nextS === 'done' ? 'انجام شد: ' : 'انجام نشد: ') + title);
          toast('درخواست برای والدین ارسال شد 🔔');
          return true;
        }
      }catch(e){}
    }

    var day = ensureDay(k);
    if (!day.tasks[id]) day.tasks[id] = { t: title };
    if (day.tasks[id].s === s) {
      delete day.tasks[id].s;
      paintMark(btn, id, null);
      toast('لغو شد');
    } else {
      day.tasks[id].s = s;
      day.tasks[id].t = title || day.tasks[id].t || '';
      paintMark(btn, id, s);
      toast(s === 'done' ? 'ثبت شد ✓' : 'ثبت شد');
    }
    persist();
    return true;
  }

  function handleBeh(btn){
    var kind = btn.getAttribute('data-kind') || '';
    var title = btn.getAttribute('data-title') || '';
    var s = btn.getAttribute('data-s');
    if (!title || !s) return false;
    var k = todayK();
    var key = kind + ':' + title;

    if (!parentMode()) {
      try{
        if (typeof addPending === 'function') {
          addPending('mark-beh', { k: k, kind: kind, title: title, s: s },
            (s === 'done' ? 'رفتار: ' : 'رفتار نشد: ') + title);
          toast('درخواست برای والدین ارسال شد 🔔');
          return true;
        }
      }catch(e){}
    }

    var day = ensureDay(k);
    if (day.behaviors[key] === s) {
      delete day.behaviors[key];
      paintBeh(btn, kind, title, null);
      toast('لغو شد');
    } else {
      day.behaviors[key] = s;
      paintBeh(btn, kind, title, s);
      toast('ثبت شد ✓');
    }
    persist();
    return true;
  }

  window.__markFixHandle = function(btn){
    try{
      var a = btn.getAttribute('data-act');
      if (a === 'mark') return handleMark(btn);
      if (a === 'mark-beh') return handleBeh(btn);
    }catch(err){
      try{ console.warn('mark-fix-v110', err); }catch(e2){}
    }
    return false;
  };

  document.addEventListener('click', function(e){
    try{
      var btn = e.target && e.target.closest && e.target.closest('[data-act="mark"],[data-act="mark-beh"]');
      if (!btn) return;
      if (btn.__markHandled110) return;
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      btn.__markHandled110 = true;
      setTimeout(function(){ try{ btn.__markHandled110 = false; }catch(e){} }, 300);
      window.__markFixHandle(btn);
    }catch(err){}
  }, true);

  console.log('mark-fix-v110 active');
})();
