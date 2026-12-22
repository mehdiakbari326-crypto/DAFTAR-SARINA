/* role-picker-v45.7: 5.14.77
 * Hard first-install Role Gate
 * - verified localStorage write
 * - focus trap / Escape blocked
 * - filter CSS (not user-filter)
 * - requireRole() central gate
 * - side effects only on real role change; no fragile global swap
 */
(function(){
  if (window.__rolePicker457) return;
  window.__rolePicker457 = true;

  var ROLE_KEY = 'daftar-device-role-v2';
  var LEGACY_KEYS = ['daftar-device-role', 'device-role', 'sarina-device-role', 'role'];
  var lastSideEffectRole = '';
  var lastSideEffectAt = 0;
  var lastSideEffectError = '';
  var gateObserver = null;
  var gateTimer = null;
  var bootDone = false;
  var watchStarted = false;

  function normalizeRole(r){
    r = String(r || '').trim().toLowerCase();
    if (r === 'parent' || r === 'parents' || r === 'mom' || r === 'dad' || r === 'mother' || r === 'father') return 'parent';
    if (r === 'child' || r === 'sarina' || r === 'kid' || r === 'tablet') return 'child';
    return '';
  }

  function storageGet(key){
    try{ return localStorage.getItem(key); }catch(e){ return null; }
  }
  function storageSet(key, val){
    try{
      localStorage.setItem(key, val);
      return storageGet(key) === String(val);
    }catch(e){ return false; }
  }
  function storageRemove(key){
    try{ localStorage.removeItem(key); }catch(e){}
  }

  function getRole(){
    try{
      var r = normalizeRole(storageGet(ROLE_KEY));
      if (r) return r;
      for (var i = 0; i < LEGACY_KEYS.length; i++) {
        r = normalizeRole(storageGet(LEGACY_KEYS[i]));
        if (r) {
          // migrate only if write succeeds
          if (storageSet(ROLE_KEY, r)) {
            for (var j = 0; j < LEGACY_KEYS.length; j++) storageRemove(LEGACY_KEYS[j]);
          }
          return r;
        }
      }
    }catch(e){}
    return '';
  }

  /** Central gate: returns role or '' */
  function requireRole(){
    return getRole();
  }

  function hasValidRole(){
    var r = getRole();
    return r === 'parent' || r === 'child';
  }

  /**
   * Persist role with verify-after-write.
   * Returns role string on success, '' on failure.
   * Legacy keys cleared only after successful primary write.
   */
  function setRoleRaw(role){
    role = normalizeRole(role);
    if (!role) return '';
    if (!storageSet(ROLE_KEY, role)) return '';
    // verify
    if (normalizeRole(storageGet(ROLE_KEY)) !== role) return '';
    for (var i = 0; i < LEGACY_KEYS.length; i++) storageRemove(LEGACY_KEYS[i]);
    return role;
  }

  function syncGlobals(role){
    try{
      if (!role) {
        deviceRole = '';
        showRolePicker = true;
        isParent = false;
      } else {
        deviceRole = role;
        showRolePicker = false;
        isParent = (role === 'parent');
      }
    }catch(e){}
  }

  function forcePickerIfNeeded(){
    syncGlobals(getRole());
  }

  function injectGateCss(){
    if (document.getElementById('roleGateCss45')) return;
    try{
      var s = document.createElement('style');
      s.id = 'roleGateCss45';
      s.textContent =
        'html[data-role-gate="1"] #app{pointer-events:none!important;filter:blur(2px);}' +
        'html[data-role-gate="1"] #rolePickBackdrop,' +
        'html[data-role-gate="1"] #rolePickBackdrop *{pointer-events:auto!important;}' +
        'html[data-role-gate="1"] #rolePickBackdrop{z-index:2147483000!important;position:fixed!important;inset:0!important;}' +
        'html[data-role-gate="1"] body{overflow:hidden!important;}';
      (document.head || document.documentElement).appendChild(s);
    }catch(e){}
  }

  function pickerHtml(){
    return '<div class="modal-backdrop" id="rolePickBackdrop" data-role-gate-ui="1" tabindex="-1" style="z-index:2147483000;position:fixed;inset:0;background:rgba(20,10,30,.82);display:flex;align-items:center;justify-content:center;padding:16px">'
      +'<div class="modal" role="dialog" aria-modal="true" aria-labelledby="rolePickTitle" style="text-align:center;max-width:340px;width:100%;margin:0;background:#fff;border-radius:20px;padding:22px 18px;box-shadow:0 20px 50px rgba(0,0,0,.3)">'
      +'<div style="font-size:48px;margin-bottom:8px" aria-hidden="true">\ud83d\udc9c</div>'
      +'<h3 id="rolePickTitle" style="margin:0 0 8px;font-size:18px">\u0627\u06cc\u0646 \u062f\u0633\u062a\u06af\u0627\u0647 \u0645\u0627\u0644 \u06a9\u06cc\u0633\u062a\u061f</h3>'
      +'<p class="muted" style="margin:0 0 16px;font-size:13px;line-height:1.6">\u0646\u0635\u0628 \u062c\u062f\u06cc\u062f: \u0642\u0628\u0644 \u0627\u0632 \u0634\u0631\u0648\u0639 \u062d\u062a\u0645\u0627\u064b \u0627\u0646\u062a\u062e\u0627\u0628 \u06a9\u0646\u06cc\u062f.</p>'
      +'<p id="rolePickError" style="display:none;color:#b91c1c;font-size:12px;margin:0 0 10px"></p>'
      +'<button type="button" class="btn" data-act="pick-role" data-r="child" style="width:100%;margin-bottom:10px;background:#2E9E6A;color:#fff;font-size:16px;padding:12px;border:0;border-radius:12px;cursor:pointer">\ud83d\udc67 \u062a\u0628\u0644\u062a \u0633\u0627\u0631\u06cc\u0646\u0627</button>'
      +'<p class="muted" style="font-size:11px;margin:0 0 14px">\u062a\u0634\u0648\u06cc\u0642 \u0648 \u06cc\u0627\u062f\u0622\u0648\u0631\u06cc \u2014 \u0641\u0642\u0637 \u0627\u06cc\u0646 \u062f\u0633\u062a\u06af\u0627\u0647</p>'
      +'<button type="button" class="btn" data-act="pick-role" data-r="parent" style="width:100%;font-size:16px;padding:12px;border:0;border-radius:12px;cursor:pointer;background:#3b82f6;color:#fff">\ud83d\udc68\u200d\ud83d\udc69\u200d\ud83d\udc67 \u06af\u0648\u0634\u06cc \u0648\u0627\u0644\u062f\u06cc\u0646</button>'
      +'<p class="muted" style="font-size:11px;margin:10px 0 0">\u062b\u0628\u062a \u0648 \u062a\u0623\u06cc\u06cc\u062f \u2014 \u0628\u062f\u0648\u0646 \u0646\u0648\u062a\u06cc\u0641 \u062a\u0634\u0648\u06cc\u0642\u06cc</p>'
      +'</div></div>';
  }

  function showStoreError(msg){
    try{
      var el = document.getElementById('rolePickError');
      if (el) { el.style.display = 'block'; el.textContent = msg || '\u0630\u062e\u06cc\u0631\u0647\u200c\u0633\u0627\u0632\u06cc \u0646\u0642\u0634 \u0646\u0627\u0645\u0648\u0641\u0642 \u0628\u0648\u062f. \u062f\u0648\u0628\u0627\u0631\u0647 \u062a\u0644\u0627\u0634 \u06a9\u0646\u06cc\u062f.'; }
      if (typeof showToast === 'function') showToast(msg || '\u062e\u0637\u0627 \u062f\u0631 \u0630\u062e\u06cc\u0631\u0647 \u0646\u0642\u0634');
    }catch(e){}
  }

  function lockBodyScroll(lock){
    try{
      if (lock) document.body.style.overflow = 'hidden';
      else document.body.style.overflow = '';
    }catch(e){}
  }

  function focusFirstPick(){
    try{
      var b = document.querySelector('#rolePickBackdrop [data-act="pick-role"]');
      if (b && b.focus) b.focus();
    }catch(e){}
  }

  function ensureOverlay(){
    try{
      injectGateCss();
      forcePickerIfNeeded();
      var role = getRole();
      if (role) {
        var old = document.getElementById('rolePickBackdrop');
        if (old && old.parentNode) old.parentNode.removeChild(old);
        lockBodyScroll(false);
        try{ document.documentElement.removeAttribute('data-role-gate'); }catch(e){}
        stopGateWatch();
        return;
      }
      try{ document.documentElement.setAttribute('data-role-gate', '1'); }catch(e){}
      lockBodyScroll(true);
      syncGlobals('');
      if (!document.getElementById('rolePickBackdrop')) {
        var wrap = document.createElement('div');
        wrap.innerHTML = pickerHtml();
        var node = wrap.firstChild;
        if (node) document.body.appendChild(node);
        setTimeout(focusFirstPick, 30);
      }
      startGateWatch();
    }catch(e){}
  }

  function startGateWatch(){
    if (watchStarted) return;
    watchStarted = true;
    if (!gateTimer) {
      gateTimer = setInterval(function(){
        if (hasValidRole()) { stopGateWatch(); ensureOverlay(); return; }
        if (!document.getElementById('rolePickBackdrop')) ensureOverlay();
        try{ document.documentElement.setAttribute('data-role-gate', '1'); }catch(e){}
      }, 500);
    }
    try{
      if (!gateObserver && typeof MutationObserver !== 'undefined' && document.body) {
        var scheduled = false;
        gateObserver = new MutationObserver(function(){
          if (hasValidRole()) return;
          if (scheduled) return;
          scheduled = true;
          setTimeout(function(){
            scheduled = false;
            if (!hasValidRole() && !document.getElementById('rolePickBackdrop')) ensureOverlay();
          }, 40);
        });
        gateObserver.observe(document.body, { childList: true, subtree: true });
      }
    }catch(e){}
  }

  function stopGateWatch(){
    watchStarted = false;
    if (gateTimer) { try{ clearInterval(gateTimer); }catch(e){} gateTimer = null; }
    if (gateObserver) { try{ gateObserver.disconnect(); }catch(e){} gateObserver = null; }
  }

  function applyRoleSideEffects(role){
    role = normalizeRole(role);
    if (!role) return false;
    if (role === lastSideEffectRole) return false;
    lastSideEffectRole = role;
    lastSideEffectAt = Date.now();
    lastSideEffectError = '';
    try{
      if (role === 'parent') {
        try{ isParent = true; }catch(e){}
        if (typeof cancelAllNotifs === 'function') cancelAllNotifs();
      } else {
        try{ isParent = false; }catch(e){}
        if (typeof scheduleSarinaReminders === 'function') scheduleSarinaReminders();
      }
    }catch(e){
      lastSideEffectError = String(e && e.message || e);
      try{ console.warn('role side-effect error', lastSideEffectError); }catch(err){}
    }
    return true;
  }

  function commitRole(role){
    role = normalizeRole(role);
    if (!role) return '';
    var saved = setRoleRaw(role);
    if (!saved) {
      showStoreError('\u0630\u062e\u06cc\u0631\u0647\u200c\u0633\u0627\u0632\u06cc \u0646\u0642\u0634 \u0646\u0627\u0645\u0648\u0641\u0642 \u0628\u0648\u062f');
      // do not half-apply globals / side effects
      return '';
    }
    syncGlobals(saved);
    applyRoleSideEffects(saved);
    ensureOverlay();
    return saved;
  }

  function patchSetRole(){
    var _set = (typeof setDeviceRole === 'function' && !setDeviceRole.__role45) ? setDeviceRole : null;
    var wrapped = function(role){
      var saved = commitRole(role);
      if (!saved) return '';
      // Call main app path WITHOUT re-triggering notif side effects via a flag
      if (_set) {
        var prev = window.__roleSideEffectSuppress;
        window.__roleSideEffectSuppress = true;
        try{ _set(saved); }catch(e){}
        window.__roleSideEffectSuppress = prev;
      } else {
        try{ if (typeof render === 'function') render(); }catch(e){}
      }
      ensureOverlay();
      return saved;
    };
    wrapped.__role45 = true;
    setDeviceRole = wrapped;
    try{ window.setDeviceRole = wrapped; }catch(e){}
  }

  // Guard globals if main app calls them during suppress
  function guardNotifFns(){
    try{
      if (typeof cancelAllNotifs === 'function' && !cancelAllNotifs.__roleGuard) {
        var _c = cancelAllNotifs;
        cancelAllNotifs = function(){
          if (window.__roleSideEffectSuppress) return;
          return _c.apply(this, arguments);
        };
        cancelAllNotifs.__roleGuard = true;
      }
      if (typeof scheduleSarinaReminders === 'function' && !scheduleSarinaReminders.__roleGuard) {
        var _s = scheduleSarinaReminders;
        scheduleSarinaReminders = function(){
          if (window.__roleSideEffectSuppress) return;
          return _s.apply(this, arguments);
        };
        scheduleSarinaReminders.__roleGuard = true;
      }
    }catch(e){}
  }

  function injectSettingsButton(){
    try{
      if (getRole() !== 'parent') return;
      var main = document.querySelector('main');
      if (!main || document.getElementById('changeDeviceRoleBtn')) return;
      var box = document.createElement('section');
      box.className = 'card';
      box.id = 'changeDeviceRoleCard';
      box.style.marginTop = '12px';
      box.innerHTML = '<div class="card-h"><h2>\ud83d\udcf1 \u0646\u0648\u0639 \u0627\u06cc\u0646 \u062f\u0633\u062a\u06af\u0627\u0647</h2></div>'
        +'<p class="muted" style="margin:0 0 10px">\u0627\u0644\u0627\u0646: <b>\u06af\u0648\u0634\u06cc \u0648\u0627\u0644\u062f\u06cc\u0646</b></p>'
        +'<button type="button" class="btn" id="changeDeviceRoleBtn" style="width:100%">\u062a\u063a\u06cc\u06cc\u0631 \u0646\u0642\u0634 \u062f\u0633\u062a\u06af\u0627\u0647</button>';
      if ((typeof view !== 'undefined' && view === 'settings') || (main.innerHTML && main.innerHTML.indexOf('\u062a\u0646\u0638\u06cc\u0645\u0627\u062a') >= 0)) {
        main.appendChild(box);
      }
    }catch(e){}
  }

  function isPickTarget(t){
    return !!(t && t.closest && t.closest('[data-act="pick-role"]'));
  }

  document.addEventListener('click', function(e){
    var t = e.target;
    if (!t) return;
    if (!hasValidRole()) {
      if (!isPickTarget(t)) {
        e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
        ensureOverlay();
        return;
      }
    }
    if (t.id === 'changeDeviceRoleBtn' || (t.closest && t.closest('#changeDeviceRoleBtn'))) {
      e.preventDefault(); e.stopPropagation();
      if (!hasValidRole()) return;
      var cur = getRole();
      var next = cur === 'parent' ? 'child' : 'parent';
      var msg = next === 'child'
        ? '\u062a\u0628\u0644\u062a \u0633\u0627\u0631\u06cc\u0646\u0627 \u0634\u0648\u062f\u061f'
        : '\u06af\u0648\u0634\u06cc \u0648\u0627\u0644\u062f\u06cc\u0646 \u0634\u0648\u062f\u061f';
      if (!confirm(msg)) return;
      if (typeof setDeviceRole === 'function') setDeviceRole(next);
      else commitRole(next);
      return;
    }
    var btn = t.closest ? t.closest('[data-act="pick-role"]') : null;
    if (btn) {
      var r = normalizeRole(btn.getAttribute('data-r'));
      if (r === 'child' || r === 'parent') {
        e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
        if (typeof setDeviceRole === 'function') setDeviceRole(r);
        else commitRole(r);
      }
    }
  }, true);

  document.addEventListener('touchstart', function(e){
    if (hasValidRole()) return;
    if (!isPickTarget(e.target)) {
      e.preventDefault(); e.stopPropagation();
      ensureOverlay();
    }
  }, { capture: true, passive: false });

  document.addEventListener('keydown', function(e){
    if (hasValidRole()) return;
    var key = e.key || e.code;
    // Block Escape, and trap Tab inside modal
    if (key === 'Escape' || key === 'Esc') {
      e.preventDefault(); e.stopPropagation();
      ensureOverlay();
      return;
    }
    if (key === 'Tab') {
      var root = document.getElementById('rolePickBackdrop');
      if (!root) { ensureOverlay(); e.preventDefault(); return; }
      var focusables = root.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
      if (!focusables.length) { e.preventDefault(); return; }
      var first = focusables[0];
      var last = focusables[focusables.length - 1];
      var active = document.activeElement;
      if (e.shiftKey) {
        if (active === first || !root.contains(active)) {
          e.preventDefault(); last.focus();
        }
      } else {
        if (active === last || !root.contains(active)) {
          e.preventDefault(); first.focus();
        }
      }
    }
  }, true);

  document.addEventListener('submit', function(e){
    if (!hasValidRole()) {
      e.preventDefault(); e.stopPropagation();
      ensureOverlay();
    }
  }, true);

  function patchRender(){
    if (typeof render !== 'function' || render.__role45) return;
    var _r = render;
    render = function(){
      forcePickerIfNeeded();
      var out = _r.apply(this, arguments);
      setTimeout(function(){ ensureOverlay(); injectSettingsButton(); }, 20);
      setTimeout(function(){ ensureOverlay(); }, 150);
      return out;
    };
    render.__role45 = true;
  }

  function patchPickerHtml(){
    try{
      window.rolePickerHtml = function(){
        forcePickerIfNeeded();
        if (hasValidRole()) return '';
        try{ showRolePicker = true; }catch(e){}
        return pickerHtml();
      };
    }catch(e){}
  }

  function boot(){
    if (bootDone) return;
    bootDone = true;
    injectGateCss();
    forcePickerIfNeeded();
    guardNotifFns();
    patchPickerHtml();
    patchSetRole();
    patchRender();
    ensureOverlay();
    setTimeout(ensureOverlay, 80);
    setTimeout(ensureOverlay, 300);
    setTimeout(ensureOverlay, 900);
    setTimeout(function(){ injectSettingsButton(); }, 500);
  }

  boot();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function(){ bootDone = false; boot(); });
  }
  try{ window.addEventListener('pageshow', function(){ ensureOverlay(); }); }catch(e){}

  window.__rolePicker45api = {
    getRole: getRole,
    requireRole: requireRole,
    hasValidRole: hasValidRole,
    setRole: setRoleRaw,
    commitRole: commitRole,
    normalizeRole: normalizeRole,
    forcePickerIfNeeded: forcePickerIfNeeded,
    applyRoleSideEffects: applyRoleSideEffects,
    ensureOverlay: ensureOverlay,
    lastSideEffectError: function(){ return lastSideEffectError; }
  };

  console.log('role-picker-v45.7 active (5.14.77 hard gate), role=', getRole() || '(none — GATE)');
})();
