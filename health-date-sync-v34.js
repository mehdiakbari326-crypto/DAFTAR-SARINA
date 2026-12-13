/* health-date-sync-v34: lastDate edits push to cloud immediately and survive merge */
(function(){
  function forceCloud(){
    try{ if(typeof lsSave==='function') lsSave(); }catch(e){}
    try{
      if(window.__sarinaSync && typeof window.__sarinaSync.push==='function'){
        return window.__sarinaSync.push();
      }
    }catch(e){}
    try{ if(typeof saveProfile==='function') saveProfile(); }catch(e){}
    return Promise.resolve(false);
  }

  function setItemDate(id, dateOrEmpty){
    if(typeof S==='undefined') return false;
    var list = Array.isArray(S.healthItems) ? S.healthItems : [];
    var it = list.find(function(x){ return x && x.id===id; });
    if(!it){
      try{
        if(typeof getHealthItems==='function'){
          list = getHealthItems()||[];
          it = list.find(function(x){ return x && x.id===id; });
          if(it) S.healthItems = list;
        }
      }catch(e){}
    }
    if(!it) return false;
    var stamp=Math.max(Date.now(),(Number(it.updatedAt)||0)+1,(Number(it.lastDateAt)||0)+1);
    it.lastDate = dateOrEmpty ? dateOrEmpty : '';
    it.lastDateAt = stamp;
    it.updatedAt = stamp;
    it.eventId = 'health-'+stamp.toString(36)+'-'+Math.random().toString(36).slice(2,8);
    S.healthItems = list;
    return true;
  }

  function parseDateInputLocal(raw){
    if(typeof parseDateInput==='function') return parseDateInput(raw);
    raw=String(raw||'').trim();
    if(/^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw;
    var n=parseInt(raw,10);
    if(!isNaN(n) && n>=0 && n<400){
      var d=new Date();
      d.setDate(d.getDate()-n);
      var m=String(d.getMonth()+1).padStart(2,'0');
      var day=String(d.getDate()).padStart(2,'0');
      return d.getFullYear()+'-'+m+'-'+day;
    }
    return null;
  }

  function today(){
    try{ if(typeof todayKey==='function') return todayKey(); }catch(e){}
    var d=new Date();
    return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  }

  document.addEventListener('click', function(e){
    var t=e.target && e.target.closest && e.target.closest('[data-act]');
    if(!t) return;
    var a=t.getAttribute('data-act');
    if(a!=='edit-health-date' && a!=='clear-health-date' && a!=='log-health' && a!=='reg-health') return;

    var isPar=false;
    try{
      if(typeof isParent!=='undefined' && isParent) isPar=true;
      if(typeof deviceRole!=='undefined' && deviceRole==='parent') isPar=true;
    }catch(err){}

    if(a==='edit-health-date'){
      e.preventDefault();
      e.stopImmediatePropagation();
      if(!isPar){ try{showToast('فقط والدین')}catch(err){} return; }
      var id=t.getAttribute('data-id');
      var list=(S&&S.healthItems)||[];
      var it=list.find(function(x){return x&&x.id===id});
      var cur=(it&&it.lastDate)||today();
      var hint='تاریخ آخرین مصرف\nفرمت: 2026-11-20\nیا عدد: 0=امروز، 1=دیروز';
      var raw=prompt(hint, cur);
      if(raw===null) return;
      var parsed=parseDateInputLocal(raw);
      if(!parsed){ try{showToast('تاریخ نامعتبر')}catch(err){} return; }
      if(parsed>today()){ try{showToast('تاریخ آینده مجاز نیست')}catch(err){} return; }
      if(!setItemDate(id, parsed)){ try{showToast('آیتم پیدا نشد')}catch(err){} return; }
      forceCloud().then(function(){
        try{showToast('تاریخ ذخیره و همگام شد ✓')}catch(err){}
        try{render()}catch(err){}
      });
      return;
    }

    if(a==='clear-health-date'){
      e.preventDefault();
      e.stopImmediatePropagation();
      if(!isPar){ try{showToast('فقط والدین')}catch(err){} return; }
      if(!confirm('تاریخ آخرین مصرف پاک شود؟')) return;
      var id2=t.getAttribute('data-id');
      if(!setItemDate(id2, '')){ try{showToast('آیتم پیدا نشد')}catch(err){} return; }
      forceCloud().then(function(){
        try{showToast('تاریخ پاک و همگام شد')}catch(err){}
        try{render()}catch(err){}
      });
      return;
    }
  }, true);

  try{
    if(typeof logHealth==='function'){
      var _lh=logHealth;
      logHealth=function(id){
        var parentDevice=false;
        try{ parentDevice=(typeof isParent!=='undefined'&&isParent)||(typeof deviceRole!=='undefined'&&deviceRole==='parent'); }catch(e){}
        var ret=_lh.apply(this, arguments);
        try{
          var list=(S&&S.healthItems)||[];
          var it=list.find(function(x){return x&&x.id===id});
          if(parentDevice && it && it.lastDate){
            var stamp=Math.max(Date.now(),(Number(it.updatedAt)||0)+1,(Number(it.lastDateAt)||0)+1);
            it.lastDateAt=stamp;
            it.updatedAt=stamp;
            it.eventId='health-'+stamp.toString(36)+'-'+Math.random().toString(36).slice(2,8);
            S.healthItems=list;
            forceCloud();
          }
        }catch(e){}
        return ret;
      };
    }
  }catch(e){}

  console.log('health-date-sync-v34 active');
})();
