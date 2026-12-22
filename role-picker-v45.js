/* role-picker-v45.5: 5.14.75
 * Side effects only on real role change
 * During wrapped setDeviceRole, suppress main-app re-fire of cancel/schedule
 */
(function(){
  if (window.__rolePicker455) return;
  window.__rolePicker455 = true;
  window.__rolePicker454 = true;
  window.__rolePicker453 = true;

  var ROLE_KEY = 'daftar-device-role-v2';
  var LEGACY_KEYS = [
    'daftar-device-role',
    'device-role',
    'sarina-device-role',
    'role'
  ];
  var lastSideEffectRole = '';
  var lastSideEffectAt = 0;

  function normalizeRole(r){
    r = String(r || '').trim().toLowerCase();
    if (r === 'parent' || r === 'parents' || r === 'mom' || r === 'dad' || r === 'mother' || r === 'father') return 'parent';
    if (r === 'child' || r === 'sarina' || r === 'kid' || r === 'tablet') return 'child';
    return '';
  }

  function getRole(){
    try{
      var r = normalizeRole(localStorage.getItem(ROLE_KEY));
      if (r) return r;
      for (var i = 0; i < LEGACY_KEYS.length; i++) {
        r = normalizeRole(localStorage.getItem(LEGACY_KEYS[i]));
        if (r) {
          try{ localStorage.setItem(ROLE_KEY, r); }catch(e){}
          return r;
        }
      }
    }catch(e){}
    return '';
  }

  function setRoleRaw(role){
    role = normalizeRole(role);
    if (!role) return '';
    try{ localStorage.setItem(ROLE_KEY, role); }catch(e){}
    try{
      LEGACY_KEYS.forEach(function(k){
        try{ localStorage.removeItem(k); }catch(e){}
      });
    }catch(e){}
    return role;
  }

  function forcePickerIfNeeded(){
    try{
      var role = getRole();
      if (!role) {
        if (typeof showRolePicker !== 'undefined') showRolePicker = true;
        if (typeof deviceRole !== 'undefined') deviceRole = '';
      } else {
        if (typeof deviceRole !== 'undefined') deviceRole = role;
        if (typeof showRolePicker !== 'undefined') showRolePicker = false;
        if (role === 'parent' && typeof isParent !== 'undefined') isParent = true;
        if (role === 'child' && typeof isParent !== 'undefined') isParent = false;
      }
    }catch(e){}
  }

  function pickerHtml(){
    return '<div class="modal-backdrop" id="rolePickBackdrop" style="z-index:2147483000;position:fixed;inset:0;background:rgba(20,10,30,.72);display:flex;align-items:center;justify-content:center">'
      +'<div class="modal" role="dialog" aria-modal="true" style="text-align:center;max-width:340px;margin:16px;background:#fff;border-radius:20px;padding:20px;box-shadow:0 20px 50px rgba(0,0,0,.25)">'
      +'<div style="font-size:48px;margin-bottom:8px">\ud83d\udc9c</div>'
      +'<h3 style="margin:0 0 8px">\u0627\u06cc\u0646 \u062f\u0633\u062a\u06af\u0627\u0647 \u0645\u0627\u0644 \u06a9\u06cc\u0633\u062a\u061f</h3>'
      +'<p class="muted" style="margin:0 0 16px">\u0642\u0628\u0644 \u0627\u0632 \u0634\u0631\u0648\u0639 \u062d\u062a\u0645\u0627\u064b \u0627\u0646\u062a\u062e\u0627\u0628 \u06a9\u0646. \u0628\u0639\u062f\u0627\u064b \u0627\u0632 \u062a\u0646\u0638\u06cc\u0645\u0627\u062a \u0642\u0627\u0628\u0644 \u062a\u063a\u06cc\u06cc\u0631 \u0627\u0633\u062a.</p>'
      +'<button type="button" class="btn" data-act="pick-role" data-r="child" style="width:100%;margin-bottom:10px;background:#2E9E6A;font-size:16px">\ud83d\udc67 \u062a\u0628\u0644\u062a \u0633\u0627\u0631\u06cc\u0646\u0627</button>'
      +'<p class="muted" style="font-size:11px;margin:0 0 14px">\u062a\u0634\u0648\u06cc\u0642 \u0648 \u06cc\u0627\u062f\u0622\u0648\u0631\u06cc \u0641\u0642\u0637 \u0627\u06cc\u0646\u062c\u0627</p>'
      +'<button type="button" class="btn" data-act="pick-role" data-r="parent" style="width:100%;font-size:16px">\ud83d\udc68\u200d\ud83d\udc69\u200d\ud83d\udc67 \u06af\u0648\u0634\u06cc \u0648\u0627\u0644\u062f\u06cc\u0646</button>'
      +'<p class="muted" style="font-size:11px;margin:8px 0 0">\u062b\u0628\u062a \u0648 \u062a\u0623\u06cc\u06cc\u062f \u2014 \u0628\u062f\u0648\u0646 \u0646\u0648\u062a\u06cc\u0641 \u062a\u0634\u0648\u06cc\u0642\u06cc</p>'
      +'</div></div>';
  }

  function patchPicker(){
    try{
      window.rolePickerHtml = function(){
        forcePickerIfNeeded();
        if (getRole()) return '';
        if (typeof showRolePicker !== 'undefined') showRolePicker = true;
        return pickerHtml();
      };
    }catch(e){}
  }

  function lockBodyScroll(lock){
    try{
      if (lock) document.body.style.overflow = 'hidden';
      else document.body.style.overflow = '';
    }catch(e){}
  }

  function ensureOverlay(){
    try{
      forcePickerIfNeeded();
      if (getRole()) {
        var old = document.getElementById('rolePickBackdrop');
        if (old && old.parentNode) old.parentNode.removeChild(old);
        lockBodyScroll(false);
        try{ document.documentElement.removeAttribute('data-role-gate'); }catch(e){}
        return;
      }
      try{ document.documentElement.setAttribute('data-role-gate', '1'); }catch(e){}
      lockBodyScroll(true);
      if (document.getElementById('rolePickBackdrop')) return;
      var wrap = document.createElement('div');
      wrap.innerHTML = pickerHtml();
      document.body.appendChild(wrap.firstChild);
    }catch(e){}
  }

  function applyRoleSideEffects(role){
    role = normalizeRole(role);
    if (!role) return false;
    if (role === lastSideEffectRole) return false;
    lastSideEffectRole = role;
    lastSideEffectAt = Date.now();
    try{
      if (role === 'parent') {
        if (typeof isParent !== 'undefined') isParent = true;
        if (typeof cancelAllNotifs === 'function') cancelAllNotifs();
      } else {
        if (typeof isParent !== 'undefined') isParent = false;
        if (typeof scheduleSarinaReminders === 'function') scheduleSarinaReminders();
      }
    }catch(e){}
    return true;
  }

  function commitRole(role){
    role = setRoleRaw(role);
    if (!role) return '';
    try{ deviceRole = role; }catch(e){}
    try{ showRolePicker = false; }catch(e){}
    applyRoleSideEffects(role);
    return role;
  }

  function patchSetRole(){
    var _set = (typeof setDeviceRole === 'function' && !setDeviceRole.__role45) ? setDeviceRole : null;
    var wrapped = function(role){
      role = commitRole(role);
      if (_set) {
        // Suppress main-app re-fire of the same notification side effects
        var prevCancel = typeof cancelAllNotifs === 'function' ? cancelAllNotifs : null;
        var prevSched = typeof scheduleSarinaReminders === 'function' ? scheduleSarinaReminders : null;
        var prevWinCancel = window.cancelAllNotifs;
        var prevWinSched = window.scheduleSarinaReminders;
        try{
          if (prevCancel) cancelAllNotifs = function(){};
          if (prevSched) scheduleSarinaReminders = function(){};
          try{ window.cancelAllNotifs = function(){}; }catch(e){}
          try{ window.scheduleSarinaReminders = function(){}; }catch(e){}
          _set(role);
        }catch(e){}
        finally {
          try{ if (prevCancel) cancelAllNotifs = prevCancel; }catch(e){}
          try{ if (prevSched) scheduleSarinaReminders = prevSched; }catch(e){}
          try{ window.cancelAllNotifs = prevWinCancel; }catch(e){}
          try{ window.scheduleSarinaReminders = prevWinSched; }catch(e){}
        }
      } else {
        try{ if (typeof render === 'function') render(); }catch(e){}
      }
      ensureOverlay();
    };
    wrapped.__role45 = true;
    setDeviceRole = wrapped;
  }

  function injectSettingsButton(){
    try{
      if (getRole() !== 'parent' && !(typeof isParent !== 'undefined' && isParent)) return;
      var main = document.querySelector('main');
      if (!main) return;
      if (document.getElementById('changeDeviceRoleBtn')) return;
      var box = document.createElement('section');
      box.className = 'card';
      box.id = 'changeDeviceRoleCard';
      box.style.marginTop = '12px';
      box.innerHTML = '<div class="card-h"><h2>\ud83d\udcf1 \u0646\u0648\u0639 \u0627\u06cc\u0646 \u062f\u0633\u062a\u06af\u0627\u0647</h2></div>'
        +'<p class="muted" style="margin:0 0 10px">\u0627\u0644\u0627\u0646: <b>'+(getRole()==='parent'?'\u06af\u0648\u0634\u06cc \u0648\u0627\u0644\u062f\u06cc\u0646':'\u062a\u0628\u0644\u062a \u0633\u0627\u0631\u06cc\u0646\u0627')+'</b></p>'
        +'<button type="button" class="btn" id="changeDeviceRoleBtn" style="width:100%">\u062a\u063a\u06cc\u06cc\u0631 \u0628\u0647 \u062a\u0628\u0644\u062a \u0633\u0627\u0631\u06cc\u0646\u0627 / \u0648\u0627\u0644\u062f\u06cc\u0646</button>';
      if ((typeof view !== 'undefined' && view === 'settings') || (main.innerHTML && main.innerHTML.indexOf('\u062a\u0646\u0638\u06cc\u0645\u0627\u062a') >= 0)) {
        main.appendChild(box);
      }
    }catch(e){}
  }

  document.addEventListener('click', function(e){
    var t = e.target;
    if (!t) return;
    if (!getRole()) {
      var inPick = t.closest && t.closest('#rolePickBackdrop');
      var isPick = t.closest && t.closest('[data-act="pick-role"]');
      if (inPick && !isPick) {
        e.preventDefault(); e.stopPropagation();
        return;
      }
    }
    if (t.id === 'changeDeviceRoleBtn' || (t.closest && t.closest('#changeDeviceRoleBtn'))) {
      e.preventDefault();
      e.stopPropagation();
      var cur = getRole();
      var next = cur === 'parent' ? 'child' : 'parent';
      var msg = next === 'child'
        ? '\u0627\u06cc\u0646 \u062f\u0633\u062a\u06af\u0627\u0647 \u00ab\u062a\u0628\u0644\u062a \u0633\u0627\u0631\u06cc\u0646\u0627\u00bb \u0634\u0648\u062f\u061f\n\u0646\u0648\u062a\u06cc\u0641 \u062a\u0634\u0648\u06cc\u0642\u06cc \u0641\u0642\u0637 \u0627\u06cc\u0646\u062c\u0627 \u0645\u06cc\u200c\u0622\u06cc\u062f.'
        : '\u0627\u06cc\u0646 \u062f\u0633\u062a\u06af\u0627\u0647 \u00ab\u06af\u0648\u0634\u06cc \u0648\u0627\u0644\u062f\u06cc\u0646\u00bb \u0634\u0648\u062f\u061f\n\u0646\u0648\u062a\u06cc\u0641 \u062a\u0634\u0648\u06cc\u0642\u06cc \u0642\u0637\u0639 \u0645\u06cc\u200c\u0634\u0648\u062f.';
      if (!confirm(msg)) return;
      if (typeof setDeviceRole === 'function') setDeviceRole(next);
      else commitRole(next);
      try{ showToast(next === 'child' ? '\u062a\u0628\u0644\u062a \u0633\u0627\u0631\u06cc\u0646\u0627 \u0634\u062f \ud83e\udd84' : '\u062d\u0627\u0644\u062a \u0648\u0627\u0644\u062f\u06cc\u0646'); }catch(e){}
      ensureOverlay();
      return;
    }
    var btn = t.closest ? t.closest('[data-act="pick-role"]') : null;
    if (btn) {
      var r = normalizeRole(btn.getAttribute('data-r'));
      if (r === 'child' || r === 'parent') {
        e.preventDefault(); e.stopPropagation();
        if (typeof setDeviceRole === 'function') setDeviceRole(r);
        else commitRole(r);
        ensureOverlay();
      }
    }
  }, true);

  function patchRender(){
    if (typeof render !== 'function' || render.__role45) return;
    var _r = render;
    render = function(){
      forcePickerIfNeeded();
      var out = _r.apply(this, arguments);
      setTimeout(function(){ ensureOverlay(); injectSettingsButton(); }, 30);
      return out;
    };
    render.__role45 = true;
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
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  }

  window.__rolePicker45api = {
    getRole: getRole,
    setRole: setRoleRaw,
    commitRole: commitRole,
    normalizeRole: normalizeRole,
    forcePickerIfNeeded: forcePickerIfNeeded,
    applyRoleSideEffects: applyRoleSideEffects
  };

  console.log('role-picker-v45.5 active (no double side-effect), role=', getRole() || '(none)');
})();
