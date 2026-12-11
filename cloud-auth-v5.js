/* Role-separated family authentication for the v9 Worker.
 * v7 remains unauthenticated during the migration window; tokens are never sent to it.
 * Android stores credentials through Android Keystore-backed SecureStoragePlugin.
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
    if(nativeApp()){
      var p=securePlugin();
      if(!p || typeof p.get!=='function') return Promise.reject(new Error('افزونه ذخیره‌سازی امن در این نسخه فعال نیست.'));
      return p.get({key:key}).then(function(r){return r&&r.value?String(r.value):'';}).catch(function(e){
        var message=String(e&&e.message||e||'');
        if(/does not exist|not found|missing/i.test(message)) return '';
        throw e;
      });
    }
    try{return Promise.resolve(localStorage.getItem(key)||'');}
    catch(e){return Promise.reject(new Error('خواندن توکن ممکن نشد.'));}
  }
  function setToken(value){
    var key=tokenKey();
    if(nativeApp()){
      var p=securePlugin();
      if(!p || typeof p.set!=='function') return Promise.reject(new Error('افزونه ذخیره‌سازی امن در این نسخه فعال نیست.'));
      return p.set({key:key,value:value});
    }
    try{localStorage.setItem(key,value);return Promise.resolve();}
    catch(e){return Promise.reject(new Error('ذخیره توکن ممکن نشد.'));}
  }
  function removeToken(){
    var key=tokenKey();
    if(nativeApp()){
      var p=securePlugin();
      if(!p || typeof p.remove!=='function') return Promise.reject(new Error('افزونه ذخیره‌سازی امن در این نسخه فعال نیست.'));
      return p.remove({key:key});
    }
    try{localStorage.removeItem(key);return Promise.resolve();}
    catch(e){return Promise.reject(new Error('پاک‌کردن توکن ممکن نشد.'));}
  }
  function familyUrl(url){
    try{
      var path=new URL(url,window.location.href).pathname.replace(/\/+$/,'');
      return path==='/family/sarina'||path==='/_diagnostics/auth-check';
    }catch(e){
      var value=String(url);
      return value.indexOf('/family/sarina')>=0||value.indexOf('/_diagnostics/auth-check')>=0;
    }
  }
  function isLegacy(url){
    try{return new URL(url,window.location.href).hostname===LEGACY_HOST;}
    catch(e){return String(url).indexOf(LEGACY_HOST)>=0;}
  }
  function reportAuthFailure(error,input,init){
    var message=String(error&&error.message||error||'').toLowerCase();
    var category=message.indexOf('توکن اختصاصی')>=0?'NO_TOKEN':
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
    return nativeApp()?'ذخیره‌سازی رمزگذاری‌شده دستگاه':'ذخیره‌سازی مرورگر (صرفاً برای آزمایش)';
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
      if(document.getElementById('familyTokenStatus')) el.textContent='ذخیره‌سازی امن در دسترس نیست؛ لطفاً نسخه برنامه را بررسی کنید.';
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
      var promptTitle=currentRole()==='child'?'توکن اختصاصی تبلت سارینا را وارد کنید:':'توکن اختصاصی گوشی والدین را وارد کنید:';
      var value=prompt(promptTitle);
      if(value===null)return;
      value=value.trim();
      if(value.length<48){toast('توکن معتبر نیست؛ حداقل ۴۸ نویسه لازم است.');return;}
      setToken(value).then(function(){
        toast(nativeApp()?'توکن به‌صورت رمزگذاری‌شده ذخیره شد.':'توکن برای آزمایش در مرورگر ذخیره شد.');
        refreshStatus();
        var configured='';
        try{configured=localStorage.getItem('daftar-cloud-api')||window.CLOUD_API||'';}catch(e){}
        if(String(configured).indexOf('sarina-daftar-v9')>=0 && window.__sarinaSync && typeof window.__sarinaSync.pull==='function'){
          return typeof window.__sarinaSync.sync==='function' ? window.__sarinaSync.sync() : window.__sarinaSync.pull();
        }
      }).catch(function(e){toast(e&&e.message?e.message:'ذخیره توکن انجام نشد.');});
      return;
    }
    if(action==='sarina-test-family-token'){
      event.preventDefault();event.stopPropagation();
      var base='';
      try{base=localStorage.getItem('daftar-cloud-api')||window.CLOUD_API||'';}catch(e){}
      if(!base){toast('نشانی سرور تنظیم نشده است.');return;}
      toast('در حال آزمون امن تطبیق توکن…');
      window.fetch(String(base).replace(/\/+$/,'')+'/_diagnostics/auth-check',{method:'GET',cache:'no-store'})
        .then(function(response){return response.json();})
        .then(function(result){
          if(result.check==='MATCH'&&result.matchedRole===currentRole()){
            toast('تطبیق موفق است؛ سرور نقش '+(result.matchedRole==='parent'?'والدین':'فرزند')+' را تأیید کرد.');
          }else if(result.check==='CONFIG_INVALID'){
            toast('تنظیم Secretهای Worker معتبر نیست؛ وجود، طول یا متفاوت‌بودن آن‌ها بررسی شود.');
          }else if(result.check==='MATCH'){
            toast('توکن معتبر است، اما برای نقش دیگری ثبت شده است.');
          }else{
            toast('توکن ارسال شد، اما با Secretهای Worker تطبیق ندارد.');
          }
        })
        .catch(function(){toast('آزمون به سرور نرسید؛ اتصال شبکه یا نشانی Worker را بررسی کنید.');});
      return;
    }
    if(action==='sarina-clear-family-token'){
      event.preventDefault();event.stopPropagation();
      if(!confirm('توکن اختصاصی این دستگاه پاک شود؟'))return;
      removeToken().then(function(){toast('توکن این دستگاه پاک شد.');refreshStatus();})
        .catch(function(e){toast(e&&e.message?e.message:'پاک‌کردن توکن انجام نشد.');});
    }
  },true);

  window.__sarinaCloudAuth={getToken:getToken,role:currentRole,renderSection:renderSection,refreshStatus:refreshStatus};
  console.log('sarina role-separated cloud auth active');
})();
