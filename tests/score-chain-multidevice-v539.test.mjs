import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import vm from 'node:vm';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const ledgerSrc = readFileSync(join(root, 'score-ledger-v97.js'), 'utf8');

function makeDay(done, missed, pos, neg){
  return { done, missed, pos, neg };
}

function bootDevice(seed){
  const store = {};
  const today = seed.today || '2026-12-18';
  const stats = seed.stats || {};
  const S = {
    days: seed.days || {},
    bonusByDay: seed.bonusByDay || {},
    bonusMeta: seed.bonusMeta || {},
    claims: seed.claims || [],
    posBehaviors: seed.posBehaviors || [],
    _fieldMeta: seed._fieldMeta || {},
    goal: seed.goal || 10
  };
  function rawScore(st){
    return (st.done||0)+(st.pos||0)-(st.missed||0)-(st.neg||0);
  }
  const ctx = {
    S,
    todayKey: () => today,
    addDays: (key, n) => {
      const d = new Date(key + 'T00:00:00Z');
      d.setUTCDate(d.getUTCDate() + n);
      return d.toISOString().slice(0, 10);
    },
    dayStats: (k) => ({ ...(stats[k] || { done:0, missed:0, pos:0, neg:0 }) }),
    score: (st) => rawScore(st) + (Number(st && st._bonus) || 0),
    setTimeout: () => 0,
    setInterval: () => 0,
    console: { log: () => {} },
    localStorage: {
      setItem(k,v){ store[k]=String(v); },
      getItem(k){ return store[k]||null; }
    }
  };
  ctx.score.__raw = rawScore;
  ctx.window = ctx;
  vm.createContext(ctx);
  vm.runInContext(ledgerSrc, ctx);
  return { ctx, S, store, stats, today };
}

function persist(device){
  const payload = JSON.stringify({
    days: device.S.days,
    bonusByDay: device.S.bonusByDay,
    bonusMeta: device.S.bonusMeta,
    claims: device.S.claims,
    goal: device.S.goal,
    _fieldMeta: device.S._fieldMeta
  });
  device.store['daftar-sarina-v9'] = payload;
  device.store['daftar-sarina-backup-v9'] = payload;
}

function restartFromStorage(device){
  const raw = device.store['daftar-sarina-v9'] || device.store['daftar-sarina-backup-v9'];
  const data = JSON.parse(raw);
  return bootDevice({
    today: device.today,
    stats: device.stats,
    days: data.days,
    bonusByDay: data.bonusByDay,
    bonusMeta: data.bonusMeta,
    claims: data.claims,
    goal: data.goal,
    _fieldMeta: data._fieldMeta
  });
}

test('chain: task+bonus then claim reduces spendable; restart keeps totals', () => {
  const stats = {
    '2026-12-18': makeDay(3, 0, 1, 0),
    '2026-12-17': makeDay(1, 0, 0, 0)
  };
  let d1 = bootDevice({
    today: '2026-12-18',
    stats,
    days: {
      '2026-12-18': { tasks: {}, notes: [], behaviors: {} },
      '2026-12-17': { tasks: {}, notes: [], behaviors: {} }
    },
    bonusByDay: { '2026-12-18': 2 },
    bonusMeta: { '2026-12-18': { v: 2, at: 100, eventId: 'b1' } },
    claims: []
  });
  assert.equal(d1.ctx.dayTotal('2026-12-18'), 6);
  const life = d1.ctx.lifetimeScore();
  assert.ok(life >= 6);
  assert.equal(d1.ctx.availablePoints(), life);
  const lifeBefore = d1.ctx.lifetimeScore();
  d1.S.claims.push({ id: 'claim-1', c: 3, at: 200 });
  const spendable = d1.ctx.availablePoints();
  assert.equal(spendable, Math.max(0, lifeBefore - 3));
  assert.equal(d1.ctx.lifetimeScore(), lifeBefore);
  persist(d1);
  const d2 = bootDevice({
    today: '2026-12-18',
    stats,
    days: d1.S.days,
    bonusByDay: JSON.parse(JSON.stringify(d1.S.bonusByDay)),
    bonusMeta: JSON.parse(JSON.stringify(d1.S.bonusMeta)),
    claims: JSON.parse(JSON.stringify(d1.S.claims))
  });
  assert.equal(d2.ctx.availablePoints(), spendable);
  assert.equal(d2.ctx.dayTotal('2026-12-18'), 6);
  const d1b = restartFromStorage(d1);
  assert.equal(d1b.ctx.availablePoints(), spendable);
  assert.equal(d1b.ctx.lifetimeScore(), lifeBefore);
});

test('bonus merge does not double-count same day on second device', () => {
  const stats = { '2026-12-18': makeDay(2, 0, 0, 0) };
  const d1 = bootDevice({
    today: '2026-12-18', stats,
    bonusByDay: { '2026-12-18': 5 },
    bonusMeta: { '2026-12-18': { v: 5, at: 50, eventId: 'same' } }
  });
  const d2 = bootDevice({
    today: '2026-12-18', stats,
    bonusByDay: { '2026-12-18': 5 },
    bonusMeta: { '2026-12-18': { v: 5, at: 50, eventId: 'same' } }
  });
  assert.equal(d1.ctx.dayTotal('2026-12-18'), 7);
  assert.equal(d2.ctx.dayTotal('2026-12-18'), 7);
  d2.S.bonusByDay = { ...d1.S.bonusByDay };
  d2.S.bonusMeta = { ...d1.S.bonusMeta };
  assert.equal(d2.ctx.dayTotal('2026-12-18'), 7);
});

test('backup key mirrors primary after persist for android restart path', () => {
  const d = bootDevice({
    today: '2026-12-18',
    stats: { '2026-12-18': makeDay(1, 0, 0, 0) },
    bonusByDay: {},
    claims: [{ id: 'c', c: 1 }]
  });
  persist(d);
  assert.ok(d.store['daftar-sarina-v9']);
  assert.equal(d.store['daftar-sarina-v9'], d.store['daftar-sarina-backup-v9']);
  delete d.store['daftar-sarina-v9'];
  const data = JSON.parse(d.store['daftar-sarina-backup-v9']);
  assert.equal(data.claims.length, 1);
});
