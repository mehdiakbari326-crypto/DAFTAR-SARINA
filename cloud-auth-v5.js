/* v5.1 secure Cloudflare family-token transport */
(function(){
  'use strict';
  if(window.__sarinaCloudAuthV5)return;
  window.__sarinaCloudAuthV5=true;
  var KEY='daftar-family-token-v1';
  var originalFetch=window.fetch.bind(window);

  window.fetch=function(input,init){
    var url='';
    try{url=typeof input==='string'?input:(input&&input.url)||'';}catch(e){}
    if(url.indexOf('/family/sarina')>=0){
      var token='';
      try{token=localStorage.getItem(KEY)||'';}catch(e){}
      if(token){
        var headers;
        try{
          headers=new Headers(init&&init.headers ? init.headers : (input instanceof Request ? input.headers : undefined));
          headers.set('Authorization','Bearer '+token);
          init=Object.assign({},init||{},{headers:headers});
        }catch(e){}
      }
    }
    return originalFetch(input,init);
  };

  function toast(message){
    try{if(typeof showToast==='function')showToast(message);else alert(message);}catch(e){alert(message);}
  }

  function renderSection(){
    var token='';
    try{token=localStorage.getItem(KEY)||'';}catch(e){}
    return '<section class="card" style="margin-top:12px">'
      +'<div class="card-h"><h2>🔐 اتصال امن خانواده</h2></div>'
      +'<p class="muted">برای همگام‌سازی امن، توکن مخصوص این دستگاه را وارد کنید. توکن والد و کودک با هم متفاوت‌اند.</p>'
      +'<p class="muted" style="margin:6px 0 10px">'+(token?'وضعیت: توکن روی این دستگاه ذخیره شده است.':'وضعیت: هنوز توکنی ثبت نشده است.')+'</p>'
      +'<button type="button" class="btn" data-act="sarina-set-family-token">تنظیم یا تغییر توکن</button> '
      +(token?'<button type="button" class="btn" style="background:var(--neg)" data-act="sarina-clear-family-token">پاک‌کردن</button>':'')
      +'</section>';
  }

  var oldSettings=typeof settingsView==='function'?settingsView:null;
  if(oldSettings){
    settingsView=function(){
      var html=oldSettings.apply(this,arguments);
      return html+renderSection();
    };
  }

  document.addEventListener('click',function(event){
    var el=event.target&&event.target.closest&&event.target.closest('[data-act]');
    if(!el)return;
    var action=el.getAttribute('data-act');
    if(action==='sarina-set-family-token'){
      event.preventDefault();event.stopPropagation();
      var role='parent';
      try{role=localStorage.getItem('daftar-device-role-v2')||'parent';}catch(e){}
      var value=prompt(role==='child'?'توکن دستگاه کودک را وارد کنید:':'توکن دستگاه والد را وارد کنید:');
      if(value===null)return;
      value=value.trim();
      if(value.length<48){toast('توکن معتبر نیست؛ حداقل ۴۸ نویسه لازم است.');return;}
      try{localStorage.setItem(KEY,value);}catch(e){toast('ذخیره توکن ممکن نشد.');return;}
      toast('توکن روی این دستگاه ذخیره شد. در حال بررسی اتصال…');
      if(window.__sarinaSync&&typeof window.__sarinaSync.pull==='function'){
        window.__sarinaSync.pull().then(function(ok){toast(ok?'اتصال امن برقرار شد ✓':'توکن ثبت شد؛ اتصال سرور هنوز تأیید نشد.');});
      }else toast('توکن ذخیره شد؛ پس از راه‌اندازی همگام‌سازی بررسی می‌شود.');
      if(typeof render==='function')render();
      return;
    }
    if(action==='sarina-clear-family-token'){
      event.preventDefault();event.stopPropagation();
      if(!confirm('توکن این دستگاه پاک شود؟ همگام‌سازی تا ثبت توکن جدید متوقف می‌شود.'))return;
      try{localStorage.removeItem(KEY);}catch(e){}
      toast('توکن پاک شد.');
      if(typeof render==='function')render();
    }
  },true);
  console.log('sarina cloud auth v5 active');
})();
