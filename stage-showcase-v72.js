/* stage-showcase-v72: big stage badge + many diverse levels for Sarina */
(function(){
  var STAGES = [
    {min:0,   name:'\u062c\u0648\u062c\u0647 \u0633\u062a\u0627\u0631\u0647',     emoji:'\ud83d\udc23', theme:'#FDE68A', glow:'#FBBF24'},
    {min:15,  name:'\u0633\u062a\u0627\u0631\u0647 \u06a9\u0648\u0686\u06a9',     emoji:'\u2b50', theme:'#FDE68A', glow:'#F59E0B'},
    {min:30,  name:'\u067e\u0631\u0648\u0627\u0646\u0647 \u0628\u0646\u0641\u0634',    emoji:'\ud83e\udd8b', theme:'#DDD6FE', glow:'#8B5CF6'},
    {min:50,  name:'\u0641\u0631\u0634\u062a\u0647 \u0645\u0647\u0631\u0628\u0627\u0646',   emoji:'\ud83e\uddda', theme:'#FBCFE8', glow:'#EC4899'},
    {min:80,  name:'\u06cc\u0648\u0646\u06cc\u06a9\u0648\u0631\u0646 \u0635\u0648\u0631\u062a\u06cc', emoji:'\ud83e\udd84', theme:'#F9A8D4', glow:'#DB2777'},
    {min:120, name:'\u06af\u0631\u0628\u0647 \u062c\u0627\u062f\u0648\u06cc\u06cc',    emoji:'\ud83d\udc31', theme:'#FDE68A', glow:'#D97706'},
    {min:170, name:'\u067e\u0631\u06cc \u062c\u0646\u06af\u0644\u06cc',      emoji:'\ud83c\udf3f', theme:'#BBF7D0', glow:'#16A34A'},
    {min:230, name:'\u0634\u0627\u0647\u0632\u0627\u062f\u0647 \u062e\u0627\u0646\u0645',   emoji:'\ud83d\udc51', theme:'#FDE68A', glow:'#EAB308'},
    {min:300, name:'\u0627\u0698\u062f\u0647\u0627\u06cc \u0645\u0647\u0631\u0628\u0627\u0646',  emoji:'\ud83d\udc09', theme:'#A5F3FC', glow:'#0891B2'},
    {min:380, name:'\u0633\u062a\u0627\u0631\u0647 \u0642\u0637\u0628\u06cc',     emoji:'\ud83c\udf1f', theme:'#E0E7FF', glow:'#6366F1'},
    {min:470, name:'\u0642\u0647\u0631\u0645\u0627\u0646 \u0631\u0646\u06af\u06cc\u0646',   emoji:'\ud83c\udf08', theme:'#FBCFE8', glow:'#DB2777'},
    {min:570, name:'\u062c\u0627\u062f\u0648\u06af\u0631 \u0646\u0648\u0631',     emoji:'\u2728', theme:'#FEF3C7', glow:'#F59E0B'},
    {min:680, name:'\u0641\u0631\u0634\u062a\u0647 \u0637\u0644\u0627\u06cc\u06cc',    emoji:'\ud83d\udc7c', theme:'#FEF9C3', glow:'#CA8A04'},
    {min:800, name:'\u0633\u0644\u0637\u0627\u0646 \u0633\u062a\u0627\u0631\u0647\u200c\u0647\u0627', emoji:'\ud83c\udfc6', theme:'#FDE68A', glow:'#B45309'},
    {min:950, name:'\u0646\u06af\u0647\u0628\u0627\u0646 \u0631\u0648\u06cc\u0627',    emoji:'\ud83c\udf19', theme:'#C7D2FE', glow:'#4F46E5'},
    {min:1100,name:'\u0627\u0641\u0633\u0627\u0646\u0647 \u0628\u0646\u0641\u0634',    emoji:'\ud83d\udcab', theme:'#E9D5FF', glow:'#7C3AED'},
    {min:1300,name:'\u0645\u0644\u06a9\u0647 \u06a9\u0647\u06a9\u0634\u0627\u0646',    emoji:'\ud83c\udf0c', theme:'#DDD6FE', glow:'#6D28D9'},
    {min:1550,name:'\u0642\u0647\u0631\u0645\u0627\u0646 \u0627\u0628\u062f\u06cc',    emoji:'\ud83d\udc8e', theme:'#A5F3FC', glow:'#0E7490'},
    {min:1850,name:'\u0627\u0641\u0633\u0627\u0646\u0647 \u0632\u0646\u062f\u0647',    emoji:'\ud83d\udd25', theme:'#FED7AA', glow:'#EA580C'},
    {min:2200,name:'\u0627\u0641\u0633\u0627\u0646\u0647 \u0627\u0641\u0633\u0627\u0646\u0647\u200c\u0647\u0627',emoji:'\ud83c\udff0', theme:'#FBCFE8', glow:'#BE185D'}
  ];

  function totalScore(){
    try{
      if(typeof window.safeTotalScore==='function') return window.safeTotalScore()||0;
      if(typeof score==='function' && typeof dayStats==='function'){
        var t=0, days=(window.S&&S.days)||{};
        Object.keys(days).forEach(function(k){ try{ t+=score(dayStats(k)); }catch(e){} });
        return t;
      }
    }catch(e){}
    return 0;
  }

  function streak(){
    try{
      if(typeof window.streakCount==='function') return window.streakCount()||0;
      if(window.S && S.streak) return S.streak||0;
    }catch(e){}
    return 0;
  }

  function fa(n){
    try{
      if(typeof window.fa==='function') return window.fa(n);
      return String(n).replace(/\d/g,function(d){return '\u06f0\u06f1\u06f2\u06f3\u06f4\u06f5\u06f6\u06f7\u06f8\u06f9'[+d];});
    }catch(e){ return String(n); }
  }

  function currentStage(pts){
    var cur=STAGES[0], next=STAGES[1]||null, idx=0;
    for(var i=0;i<STAGES.length;i++){
      if(pts>=STAGES[i].min){ cur=STAGES[i]; idx=i; next=STAGES[i+1]||null; }
    }
    return {cur:cur, next:next, idx:idx};
  }

  function css(){
    if(document.getElementById('stage-v72-css')) return;
    var st=document.createElement('style');
    st.id='stage-v72-css';
    st.textContent=[
      '.stage-v72{',
      '  position:relative;overflow:hidden;',
      '  border-radius:28px;padding:18px 16px 16px;',
      '  margin:4px 0 12px;',
      '  border:2px solid rgba(255,255,255,.85);',
      '  box-shadow:0 16px 36px rgba(155,109,255,.22), inset 0 2px 0 rgba(255,255,255,.8);',
      '  background:linear-gradient(145deg,#F3ECFF 0%,#FFEAF4 45%,#FFF6D6 100%);',
      '}',
      '.stage-v72 .sv-glow{',
      '  position:absolute;width:140px;height:140px;border-radius:50%;',
      '  filter:blur(30px);opacity:.55;pointer-events:none;top:-20px;right:-10px;',
      '}',
      '.stage-v72 .sv-top{display:flex;align-items:center;gap:14px;position:relative;z-index:1}',
      '.stage-v72 .sv-emoji{',
      '  width:84px;height:84px;border-radius:26px;',
      '  display:flex;align-items:center;justify-content:center;',
      '  font-size:52px;line-height:1;',
      '  background:linear-gradient(160deg,#fff 0%,#fff8ff 100%);',
      '  box-shadow:0 10px 24px rgba(45,27,78,.14), inset 0 2px 0 #fff;',
      '  border:2px solid rgba(255,255,255,.9);',
      '  flex-shrink:0;',
      '  animation:svBob 2.8s ease-in-out infinite;',
      '}',
      '@keyframes svBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}',
      '.stage-v72 .sv-info{flex:1;min-width:0}',
      '.stage-v72 .sv-label{font-size:11px;font-weight:800;color:#8B7AA8;margin:0 0 2px}',
      '.stage-v72 .sv-name{',
      '  font-size:22px;font-weight:900;color:#2D1B4E;margin:0;',
      '  line-height:1.25;letter-spacing:-.2px;',
      '}',
      '.stage-v72 .sv-meta{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}',
      '.stage-v72 .sv-chip{',
      '  display:inline-flex;align-items:center;gap:4px;',
      '  background:rgba(255,255,255,.75);border:1px solid rgba(155,109,255,.2);',
      '  border-radius:999px;padding:4px 10px;font-size:12px;font-weight:800;color:#6B3FBF;',
      '}',
      '.stage-v72 .sv-bar-wrap{margin-top:14px;position:relative;z-index:1}',
      '.stage-v72 .sv-bar-lab{',
      '  display:flex;justify-content:space-between;align-items:center;',
      '  font-size:12px;font-weight:800;color:#6B3FBF;margin-bottom:6px;',
      '}',
      '.stage-v72 .sv-bar{',
      '  height:14px;border-radius:999px;background:rgba(255,255,255,.7);',
      '  border:1px solid rgba(155,109,255,.18);overflow:hidden;',
      '  box-shadow:inset 0 2px 4px rgba(45,27,78,.06);',
      '}',
      '.stage-v72 .sv-bar > i{',
      '  display:block;height:100%;border-radius:999px;',
      '  background:linear-gradient(90deg,#A78BFA,#F472B6 55%,#FBBF24);',
      '  box-shadow:0 0 12px rgba(244,114,182,.45);',
      '  transition:width .5s ease;',
      '}',
      '.stage-v72 .sv-next{',
      '  margin-top:10px;font-size:12px;font-weight:800;color:#8B7AA8;text-align:center;',
      '}',
      '.stage-v72 .sv-next b{color:#6B3FBF}',
      'body.has-stage-v72 .level-card{display:none!important}',
      'body:not(.sh-child) .stage-v72{display:none!important}'
    ].join('');
    document.head.appendChild(st);
  }

  function buildHtml(){
    var pts=totalScore();
    var info=currentStage(pts);
    var cur=info.cur, next=info.next;
    var st=streak();
    var need=next ? Math.max(0, next.min - pts) : 0;
    var span=next ? Math.max(1, next.min - cur.min) : 1;
    var prog=next ? Math.min(100, Math.round(((pts - cur.min)/span)*100)) : 100;
    var nextName=next ? next.emoji+' '+next.name : '\ud83c\udfc6 \u0642\u0644\u0647 \u0627\u0641\u0633\u0627\u0646\u0647\u200c\u0647\u0627';

    var h='';
    h+='<section class="stage-v72" data-stage="'+info.idx+'" aria-label="\u0645\u0631\u062d\u0644\u0647 \u0641\u0639\u0644\u06cc">';
    h+='<div class="sv-glow" style="background:'+cur.glow+'"></div>';
    h+='<div class="sv-top">';
    h+='  <div class="sv-emoji" style="background:linear-gradient(160deg,#fff,'+cur.theme+')">'+cur.emoji+'</div>';
    h+='  <div class="sv-info">';
    h+='    <p class="sv-label">\u0645\u0631\u062d\u0644\u0647 \u0641\u0639\u0644\u06cc \u062a\u0648</p>';
    h+='    <h2 class="sv-name">'+cur.name+'</h2>';
    h+='    <div class="sv-meta">';
    h+='      <span class="sv-chip">\u2b50 '+fa(pts)+' \u0627\u0645\u062a\u06cc\u0627\u0632</span>';
    h+='      <span class="sv-chip">\ud83d\udd25 '+fa(st)+' \u0631\u0648\u0632</span>';
    h+='      <span class="sv-chip">\ud83c\udfaf \u0633\u0637\u062d '+fa(info.idx+1)+'</span>';
    h+='    </div>';
    h+='  </div>';
    h+='</div>';
    h+='<div class="sv-bar-wrap">';
    h+='  <div class="sv-bar-lab"><span>\u067e\u06cc\u0634\u0631\u0641\u062a \u062a\u0627 \u0645\u0631\u062d\u0644\u0647 \u0628\u0639\u062f</span><span>'+fa(prog)+'\u066a</span></div>';
    h+='  <div class="sv-bar"><i style="width:'+prog+'%"></i></div>';
    if(next){
      h+='  <div class="sv-next">\u062a\u0627 <b>'+nextName+'</b> \u0641\u0642\u0637 <b>'+fa(need)+'</b> \u0627\u0645\u062a\u06cc\u0627\u0632 \u0645\u0627\u0646\u062f\u0647 \u2728</div>';
    }else{
      h+='  <div class="sv-next">\u062a\u0648 \u0628\u0647 \u0628\u0627\u0644\u0627\u062a\u0631\u06cc\u0646 \u0645\u0631\u062d\u0644\u0647 \u0631\u0633\u06cc\u062f\u06cc! \ud83c\udf89</div>';
    }
    h+='</div>';
    h+='</section>';
    return h;
  }

  function isChild(){
    try{
      if(document.body.classList.contains('sh-child')) return true;
      var r=localStorage.getItem('daftar-device-role')||localStorage.getItem('deviceRole')||'';
      if(r==='child'||r==='sarina') return true;
      if(typeof window.deviceRole!=='undefined' && window.deviceRole==='child') return true;
    }catch(e){}
    return false;
  }

  function inject(){
    css();
    if(!isChild()){
      try{ document.body.classList.remove('has-stage-v72'); }catch(e){}
      var old=document.querySelector('.stage-v72');
      if(old) try{ old.remove(); }catch(e){}
      return;
    }
    try{ document.body.classList.add('has-stage-v72'); }catch(e){}

    var html=buildHtml();
    var existing=document.querySelector('.stage-v72');
    if(existing){
      var tmp=document.createElement('div');
      tmp.innerHTML=html;
      var neu=tmp.firstChild;
      if(neu && existing.getAttribute('data-stage')===neu.getAttribute('data-stage')
         && existing.innerHTML===neu.innerHTML) return;
      existing.replaceWith(neu);
      return;
    }

    var anchor=
      document.querySelector('.level-card') ||
      document.querySelector('.wx-card, .weather-card, [class*="wx-"]') ||
      document.querySelector('.sh-hero, .fun-hero, .hero') ||
      document.querySelector('main') ||
      document.getElementById('app');

    if(!anchor) return;
    var wrap=document.createElement('div');
    wrap.innerHTML=html;
    var node=wrap.firstChild;
    if(anchor.classList && anchor.classList.contains('level-card')){
      anchor.parentNode.insertBefore(node, anchor);
    }else if(anchor.tagName==='MAIN' || anchor.id==='app'){
      anchor.insertBefore(node, anchor.firstChild);
    }else{
      if(anchor.nextSibling) anchor.parentNode.insertBefore(node, anchor.nextSibling);
      else anchor.parentNode.appendChild(node);
    }
  }

  function patch(){
    if(typeof render!=='function') return false;
    if(render.__stage72) return true;
    var _r=render;
    render=function(){
      var out=_r.apply(this, arguments);
      setTimeout(inject, 30);
      setTimeout(inject, 180);
      return out;
    };
    render.__stage72=true;
    return true;
  }

  var n=0;
  (function wait(){
    n++;
    patch();
    inject();
    if(n<40) setTimeout(wait, 150);
  })();

  console.log('stage-showcase-v72 active');
})();
