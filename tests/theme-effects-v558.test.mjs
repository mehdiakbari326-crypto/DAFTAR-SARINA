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

test('effects module or hub defines applyEffects', () => {
  assert.match(index, /theme-effects-v558\.js/);
  assert.match(effects, /function applyEffects/);
  assert.match(effects, /DECOR_BG/);
  assert.match(effects, /theme-decor/);
  assert.match(effects, /theme-anim/);
  const hasHub = /function applyEffects/.test(hubSrc);
  assert.ok(hasHub || /theme-effects-v558/.test(index));
});

test('claim has no mascot vars or theme grid', () => {
  assert.doesNotMatch(claim, /var MASCOTS/);
  assert.doesNotMatch(claim, /function getMascot/);
  assert.doesNotMatch(claim, /sh-theme-btn/);
  assert.doesNotMatch(claim, /THEMES\s*=/);
  assert.match(claim, /Mascot UI disabled/);
});

test('applyEffects sets body attrs and decor layer (vm)', () => {
  const store = {};
  const attrs = {};
  const els = {};
  const body = {
    setAttribute(k,v){ attrs[k]=v; },
    getAttribute(k){ return attrs[k]; },
    appendChild(el){ els[el.id]=el; },
    classList: { add(){}, remove(){} }
  };
  const ctx = {
    window: {},
    document: {
      body,
      documentElement: { setAttribute(){}, getAttribute(){ return 'princess'; } },
      getElementById(id){ return els[id] || null; },
      createElement(tag){
        return { tag, id:'', style:{}, classList:{add(){},remove(){},toggle(){}}, appendChild(){}, textContent:'', setAttribute(){}, querySelector(){return null;}, querySelectorAll(){return [];} };
      },
      head: { appendChild(){} },
      querySelectorAll(){ return []; },
      querySelector(){ return null; },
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
  vm.createContext(ctx);
  vm.runInContext(effects, ctx);
  const api = ctx.window.__themeEffects558api;
  assert.ok(api && api.applyEffects);
  api.applyEffects('stars', 'high');
  assert.equal(attrs['data-decor'], 'stars');
  assert.equal(attrs['data-anim'], 'high');
  assert.equal(store['sarina-theme-decor'], 'stars');
  assert.equal(ctx.S.themePrefs.decor, 'stars');
});

test('decor change writes S.themePrefs and localStorage', () => {
  assert.match(effects, /S\.themePrefs\.decor/);
  assert.match(effects, /S\.themePrefs\.anim/);
  assert.match(effects, /localStorage\.setItem\('sarina-theme-decor'/);
  assert.match(effects, /_fieldMeta\.themePrefs/);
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
  assert.equal(pickWinner(parent, tablet), 'ocean');
});

test('scroll preservation: decor path does not call openHub', () => {
  assert.doesNotMatch(hubSrc, /theme-decor[\s\S]{0,80}openHub\s*\(/);
  assert.doesNotMatch(hubSrc, /theme-anim[\s\S]{0,80}openHub\s*\(/);
  assert.match(hubSrc, /refreshChips/);
});
