/* role-hard.js 5.14.76
 * Enforce parent vs Sarina only AFTER a role is chosen.
 * Never invent a default role on first install.
 * Do not fight role-picker-v45 hard gate.
 */
(function(){
  if (window.__roleHard51476) return;
  window.__roleHard51476 = true;

  function readRole(){
    try{
      var r = localStorage.getItem('daftar-device-role-v2') || '';
      r = String(r).trim().toLowerCase();
      if (r === 'parent' || r === 'child') return r;
    }catch(e){}
    return '';
  }

  function applyHardRole(){
    try{
      var role = readRole();
      if (!role) {
        // First install: leave deviceRole empty so picker gate stays open
        try{ if (typeof deviceRole !== 'undefined') deviceRole = ''; }catch(e){}
        return;
      }
      if (typeof deviceRole !== 'undefined') deviceRole = role;
      if (role === 'parent') {
        if (typeof isParent !== 'undefined') isParent = true;
      } else if (role === 'child') {
        if (typeof isParent !== 'undefined') isParent = false;
      }
    }catch(e){}
  }

  // Only wrap setDeviceRole if role-picker has not already wrapped it
  var _set = (typeof setDeviceRole === 'function' && !setDeviceRole.__role45) ? setDeviceRole : null;
  if (_set || typeof setDeviceRole !== 'function') {
    if (!(typeof setDeviceRole === 'function' && setDeviceRole.__role45)) {
      setDeviceRole = function(role){
        role = String(role || '').trim().toLowerCase();
        if (role !== 'parent' && role !== 'child') return;
        try{ localStorage.setItem('daftar-device-role-v2', role); }catch(e){}
        try{ deviceRole = role; }catch(e){}
        try{ showRolePicker = false; }catch(e){}
        if (role === 'parent') {
          try{ isParent = true; }catch(e){}
          if (typeof cancelAllNotifs === 'function') try{ cancelAllNotifs(); }catch(e){}
        } else {
          try{ isParent = false; }catch(e){}
          if (typeof scheduleSarinaReminders === 'function') try{ scheduleSarinaReminders(); }catch(e){}
        }
        if (typeof render === 'function') try{ render(); }catch(e){}
      };
    }
  }

  var _render = (typeof render === 'function' && !render.__roleHard) ? render : null;
  if (_render) {
    render = function(){
      applyHardRole();
      var out = _render.apply(this, arguments);
      try{
        var role = readRole();
        if (role === 'child') {
          document.querySelectorAll('[data-act="enter-parent"],[data-act="exit-parent"]').forEach(function(el){
            el.style.display = 'none';
          });
          var fa = document.querySelector('.foot-actions');
          if (fa && !fa.querySelector('.sarina-only-label')) {
            fa.innerHTML = '<span class="muted sarina-only-label" style="font-size:12px">\ud83e\udd84 \u0645\u062e\u0635\u0648\u0635 \u0633\u0627\u0631\u06cc\u0646\u0627</span>';
          }
        } else if (role === 'parent') {
          document.querySelectorAll('[data-act="enter-parent"],[data-act="exit-parent"]').forEach(function(el){
            el.style.display = 'none';
          });
          var fa2 = document.querySelector('.foot-actions');
          if (fa2 && !fa2.querySelector('.parent-only-label')) {
            fa2.innerHTML = '<span class="muted parent-only-label" style="font-size:12px">\ud83d\udc68\u200d\ud83d\udc69\u200d\ud83d\udc67 \u062d\u0627\u0644\u062a \u0648\u0627\u0644\u062f\u06cc\u0646</span>';
          }
          try{ isParent = true; }catch(e){}
        }
      }catch(e){}
      return out;
    };
    render.__roleHard = true;
  }

  document.addEventListener('click', function(e){
    var t = e.target && e.target.closest && e.target.closest('[data-act]');
    if (!t) return;
    var a = t.getAttribute('data-act');
    var role = readRole();
    if (a === 'enter-parent' && role === 'child') {
      e.preventDefault();
      e.stopPropagation();
      if (typeof showToast === 'function') showToast('\u0627\u06cc\u0646 \u062a\u0628\u0644\u062a \u0645\u062e\u0635\u0648\u0635 \u0633\u0627\u0631\u06cc\u0646\u0627\u0633\u062a');
      return false;
    }
    if (a === 'exit-parent' && role === 'parent') {
      e.preventDefault();
      e.stopPropagation();
      if (typeof showToast === 'function') showToast('\u0627\u06cc\u0646 \u06af\u0648\u0634\u06cc \u0648\u0627\u0644\u062f\u06cc\u0646 \u0627\u0633\u062a');
      return false;
    }
  }, true);

  function boot(){
    setTimeout(function(){
      applyHardRole();
      // If still no role, ask picker to show gate (first install)
      try{
        if (!readRole() && window.__rolePicker45api && window.__rolePicker45api.ensureOverlay) {
          window.__rolePicker45api.ensureOverlay();
        }
      }catch(e){}
      if (typeof render === 'function') try{ render(); }catch(e){}
    }, 80);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
