/* Role-separated family authentication for the v9 Worker.
 * v7 remains unauthenticated during the migration window; tokens are never sent to it.
 * Android stores credentials through Android Keystore-backed SecureStoragePlugin.
 * If the plugin is unavailable, falls back to localStorage so cloud stays usable.
 */
(function(){
  'use strict';
  if(window.__sarinaCloudAuthV5) return;
  window.__sarinaCloudAuthV5=true;

  var KEYS={parent:'daftar-family-parent-token-v1',child:'daftar-family-child-token-v1'};
  var LEGACY_HOST='sarina-kv.mehdiakbari326.workers.dev';
  var originalFetch=window.fetch.bind(window);

  function nativeApp(){
    try{return !!(window.Capacitor && typeof window.Capacitor.isNativePlatform==='function' && window.Capacitor.isNativePlatform());}
    catch(e){return false;}
  }
  function currentRole(){
    try{
      if(typeof deviceRole!=='undefined' && (deviceRole==='child'||deviceRole==='parent')) return deviceRole;
      var r=localStorage.getItem('daftar-device-role-v2')||'parent';
      return r==='child'?'child':'parent';
    }catch(e){return 'parent';}
  }
  function tokenKey(){return KEYS[currentRole()];}
  function securePlugin(){return window.SarinaSecureStorage||null;}

  function getToken(){
    var key=tokenKey();
    function fromLocal(){
      try{return Promise.resolve(localStorage.getItem(key)||'');}
      catch(e){return Promise.reject(new Error('خواندن توکن ممکن نشد.'));}
    }
    if(nativeApp()){
      var p=securePlugin();
      if(p && typeof p.get==='function'){
        return p.get({key:key}).then(function(r){return r&&r.value?String(r.value):'';}).catch(function(e){
          var message=String(e&&e.message||e||'');
          if(/does not exist|not found|missing/i.test(message)) return '';
          return fromLocal().then(function(v){return v;}, function(){ throw e; });
        });
      }
      return fromLocal();
    }
    return fromLocal();
  }
  function setToken(value){
    var key=tokenKey();
    function toLocal(){
      try{localStorage.setItem(key,value);return Promise.resolve();}
      catch(e){return Promise.reject(new Error('ذخیره توکن ممکن نشد.'));}
    }
    if(nativeApp()){
      var p=securePlugin();
      if(p && typeof p.set==='function'){
        return p.set({key:key,value:value}).then(function(){
          try{localStorage.setItem(key,value);}catch(e){}
        }).catch(function(e){ return toLocal(); });
      }
      return toLocal();
    }
    return toLocal();
  }
  function removeToken(){
    var key=tokenKey();
    function fromLocal(){
      try{localStorage.removeItem(key);return Promise.resolve();}
      catch(e){return Promise.reject(new Error('پاک‌کردن توکن ممکن نشد.'));}
    }
    if(nativeApp()){
      var p=securePlugin();
      if(p && typeof p.remove==='function'){
        return p.remove({key:key}).then(function(){
          try{localStorage.removeItem(key);}catch(e){}
        }).catch(function(e){ return fromLocal(); });
      }
      return fromLocal();
    }
    return fromLocal();
  }

  function isLegacy(url){try{return String(url||'').indexOf(LEGACY_HOST)>=0;}catch(e){return false;}}
  function familyUrl(url){
    try{
      var u=String(url||'');
      if(u.indexOf('/family/sarina')>=0) return true;
      if(u.indexOf('workers.dev')>=0 && u.indexOf('family')>=0) return true;
      return false;
    }catch(e){return false;}
  }
  function reportAuthFailure(error,input,init){
    var message=String(error&&error.message||error||'');
    var category=message.indexOf('ثبت نشده')>=0?'NO_TOKEN':
      (message.indexOf('ذخیره‌سازی امن')>=0||message.indexOf('secure')>=0||message.indexOf('plugin')>=0?'TOKEN_READ_ERROR':'TOKEN_READ_ERROR');
    var method='GET';
    try{method=String((init&&init.method)||(input&&input.method)||'GET').toUpperCase();}catch(e){}
    try{window.dispatchEvent(new CustomEvent('sarina-cloud-auth-diagnostic',{detail:{role:currentRole(),tokenPresent:category==='NO_TOKEN'?false:null,tokenLength:category==='NO_TOKEN'?0:null,authorizationAttached:false}}));}catch(e){}
    try{window.dispatchEvent(new CustomEvent('sarina-cloud-auth-error',{detail:{category:category,method:method}}));}catch(e){}
  }
  function fetchWithToken(input,init,url){
    return getToken().then(function(token){
      if(!token){
        var missing=new Error('توکن اختصاصی این دستگاه ثبت نشده است؛ از بخش تنظیمات آن را وارد کنید.');
        reportAuthFailure(missing,input,init);
        throw missing;
      }
      var sourceHeaders=(init&&init.headers)||(input instanceof Request?input.headers:undefined);
      var headers=new Headers(sourceHeaders);
      headers.set('Authorization','Bearer '+token);
      try{window.dispatchEvent(new CustomEvent('sarina-cloud-auth-diagnostic',{detail:{role:currentRole(),tokenPresent:true,tokenLength:token.length,authorizationAttached:headers.has('Authorization')}}));}catch(e){}
      var next=Object.assign({},init||{},{headers:headers});
      return originalFetch(input,next);
    },function(error){
      reportAuthFailure(error,input,init);
      throw error;
    });
  }

  window.fetch=function(input,init){
    var url='';
    try{url=typeof input==='string'?input:(input&&input.url)||'';}catch(e){}
    if(familyUrl(url) && !isLegacy(url)) return fetchWithToken(input,init,url);
    return originalFetch(input,init);
  };

  function toast(message){
    try{if(typeof showToast==='function')showToast(message);else alert(message);}
    catch(e){try{alert(message);}catch(_){}}
  }
  function statusText(){
    var p=securePlugin(); if(nativeApp()&&p) return 'ذخیره‌سازی رمزگذاری‌شده دستگاه'; if(nativeApp()) return 'ذخیره‌سازی محلی دستگاه (پشتیبان)'; return 'ذخیره‌سازی مرورگر (صرفاً برای آزمایش)';
  }
  function renderSection(){
    var role=currentRole();
    var title=role==='child'?'توکن اختصاصی تبلت سارینا':'توکن اختصاصی گوشی والدین';
    return '<section class="card" id="familyTokenCard" style="margin-top:12px">'
      +'<div class="card-h"><h2>🔐 اتصال امن خانواده</h2></div>'
      +'<p class="muted">برای این دستگاه توکن مستقل ثبت کنید. توکن والد و کودک جداگانه نگهداری می‌شوند.</p>'
      +'<p style="font-weight:700;margin:8px 0 2px">'+title+'</p>'
      +'<p class="muted" id="familyTokenStatus">در حال بررسی وضعیت ذخیره‌سازی…</p>'
      +'<button type="button" class="btn" data-act="sarina-set-family-token">تنظیم یا تغییر توکن</button> '
      +'<button type="button" class="btn" data-act="sarina-test-family-token">آزمون تطبیق با سرور</button> '
      +'<button type="button" class="btn" style="background:var(--neg)" data-act="sarina-clear-family-token">پاک‌کردن توکن</button>'
      +'</section>';
  }
  function refreshStatus(){
    var el=document.getElementById('familyTokenStatus');
    if(!el)return;
    getToken().then(function(token){
      if(!document.getElementById('familyTokenStatus'))return;
      el.textContent=(token?'توکن ثبت شده است. ':'هنوز توکنی ثبت نشده است. ')+statusText();
    }).catch(function(){
      if(document.getElementById('familyTokenStatus')) el.textContent='خواندن توکن با خطا مواجه شد. '+statusText();
    });
  }
  var oldSettings=typeof settingsView==='function'?settingsView:null;
  if(oldSettings){
    settingsView=function(){
      var html=oldSettings.apply(this,arguments);
      if(currentRole()==='child'||currentRole()==='parent'){
        setTimeout(refreshStatus,0);
        return html+renderSection();
      }
      return html;
    };
  }

  document.addEventListener('click',function(event){
    var el=event.target&&event.target.closest&&event.target.closest('[data-act]');
    if(!el)return;
    var action=el.getAttribute('data-act');
    if(action==='sarina-set-family-token'){
      event.preventDefault();event.stopPropagation();
      var current='';
      getToken().then(function(t){ current=t||''; var next=prompt('توکن این دستگاه را وارد کنید:', current||'');
        if(next===null)return;
        next=String(next).trim();
        if(!next){toast('توکن خالی نباشد');return;}
        setToken(next).then(function(){toast('توکن ذخیره شد');refreshStatus();}).catch(function(e){toast(String(e&&e.message||e));});
      }).catch(function(e){toast(String(e&&e.message||e));});
      return;
    }
    if(action==='sarina-clear-family-token'){
      event.preventDefault();event.stopPropagation();
      if(!confirm('توکن این دستگاه پاک شود؟'))return;
      removeToken().then(function(){toast('توکن پاک شد');refreshStatus();}).catch(function(e){toast(String(e&&e.message||e));});
      return;
    }
    if(action==='sarina-test-family-token'){
      event.preventDefault();event.stopPropagation();
      var base='';
      try{
        if(typeof getCloudBase==='function') base=getCloudBase();
        else base=localStorage.getItem('daftar-cloud-api')||'';
      }catch(e){}
      if(!base){toast('آدرس ابر تنظیم نشده');return;}
      var url=String(base).replace(/\/+$/,'')+'/family/sarina?t='+Date.now();
      fetch(url,{method:'GET',headers:{'Accept':'application/json'},cache:'no-store'})
        .then(function(r){toast(r.ok?('اتصال موفق — '+r.status):('خطا — '+r.status));})
        .catch(function(e){toast(String(e&&e.message||e));});
      return;
    }
  },true);

  window.__sarinaCloudAuth={getToken:getToken,role:currentRole,renderSection:renderSection,refreshStatus:refreshStatus};
  console.log('cloud-auth-v5 ready');
})();
