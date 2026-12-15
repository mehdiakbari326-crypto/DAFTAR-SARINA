/* sync-owner-v517 — STEP5 single PULL owner (load early)
 * Blocks parallel PULL loops in sync-fix / sync-core / sync-unified.
 * Does NOT own push: those modules still push after local edits.
 * Actual periodic pull: stable-core-v94 only.
 */
(function(){
  if (window.__syncOwner517) return;
  window.__syncOwner517 = true;
  window.__SARINA_V5_SYNC_OWNER = true;
  window.__PHASE_A_STABLE = true;
  window.__SARINA_STABLE_PULL_OWNER = true;
  console.log('sync-owner-v517: single PULL owner (push remains active)');
})();
