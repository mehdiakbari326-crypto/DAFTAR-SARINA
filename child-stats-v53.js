/* child-stats-v53: expose score helpers + prune stale pending + keep scroll */
(function(){
  function gTaskMax(){ return Math.max(1, ((window.S&&S.tasks)||[]).length); }
  function gTaskDone(k){
    try{ return (dayStats(k).done||0); }catch(e){ return 0; }
  }
  function gDayTotal(k){
    try{ return score(dayStats(k)); }catch(e){ return 0; }
  }
  function gWeek(){
    var t=0;
    try{
      for(var i=0;i<7;i++) t+=score(dayStats(addDays(todayKey(),-i)));
    }catch(e){}
    return t;
  }
  function gMonth(){
    var t=0;
    try{
      for(var i=0;i<30;i++) t+=score(dayStats(addDays(todayKey(),-i)));
    }catch(e){}
    return t;
  }
  function gTotal(){
    var t=0;
    try{ Object.keys((S&&S.days)||{}).forEach(function(k){ t+=score(dayStats(k)); }); }catch(e){}
    return t;
  }
  function gAvail(){
    var spent=0;
    try{ (S.claims||[]).forEach(function(c){ spent+=(c.c||0); }); }catch(e){}
    return Math.max(0, gTotal()-spent);
  }

  function expose(){
    try{
      window.taskDone = gTaskDone;
      window.taskMax = gTaskMax;
      window.taskPct = function(k){ var m=gTaskMax(); return Math.min(100, Math.round(gTaskDone(k)/m*100)); };
      window.dayTotal = gDayTotal;
      window.safeWeekScore = gWeek;
      window.safeAvailable = gAvail;
      window.safeTotalScore = gTotal;
      window.monthScore = gMonth;
    }catch(e){}
  }

  function prunePending(){
    try{
      if(typeof S==='undefined'||!S) return;
      var list=S.pendingChanges||[];
      if(!list.length) return;
      var today=(typeof todayKey==='function')?todayKey():'';
      var next=[], changed=false;
      list.forEach(function(p){
        if(!p){ changed=true; return; }
        if(p.status==='approved'||p.status==='rejected'){ changed=true; return; }
        if(p.type==='mark' && p.payload && p.payload.id){
          var k=p.payload.k||today;
          var st=(((S.days||{})[k]||{}).tasks||{})[p.payload.id];
          if(st && st.s){ changed=true; return; }
        }
        if(p.type==='mark-beh' && p.payload){
          var k2=p.payload.k||today;
          var key=(p.payload.kind||'pos')+':'+p.payload.title;
          var bs=(((S.days||{})[k2]||{}).behaviors||{})[key];
          if(bs){ changed=true; return; }
        }
        next.push(p);
      });
      if(changed){
        S.pendingChanges=next;
        try{ if(typeof lsSave==='function') lsSave(); }catch(e){}
        try{ if(typeof schedulePush==='function') schedulePush(); }catch(e){}
      }
    }catch(e){}
  }

  var lastY=0;
  try{
    window.addEventListener('scroll', function(){
      try{
        var y=window.scrollY||window.pageYOffset||0;
        if(y>0) lastY=y;
        window.__sarinaLastScrollY=lastY;
      }catch(e){}
    }, {passive:true});
  }catch(e){}

  if(typeof render==='function' && !render.__stats53){
    var _r=render;
    render=function(){
      var y=0;
      try{ y=window.scrollY||window.pageYOffset||window.__sarinaLastScrollY||lastY||0; }catch(e){}
      prunePending();
      var out=_r.apply(this,arguments);
      try{
        window.scrollTo(0,y);
        requestAnimationFrame(function(){ try{ window.scrollTo(0,y); }catch(e){} });
        setTimeout(function(){ try{ window.scrollTo(0,y); }catch(e){} }, 40);
        setTimeout(function(){ try{ window.scrollTo(0,y); }catch(e){} }, 120);
      }catch(e){}
      return out;
    };
    render.__stats53=true;
  }

  expose();
  setTimeout(expose, 300);
  setTimeout(expose, 1000);
  setTimeout(prunePending, 800);
  setTimeout(prunePending, 2500);
  console.log('child-stats-v53 active');
})();
