/* role-picker-v45.1: hard gate — always ask parent vs Sarina before app use */
(function(){
  if (window.__rolePicker451) return;
  window.__rolePicker451 = true;

  function getRole(){
    try{ return localStorage.getItem('daftar-device-role-v2')||''; }catch(e){ return ''; }
  }

  function forcePickerIfNeeded(){
    try{
      var role=getRole();
      if(!role){
        if(typeof showRolePicker!=='undefined') showRolePicker=true;
        if(typeof deviceRole!=='undefined') deviceRole='';
      }else{
        if(typeof deviceRole!=='undefined') deviceRole=role;
        if(typeof showRolePicker!=='undefined') showRolePicker=false;
        if(role==='parent' && typeof isParent!=='undefined') isParent=true;
        if(role==='child' && typeof isParent!=='undefined') isParent=false;
      }
    }catch(e){}
  }

  function pickerHtml(){
    return '<div class="modal-backdrop" id="rolePickBackdrop" style="z-index:2147483000;position:fixed;inset:0;background:rgba(20,10,30,.72);display:flex;align-items:center;justify-content:center">'
      +'<div class="modal" role="dialog" aria-modal="true" style="text-align:center;max-width:340px;margin:16px;background:#fff;border-radius:20px;padding:20px;box-shadow:0 20px 50px rgba(0,0,0,.25)">'
      +'<div style="font-size:48px;margin-bottom:8px">💜</div>'
      +'<h3 style="margin:0 0 8px">این دستگاه مال کیست؟</h3>'
      +'<p class="muted" style="margin:0 0 16px">قبل از شروع حتماً انتخاب کن. بعداً از تنظیمات قابل تغییر است.</p>'
      +'<button type="button" class="btn" data-act="pick-role" data-r="child" style="width:100%;margin-bottom:10px;background:#2E9E6A;font-size:16px">👧 تبلت سارینا</button>'
      +'<p class="muted" style="font-size:11px;margin:0 0 14px">تشویق و یادآوری فقط اینجا</p>'
      +'<button type="button" class="btn" data-act="pick-role" data-r="parent" style="width:100%;font-size:16px">👨‍👩‍👧 گوشی والدین</button>'
      +'<p class="muted" style="font-size:11px;margin:8px 0 0">ثبت و تأیید — بدون نوتیف تشویقی</p>'
      +'</div></div>';
  }

  function patchPicker(){
    try{
      window.rolePickerHtml = function(){
        forcePickerIfNeeded();
        if(getRole()) return '';
        if(typeof showRolePicker!=='undefined') showRolePicker=true;
        return pickerHtml();
      };
    }catch(e){}
  }

  function lockBodyScroll(lock){
    try{
      if(lock) document.body.style.overflow='hidden';
      else document.body.style.overflow='';
    }catch(e){}
  }

  function ensureOverlay(){
    try{
      forcePickerIfNeeded();
      if(getRole()){
        var old=document.getElementById('rolePickBackdrop');
        if(old && old.parentNode) old.parentNode.removeChild(old);
        lockBodyScroll(false);
        try{ document.documentElement.removeAttribute('data-role-gate'); }catch(e){}
        return;
      }
      try{ document.documentElement.setAttribute('data-role-gate','1'); }catch(e){}
      lockBodyScroll(true);
      if(document.getElementById('rolePickBackdrop')) return;
      var wrap=document.createElement('div');
      wrap.innerHTML=pickerHtml();
      document.body.appendChild(wrap.firstChild);
    }catch(e){}
  }

  function applyRoleSideEffects(role){
    try{
      if(role==='parent'){
        if(typeof isParent!=='undefined') isParent=true;
        if(typeof cancelAllNotifs==='function') cancelAllNotifs();
      }else{
        if(typeof isParent!=='undefined') isParent=false;
        if(typeof scheduleSarinaReminders==='function') scheduleSarinaReminders();
      }
    }catch(e){}
  }

  function patchSetRole(){
    var _set = typeof setDeviceRole==='function' ? setDeviceRole : null;
    setDeviceRole = function(role){
      try{ localStorage.setItem('daftar-device-role-v2', role); }catch(e){}
      try{ deviceRole = role; }catch(e){}
      try{ showRolePicker = false; }catch(e){}
      applyRoleSideEffects(role);
      if(_set){
        try{ _set(role); return; }catch(e){}
      }
      try{ if(typeof render==='function') render(); }catch(e){}
      ensureOverlay();
    };
  }

  function injectSettingsButton(){
    try{
      if(getRole()!=='parent' && !(typeof isParent!=='undefined' && isParent)) return;
      var main=document.querySelector('main');
      if(!main) return;
      if(document.getElementById('changeDeviceRoleBtn')) return;
      var box=document.createElement('section');
      box.className='card';
      box.id='changeDeviceRoleCard';
      box.style.marginTop='12px';
      box.innerHTML='<div class="card-h"><h2>📱 نوع این دستگاه</h2></div>'
        +'<p class="muted" style="margin:0 0 10px">الان: <b>'+(getRole()==='parent'?'گوشی والدین':'تبلت سارینا')+'</b></p>'
        +'<button type="button" class="btn" id="changeDeviceRoleBtn" style="width:100%">تغییر به تبلت سارینا / والدین</button>';
      if((typeof view!=='undefined' && view==='settings') || (main.innerHTML&&main.innerHTML.indexOf('تنظیمات')>=0)){
        main.appendChild(box);
      }
    }catch(e){}
  }

  document.addEventListener('click', function(e){
    var t=e.target;
    if(!t) return;
    // Block interaction under role gate except pick-role buttons
    if(!getRole()){
      var inPick = t.closest && t.closest('#rolePickBackdrop');
      var isPick = t.closest && t.closest('[data-act="pick-role"]');
      if(inPick && !isPick){
        e.preventDefault(); e.stopPropagation();
        return;
      }
    }
    if(t.id==='changeDeviceRoleBtn' || (t.closest && t.closest('#changeDeviceRoleBtn'))){
      e.preventDefault();
      e.stopPropagation();
      var cur=getRole();
      var next=cur==='parent'?'child':'parent';
      var msg=next==='child'
        ? 'این دستگاه «تبلت سارینا» شود؟\nنوتیف تشویقی فقط اینجا می‌آید.'
        : 'این دستگاه «گوشی والدین» شود؟\nنوتیف تشویقی قطع می‌شود.';
      if(!confirm(msg)) return;
      try{ localStorage.setItem('daftar-device-role-v2', next); }catch(e){}
      try{ deviceRole=next; showRolePicker=false; }catch(e){}
      applyRoleSideEffects(next);
      if(typeof setDeviceRole==='function') setDeviceRole(next);
      else try{ if(typeof render==='function') render(); }catch(e){}
      try{ showToast(next==='child'?'تبلت سارینا شد 🦄':'حالت والدین'); }catch(e){}
      ensureOverlay();
      return;
    }
    var btn=t.closest ? t.closest('[data-act="pick-role"]') : null;
    if(btn){
      var r=btn.getAttribute('data-r');
      if(r==='child'||r==='parent'){
        e.preventDefault(); e.stopPropagation();
        try{ localStorage.setItem('daftar-device-role-v2', r); deviceRole=r; showRolePicker=false; }catch(err){}
        applyRoleSideEffects(r);
        if(typeof setDeviceRole==='function') setDeviceRole(r);
        else try{ if(typeof render==='function') render(); }catch(err){}
        ensureOverlay();
      }
    }
  }, true);

  function patchRender(){
    if(typeof render!=='function' || render.__role45) return;
    var _r=render;
    render=function(){
      forcePickerIfNeeded();
      var out=_r.apply(this, arguments);
      setTimeout(function(){ ensureOverlay(); injectSettingsButton(); }, 30);
      return out;
    };
    render.__role45=true;
  }

  function boot(){
    forcePickerIfNeeded();
    patchPicker();
    patchSetRole();
    patchRender();
    ensureOverlay();
    setTimeout(ensureOverlay, 150);
    setTimeout(ensureOverlay, 600);
    setTimeout(function(){ injectSettingsButton(); }, 500);
  }

  boot();
  if(document.readyState==='loading'){
    document.addEventListener('DOMContentLoaded', boot);
  }

  console.log('role-picker-v45.1 active (hard gate), role=', getRole()||'(none)');
})();
