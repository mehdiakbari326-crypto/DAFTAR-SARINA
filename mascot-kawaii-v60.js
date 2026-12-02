/* mascot-kawaii-v60b: reliable soft mascots for Android WebView (no SVG filters) */
(function(){
  var LS='sarina-mascot-v1';

  function blobHtml(m){
    return (
      '<span class="kw-blob" style="--c1:'+m.c1+';--c2:'+m.c2+'">'+
        '<span class="kw-ear kw-ear-l"></span><span class="kw-ear kw-ear-r"></span>'+
        (m.tuft?'<span class="kw-tuft"></span>':'')+
        '<span class="kw-face">'+
          '<span class="kw-eye kw-eye-l"></span><span class="kw-eye kw-eye-r"></span>'+
          '<span class="kw-blush kw-blush-l"></span><span class="kw-blush kw-blush-r"></span>'+
          '<span class="kw-smile"></span>'+
        '</span>'+
      '</span>'
    );
  }

  var CATALOG=[
    {id:'pink',   name:'صورتی',  c1:'#FFB3D1', c2:'#FF7EB3', tuft:1},
    {id:'sky',    name:'آبی',    c1:'#A8E0FF', c2:'#6BC6F5', tuft:0},
    {id:'lilac',  name:'یاسی',   c1:'#D7C6FF', c2:'#B39DFF', tuft:1},
    {id:'peach',  name:'هلویی',  c1:'#FFD0A8', c2:'#FFB07A', tuft:1},
    {id:'mint',   name:'نعنایی', c1:'#B8F0D8', c2:'#6ED9B0', tuft:0},
    {id:'lemon',  name:'لیمویی', c1:'#FFE9A0', c2:'#FFD24D', tuft:1},
    {id:'rose',   name:'رز',     c1:'#FFC1C8', c2:'#FF8A98', tuft:1},
    {id:'grape',  name:'انگوری', c1:'#C9B6FF', c2:'#9B7BFF', tuft:0},
    {id:'aqua',   name:'دریایی', c1:'#B5F0FF', c2:'#5ED4F0', tuft:1},
    {id:'coral',  name:'مرجانی', c1:'#FFC4B0', c2:'#FF8F70', tuft:0},
    {id:'lavender',name:'اسطوخودوس', c1:'#E0D4FF', c2:'#B8A0F0', tuft:1},
    {id:'cream',  name:'کرمی',   c1:'#FFF0D6', c2:'#FFD9A0', tuft:1}
  ];
  var BY_ID={};
  CATALOG.forEach(function(m){ BY_ID[m.id]=m; });

  function normalizeId(v){
    if(!v) return 'pink';
    if(BY_ID[v]) return v;
    var map={'\ud83e\udd84':'lilac','\ud83d\udc31':'peach','\ud83d\udc30':'cream','\ud83d\udc3b':'coral','\ud83e\udd8a':'coral','\ud83d\udc3c':'sky','\ud83d\udc2f':'lemon','\ud83e\udd8b':'lavender','\ud83d\udc36':'peach','\ud83d\udc38':'mint','\ud83d\udc96':'rose','\ud83c\udf38':'rose'};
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
      '.kw-tuft{position:absolute;top:-8px;left:50%;width:4px;height:12px;margin-left:-2px;',
      '  background:var(--c2);border-radius:4px;box-shadow:4px 2px 0 var(--c2),-4px 2px 0 var(--c2)}',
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
      '.kw-name{font-size:11px;font-weight:800;color:#6B3FBF;margin-top:2px;line-height:1.2}',
      '#mainTabs .tab-icon .kw-blob,.fun-tabs .tab-icon .kw-blob{width:22px;height:22px}',
      '#mainTabs .tab-icon .kw-eye,.fun-tabs .tab-icon .kw-eye{width:4px;height:4px;top:9px}',
      '#mainTabs .tab-icon .kw-eye-l,.fun-tabs .tab-icon .kw-eye-l{left:5px}',
      '#mainTabs .tab-icon .kw-eye-r,.fun-tabs .tab-icon .kw-eye-r{right:5px}',
      '#mainTabs .tab-icon .kw-smile,.fun-tabs .tab-icon .kw-smile{top:13px;width:8px;height:4px;margin-left:-4px;border-width:1.5px}',
      '#mainTabs .tab-icon .kw-ear,.fun-tabs .tab-icon .kw-ear{width:7px;height:9px;top:-2px}',
      '#mainTabs .tab-icon .kw-blush,.fun-tabs .tab-icon .kw-blush{display:none}',
      '#mainTabs .tab-icon,.fun-tabs .tab-icon{display:flex;align-items:center;justify-content:center}'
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
          try{ if(typeof showToast==='function') showToast('ماسکوت: '+(m&&m.name||mid)); }catch(err){}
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
    if(render.__kw60b) return true;
    var _r=render;
    render=function(){
      var out=_r.apply(this,arguments);
      setTimeout(paintAll, 30);
      setTimeout(paintAll, 150);
      return out;
    };
    render.__kw60b=true;
    return true;
  }
  var n=0;(function w(){n++;hookRender();if(n<50)setTimeout(w,100);})();
  setTimeout(function(){ try{setId(getId());}catch(e){} paintAll(); }, 400);
  setTimeout(paintAll, 1200);

  console.log('mascot-kawaii-v60b active (css blobs)');
})();
