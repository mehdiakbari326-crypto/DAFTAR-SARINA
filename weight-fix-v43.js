/* weight-fix-v43: reliable weight save + chart refresh; survives day-reset stamps */
(function(){
  function faDigits(s){
    return String(s||'')
      .replace(/[۰-۹]/g,function(c){return String(c.charCodeAt(0)-1776)})
      .replace(/[٠-٩]/g,function(c){return String(c.charCodeAt(0)-1632)})
      .replace(/,/g,'.')
      .replace(/[^\d.]/g,'');
  }

  function today(){
    try{ if(typeof todayKey==='function') return todayKey(); }catch(e){}
    var d=new Date();
    return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  }

  function isParentDev(){
    try{
      if(typeof deviceRole!=='undefined' && deviceRole==='parent') return true;
      if(typeof isParent!=='undefined' && isParent) return true;
      var r=localStorage.getItem('daftar-device-role-v2')||'';
      return r==='parent';
    }catch(e){ return false; }
  }

  function saveWeight(raw){
    try{
      var w=parseFloat(faDigits(raw));
      if(isNaN(w)||w<5||w>150){
        try{ showToast('وزن را درست وارد کن (مثلاً ۲۵.۵)'); }catch(e){}
        return false;
      }
      w=Math.round(w*10)/10;
      var k=today();
      if(typeof S==='undefined') return false;

      if(!isParentDev()){
        if(typeof addPending==='function'){
          addPending('weight',{k:k,w:w},'وزن امروز: '+w+' کیلو');
          try{ showToast('درخواست وزن برای والدین ارسال شد 🔔'); }catch(e){}
          try{ if(typeof render==='function') render(); }catch(e){}
          return true;
        }
      }

      S.days = S.days || {};
      var d = S.days[k] ? JSON.parse(JSON.stringify(S.days[k])) : {tasks:{},notes:[],behaviors:{}};
      d.tasks = d.tasks || {};
      d.notes = d.notes || [];
      d.behaviors = d.behaviors || {};
      d.weight = w;
      d.weightAt = Math.max(Date.now(),(Number(d.weightAt)||0)+1);
      d.weightEventId = 'weight-'+d.weightAt.toString(36)+'-'+Math.random().toString(36).slice(2,8);
      S.days[k] = d;

      try{ if(typeof lsSave==='function') lsSave(); }catch(e){}
      try{ localStorage.setItem('daftar-sarina-v9', JSON.stringify(S)); }catch(e){}
      try{ if(typeof saveProfile==='function') saveProfile(); }catch(e){}
      try{ if(window.__sarinaSync && window.__sarinaSync.push) window.__sarinaSync.push(); }catch(e){}

      try{ showToast('وزن امروز ثبت شد: '+w+' کیلو ⚖️'); }catch(e){}
      try{ if(typeof render==='function') render(); }catch(e){}
      return true;
    }catch(err){
      try{ showToast('خطا در ثبت وزن'); }catch(e){}
      return false;
    }
  }

  function bind(){
    document.addEventListener('submit', function(e){
      var form = e.target;
      if(!form || form.id!=='weightForm') return;
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      var el=document.getElementById('weightIn');
      saveWeight(el && el.value);
    }, true);

    document.addEventListener('click', function(e){
      var t=e.target;
      if(!t) return;
      var btn = t.closest ? t.closest('#weightForm button, #weightForm .btn') : null;
      if(!btn) return;
      var form = document.getElementById('weightForm');
      if(!form || !form.contains(btn)) return;
      e.preventDefault();
      e.stopPropagation();
      var el=document.getElementById('weightIn');
      saveWeight(el && el.value);
    }, true);
  }

  function patchFetchPreserveWeight(){
    try{
      if(window.__weightPreserveFetch) return;
      var _fetch = window.fetch;
      window.fetch = function(input, init){
        try{
          var url = (typeof input==='string') ? input : (input && input.url) || '';
          var method = (init && init.method) || 'GET';
          if(method.toUpperCase()==='PUT' && url.indexOf('/family/sarina')>=0 && init && init.body){
            var body = JSON.parse(init.body);
            if(body && body.days && typeof S!=='undefined' && S.days){
              Object.keys(S.days).forEach(function(dk){
                var loc = S.days[dk];
                if(loc && loc.weight!=null && body.days[dk]){
                  var localAt=Number(loc.weightAt)||0, remoteAt=Number(body.days[dk].weightAt)||0;
                  if(localAt>remoteAt || (localAt===remoteAt && localAt===0)){
                    body.days[dk].weight=loc.weight;
                    body.days[dk].weightAt=localAt;
                    body.days[dk].weightEventId=loc.weightEventId||'';
                  }
                }
              });
              init = Object.assign({}, init, {body: JSON.stringify(body)});
            }
          }
        }catch(e){}
        return _fetch.call(this, input, init);
      };
      window.__weightPreserveFetch = true;
    }catch(e){}
  }

  bind();
  setTimeout(patchFetchPreserveWeight, 100);
  setTimeout(patchFetchPreserveWeight, 800);
  setTimeout(patchFetchPreserveWeight, 2000);

  try{ window.__sarinaSaveWeight = saveWeight; }catch(e){}
  console.log('weight-fix-v43 active');
})();
