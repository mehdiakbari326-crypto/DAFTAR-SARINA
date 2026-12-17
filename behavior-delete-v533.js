/* behavior-delete-v533: persist pos/neg behavior deletes via string tombstones
   v533.1: stable itemKey (no [object Object]); revive path for re-add after delete;
           tomb LWW respects _deleted:false with newer at */
(function(){
  if(window.__behaviorDelete533) return;
  window.__behaviorDelete533 = true;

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
    text = itemKey(text);
    if(!text) return;
    var dead = ensureTombs(col);
    dead[text] = {
      updatedAt: Date.now(),
      at: Date.now(),
      eventId: 'del-beh-'+col+'-'+Date.now()+'-'+Math.random().toString(36).slice(2,7),
      _deleted: true
    };
  }

  function markRevived(col, text){
    text = itemKey(text);
    if(!text) return;
    var dead = ensureTombs(col);
    dead[text] = {
      updatedAt: Date.now(),
      at: Date.now(),
      eventId: 'rev-beh-'+col+'-'+Date.now()+'-'+Math.random().toString(36).slice(2,7),
      _deleted: false
    };
  }

  function isTombstoned(col, text){
    text = itemKey(text);
    if(!text) return false;
    try{
      var dead = ((S&&S._v5Tombstones)||{})[col]||{};
      var t = dead[text];
      if(!t) return false;
      if(t._deleted === false) return false;
      return !!(t._deleted || t.updatedAt || t.at);
    }catch(e){ return false; }
  }

  function filterList(col, list){
    list = Array.isArray(list)?list:[];
    return list.filter(function(x){
      if(x==null) return false;
      var key = itemKey(x);
      if(!key) return false;
      return !isTombstoned(col, key);
    });
  }

  function mergeStringArray(left, right, tombstones, collection){
    var dead = (tombstones||{})[collection]||{};
    var seen = Object.create(null);
    var out = [];
    function add(x){
      if(x==null) return;
      var s = itemKey(x);
      if(!s || seen[s]) return;
      var tomb = dead[s];
      if(tomb){
        if(tomb._deleted === false){
        } else if(tomb._deleted || tomb.updatedAt || tomb.at){
          return;
        }
      }
      seen[s]=1;
      out.push(typeof x==='string' ? s : s);
    }
    (Array.isArray(right)?right:[]).forEach(add);
    (Array.isArray(left)?left:[]).forEach(add);
    return out;
  }

  function patchMerge(){
    try{
      if(!window.SarinaV5Merge) return;
      var eng = window.SarinaV5Merge;
      if(eng.mergeArray && eng.mergeArray.__beh533) return;
      var orig = eng.mergeArray;
      eng.mergeArray = function(left, right, tombstones, collection){
        if(collection==='posBehaviors' || collection==='negBehaviors'){
          return mergeStringArray(left, right, tombstones, collection);
        }
        var sample = (Array.isArray(left)&&left[0])||(Array.isArray(right)&&right[0]);
        if(typeof sample==='string'){
          return mergeStringArray(left, right, tombstones, collection||'strings');
        }
        return orig ? orig.apply(this, arguments) : (right||left||[]);
      };
      eng.mergeArray.__beh533 = true;
      eng.mergeStringArray = mergeStringArray;
      eng.itemKey = itemKey;
    }catch(e){}
  }

  function wrapGetter(name, col){
    try{
      var g = window[name];
      if(typeof g!=='function' || g.__beh533) return;
      window[name] = function(){
        var list = g.apply(this, arguments);
        return filterList(col, list);
      };
      window[name].__beh533 = true;
      window[name].__raw = g;
    }catch(e){}
  }

  function applyDelete(col, index){
    try{
      var key = col==='posBehaviors' ? 'posBehaviors' : 'negBehaviors';
      var list = Array.isArray(S[key]) ? S[key].slice() : [];
      var live = filterList(key, list);
      if(index<0 || index>=live.length) return false;
      var text = itemKey(live[index]);
      markDeleted(key, text);
      S[key] = list.filter(function(x){ return itemKey(x)!==text; });
      if(typeof saveProfile==='function') saveProfile();
      try{
        if(window.__sarinaCoreSync && typeof window.__sarinaCoreSync.push==='function')
          window.__sarinaCoreSync.push();
        else if(window.__sarinaSync && typeof window.__sarinaSync.push==='function')
          window.__sarinaSync.push();
        else if(typeof hardPush==='function') hardPush();
      }catch(e){}
      return true;
    }catch(e){ return false; }
  }

  function applyAdd(col, text){
    text = itemKey(text);
    if(!text || typeof S==='undefined') return false;
    var key = col==='posBehaviors' ? 'posBehaviors' : 'negBehaviors';
    markRevived(key, text);
    var list = Array.isArray(S[key]) ? S[key].slice() : [];
    var exists = list.some(function(x){ return itemKey(x)===text; });
    if(!exists) list.push(text);
    S[key] = filterList(key, list);
    if(typeof saveProfile==='function') saveProfile();
    try{
      if(window.__sarinaSync && typeof window.__sarinaSync.push==='function')
        window.__sarinaSync.push();
      else if(window.__sarinaCoreSync && typeof window.__sarinaCoreSync.push==='function')
        window.__sarinaCoreSync.push();
    }catch(e){}
    return true;
  }

  document.addEventListener('click', function(e){
    var t = e.target && e.target.closest && e.target.closest('[data-act]');
    if(!t) return;
    var a = t.getAttribute('data-act');
    if(a!=='del-pos-beh' && a!=='del-neg-beh') return;
    e.preventDefault();
    e.stopPropagation();
    if(typeof e.stopImmediatePropagation==='function') e.stopImmediatePropagation();
    var col = a==='del-pos-beh' ? 'posBehaviors' : 'negBehaviors';
    var i = +t.getAttribute('data-i');
    if(applyDelete(col, i)){
      try{ if(typeof showToast==='function') showToast('حذف شد ✓'); }catch(err){}
      try{ if(typeof render==='function') render(); }catch(err){}
    }
  }, true);

  document.addEventListener('submit', function(e){
    var form = e.target;
    if(!form || !form.id) return;
    if(form.id==='posBehForm'){
      var v = (document.getElementById('posBehIn') && document.getElementById('posBehIn').value || '').trim();
      if(!v) return;
      markRevived('posBehaviors', v);
    }
    if(form.id==='negBehForm'){
      var v2 = (document.getElementById('negBehIn') && document.getElementById('negBehIn').value || '').trim();
      if(!v2) return;
      markRevived('negBehaviors', v2);
    }
  }, true);

  function install(){
    patchMerge();
    wrapGetter('getPosBehaviors', 'posBehaviors');
    wrapGetter('getNegBehaviors', 'negBehaviors');
    try{
      if(typeof S!=='undefined'){
        if(Array.isArray(S.posBehaviors))
          S.posBehaviors = filterList('posBehaviors', S.posBehaviors);
        if(Array.isArray(S.negBehaviors))
          S.negBehaviors = filterList('negBehaviors', S.negBehaviors);
      }
    }catch(e){}
  }

  install();
  var n=0;
  (function boot(){
    install();
    if(++n<40) setTimeout(boot, 150);
  })();
  setInterval(install, 5000);

  window.__behaviorDelete533api = {
    itemKey: itemKey,
    markDeleted: markDeleted,
    markRevived: markRevived,
    isTombstoned: isTombstoned,
    mergeStringArray: mergeStringArray,
    applyDelete: applyDelete,
    applyAdd: applyAdd
  };
  console.log('behavior-delete-v533 active (revive+stable-key)');
})();
