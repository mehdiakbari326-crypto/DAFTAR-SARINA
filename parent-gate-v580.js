/* parent-gate-v580.1 (5.14.81): central Parent-only access control
 * Property traps protect mutation APIs as soon as they are assigned —
 * authorization must not depend only on delayed polling.
 */
(function(){
  if (window.__parentGate580v1) return;
  window.__parentGate580v1 = true;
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
    'add-neg-beh': 1,
    'change-pin': 1,
    'toggle-device-role': 1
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
      try{ return api.requireParent(); }catch(e){ return { ok: false, role: '', reason: 'auth_error' }; }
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

  function guardFn(fn, name){
    if (typeof fn !== 'function') return fn;
    if (fn.__parentGate580) return fn;
    var wrapped = function(){
      if (assertParent() !== 'parent') return undefined;
      return fn.apply(this, arguments);
    };
    wrapped.__parentGate580 = true;
    wrapped.__guardedName = name || '';
    try{ wrapped.__orig = fn; }catch(e){}
    return wrapped;
  }

  function guardApiObject(api, keys){
    if (!api || typeof api !== 'object') return api;
    if (api.__pg580obj) return api;
    keys.forEach(function(k){
      if (typeof api[k] === 'function' && !api[k].__parentGate580) {
        api[k] = guardFn(api[k], k);
      }
    });
    api.__pg580obj = true;
    return api;
  }

  function installApiGuards(){
    try{
      if (window.__earlyDeleteApi) {
        guardApiObject(window.__earlyDeleteApi, ['delById', 'delBeh', 'tomb']);
      }
      if (typeof window.__hardDeleteHandle === 'function' && !window.__hardDeleteHandle.__parentGate580) {
        window.__hardDeleteHandle = guardFn(window.__hardDeleteHandle, '__hardDeleteHandle');
      }
      if (window.__itemPurge552api) {
        guardApiObject(window.__itemPurge552api, ['hardDelete', 'markDead']);
      }
      if (typeof window.approvePending === 'function' && !window.approvePending.__parentGate580) {
        window.approvePending = guardFn(window.approvePending, 'approvePending');
      }
      if (typeof window.rejectPending === 'function' && !window.rejectPending.__parentGate580) {
        window.rejectPending = guardFn(window.rejectPending, 'rejectPending');
      }
    }catch(e){}
  }

  function trapWindowProp(name, onSet){
    try{
      var cur = window[name];
      var held = cur;
      Object.defineProperty(window, name, {
        configurable: true,
        enumerable: true,
        get: function(){ return held; },
        set: function(v){
          held = onSet ? onSet(v) : v;
          try{ installApiGuards(); }catch(e){}
        }
      });
      if (cur !== undefined) {
        held = onSet ? onSet(cur) : cur;
      }
    }catch(e){}
  }

  trapWindowProp('__itemPurge552api', function(api){
    return guardApiObject(api, ['hardDelete', 'markDead']);
  });
  trapWindowProp('__earlyDeleteApi', function(api){
    return guardApiObject(api, ['delById', 'delBeh', 'tomb']);
  });
  trapWindowProp('__hardDeleteHandle', function(fn){
    return typeof fn === 'function' ? guardFn(fn, '__hardDeleteHandle') : fn;
  });
  trapWindowProp('approvePending', function(fn){
    return typeof fn === 'function' ? guardFn(fn, 'approvePending') : fn;
  });
  trapWindowProp('rejectPending', function(fn){
    return typeof fn === 'function' ? guardFn(fn, 'rejectPending') : fn;
  });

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

  installApiGuards();
  var n = 0;
  (function boot(){
    installApiGuards();
    if (++n < 20) setTimeout(boot, 100);
  })();
  setInterval(installApiGuards, 15000);

  window.__parentGate = {
    requireParent: requireParent,
    assertParent: assertParent,
    guardFn: guardFn,
    isParentOnlyAct: isParentOnlyAct,
    getRole: getRole,
    installApiGuards: installApiGuards,
    PARENT_ONLY_ACTS: PARENT_ONLY_ACTS
  };

  console.log('parent-gate-v580.1 active (5.14.81 traps)');
})();
