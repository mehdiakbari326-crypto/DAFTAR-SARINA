/* parent-gate-v580: central Parent-only access control for management operations
 * Depends on role-picker-v45 API when available.
 * Blocks UI and direct function paths for Child / no-role.
 */
(function(){
  if (window.__parentGate580) return;
  window.__parentGate580 = true;

  var PARENT_ONLY_ACTS = {
    'del-task-perm': 1,
    'del-reward': 1,
    'del-health': 1,
    'del-pos-beh': 1,
    'del-neg-beh': 1,
    'approve-pending': 1,
    'reject-pending': 1,
    'edit-health': 1,
    'edit-pos-beh': 1,
    'edit-neg-beh': 1,
    'edit-task': 1,
    'edit-reward': 1,
    'add-task': 1,
    'add-reward': 1,
    'add-health': 1,
    'add-pos-beh': 1,
    'add-neg-beh': 1
  };

  function roleApi(){
    try{ return window.__rolePicker45api || null; }catch(e){ return null; }
  }

  function getRole(){
    var api = roleApi();
    if (api && typeof api.getRole === 'function') {
      try{ return api.getRole() || ''; }catch(e){}
    }
    try{
      var r = String(localStorage.getItem('daftar-device-role-v2') || '').toLowerCase();
      if (r === 'parent' || r === 'child') return r;
    }catch(e){}
    return '';
  }

  function requireParent(){
    var api = roleApi();
    if (api && typeof api.requireParent === 'function') {
      try{ return api.requireParent(); }catch(e){}
    }
    var role = getRole();
    if (role === 'parent') return { ok: true, role: 'parent', reason: '' };
    return { ok: false, role: role, reason: role ? 'wrong_role' : 'no_role' };
  }

  function assertParent(){
    var res = requireParent();
    if (!res.ok) {
      try{
        if (typeof showToast === 'function') {
          showToast(res.reason === 'no_role'
            ? '\u0627\u0628\u062a\u062f\u0627 \u0646\u0642\u0634 \u062f\u0633\u062a\u06af\u0627\u0647 \u0631\u0627 \u0627\u0646\u062a\u062e\u0627\u0628 \u06a9\u0646\u06cc\u062f'
            : '\u0641\u0642\u0637 \u0648\u0627\u0644\u062f\u06cc\u0646 \u0645\u062c\u0627\u0632 \u0628\u0647 \u0627\u06cc\u0646 \u0639\u0645\u0644\u06cc\u0627\u062a \u0647\u0633\u062a\u0646\u062f');
        }
      }catch(e){}
      return false;
    }
    return 'parent';
  }

  function isParentOnlyAct(act){
    return !!(act && PARENT_ONLY_ACTS[act]);
  }

  /** Wrap a function so it only runs for Parent */
  function guardFn(fn, name){
    if (typeof fn !== 'function') return fn;
    if (fn.__parentGate580) return fn;
    var wrapped = function(){
      if (assertParent() !== 'parent') return undefined;
      return fn.apply(this, arguments);
    };
    wrapped.__parentGate580 = true;
    wrapped.__guardedName = name || '';
    return wrapped;
  }

  function installApiGuards(){
    try{
      // early-delete API
      if (window.__earlyDeleteApi) {
        var ed = window.__earlyDeleteApi;
        if (typeof ed.delById === 'function' && !ed.delById.__parentGate580) {
          ed.delById = guardFn(ed.delById, 'delById');
        }
        if (typeof ed.delBeh === 'function' && !ed.delBeh.__parentGate580) {
          ed.delBeh = guardFn(ed.delBeh, 'delBeh');
        }
      }
      if (typeof window.__hardDeleteHandle === 'function' && !window.__hardDeleteHandle.__parentGate580) {
        window.__hardDeleteHandle = guardFn(window.__hardDeleteHandle, '__hardDeleteHandle');
      }
      // item-purge API
      if (window.__itemPurge552api) {
        var ip = window.__itemPurge552api;
        if (typeof ip.hardDelete === 'function' && !ip.hardDelete.__parentGate580) {
          ip.hardDelete = guardFn(ip.hardDelete, 'hardDelete');
        }
        if (typeof ip.markDead === 'function' && !ip.markDead.__parentGate580) {
          ip.markDead = guardFn(ip.markDead, 'markDead');
        }
      }
      // approve globals
      if (typeof window.approvePending === 'function' && !window.approvePending.__parentGate580) {
        window.approvePending = guardFn(window.approvePending, 'approvePending');
      }
      if (typeof approvePending === 'function' && !approvePending.__parentGate580) {
        try{ approvePending = guardFn(approvePending, 'approvePending'); }catch(e){}
      }
      if (typeof window.rejectPending === 'function' && !window.rejectPending.__parentGate580) {
        window.rejectPending = guardFn(window.rejectPending, 'rejectPending');
      }
    }catch(e){}
  }

  // Capture-phase UI gate (before other handlers)
  document.addEventListener('click', function(e){
    try{
      var t = e.target && e.target.closest && e.target.closest('[data-act]');
      if (!t) return;
      var a = t.getAttribute('data-act');
      if (!isParentOnlyAct(a)) return;
      if (assertParent() === 'parent') return;
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
    }catch(err){}
  }, true);

  document.addEventListener('submit', function(e){
    try{
      var form = e.target;
      if (!form) return;
      var act = form.getAttribute && form.getAttribute('data-act');
      if (!act && form.querySelector) {
        var btn = form.querySelector('[data-act]');
        if (btn) act = btn.getAttribute('data-act');
      }
      if (!isParentOnlyAct(act)) return;
      if (assertParent() === 'parent') return;
      e.preventDefault();
      e.stopPropagation();
    }catch(err){}
  }, true);

  // Install guards as modules load
  installApiGuards();
  var n = 0;
  (function boot(){
    installApiGuards();
    if (++n < 40) setTimeout(boot, 200);
  })();
  setInterval(installApiGuards, 5000);

  window.__parentGate = {
    requireParent: requireParent,
    assertParent: assertParent,
    guardFn: guardFn,
    isParentOnlyAct: isParentOnlyAct,
    getRole: getRole,
    PARENT_ONLY_ACTS: PARENT_ONLY_ACTS
  };

  console.log('parent-gate-v580 active');
})();
