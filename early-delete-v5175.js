/* early-delete-v5176 — single delete path: catalog + day records + title tombs */
(function(){
  if (window.__earlyDelete5176) return;
  window.__earlyDelete5176 = true;

  function Sref(){
    try{
      if (typeof window.S !== 'undefined' && window.S) return window.S;
      if (typeof S !== 'undefined' && S) return S;
    }catch(e){}
    return null;
  }
  function lsKey(){
    try{ if (typeof LS === 'string' && LS) return LS; }catch(e){}
    return 'daftar-sarina-v9';
  }
  function persist(s){
    try{ s.updatedAt = Date.now(); }catch(e){}
    try{ window.__purgeIgnoreRemoteUntil = Date.now() + 8000; }catch(e){}
    try{ if (typeof lsSave === 'function') lsSave(); }catch(e){}
    try{ if (typeof saveProfile === 'function') saveProfile(); }catch(e){}
    try{ localStorage.setItem(lsKey(), JSON.stringify(s)); }catch(e){}
    try{
      if (window.__sarinaSync && typeof window.__sarinaSync.push === 'function') window.__sarinaSync.push();
      else if (window.__sarinaCoreSync && typeof window.__sarinaCoreSync.push === 'function') window.__sarinaCoreSync.push();
    }catch(e){}
  }
  function titleOf(x){
    if (x == null) return '';
    if (typeof x === 'string') return String(x).trim().toLowerCase();
    return String(x.title || x.t || x.name || '').trim().toLowerCase();
  }
  function tomb(col, item){
    var s = Sref(); if (!s) return;
    s._v5Tombstones = s._v5Tombstones || {};
    s._v5Tombstones[col] = s._v5Tombstones[col] || {};
    var stamp = Date.now();
    var key = titleOf(item);
    var id = (item && typeof item === 'object' && item.id != null) ? String(item.id) : '';
    var raw = (typeof item === 'string') ? item : null;
    var entry = {
      _deleted: true,
      at: stamp,
      updatedAt: stamp,
      eventId: 'del-'+col+'-'+stamp.toString(36),
      title: key,
      id: id
    };
    if (key) s._v5Tombstones[col][key] = entry;
    if (id) s._v5Tombstones[col][id] = entry;
    if (raw) {
      s._v5Tombstones[col][raw] = entry;
      s._v5Tombstones[col]['@json:' + JSON.stringify(raw)] = entry;
      s._v5Tombstones[col]['@json:' + JSON.stringify(String(raw).trim())] = entry;
    }
  }

  /** Remove task occurrence map entries only — does not touch day scores/ledger. */
  function scrubTaskFromDays(s, id, titleKeyStr){
    if (!s || !s.days) return;
    id = id == null ? '' : String(id);
    titleKeyStr = titleKeyStr || '';
    try{
      Object.keys(s.days).forEach(function(dk){
        var day = s.days[dk];
        if (!day || !day.tasks) return;
        if (Array.isArray(day.tasks)) {
          day.tasks = day.tasks.filter(function(x){
            if (!x) return false;
            if (id && typeof x === 'object' && String(x.id) === id) return false;
            if (titleKeyStr && titleOf(x) === titleKeyStr) return false;
            return true;
          });
          return;
        }
        if (typeof day.tasks === 'object') {
          if (id && day.tasks[id]) delete day.tasks[id];
          if (titleKeyStr) {
            Object.keys(day.tasks).forEach(function(tid){
              var tt = day.tasks[tid];
              if (!tt) return;
              if (titleOf(tt) === titleKeyStr) delete day.tasks[tid];
            });
          }
        }
      });
    }catch(e){}
  }

  function delById(col, id){
    var s = Sref(); if (!s) return {ok:false, reason:'no-S'};
    id = id == null ? '' : String(id);
    if (!id) return {ok:false, reason:'no-id'};
    var arr = Array.isArray(s[col]) ? s[col] : [];
    var before = arr.length;
    var found = null;
    for (var i=0;i<arr.length;i++){
      if (arr[i] && typeof arr[i]==='object' && String(arr[i].id)===id){ found = arr[i]; break; }
    }
    if (found) tomb(col, found);
    else tomb(col, { id: id, title: '' });
    var key = found ? titleOf(found) : '';
    s[col] = arr.filter(function(x){
      if (!x) return false;
      if (typeof x === 'object' && String(x.id) === id) return false;
      if (key && titleOf(x) === key) return false;
      return true;
    });
    if (col === 'tasks') scrubTaskFromDays(s, id, key);
    try{ window.S = s; }catch(e){}
    persist(s);
    return {ok:true, before:before, after:s[col].length, id:id, col:col};
  }

  function delBeh(col, index){
    var s = Sref(); if (!s) return {ok:false, reason:'no-S'};
    var arr = Array.isArray(s[col]) ? s[col].slice() : [];
    var i = parseInt(index, 10);
    if (isNaN(i) || i < 0 || i >= arr.length) return {ok:false, reason:'bad-index'};
    var title = arr[i];
    tomb(col, title);
    arr.splice(i, 1);
    s[col] = arr;
    try{ s._behUserLocked = true; }catch(e){}
    try{ window.S = s; }catch(e){}
    persist(s);
    return {ok:true, before:arr.length+1, after:arr.length, col:col};
  }

  function doDelete(el){
    var a = el.getAttribute('data-act');
    var res = {ok:false};
    if (a === 'del-task-perm') res = delById('tasks', el.getAttribute('data-id') || (el.dataset && el.dataset.id));
    else if (a === 'del-reward') res = delById('rewards', el.getAttribute('data-id') || (el.dataset && el.dataset.id));
    else if (a === 'del-health') res = delById('healthItems', el.getAttribute('data-id') || (el.dataset && el.dataset.id));
    else if (a === 'del-pos-beh') res = delBeh('posBehaviors', el.getAttribute('data-i') || (el.dataset && el.dataset.i));
    else if (a === 'del-neg-beh') res = delBeh('negBehaviors', el.getAttribute('data-i') || (el.dataset && el.dataset.i));
    try{
      var row = el.closest('li, .task, .set-row, .reward, .chip-edit, .chip');
      if (row) row.remove();
    }catch(e){}
    try{
      if (typeof showToast === 'function') {
        if (res.ok) showToast('حذف شد ('+res.before+'→'+res.after+')');
        else showToast('حذف نشد: '+(res.reason||'?'));
      }
    }catch(e){}
    try{
      if (typeof render === 'function') setTimeout(function(){ render(); }, 30);
    }catch(e){}
    return res;
  }

  window.__hardDeleteHandle = function(el){
    if (!el) return;
    if (!confirm('حذف شود؟')) return;
    doDelete(el);
  };

  document.addEventListener('click', function(e){
    var t=e.target && e.target.closest && e.target.closest('[data-act]');
    if(!t) return;
    var a=t.getAttribute('data-act');
    if(!a) return;
    if(a==='mark' || a==='mark-beh'){
      if(typeof window.__markFixHandle==='function'){
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        window.__markFixHandle(t);
      }
      return;
    }
    if(a==='del-health'||a==='del-reward'||a==='del-task-perm'||a==='del-pos-beh'||a==='del-neg-beh'){
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      if (!confirm('حذف شود؟')) return;
      doDelete(t);
    }
  }, true);

  console.log('early-delete-v5176 active (day scrub + title tombs)');
})();
