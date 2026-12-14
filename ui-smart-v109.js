/* ui-smart-v109b — data sync ≠ full page render
 * - Status/score changes: patch in place (no jump)
 * - Structural changes (task list, rewards, health defs, behaviors list):
 *   allow one coalesced full render so UI stays correct
 */
(function(){
  if (window.__uiSmart109b) return;
  window.__uiSmart109b = true;
  window.__uiSmart109 = true;

  var lastStruct = '';

  function todayK(){
    try{
      if (typeof curKey !== 'undefined' && curKey) return curKey;
      if (typeof todayKey === 'function') return todayKey();
    }catch(e){}
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0');
  }

  function structSig(){
    try{
      var t = (S.tasks || []).map(function(x){ return (x&&x.id)+':'+(x&&x.title); }).join('|');
      var p = (S.posBehaviors || []).join('|');
      var n = (S.negBehaviors || []).join('|');
      var r = (S.rewards || []).map(function(x){ return (x&&x.id)+':'+(x&&x.title)+':'+(x&&x.cost); }).join('|');
      var h = (S.healthItems || []).map(function(x){ return (x&&x.id)+':'+(x&&x.title); }).join('|');
      var pt = (S.parentTasks || []).map(function(x){ return (x&&x.id)+':'+(x&&x.title); }).join('|');
      var g = String(S.goal||'')+'|'+String(S.tomanPerStar||'');
      var pend = (S.pendingChanges || []).length;
      return [t,p,n,r,h,pt,g,pend].join('##');
    }catch(e){ return String(Date.now()); }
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
      if (typeof getBehStatus === 'function') return getBehStatus(k || todayKey(), kind, title);
      k = k || todayK();
      var day = (S.days || {})[k] || {};
      var b = day.behaviors || {};
      return b[kind + ':' + title] || null;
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

  function coalesceFull(reason){
    try{
      if (typeof scheduleRender === 'function') { scheduleRender(reason || 'struct'); return; }
      if (typeof render === 'function') {
        if (!window.__smartFullTimer) {
          window.__smartFullTimer = setTimeout(function(){
            window.__smartFullTimer = null;
            try{ render(); }catch(e){}
          }, 180);
        }
      }
    }catch(e){}
  }

  function smartRefresh(reason){
    reason = reason || 'data';
    var sig = structSig();
    var structural = (lastStruct && sig !== lastStruct);
    if (!lastStruct) lastStruct = sig;

    if (structural) {
      lastStruct = sig;
      coalesceFull('struct-'+reason);
      return false;
    }

    try{
      if (typeof view !== 'undefined' && (view === 'settings' || view === 'report')) {
        coalesceFull('cloud-'+view);
        return false;
      }
    }catch(e){}

    var tasks = patchTaskButtons();
    var beh = patchBehButtons();
    patchScoresAndMoney();
    lastStruct = sig;

    if (tasks === 0 && beh === 0) {
      try{
        var main = document.querySelector('#app main, main');
        if (!main || !main.children.length) {
          coalesceFull('empty-main');
          return false;
        }
      }catch(e){}
    }

    try{ window.__sarinaSkipNextRender = true; }catch(e){}
    return true;
  }

  function noteStructureChanged(){
    lastStruct = '';
  }

  window.smartRefresh = smartRefresh;
  window.__uiSmartRefresh = smartRefresh;
  window.__uiNoteStructure = noteStructureChanged;

  console.log('ui-smart-v109b active');
})();
