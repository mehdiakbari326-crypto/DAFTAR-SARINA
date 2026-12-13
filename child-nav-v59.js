/* child-nav-v59: move mascot/theme/health into main header tabs; modal pickers */
(function(){
  function isChild(){
    try{
      if(typeof deviceRole!=='undefined' && deviceRole==='child') return true;
      if(typeof isParent!=='undefined' && isParent) return false;
      return (localStorage.getItem('daftar-device-role-v2')||'')==='child';
    }catch(e){ return false; }
  }
  function mascot(){
    try{ return localStorage.getItem('sarina-mascot-v1')||'\ud83e\udd84'; }catch(e){ return '\ud83e\udd84'; }
  }

  var _savedScroll=0;
  function injectTabs(){
    if(!isChild()) return;
    var tabs=document.getElementById('mainTabs')||document.querySelector('.fun-tabs');
    if(!tabs) return;
    var view=(typeof window.view!=='undefined'?window.view:'today');
    if(tabs.dataset.stableNav==='1' && tabs.querySelectorAll('button').length>=6){
      tabs.querySelectorAll('button').forEach(function(btn){
        var v=btn.getAttribute('data-v');
        var special=btn.getAttribute('data-special');
        var sel=(!special && (v===view || (v==='today' && (!view||view==='today'))))?'true':'false';
        btn.setAttribute('aria-selected', sel);
      });
      return;
    }
    var items=[
      {v:'today', icon:'\ud83c\udf1f', lab:'\u0627\u0645\u0631\u0648\u0632'},
      {v:'mascot', icon:'\ud83e\udd84', lab:'\u0645\u0627\u0633\u06a9\u0648\u062a', special:'mascot'},
      {v:'health', icon:'\ud83e\udd57', lab:'\u0633\u0644\u0627\u0645\u062a\u06cc'},
      {v:'theme', icon:'\ud83c\udfa8', lab:'\u062a\u0645 \u0645\u0646', special:'theme'},
      {v:'rewards', icon:'\ud83c\udf81', lab:'\u062c\u0648\u0627\u06cc\u0632'},
      {v:'token', icon:'\ud83d\udd10', lab:'\u0627\u062a\u0635\u0627\u0644', special:'token'}
    ];
    var h='';
    items.forEach(function(t){
      var sel=(view===t.v || (t.v==='today' && (!view||view==='today')))?'true':'false';
      if(t.special){
        h+='<button type="button" class="sh-nav-special" data-special="'+t.special+'" aria-selected="false">';
      }else{
        h+='<button type="button" data-act="view" data-v="'+t.v+'" aria-selected="'+sel+'">';
      }
      h+='<span class="tab-icon">'+t.icon+'</span><span class="tab-lab">'+t.lab+'</span></button>';
    });
    tabs.innerHTML=h;
    tabs.dataset.stableNav='1';
    try{
      document.querySelectorAll('.sh-mini').forEach(function(el){
        var sec=el.closest('section')||el;
        sec.style.display='none';
      });
    }catch(e){}
  }

  function ensureModal(){
    var m=document.getElementById('shNavModal');
    if(m) return m;
    m=document.createElement('div');
    m.id='shNavModal';
    m.className='sh-nav-modal';
    m.style.display='none';
    m.innerHTML='<div class="sh-nav-backdrop" data-close="1"></div><div class="sh-nav-sheet"><div class="sh-nav-sheet-h"><span id="shNavTitle"></span><button type="button" data-close="1" class="sh-nav-x">\u2715</button></div><div id="shNavBody"></div></div>';
    document.body.appendChild(m);
    return m;
  }

  function openModal(kind){
    var m=ensureModal();
    var title=document.getElementById('shNavTitle');
    var body=document.getElementById('shNavBody');
    if(kind==='theme'){
      title.textContent='\ud83c\udfa8 \u062a\u0645\u200c\u0647\u0627\u06cc \u062c\u0627\u062f\u0648\u06cc\u06cc';
      body.innerHTML='';
      var tmp=document.createElement('div');
      tmp.id='shThemePanel';
      tmp.style.display='block';
      body.appendChild(tmp);
      var THEMES=[
        ['unicorn','\ud83e\udd84','\u06cc\u0648\u0646\u06cc\u06a9\u0648\u0631\u0646'],['princess','\ud83d\udc51','\u067e\u0631\u0646\u0633\u0633'],['candy','\ud83c\udf6c','\u0622\u0628\u0646\u0628\u0627\u062a'],
        ['ocean','\ud83c\udf0a','\u0627\u0642\u06cc\u0627\u0646\u0648\u0633'],['mint','\ud83c\udf3f','\u0646\u0639\u0646\u0627'],['rainbow','\ud83c\udf08','\u0631\u0646\u06af\u06cc\u0646\u200c\u06a9\u0645\u0627\u0646'],
        ['sunset','\ud83c\udf05','\u063a\u0631\u0648\u0628'],['lavender','\ud83d\udc9c','\u0627\u0633\u0637\u0648\u062e\u0648\u062f\u0648\u0633'],['forest','\ud83c\udf32','\u062c\u0646\u06af\u0644'],
        ['sky','\u2601\ufe0f','\u0622\u0633\u0645\u0627\u0646'],['peach','\ud83c\udf51','\u0647\u0644\u0648\u06cc\u06cc'],['berry','\ud83c\udf53','\u062a\u0648\u062a']
      ];
      var cur='';
      try{ cur=document.documentElement.getAttribute('data-theme')||'unicorn'; }catch(e){}
      var h='<div class="sh-theme-grid-v59">';
      THEMES.forEach(function(th){
        h+='<button type="button" class="sh-theme-btn '+(cur===th[0]?'on':'')+'" data-act="theme" data-t="'+th[0]+'">';
        h+='<span class="th-emoji">'+th[1]+'</span><span class="th-name">'+th[2]+'</span></button>';
      });
      h+='</div>';
      tmp.innerHTML=h;
    } else if(kind==='token'){
      title.textContent='\ud83d\udd10 \u0627\u062a\u0635\u0627\u0644 \u0627\u0645\u0646 \u062e\u0627\u0646\u0648\u0627\u062f\u0647';
      body.innerHTML='';
      if(window.__sarinaCloudAuth && typeof window.__sarinaCloudAuth.renderSection==='function'){
        var panel=document.createElement('div');
        panel.innerHTML=window.__sarinaCloudAuth.renderSection();
        body.appendChild(panel.firstElementChild);
        setTimeout(function(){try{window.__sarinaCloudAuth.refreshStatus();}catch(e){}},0);
      } else {
        body.innerHTML='<p class="muted" style="padding:12px;text-align:center">\u0628\u062e\u0634 \u0627\u062a\u0635\u0627\u0644 \u0627\u0645\u0646 \u0647\u0646\u0648\u0632 \u0628\u0627\u0631\u06af\u0630\u0627\u0631\u06cc \u0646\u0634\u062f\u0647 \u0627\u0633\u062a\u061b \u0628\u0631\u0646\u0627\u0645\u0647 \u0631\u0627 \u06cc\u06a9\u200c\u0628\u0627\u0631 \u0628\u0628\u0646\u062f\u06cc\u062f \u0648 \u0628\u0627\u0632 \u06a9\u0646\u06cc\u062f.</p>';
      }
    } else if(kind==='mascot'){
      title.textContent='\u2728 \u062f\u0648\u0633\u062a\u0627\u0646 \u067e\u0646\u0628\u0647\u200c\u0627\u06cc';
      body.innerHTML='';
      var tmp=document.createElement('div');
      tmp.id='shMascotPanel';
      tmp.style.display='block';
      body.appendChild(tmp);
      if(window.__sarinaKawaii && typeof window.__sarinaKawaii.pickerHtml==='function'){
        tmp.innerHTML=window.__sarinaKawaii.pickerHtml();
      } else {
        tmp.innerHTML='<p class="muted" style="padding:12px;text-align:center">\u062f\u0631 \u062d\u0627\u0644 \u0622\u0645\u0627\u062f\u0647\u200c\u0633\u0627\u0632\u06cc \u0645\u0627\u0633\u06a9\u0648\u062a\u200c\u0647\u0627\u2026</p>';
        setTimeout(function(){
          try{ if(window.__sarinaKawaii) tmp.innerHTML=window.__sarinaKawaii.pickerHtml(); }catch(e){}
        }, 80);
        setTimeout(function(){
          try{ if(window.__sarinaKawaii) tmp.innerHTML=window.__sarinaKawaii.pickerHtml(); }catch(e){}
        }, 250);
      }
    }
    try{
      _savedScroll=window.scrollY||document.documentElement.scrollTop||0;
      document.body.style.overflow='hidden';
      document.documentElement.style.overflow='hidden';
    }catch(e){}
    m.style.display='flex';
  }

  function closeModal(){
    var m=document.getElementById('shNavModal');
    if(m) m.style.display='none';
    try{
      document.body.style.overflow='';
      document.documentElement.style.overflow='';
      if(typeof _savedScroll==='number'){
        var yy=_savedScroll;
        requestAnimationFrame(function(){ try{ window.scrollTo(0, yy); }catch(e){} });
      }
    }catch(e){}
  }

  try{
    document.addEventListener('click', function(e){
      var t=e.target;
      if(!t) return;
      if(t.getAttribute && t.getAttribute('data-close')==='1'){ closeModal(); return; }
      if(t.closest && t.closest('[data-close="1"]')){ closeModal(); return; }
      var sp=t.closest ? t.closest('[data-special]') : null;
      if(sp){
        e.preventDefault(); e.stopPropagation();
        openModal(sp.getAttribute('data-special'));
        return;
      }
      if(t.closest && (t.closest('[data-act="theme"]')||t.closest('.sh-pick-mascot'))){
        setTimeout(closeModal, 120);
      }
    }, true);
  }catch(e){}

  try{
    var st=document.createElement('style');
    st.id='child-nav-v59-css';
    st.textContent=[
      'body.sh-child .fun-tabs, #mainTabs{display:grid!important;grid-template-columns:repeat(6,1fr)!important;gap:4px!important}',
      'body.sh-child .fun-tabs button, #mainTabs button{min-width:0!important;padding:8px 2px!important;font-size:10px!important;border-radius:14px!important}',
      'body.sh-child .fun-tabs .tab-icon, #mainTabs .tab-icon{font-size:18px!important;display:block;line-height:1.2}',
      'body.sh-child .fun-tabs button[aria-selected="true"], #mainTabs button[aria-selected="true"]{background:rgba(255,255,255,.35)!important;box-shadow:0 4px 12px rgba(0,0,0,.12)}',
      '.sh-nav-modal{position:fixed;inset:0;z-index:100000;display:none;align-items:flex-end;justify-content:center}',
      '.sh-nav-backdrop{position:absolute;inset:0;background:rgba(45,27,78,.45)}',
      '.sh-nav-sheet{position:relative;width:100%;max-width:560px;max-height:78vh;overflow:auto;background:#fff;border-radius:24px 24px 0 0;padding:14px 14px 28px;box-shadow:0 -12px 40px rgba(0,0,0,.18)}',
      '.sh-nav-sheet-h{display:flex;justify-content:space-between;align-items:center;font-weight:800;font-size:16px;margin-bottom:12px}',
      '.sh-nav-x{width:36px;height:36px;border-radius:50%;background:#F3ECFF;font-weight:800}',
      '.sh-theme-grid-v59{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}',
      '.sh-theme-grid-v59 .sh-theme-btn{display:flex;flex-direction:column;align-items:center;gap:4px;padding:14px 6px;border-radius:18px;border:2px solid #E9D5FF;background:linear-gradient(145deg,#fff,#F8F5FF);box-shadow:0 6px 16px rgba(155,109,255,.12)}',
      '.sh-theme-grid-v59 .sh-theme-btn.on{border-color:#A78BFA;background:linear-gradient(145deg,#F3E8FF,#FCE7F3);transform:scale(1.04)}',
      '.sh-theme-grid-v59 .th-emoji{font-size:28px}',
      '.sh-theme-grid-v59 .th-name{font-size:11px;font-weight:800;color:#6B3FBF}',
      '.sh-mascot-grid-v59{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}',
      '.sh-mascot-grid-v59 button{font-size:12px;padding:12px 4px;border-radius:18px;border:2px solid #E9D5FF;background:#fff;min-height:100px}',
      '.sh-mascot-grid-v59 button.on{border-color:#A78BFA;background:#F3E8FF}'
    ].join('');
    document.head.appendChild(st);
  }catch(e){}

  function boot(){ injectTabs(); }
  if(typeof render==='function' && !render.__childNav59){
    var _r=render;
    render=function(){
      var out=_r.apply(this,arguments);
      setTimeout(injectTabs, 20);
      setTimeout(injectTabs, 120);
      return out;
    };
    render.__childNav59=true;
  }
  setTimeout(boot, 300);
  setTimeout(boot, 1000);
  setTimeout(boot, 2500);
  console.log('child-nav-v59 active');
})();
