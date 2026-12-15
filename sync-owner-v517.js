/* sync-owner-v517 — STEP5 single pull owner flag (load early)
 * Must run BEFORE sync-fix / sync-core / sync-unified boot loops.
 * Actual pull loop lives in stable-core-v94 only.
 */
(function(){
  if (window.__syncOwner517) return;
  window.__syncOwner517 = true;
  // Existing guards already checked by sync-core / sync-unified / sync-fix
  window.__SARINA_V5_SYNC_OWNER = true;
  window.__PHASE_A_STABLE = true;
  window.__SARINA_STABLE_PULL_OWNER = true;
  console.log('sync-owner-v517: single pull owner claimed');
})();
