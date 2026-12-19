/* health-lastdate-fix-v540.1: lastDateAt wins; equal at prefers non-empty; intentional clear wins */
(function(){
  if(window.__healthLastDate540) return;
  window.__healthLastDate540 = true;

  function patch(){
    try{
      var eng = window.SarinaV5Merge;
      if(!eng || typeof eng.mergeHealthItems!=='function') return false;
      if(eng.mergeHealthItems.__ld540v1) return true;
      var orig = eng.mergeHealthItems;
      eng.mergeHealthItems = function(left, right, tombstones){
        var out = orig(left, right, tombstones);
        if(!Array.isArray(out)) return out;
        var byId = Object.create(null);
        function consider(list){
          (Array.isArray(list)?list:[]).forEach(function(x){
            if(!x || x.id==null) return;
            var id = String(x.id);
            var at = Number(x.lastDateAt)||0;
            var has = !!(x.lastDate && String(x.lastDate).trim());
            var date = has ? String(x.lastDate) : '';
            var cur = byId[id];
            if(!cur){
              byId[id] = { at: at, lastDate: date, has: has };
              return;
            }
            if(at > cur.at){
              byId[id] = { at: at, lastDate: date, has: has };
            } else if(at === cur.at){
              if(has && !cur.has) byId[id] = { at: at, lastDate: date, has: true };
            }
          });
        }
        consider(left); consider(right);
        out.forEach(function(x){
          if(!x || x.id==null) return;
          var best = byId[String(x.id)];
          if(!best) return;
          x.lastDate = best.lastDate;
          x.lastDateAt = best.at;
        });
        return out;
      };
      eng.mergeHealthItems.__ld540v1 = true;
      eng.mergeHealthItems.__ld540 = true;
      return true;
    }catch(e){ return false; }
  }

  var n=0;
  (function boot(){ if(patch()) return; if(++n<40) setTimeout(boot, 150); })();
  setInterval(patch, 4000);
  console.log('health-lastdate-fix-v540.1 active');
})();
