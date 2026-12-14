/* ui-smart-v109 — fundamental split: data sync ≠ full page render
 * Cloud/local data changes update only mutable widgets:
 *   task/behavior rows, scores, money bank, pending labels
 * Full render reserved for: tab change, structural settings, role/pin
 */
(function(){
  if (window.__uiSmart109) return;
  window.__uiSmart109 = true;

  function todayK(){
    try{
      if (typeof curKey !== 'undefined' && curKey) return curKey;
      if (typeof todayKey === 'function') return todayKey();
    }catch(e){}
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0');
  }

  function taskStatus(id, k){
    try{
      k = k || todayK();
      var day = (S.days || {})[k] || {};
      var t = (day.tasks || {})[id];
      return (t && t.s) || null;
    }catch(e){ return null; }
  }

  function behStatus(kind, title, k){
    try{
      if (typeof getBehStatus === 'function') return getBehStatus(k || todayK(), kind, title);
      k = k || todayK();
      var day = (S.days || {})[k] || {};
      var b = day.behaviors || {};
      var key = kind + ':' + title;
      return b[key] || null;
    }catch(e){ return null; }
  }

  function patchTaskButtons(){
    var k = todayK();
    var n = 0;
    try{
      document.querySelectorAll('[data-act="mark"][data-id]').forEach(function(btn){
        var id = btn.getAttribute('data-id');
        if (!id) return;
        var st = taskStatus(id, k);
        var s = btn.getAttribute('data-s');
        var on = !!(st && s === st);
        btn.classList.toggle('on', on);
        btn.setAttribute('aria-pressed', on ? 'true' : 'false');
        var row = btn.closest('.sh-task, .task, .task-row, [class*="task"]');
        if (row) {
          row.classList.toggle('done', st === 'done');
          row.classList.toggle('missed', st === 'missed');
          row.classList.toggle('s-done', st === 'done');
          row.classList.toggle('s-missed', st === 'missed');
        }
        n++;
      });
    }catch(e){}
    return n;
  }

  function patchBehButtons(){
    var k = todayK();
    var n = 0;
    try{
      document.querySelectorAll('[data-act="mark-beh"]').forEach(function(btn){
        var kind = btn.getAttribute('data-kind') || btn.dataset.kind || '';
        var title = btn.getAttribute('data-title') || btn.dataset.title || '';
        if (!title && btn.closest('.beh-item')) {
          var tEl = btn.closest('.beh-item').querySelector('.beh-title, .t');
          if (tEl) title = (tEl.textContent || '').replace(/خوب|بد|✅|⚠️/g, '').trim();
        }
        var st = behStatus(kind, title, k);
        var s = btn.getAttribute('data-s');
        var on = !!(st && s === st);
        btn.classList.toggle('on', on);
        var row = btn.closest('.beh-item, .bh-row, .behavior-row');
        if (row) {
          row.classList.toggle('s-done', st === 'done');
          row.classList.toggle('s-missed', st === 'missed');
          row.classList.toggle('done', st === 'done');
          row.classList.toggle('missed', st === 'missed');
        }
        n++;
      });
    }catch(e){}
    return n;
  }

  function patchScoresAndMoney(){
    try{ if (typeof window.patchScores === 'function') window.patchScores(); }catch(e){}
    try{ window.dispatchEvent(new CustomEvent('sarina-smart-refresh', { detail: { reason: 'scores' } })); }catch(e){}
  }

  function needsFullStructural(){
    try{
      if (typeof view !== 'undefined') {
        if (view === 'settings' || view === 'report') return true;
      }
    }catch(e){}
    return false;
  }

  function smartRefresh(reason){
    reason = reason || 'data';
    if (needsFullStructural() && reason === 'cloud') {
      try{
        if (typeof scheduleRender === 'function') scheduleRender('cloud-struct');
        else if (typeof render === 'function') {
          if (!window.__smartFullTimer) {
            window.__smartFullTimer = setTimeout(function(){
              window.__smartFullTimer = null;
              try{ render(); }catch(e){}
            }, 200);
          }
        }
      }catch(e){}
      return false;
    }

    var tasks = patchTaskButtons();
    var beh = patchBehButtons();
    patchScoresAndMoney();

    if (tasks === 0 && beh === 0) {
      try{
        var main = document.querySelector('#app main, main');
        if (!main || !main.children.length) {
          if (typeof scheduleRender === 'function') scheduleRender('empty-main');
          return false;
        }
      }catch(e){}
    }

    try{ window.__sarinaSkipNextRender = true; }catch(e){}
    return true;
  }

  window.smartRefresh = smartRefresh;
  window.__uiSmartRefresh = smartRefresh;

  console.log('ui-smart-v109 active');
})();
