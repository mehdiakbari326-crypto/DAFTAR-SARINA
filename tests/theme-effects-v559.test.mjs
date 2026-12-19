import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const effects = readFileSync(join(root, 'theme-effects-v558.js'), 'utf8');
const custom = readFileSync(join(root, 'theme-custom-v547.js'), 'utf8');

test('effects is bridge only — no own DECOR_BG layer creation', () => {
  assert.match(effects, /bridge only|visualOnly/);
  assert.doesNotMatch(effects, /var DECOR_BG\s*=/);
  assert.doesNotMatch(effects, /themeDecorLayer/);
  assert.match(effects, /__themeCustom547api/);
});

test('custom is sole visual engine with z-index 0 behind app', () => {
  assert.match(custom, /function applyVisual/);
  assert.match(custom, /themeDecorLayer/);
  assert.match(custom, /z-index:0/);
  assert.match(custom, /insertBefore\(layer/);
  assert.match(custom, /theme-decor[\s\S]{0,120}setPref\('decor'/);
  assert.match(custom, /theme-anim[\s\S]{0,120}setPref\('anim'/);
});

test('boot path is visualOnly — no metadata write in effects timers', () => {
  assert.match(effects, /setTimeout\(visualOnly/);
  assert.doesNotMatch(effects, /setTimeout\(function\(\)\{\s*applyEffects/);
  const vo = effects.match(/function visualOnly[\s\S]{0,400}/);
  assert.ok(vo);
  assert.doesNotMatch(vo[0], /_fieldMeta/);
});

test('setPref schedules persist with saveProfile path', () => {
  assert.match(custom, /function setPref/);
  assert.match(custom, /schedulePersist/);
  assert.match(custom, /function writePrefs/);
  assert.match(custom, /saveProfile/);
});

test('real merge-v5 themePrefs conflict uses fieldMeta', async () => {
  const mod = await import(join(root, 'cloudflare/merge-v5.mjs'));
  const merge = mod.mergeFamily;
  assert.ok(typeof merge === 'function', 'mergeFamily exported');

  const local = {
    theme: 'princess',
    themePrefs: { decor: 'none', anim: 'low', accent: '', bg: '', radius: 16 },
    _fieldMeta: {
      theme: { at: 1000, eventId: 'theme-princess' },
      themePrefs: { at: 1000, eventId: 'tp-a' }
    },
    days: {}, tasks: [], rewards: [], claims: [], healthItems: [],
    posBehaviors: [], negBehaviors: [], pendingChanges: []
  };
  const remote = {
    theme: 'ocean',
    themePrefs: { decor: 'stars', anim: 'high', accent: '#0EA5E9', bg: '', radius: 16 },
    _fieldMeta: {
      theme: { at: 2000, eventId: 'theme-ocean' },
      themePrefs: { at: 2000, eventId: 'tp-b' }
    },
    days: {}, tasks: [], rewards: [], claims: [], healthItems: [],
    posBehaviors: [], negBehaviors: [], pendingChanges: []
  };

  const out = merge(local, remote);
  assert.equal(out.theme, 'ocean');
  assert.equal(out.themePrefs.decor, 'stars');
  assert.equal(out.themePrefs.anim, 'high');

  const out2 = merge(remote, local);
  assert.equal(out2.theme, 'ocean');
  assert.equal(out2.themePrefs.decor, 'stars');
});
