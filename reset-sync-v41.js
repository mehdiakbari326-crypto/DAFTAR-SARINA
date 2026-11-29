/* reset-sync-v41: patch mergeDays/push so today reset is not refilled from remote */
(function(){
  function emptyDay(stamp, weight){
    var d={tasks:{}, notes:[], behaviors:{}, _reset: stamp||Date.now()};
    if(weight!=null && weight!=='') d.weight=weight;
    return d;
  }

  function patchMergeDays(){
    try{
      if(typeof window.__sarinaSync === 'undefined') return false;
      if(window.__sarinaSync.__mergePatched) return true;
      var origPush = window.__sarinaSync.push;
      if(typeof origPush !== 'function') return false;

      window.__sarinaSync.push = function(){
        try{
          if(typeof S !== 'undefined' && S._daysResetAt && S.days){
            Object.keys(S._daysResetAt).forEach(function(dk){
              if(dk === '_all') return;
              if(!S._daysResetAt[dk]) return;
              var d = S.days[dk] || {};
              var emptyT = !d.tasks || !Object.keys(d.tasks).length;
              var emptyB = !d.behaviors || !Object.keys(d.behaviors).length;
              if(d._reset || (emptyT && emptyB)){
                var kw = d.weight!=null ? d.weight : null;
                S.days[dk] = emptyDay(d._reset || S._daysResetAt[dk], kw);
              }
            });
          }
        }catch(e){}
        return origPush.apply(this, arguments);
      };

      var CLOUD_PATH = '/family/sarina';
      var _fetch = window.fetch;
      window.fetch = function(input, init){
        try{
          var url = (typeof input === 'string') ? input : (input && input.url) || '';
          var method = (init && init.method) || (input && input.method) || 'GET';
          if(method.toUpperCase() === 'PUT' && url.indexOf(CLOUD_PATH) >= 0 && init && init.body){
            var body = JSON.parse(init.body);
            if(body && body._daysResetAt && body.days){
              Object.keys(body._daysResetAt).forEach(function(dk){
                if(dk === '_all') return;
                if(!body._daysResetAt[dk]) return;
                var loc = (typeof S !== 'undefined' && S.days && S.days[dk]) ? S.days[dk] : null;
                var wantEmpty = !loc || loc._reset || !loc.tasks || !Object.keys(loc.tasks||{}).length;
                if(wantEmpty){
                  var keepW=null;
                  try{
                    if(loc && loc.weight!=null) keepW=loc.weight;
                    else if(body.days[dk] && body.days[dk].weight!=null) keepW=body.days[dk].weight;
                  }catch(e){}
                  body.days[dk] = emptyDay(body._daysResetAt[dk], keepW);
                }
              });
              init = Object.assign({}, init, { body: JSON.stringify(body) });
            }
          }
        }catch(e){}
        return _fetch.call(this, input, init);
      };

      window.__sarinaSync.__mergePatched = true;
      return true;
    }catch(e){ return false; }
  }

  var tries = 0;
  (function wait(){
    tries++;
    if(patchMergeDays()) return;
    if(tries < 40) setTimeout(wait, 200);
  })();

  console.log('reset-sync-v41 armed');
})();
