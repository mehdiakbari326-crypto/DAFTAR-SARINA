/* theme-custom-v547: custom colors, radius, decor overlay on top of theme-hub-v546 */
(function(){
  if (window.__themeCustom547) return;
  window.__themeCustom547 = true;

  var ACCENT_CHIPS = ['#FF6BCB','#A78BFA','#F472B6','#34D399','#0EA5E9','#FB7185','#38BDF8','#FB923C','#FBBF24','#14B8A6'];
  var BG_CHIPS = ['#FFF5FB','#0F0A1F','#FFF7FB','#F0FDF6','#F0F9FF','#FFF1F2','#F8FAFC','#FFF7ED','#FFFFFF','#FEF3C7'];
  var DECOR_BG = {
    none: '',
    stars: 'radial-gradient(circle at 20% 30%, rgba(255,215,0,.35) 0 2px, transparent 3px), radial-gradient(circle at 70% 20%, rgba(255,255,255,.45) 0 1.5px, transparent 2px), radial-gradient(circle at 40% 80%, rgba(255,215,0,.3) 0 2px, transparent 3px)',
    hearts: 'radial-gradient(circle at 25% 25%, rgba(255,105,180,.25) 0 3px, transparent 4px), radial-gradient(circle at 75% 60%, rgba(255,105,180,.2) 0 2px, transparent 3px)',
    clouds: 'radial-gradient(ellipse at 30% 20%, rgba(255,255,255,.4) 0 18px, transparent 19px), radial-gradient(ellipse at 70% 40%, rgba(255,255,255,.3) 0 14px, transparent 15px)',
    flowers: 'radial-gradient(circle at 20% 70%, rgba(244,114,182,.3) 0 3px, transparent 4px), radial-gradient(circle at 80% 30%, rgba(52,211,153,.25) 0 3px, transparent 4px)',
    rainbow: 'linear-gradient(120deg, rgba(244,114,182,.12), rgba(167,139,250,.12), rgba(56,189,248,.12), rgba(74,222,128,.12))'
  };

  var st = {
    accent: localStorage.getItem('sarina-theme-accent') || '',
    bg: localStorage.getItem('sarina-theme-bg') || '',
    radius: Number(localStorage.getItem('sarina-theme-radius')) || 16,
    decor: localStorage.getItem('sarina-theme-decor') || 'none',
    anim: localStorage.getItem('sarina-theme-anim') || 'low'
  };

  function ensureLayer(){
    var el = document.getElementById('themeDecorLayer');
    if (!el) {
      el = document.createElement('div');
      el.id = 'themeDecorLayer';
      el.style.cssText = 'pointer-events:none;position:fixed;inset:0;z-index:1;opacity:.5';
      document.body.appendChild(el);
    }
    return el;
  }

  function apply(){
    try{
      var root = document.documentElement;
      if (st.accent) {
        root.style.setProperty('--accent', st.accent);
        root.style.setProperty('--accent-soft', st.accent + '33');
      }
      if (st.bg) root.style.setProperty('--bg', st.bg);
      root.style.setProperty('--radius', (st.radius||16)+'px');
      document.body.setAttribute('data-anim', st.anim || 'low');
      var layer = ensureLayer();
      var pat = DECOR_BG[st.decor] || '';
      layer.style.backgroundImage = pat || 'none';
      layer.style.display = st.decor === 'none' || !pat ? 'none' : 'block';
      localStorage.setItem('sarina-theme-radius', String(st.radius||16));
      localStorage.setItem('sarina-theme-decor', st.decor||'none');
      localStorage.setItem('sarina-theme-anim', st.anim||'low');
      if (st.accent) localStorage.setItem('sarina-theme-accent', st.accent);
      if (st.bg) localStorage.setItem('sarina-theme-bg', st.bg);
    }catch(e){}
  }

  function injectCustomSection(){
    var hub = document.getElementById('themeHub546');
    if (!hub || hub.querySelector('[data-custom547]')) return;
    var sec = document.createElement('div');
    sec.className = 'th-sec';
    sec.setAttribute('data-custom547', '1');
    var h = '<h3>\u06f2. \u0633\u0627\u062e\u062a \u062a\u0645 \u0634\u062e\u0635\u06cc</h3>';
    h += '<div style="font-size:12px;margin-bottom:6px">\u0631\u0646\u06af \u0627\u0635\u0644\u06cc</div><div class="th-row">';
    ACCENT_CHIPS.forEach(function(c){
      h += '<button type="button" data-act="c547-accent" data-c="'+c+'" style="width:28px;height:28px;border-radius:99px;border:2px solid #fff;box-shadow:0 0 0 '+(st.accent===c?'2px var(--accent)':'1px var(--line)')+';background:'+c+'"></button>';
    });
    h += '<button type="button" class="th-chip" data-act="c547-accent-clear">\u067e\u06cc\u0634\u200c\u0641\u0631\u0636</button></div>';
    h += '<div style="font-size:12px;margin:10px 0 6px">\u067e\u0633\u200c\u0632\u0645\u06cc\u0646\u0647</div><div class="th-row">';
    BG_CHIPS.forEach(function(c){
      h += '<button type="button" data-act="c547-bg" data-c="'+c+'" style="width:28px;height:28px;border-radius:99px;border:2px solid #fff;box-shadow:0 0 0 '+(st.bg===c?'2px var(--accent)':'1px var(--line)')+';background:'+c+'"></button>';
    });
    h += '<button type="button" class="th-chip" data-act="c547-bg-clear">\u067e\u06cc\u0634\u200c\u0641\u0631\u0636</button></div>';
    h += '<div style="font-size:12px;margin:10px 0 6px">\u06af\u0631\u062f\u06cc \u06af\u0648\u0634\u0647\u200c\u0647\u0627</div><div class="th-row">';
    [12,16,22].forEach(function(r){
      h += '<button type="button" class="th-chip'+(st.radius===r?' on':'')+'" data-act="c547-radius" data-r="'+r+'">'+r+'px</button>';
    });
    h += '</div>';
    sec.innerHTML = h;
    var first = hub.querySelector('.th-sec');
    if (first && first.nextSibling) hub.insertBefore(sec, first.nextSibling);
    else hub.appendChild(sec);
  }

  document.addEventListener('click', function(e){
    var t = e.target && e.target.closest && e.target.closest('[data-act]');
    if (!t) return;
    var act = t.getAttribute('data-act');
    if (act === 'c547-accent') { e.preventDefault(); e.stopPropagation(); st.accent = t.getAttribute('data-c') || ''; apply(); injectCustomSection(); return; }
    if (act === 'c547-accent-clear') { e.preventDefault(); e.stopPropagation(); st.accent = ''; try{ localStorage.removeItem('sarina-theme-accent'); document.documentElement.style.removeProperty('--accent'); }catch(err){} apply(); injectCustomSection(); return; }
    if (act === 'c547-bg') { e.preventDefault(); e.stopPropagation(); st.bg = t.getAttribute('data-c') || ''; apply(); injectCustomSection(); return; }
    if (act === 'c547-bg-clear') { e.preventDefault(); e.stopPropagation(); st.bg = ''; try{ localStorage.removeItem('sarina-theme-bg'); document.documentElement.style.removeProperty('--bg'); }catch(err){} apply(); injectCustomSection(); return; }
    if (act === 'c547-radius') { e.preventDefault(); e.stopPropagation(); st.radius = Number(t.getAttribute('data-r')) || 16; apply(); injectCustomSection(); return; }
    if (act === 'theme-decor') { st.decor = t.getAttribute('data-d') || 'none'; setTimeout(apply, 0); }
    if (act === 'theme-anim') { st.anim = t.getAttribute('data-a') || 'low'; setTimeout(apply, 0); }
  }, true);

  var n = 0;
  (function tick(){ apply(); injectCustomSection(); if (++n < 20) setTimeout(tick, 500); })();
  setInterval(function(){ injectCustomSection(); apply(); }, 4000);

  document.addEventListener('click', function(e){
    var t = e.target && e.target.closest && e.target.closest('[data-act="theme-save"]');
    if (!t) return;
    try{
      if (typeof S !== 'undefined' && S) {
        S._fieldMeta = S._fieldMeta || {};
        S._fieldMeta.theme = { at: Date.now(), eventId: 'theme-custom-'+Date.now().toString(36) };
      }
    }catch(err){}
  }, true);

  window.__themeCustom547api = { apply: apply, state: st };
  console.log('theme-custom-v547 active');
})();
