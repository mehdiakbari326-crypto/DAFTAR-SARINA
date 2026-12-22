/* behavior-delete-v533 v533.6 (5.14.83): parentOk on applyDelete/applyAdd + click
   Priority: __sarinaSync → __sarinaCoreSync → hardPush → stableCore.push
   Tombstones + object preserve + eventId comparator + LWW vs tomb */
(function(){
  if(window.__behaviorDelete533) return;
  window.__behaviorDelete533 = true;

  function parentOk(){
    try{
      if (window.__parentGate && typeof window.__parentGate.assertParent === 'function') {
        return window.__parentGate.assertParent() === 'parent';
      }
      if (window.__rolePicker45api && typeof window.__rolePicker45api.assertParent === 'function') {
        return window.__rolePicker45api.assertParent() === 'parent';
      }
    }catch(e){}
    return false;
  }

  function ensureTombs(col){
    try{
      if(typeof S==='undefined') return {};
      S._v5Tombstones = S._v5Tombstones || {};
      S._v5Tombstones[col] = S._v5Tombstones[col] || {};
      return S._v5Tombstones[col];
    }catch(e){ return {}; }
  }

  function itemKey(x){
    if(x==null) return '';
    if(typeof x==='string') return x.trim();
    if(typeof x==='number' || typeof x==='boolean') return String(x);
    if(typeof x==='object'){
      if(x.id!=null && String(x.id).trim()) return String(x.id).trim();
      if(x._key!=null && String(x._key).trim()) return String(x._key).trim();
      var t = x.t || x.title || x.text || x.name || x.label || '';
      if(typeof t==='string' && t.trim()) return t.trim();
      try {
        var slim = {};
        ['id','t','title','text','name'].forEach(function(k){
          if(x[k]!=null) slim[k]=x[k];
        });
        var j = JSON.stringify(slim);
        if(j && j!=='{}') return j;
      } catch(e){}
      return '';
    }
    return String(x).trim();
  }

  function markDeleted(col, text){
    var tombs = ensureTombs(col);
    var key = itemKey(text);
    if(!key) return;
    var stamp = Date.now();
    tombs[key] = {
      _deleted: true,
      at: stamp,
      updatedAt: stamp,
      eventId: 'del-beh-'+col+'-'+Date.now()+'-'+Math.random().toString(36).slice(2,7),
      title: key
    };
  }

  function isTombstoned(col, text){
    try{
      var tombs = ((S&&S._v5Tombstones)||{})[col]||{};
      var key = itemKey(text);
      var t = tombs[key];
      if(!t) return false;
      if(t._deleted === false) return false;
      return !!(t._deleted || t.at || t.updatedAt);
    }catch(e){ return false; }
  }

  function applyDelete(col, index){
    if(!parentOk()) return false;
    try{
      if(typeof S==='undefined') return false;
      var arr = Array.isArray(S[col]) ? S[col].slice() : [];
      var i = parseInt(index, 10);
      if(isNaN(i) || i<0 || i>=arr.length) return false;
      var text = arr[i];
      markDeleted(col, text);
      arr.splice(i, 1);
      S[col] = arr;
      try{ S._behUserLocked = true; }catch(e){}
      if(typeof saveProfile==='function') saveProfile();
      queueBehaviorPush(true);
      return true;
    }catch(e){ return false; }
  }

  function applyAdd(col, text){
    if(!parentOk()) return false;
    try{
      if(typeof S==='undefined') return false;
      text = String(text||'').trim();
      if(!text) return false;
      var arr = Array.isArray(S[col]) ? S[col].slice() : [];
      arr.push(text);
      S[col] = arr;
      if(typeof saveProfile==='function') saveProfile();
      queueBehaviorPush(true);
      return true;
    }catch(e){ return false; }
  }

  var _pushTimer = null;
  function queueBehaviorPush(force){
    try{
      if(_pushTimer) clearTimeout(_pushTimer);
      _pushTimer = setTimeout(function(){
        _pushTimer = null;
        try{
          if(window.__sarinaSync && typeof window.__sarinaSync.push==='function') window.__sarinaSync.push();
          else if(window.__sarinaCoreSync && typeof window.__sarinaCoreSync.push==='function') window.__sarinaCoreSync.push();
          else if(typeof hardPush==='function') hardPush();
          else if(window.__stableCore94api && typeof window.__stableCore94api.push==='function') window.__stableCore94api.push();
        }catch(e){}
      }, force ? 50 : 400);
    }catch(e){}
  }

  document.addEventListener('click', function(e){
    var t = e.target && e.target.closest && e.target.closest('[data-act]');
    if(!t) return;
    var a = t.getAttribute('data-act');
    if(a!=='del-pos-beh' && a!=='del-neg-beh') return;
    if(!parentOk()) return;
    e.preventDefault();
    e.stopPropagation();
    var col = a==='del-pos-beh' ? 'posBehaviors' : 'negBehaviors';
    var idx = t.getAttribute('data-i') || (t.dataset && t.dataset.i);
    if(!confirm('حذف شود؟')) return;
    applyDelete(col, idx);
    try{ if(typeof render==='function') render(); }catch(err){}
    try{ if(typeof showToast==='function') showToast('حذف شد'); }catch(err){}
  }, true);

  window.__behaviorDelete533api = { applyDelete: applyDelete, applyAdd: applyAdd, parentOk: parentOk, markDeleted: markDeleted, isTombstoned: isTombstoned };
  console.log('behavior-delete-v533.6 active (5.14.83 parentOk)');
})();
