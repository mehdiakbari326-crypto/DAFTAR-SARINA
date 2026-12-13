/* Cloud endpoint — isolated v9 Worker; migrate only the known legacy v7 setting. */
window.CLOUD_API = 'https://sarina-daftar-v9.mehdiakbari326.workers.dev';
try {
  var savedCloud = localStorage.getItem('daftar-cloud-api');
  var legacyCloud = 'https://sarina-kv.mehdiakbari326.workers.dev';
  if (!savedCloud || String(savedCloud).replace(/\/+$/, '') === legacyCloud) {
    localStorage.setItem('daftar-cloud-api', window.CLOUD_API);
  }
} catch (e) {}
