import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const source = fs.readFileSync(new URL('../task-integrity-v98.js', import.meta.url), 'utf8');

function boot(tasks, days = {}) {
  const handlers = [];
  let saves = 0;
  let pushes = 0;
  let renders = 0;
  let id = 0;
  const S = { tasks, days };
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

test('render-time normalization repairs IDs introduced by a cloud refresh', () => {
  const app = boot([{id:'a',title:'الف'}]);
  app.S.tasks.push({id:'a',title:'تسک تکراری'});
  app.window.render();
  assert.equal(new Set(app.S.tasks.map(x => x.id)).size, 2);
  assert.equal(app.renders, 1);
});

test('merge output is normalized before it can be applied', () => {
  const app = boot([{id:'local',title:'محلی'}]);
  app.window.__sarinaCoreSync = {
    mergeDocuments() { return {tasks:[{id:'x',title:'اول'},{id:'x',title:'دوم'}]}; }
  };
  // Re-run the installed merger hook by loading the script against this core.
  const handlers = app.handlers;
  const sourceAgain = source.replace('if(window.__taskIntegrity99Installed) return;','window.__taskIntegrity98Installed=false;');
  let mergeId = 0;
  const context = {
    window: app.window,
    document: {addEventListener(name,fn,capture){handlers.push({name,fn,capture});}},
    S: app.S, uid(){return 'merge-fixed-' + (++mergeId);}, lsSave(){}, saveProfile(){},
    setTimeout(){return 1;}, clearTimeout(){}, setInterval(){}, Promise, console,
  };
  vm.runInNewContext(sourceAgain, context);
  const merged = app.window.__sarinaCoreSync.mergeDocuments({}, {});
  assert.equal(new Set(merged.tasks.map(x => x.id)).size, 2);
});

test('duplicate task IDs split their existing daily state into independent records', () => {
  const app = boot([{id:'same',title:'اول'},{id:'same',title:'دوم'}], {'2026-12-11':{tasks:{same:{t:'انجام تکالیف',s:'done',updatedAt:10}},notes:[]}});
  app.window.__taskIntegrity98.normalizeTasks();
  const [first,second] = app.S.tasks;
  assert.notEqual(first.id, second.id);
  assert.equal(app.S.days['2026-12-11'].tasks[first.id].s, 'done');
  assert.equal(app.S.days['2026-12-11'].tasks[second.id].s, 'done');
  app.S.days['2026-12-11'].tasks[second.id].s = 'missed';
  assert.equal(app.S.days['2026-12-11'].tasks[first.id].s, 'done');
});
