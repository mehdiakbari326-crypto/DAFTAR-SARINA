/* behavior-delete-v533: persist pos/neg behavior deletes via string tombstones */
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

  function markDeleted(col, text){
    text = String(text||'').trim();
    if(!text) return;
    var dead = ensureTombs(col);
    dead[text] = {
      updatedAt: Date.now(),
      at: Date.now(),
      eventId: 'del-beh-'+col+'-'+Date.now()+'-'+Math.random().toString(36).slice(2,7),
      _deleted: true
    };
  }

  function isTombstoned(col, text){
    text = String(text||'').trim();
    try{
      var dead = ((S&&S._v5Tombstones)||{})[col]||{};
      var t = dead[text];
      return !!(t && (t._deleted || t.updatedAt || t.at));
    }catch(e){ return false; }
  }

  function filterList(col, list){
    list = Array.isArray(list)?list:[];
    return list.filter(function(x){
      if(x==null) return false;
      if(typeof x==='string') return !isTombstoned(col, x);
      if(typeof x==='object'){
        var key = x.id!=null?String(x.id):(x.t||x.title||'');
        return key && !isTombstoned(col, key);
      }
      return true;
    });
  }

  function mergeStringArray(left, right, tombstones, collection){
    var dead = (tombstones||{})[collection]||{};
    var seen = Object.create(null);
    var out = [];
    function add(x){
      if(x==null) return;
      var s = typeof x==='string' ? x.trim() : String(x);
      if(!s || seen[s]) return;
      var tomb = dead[s];
      if(tomb && (tomb._deleted || tomb.updatedAt || tomb.at)) return;
      seen[s]=1;
      out.push(s);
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
      var text = live[index];
      markDeleted(key, text);
      S[key] = list.filter(function(x){ return String(x).trim()!==String(text).trim(); });
      if(typeof saveProfile==='function') saveProfile();
      try{
        if(window.__sarinaCoreSync && typeof window.__sarinaCoreSync.push==='function')
          window.__sarinaCoreSync.push();
        else if(typeof hardPush==='function') hardPush();
      }catch(e){}
      return true;
    }catch(e){ return false; }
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
  (function retry(){ install(); if(++n<40) setTimeout(retry,200); })();
  setInterval(install, 3000);
  console.log('behavior-delete-v533 active');
})();
