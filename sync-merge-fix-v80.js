/* sync-merge-fix-v80: runtime patch of mergeDays/sig/pull so bonus never dies
 * Works even if old sync-fix.js is still bundled.
 */
(function(){
  function mergeDaysFixed(a, b){
    var out={}, keys={};
    Object.keys(a||{}).forEach(function(k){ keys[k]=1; });
    Object.keys(b||{}).forEach(function(k){ keys[k]=1; });
    Object.keys(keys).forEach(function(k){
      var da=(a&&a[k])||{}, db=(b&&b[k])||{};
      var tasks=Object.assign({}, da.tasks||{}, db.tasks||{});
      Object.keys(da.tasks||{}).forEach(function(id){
        var lt=(da.tasks||{})[id]||{}, rt=tasks[id]||{};
        if(lt.s && !rt.s) tasks[id]=Object.assign({}, rt, lt);
      });
      var seen={}, notes=[];
      ((da.notes)||[]).concat((db.notes)||[]).forEach(function(n){
        var id=n&&n.id; if(id&&seen[id]) return; if(id) seen[id]=1; notes.push(n);
      });
      var weight = db.weight!=null ? db.weight : da.weight;
      var behaviors=Object.assign({}, da.behaviors||{}, db.behaviors||{});
      Object.keys(da.behaviors||{}).forEach(function(id){
        var lb=(da.behaviors||{})[id]||{}, rb=behaviors[id]||{};
        if(lb.s && !rb.s) behaviors[id]=Object.assign({}, rb, lb);
      });
      var bonus=Math.max(Number(da.bonus||0)||0, Number(db.bonus||0)||0);
      out[k]={tasks:tasks, notes:notes};
      if(weight!=null) out[k].weight=weight;
      if(Object.keys(behaviors).length) out[k].behaviors=behaviors;
      if(bonus) out[k].bonus=bonus;
    });
    return out;
  }

  function patch(){
    var a=window.__sarinaSync;
    if(!a||a.__merge80) return !!a;

    function protectLocalDays(preDays){
      try{
        if(!window.S) return;
        S.days = mergeDaysFixed(preDays||{}, S.days||{});
        try{ if(typeof lsSave==='function') lsSave(); }catch(e){}
      }catch(e){}
    }

    if(typeof a.pull==='function'){
      var _pull=a.pull.bind(a);
      a.pull=function(showMsg){
        var pre=null;
        try{ pre=JSON.parse(JSON.stringify((window.S&&S.days)||{})); }catch(e){ pre=(window.S&&S.days)||{}; }
        return Promise.resolve(_pull(showMsg)).then(function(ok){
          protectLocalDays(pre);
          return ok;
        }).catch(function(err){
          protectLocalDays(pre);
          throw err;
        });
      };
    }
    if(typeof a.pullSilent==='function'){
      var _ps=a.pullSilent.bind(a);
      a.pullSilent=function(){
        var pre=null;
        try{ pre=JSON.parse(JSON.stringify((window.S&&S.days)||{})); }catch(e){ pre=(window.S&&S.days)||{}; }
        return Promise.resolve(_ps()).then(function(ok){
          protectLocalDays(pre);
          return ok;
        }).catch(function(){
          protectLocalDays(pre);
          return false;
        });
      };
    }
    if(typeof a.push==='function'){
      var _push=a.push.bind(a);
      a.push=function(){
        try{
          if(window.S&&S.days){
            Object.keys(S.days).forEach(function(k){
              var d=S.days[k];
              if(d && d.bonus!=null) d.bonus=Number(d.bonus)||0;
            });
          }
        }catch(e){}
        return _push();
      };
    }

    a.__merge80=true;
    return true;
  }

  var n=0;
  (function wait(){
    n++;
    if(patch()) { console.log('sync-merge-fix-v80 active'); return; }
    if(n<80) setTimeout(wait, 100);
  })();
})();
