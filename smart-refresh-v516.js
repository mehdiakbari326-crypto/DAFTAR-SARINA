/* smart-refresh-v516 — partial UI after cloud (no app.innerHTML)
 * notes type in structSig; parent-only delete; fail signal if notes UI missing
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

  function patchHealth(){
    try{
      var items = (typeof S !== 'undefined' && S.healthItems) ? S.healthItems : [];
      if (!items || !items.length) return;
      var byId = {};
      items.forEach(function(h){
        if (!h) return;
        var id = String(h.id != null ? h.id : (h.title || h.t || ''));
        byId[id] = h;
      });
      document.querySelectorAll('[data-health-id], .health-chip, .wx-health-item, .health-item').forEach(function(el){
        var id = el.getAttribute('data-health-id') || el.getAttribute('data-id') || '';
        var h = byId[id];
        if (!h) {
          var tip = (el.textContent || '').trim();
          items.forEach(function(x){
            if (!h && x && tip.indexOf(String(x.title||x.t||'')) >= 0) h = x;
          });
        }
        if (!h) return;
        var last = h.lastDate || h.last || '';
        var cd = Number(h.cooldownDays != null ? h.cooldownDays : 0) || 0;
        var remain = null;
        if (last && cd > 0) {
          try{
            var a = new Date(String(last).slice(0,10)+'T12:00:00');
            var b = new Date();
            var diff = Math.ceil((a.getTime() + cd*86400000 - b.getTime()) / 86400000);
            remain = diff;
          }catch(e){}
        }
        var label = el.querySelector('.health-remain, .remain, [data-remain], .days-left, .h-days');
        if (label && remain != null) {
          var txt = remain > 0 ? (remain + ' روز مانده') : 'آزاد';
          if (label.textContent !== txt) label.textContent = txt;
        }
        if (remain != null) {
          try{
            el.classList.toggle('ready', remain <= 0);
            el.classList.toggle('wait', remain > 0);
          }catch(e){}
        }
      });
    }catch(e){}
  }

  function escHtml(s){
    return String(s==null?'':s)
      .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
      .replace(/"/g,'&quot;');
  }

  function patchNotes(){
    try{
      var k = todayK();
      if (!k || typeof S === 'undefined') return false;
      var notes = ((((S.days||{})[k]||{}).notes)||[]).slice().reverse();
      var section = null;
      document.querySelectorAll('section.card').forEach(function(sec){
        if (section) return;
        var h = sec.querySelector('h2');
        if (h && (h.textContent||'').indexOf('رفتار') >= 0) section = sec;
      });
      if (!section) {
        var n0 = document.querySelector('.note');
        if (n0) section = n0.closest('section.card') || n0.parentElement;
      }
      if (!section) return notes.length === 0;

      var list = section.querySelector('.notes-live-list');
      if (!list) {
        var existing = section.querySelectorAll(':scope > div .note, :scope .note');
        list = document.createElement('div');
        list.className = 'notes-live-list';
        list.style.marginTop = '8px';
        if (existing.length) {
          var parent = existing[0].parentElement;
          parent.parentNode.insertBefore(list, parent);
          try { parent.remove(); }catch(e){}
        } else {
          var form = section.querySelector('#noteForm');
          if (form && form.parentNode) form.parentNode.insertBefore(list, form.nextSibling);
          else section.appendChild(list);
        }
      }

      var isParentRole = false;
      try{
        if (typeof isParent !== 'undefined' && isParent) isParentRole = true;
        else if (typeof deviceRole !== 'undefined' && deviceRole === 'parent') isParentRole = true;
        else if (typeof window.isParent === 'boolean') isParentRole = window.isParent;
      }catch(e){}

      var sig = notes.map(function(n){
        if(!n) return '';
        return String(n.id!=null?n.id:'')+':'+String(n.t||n.text||'')+':'+String(n.type||'');
      }).join('|') + '::p=' + (isParentRole?'1':'0');
      var html = '';
      notes.forEach(function(n){
        if (!n) return;
        var id = n.id != null ? String(n.id) : '';
        var typ = (n.type === 'pos' || n.type === 'p') ? 'pos' : 'neg';
        var txt = n.t != null ? n.t : (n.text || '');
        html += '<div class="note" data-note-id="'+escHtml(id)+'">';
        html += '<span class="pill '+(typ==='pos'?'p':'n')+'">'+(typ==='pos'?'+':'−')+'</span>';
        html += '<span class="note-text">'+escHtml(txt)+'</span>';
        if (isParentRole) {
          html += '<button type="button" class="del" data-act="del-note" data-id="'+escHtml(id)+'">×</button>';
        }
        html += '</div>';
      });
      if (list.getAttribute('data-sig') !== sig) {
        list.innerHTML = html;
        list.setAttribute('data-sig', sig);
      }
      return true;
    }catch(e){ return false; }
  }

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
        if(!h) return '';
        return String(h.id||h.title||h.t||'')+':'+String(h.cooldownDays!=null?h.cooldownDays:'');
      }).join(',');
      var rewards = (d.rewards || []).map(function(r){
        return String(r && (r.id || r.t || r.title || '') || '') + ':' + String(r && r.c != null ? r.c : '');
      }).join(',');
      var parentT = (d.parentTasks || []).map(function(t){
        return String(t && (t.id || t.title || t) || '');
      }).join(',');
      var nk = '';
      try{
        if (typeof curKey !== 'undefined' && curKey) nk = curKey;
        else if (typeof todayKey === 'function') nk = todayKey();
        else nk = new Date().toISOString().slice(0,10);
      }catch(e){}
      var dayNotes = ((((d.days||{})[nk]||{}).notes)||[]).map(function(n){
        if(!n) return '';
        return String(n.id!=null?n.id:'')+':'+String(n.t||n.text||'')+':'+String(n.type||'');
      }).join(',');
      return [tasks, pos, neg, health, rewards, parentT, dayNotes].join('||');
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
      patchHealth();
      var notesOk = patchNotes();
      patchSyncDot();
      try{
        var k = todayK();
        var notes = ((((S.days||{})[k]||{}).notes)||[]);
        if (notes.length && notesOk === false) return false;
      }catch(e){}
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
    health: patchHealth,
    notes: patchNotes,
    all: smartRefresh,
    structSig: structSig
  };

  console.log('smart-refresh-v516 active (+notes type/parent del + fail signal)');
})();
