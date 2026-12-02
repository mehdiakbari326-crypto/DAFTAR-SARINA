/* mascot-kawaii-v60c: animals + flowers/hearts/leaves — same soft blob style */
(function(){
  var LS='sarina-mascot-v1';

  function blobHtml(m){
    var shape=m.shape||'bunny';
    var extra='';
    if(shape==='bunny' || shape==='cat' || shape==='bear' || shape==='fox' || shape==='panda' || shape==='dog'){
      extra+='<span class="kw-ear kw-ear-l kw-ear-'+shape+'"></span><span class="kw-ear kw-ear-r kw-ear-'+shape+'"></span>';
      if(m.tuft) extra+='<span class="kw-tuft"></span>';
      if(shape==='cat') extra+='<span class="kw-whisker kw-w-l"></span><span class="kw-whisker kw-w-r"></span>';
      if(shape==='fox') extra+='<span class="kw-snout"></span>';
      if(shape==='panda') extra+='<span class="kw-patch kw-patch-l"></span><span class="kw-patch kw-patch-r"></span>';
    } else if(shape==='chick'){
      extra+='<span class="kw-comb"></span><span class="kw-beak"></span>';
    } else if(shape==='frog'){
      extra+='<span class="kw-eye-bump kw-eb-l"></span><span class="kw-eye-bump kw-eb-r"></span>';
    } else if(shape==='flower'){
      extra+='<span class="kw-petal kw-p1"></span><span class="kw-petal kw-p2"></span><span class="kw-petal kw-p3"></span><span class="kw-petal kw-p4"></span><span class="kw-petal kw-p5"></span>';
    } else if(shape==='leaf'){
      extra+='<span class="kw-stem"></span><span class="kw-vein"></span>';
    } else if(shape==='butterfly'){
      extra+='<span class="kw-wing kw-wing-l"></span><span class="kw-wing kw-wing-r"></span>';
    } else if(shape==='cloud'){
      extra+='<span class="kw-puff kw-pf1"></span><span class="kw-puff kw-pf2"></span>';
    }

    var face='';
    if(shape!=='leaf' && shape!=='star'){
      face=
        '<span class="kw-face">'+
          '<span class="kw-eye kw-eye-l"></span><span class="kw-eye kw-eye-r"></span>'+
          (shape==='heart'||shape==='flower'||shape==='butterfly'||shape==='cloud'?'':'<span class="kw-blush kw-blush-l"></span><span class="kw-blush kw-blush-r"></span>')+
          '<span class="kw-smile"></span>'+
        '</span>';
    }

    return (
      '<span class="kw-blob kw-shape-'+shape+'" style="--c1:'+m.c1+';--c2:'+m.c2+'">'+
        extra+face+
      '</span>'
    );
  }

  var CATALOG=[
    {id:'pink',    name:'\u062e\u0631\u06af\u0648\u0634 \u0635\u0648\u0631\u062a\u06cc', shape:'bunny',  c1:'#FFB3D1', c2:'#FF7EB3', tuft:1},
    {id:'cream',   name:'\u062e\u0631\u06af\u0648\u0634 \u06a9\u0631\u0645',   shape:'bunny',  c1:'#FFF0D6', c2:'#FFD9A0', tuft:1},
    {id:'lilac',   name:'\u062a\u062f\u06cc \u06cc\u0627\u0633\u06cc',    shape:'bear',   c1:'#D7C6FF', c2:'#B39DFF', tuft:0},
    {id:'peach',   name:'\u06af\u0631\u0628\u0647 \u0647\u0644\u0648\u06cc\u06cc',  shape:'cat',    c1:'#FFD0A8', c2:'#FFB07A', tuft:1},
    {id:'coral',   name:'\u0631\u0648\u0628\u0627\u0647 \u0645\u0631\u062c\u0627\u0646\u06cc',shape:'fox',    c1:'#FFC4B0', c2:'#FF8F70', tuft:0},
    {id:'sky',     name:'\u067e\u0627\u0646\u062f\u0627 \u0622\u0628\u06cc',   shape:'panda',  c1:'#A8E0FF', c2:'#6BC6F5', tuft:0},
    {id:'mint',    name:'\u0642\u0648\u0631\u0628\u0627\u063a\u0647',     shape:'frog',   c1:'#B8F0D8', c2:'#6ED9B0', tuft:0},
    {id:'lemon',   name:'\u062c\u0648\u062c\u0647',        shape:'chick',  c1:'#FFE9A0', c2:'#FFD24D', tuft:0},
    {id:'grape',   name:'\u062a\u0648\u0644\u0647 \u0633\u06af',     shape:'dog',    c1:'#C9B6FF', c2:'#9B7BFF', tuft:1},
    {id:'aqua',    name:'\u06af\u0631\u0628\u0647 \u062f\u0631\u06cc\u0627\u06cc\u06cc', shape:'cat',    c1:'#B5F0FF', c2:'#5ED4F0', tuft:1},
    {id:'rose',    name:'\u062e\u0631\u0633 \u0631\u0632',      shape:'bear',   c1:'#FFC1C8', c2:'#FF8A98', tuft:0},
    {id:'lavender',name:'\u062e\u0631\u06af\u0648\u0634 \u0627\u0633\u0637\u0648\u062e\u0648\u062f\u0648\u0633', shape:'bunny', c1:'#E0D4FF', c2:'#B8A0F0', tuft:1},
    {id:'heart-pink',  name:'\u0642\u0644\u0628 \u0635\u0648\u0631\u062a\u06cc',   shape:'heart',     c1:'#FF9EC8', c2:'#FF5FA2', tuft:0},
    {id:'heart-red',   name:'\u0642\u0644\u0628 \u0642\u0631\u0645\u0632',    shape:'heart',     c1:'#FF8A9A', c2:'#FF4D6A', tuft:0},
    {id:'flower-pink', name:'\u06af\u0644 \u0635\u0648\u0631\u062a\u06cc',    shape:'flower',    c1:'#FFB3D9', c2:'#FF7AB8', tuft:0},
    {id:'flower-yell', name:'\u06af\u0644 \u0632\u0631\u062f',      shape:'flower',    c1:'#FFE566', c2:'#FFC107', tuft:0},
    {id:'flower-purp', name:'\u06af\u0644 \u0628\u0646\u0641\u0634',     shape:'flower',    c1:'#D4B5FF', c2:'#A78BFA', tuft:0},
    {id:'leaf-green',  name:'\u0628\u0631\u06af \u0633\u0628\u0632',     shape:'leaf',      c1:'#A8E6A3', c2:'#4CAF50', tuft:0},
    {id:'leaf-mint',   name:'\u0628\u0631\u06af \u0646\u0639\u0646\u0627',    shape:'leaf',      c1:'#B2F5EA', c2:'#38B2AC', tuft:0},
    {id:'star-gold',   name:'\u0633\u062a\u0627\u0631\u0647 \u0637\u0644\u0627\u06cc\u06cc', shape:'star',      c1:'#FFE08A', c2:'#FFC107', tuft:0},
    {id:'star-pink',   name:'\u0633\u062a\u0627\u0631\u0647 \u0635\u0648\u0631\u062a\u06cc', shape:'star',      c1:'#FFC1E3', c2:'#FF80AB', tuft:0},
    {id:'butter-purp', name:'\u067e\u0631\u0648\u0627\u0646\u0647',      shape:'butterfly', c1:'#D7C6FF', c2:'#9B7BFF', tuft:0},
    {id:'butter-pink', name:'\u067e\u0631\u0648\u0627\u0646\u0647 \u0635\u0648\u0631\u062a\u06cc',shape:'butterfly', c1:'#FFB3D1', c2:'#FF7EB3', tuft:0},
    {id:'cloud-soft',  name:'\u0627\u0628\u0631 \u0646\u0631\u0645',     shape:'cloud',     c1:'#E8F4FF', c2:'#B8D4F0', tuft:0}
  ];
  var BY_ID={};
  CATALOG.forEach(function(m){ BY_ID[m.id]=m; });

  function normalizeId(v){
    if(!v) return 'pink';
    if(BY_ID[v]) return v;
    var map={
      '\ud83e\udd84':'lilac','\ud83d\udc31':'peach','\ud83d\udc30':'cream','\ud83d\udc3b':'rose',
      '\ud83e\udd8a':'coral','\ud83d\udc3c':'sky','\ud83d\udc2f':'lemon','\ud83e\udd8b':'butter-purp',
      '\ud83d\udc36':'grape','\ud83d\udc38':'mint','\ud83d\udc96':'heart-pink','\ud83c\udf38':'flower-pink',
      '\ud83c\udf3f':'leaf-green','\u2b50':'star-gold','\ud83c\udf1f':'star-gold'
    };
    return map[v]||'pink';
  }
  function getId(){
    try{ return normalizeId(localStorage.getItem(LS)); }catch(e){ return 'pink'; }
  }
  function setId(id){
    id=normalizeId(id);
    try{ localStorage.setItem(LS, id); }catch(e){}
    return id;
  }
  function htmlFor(id){
    var m=BY_ID[normalizeId(id)]||BY_ID.pink;
    return '<span class="kw-wrap" data-mascot-id="'+m.id+'" title="'+m.name+'">'+blobHtml(m)+'</span>';
  }
  function pickerHtml(){
    var cur=getId();
    var h='<div class="sh-mascot-grid-v59">';
    CATALOG.forEach(function(m){
      h+='<button type="button" class="sh-pick-mascot '+(m.id===cur?'on':'')+'" data-mascot="'+m.id+'">';
      h+=blobHtml(m)+'<span class="kw-name">'+m.name+'</span></button>';
    });
    h+='</div>';
    return h;
  }

  try{
    var old=document.getElementById('mascot-kawaii-v60-css');
    if(old&&old.parentNode) old.parentNode.removeChild(old);
    var st=document.createElement('style');
    st.id='mascot-kawaii-v60-css';
    st.textContent=[
      '.kw-wrap{display:inline-flex;align-items:center;justify-content:center;line-height:0;position:relative}',
      '.kw-blob{position:relative;width:56px;height:56px;border-radius:50%;',
      '  background:radial-gradient(circle at 35% 30%,#fff 0%,transparent 42%),linear-gradient(180deg,var(--c1),var(--c2));',
      '  box-shadow:0 6px 14px rgba(0,0,0,.14), inset 0 -6px 12px rgba(0,0,0,.08);',
      '  display:inline-block}',
      '.kw-ear{position:absolute;width:16px;height:20px;border-radius:50%;',
      '  background:linear-gradient(180deg,var(--c1),var(--c2));top:-4px;z-index:0}',
      '.kw-ear-l{left:4px;transform:rotate(-18deg)}',
      '.kw-ear-r{right:4px;transform:rotate(18deg)}',
      '.kw-ear-cat{width:14px;height:18px;border-radius:4px 4px 8px 8px;top:-8px}',
      '.kw-ear-cat.kw-ear-l{transform:rotate(-28deg)}',
      '.kw-ear-cat.kw-ear-r{transform:rotate(28deg)}',
      '.kw-ear-bear{width:18px;height:18px;border-radius:50%;top:-6px}',
      '.kw-ear-fox{width:14px;height:22px;border-radius:40% 40% 20% 20%;top:-10px}',
      '.kw-ear-fox.kw-ear-l{transform:rotate(-25deg)}',
      '.kw-ear-fox.kw-ear-r{transform:rotate(25deg)}',
      '.kw-ear-dog{width:16px;height:14px;border-radius:50%;top:-2px}',
      '.kw-ear-dog.kw-ear-l{transform:rotate(-50deg);left:0}',
      '.kw-ear-dog.kw-ear-r{transform:rotate(50deg);right:0}',
      '.kw-tuft{position:absolute;top:-8px;left:50%;width:4px;height:12px;margin-left:-2px;',
      '  background:var(--c2);border-radius:4px;box-shadow:4px 2px 0 var(--c2),-4px 2px 0 var(--c2)}',
      '.kw-whisker{position:absolute;top:30px;width:14px;height:1.5px;background:rgba(0,0,0,.25);z-index:2}',
      '.kw-w-l{left:2px;transform:rotate(-8deg);box-shadow:0 4px 0 rgba(0,0,0,.2),0 -4px 0 rgba(0,0,0,.2)}',
      '.kw-w-r{right:2px;transform:rotate(8deg);box-shadow:0 4px 0 rgba(0,0,0,.2),0 -4px 0 rgba(0,0,0,.2)}',
      '.kw-snout{position:absolute;bottom:10px;left:50%;width:16px;height:10px;margin-left:-8px;',
      '  background:rgba(255,255,255,.55);border-radius:50%;z-index:1}',
      '.kw-patch{position:absolute;width:16px;height:14px;background:rgba(40,40,60,.35);border-radius:50%;top:14px;z-index:1}',
      '.kw-patch-l{left:6px}',
      '.kw-patch-r{right:6px}',
      '.kw-comb{position:absolute;top:-6px;left:50%;width:8px;height:10px;margin-left:-4px;',
      '  background:#FF6B6B;border-radius:4px;z-index:2;box-shadow:-6px 2px 0 #FF6B6B,6px 2px 0 #FF6B6B}',
      '.kw-beak{position:absolute;bottom:14px;left:50%;width:0;height:0;margin-left:-5px;z-index:2;',
      '  border-left:5px solid transparent;border-right:5px solid transparent;border-top:7px solid #FF9800}',
      '.kw-eye-bump{position:absolute;width:16px;height:16px;border-radius:50%;top:-4px;z-index:0;',
      '  background:linear-gradient(180deg,var(--c1),var(--c2))}',
      '.kw-eb-l{left:8px}',
      '.kw-eb-r{right:8px}',
      '.kw-shape-heart{border-radius:50% 50% 50% 50% / 40% 40% 60% 60%!important;',
      '  transform:rotate(-45deg);width:48px!important;height:48px!important;margin:6px}',
      '.kw-shape-heart .kw-face{transform:rotate(45deg)}',
      '.kw-petal{position:absolute;width:22px;height:22px;border-radius:50%;',
      '  background:linear-gradient(180deg,var(--c1),var(--c2));z-index:0}',
      '.kw-p1{top:-8px;left:17px}',
      '.kw-p2{bottom:-6px;left:17px}',
      '.kw-p3{left:-8px;top:17px}',
      '.kw-p4{right:-8px;top:17px}',
      '.kw-p5{top:4px;left:4px;width:20px;height:20px;opacity:.9}',
      '.kw-shape-flower{z-index:1}',
      '.kw-shape-leaf{border-radius:2% 90% 2% 90%!important;transform:rotate(-35deg);',
      '  width:48px!important;height:56px!important}',
      '.kw-stem{position:absolute;bottom:-8px;left:50%;width:3px;height:12px;margin-left:-1px;',
      '  background:#6B8E23;border-radius:2px;transform:rotate(35deg)}',
      '.kw-vein{position:absolute;inset:20% 48% 20% 48%;background:rgba(255,255,255,.35);border-radius:2px}',
      '.kw-shape-star{',
      '  width:52px!important;height:52px!important;border-radius:8px!important;',
      '  clip-path:polygon(50% 0%,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%);',
      '  background:linear-gradient(180deg,var(--c1),var(--c2))!important}',
      '.kw-shape-star .kw-face{display:none}',
      '.kw-wing{position:absolute;width:28px;height:34px;border-radius:50% 50% 40% 40%;',
      '  background:linear-gradient(180deg,var(--c1),var(--c2));top:4px;z-index:0;',
      '  box-shadow:inset 0 0 0 2px rgba(255,255,255,.25)}',
      '.kw-wing-l{left:-14px;transform:rotate(-20deg)}',
      '.kw-wing-r{right:-14px;transform:rotate(20deg)}',
      '.kw-shape-butterfly{width:36px!important;height:42px!important;z-index:1}',
      '.kw-shape-cloud{border-radius:40px!important;width:60px!important;height:36px!important;margin-top:10px}',
      '.kw-puff{position:absolute;border-radius:50%;background:inherit}',
      '.kw-pf1{width:28px;height:28px;top:-12px;left:8px}',
      '.kw-pf2{width:22px;height:22px;top:-8px;right:10px}',
      '.kw-face{position:absolute;inset:0;z-index:1}',
      '.kw-eye{position:absolute;width:8px;height:9px;background:#2b2b2b;border-radius:50%;top:22px}',
      '.kw-eye-l{left:15px}',
      '.kw-eye-r{right:15px}',
      '.kw-eye::after{content:"";position:absolute;width:3px;height:3px;background:#fff;border-radius:50%;top:1px;left:1px}',
      '.kw-blush{position:absolute;width:10px;height:6px;background:#ff8fab;opacity:.45;border-radius:50%;top:32px}',
      '.kw-blush-l{left:6px}',
      '.kw-blush-r{right:6px}',
      '.kw-smile{position:absolute;left:50%;top:36px;width:14px;height:8px;margin-left:-7px;',
      '  border:2px solid #2b2b2b;border-top:0;border-radius:0 0 14px 14px;background:transparent}',
      '.fun-hero .mascot .kw-blob, .hero .mascot .kw-blob, .sh-mascot .kw-blob, #shMascotBtn .kw-blob{width:68px;height:68px}',
      '.fun-hero .mascot .kw-eye, .hero .mascot .kw-eye, .sh-mascot .kw-eye, #shMascotBtn .kw-eye{width:10px;height:11px;top:26px}',
      '.fun-hero .mascot .kw-eye-l, .sh-mascot .kw-eye-l, #shMascotBtn .kw-eye-l{left:18px}',
      '.fun-hero .mascot .kw-eye-r, .sh-mascot .kw-eye-r, #shMascotBtn .kw-eye-r{right:18px}',
      '.fun-hero .mascot, .hero .mascot, .sh-mascot, #shMascotBtn{',
      '  font-size:0!important;background:transparent!important;border:0!important;',
      '  filter:none!important;transform:none!important;text-shadow:none!important;',
      '  animation:kw-float 2.8s ease-in-out infinite;display:inline-flex!important;',
      '  align-items:center;justify-content:center;min-width:68px;min-height:68px}',
      '@keyframes kw-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}',
      '.sh-mascot-grid-v59,.sh-mascot-grid{display:grid!important;grid-template-columns:repeat(3,1fr)!important;gap:12px!important}',
      '.sh-mascot-grid-v59 button,.sh-mascot-grid button,.sh-pick-mascot{',
      '  font-size:12px!important;padding:12px 6px 10px!important;border-radius:22px!important;',
      '  border:2px solid #EDE4FF!important;background:linear-gradient(180deg,#fff,#F8F5FF)!important;',
      '  box-shadow:0 8px 18px rgba(155,109,255,.12)!important;min-height:110px;',
      '  display:flex!important;flex-direction:column;align-items:center;justify-content:center;gap:6px}',
      '.sh-mascot-grid-v59 button .kw-blob,.sh-pick-mascot .kw-blob{width:52px;height:52px}',
      '.sh-mascot-grid-v59 button.on,.sh-pick-mascot.on{',
      '  border-color:#C4B5FD!important;background:linear-gradient(180deg,#F3E8FF,#FCE7F3)!important;',
      '  box-shadow:0 10px 22px rgba(167,139,250,.28)!important;transform:scale(1.04)}',
      '.kw-name{font-size:11px;font-weight:800;color:#6B3FBF;margin-top:2px;line-height:1.2;text-align:center}',
      '#mainTabs .tab-icon .kw-blob,.fun-tabs .tab-icon .kw-blob{width:22px;height:22px}',
      '#mainTabs .tab-icon .kw-eye,.fun-tabs .tab-icon .kw-eye{width:4px;height:4px;top:9px}',
      '#mainTabs .tab-icon .fun-tabs .tab-icon{display:flex;align-items:center;justify-content:center}'
    ].join('');
    document.head.appendChild(st);
  }catch(e){}

  window.__sarinaKawaii={catalog:CATALOG,getId:getId,setId:setId,html:htmlFor,normalize:normalizeId,pickerHtml:pickerHtml};

  function paintAll(){
    var id=getId();
    var html=htmlFor(id);
    try{
      document.querySelectorAll('#shMascotBtn, .sh-mascot, .fun-hero .mascot, .hero .mascot, .mascot').forEach(function(el){
        if(el.closest && el.closest('.sh-pick-mascot')) return;
        el.innerHTML=html;
      });
      document.querySelectorAll('[data-special="mascot"] .tab-icon').forEach(function(el){
        el.innerHTML=htmlFor(id);
      });
    }catch(e){}
  }

  function fillPanel(panel){
    if(!panel) return;
    panel.innerHTML=pickerHtml();
    panel.dataset.kw60='1';
  }

  function fillAnyMascotUI(){
    try{
      var panel=document.getElementById('shMascotPanel');
      if(panel) fillPanel(panel);
      var body=document.getElementById('shNavBody');
      if(body){
        var p=body.querySelector('#shMascotPanel');
        if(p) fillPanel(p);
        var grid=body.querySelector('.sh-mascot-grid-v59, .sh-mascot-grid');
        if(grid && !grid.querySelector('.kw-blob')){
          body.innerHTML=pickerHtml();
        }
      }
      document.querySelectorAll('.sh-mascot-grid-v59, .sh-mascot-grid').forEach(function(g){
        if(!g.querySelector('.kw-blob')){
          g.outerHTML=pickerHtml();
        }
      });
    }catch(e){}
  }

  try{
    document.addEventListener('click', function(e){
      var t=e.target;
      if(!t) return;
      var sp=t.closest && t.closest('[data-special="mascot"],#shMascotOpen,#shMascotBtn');
      if(sp){
        setTimeout(fillAnyMascotUI, 30);
        setTimeout(fillAnyMascotUI, 120);
        setTimeout(fillAnyMascotUI, 300);
      }
      var pick=t.closest && t.closest('.sh-pick-mascot,[data-mascot]');
      if(pick){
        var mid=pick.getAttribute('data-mascot');
        if(mid){
          setId(mid);
          paintAll();
          var m=BY_ID[normalizeId(mid)];
          try{ if(typeof showToast==='function') showToast('\u0645\u0627\u0633\u06a9\u0648\u062a: '+(m&&m.name||mid)); }catch(err){}
          document.querySelectorAll('.sh-pick-mascot').forEach(function(b){
            b.classList.toggle('on', normalizeId(b.getAttribute('data-mascot'))===normalizeId(mid));
          });
        }
      }
    }, true);
  }catch(e){}

  setInterval(function(){
    try{
      var modal=document.getElementById('shNavModal');
      if(modal && modal.style.display!=='none'){
        fillAnyMascotUI();
      }
      var panel=document.getElementById('shMascotPanel');
      if(panel && panel.offsetParent!==null && !panel.querySelector('.kw-blob')){
        fillPanel(panel);
      }
    }catch(e){}
  }, 350);

  function hookRender(){
    if(typeof render!=='function') return false;
    if(render.__kw60c) return true;
    var _r=render;
    render=function(){
      var out=_r.apply(this,arguments);
      setTimeout(paintAll, 30);
      setTimeout(paintAll, 150);
      return out;
    };
    render.__kw60c=true;
    return true;
  }
  var n=0;(function w(){n++;hookRender();if(n<50)setTimeout(w,100);})();
  setTimeout(function(){ try{setId(getId());}catch(e){} paintAll(); }, 400);
  setTimeout(paintAll, 1200);

  console.log('mascot-kawaii-v60c active ('+CATALOG.length+' mascots)');
})();
