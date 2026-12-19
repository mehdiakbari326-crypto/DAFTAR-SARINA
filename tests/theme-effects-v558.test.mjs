import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import vm from 'node:vm';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const hubSrc = readFileSync(join(root, 'theme-hub-v546.js'), 'utf8');
const claim = readFileSync(join(root, 'theme-claim-v47.js'), 'utf8');
const mgr = readFileSync(join(root, 'theme-manager-v554.js'), 'utf8');
const effects = readFileSync(join(root, 'theme-effects-v558.js'), 'utf8');
const index = readFileSync(join(root, 'index.html'), 'utf8');
const custom = readFileSync(join(root, 'theme-custom-v547.js'), 'utf8');

test('effects module loaded as bridge', () => {
  assert.match(index, /theme-effects-v558\.js/);
  assert.match(effects, /__themeEffects558api/);
  assert.match(effects, /visualOnly|__themeCustom547api/);
});

test('claim has no mascot vars or theme grid', () => {
  assert.doesNotMatch(claim, /var MASCOTS/);
  assert.doesNotMatch(claim, /function getMascot/);
  assert.doesNotMatch(claim, /sh-theme-btn/);
  assert.doesNotMatch(claim, /THEMES\s*=/);
  assert.match(claim, /Mascot UI disabled/);
});

test('applyEffects delegates to custom setPref (vm)', () => {
  const store = {};
  const attrs = {};
  const ctx = {
    window: {},
    document: {
      body: { setAttribute(){}, classList:{add(){},remove(){}}, appendChild(){}, insertBefore(){} },
      documentElement: { setAttribute(){} },
      getElementById(){ return null; },
      createElement(){ return { style:{}, id:'' }; },
      head: { appendChild(){} },
      querySelectorAll(){ return []; },
      addEventListener(){}
    },
    localStorage: {
      getItem(k){ return store[k]||null; },
      setItem(k,v){ store[k]=String(v); },
      removeItem(k){ delete store[k]; }
    },
    setTimeout(fn){ try{fn();}catch(e){} return 0; },
    console: { log(){} },
    S: { theme: 'ocean', themePrefs: {} }
  };
  ctx.window.document = ctx.document;
  ctx.window.S = ctx.S;
  ctx.window.__themeCustom547api = {
    setPref(k,v){
      if (!ctx.S.themePrefs) ctx.S.themePrefs = {};
      ctx.S.themePrefs[k]=v;
      store['sarina-theme-'+k]=v;
      attrs['data-'+k]=v;
    },
    applyVisual(p){
      if (p) {
        attrs['data-decor']=p.decor||'none';
        attrs['data-anim']=p.anim||'low';
      }
    },
    readPrefs(){ return ctx.S.themePrefs || { decor:'none', anim:'low' }; }
  };
  vm.createContext(ctx);
  vm.runInContext(effects, ctx);
  const api = ctx.window.__themeEffects558api;
  assert.ok(api && api.applyEffects);
  api.applyEffects('stars', 'high');
  assert.equal(store['sarina-theme-decor'], 'stars');
  assert.equal(ctx.S.themePrefs.decor, 'stars');
});

test('decor change goes through custom setPref/writePrefs', () => {
  assert.match(custom, /S\.themePrefs/);
  assert.match(custom, /localStorage\.setItem\('sarina-theme-decor'/);
  assert.match(custom, /_fieldMeta\.themePrefs/);
  assert.match(custom, /schedulePersist/);
});

test('sole open owner is manager', () => {
  assert.match(mgr, /openHubOnce/);
  assert.match(mgr, /__themeHubOpenCount/);
  assert.doesNotMatch(hubSrc, /__themeHubOpenCount/);
});

test('local-remote theme field meta shape for conflict', () => {
  function pickWinner(local, remote){
    const lm = (local._fieldMeta && local._fieldMeta.theme) || { at: 0 };
    const rm = (remote._fieldMeta && remote._fieldMeta.theme) || { at: 0 };
    if (rm.at > lm.at) return remote.theme;
    if (lm.at > rm.at) return local.theme;
    const le = (lm.eventId||'');
    const re = (rm.eventId||'');
    return re > le ? remote.theme : local.theme;
  }
  const parent = { theme: 'ocean', _fieldMeta: { theme: { at: 2000, eventId: 'theme-ocean' } } };
  const tablet = { theme: 'princess', _fieldMeta: { theme: { at: 1000, eventId: 'theme-princess' } } };
  assert.equal(pickWinner(tablet, parent), 'ocean');
});

test('scroll preservation: decor path does not call openHub', () => {
  assert.doesNotMatch(hubSrc, /theme-decor[\s\S]{0,80}openHub\s*\(/);
  assert.doesNotMatch(hubSrc, /theme-anim[\s\S]{0,80}openHub\s*\(/);
  assert.match(hubSrc, /refreshChips/);
});
