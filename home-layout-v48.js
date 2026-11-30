/* home-layout-v48: health under weather area; rewards; tasks; good behaviors */
(function(){
  function isChild(){
    try{
      if(typeof deviceRole!=='undefined' && deviceRole==='child') return true;
      return (localStorage.getItem('daftar-device-role-v2')||'')==='child';
    }catch(e){ return false; }
  }
  function esc(s){ try{ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;'); }catch(e){ return ''; } }
  function fa(n){ try{ return String(n).replace(/\d/g,function(d){return '۰۱۲۳۴۵۶۷۸۹'[+d];}); }catch(e){ return String(n); } }

  function healthDisplayOnly(){
    var items=[];
    try{
      if(typeof getHealthItems==='function') items=getHealthItems()||[];
      else items=(S&&S.healthItems)||[];
    }catch(e){ items=(S&&S.healthItems)||[]; }
    if(!items.length){
      return '<section class="sh-card"><h2>🥗 سلامتی</h2><p class="muted" style="margin:0">هنوز آیتمی تعریف نشده.</p></section>';
    }
    var h='<section class="sh-card"><h2>🥗 سلامتی</h2><div class="sh-health-grid">';
    items.forEach(function(it){
      var left=0;
      try{ left=typeof daysUntilHealth==='function'?daysUntilHealth(it):0; }catch(e){ left=0; }
      var ready=left===0;
      h+='<div class="sh-hchip'+(ready?' ready':'')+'">';
      h+='<div class="e">'+(it.emoji||'🍱')+'</div>';
      h+='<div class="tt">'+esc(it.title||'')+'</div>';
      if(ready) h+='<div class="dd">آماده 🎁</div>';
      else h+='<div class="dd">'+fa(left)+' روز مانده</div>';
      h+='</div>';
    });
    h+='</div><p class="muted" style="margin:10px 0 0;font-size:11px;text-align:center">فقط نمایش — ثبت مصرف با والدین</p></section>';
    return h;
  }

  function ptsDone(k){
    try{ if(typeof taskDone==='function') return taskDone(k)||0; }catch(e){}
    return 0;
  }
  function ptsMax(){
    try{ if(typeof taskMax==='function') return Math.max(1, taskMax()); }catch(e){}
    return Math.max(1, ((S&&S.tasks)||[]).length||1);
  }
  function nextReward(){
    try{
      var avail=typeof availablePoints==='function'?availablePoints():0;
      var list=(S.rewards||[]).slice().sort(function(a,b){return (a.c||0)-(b.c||0)});
      for(var i=0;i<list.length;i++){
        if((list[i].c||0)>avail) return {r:list[i], need:(list[i].c||0)-avail};
      }
      if(list.length) return {r:list[0], need:0};
    }catch(e){}
    return null;
  }
  function taskStatus(id,k){
    try{ var t=(((S.days||{})[k]||{}).tasks||{})[id]; return t&&t.s||null; }catch(e){ return null; }
  }
  function pendingLabel(id){
    try{
      var list=S.pendingChanges||[];
      for(var i=0;i<list.length;i++){
        var p=list[i];
        if(p&&p.type==='mark'&&p.payload&&p.payload.id===id) return 'در انتظار تأیید';
      }
    }catch(e){}
    return '';
  }
  function getPosList(){
    try{
      if(typeof getPosBehaviors==='function') return getPosBehaviors()||[];
      return (S&&S.posBehaviors)||[];
    }catch(e){ return (S&&S.posBehaviors)||[]; }
  }
  function behStatus(kind,title,k){
    try{
      if(typeof getBehStatus==='function') return getBehStatus(k,kind,title);
      var b=(((S.days||{})[k]||{}).behaviors)||{};
      return b[kind+':'+title]||null;
    }catch(e){ return null; }
  }
  function behPending(kind,title){
    try{
      var list=S.pendingChanges||[];
      for(var i=0;i<list.length;i++){
        var p=list[i];
        if(p&&p.type==='mark-beh'&&p.payload&&p.payload.kind===kind&&p.payload.title===title)
          return 'در انتظار تأیید';
      }
    }catch(e){}
    return '';
  }
  function goodBehBlock(k){
    var pos=getPosList();
    if(!pos.length) return '';
    var h='<section class="sh-card"><h2>💚 رفتارهای خوب</h2>';
    pos.forEach(function(title){
      var st=behStatus('pos',title,k);
      var pend=behPending('pos',title);
      var cls='sh-task'+(st==='done'?' done':st==='missed'?' missed':pend?' pend':'');
      h+='<div class="'+cls+'">';
      h+='<div class="t">'+esc(title)+(pend?' <span class="muted" style="font-size:11px">('+pend+')</span>':'')+'</div>';
      h+='<div class="acts">';
      h+='<button type="button" class="ok'+(st==='done'?' on':'')+'" data-act="mark-beh" data-kind="pos" data-title="'+esc(title)+'" data-s="done">✓ انجام شد</button>';
      h+='<button type="button" class="no'+(st==='missed'?' on':'')+'" data-act="mark-beh" data-kind="pos" data-title="'+esc(title)+'" data-s="missed">هنوز نه</button>';
      h+='</div></div>';
    });
    h+='</section>';
    return h;
  }
  function getMascot(){
    try{
      var m=localStorage.getItem('sarina-mascot-v1');
      if(m) return m;
    }catch(e){}
    return '🦄';
  }

  function buildHomeV48(){
    try{ document.body.classList.add('sh-child','sh-hide-weight'); }catch(e){}
    var k=(typeof todayKey==='function')?todayKey():'';
    var name=(S&&S.name)||'سارینا';
    var mascot=getMascot();
    var done=ptsDone(k);
    var maxP=ptsMax();
    var pct=Math.min(100, Math.round((done/maxP)*100));
    var nr=nextReward();

    var h='<div class="sh-home">';
    h+='<section class="sh-hero"><div class="row"><div>';
    h+='<p class="sh-hello">سلام '+esc(name)+' 💜</p>';
    h+='<p class="sh-sub">امروز ستاره‌هات رو جمع کن!</p></div>';
    h+='<div class="sh-mascot" id="shMascotBtn">'+mascot+'</div></div>';
    h+='<div class="sh-stars"><div class="lab">ستاره‌های امروز (کارهای انجام‌شده)</div>';
    h+='<div class="num">⭐ <span dir="ltr">'+done+' / '+maxP+'</span></div>';
    h+='<div class="sh-bar"><i style="width:'+pct+'%"></i></div></div></section>';

    // Health first (wx-health moves it under weather widget)
    h+=healthDisplayOnly();

    h+='<section class="sh-rew">';
    if(nr&&nr.need>0) h+='<p class="soon">🎁 تا جایزه «'+esc(nr.r.t)+'»: <span dir="ltr">'+nr.need+'</span> ستاره</p>';
    else if(nr) h+='<p class="soon">🎉 می‌تونی جایزه بگیری!</p>';
    else h+='<p class="soon">🎁 جوایزت اینجامه</p>';
    h+='<button type="button" class="btn" data-act="view" data-v="rewards" style="width:100%;border-radius:14px">باز کردن جوایز</button>';
    h+='</section>';

    h+='<section class="sh-card"><h2>🌟 کارهای امروز</h2>';
    var tasks=(S.tasks||[]).slice();
    if(!tasks.length) h+='<p class="muted">هنوز کاری تعریف نشده.</p>';
    else{
      tasks.forEach(function(t){
        var st=taskStatus(t.id,k);
        var pend=pendingLabel(t.id);
        var cls='sh-task'+(st==='done'?' done':st==='missed'?' missed':pend?' pend':'');
        h+='<div class="'+cls+'">';
        h+='<div class="t">'+esc(t.title||'')+(pend?' <span class="muted" style="font-size:11px">('+pend+')</span>':'')+'</div>';
        h+='<div class="acts">';
        h+='<button type="button" class="ok'+(st==='done'?' on':'')+'" data-act="mark" data-id="'+esc(t.id)+'" data-s="done">✓ انجام شد</button>';
        h+='<button type="button" class="no'+(st==='missed'?' on':'')+'" data-act="mark" data-id="'+esc(t.id)+'" data-s="missed">هنوز نه</button>';
        h+='</div></div>';
      });
    }
    h+='</section>';

    h+=goodBehBlock(k);

    h+='<section class="sh-card"><div class="sh-mini">';
    h+='<button type="button" id="shThemeOpen"><span class="ic">🎨</span>تم من</button>';
    h+='<button type="button" data-act="view" data-v="health"><span class="ic">🥗</span>سلامتی</button>';
    h+='<button type="button" id="shMascotOpen"><span class="ic">'+mascot+'</span>ماسکوت</button>';
    h+='</div>';
    h+='<div id="shThemePanel" style="display:none;margin-top:12px"></div>';
    h+='<div id="shMascotPanel" style="display:none;margin-top:12px"></div>';
    h+='</section></div>';
    return h;
  }

  function patch(){
    if(typeof todayView!=='function') return;
    if(todayView.__homeLayout48) return;
    var prev=todayView;
    todayView=function(){
      if(!isChild()) return prev();
      return buildHomeV48();
    };
    todayView.__homeLayout48=true;
  }
  patch();
  setTimeout(patch,400);
  setTimeout(patch,1200);
  console.log('home-layout-v48 active (health under wx)');
})();
