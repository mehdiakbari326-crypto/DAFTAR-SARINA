import test from 'node:test';
import assert from 'node:assert/strict';
import merge from '../sync-v5-merge.js';
import * as cf from '../cloudflare/merge-v5.mjs';

test('client mergeArray: string behavior + title tomb survives merge with cloud list', () => {
  const tombs = {
    posBehaviors: {
      'حذف‌شده': { _deleted: true, updatedAt: 50 },
      '@json:"حذف‌شده"': { _deleted: true, updatedAt: 50 }
    }
  };
  const got = merge.mergeArray(
    ['باقی', 'حذف‌شده'],
    ['حذف‌شده', 'ابری'],
    tombs,
    'posBehaviors'
  );
  assert.ok(!got.includes('حذف‌شده'));
  assert.ok(got.includes('باقی'));
  assert.ok(got.includes('ابری'));
});

test('worker mergeArray: string behavior + title tomb survives merge with cloud list', () => {
  const tombs = {
    negBehaviors: {
      'داد زدن': { _deleted: true, updatedAt: 9 },
      '@json:"داد زدن"': { _deleted: true, updatedAt: 9 }
    }
  };
  const got = cf.mergeArray(
    ['داد زدن', 'بی‌نظمی'],
    ['داد زدن'],
    tombs,
    'negBehaviors'
  );
  assert.deepEqual(got, ['بی‌نظمی']);
});

test('offline delete then reconnect: local tomb + stale cloud cannot revive task', () => {
  const local = {
    tasks: [{ id: 't2', title: 'ب', updatedAt: 5 }],
    _v5Tombstones: { tasks: { t1: { _deleted: true, updatedAt: 20, title: 'الف' }, 'الف': { _deleted: true, updatedAt: 20 } } },
    _updatedAt: 20
  };
  const restored = JSON.parse(JSON.stringify(local));
  const cloud = {
    tasks: [
      { id: 't1', title: 'الف', updatedAt: 10 },
      { id: 't2', title: 'ب', updatedAt: 5 }
    ],
    _updatedAt: 10
  };
  const tombs = merge.mergeTombstones(restored._v5Tombstones, cloud._v5Tombstones || {});
  const tasks = merge.mergeArray(restored.tasks, cloud.tasks, tombs, 'tasks');
  assert.ok(!tasks.find(x => x.id === 't1'));
  assert.ok(tasks.find(x => x.id === 't2'));
});

test('two divergent deletes: different task ids both remain tombstoned after merge', () => {
  const a = {
    tasks: [{ id: 'keep', title: 'K' }],
    _v5Tombstones: { tasks: { x: { _deleted: true, updatedAt: 1 } } }
  };
  const b = {
    tasks: [{ id: 'keep', title: 'K' }, { id: 'x', title: 'X' }],
    _v5Tombstones: { tasks: { y: { _deleted: true, updatedAt: 2 } } }
  };
  const tombs = merge.mergeTombstones(a._v5Tombstones, b._v5Tombstones);
  const tasks = merge.mergeArray(a.tasks, b.tasks, tombs, 'tasks');
  assert.ok(!tasks.find(t => t.id === 'x'));
  assert.ok(tombs.tasks.y);
  assert.ok(tombs.tasks.x);
  assert.ok(tasks.find(t => t.id === 'keep'));
});

test('worker family merge: concurrent behavior deletes on both devices', () => {
  const got = cf.mergeFamily(
    {
      posBehaviors: ['C'],
      _v5Tombstones: { posBehaviors: { A: { _deleted: true, updatedAt: 11 } } },
      _updatedAt: 11
    },
    {
      posBehaviors: ['A', 'C'],
      _v5Tombstones: { posBehaviors: { B: { _deleted: true, updatedAt: 12 } } },
      _updatedAt: 12
    }
  );
  assert.ok(!got.posBehaviors.includes('A'));
  assert.ok(!got.posBehaviors.includes('B'));
  assert.ok(got.posBehaviors.includes('C'));
});

test('scrubTaskFromDays semantics: only matching id removed from day map', () => {
  function scrubTaskFromDays(s, id){
    id = String(id);
    Object.keys(s.days).forEach(dk=>{
      const day=s.days[dk];
      if(day.tasks && typeof day.tasks==='object' && !Array.isArray(day.tasks)){
        if(Object.prototype.hasOwnProperty.call(day.tasks,id)) delete day.tasks[id];
      }
    });
  }
  const s={
    days:{
      d1:{ tasks:{ a:{s:'done'}, b:{s:'missed'} }, score:3 },
      d2:{ tasks:{ a:{s:'done'} }, score:1 }
    }
  };
  scrubTaskFromDays(s,'a');
  assert.equal(s.days.d1.tasks.a, undefined);
  assert.equal(s.days.d1.tasks.b.s, 'missed');
  assert.equal(s.days.d1.score, 3);
  assert.equal(s.days.d2.tasks.a, undefined);
  assert.equal(s.days.d2.score, 1);
});
