import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const source = fs.readFileSync(new URL('../task-integrity-v98.js', import.meta.url), 'utf8');

function boot(tasks) {
  const handlers = [];
  let saves = 0;
  let pushes = 0;
  let renders = 0;
  let id = 0;
  const S = { tasks, days: {} };
  const window = {
    S,
    __sarinaSync: { push() { pushes++; return Promise.resolve(true); } },
    render() { renders++; },
  };
  const document = {
    addEventListener(name, fn, capture) { handlers.push({name, fn, capture}); },
  };
  const context = {
    window, document, S,
    uid() { return 'repaired-' + (++id); },
    lsSave() { saves++; },
    setTimeout(fn) { fn(); return 1; },
    clearTimeout() {},
    setInterval() {},
    Promise, console,
  };
  vm.runInNewContext(source, context);
  return {S, handlers, get saves(){return saves;}, get pushes(){return pushes;}, get renders(){return renders;}, window};
}

test('duplicate and missing task IDs are repaired without changing unique IDs', () => {
  const app = boot([
    {id:'same', title:'اول'},
    {id:'same', title:'دوم'},
    {title:'سوم'},
    {id:'unique', title:'چهارم'},
  ]);
  const ids = app.S.tasks.map(x => x.id);
  assert.equal(new Set(ids).size, 4);
  assert.equal(ids[0], 'same');
  assert.equal(ids[3], 'unique');
  assert.equal(app.saves, 1);
});

test('unique task IDs are not rewritten on repeated normalization', () => {
  const app = boot([{id:'a',title:'الف'},{id:'b',title:'ب'}]);
  assert.equal(app.window.__taskIntegrity98.normalizeTasks(), false);
  assert.equal(app.saves, 0);
});

test('one task action queues one serialized cloud push', async () => {
  const app = boot([{id:'a',title:'الف'}]);
  const handler = app.handlers.find(x => x.name === 'click');
  assert.ok(handler);
  const target = { getAttribute(name){ return name==='data-act'?'mark':null; } };
  handler.fn({target:{closest(){return target;}}});
  await Promise.resolve();
  await Promise.resolve();
  assert.equal(app.pushes, 1);
});
