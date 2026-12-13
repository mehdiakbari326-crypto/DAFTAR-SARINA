/* cloud-diagnostics-v2: safe, redacted auth-path diagnostics for v9 family requests.
 * Stores role, token presence/length, whether Authorization was attached, and HTTP status.
 * Never stores or displays token values, headers, request payloads, or response bodies.
 */
(function(){
  'use strict';
  if(window.__sarinaCloudDiagnosticsV2) return;
  window.__sarinaCloudDiagnosticsV2=true;
  var KEY='sarina-cloud-diagnostic-v1';
  var original=window.fetch.bind(window);
  var last=null;
  var latestAuthMeta=null;

  function save(method,category,status,path){
    var m=latestAuthMeta||{};
    last={
      at:Date.now(),
      method:method||'GET',
      path:path||'/family/sarina',
      category:category,
      status:typeof status==='number'?status:null,
      role:m.role||'unknown',
      tokenPresent:typeof m.tokenPresent==='boolean'?m.tokenPresent:null,
      tokenLength:typeof m.tokenLength==='number'?m.tokenLength:null,
      authorizationAttached:typeof m.authorizationAttached==='boolean'?m.authorizationAttached:null
    };
    try{localStorage.setItem(KEY,JSON.stringify(last));}catch(e){}
    try{window.dispatchEvent(new CustomEvent('sarina-cloud-diagnostic',{detail:last}));}catch(e){}
  }
  function getLast(){
    if(last)return last;
    try{var raw=localStorage.getItem(KEY);if(raw){last=JSON.parse(raw);return last;}}catch(e){}
    return null;
  }
  function methodOf(input,init){
    try{return String((init&&init.method)||(input&&input.method)||'GET').toUpperCase();}catch(e){return 'GET';}
  }
  function urlOf(input){
    try{return new URL(typeof input==='string'?input:input.url,window.location.href);}catch(e){return null;}
  }
  function classifyError(error){
    var m=String(error&&error.message||error||'').toLowerCase();
    if(m.indexOf('توکن اختصاصی')>=0||m.indexOf('token')>=0&&m.indexOf('not registered')>=0)return 'NO_TOKEN';
    if(m.indexOf('ذخیره‌سازی امن')>=0||m.indexOf('secure')>=0||m.indexOf('plugin')>=0)return 'TOKEN_READ_ERROR';
    return 'NETWORK_ERROR';
  }
  window.addEventListener('sarina-cloud-auth-diagnostic',function(event){
    var d=event&&event.detail||{};
    latestAuthMeta={
      role:d.role==='parent'||d.role==='child'?d.role:'unknown',
      tokenPresent:typeof d.tokenPresent==='boolean'?d.tokenPresent:null,
      tokenLength:typeof d.tokenLength==='number'?d.tokenLength:null,
      authorizationAttached:typeof d.authorizationAttached==='boolean'?d.authorizationAttached:null
    };
  });
  window.addEventListener('sarina-cloud-auth-error',function(event){
    var d=event&&event.detail||{};
    save(d.method||'GET',d.category||'TOKEN_READ_ERROR',null,'/family/sarina');
  });
  window.fetch=function(input,init){
    var u=urlOf(input);
    if(!u||u.pathname.replace(/\/+$/,'')!=='/family/sarina'||u.hostname!=='sarina-daftar-v9.mehdiakbari326.workers.dev')
      return original(input,init);
    var method=methodOf(input,init);
    latestAuthMeta=null;
    return Promise.resolve().then(function(){return original(input,init);}).then(function(response){
      var s=response.status;
      var category=s>=200&&s<300?'HTTP_OK':s===401?'HTTP_401':s===403?'HTTP_403':s>=500?'HTTP_5XX':'HTTP_OTHER';
      save(method,category,s,'/family/sarina');
      return response;
    }).catch(function(error){
      save(method,classifyError(error),null,'/family/sarina');
      throw error;
    });
  };
  window.__sarinaCloudDiagnostic={
    getLast:getLast,
    record:function(method,category,status){save(method,category,status,'/family/sarina');},
    refresh:function(){last=null;return getLast();}
  };
  function renderStatus(){
    var el=document.getElementById('sarinaCloudDiagnosticStatus');
    if(!el)return;
    var d=getLast();
    if(!d){el.textContent='هنوز درخواست همگام‌سازی ثبت نشده است.';return;}
    var time='';
    try{time=new Date(d.at).toLocaleString('fa-IR');}catch(e){}
    var role=d.role==='parent'?'والدین':d.role==='child'?'فرزند':'نامشخص';
    var token=d.tokenPresent===true?'موجود ('+(d.tokenLength===null?'؟':d.tokenLength)+' نویسه)':d.tokenPresent===false?'موجود نیست':'نامشخص';
    var header=d.authorizationAttached===true?'الصاق شد':d.authorizationAttached===false?'الصاق نشد':'نامشخص';
    el.textContent='آخرین درخواست: '+d.method+' — '+d.category+(d.status?' ('+d.status+')':'')+' — '+time
      +' | نقش: '+role+' | توکن: '+token+' | هدر Authorization: '+header;
  }
  if(typeof settingsView==='function'&&!settingsView.__cloudDiagV2){
    var previous=settingsView;
    settingsView=function(){
      var html=previous.apply(this,arguments);
      setTimeout(renderStatus,0);
      return html+'<section class="card" id="sarinaCloudDiagnosticCard" style="margin-top:12px"><div class="card-h"><h2>🧪 گزارش فنی اتصال</h2></div><p class="muted" id="sarinaCloudDiagnosticStatus">در حال بررسی…</p><p class="muted">این گزارش فقط نقش دستگاه، وجود و طول توکن، وضعیت الصاق هدر و کد پاسخ را نشان می‌دهد؛ مقدار توکن، هدر یا محتوای شخصی ذخیره نمی‌شود.</p></section>';
    };
    settingsView.__cloudDiagV2=true;
  }
  window.addEventListener('sarina-cloud-diagnostic',renderStatus);
  console.log('cloud-diagnostics-v2 active (redacted)');
})();