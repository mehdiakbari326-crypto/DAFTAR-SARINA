/* qalak-v514 — قلک سارینا on stable 5.14
 * - Settings: tomanPerStar
 * - Panel under prizes: امروز / جمع تا کنون
 * - Number-only DOM updates
 * - Cloud: field S.tomanPerStar only
 */
(function(){
  if (window.__qalak514) return;
  window.__qalak514 = true;

  var LS_KEY = 'daftar-toman-per-star-v1';

  function fa(n){
    try{ if (typeof window.fa === 'function') return window.fa(n); }catch(e){}
    return String(Math.round(Number(n)||0)).replace(/\d/g, function(d){ return '۰۱۲۳۴۵۶۷۸۹'[+d]; });
  }

  function readLocal(){
    try{
      var n = Math.floor(Number(localStorage.getItem(LS_KEY)));
      return isFinite(n) && n > 0 ? n : 0;
    }catch(e){ return 0; }
  }

  function writeLocal(v){
    v = Math.max(0, Math.floor(Number(v)||0));
    try{ localStorage.setItem(LS_KEY, String(v)); }catch(e){}
    return v;
  }

  function rate(){
    try{
      var r = Number(S && S.tomanPerStar);
      if (isFinite(r) && r > 0) return Math.floor(r);
    }catch(e){}
    return readLocal();
  }

  function setRate(v, push){
    v = writeLocal(v);
    try{
      if (typeof S !== 'undefined' && S) {
        S.tomanPerStar = v;
        S.updatedAt = Date.now();
      }
    }catch(e){}
    if (push !== false) {
      try{
        if (typeof saveProfile === 'function') saveProfile();
        else if (typeof lsSave === 'function') lsSave();
      }catch(e){}
    }
    return v;
  }

  function hydrate(){
    try{
      if (typeof S === 'undefined' || !S) return;
      var ls = readLocal();
      var cur = Number(S.tomanPerStar);
      if (isFinite(cur) && cur > 0) {
        if (ls !== cur) writeLocal(cur);
      } else if (ls > 0) {
        S.tomanPerStar = ls;
      } else if (!S.tomanPerStar) {
        S.tomanPerStar = 0;
      }
    }catch(e){}
  }

  function dayPts(){
    try{
      if (typeof dayTotal === 'function') return Number(dayTotal())||0;
      if (typeof dayScore === 'function') return Number(dayScore())||0;
      if (typeof safeDayScore === 'function') return Number(safeDayScore())||0;
    }catch(e){}
    return 0;
  }

  function availPts(){
    try{
      if (typeof safeAvailable === 'function') return Number(safeAvailable())||0;
      if (typeof availablePoints === 'function') return Number(availablePoints())||0;
    }catch(e){}
    return 0;
  }

  function ensureCss(){
    if (document.getElementById('qalak-v514-css')) return;
    var st = document.createElement('style');
    st.id = 'qalak-v514-css';
    st.textContent = [
      '#qalak514{margin:12px 0 4px;padding:14px 12px;border-radius:22px;',
      'background:linear-gradient(135deg,#FFF7ED 0%,#FEF3C7 40%,#ECFDF5 100%);',
      'border:2px solid rgba(251,191,36,.55);box-shadow:0 10px 28px rgba(245,158,11,.18);',
      'position:relative;overflow:hidden}',
      '#qalak514 .q-title{text-align:center;font-weight:900;font-size:14px;color:#92400E;margin:0 0 10px}',
      '#qalak514 .q-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}',
      '#qalak514 .q-card{border-radius:16px;padding:12px 10px;text-align:center;',
      'background:rgba(255,255,255,.9);box-shadow:0 4px 14px rgba(0,0,0,.06)}',
      '#qalak514 .q-card.today{background:linear-gradient(180deg,#FEF9C3,#FDE68A)}',
      '#qalak514 .q-card.total{background:linear-gradient(180deg,#D1FAE5,#A7F3D0)}',
      '#qalak514 .q-emoji{font-size:22px}',
      '#qalak514 .q-label{font-size:12px;font-weight:800;color:#78350F;margin-top:2px}',
      '#qalak514 .q-card.total .q-label{color:#065F46}',
      '#qalak514 .q-val{font-size:16px;font-weight:900;margin-top:4px;direction:ltr;color:#B45309}',
      '#qalak514 .q-card.total .q-val{color:#047857}',
      '#qalak514 .q-stars{font-size:11px;opacity:.85;margin-top:2px}',
      '#qalak514 .q-hint{text-align:center;font-size:11px;color:#78716C;margin:10px 0 0;font-weight:700}',
      '.qalak-set{margin-top:10px;padding-top:10px;border-top:1px dashed var(--line)}',
      '.qalak-set label{display:block;font-weight:800;font-size:13px;margin-bottom:6px}',
      '.qalak-set .row{display:flex;gap:8px;align-items:center}',
      '.qalak-set input{flex:1;min-height:40px;border:1.5px solid var(--line);border-radius:12px;padding:8px 12px}',
      '.qalak-set button{min-height:40px;border-radius:12px;padding:0 14px;font-weight:800;background:var(--accent);color:#fff}'
    ].join('');
    document.head.appendChild(st);
  }

  function findPrizeHost(){
    try{
      var sec = document.querySelector('section.prizes-card, .prizes-card');
      if (sec) return sec;
      var found = null;
      document.querySelectorAll('h2, .card-h').forEach(function(el){
        if (found) return;
        var tx = (el.textContent || '').trim();
        if (tx.indexOf('جوایز') >= 0) found = el.closest('section, .card, .sh-card') || el.parentElement;
      });
      return found;
    }catch(e){ return null; }
  }

  function ensurePanel(){
    ensureCss();
    var el = document.getElementById('qalak514');
    if (el) return el;
    var host = findPrizeHost();
    if (!host) return null;
    el = document.createElement('div');
    el.id = 'qalak514';
    el.setAttribute('data-qalak', '1');
    el.innerHTML =
      '<div class="q-title">🏦 قلک سارینا</div>' +
      '<div class="q-grid">' +
        '<div class="q-card today">' +
          '<div class="q-emoji">🌞</div>' +
          '<div class="q-label">امروز به‌دست‌آمده</div>' +
          '<div class="q-val" data-q="day-money">۰ تومان</div>' +
          '<div class="q-stars" data-q="day-stars">۰ ستاره امروز</div>' +
        '</div>' +
        '<div class="q-card total">' +
          '<div class="q-emoji">💎</div>' +
          '<div class="q-label">جمع قابل خرج</div>' +
          '<div class="q-val" data-q="total-money">۰ تومان</div>' +
          '<div class="q-stars" data-q="total-stars">۰ ستاره در قلک</div>' +
        '</div>' +
      '</div>' +
      '<p class="q-hint">با خرج کردن ستاره، مبلغ قلک هم کم می‌شود ✨</p>';
    if (host.parentNode) {
      if (host.nextSibling) host.parentNode.insertBefore(el, host.nextSibling);
      else host.parentNode.appendChild(el);
    } else {
      host.appendChild(el);
    }
    return el;
  }

  function paintNumbersOnly(){
    hydrate();
    var r = rate();
    if (!r) {
      var dead = document.getElementById('qalak514');
      if (dead) dead.style.display = 'none';
      return;
    }
    var el = ensurePanel();
    if (!el) return;
    el.style.display = '';
    var dPts = dayPts();
    var aPts = availPts();
    var dayMoney = Math.round(dPts * r);
    var totalMoney = Math.round(aPts * r);
    var map = {
      'day-money': fa(dayMoney) + ' تومان',
      'day-stars': fa(dPts) + ' ستاره امروز',
      'total-money': fa(totalMoney) + ' تومان',
      'total-stars': fa(aPts) + ' ستاره در قلک'
    };
    Object.keys(map).forEach(function(k){
      var n = el.querySelector('[data-q="'+k+'"]');
      if (n && n.textContent !== map[k]) n.textContent = map[k];
    });
  }

  function settingsBlock(){
    var r = rate();
    return '<div class="qalak-set" id="qalakSet514">' +
      '<label>💰 ارزش هر ستاره (تومان)</label>' +
      '<div class="row">' +
        '<input type="number" id="tomanPerStarIn" inputmode="numeric" min="0" step="100" value="'+(r||'')+'" placeholder="مثلاً ۱۰۰۰">' +
        '<button type="button" data-act="save-toman-rate">ذخیره</button>' +
      '</div>' +
      '<p class="muted" style="margin:6px 0 0;font-size:11px">فقط عدد نرخ با ابر همگام می‌شود · قلک = امتیاز × این عدد</p>' +
    '</div>';
  }

  function injectSettings(){
    try{
      if (typeof settingsView !== 'function' || settingsView.__qalak514) return;
      var _sv = settingsView;
      settingsView = function(){
        var html = _sv.apply(this, arguments);
        try{
          if (typeof deviceRole !== 'undefined' && deviceRole === 'child') return html;
          if (typeof isParent !== 'undefined' && !isParent) return html;
        }catch(e){}
        if (html.indexOf('qalakSet514') >= 0) return html;
        if (html.indexOf('هدف هفته') >= 0) {
          html = html.replace(/(هدف هفته[\s\S]*?<\/section>)/, function(m){ return m + settingsBlock(); });
        } else if (html.indexOf('</section>') >= 0) {
          html = html.replace('</section>', '</section>' + settingsBlock());
        } else {
          html += settingsBlock();
        }
        return html;
      };
      settingsView.__qalak514 = true;
    }catch(e){}
  }

  document.addEventListener('click', function(e){
    var t = e.target && e.target.closest && e.target.closest('[data-act="save-toman-rate"]');
    if (!t) return;
    e.preventDefault();
    e.stopPropagation();
    try{
      var inp = document.getElementById('tomanPerStarIn');
      var v = inp ? inp.value : 0;
      v = String(v).replace(/[۰-۹]/g, function(c){ return String(c.charCodeAt(0)-1776); });
      setRate(v, true);
      try{ if (typeof showToast === 'function') showToast('نرخ قلک ذخیره شد ✓'); }catch(err){}
      setTimeout(paintNumbersOnly, 50);
    }catch(err){}
  }, true);

  try{
    var _fetch = window.fetch && window.fetch.bind(window);
    if (_fetch && !window.fetch.__qalak514) {
      window.fetch = function(input, init){
        var url = '';
        try{ url = typeof input === 'string' ? input : (input && input.url) || ''; }catch(e){}
        init = init || {};
        var method = 'GET';
        try{ method = String(init.method || 'GET').toUpperCase(); }catch(e){}
        var isFamily = /\/family\/sarina|workers\.dev.*family/i.test(url);
        if (isFamily && method === 'PUT') {
          try{
            if (typeof init.body === 'string' && init.body) {
              var data = JSON.parse(init.body);
              if (data && typeof data === 'object') {
                hydrate();
                data.tomanPerStar = rate();
                init = Object.assign({}, init, { body: JSON.stringify(data) });
              }
            }
          }catch(e){}
        }
        return _fetch(input, init).then(function(res){
          if (!isFamily || method !== 'GET') return res;
          try{
            res.clone().json().then(function(data){
              if (!data || typeof data !== 'object') return;
              if (data.tomanPerStar != null && Number(data.tomanPerStar) >= 0) {
                var incoming = Math.floor(Number(data.tomanPerStar)||0);
                var local = rate();
                if (incoming > 0 && (local === 0 || incoming !== local)) {
                  setRate(incoming, false);
                  setTimeout(paintNumbersOnly, 30);
                }
              }
            }).catch(function(){});
          }catch(e){}
          return res;
        });
      };
      window.fetch.__qalak514 = true;
    }
  }catch(e){}

  function hookRender(){
    if (typeof render !== 'function' || render.__qalak514) return !!render;
    var _r = render;
    render = function(){
      var o = _r.apply(this, arguments);
      setTimeout(paintNumbersOnly, 60);
      return o;
    };
    render.__qalak514 = true;
    return true;
  }

  var n = 0;
  (function boot(){
    n++;
    hydrate();
    injectSettings();
    hookRender();
    paintNumbersOnly();
    if (n < 40) setTimeout(boot, 120);
  })();

  setInterval(function(){
    try{ paintNumbersOnly(); }catch(e){}
  }, 5000);

  window.__sarinaQalak = { rate: rate, set: setRate, paint: paintNumbersOnly, hydrate: hydrate };
  console.log('qalak-v514 active');
})();
