/* money-display-v107
 * Exciting bank panel under scores:
 * - امروز: day points × tomanPerStar
 * - جمع تا کنون (قابل خرج): available points × rate (drops when spending)
 */
(function(){
  if (window.__moneyDisplay107) return;
  window.__moneyDisplay107 = true;

  function fa(n){
    try{ if (typeof window.fa === 'function') return window.fa(n); }catch(e){}
    try{
      return String(Math.round(Number(n)||0)).replace(/\d/g, function(d){
        return '۰۱۲۳۴۵۶۷۸۹'[+d];
      });
    }catch(e2){ return String(n); }
  }

  function rate(){
    try{
      var r = Number(S && S.tomanPerStar);
      return (isFinite(r) && r > 0) ? Math.floor(r) : 0;
    }catch(e){ return 0; }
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
    if (document.getElementById('money-display-v107-css')) return;
    var st = document.createElement('style');
    st.id = 'money-display-v107-css';
    st.textContent = [
      '#moneyBank107{margin:12px 0 4px;padding:14px 12px;border-radius:22px;',
      'background:linear-gradient(135deg,#FFF7ED 0%,#FEF3C7 40%,#ECFDF5 100%);',
      'border:2px solid rgba(251,191,36,.55);box-shadow:0 10px 28px rgba(245,158,11,.18);',
      'position:relative;overflow:hidden}',
      '#moneyBank107:before{content:"💰";position:absolute;left:10px;top:8px;font-size:28px;opacity:.2}',
      '#moneyBank107:after{content:"✨";position:absolute;right:12px;bottom:6px;font-size:22px;opacity:.25}',
      '#moneyBank107 .mb-title{text-align:center;font-weight:900;font-size:14px;color:#92400E;margin:0 0 10px}',
      '#moneyBank107 .mb-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}',
      '#moneyBank107 .mb-card{border-radius:16px;padding:12px 10px;text-align:center;',
      'background:rgba(255,255,255,.85);border:1px solid rgba(255,255,255,.9);',
      'box-shadow:0 4px 14px rgba(0,0,0,.06)}',
      '#moneyBank107 .mb-card.today{background:linear-gradient(180deg,#FEF9C3,#FDE68A)}',
      '#moneyBank107 .mb-card.total{background:linear-gradient(180deg,#D1FAE5,#A7F3D0)}',
      '#moneyBank107 .mb-emoji{font-size:22px;line-height:1.2}',
      '#moneyBank107 .mb-label{font-size:12px;font-weight:800;color:#78350F;margin-top:2px}',
      '#moneyBank107 .mb-card.total .mb-label{color:#065F46}',
      '#moneyBank107 .mb-val{font-size:16px;font-weight:900;margin-top:4px;direction:ltr;',
      'color:#B45309;letter-spacing:.2px}',
      '#moneyBank107 .mb-card.total .mb-val{color:#047857}',
      '#moneyBank107 .mb-hint{text-align:center;font-size:11px;color:#78716C;margin:10px 0 0;font-weight:700}',
      '#moneyBank107 .mb-stars{font-size:11px;opacity:.85;margin-top:2px}'
    ].join('');
    document.head.appendChild(st);
  }

  function findPrizeHost(){
    var host = null;
    try{
      document.querySelectorAll('h2, .card-h, strong, div').forEach(function(el){
        var tx = (el.textContent || '').trim();
        if (tx.indexOf('جوایز و دستاورد') >= 0 || tx.indexOf('جوایز') >= 0) {
          var sec = el.closest('section, .card, .sh-card, .prize-wrap') || el.parentElement;
          if (sec) host = sec;
        }
      });
      if (!host) {
        var pb = document.querySelector('.prize-box');
        if (pb) host = pb.parentElement;
      }
    }catch(e){}
    return host;
  }

  function paint(){
    var r = rate();
    try{
      var old = document.getElementById('moneyValueBox');
      if (old) old.remove();
    }catch(e){}

    if (!r) {
      var dead = document.getElementById('moneyBank107');
      if (dead) dead.remove();
      return;
    }

    ensureCss();
    var dPts = dayPts();
    var aPts = availPts();
    var dayMoney = Math.round(dPts * r);
    var totalMoney = Math.round(aPts * r);

    var host = findPrizeHost();
    if (!host) {
      host = document.querySelector('main') || document.getElementById('app');
      if (!host) return;
    }

    var el = document.getElementById('moneyBank107');
    if (!el) {
      el = document.createElement('div');
      el.id = 'moneyBank107';
      el.setAttribute('data-money-box', '1');
      var grid = host.querySelector('.prize-box') && host.querySelector('.prize-box').parentElement;
      if (grid && grid.parentElement === host) {
        grid.insertAdjacentElement('afterend', el);
      } else {
        host.appendChild(el);
      }
    }

    el.innerHTML =
      '<div class="mb-title">🏦 قلک سارینا</div>' +
      '<div class="mb-grid">' +
        '<div class="mb-card today">' +
          '<div class="mb-emoji">🌞</div>' +
          '<div class="mb-label">امروز به‌دست‌آمده</div>' +
          '<div class="mb-val">' + fa(dayMoney) + ' تومان</div>' +
          '<div class="mb-stars">' + fa(dPts) + ' ستاره امروز</div>' +
        '</div>' +
        '<div class="mb-card total">' +
          '<div class="mb-emoji">💎</div>' +
          '<div class="mb-label">جمع قابل خرج</div>' +
          '<div class="mb-val">' + fa(totalMoney) + ' تومان</div>' +
          '<div class="mb-stars">' + fa(aPts) + ' ستاره در قلک</div>' +
        '</div>' +
      '</div>' +
      '<p class="mb-hint">با خرج کردن ستاره، مبلغ قلک هم کم می‌شود ✨</p>';
  }

  function hook(){
    if (typeof render === 'function' && !render.__money107) {
      var _r = render;
      render = function(){
        var o = _r.apply(this, arguments);
        setTimeout(paint, 50);
        setTimeout(paint, 220);
        return o;
      };
      render.__money107 = true;
    }
    try{
      if (typeof window.patchScores === 'function' && !window.patchScores.__money107) {
        var _ps = window.patchScores;
        window.patchScores = function(){
          var r = _ps.apply(this, arguments);
          setTimeout(paint, 30);
          return r;
        };
        window.patchScores.__money107 = true;
      }
    }catch(e){}
    document.addEventListener('click', function(e){
      var t = e.target && e.target.closest && e.target.closest('[data-act]');
      if (!t) return;
      var a = t.getAttribute('data-act');
      if (a === 'claim' || a === 'mark' || a === 'approve' || a === 'save-toman-rate') {
        setTimeout(paint, 80);
        setTimeout(paint, 400);
      }
    }, true);
  }

  var n = 0;
  (function boot(){
    n++;
    hook();
    paint();
    if (n < 30) setTimeout(boot, 150);
  })();

  setInterval(function(){
    try{
      if (typeof view !== 'undefined' && view && view !== 'today' && view !== 'home') return;
      paint();
    }catch(e){}
  }, 4000);

  console.log('money-display-v107 active');
})();
