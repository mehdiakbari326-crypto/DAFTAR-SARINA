/* cloud-diagnostics-v1: safe, redacted diagnostics for v9 family requests.
 * Never stores or displays Authorization headers, tokens, or payload contents.
 */
(function(){
  'use strict';
  if(window.__sarinaCloudDiagnosticsV1) return;
  window.__sarinaCloudDiagnosticsV1=true;
  var KEY='sarina-cloud-diagnostic-v1';
  var original=window.fetch.bind(window);
  var last=null;

  function save(method,category,status,path){
    last={at:Date.now(),method:method||'GET',path:path||'/family/sarina',category:category,status:typeof status==='number'?status:null};
    try{localStorage.setItem(KEY,JSON.stringify(last));}catch(e){}
    try{window.dispatchEvent(new CustomEvent('sarina-cloud-diagnostic',{detail:last}));}catch(e){}
  }
  function getLast(){
    if(last) return last;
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
    if(m.indexOf('توکن اختصاصی')>=0||m.indexOf('token')>=0&&m.indexOf('not registered')>=0) return 'NO_TOKEN';
    if(m.indexOf('ذخیره‌سازی امن')>=0||m.indexOf('secure')>=0||m.indexOf('plugin')>=0) return 'TOKEN_READ_ERROR';
    return 'NETWORK_ERROR';
  }
  window.fetch=function(input,init){
    var u=urlOf(input);
    if(!u || u.pathname.replace(/\/+$/,'')!=='/family/sarina' || u.hostname!=='sarina-daftar-v9.mehdiakbari326.workers.dev')
      return original(input,init);
    var method=methodOf(input,init);
    return Promise.resolve().then(function(){return original(input,init);}).then(function(response){
      var s=response.status, category=s>=200&&s<300?'HTTP_OK':s===401?'HTTP_401':s===403?'HTTP_403':s>=500?'HTTP_5XX':'HTTP_OTHER';
      save(method,category,s,'/family/sarina');
      return response;
    }).catch(function(error){
      save(method,classifyError(error),null,'/family/sarina');
      throw error;
    });
  };
  window.__sarinaCloudDiagnostic={getLast:getLast,record:function(method,category,status){save(method,category,status,'/family/sarina');},refresh:function(){last=null;return getLast();}};
  window.addEventListener('sarina-cloud-auth-error',function(event){var detail=event&&event.detail||{};save(detail.method||'GET',detail.category||'TOKEN_READ_ERROR',null,'/family/sarina');});
  function renderStatus(){
    var el=document.getElementById('sarinaCloudDiagnosticStatus');
    if(!el)return;
    var d=getLast();
    if(!d){el.textContent='هنوز درخواست همگام‌سازی ثبت نشده است.';return;}
    var time='';
    try{time=new Date(d.at).toLocaleString('fa-IR');}catch(e){}
    el.textContent='آخرین درخواست: '+d.method+' — '+d.category+(d.status?' ('+d.status+')':'')+' — '+time;
  }
  if(typeof settingsView==='function'&&!settingsView.__cloudDiagV1){
    var previous=settingsView;
    settingsView=function(){
      var html=previous.apply(this,arguments);
      setTimeout(renderStatus,0);
      return html+'<section class="card" id="sarinaCloudDiagnosticCard" style="margin-top:12px"><div class="card-h"><h2>🧪 گزارش فنی اتصال</h2></div><p class="muted" id="sarinaCloudDiagnosticStatus">در حال بررسی…</p><p class="muted">این گزارش فقط روش، کد پاسخ و نوع خطا را نشان می‌دهد؛ هیچ توکن یا محتوای شخصی ذخیره نمی‌شود.</p></section>';
    };
    settingsView.__cloudDiagV1=true;
  }
  window.addEventListener('sarina-cloud-diagnostic',renderStatus);
  console.log('cloud-diagnostics-v1 active (redacted)');
})();
