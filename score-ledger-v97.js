/* score-ledger-v97: one signed score ledger for daily, weekly, 30-day and lifetime totals */
(function(){
  if(window.__scoreLedger97Installed) return;
  window.__scoreLedger97Installed=true;

  function key(k){
    if(!k) return typeof todayKey==='function'?todayKey():'';
    return String(k).trim();
  }
  function val(x){ var n=Number(x); return Number.isFinite(n)?n:0; }

  function bonus(k){
    k=key(k);
    try{
      var meta=(S.bonusMeta||{})[k];
      if(meta && meta.v!=null) return val(meta.v);
      if(S.bonusByDay && Object.prototype.hasOwnProperty.call(S.bonusByDay,k)) return val(S.bonusByDay[k]);
      var d=(S.days||{})[k]||{};
      if(d.bonus!=null) return val(d.bonus);
    }catch(e){}
    return 0;
  }

  function rawDayStats(k){
    var fn=typeof dayStats==='function'?(dayStats.__raw||dayStats):null;
    try{ return fn?fn(k)||{}:{}; }catch(e){ return {}; }
  }
  function baseScore(k){
    var st=rawDayStats(k), clean={};
    Object.keys(st).forEach(function(x){ if(x!=='_bonus'&&x!=='bonus') clean[x]=st[x]; });
    try{
      var fn=typeof score==='function'?(score.__raw||score):null;
      return fn?val(fn(clean)):0;
    }catch(e){ return 0; }
  }
  function dayScore(k){ return baseScore(k)+bonus(k); }

  function rangeScore(days){
    var total=0, today=typeof todayKey==='function'?todayKey():key();
    for(var i=0;i<days;i++){
      var k=typeof addDays==='function'?addDays(today,-i):today;
      total+=dayScore(k);
    }
    return total;
  }
  function allKeys(){
    var keys={};
    [S.days||{},S.bonusByDay||{},S.bonusMeta||{}].forEach(function(o){
      Object.keys(o||{}).forEach(function(k){ keys[k]=1; });
    });
    return Object.keys(keys);
  }
  function lifetime(){
    return allKeys().reduce(function(sum,k){ return sum+dayScore(k); },0);
  }
  function spent(){
    return (S.claims||[]).reduce(function(sum,c){ return sum+val(c&&c.c); },0);
  }
  function spentInDays(n){
    try{
      var today = (typeof todayKey==='function') ? todayKey() : null;
      if(!today || typeof addDays!=='function') return spent();
      var keys={};
      for(var i=0;i<n;i++) keys[addDays(today,-i)]=1;
      return (S.claims||[]).reduce(function(sum,c){
        var k = c && (c.k || c.day || c.date);
        if(k && keys[k]) return sum+val(c&&c.c);
        return sum;
      },0);
    }catch(e){ return spent(); }
  }
  function available(){ return Math.max(0, lifetime()-spent()); }

  function patchStats(){
    if(typeof dayStats!=='function'||dayStats.__ledger97) return;
    var original=dayStats, raw=original.__raw||original;
    var wrapped=function(k){
      var st=original.apply(this,arguments)||{};
      st._bonus=bonus(k);
      return st;
    };
    wrapped.__raw=raw;
    wrapped.__ledger97=true;
    dayStats=wrapped;
  }
  function patchGlobals(){
    window.dayTotal=dayScore;
    window.weekScore=function(){ return rangeScore(7); };
    window.monthScore=function(){
      return Math.max(0, rangeScore(30)-spentInDays(30));
    };
    window.availablePoints=available;
    window.safeWeekScore=window.weekScore;
    window.lifetimeScore=lifetime;
    window.safeTotalScore=available;
    window.safeAvailable=available;
  }

  function patchMerge(){
    var core=window.__sarinaCoreSync;
    if(!core||typeof core.mergeDocuments!=='function'||core.mergeDocuments.__ledger97) return;
    var original=core.mergeDocuments;
    var wrapped=function(remote,local){
      var out=original.apply(this,arguments)||{};
      remote=remote||{}; local=local||{};
      var rm=remote.bonusMeta||{}, lm=local.bonusMeta||((window.S&&S.bonusMeta)||{});
      var rb=remote.bonusByDay||{}, lb=local.bonusByDay||((window.S&&S.bonusByDay)||{});
      var rd=remote.days||{}, ld=local.days||((window.S&&S.days)||{});
      var keys={};
      [rm,lm,rb,lb,rd,ld].forEach(function(o){ Object.keys(o||{}).forEach(function(k){ keys[k]=1; }); });
      var metaOut={}, values={};
      Object.keys(keys).forEach(function(k){
        var candidates=[];
        if(rm[k]&&rm[k].v!=null) candidates.push({v:val(rm[k].v),at:val(rm[k].at),eventId:String(rm[k].eventId||''),side:0});
        else if(Object.prototype.hasOwnProperty.call(rb,k)) candidates.push({v:val(rb[k]),at:0,eventId:'',side:0});
        else if(rd[k]&&rd[k].bonus!=null) candidates.push({v:val(rd[k].bonus),at:0,eventId:'',side:0});
        if(lm[k]&&lm[k].v!=null) candidates.push({v:val(lm[k].v),at:val(lm[k].at),eventId:String(lm[k].eventId||''),side:1});
        else if(Object.prototype.hasOwnProperty.call(lb,k)) candidates.push({v:val(lb[k]),at:0,eventId:'',side:1});
        else if(ld[k]&&ld[k].bonus!=null) candidates.push({v:val(ld[k].bonus),at:0,eventId:'',side:1});
        if(!candidates.length) return;
        candidates.sort(function(a,b){
          if(a.at!==b.at) return a.at-b.at;
          var ae=String(a.eventId||''), be=String(b.eventId||'');
          if(ae!==be) return ae<be ? -1 : 1;
          return a.side-b.side;
        });
        var chosen=candidates[candidates.length-1];
        values[k]=chosen.v;
        metaOut[k]={v:chosen.v,at:chosen.at};
        if(chosen.eventId) metaOut[k].eventId = chosen.eventId;
        else try{
          var srcMeta = (chosen.side===1 ? lm[k] : rm[k]) || {};
          if(srcMeta.eventId) metaOut[k].eventId = srcMeta.eventId;
        }catch(e){}
      });
      out.bonusByDay=values;
      out.bonusMeta=metaOut;
      out.days=out.days||{};
      Object.keys(values).forEach(function(k){
        out.days[k]=out.days[k]||{tasks:{},notes:[],behaviors:{}};
        out.days[k].bonus=values[k];
      });
      try{
        if(window.S){ S.bonusByDay=values; S.bonusMeta=metaOut; }
      }catch(e){}
      return out;
    };
    wrapped.__ledger97=true;
    core.mergeDocuments=wrapped;
  }

  function install(){
    try{ patchStats(); patchGlobals(); patchMerge(); }catch(e){}
  }
  install();
  var n=0;
  (function retry(){ install(); if(++n<80) setTimeout(retry,250); })();
  setInterval(install,2000);
  window.__scoreLedger97={
    day:dayScore,week:function(){return rangeScore(7);},
    month:function(){return Math.max(0, rangeScore(30)-spentInDays(30));},total:lifetime,
    spent:spent,spentInDays:spentInDays,available:available,bonus:bonus
  };
  console.log('score-ledger-v97 active (net display)');
})();
