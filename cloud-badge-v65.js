/* cloud-badge-v65: always-visible real cloud status for parent + Sarina */
(function(){
  var CFG_KEY='daftar-cloud-api';
  var DEFAULT_CLOUD='https://sarina-kv.mehdiakbari326.workers.dev';
  var lastOk=0, fail=0, online=false, timer=null;

  function base(){
    try{
      var s=localStorage.getItem(CFG_KEY);
      if(s && String(s).indexOf('https://')===0) return String(s).replace(/\/+$/,'');
    }catch(e){}
    if(typeof window.CLOUD_API==='string' && window.CLOUD_API.indexOf('https://')===0)
      return window.CLOUD_API.replace(/\/+$/,'');
    return DEFAULT_CLOUD;
  }

  function ensureCss(){
    if(document.getElementById('cloud-badge-v65-css')) return;
    var st=document.createElement('style');
    st.id='cloud-badge-v65-css';
    st.textContent=[
      '#cloudBadge,.cloud-badge{',
      '  display:inline-flex!important;align-items:center;gap:6px;',
      '  padding:4px 10px;border-radius:999px;font-size:11px;font-weight:800;',
      '  background:rgba(255,255,255,.22);color:#fff;border:1px solid rgba(255,255,255,.35);',
      '  box-shadow:0 4px 12px rgba(0,0,0,.12);line-height:1.2;vertical-align:middle;',
      '  backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);',
      '}',
      '#cloudBadge .cb-dot,.cloud-badge .cb-dot{',
      '  width:10px;height:10px;border-radius:50%;flex-shrink:0;',
      '  background:#ff6b6b;box-shadow:0 0 0 2px rgba(255,255,255,.5);',
      '}',
      '#cloudBadge.on .cb-dot,.cloud-badge.on .cb-dot{',
      '  background:#3ddc97;box-shadow:0 0 10px rgba(61,220,151,.9),0 0 0 2px rgba(255,255,255,.55);',
      '  animation:cbPulse 2s ease-in-out infinite;',
      '}',
      '#cloudBadge.off .cb-dot,.cloud-badge.off .cb-dot{background:#ff6b6b}',
      '@keyframes cbPulse{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(1.15);opacity:.85}}',
      '#cloudBadgeFixed{',
      '  position:fixed;top:10px;left:10px;z-index:99990;',
      '  display:inline-flex!important;align-items:center;gap:6px;',
      '  padding:6px 12px;border-radius:999px;font-size:11px;font-weight:800;',
      '  background:rgba(45,27,78,.72);color:#fff;border:1px solid rgba(255,255,255,.25);',
      '  box-shadow:0 6px 16px rgba(0,0,0,.2);',
      '}',
      '#cloudBadgeFixed .cb-dot{width:10px;height:10px;border-radius:50%;background:#ff6b6b}',
      '#cloudBadgeFixed.on .cb-dot{background:#3ddc97;box-shadow:0 0 10px rgba(61,220,151,.9)}',
      '.sh-hero .cloud-badge,.fun-hero .cloud-badge,.hero .cloud-badge{margin-right:6px}',
      '.sh-hello .cloud-badge{margin-right:8px}',
      '.sync-dot,#syncDot{',
      '  display:inline-block!important;width:12px!important;height:12px!important;',
      '  border-radius:50%!important;margin:0 6px;vertical-align:middle;',
      '  background:#ff6b6b;',
      '}',
      '.sync-dot.on,#syncDot.on{background:#3ddc97!important;',
      '  box-shadow:0 0 12px rgba(61,220,151,.85),0 0 0 3px rgba(255,255,255,.5)!important}'
    ].join('');
    document.head.appendChild(st);
  }

  function label(){
    return online ? '\u0645\u062a\u0635\u0644 \u0628\u0647 \u0627\u0628\u0631' : '\u0642\u0637\u0639 \u0627\u0632 \u0627\u0628\u0631';
  }

  function paint(){
    ensureCss();
    var nodes=document.querySelectorAll('#cloudBadge,.cloud-badge,#cloudBadgeFixed,.sync-dot,#syncDot');
    nodes.forEach(function(el){
      if(!el) return;
      el.classList.toggle('on', online);
      el.classList.toggle('off', !online);
      if(el.classList.contains('sync-dot') || el.id==='syncDot'){
        try{ el.style.background = online ? '#3ddc97' : '#ff6b6b'; }catch(e){}
      } else {
        var lab=el.querySelector('.cb-lab');
        if(lab) lab.textContent=label();
      }
 genericity
    });
    try{
      if(typeof syncStatus!=='undefined') syncStatus = online ? 'online' : 'offline';
    }catch(e){}
  }

  function setOnline(on){
    online=!!on;
    if(on){ lastOk=Date.now(); fail=0; }
    paint();
  }

  function ensureBadgeInDom(){
    ensureCss();
    var fixed=document.getElementById('cloudBadgeFixed');
    if(!fixed){
      fixed=document.createElement('div');
      fixed.id='cloudBadgeFixed';
      fixed.className='cloud-badge';
      fixed.innerHTML='< freestyle span class="cb-dot"></span><span class="cb-lab">'+label()+'</span>';
      fixed.title='\u0648\u0636\u0639\u06cc\u062a \u0627\u062a\u0635\u0627\u0644 \u0628\u0647 \u0641\u0636\u0627\u06cc \u0627\u0628\u0631\u06cc';
      fixed.addEventListener('click', function(){ ping(true); });
      document.body.appendChild(fixed);
    }

    try{
      var hello=document.querySelector('.sh-hello, .fun-hero h1, .hero h1, header.hero h1');
      if(hello && !hello.querySelector('.cloud-badge,#cloudBadge')){
        var b=document.createElement('span');
        b.id='cloudBadge';
        b.className='cloud-badge';
        b.innerHTML='<span class="cb-dot"></span><span class="cb-lab">'+label()+'</span>';
        hello.appendChild(b);
      }
    }catch(e){}

    try{
      var h1=document.querySelector('.fun-hero h1, .hero h1');
      if(h1 && !document.getElementById('syncDot')){
        var d=document.createElement('span');
        d.id='syncDot';
        d.className='sync-dot';
        h1.appendChild(d);
      }
    }catch(e){}

    paint();
  }

  function ping(force){
    var b=base();
    if(!b){ setOnline(false); return Promise.resolve(false); }
    var url=b+'/health?t='+Date.now();
    return fetch(url,{method:'GET',headers:{'Accept':'application/json'},cache:'no-store'})
      .then(function(r){
        if(!r.ok) throw new Error('status');
        return r.json();
      })
      .then(function(j){
        if(j && (j.ok===true || j.service)){
          setOnline(true);
          return true;
        }
        throw new Error('bad');
      })
      .catch(function(){
        fail++;
        if(force || fail>=2 || (Date.now()-lastOk>20000)) setOnline(false);
        return false;
      });
  }

  function wrapSync(){
    try{
      var api=window.__sarinaSync;
      if(!api || api._badge65) return;
      ['pull','push','sync','pullSilent'].forEach(function(name){
        var fn=api[name];
        if(typeof fn!=='function') return;
        api[name]=function(){
          var args=arguments;
          return Promise.resolve(fn.apply(api,args)).then(function(ok){
            if(ok!==false) setOnline(true);
            else ping(false);
            return ok;
          }).catch(function(e){
            ping(false);
            throw e;
          });
        };
      });
      api._badge65=true;
    }catch(e){}
  }

  function hookRender(){
    if(typeof render!=='function' || render.__cloudBadge65) return !!render.__cloudBadge65;
    var _r=render;
    render=function(){
      var out=_r.apply(this,arguments);
      setTimeout(ensureBadgeInDom, 30);
      setTimeout(ensureBadgeInDom, 150);
      setTimeout(paint, 200);
      return out;
    };
    render.__cloudBadge65=true;
    return true;
  }

  function boot(){
    ensureCss();
    ensureBadgeInDom();
    wrapSync();
    hookRender();
    ping(true);
    if(timer) clearInterval(timer);
    timer=setInterval(function(){ ping(false); }, 12000);
  }

  try{
    window.addEventListener('online', function(){ setTimeout(function(){ ping(true); }, 400); });
    window.addEventListener('offline', function(){ setOnline(false); });
  }catch(e){}

  var n=0;
  (function wait(){
    n++;
    boot();
    if(n<40) setTimeout(wait, 200);
  })();

  setTimeout(boot, 500);
  setTimeout(boot, 1500);

  window.__cloudBadge={ ping:ping, isOnline:function(){ return online; }, refresh:ensureBadgeInDom };

  console.log('cloud-badge-v65 active');
})();
