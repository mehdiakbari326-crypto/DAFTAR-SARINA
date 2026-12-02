/* mascot-kawaii-v60: professional soft 3D kawaii mascots (blob friends style) */
(function(){
  var LS='sarina-mascot-v1';

  function blobSvg(opts){
    var id=opts.id;
    var c1=opts.c1, c2=opts.c2, ear=opts.ear||c1;
    var tuft=opts.tuft||null;
    var shape=opts.shape||'round';
    var body = shape==='tall'
      ? 'M50 18 C72 18 86 36 86 58 C86 82 70 92 50 92 C30 92 14 82 14 58 C14 36 28 18 50 18 Z'
      : shape==='wide'
      ? 'M50 22 C78 22 90 40 90 60 C90 82 72 92 50 92 C28 92 10 82 10 60 C10 40 22 22 50 22 Z'
      : 'M50 16 C74 16 88 34 88 56 C88 80 70 92 50 92 C30 92 12 80 12 56 C12 34 26 16 50 16 Z';
    var ears = opts.ears!==false
      ? '<ellipse cx="28" cy="28" rx="12" ry="16" fill="url(#'+id+'e)" transform="rotate(-18 28 28)"/>'+
        '<ellipse cx="72" cy="28" rx="12" ry="16" fill="url(#'+id+'e)" transform="rotate(18 72 28)"/>'+
        '<ellipse cx="28" cy="30" rx="6" ry="9" fill="'+opts.inner+'" opacity=".55" transform="rotate(-18 28 30)"/>'+
        '<ellipse cx="72" cy="30" rx="6" ry="9" fill="'+opts.inner+'" opacity=".55" transform="rotate(18 72 30)"/>'
      : '';
    var tuftSvg = tuft
      ? '<path d="M44 20 C46 8 54 8 56 20" fill="none" stroke="'+tuft+'" stroke-width="5" stroke-linecap="round"/>'+
        '<path d="M50 18 C52 10 58 12 56 20" fill="none" stroke="'+tuft+'" stroke-width="4" stroke-linecap="round" opacity=".85"/>'
      : '';
    return (
      '<svg class="kw-svg" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">'+
      '<defs>'+
        '<linearGradient id="'+id+'g" x1="0" y1="0" x2="0" y2="1">'+
          '<stop offset="0%" stop-color="'+c1+'"/>'+
          '<stop offset="100%" stop-color="'+c2+'"/>'+
        '</linearGradient>'+
        '<linearGradient id="'+id+'e" x1="0" y1="0" x2="0" y2="1">'+
          '<stop offset="0%" stop-color="'+ear+'"/>'+
          '<stop offset="100%" stop-color="'+c2+'"/>'+
        '</linearGradient>'+
        '<radialGradient id="'+id+'h" cx="35%" cy="30%" r="50%">'+
          '<stop offset="0%" stop-color="#fff" stop-opacity=".65"/>'+
          '<stop offset="100%" stop-color="#fff" stop-opacity="0"/>'+
        '</radialGradient>'+
        '<filter id="'+id+'s" x="-20%" y="-10%" width="140%" height="140%">'+
          '<feDropShadow dx="0" dy="4" stdDeviation="3" flood-color="'+c2+'" flood-opacity=".35"/>'+
        '</filter>'+
      '</defs>'+
      '<ellipse cx="50" cy="93" rx="28" ry="5" fill="'+c2+'" opacity=".18"/>'+
      '<g filter="url(#'+id+'s)">'+
        ears+
        '<path d="'+body+'" fill="url(#'+id+'g)"/>'+
        '<path d="'+body+'" fill="url(#'+id+'h)"/>'+
        tuftSvg+
        '<circle cx="38" cy="52" r="5.2" fill="#2b2b2b"/>'+
        '<circle cx="62" cy="52" r="5.2" fill="#2b2b2b"/>'+
        '<circle cx="36.5" cy="50.5" r="1.8" fill="#fff"/>'+
        '<circle cx="60.5" cy="50.5" r="1.8" fill="#fff"/>'+
        '<ellipse cx="30" cy="62" rx="7" ry="4.5" fill="#ff8fab" opacity=".45"/>'+
        '<ellipse cx="70" cy="62" rx="7" ry="4.5" fill="#ff8fab" opacity=".45"/>'+
        '<path d="M42 66 Q50 74 58 66" fill="none" stroke="#2b2b2b" stroke-width="2.4" stroke-linecap="round"/>'+
        '<circle cx="50" cy="58" r="1.6" fill="#ff6b8a" opacity=".7"/>'+
      '</g>'+
      '</svg>'
    );
  }

  var CATALOG=[
    {id:'pink',   name:'صورتی',  c1:'#FFB3D1', c2:'#FF7EB3', ear:'#FF9EC8', inner:'#FFD0E4', tuft:'#FF5FA2', shape:'round'},
    {id:'sky',    name:'آبی',    c1:'#A8E0FF', c2:'#6BC6F5', ear:'#8FD4FF', inner:'#D6F1FF', tuft:null, shape:'tall'},
    {id:'lilac',  name:'یاسی',   c1:'#D7C6FF', c2:'#B39DFF', ear:'#C7B3FF', inner:'#EDE6FF', tuft:'#9B7BFF', shape:'round'},
    {id:'peach',  name:'هلویی',  c1:'#FFD0A8', c2:'#FFB07A', ear:'#FFC48F', inner:'#FFE4C8', tuft:'#FF9A5C', shape:'wide'},
    {id:'mint',   name:'نعنایی', c1:'#B8F0D8', c2:'#6ED9B0', ear:'#97E8C6', inner:'#DDF8EC', tuft:null, shape:'round'},
    {id:'lemon',  name:'لیمویی', c1:'#FFE9A0', c2:'#FFD24D', ear:'#FFE06B', inner:'#FFF4C8', tuft:'#F5C400', shape:'tall'},
    {id:'rose',   name:'رز',     c1:'#FFC1C8', c2:'#FF8A98', ear:'#FFA8B2', inner:'#FFE0E4', tuft:'#FF6B7A', shape:'round'},
    {id:'grape',  name:'انگوری', c1:'#C9B6FF', c2:'#9B7BFF', ear:'#B49AFF', inner:'#E8DEFF', tuft:null, shape:'wide'},
    {id:'aqua',   name:'دریایی', c1:'#B5F0FF', c2:'#5ED4F0', ear:'#8FE6FA', inner:'#D9F8FF', tuft:'#2EC4E8', shape:'round'},
    {id:'coral',  name:'مرجانی', c1:'#FFC4B0', c2:'#FF8F70', ear:'#FFB094', inner:'#FFE2D8', tuft:null, shape:'tall'},
    {id:'lavender',name:'اسطوخودوس', c1:'#E0D4FF', c2:'#B8A0F0', ear:'#CDBDF5', inner:'#F0EBFF', tuft:'#9B82E0', shape:'round'},
    {id:'cream',  name:'کرمی',   c1:'#FFF0D6', c2:'#FFD9A0', ear:'#FFE6B8', inner:'#FFF8EA', tuft:'#E8B86D', shape:'wide'}
  ];

  CATALOG.forEach(function(m){
    m.svg=blobSvg({id:'kw'+m.id, c1:m.c1, c2:m.c2, ear:m.ear, inner:m.inner, tuft:m.tuft, shape:m.shape, ears:true});
  });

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
    return '<span class="kw-wrap" data-mascot-id="'+m.id+'" title="'+m.name+'">'+m.svg+'</span>';
  }

  try{
    var st=document.createElement('style');
    st.id='mascot-kawaii-v60-css';
    st.textContent=[
      '.kw-wrap{display:inline-flex;align-items:center;justify-content:center;line-height:0}',
      '.kw-svg{width:64px;height:64px;display:block;overflow:visible}',
      '.fun-hero .mascot .kw-svg, .hero .mascot .kw-svg, .sh-mascot .kw-svg, #shMascotBtn .kw-svg{width:72px;height:72px}',
      '.fun-hero .mascot, .hero .mascot, .sh-mascot, #shMascotBtn{',
      '  font-size:0!important; background:transparent!important; border:0!important;',
      '  filter:none!important; animation:kw-float 2.8s ease-in-out infinite;',
      '  transform:none!important; text-shadow:none!important;',
      '}',
      '@keyframes kw-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}',
      '.sh-mascot-grid-v59, .sh-mascot-grid{display:grid!important;grid-template-columns:repeat(3,1fr)!important;gap:12px!important}',
      '.sh-mascot-grid-v59 button, .sh-mascot-grid button, .sh-pick-mascot{',
      '  font-size:0!important; padding:10px 6px 8px!important; border-radius:22px!important;',
      '  border:2px solid #EDE4FF!important; background:linear-gradient(180deg,#fff,#F8F5FF)!important;',
      '  box-shadow:0 8px 18px rgba(155,109,255,.12)!important; min-height:96px;',
      '  display:flex!important; flex-direction:column; align-items:center; justify-content:center; gap:4px;',
      '}',
      '.sh-mascot-grid-v59 button .kw-svg, .sh-pick-mascot .kw-svg{width:56px;height:56px}',
      '.sh-mascot-grid-v59 button.on, .sh-pick-mascot.on{',
      '  border-color:#C4B5FD!important; background:linear-gradient(180deg,#F3E8FF,#FCE7F3)!important;',
      '  box-shadow:0 10px 22px rgba(167,139,250,.28)!important; transform:scale(1.04);',
      '}',
      '.kw-name{font-size:11px;font-weight:800;color:#6B3FBF;margin-top:2px}',
      '#mainTabs .tab-icon .kw-svg, .fun-tabs .tab-icon .kw-svg{width:22px;height:22px}',
      '#mainTabs .tab-icon, .fun-tabs .tab-icon{display:flex;align-items:center;justify-content:center}'
    ].join('');
    document.head.appendChild(st);
  }catch(e){}

  window.__sarinaKawaii = {
    catalog: CATALOG,
    getId: getId,
    setId: setId,
    html: htmlFor,
    normalize: normalizeId,
    pickerHtml: function(){
      var cur=getId();
      var h='<div class="sh-mascot-grid-v59">';
      CATALOG.forEach(function(m){
        h+='<button type="button" class="sh-pick-mascot '+(m.id===cur?'on':'')+'" data-mascot="'+m.id+'">';
        h+=m.svg+'<span class="kw-name">'+m.name+'</span></button>';
      });
      h+='</div>';
      return h;
    }
  };

  function paintAll(){
    var id=getId();
    var html=htmlFor(id);
    try{
      document.querySelectorAll('#shMascotBtn, .sh-mascot, .fun-hero .mascot, .hero .mascot').forEach(function(el){
        el.innerHTML=html;
      });
      document.querySelectorAll('[data-special="mascot"] .tab-icon').forEach(function(el){
        el.innerHTML=htmlFor(id);
      });
    }catch(e){}
  }

  try{
    document.addEventListener('click', function(e){
      var t=e.target;
      if(!t) return;
      var pick=t.closest ? t.closest('.sh-pick-mascot,[data-mascot]') : null;
      if(pick){
        var mid=pick.getAttribute('data-mascot');
        if(mid){
          setId(mid);
          paintAll();
          try{ if(typeof showToast==='function') showToast('ماسکوت: '+(BY_ID[normalizeId(mid)]||{}).name||mid); }catch(err){}
          document.querySelectorAll('.sh-pick-mascot').forEach(function(b){
            b.classList.toggle('on', b.getAttribute('data-mascot')===normalizeId(mid));
          });
        }
      }
    }, true);
  }catch(e){}

  setInterval(function(){
    try{
      var panel=document.getElementById('shMascotPanel');
      if(panel && panel.offsetParent!==null && !panel.dataset.kw60){
        panel.innerHTML=window.__sarinaKawaii.pickerHtml();
        panel.dataset.kw60='1';
      }
      if(panel && panel.offsetParent===null) panel.dataset.kw60='';
    }catch(e){}
  }, 400);

  function hookRender(){
    if(typeof render!=='function') return false;
    if(render.__kw60) return true;
    var _r=render;
    render=function(){
      var out=_r.apply(this,arguments);
      setTimeout(paintAll, 30);
      setTimeout(paintAll, 150);
      return out;
    };
    render.__kw60=true;
    return true;
  }
  var n=0;(function w(){n++;hookRender();if(n<40)setTimeout(w,100);})();
  setTimeout(paintAll, 500);
  setTimeout(paintAll, 1500);
  try{ setId(getId()); }catch(e){}
  console.log('mascot-kawaii-v60 active');
})();
