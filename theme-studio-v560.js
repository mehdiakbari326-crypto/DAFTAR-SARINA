/* theme-studio-v560: professional 8-theme visual identity + 5-section hub shell
 * Does NOT own open/save/merge — only visual skin + hub layout polish.
 */
(function(){
  if (window.__themeStudio560) return;
  window.__themeStudio560 = true;

  var PRESETS = [
    {
      id: 'princess',
      name: '\u067e\u0631\u0646\u0633\u0633\u06cc',
      sub: '\u0635\u0648\u0631\u062a\u06cc\u060c \u06cc\u0627\u0633\u06cc\u060c \u0637\u0644\u0627\u06cc\u06cc',
      emoji: '\ud83d\udc51',
      vars: {
        bg: '#FFF5F8', surface: '#FFFFFF', ink: '#4A1C40', muted: '#A87A96',
        line: '#FFE0EC', accent: '#E85A9B', soft: '#FFE8F2', deep: '#B83D72',
        hero: 'linear-gradient(145deg,#E85A9B 0%,#FF8BC2 45%,#FFD6E8 100%)',
        cardBg: 'linear-gradient(180deg,#FFFFFF 0%,#FFF5F8 100%)',
        shadow: '0 10px 28px rgba(232,90,155,.18)',
        pattern: 'radial-gradient(circle at 12% 18%,rgba(255,182,193,.35) 0 10px,transparent 11px),radial-gradient(circle at 88% 12%,rgba(255,214,228,.4) 0 8px,transparent 9px)'
      }
    },
    {
      id: 'galaxy',
      name: '\u06a9\u0647\u06a9\u0634\u0627\u0646\u06cc',
      sub: '\u0633\u0631\u0645\u0647\u200c\u0627\u06cc\u060c \u0628\u0646\u0641\u0634\u060c \u0633\u062a\u0627\u0631\u0647',
      emoji: '\ud83c\udf0c',
      vars: {
        bg: '#0B0720', surface: '#16102E', ink: '#F3E8FF', muted: '#B8A4D9',
        line: '#3B2768', accent: '#A78BFA', soft: '#2E1065', deep: '#7C3AED',
        hero: 'linear-gradient(145deg,#1E1B4B 0%,#4C1D95 50%,#7C3AED 100%)',
        cardBg: 'linear-gradient(180deg,#1A1333 0%,#120C28 100%)',
        shadow: '0 12px 32px rgba(124,58,237,.35)',
        pattern: 'radial-gradient(circle at 20% 20%,rgba(255,255,255,.55) 0 1.2px,transparent 2px),radial-gradient(circle at 70% 40%,rgba(255,255,255,.4) 0 1px,transparent 2px),radial-gradient(circle at 40% 80%,rgba(167,139,250,.35) 0 1.5px,transparent 2px)'
      }
    },
    {
      id: 'rainbow',
      name: '\u0631\u0646\u06af\u06cc\u0646\u200c\u06a9\u0645\u0627\u0646\u06cc',
      sub: '\u0631\u0646\u06af\u200c\u0647\u0627\u06cc \u0634\u0627\u062f \u0648 \u0645\u0644\u0627\u06cc\u0645',
      emoji: '\ud83c\udf08',
      vars: {
        bg: '#FFF9FF', surface: '#FFFFFF', ink: '#3B2060', muted: '#9B7AB8',
        line: '#F0E0FF', accent: '#A855F7', soft: '#F3E8FF', deep: '#7E22CE',
        hero: 'linear-gradient(135deg,#F472B6 0%,#A78BFA 35%,#38BDF8 70%,#4ADE80 100%)',
        cardBg: 'linear-gradient(180deg,#FFFFFF 0%,#FFF7FF 100%)',
        shadow: '0 10px 26px rgba(168,85,247,.16)',
        pattern: 'linear-gradient(120deg,rgba(244,114,182,.08),rgba(167,139,250,.08),rgba(56,189,248,.08),rgba(74,222,128,.08))'
      }
    },
    {
      id: 'garden',
      name: '\u0628\u0627\u063a \u06af\u0644',
      sub: '\u0633\u0628\u0632 \u0646\u0639\u0646\u0627\u06cc\u06cc\u060c \u0635\u0648\u0631\u062a\u06cc\u060c \u06a9\u0631\u0645',
      emoji: '\ud83c\udf38',
      vars: {
        bg: '#F3FBF5', surface: '#FFFFFF', ink: '#14532D', muted: '#5A8A6E',
        line: '#D4F0DC', accent: '#34D399', soft: '#D1FAE5', deep: '#059669',
        hero: 'linear-gradient(145deg,#6EE7B7 0%,#F9A8D4 55%,#FDE68A 100%)',
        cardBg: 'linear-gradient(180deg,#FFFFFF 0%,#F0FDF6 100%)',
        shadow: '0 10px 24px rgba(52,211,153,.16)',
        pattern: 'radial-gradient(circle at 18% 70%,rgba(244,114,182,.22) 0 4px,transparent 5px),radial-gradient(circle at 80% 25%,rgba(110,231,183,.25) 0 5px,transparent 6px)'
      }
    },
    {
      id: 'ocean',
      name: '\u0627\u0642\u06cc\u0627\u0646\u0648\u0633\u06cc',
      sub: '\u0641\u06cc\u0631\u0648\u0632\u0647\u200c\u0627\u06cc\u060c \u0622\u0628\u06cc\u060c \u0633\u0641\u06cc\u062f',
      emoji: '\ud83c\udf0a',
      vars: {
        bg: '#F0F9FF', surface: '#FFFFFF', ink: '#0C4A6E', muted: '#5A8AAB',
        line: '#BAE6FD', accent: '#0EA5E9', soft: '#E0F2FE', deep: '#0284C7',
        hero: 'linear-gradient(145deg,#0284C7 0%,#22D3EE 50%,#E0F2FE 100%)',
        cardBg: 'linear-gradient(180deg,rgba(255,255,255,.92) 0%,rgba(224,242,254,.9) 100%)',
        shadow: '0 10px 26px rgba(14,165,233,.18)',
        pattern: 'radial-gradient(circle at 20% 80%,rgba(255,255,255,.45) 0 8px,transparent 9px),radial-gradient(circle at 70% 60%,rgba(255,255,255,.3) 0 5px,transparent 6px)'
      }
    },
    {
      id: 'strawberry',
      name: '\u062a\u0648\u062a\u200c\u0641\u0631\u0646\u06af\u06cc',
      sub: '\u0635\u0648\u0631\u062a\u06cc\u060c \u0642\u0631\u0645\u0632\u060c \u06a9\u0631\u0645',
      emoji: '\ud83c\udf53',
      vars: {
        bg: '#FFF1F2', surface: '#FFFFFF', ink: '#881337', muted: '#B07A9A',
        line: '#FECDD3', accent: '#FB7185', soft: '#FFE4E6', deep: '#E11D48',
        hero: 'linear-gradient(145deg,#FB7185 0%,#FDA4AF 45%,#FFF1F2 100%)',
        cardBg: 'linear-gradient(180deg,#FFFFFF 0%,#FFF1F2 100%)',
        shadow: '0 10px 24px rgba(251,113,133,.18)',
        pattern: 'radial-gradient(circle at 25% 30%,rgba(251,113,133,.22) 0 3px,transparent 4px),radial-gradient(circle at 75% 65%,rgba(253,164,175,.25) 0 4px,transparent 5px)'
      }
    },
    {
      id: 'winter',
      name: '\u0632\u0645\u0633\u062a\u0627\u0646\u06cc',
      sub: '\u0622\u0628\u06cc \u06cc\u062e\u06cc\u060c \u0646\u0642\u0631\u0647\u200c\u0627\u06cc\u060c \u0633\u0641\u06cc\u062f',
      emoji: '\u2744\ufe0f',
      vars: {
        bg: '#F8FAFC', surface: '#FFFFFF', ink: '#1E293B', muted: '#64748B',
        line: '#E2E8F0', accent: '#38BDF8', soft: '#E0F2FE', deep: '#0284C7',
        hero: 'linear-gradient(145deg,#E0F2FE 0%,#F8FAFC 40%,#DBEAFE 100%)',
        cardBg: 'linear-gradient(180deg,#FFFFFF 0%,#F1F5F9 100%)',
        shadow: '0 10px 24px rgba(56,189,248,.14)',
        pattern: 'radial-gradient(circle at 15% 20%,rgba(255,255,255,.9) 0 2px,transparent 3px),radial-gradient(circle at 60% 30%,rgba(226,232,240,.8) 0 1.5px,transparent 2px),radial-gradient(circle at 85% 70%,rgba(255,255,255,.7) 0 2px,transparent 3px)'
      }
    },
    {
      id: 'sunset',
      name: '\u063a\u0631\u0648\u0628 \u0631\u0624\u06cc\u0627\u06cc\u06cc',
      sub: '\u0647\u0644\u0648\u06cc\u06cc\u060c \u0645\u0631\u062c\u0627\u0646\u06cc\u060c \u06cc\u0627\u0633\u06cc',
      emoji: '\ud83c\udf05',
      vars: {
        bg: '#FFF7ED', surface: '#FFFFFF', ink: '#7C2D12', muted: '#B08968',
        line: '#FED7AA', accent: '#FB923C', soft: '#FFEDD5', deep: '#EA580C',
        hero: 'linear-gradient(145deg,#FB923C 0%,#F472B6 50%,#C4B5FD 100%)',
        cardBg: 'linear-gradient(180deg,#FFFFFF 0%,#FFF7ED 100%)',
        shadow: '0 12px 28px rgba(251,146,60,.2)',
        pattern: 'radial-gradient(circle at 80% 20%,rgba(253,186,116,.3) 0 40px,transparent 41px),radial-gradient(circle at 20% 80%,rgba(244,114,182,.15) 0 30px,transparent 31px)'
      }
    }
  ];

  var BY_ID = {};
  PRESETS.forEach(function(p){ BY_ID[p.id] = p; });

  function buildIdentityCss(){
    var parts = [];
    PRESETS.forEach(function(t){
      var v = t.vars;
      var sel = '[data-theme="'+t.id+'"]';
      parts.push(
        sel+'{--bg:'+v.bg+';--surface:'+v.surface+';--ink:'+v.ink+';--muted:'+v.muted+
        ';--line:'+v.line+';--accent:'+v.accent+';--accent-soft:'+v.soft+';--accent-deep:'+v.deep+
        ';--hero:'+v.hero+';--shadow:'+v.shadow+';--card-bg:'+v.cardBg+'}',
        'html'+sel+',body'+sel+'{background:'+v.bg+'!important;color:'+v.ink+'!important}',
        sel+' body,body'+sel+'{background-image:'+v.pattern+'!important;background-color:'+v.bg+'!important;background-attachment:fixed}',
        sel+' .hero,body'+sel+' .hero,'+sel+' .fun-hero,body'+sel+' .fun-hero{background:'+v.hero+'!important;box-shadow:'+v.shadow+'!important;color:#fff!important}',
        sel+' .card,body'+sel+' .card,'+sel+' .sh-card,body'+sel+' .sh-card,'+sel+' .panel,body'+sel+' .panel{background:'+v.cardBg+'!important;border-color:'+v.line+'!important;box-shadow:'+v.shadow+'!important;color:'+v.ink+'!important}',
        sel+' .btn,body'+sel+' .btn,'+sel+' .ok,body'+sel+' .ok,'+sel+' button.primary{background:'+v.accent+'!important;color:#fff!important}',
        sel+' .nav,body'+sel+' .nav,'+sel+' .foot,body'+sel+' .foot{background:'+v.surface+'!important;border-color:'+v.line+'!important}',
        sel+' .nav button.active,body'+sel+' .nav button.active{color:'+v.deep+'!important;background:'+v.soft+'!important}',
        sel+' .muted,body'+sel+' .muted{color:'+v.muted+'!important}',
        '#themeHub546 .th-card[data-t="'+t.id+'"] .th-swatch{background:'+v.hero+'!important;box-shadow:inset 0 0 0 1px rgba(255,255,255,.35)}'
      );
    });
    parts.push(
      '#themeHub546{direction:rtl;padding:12px 12px 32px;max-width:540px;margin:0 auto}',
      '#themeHub546 .studio-hero{border-radius:22px;padding:16px;margin-bottom:14px;color:#fff;background:var(--hero,linear-gradient(145deg,#E85A9B,#FF8BC2));box-shadow:var(--shadow)}',
      '#themeHub546 .studio-hero h2{margin:0 0 4px;font-size:18px}',
      '#themeHub546 .studio-hero p{margin:0;opacity:.92;font-size:12px}',
      '#themeHub546 .th-sec{margin:14px 0;padding:14px;border-radius:20px;background:var(--surface,#fff);border:1px solid var(--line,#EDE4FF);box-shadow:0 6px 18px rgba(0,0,0,.04)}',
      '#themeHub546 .th-sec h3{margin:0 0 10px;font-size:13px;font-weight:800;display:flex;align-items:center;gap:6px}',
      '#themeHub546 .th-sec h3 .badge{display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;border-radius:8px;background:var(--accent-soft,#F3ECFF);color:var(--accent-deep,#6B3FBF);font-size:11px}',
      '#themeHub546 .th-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}',
      '#themeHub546 .th-card{border:2px solid var(--line,#EDE4FF);border-radius:18px;padding:10px;text-align:center;background:#fff;cursor:pointer;transition:transform .15s,border-color .15s}',
      '#themeHub546 .th-card:active{transform:scale(.98)}',
      '#themeHub546 .th-card.on{border-color:var(--accent,#9B6DFF);outline:2px solid var(--accent,#9B6DFF);background:var(--accent-soft,#F3ECFF)}',
      '#themeHub546 .th-swatch{height:64px;border-radius:14px;margin-bottom:8px;position:relative;overflow:hidden}',
      '#themeHub546 .th-swatch::after{content:"";position:absolute;inset:auto 0 0 0;height:40%;background:linear-gradient(180deg,transparent,rgba(0,0,0,.12))}',
      '#themeHub546 .th-name{font-weight:800;font-size:13px}',
      '#themeHub546 .th-sub{font-size:11px;opacity:.75;margin-top:2px;line-height:1.4}',
      '#themeHub546 .th-preview-live{border-radius:18px;padding:14px;background:var(--hero);color:#fff;font-weight:800;min-height:72px;display:flex;flex-direction:column;justify-content:center;gap:6px}',
      '#themeHub546 .th-preview-live .mini-card{background:rgba(255,255,255,.2);border-radius:12px;padding:8px 10px;font-size:12px;font-weight:700}',
      '#themeHub546 .th-actions{display:flex;gap:8px;margin-top:12px}',
      '#themeHub546 .th-actions button{flex:1;border-radius:14px;padding:12px;font-weight:800;border:none;background:var(--accent,#9B6DFF);color:#fff}',
      '#themeHub546 .th-actions button.sec{background:#fff;color:var(--ink);border:1px solid var(--line)}'
    );
    return parts.join('');
  }

  function ensureCss(){
    var st = document.getElementById('theme-studio-v560-css');
    if (!st) {
      st = document.createElement('style');
      st.id = 'theme-studio-v560-css';
      document.head.appendChild(st);
    }
    st.textContent = buildIdentityCss();
  }

  function enhanceHubSections(){
    var hub = document.getElementById('themeHub546');
    if (!hub || hub.dataset.studio560 === '1') return;
    try{
      var secs = hub.querySelectorAll('.th-sec');
      if (!secs.length) return;

      // Section 1: Theme Gallery header polish
      if (secs[0]) {
        var h3 = secs[0].querySelector('h3');
        if (h3 && h3.textContent.indexOf('\u062a\u0645') >= 0) {
          h3.innerHTML = '<span class="badge">1</span> \u06af\u0627\u0644\u0631\u06cc \u062a\u0645\u200c\u0647\u0627\u06cc \u0622\u0645\u0627\u062f\u0647';
        }
      }

      // Custom section (Color Studio) is injected by theme-custom as second block sometimes
      secs.forEach(function(sec){
        var title = sec.querySelector('h3');
        if (!title) return;
        var t = title.textContent || '';
        if (t.indexOf('\u0634\u062e\u0635\u06cc') >= 0 || t.indexOf('Color') >= 0) {
          title.innerHTML = '<span class="badge">2</span> \u0627\u0633\u062a\u0648\u062f\u06cc\u0648\u06cc \u0631\u0646\u06af';
        } else if (t.indexOf('\u062c\u0644\u0648\u0647') >= 0 || t.indexOf('\u062a\u0632\u0626\u06cc\u0646') >= 0) {
          title.innerHTML = '<span class="badge">3</span> \u067e\u0633\u200c\u0632\u0645\u06cc\u0646\u0647 \u0648 \u062a\u0632\u0626\u06cc\u0646\u0627\u062a';
        } else if (t.indexOf('\u067e\u06cc\u0634') >= 0 || t.indexOf('\u0630\u062e\u06cc\u0631\u0647') >= 0) {
          title.innerHTML = '<span class="badge">5</span> \u067e\u06cc\u0634\u200c\u0646\u0645\u0627\u06cc\u0634 \u0632\u0646\u062f\u0647 \u0648 \u0630\u062e\u06cc\u0631\u0647';
        }
      });

      // Live preview enrichment
      var prev = document.getElementById('themePreview546');
      if (prev && !prev.classList.contains('th-preview-live')) {
        prev.classList.add('th-preview-live');
        var id = (window.__themeHub546api && window.__themeHub546api.getThemeId)
          ? window.__themeHub546api.getThemeId()
          : (document.documentElement.getAttribute('data-theme') || 'princess');
        var p = BY_ID[id] || PRESETS[0];
        prev.innerHTML = '<div>'+p.emoji+' \u062a\u0645 \u0641\u0639\u0644\u06cc: '+p.name+'</div>'+
          '<div class="mini-card">\u0646\u0645\u0648\u0646\u0647 \u06a9\u0627\u0631\u062a \u00b7 '+p.sub+'</div>';
      }

      // Studio hero at top
      if (!hub.querySelector('.studio-hero')) {
        var hero = document.createElement('div');
        hero.className = 'studio-hero';
        hero.innerHTML = '<h2>\ud83c\udfa8 \u0627\u0633\u062a\u0648\u062f\u06cc\u0648\u06cc \u0638\u0627\u0647\u0631 \u0633\u0627\u0631\u06cc\u0646\u0627</h2>'+
          '<p>\u062a\u0645\u060c \u0631\u0646\u06af\u060c \u062a\u0632\u0626\u06cc\u0646 \u0648 \u067e\u06cc\u0634\u200c\u0646\u0645\u0627\u06cc\u0634 \u0632\u0646\u062f\u0647 \u2014 \u0628\u062f\u0648\u0646 \u0645\u0627\u0633\u06a9\u0648\u062a</p>';
        hub.insertBefore(hero, hub.firstChild);
      }

      hub.dataset.studio560 = '1';
    }catch(e){}
  }

  function refreshPreview(){
    try{
      var prev = document.getElementById('themePreview546');
      if (!prev) return;
      var id = (window.__themeHub546api && window.__themeHub546api.getThemeId)
        ? window.__themeHub546api.getThemeId()
        : (document.documentElement.getAttribute('data-theme') || 'princess');
      var p = BY_ID[id] || PRESETS[0];
      if (!prev.classList.contains('th-preview-live')) prev.classList.add('th-preview-live');
      prev.innerHTML = '<div>'+p.emoji+' \u062a\u0645 \u0641\u0639\u0644\u06cc: '+p.name+'</div>'+
        '<div class="mini-card">\u0646\u0645\u0648\u0646\u0647 \u06a9\u0627\u0631\u062a \u00b7 '+p.sub+'</div>';
    }catch(e){}
  }

  document.addEventListener('click', function(e){
    var t = e.target && e.target.closest && e.target.closest('[data-act="theme-pick"], [data-act="theme"]');
    if (!t) return;
    setTimeout(function(){
      ensureCss();
      refreshPreview();
      enhanceHubSections();
    }, 40);
  }, true);

  // After hub open, polish sections once (no rebuild loop)
  var lastOpenCount = 0;
  setInterval(function(){
    try{
      var c = window.__themeHubOpenCount || 0;
      if (c !== lastOpenCount) {
        lastOpenCount = c;
        setTimeout(function(){
          ensureCss();
          enhanceHubSections();
          refreshPreview();
        }, 60);
      }
      var hub = document.getElementById('themeHub546');
      if (hub && hub.dataset.studio560 !== '1' && hub.offsetParent !== null) {
        enhanceHubSections();
      }
    }catch(e){}
  }, 500);

  ensureCss();
  setTimeout(ensureCss, 300);
  setTimeout(ensureCss, 1200);

  window.__themeStudio560api = {
    presets: PRESETS,
    byId: BY_ID,
    ensureCss: ensureCss,
    enhanceHubSections: enhanceHubSections,
    refreshPreview: refreshPreview
  };
  console.log('theme-studio-v560 active (8 professional identities + hub shell)');
})();
