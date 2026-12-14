/* settings-fix-v106
 * 1) Fix behavior delete (string arrays + tombstones so sync won't restore)
 * 2) Per-star toman value in settings + show money on home/scores
 */
(function(){
  if (window.__settingsFix106) return;
  window.__settingsFix106 = true;

  function fa(n){
    try{
      if (typeof window.fa === 'function') return window.fa(n);
    }catch(e){}
    try{
      return String(n).replace(/\d/g, function(d){ return '۰۱۲۳۴۵۶۷۸۹'[+d]; });
    }catch(e2){ return String(n); }
  }

  function num(v){
    v = String(v == null ? '' : v).replace(/[^\d.-]/g, '');
    var n = Number(v);
    return isFinite(n) ? n : 0;
  }

  function getRate(){
    try{
      var r = Number(S && S.tomanPerStar);
      if (isFinite(r) && r >= 0) return r;
    }catch(e){}
    return 0;
  }

  function setRate(v){
    try{
      S.tomanPerStar = Math.max(0, Math.floor(num(v)));
      S.updatedAt = Date.now();
      if (typeof saveProfile === 'function') saveProfile();
      else if (typeof lsSave === 'function') lsSave();
    }catch(e){}
  }

  function moneyText(points){
    var rate = getRate();
    if (!rate) return '';
    var m = Math.round((Number(points) || 0) * rate);
    return fa(m) + ' تومان';
  }

  /* ---- string-array merge that respects tombstones ---- */
  function mergeStringBehaviors(remote, local, tombs, collection){
    var dead = (tombs || {})[collection] || {};
    function isDead(s){
      if (!s) return true;
      if (dead[String(s)]) return true;
      if (dead['@json:' + JSON.stringify(s)]) return true;
      return false;
    }
    var seen = Object.create(null);
    var out = [];
    function add(arr){
      (Array.isArray(arr) ? arr : []).forEach(function(x){
        var s = typeof x === 'string' ? x : (x && (x.title || x.t)) || '';
        s = String(s).trim();
        if (!s || seen[s] || isDead(s)) return;
        seen[s] = 1;
        out.push(s);
      });
    }
    // local first so user order wins, then remote fills missing
    add(local);
    add(remote);
    return out;
  }

  function patchMerge(){
    try{
      if (!window.SarinaV5Merge || window.SarinaV5Merge.__strBeh106) return;
      var _ma = window.SarinaV5Merge.mergeArray;
      window.SarinaV5Merge.mergeArray = function(left, right, tombs, collection){
        if (collection === 'posBehaviors' || collection === 'negBehaviors') {
          // convention in codebase: mergeArray(remote, local, ...)
          return mergeStringBehaviors(left, right, tombs, collection);
        }
        return _ma.apply(this, arguments);
      };
      window.SarinaV5Merge.__strBeh106 = true;
    }catch(e){}
  }

  function tombstone(collection, title){
    try{
      S._v5Tombstones = S._v5Tombstones || {};
      S._v5Tombstones[collection] = S._v5Tombstones[collection] || {};
      var tomb = {
        _deleted: true,
        updatedAt: Date.now(),
        eventId: 'beh-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7),
        title: title
      };
      S._v5Tombstones[collection][String(title)] = tomb;
      S._v5Tombstones[collection]['@json:' + JSON.stringify(title)] = tomb;
    }catch(e){}
  }

  function listOf(kind){
    try{
      if (kind === 'pos') {
        if (typeof getPosBehaviors === 'function') return getPosBehaviors().slice();
        return (S.posBehaviors || []).slice();
      }
      if (typeof getNegBehaviors === 'function') return getNegBehaviors().slice();
      return (S.negBehaviors || []).slice();
    }catch(e){ return []; }
  }

  function deleteBeh(kind, index){
    var key = kind === 'pos' ? 'posBehaviors' : 'negBehaviors';
    var list = listOf(kind);
    index = +index;
    if (!(index >= 0 && index < list.length)) return false;
    var title = list[index];
    list.splice(index, 1);
    try{
      S[key] = list;
      // lock: do not re-seed defaults after explicit user list
      S._behUserLocked = true;
      tombstone(key, title);
      S.updatedAt = Date.now();
      S._settingsRev = (Number(S._settingsRev) || 0) + 1;
      if (typeof saveProfile === 'function') saveProfile();
      else if (typeof lsSave === 'function') lsSave();
    }catch(e){}
    try{
      if (window.__sarinaSync && typeof window.__sarinaSync.push === 'function') window.__sarinaSync.push();
    }catch(e){}
    try{ showToast('حذف شد'); }catch(e){}
    try{
      if (typeof scheduleRender === 'function') scheduleRender('beh-del');
      else if (typeof render === 'function') render();
    }catch(e){}
    return true;
  }

  /* intercept delete/edit clicks before/alongside settings-ui */
  document.addEventListener('click', function(e){
    var t = e.target && e.target.closest && e.target.closest('[data-act]');
    if (!t) return;
    var a = t.getAttribute('data-act');
    if (a === 'del-pos-beh') {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      deleteBeh('pos', t.getAttribute('data-i'));
      return;
    }
    if (a === 'del-neg-beh') {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      deleteBeh('neg', t.getAttribute('data-i'));
      return;
    }
    if (a === 'save-toman-rate') {
      e.preventDefault();
      e.stopPropagation();
      var inp = document.getElementById('tomanPerStarIn');
      setRate(inp && inp.value);
      try{ showToast('مبلغ هر ستاره ذخیره شد'); }catch(err){}
      try{
        if (typeof scheduleRender === 'function') scheduleRender('money');
        else if (typeof render === 'function') render();
      }catch(err){}
      return;
    }
  }, true);

  /* inject money settings card into settings page */
  function moneySettingsHTML(){
    var rate = getRate();
    var h = '<section class="card" id="moneyRateCard"><div class="card-h"><h2>💰 ارزش هر امتیاز</h2></div>';
    h += '<p class="muted" style="margin:0 0 8px">مبلغ پایه به‌ازای هر ستاره (تومان). در صفحه اصلی امتیاز × این عدد نشان داده می‌شود.</p>';
    h += '<div class="add" style="display:flex;gap:8px;align-items:center">';
    h += '<input class="inp" id="tomanPerStarIn" inputmode="numeric" placeholder="مثلاً ۱۰۰۰" value="' + (rate ? String(rate) : '') + '">';
    h += '<button type="button" class="btn" data-act="save-toman-rate">ذخیره</button>';
    h += '</div>';
    if (rate > 0) {
      h += '<p class="muted" style="margin-top:8px">الان هر ستاره = <strong>' + fa(rate) + ' تومان</strong></p>';
    }
    h += '</section>';
    return h;
  }

  function injectSettingsMoney(){
    try{
      if (typeof view !== 'undefined' && view !== 'settings') return;
      if (document.getElementById('moneyRateCard')) return;
      var main = document.querySelector('#app main, main, .shell');
      if (!main) return;
      // place near behaviors / rewards
      var anchor = null;
      main.querySelectorAll('h2, .card-h').forEach(function(h){
        var tx = (h.textContent || '');
        if (tx.indexOf('پاداش') >= 0 || tx.indexOf('رفتار') >= 0) anchor = h.closest('section.card') || h.parentElement;
      });
      var wrap = document.createElement('div');
      wrap.innerHTML = moneySettingsHTML();
      var card = wrap.firstChild;
      if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(card, anchor.nextSibling);
      else main.appendChild(card);
    }catch(e){}
  }

  /* show money next to scores on home */
  function injectMoneyDisplay(){
    try{
      var rate = getRate();
      if (!rate) {
        document.querySelectorAll('[data-money-box]').forEach(function(n){ n.remove(); });
        return;
      }
      var points = 0;
      try{
        if (typeof safeAvailable === 'function') points = safeAvailable();
        else if (typeof availablePoints === 'function') points = availablePoints();
        else if (typeof weekScore === 'function') points = weekScore();
      }catch(e){}
      var text = moneyText(points);
      if (!text) return;

      var box = document.getElementById('moneyValueBox');
      if (!box) {
        box = document.createElement('div');
        box.id = 'moneyValueBox';
        box.setAttribute('data-money-box', '1');
        box.style.cssText = 'margin:8px 0;padding:10px 14px;border-radius:16px;background:linear-gradient(135deg,#ECFDF5,#FEF3C7);border:1px solid #A7F3D0;font-weight:800;text-align:center;font-size:14px';
        var host = document.querySelector('.prize-box') && document.querySelector('.prize-box').parentElement;
        if (!host) host = document.querySelector('.sh-card, .fun-hero, .hero, main');
        if (host) host.insertAdjacentElement('afterbegin', box);
        else return;
      }
      box.innerHTML = '💵 ارزش ستاره‌های قابل خرج: <span dir="ltr">' + text + '</span>';
      // also annotate prize boxes
      document.querySelectorAll('.prize-box').forEach(function(pb){
        var val = pb.querySelector('.pb-val');
        if (!val) return;
        var raw = (val.textContent || '').replace(/[^\d۰-۹]/g, '');
        // map persian digits
        raw = raw.replace(/[۰-۹]/g, function(c){ return '۰۱۲۳۴۵۶۷۸۹'.indexOf(c); });
        var p = Number(raw) || 0;
        var sub = pb.querySelector('[data-money-sub]');
        if (!sub) {
          sub = document.createElement('div');
          sub.setAttribute('data-money-sub', '1');
          sub.style.cssText = 'font-size:11px;opacity:.85;margin-top:2px';
          pb.appendChild(sub);
        }
        sub.textContent = p ? moneyText(p) : '';
      });
    }catch(e){}
  }

  function afterUi(){
    patchMerge();
    injectSettingsMoney();
    injectMoneyDisplay();
  }

  // hook render chain lightly
  function patchRender(){
    if (typeof render !== 'function') return false;
    if (render.__money106) return true;
    var _r = render;
    render = function(){
      var out = _r.apply(this, arguments);
      setTimeout(afterUi, 40);
      setTimeout(afterUi, 200);
      return out;
    };
    render.__money106 = true;
    return true;
  }

  // also refresh after patchScores if present
  try{
    if (typeof window.patchScores === 'function' && !window.patchScores.__money106) {
      var _ps = window.patchScores;
      window.patchScores = function(){
        var r = _ps.apply(this, arguments);
        setTimeout(injectMoneyDisplay, 20);
        return r;
      };
      window.patchScores.__money106 = true;
    }
  }catch(e){}

  var n = 0;
  (function boot(){
    n++;
    patchMerge();
    patchRender();
    afterUi();
    if (n < 40) setTimeout(boot, 120);
  })();

  console.log('settings-fix-v106 active');
})();
