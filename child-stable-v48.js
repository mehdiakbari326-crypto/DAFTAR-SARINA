/* child-stable-v48c: no scroll fighting — only block health log on child */
(function(){
  try{
    document.addEventListener('click', function(e){
      var t=e.target && e.target.closest && e.target.closest('[data-act="log-health"]');
      if(!t) return;
      var role=(typeof deviceRole!=='undefined')?deviceRole:(localStorage.getItem('daftar-device-role-v2')||'');
      if(role==='child'){
        e.preventDefault(); e.stopPropagation();
        try{ if(typeof showToast==='function') showToast('فقط نمایش — والدین ثبت می‌کنند'); }catch(err){}
      }
    }, true);
  }catch(e){}
  console.log('child-stable-v48c light');
})();
