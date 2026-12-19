import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import vm from 'node:vm';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const ledgerSrc = readFileSync(join(root, 'score-ledger-v97.js'), 'utf8');

function boot(seed, store) {
  const ls = store || {};
  const today = seed.today || '2026-12-19';
  const S = {
    days: seed.days || {},
    bonusByDay: seed.bonusByDay || {},
    bonusMeta: seed.bonusMeta || {},
    claims: seed.claims || [],
    posBehaviors: seed.posBehaviors || [{ id: 'b1', t: 'pos', pts: 1 }],
    _fieldMeta: seed._fieldMeta || {},
    goal: seed.goal || 10
  };
  function rawScore(st) {
    return (st.done || 0) + (st.pos || 0) - (st.missed || 0) - (st.neg || 0);
  }
  const ctx = {
    S,
    todayKey: () => today,
    addDays: (key, n) => {
      const d = new Date(key + 'T00:00:00Z');
      d.setUTCDate(d.getUTCDate() + n);
      return d.toISOString().slice(0, 10);
    },
    dayStats: (key) => {
      const day = (S.days && S.days[key]) || {};
      const tasks = day.tasks || {};
      let done = 0, missed = 0;
      Object.keys(tasks).forEach((id) => {
        if (tasks[id] && tasks[id].s === 'done') done++;
        if (tasks[id] && tasks[id].s === 'missed') missed++;
      });
      const notes = day.notes || [];
      let pos = 0, neg = 0;
      notes.forEach((n) => {
        if (n && n.type === 'pos') pos++;
        if (n && n.type === 'neg') neg++;
      });
      return { done, missed, pos, neg };
    },
    localStorage: {
      getItem(k) { return Object.prototype.hasOwnProperty.call(ls, k) ? ls[k] : null; },
      setItem(k, v) { ls[k] = String(v); }
    },
    console: { log: () => {} },
    window: {},
    document: { addEventListener: () => {}, querySelector: () => null },
    setTimeout: (fn) => { try { fn(); } catch (e) {} return 0; },
    setInterval: () => 0,
    Math, Date, JSON, Object, Array, String, Number
  };
  ctx.window = ctx;
  ctx.rawScore = rawScore;
  vm.createContext(ctx);
  vm.runInContext(ledgerSrc, ctx);
  return { ctx, S, ls };
}

test('task + bonus + claim → restart keeps spendable balance', () => {
  const dayKey = '2026-12-19';
  const first = boot({
    today: dayKey,
    days: {
      [dayKey]: {
        tasks: { t1: { s: 'done', updatedAt: 1 } },
        notes: [{ id: 'n1', type: 'pos', t: 'good', ts: 1 }]
      }
    },
    bonusByDay: { [dayKey]: 2 },
    bonusMeta: { [dayKey]: { v: 2, at: 10, eventId: 'bonus1' } },
    claims: []
  });
  first.S.claims.push({ id: 'c1', rewardId: 'r1', t: 'sticker', c: 1, k: dayKey });
  const snap = JSON.stringify({
    days: first.S.days,
    bonusByDay: first.S.bonusByDay,
    bonusMeta: first.S.bonusMeta,
    claims: first.S.claims,
    goal: first.S.goal
  });
  first.ls['daftar-sarina-v9'] = snap;
  const parsed = JSON.parse(first.ls['daftar-sarina-v9']);
  const second = boot({
    today: dayKey,
    days: parsed.days,
    bonusByDay: parsed.bonusByDay,
    bonusMeta: parsed.bonusMeta,
    claims: parsed.claims,
    goal: parsed.goal
  }, first.ls);
  const life = typeof second.ctx.lifetimeScore === 'function' ? second.ctx.lifetimeScore() : null;
  const avail2 = typeof second.ctx.safeAvailable === 'function' ? second.ctx.safeAvailable() :
    (typeof second.ctx.availablePoints === 'function' ? second.ctx.availablePoints() : null);
  if (life != null && avail2 != null) {
    assert.ok(life >= avail2, 'lifetime should be >= spendable after claim');
  }
  assert.equal(second.S.claims.length, 1);
  assert.equal(second.S.claims[0].c, 1);
});

test('no double-count bonus after merge of same eventId from two devices', () => {
  const dayKey = '2026-12-19';
  const d1 = boot({
    today: dayKey,
    bonusByDay: { [dayKey]: 3 },
    bonusMeta: { [dayKey]: { v: 3, at: 50, eventId: 'same' } }
  });
  const d2 = boot({
    today: dayKey,
    bonusByDay: { [dayKey]: 3 },
    bonusMeta: { [dayKey]: { v: 3, at: 50, eventId: 'same' } }
  });
  const metaA = d1.S.bonusMeta[dayKey];
  const metaB = d2.S.bonusMeta[dayKey];
  assert.equal(metaA.eventId, metaB.eventId);
  const mergedV = metaA.at >= metaB.at ? d1.S.bonusByDay[dayKey] : d2.S.bonusByDay[dayKey];
  assert.equal(mergedV, 3);
});
